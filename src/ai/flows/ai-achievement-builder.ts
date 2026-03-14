'use server';
/**
 * @fileOverview An AI agent for transforming raw work descriptions into professional achievement statements.
 * Optimized with Context Compression, Entity-Level Caching, and Forced Regeneration support.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';

const AchievementBuilderInputSchema = z.object({
  rawWorkDescription: z
    .string()
    .describe("A raw, compressed description of the work, project, or task completed."),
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
export async function buildAchievements(input: AchievementBuilderInput, bypassCache = false): Promise<AchievementBuilderOutput> {
  return executeAiTask(
    'achievement_builder',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `Generate 3 high-impact CV achievements.

CONTEXT:
${input.rawWorkDescription}

${input.existingBulletPoints && input.existingBulletPoints.length > 0 ? `REFINEMENT TARGETS: ${input.existingBulletPoints.join('\n- ')}` : ''}

RULES:
1. Use strong action verbs.
2. Focus on quantifiable results.
3. Keep each statement concise.`,
        output: { schema: AchievementBuilderOutputSchema },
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
 * Server-Side Worker for Achievement Refinement
 * IMPLEMENTS ENTITY-LEVEL CACHE & REGENERATION: Checks project/experience table unless forced.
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
    const { projectId, experienceId, forceRegenerate } = payload;
    let context = "";
    let existingBullets: string[] = [];

    // 1. ENTITY-LEVEL CACHE CHECK: Skip if forced
    if (!forceRegenerate) {
      if (projectId) {
        const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).single();
        if (project?.achievements?.length > 0 && project?.ai_generated_at) {
          console.log(`[AI WORKER] Entity cache hit for project achievements: ${projectId}`);
          await supabase.from('ai_jobs').update({ status: 'completed', result: { achievementStatements: project.achievements, cached: true } }).eq('id', jobId);
          return { success: true, fromCache: true };
        }
      } else if (experienceId) {
        const { data: exp } = await supabase.from('work_experience').select('*').eq('id', experienceId).single();
        if (exp?.achievements?.length > 0 && exp?.ai_generated_at) {
          console.log(`[AI WORKER] Entity cache hit for experience achievements: ${experienceId}`);
          await supabase.from('ai_jobs').update({ status: 'completed', result: { achievementStatements: exp.achievements, cached: true } }).eq('id', jobId);
          return { success: true, fromCache: true };
        }
      }
    }

    // 2. CONTEXT BUILDING
    if (projectId) {
      const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).single();
      const { data: logs } = await supabase
        .from('work_logs')
        .select('content')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
        .limit(3);

      if (project) {
        context = `Project: ${project.name}\nStack: ${project.tech_stack}\nKey Work:\n${(logs || []).map(l => l.content.substring(0, 300)).join('\n')}`;
        existingBullets = project.achievements || [];
      }
    } else if (experienceId) {
      const { data: exp } = await supabase.from('work_experience').select('*').eq('id', experienceId).single();
      if (exp) {
        context = `Company: ${exp.company}\nRole: ${exp.role}\nDescription: ${exp.description?.substring(0, 800)}`;
        existingBullets = exp.achievements || [];
      }
    }

    const result = await buildAchievements({
      rawWorkDescription: context,
      existingBulletPoints: existingBullets
    }, forceRegenerate);

    // 3. DURABLE PERSISTENCE
    if (projectId) {
      await supabase
        .from('projects')
        .update({ 
          achievements: result.achievementStatements,
          ai_generated_at: new Date().toISOString()
        })
        .eq('id', projectId);
    } else if (experienceId) {
      await supabase
        .from('work_experience')
        .update({ 
          achievements: result.achievementStatements,
          ai_generated_at: new Date().toISOString()
        })
        .eq('id', experienceId);
    }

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
    console.error("Achievement Worker failed:", error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
