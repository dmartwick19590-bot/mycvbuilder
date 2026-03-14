'use server';
/**
 * @fileOverview Modular ATS-intelligent optimization engine.
 * Protected by the AI Gateway Layer for rate limit and retry resiliency.
 * Implements Prompt Compression and Caching.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { analyzeJob } from './ai-job-analyzer';
import { optimizeCv } from './ai-cv-optimizer';
import { scoreAts } from './ai-ats-scorer';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';

const ProjectInputSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  techStack: z.string(),
  role: z.string(),
  achievements: z.array(z.string()),
});

const ExperienceInputSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  achievements: z.array(z.string()).optional().default([]),
});

const SkillInputSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
});

const AiCvPortfolioGenerationInputSchema = z.object({
  userName: z.string(),
  userRole: z.string(),
  targetRole: z.string().optional(),
  jobDescription: z.string().optional(),
  summary: z.string().optional(),
  experiences: z.array(ExperienceInputSchema).optional().default([]),
  projects: z.array(ProjectInputSchema).optional().default([]),
  skills: z.array(SkillInputSchema).optional().default([]),
  education: z.array(z.any()).optional().default([]),
  outputFormat: z.string(),
  style: z.string().optional(),
});

export type AiCvPortfolioGenerationInput = z.infer<typeof AiCvPortfolioGenerationInputSchema>;

function truncateText(text: string | null | undefined, limit: number = 800): string {
  if (!text) return "";
  return text.length > limit ? text.substring(0, limit) + "..." : text;
}

/**
 * Core AI Generation Logic - Orchestrated through the AI Gateway with Cache Protection
 */
export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput) {
  return executeAiTask(
    'cv_full_optimization',
    async () => {
      if (!input.userName) throw new Error("User name is missing.");
      
      // PROMPT COMPRESSION: Aggressive context pruning
      const prunedInput = {
        ...input,
        jobDescription: truncateText(input.jobDescription, 1200),
        summary: truncateText(input.summary, 400),
        projects: (input.projects || []).slice(0, 3).map(p => ({
          id: p.id,
          name: p.name,
          description: truncateText(p.description, 600),
          techStack: p.techStack,
          role: p.role,
          achievements: p.achievements.slice(0, 3)
        })),
        experiences: (input.experiences || []).slice(0, 3).map(e => ({
          id: e.id,
          company: e.company,
          role: e.role,
          startDate: e.startDate,
          endDate: e.endDate,
          description: truncateText(e.description, 600),
          achievements: (e.achievements || []).slice(0, 3)
        }))
      };

      if (!prunedInput.projects?.length && !prunedInput.experiences?.length) {
        throw new Error("Add at least one project or experience to optimize.");
      }

      let jobAnalysis = null;
      if (prunedInput.jobDescription) {
        jobAnalysis = await analyzeJob(prunedInput.jobDescription!);
      }

      const optimizedProfile = await optimizeCv({
        summary: prunedInput.summary,
        skills: prunedInput.skills,
        experiences: prunedInput.experiences,
        projects: prunedInput.projects,
        jobAnalysis,
        targetRole: prunedInput.targetRole,
      });

      const scoringResult = await scoreAts({
        optimizedProfile,
        jobAnalysis,
      });

      return {
        ...optimizedProfile,
        ...scoringResult,
        suggestedServices: [], 
      };
    },
    { 
      useCache: true, 
      inputForCache: {
        targetRole: input.targetRole,
        jobHash: input.jobDescription?.length, // Simple fingerprint for caching identical JDs
        selectedIds: [...(input.experiences?.map(e => e.id) || []), ...(input.projects?.map(p => p.id) || [])]
      }
    }
  );
}

export async function processQueuedJob(jobId: string) {
  const supabase = await createClient();
  
  try {
    const { data: job, error: fetchError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (fetchError || !job) throw new Error("Could not find or claim job.");

    const userId = job.user_id;
    const minimalPayload = job.payload as any;

    // PROMPT COMPRESSION: We pull and optimize the top 3 items even in the worker
    const [profileRes, experiencesRes, projectsRes, skillsRes, educationRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('work_experience').select('*').eq('user_id', userId).in('id', minimalPayload.selectedExperienceIds || []).limit(3),
      supabase.from('projects').select('*').eq('user_id', userId).in('id', minimalPayload.selectedProjectIds || []).limit(3),
      supabase.from('skills').select('*').eq('user_id', userId),
      supabase.from('education').select('*').eq('user_id', userId)
    ]);

    const profile = profileRes.data;
    if (!profile) throw new Error("User profile not found for optimization.");

    const aiInput: AiCvPortfolioGenerationInput = {
      userName: profile.name || "Candidate",
      userRole: profile.title || "",
      targetRole: minimalPayload.targetRole,
      jobDescription: minimalPayload.jobDescription,
      summary: profile.summary || "",
      experiences: (experiencesRes.data || []).map(e => ({
        id: e.id,
        company: e.company,
        role: e.role,
        startDate: e.start_date,
        endDate: e.end_date,
        description: e.description,
        achievements: e.achievements || []
      })),
      projects: (projectsRes.data || []).map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        techStack: p.tech_stack,
        role: p.role,
        achievements: p.achievements || []
      })),
      skills: (skillsRes.data || []).map(s => ({ id: s.id, name: s.name, category: s.category })),
      education: educationRes.data || [],
      outputFormat: minimalPayload.outputFormat || "CV",
      style: minimalPayload.style
    };

    const result = await aiCvPortfolioGeneration(aiInput);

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
    console.error("Worker failed for job:", jobId, error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}