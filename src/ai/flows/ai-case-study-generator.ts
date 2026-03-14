'use server';
/**
 * @fileOverview An AI agent for generating structured case studies from project data and work logs.
 * Optimized with Entity-Level Caching, Prompt Compression, and Forced Regeneration support.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';

const CaseStudyGeneratorInputSchema = z.object({
  projectName: z.string().describe("The name of the project."),
  techStack: z.string().describe("The technologies used."),
  rawLogs: z.array(z.string()).describe("Top 3 most important work logs for compression."),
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

/**
 * Generates a case study narrative using the AI Gateway.
 */
export async function generateCaseStudy(input: CaseStudyGeneratorInput, bypassCache = false): Promise<CaseStudyGeneratorOutput> {
  return executeAiTask(
    'case_study_generation',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `Generate a compressed professional Case Study.

Project: ${input.projectName}
Tech stack: ${input.techStack}

Key work:
${input.rawLogs.map(l => `- ${l}`).join('\n')}

${input.existingProblem ? `Core Challenge: ${input.existingProblem}` : ''}
${input.existingSolution ? `Core Architecture: ${input.existingSolution}` : ''}

Craft a structured Case Study with Problem, Solution, and Outcome. Be extremely concise.`,
        output: { schema: CaseStudyGeneratorOutputSchema },
      });
      
      return {
        output: output!,
        usage: {
          promptTokens: response.usage.promptTokens,
          completionTokens: response.usage.completionTokens
        }
      };
    },
    { 
      useCache: !bypassCache,
      inputForCache: input
    }
  );
}

/**
 * Server-Side Worker for Case Study Generation
 * IMPLEMENTS ENTITY-LEVEL CACHE & REGENERATION: Checks project table unless forced.
 */
export async function processCaseStudyJob(jobId: string) {
  const supabase = await createClient();
  
  try {
    const { data: job, error: fetchError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (fetchError || !job) throw new Error("Could not claim job.");

    const { projectId, forceRegenerate } = job.payload as any;
    const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).single();
    
    if (!project) throw new Error("Project not found.");

    // 1. ENTITY-LEVEL CACHE CHECK: Skip if forced
    if (!forceRegenerate && project.problem_solved && project.solution && project.ai_generated_at) {
      console.log(`[AI WORKER] Entity-level cache hit for project: ${projectId}`);
      await supabase
        .from('ai_jobs')
        .update({ 
          status: 'completed', 
          result: { problem: project.problem_solved, solution: project.solution, cached: true }, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', jobId);
      return { success: true, fromCache: true };
    }

    // 2. PROMPT COMPRESSION: Limit to 3 most important logs
    const { data: logs } = await supabase
      .from('work_logs')
      .select('content')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(3);

    const result = await generateCaseStudy({
      projectName: project.name,
      techStack: project.tech_stack,
      rawLogs: (logs || []).map(l => l.content.substring(0, 400)),
      existingProblem: project.problem_solved,
      existingSolution: project.solution
    }, forceRegenerate);

    // 3. DURABLE PERSISTENCE: Update the target entity immediately
    await supabase
      .from('projects')
      .update({ 
        problem_solved: result.problem,
        solution: result.solution,
        ai_generated_at: new Date().toISOString()
      })
      .eq('id', projectId);

    // 4. Update job status
    await supabase
      .from('ai_jobs')
      .update({ 
        status: 'completed', 
        result, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', jobId);

    return { success: true };
  } catch (error: any) {
    console.error("Case Study Worker failed:", error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
