'use server';
/**
 * @fileOverview Consolidated Project Synthesis AI agent.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';

// Ensure long-running AI tasks don't timeout
export const maxDuration = 60;

const ProjectSynthesisInputSchema = z.object({
  projectName: z.string().describe("The name of the project."),
  techStack: z.string().describe("The technologies used."),
  rawLogs: z.array(z.string()).describe("Top 3 high-signal work logs."),
  existingProblem: z.string().optional(),
  existingSolution: z.string().optional(),
});
export type ProjectSynthesisInput = z.infer<typeof ProjectSynthesisInputSchema>;

const ProjectSynthesisOutputSchema = z.object({
  problem: z.string().describe("Concise challenge description."),
  solution: z.string().describe("Technical solution description."),
  achievements: z.array(z.string()).describe("3 high-impact CV achievements."),
});
export type ProjectSynthesisOutput = z.infer<typeof ProjectSynthesisOutputSchema>;

/**
 * Executes consolidated project synthesis using the AI Gateway Controller.
 */
export async function synthesizeProject(input: ProjectSynthesisInput, options: { jobId?: string, forceRegenerate?: boolean, projectId?: string } = {}): Promise<ProjectSynthesisOutput> {
  return executeAiTask(
    'project_synthesis',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `Synthesize a project for a professional portfolio and CV.

PROJECT: ${input.projectName}
TECH STACK: ${input.techStack}

WORK LOGS (High Signal):
${input.rawLogs.map(l => `- ${l}`).join('\n')}

TASK:
1. Write a 2-sentence Problem statement.
2. Write a 2-sentence Solution statement.
3. Write 3 high-impact CV achievements using the X-Y-Z formula.`,
        output: { schema: ProjectSynthesisOutputSchema },
      });
      
      return {
        output: output!,
        usage: {
          promptTokens: response?.usage?.promptTokens || 0,
          completionTokens: response?.usage?.completionTokens || 0
        }
      };
    },
    { 
      useCache: true,
      inputForCache: { ...input, projectId: options.projectId },
      jobId: options.jobId,
      forceRegenerate: options.forceRegenerate
    }
  );
}

/**
 * Server-Side Worker for Project Synthesis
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

    if (fetchError || !job) throw new Error("Job not found.");

    const { projectId, forceRegenerate } = job.payload as any;
    const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).single();
    
    if (!project) throw new Error("Project not found.");

    // 1. ENTITY-LEVEL CACHE CHECK
    if (!forceRegenerate && project.problem_solved && project.ai_generated_at) {
      await supabase.from('ai_jobs').update({ 
        status: 'completed', 
        result: { problem: project.problem_solved, solution: project.solution, achievements: project.achievements, cached: true } 
      }).eq('id', jobId);
      return { success: true };
    }

    // 2. CONTEXT COMPRESSION
    const { data: logs } = await supabase
      .from('work_logs')
      .select('content')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(3);

    const result = await synthesizeProject({
      projectName: project.name,
      techStack: project.tech_stack,
      rawLogs: (logs || []).map(l => l.content.substring(0, 500)),
      existingProblem: project.problem_solved,
      existingSolution: project.solution
    }, { jobId, forceRegenerate, projectId });

    // 3. PERSISTENCE
    await supabase
      .from('projects')
      .update({ 
        problem_solved: result.problem,
        solution: result.solution,
        achievements: result.achievements,
        ai_generated_at: new Date().toISOString()
      })
      .eq('id', projectId);

    // 4. FINISH
    await supabase
      .from('ai_jobs')
      .update({ status: 'completed', result, updated_at: new Date().toISOString() })
      .eq('id', jobId);

    return { success: true };
  } catch (error: any) {
    console.error("Project synthesis worker failed:", error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
