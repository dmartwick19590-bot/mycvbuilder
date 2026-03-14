'use server';
/**
 * @fileOverview An AI agent for transforming raw work descriptions into professional achievement statements.
 * Optimized with context truncation and AI Gateway protection.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';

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

/**
 * Builds impactful achievement statements using the AI Gateway.
 */
export async function buildAchievements(input: AchievementBuilderInput): Promise<AchievementBuilderOutput> {
  return executeAiTask(
    'achievement_builder',
    async () => {
      const { output, response } = await prompt(input);
      return {
        output: output!,
        usage: {
          promptTokens: response.usage.promptTokens,
          completionTokens: response.usage.completionTokens
        }
      };
    },
    { 
      model: "gemini-2.0-flash",
      useCache: true,
      inputForCache: input
    }
  );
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
    return buildAchievements(input);
  }
);

/**
 * Server-Side Worker for Achievement Refinement
 */
export async function processAchievementRefinementJob(jobId: string) {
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
      const { data: logs } = await supabase
        .from('work_logs')
        .select('content')
        .eq('project_id', projectId)
        .limit(10);

      if (project) {
        context = `Project: ${project.name}\nContext: ${project.description?.substring(0, 1000)}\nProblem: ${project.problem_solved?.substring(0, 1000)}\nLogs:\n${(logs || []).map(l => l.content.substring(0, 300)).join('\n')}`;
        existingBullets = project.achievements || [];
      }
    } else if (experienceId) {
      const { data: exp } = await supabase.from('work_experience').select('*').eq('id', experienceId).single();
      if (exp) {
        context = `Company: ${exp.company}\nRole: ${exp.role}\nDescription: ${exp.description?.substring(0, 1500)}`;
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

    return { success: true };
  } catch (error: any) {
    console.error("Achievement Worker failed:", error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
