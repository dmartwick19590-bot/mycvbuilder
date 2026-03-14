'use server';
/**
 * @fileOverview An AI agent for transforming raw work descriptions into professional achievement statements.
 *
 * - buildAchievements - A function that handles the achievement statement generation process.
 * - AchievementBuilderInput - The input type for the buildAchievements function.
 * - AchievementBuilderOutput - The return type for the buildAchievements function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { logAIJobTrace } from '@/lib/logger';
import { retryAI } from '@/lib/ai-retry';

const AchievementBuilderInputSchema = z.object({
  rawWorkDescription: z
    .string()
    .describe("A raw, free-form description of the work, project, or task completed."),
  existingBulletPoints: z
    .array(z.string())
    .optional()
    .describe("Optional existing simple bullet points to refine and make more impactful."),
});
export type AchievementBuilderInput = z.infer<typeof AchievementBuilderInputSchema>;

const AchievementBuilderOutputSchema = z.object({
  achievementStatements: z
    .array(z.string())
    .describe("An array of professional, impactful achievement statements, rewritten from the input description and bullet points."),
});
export type AchievementBuilderOutput = z.infer<typeof AchievementBuilderOutputSchema>;

export async function buildAchievements(input: AchievementBuilderInput): Promise<AchievementBuilderOutput> {
  return retryAI(() => achievementBuilderFlow(input));
}

const prompt = ai.definePrompt({
  name: 'achievementBuilderPrompt',
  input: { schema: AchievementBuilderInputSchema },
  output: { schema: AchievementBuilderOutputSchema },
  prompt: `You are an expert resume and portfolio writer. Your task is to transform raw work descriptions and simple bullet points into compelling, impact-focused, and professional achievement statements. Focus on quantifiable results where possible, use strong action verbs, and highlight the user's accomplishments effectively.

Here is the raw work description:
{{{rawWorkDescription}}}

{{#if existingBulletPoints}}
Here are some existing simple bullet points to refine:
{{#each existingBulletPoints}}
- {{{this}}}
{{/each}}
{{/if}}

Please generate a list of achievement statements based on the provided information. Ensure each statement is a single, concise bullet point suitable for a professional CV or portfolio.`,
});

const achievementBuilderFlow = ai.defineFlow(
  {
    name: 'achievementBuilderFlow',
    inputSchema: AchievementBuilderInputSchema,
    outputSchema: AchievementBuilderOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

/**
 * Server-Side Worker for Achievement Refinement
 * Optimized to fetch target data internally.
 */
export async function processAchievementRefinementJob(jobId: string) {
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

    const payload = job.payload as any;
    const { projectId, experienceId } = payload;
    let context = "";
    let existingBullets: string[] = [];

    if (projectId) {
      const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).single();
      const { data: logs } = await supabase.from('work_logs').select('content').eq('project_id', projectId);
      if (project) {
        context = `Project: ${project.name}\nContext: ${project.description}\nProblem: ${project.problem_solved}\nLogs:\n${(logs || []).map(l => l.content).join('\n')}`;
        existingBullets = project.achievements || [];
      }
    } else if (experienceId) {
      const { data: exp } = await supabase.from('work_experience').select('*').eq('id', experienceId).single();
      if (exp) {
        context = `Company: ${exp.company}\nRole: ${exp.role}\nDescription: ${exp.description}`;
        existingBullets = exp.achievements || [];
      }
    }

    const result = await buildAchievements({
      rawWorkDescription: context,
      existingBulletPoints: existingBullets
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
    console.error("Achievement Worker failed:", error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
