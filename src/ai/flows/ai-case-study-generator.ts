'use server';
/**
 * @fileOverview An AI agent for generating structured case studies from project data and work logs.
 * Optimized with context truncation to stay within token limits.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { logAIJobTrace } from '@/lib/logger';
import { retryAI } from '@/lib/ai-retry';

const CaseStudyGeneratorInputSchema = z.object({
  projectName: z.string().describe("The name of the project."),
  techStack: z.string().describe("The technologies used."),
  rawLogs: z.array(z.string()).describe("Individual work logs recorded for this project."),
  existingProblem: z.string().optional().describe("User-provided problem description if available."),
  existingSolution: z.string().optional().describe("User-provided solution description if available."),
});
export type CaseStudyGeneratorInput = z.infer<typeof CaseStudyGeneratorInputSchema>;

const CaseStudyGeneratorOutputSchema = z.object({
  problem: z.string().describe("A professional description of the challenge or problem."),
  solution: z.string().describe("A detailed explanation of the technical solution implemented."),
  outcome: z.string().describe("A summary of the impact or final results of the project."),
});
export type CaseStudyGeneratorOutput = z.infer<typeof CaseStudyGeneratorOutputSchema>;

export async function generateCaseStudy(input: CaseStudyGeneratorInput): Promise<CaseStudyGeneratorOutput> {
  return retryAI(() => caseStudyGeneratorFlow(input));
}

const caseStudyPrompt = ai.definePrompt({
  name: 'caseStudyPrompt',
  input: { schema: CaseStudyGeneratorInputSchema },
  output: { schema: CaseStudyGeneratorOutputSchema },
  prompt: `You are an expert technical portfolio writer. Your task is to analyze a developer's work logs and project metadata to generate a compelling, professional case study.

Project: {{{projectName}}}
Technologies: {{{techStack}}}

Work Logs:
{{#each rawLogs}}
- {{{this}}}
{{/each}}

{{#if existingProblem}}Original Problem Statement: {{{existingProblem}}}{{/if}}
{{#if existingSolution}}Original Solution Statement: {{{existingSolution}}}{{/if}}

Based on the logs, craft a structured case study with Problem, Solution, and Outcome.`,
});

const caseStudyGeneratorFlow = ai.defineFlow(
  {
    name: 'caseStudyGeneratorFlow',
    inputSchema: CaseStudyGeneratorInputSchema,
    outputSchema: CaseStudyGeneratorOutputSchema,
  },
  async (input) => {
    const { output } = await caseStudyPrompt(input);
    return output!;
  }
);

/**
 * Server-Side Worker for Case Study Generation
 * Optimized to fetch full user data internally and truncate logs.
 */
export async function processCaseStudyJob(jobId: string) {
  const startTime = Date.now();
  const supabase = await createClient();
  
  try {
    const { data: job, error: fetchError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (fetchError || !job) throw new Error("Could not claim job.");

    const { projectId } = job.payload as any;
    const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).single();
    
    // Limit to top 15 logs and truncate each to 500 chars to save tokens
    const { data: logs } = await supabase
      .from('work_logs')
      .select('content')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(15);

    if (!project) throw new Error("Project not found.");

    const result = await generateCaseStudy({
      projectName: project.name,
      techStack: project.tech_stack,
      rawLogs: (logs || []).map(l => l.content.substring(0, 500)),
      existingProblem: project.problem_solved,
      existingSolution: project.solution
    });

    await supabase
      .from('ai_jobs')
      .update({ 
        status: 'completed', 
        result, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', jobId);

    await logAIJobTrace({
      jobId,
      model: "gemini-2.0-flash",
      status: "success",
      latency: Date.now() - startTime
    });

    return { success: true };
  } catch (error: any) {
    console.error("Case Study Worker failed:", error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}