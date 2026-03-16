'use server';
/**
 * @fileOverview Individual Experience Achievement AI agent.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';
import { MAX_AI_DURATION } from '@/ai/config';

const AchievementBuilderInputSchema = z.object({
  rawWorkDescription: z.string().describe("Context about the role or company."),
  existingBulletPoints: z.array(z.string()).optional(),
  responsibilities: z.string().optional(),
  technologies: z.array(z.string()).optional(),
  internalProjects: z.string().optional(),
  metrics: z.object({
    usersImpacted: z.string().optional(),
    revenueGenerated: z.string().optional(),
    communitySize: z.string().optional(),
    performanceImprovement: z.string().optional(),
  }).optional(),
});
export type AchievementBuilderInput = z.infer<typeof AchievementBuilderInputSchema>;

const AchievementBuilderOutputSchema = z.object({
  achievementStatements: z.array(z.string()).describe("3 professional achievements."),
});
export type AchievementBuilderOutput = z.infer<typeof AchievementBuilderOutputSchema>;

/**
 * Builds impactful achievements using the AI Controller.
 */
export async function buildAchievements(input: AchievementBuilderInput, options: { jobId?: string, forceRegenerate?: boolean, experienceId?: string } = {}): Promise<AchievementBuilderOutput> {
  return executeAiTask(
    'achievement_builder',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `Generate 3 high-impact CV achievements for this role using the X-Y-Z formula: Accomplished [X] as measured by [Y], by doing [Z].

ROLE SUMMARY:
${input.rawWorkDescription}

${input.responsibilities ? `CORE RESPONSIBILITIES:\n${input.responsibilities}` : ''}
${input.technologies?.length ? `TOOLS & TECH STACK: ${input.technologies.join(', ')}` : ''}
${input.internalProjects ? `INTERNAL KEY PROJECTS:\n${input.internalProjects}` : ''}

${input.metrics ? `STRATEGIC IMPACT METRICS:
- Users Impacted: ${input.metrics.usersImpacted || 'N/A'}
- Revenue Generated: ${input.metrics.revenueGenerated || 'N/A'}
- Performance Improvements: ${input.metrics.performanceImprovement || 'N/A'}
- Community Size: ${input.metrics.communitySize || 'N/A'}` : ''}

${input.existingBulletPoints?.length ? `REFINEMENT TARGETS (Transform these into X-Y-Z statements):\n- ${input.existingBulletPoints.join('\n- ')}` : ''}

RULES:
1. Use strong action verbs.
2. Focus on quantifiable results and business impact.
3. Inject the provided technologies and metrics naturally into the achievements.
4. Be concise and professional.`,
        output: { schema: AchievementBuilderOutputSchema },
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
      inputForCache: { ...input, experienceId: options.experienceId },
      jobId: options.jobId,
      forceRegenerate: options.forceRegenerate
    }
  );
}

/**
 * Worker for Experience Achievement Refinement
 */
export async function processAchievementRefinementJob(jobId: string) {
  const supabase = await createClient();
  
  try {
    const { data: job, error: claimError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (claimError || !job) throw new Error("Job not found or claimed.");

    const { experienceId, forceRegenerate } = job.payload as any;
    const { data: exp } = await supabase.from('work_experience').select('*').eq('id', experienceId).single();
    
    if (!exp) throw new Error("Experience not found.");

    // 1. ENTITY CACHE CHECK
    if (!forceRegenerate && exp.achievements?.length > 0 && exp.ai_generated_at) {
      await supabase.from('ai_jobs').update({ status: 'completed', result: { achievementStatements: exp.achievements, cached: true } }).eq('id', jobId);
      return { success: true };
    }

    const context = `Company: ${exp.company}\nRole: ${exp.role}\nDescription: ${exp.description?.substring(0, 800)}`;
    
    const result = await buildAchievements({
      rawWorkDescription: context,
      responsibilities: exp.responsibilities,
      technologies: exp.technologies,
      internalProjects: exp.internal_projects,
      existingBulletPoints: exp.achievements || [],
      metrics: {
        usersImpacted: exp.users_impacted,
        revenueGenerated: exp.revenue_generated,
        communitySize: exp.community_size,
        performanceImprovement: exp.performance_improvement
      }
    }, { jobId, forceRegenerate, experienceId });

    // 2. PERSIST
    await supabase
      .from('work_experience')
      .update({ 
        achievements: result.achievementStatements,
        ai_generated_at: new Date().toISOString()
      })
      .eq('id', experienceId);

    // 3. FINISH
    await supabase.from('ai_jobs').update({ status: 'completed', result }).eq('id', jobId);

    return { success: true };
  } catch (error: any) {
    console.error("Achievement worker failed:", error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
