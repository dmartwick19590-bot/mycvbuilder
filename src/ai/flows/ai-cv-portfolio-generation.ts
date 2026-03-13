'use server';
/**
 * @fileOverview Modular ATS-intelligent optimization engine.
 * Orchestrates Job Analysis, Smart Ranking, CV Optimization, and ATS Scoring.
 * Optimized with minimal queue payloads and internal data fetching.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { analyzeJob } from './ai-job-analyzer';
import { optimizeCv } from './ai-cv-optimizer';
import { scoreAts } from './ai-ats-scorer';
import { logAIRequest, logAIError, logAIJobTrace } from '@/lib/logger';
import { retryAI } from '@/lib/ai-retry';
import { createClient } from '@/lib/supabase/server';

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

/**
 * Truncates long text to prevent token budget explosion.
 */
function truncateText(text: string | null | undefined, limit: number = 2500): string {
  if (!text) return "";
  return text.length > limit ? text.substring(0, limit) + "..." : text;
}

/**
 * Calculates a relevance score for projects based on Job Analysis.
 */
function rankProjects(projects: any[], jobAnalysis: any, targetRole?: string) {
  if (!jobAnalysis || !projects.length) return projects;

  const jobTech = (jobAnalysis.technologies || []).map((t: string) => t.toLowerCase());
  const jobKeywords = (jobAnalysis.keywords || []).map((k: string) => k.toLowerCase());
  const targetRoleLower = targetRole?.toLowerCase() || '';

  return [...projects].sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;

    const techA = a.techStack?.toLowerCase() || '';
    const descA = a.description?.toLowerCase() || '';
    const roleA = a.role?.toLowerCase() || '';

    jobTech.forEach(t => { if (techA.includes(t)) scoreA += 3; });
    jobKeywords.forEach(k => { if (descA.includes(k)) scoreA += 2; });
    if (targetRoleLower && roleA.includes(targetRoleLower)) scoreA += 1;

    const techB = b.techStack?.toLowerCase() || '';
    const descB = b.description?.toLowerCase() || '';
    const roleB = b.role?.toLowerCase() || '';

    jobTech.forEach(t => { if (techB.includes(t)) scoreB += 3; });
    jobKeywords.forEach(k => { if (descB.includes(k)) scoreB += 2; });
    if (targetRoleLower && roleB.includes(targetRoleLower)) scoreB += 1;

    return scoreB - scoreA;
  });
}

/**
 * Core AI Generation Logic
 */
export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput) {
  const startTime = Date.now();
  try {
    // 1. Validation & Payload Sanitization
    if (!input.userName) throw new Error("User name is missing.");
    
    const prunedInput = {
      ...input,
      jobDescription: truncateText(input.jobDescription, 4000),
      summary: truncateText(input.summary, 1500),
      projects: (input.projects || []).map(p => ({
        id: p.id,
        name: p.name,
        description: truncateText(p.description, 2000),
        techStack: p.techStack,
        role: p.role,
        achievements: p.achievements
      })),
      experiences: (input.experiences || []).map(e => ({
        id: e.id,
        company: e.company,
        role: e.role,
        startDate: e.startDate,
        endDate: e.endDate,
        description: truncateText(e.description, 2000),
        achievements: e.achievements || []
      }))
    };

    if (!prunedInput.projects?.length && !prunedInput.experiences?.length) {
      throw new Error("Add at least one project or experience to optimize.");
    }

    // 2. Stage 1: Job Analysis
    let jobAnalysis = null;
    if (prunedInput.jobDescription) {
      jobAnalysis = await retryAI(() => analyzeJob(prunedInput.jobDescription!));
    }

    // 3. Stage 2: Smart Ranking & CV Optimization
    const rankedProjects = rankProjects(prunedInput.projects || [], jobAnalysis, prunedInput.targetRole);

    const optimizedProfile = await retryAI(() => optimizeCv({
      summary: prunedInput.summary,
      skills: prunedInput.skills,
      experiences: prunedInput.experiences,
      projects: rankedProjects,
      jobAnalysis,
      targetRole: prunedInput.targetRole,
    }));

    // 4. Stage 3: ATS Scoring
    const scoringResult = await retryAI(() => scoreAts({
      optimizedProfile,
      jobAnalysis,
    }));

    const result = {
      ...optimizedProfile,
      ...scoringResult,
      suggestedServices: [], 
    };

    // Logging
    await logAIRequest({
      model: "gemini-2.0-flash",
      status: "success",
      latency: Date.now() - startTime,
      prompt_text: `Optimization for ${prunedInput.targetRole}. JD Present: ${!!prunedInput.jobDescription}`,
      response_text: JSON.stringify(result, null, 2)
    });

    return result;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Internal AI error';
    
    await logAIRequest({
      model: "gemini-2.0-flash",
      status: "error",
      latency: Date.now() - startTime,
      error: errorMsg,
      prompt_text: JSON.stringify(input, null, 2)
    });

    await logAIError({
      error_type: 'AI_GENERATION_FAILED',
      message: errorMsg,
      stack: error instanceof Error ? error.stack : undefined,
      payload: input
    });

    console.error('AI GENERATION FAILED:', error);
    throw new Error(errorMsg);
  }
}

/**
 * Server-Side AI Worker: Optimized to fetch full user data internally.
 */
export async function processQueuedJob(jobId: string) {
  const startTime = Date.now();
  const supabase = await createClient();
  
  try {
    // 1. Move to Processing
    const { data: job, error: fetchError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (fetchError || !job) throw new Error("Could not find or claim job.");

    const userId = job.user_id;
    const minimalPayload = job.payload as any;

    // 2. CRITICAL OPTIMIZATION: Internal data fetching
    const [profileRes, experiencesRes, projectsRes, skillsRes, educationRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('work_experience').select('*').eq('user_id', userId).in('id', minimalPayload.selectedExperienceIds || []),
      supabase.from('projects').select('*').eq('user_id', userId).in('id', minimalPayload.selectedProjectIds || []),
      supabase.from('skills').select('*').eq('user_id', userId),
      supabase.from('education').select('*').eq('user_id', userId)
    ]);

    const profile = profileRes.data;
    if (!profile) throw new Error("User profile not found for optimization.");

    // Prepare full input for AI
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

    // 3. Run AI Flow
    const result = await aiCvPortfolioGeneration(aiInput);

    // 4. Complete Job
    await supabase
      .from('ai_jobs')
      .update({ 
        status: 'completed', 
        result, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', jobId);

    // 5. Record Job Trace for Debugging
    await logAIJobTrace({
      jobId,
      model: "gemini-2.0-flash",
      status: "success",
      latency: Date.now() - startTime
    });

    return { success: true };
  } catch (error: any) {
    console.error("Worker failed for job:", jobId, error);
    
    await supabase
      .from('ai_jobs')
      .update({ 
        status: 'failed', 
        error: error.message, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', jobId);

    // Record Failure Trace
    await logAIJobTrace({
      jobId,
      model: "gemini-2.0-flash",
      status: "error",
      latency: Date.now() - startTime,
      error: error.message
    });

    return { success: false, error: error.message };
  }
}
