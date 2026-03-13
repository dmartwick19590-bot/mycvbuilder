'use server';
/**
 * @fileOverview Modular ATS-intelligent optimization engine.
 * Orchestrates Job Analysis, Smart Ranking, CV Optimization, and ATS Scoring.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { analyzeJob } from './ai-job-analyzer';
import { optimizeCv } from './ai-cv-optimizer';
import { scoreAts } from './ai-ats-scorer';
import { logAiError } from '@/lib/observability';
import { logAIRequest } from '@/lib/logger';
import { retryAI } from '@/lib/ai-retry';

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
 * Calculates a relevance score for projects based on Job Analysis.
 * Scoring: +3 for Tech Match, +2 for Keyword Match, +1 for Role Match.
 */
function rankProjects(projects: any[], jobAnalysis: any, targetRole?: string) {
  if (!jobAnalysis || !projects.length) return projects;

  const jobTech = (jobAnalysis.technologies || []).map((t: string) => t.toLowerCase());
  const jobKeywords = (jobAnalysis.keywords || []).map((k: string) => k.toLowerCase());
  const targetRoleLower = targetRole?.toLowerCase() || '';

  return [...projects].sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;

    // Scoring Project A
    const techA = a.techStack?.toLowerCase() || '';
    const descA = a.description?.toLowerCase() || '';
    const roleA = a.role?.toLowerCase() || '';

    jobTech.forEach(t => { if (techA.includes(t)) scoreA += 3; });
    jobKeywords.forEach(k => { if (descA.includes(k)) scoreA += 2; });
    if (targetRoleLower && roleA.includes(targetRoleLower)) scoreA += 1;

    // Scoring Project B
    const techB = b.techStack?.toLowerCase() || '';
    const descB = b.description?.toLowerCase() || '';
    const roleB = b.role?.toLowerCase() || '';

    jobTech.forEach(t => { if (techB.includes(t)) scoreB += 3; });
    jobKeywords.forEach(k => { if (descB.includes(k)) scoreB += 2; });
    if (targetRoleLower && roleB.includes(targetRoleLower)) scoreB += 1;

    return scoreB - scoreA;
  });
}

export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput) {
  const startTime = Date.now();
  try {
    // 1. Validation
    if (!input.userName) throw new Error("User name is missing.");
    if (!input.projects?.length && !input.experiences?.length) {
      throw new Error("Add at least one project or experience to optimize.");
    }

    // 2. Stage 1: Job Analysis (if JD provided) - Wrapped with Retry
    let jobAnalysis = null;
    if (input.jobDescription) {
      jobAnalysis = await retryAI(() => analyzeJob(input.jobDescription!.slice(0, 4000)));
    }

    // 3. Stage 2: Smart Ranking & CV Optimization - Wrapped with Retry
    const rankedProjects = rankProjects(input.projects || [], jobAnalysis, input.targetRole);

    const optimizedProfile = await retryAI(() => optimizeCv({
      summary: input.summary,
      skills: input.skills,
      experiences: input.experiences,
      projects: rankedProjects,
      jobAnalysis,
      targetRole: input.targetRole,
    }));

    // 4. Stage 3: ATS Scoring - Wrapped with Retry
    const scoringResult = await retryAI(() => scoreAts({
      optimizedProfile,
      jobAnalysis,
    }));

    const result = {
      ...optimizedProfile,
      ...scoringResult,
      suggestedServices: [], 
    };

    // Logging to AI Requests
    await logAIRequest({
      model: "gemini-2.0-flash",
      status: "success",
      latency: Date.now() - startTime,
      prompt_text: `Optimization for ${input.targetRole}. JD Present: ${!!input.jobDescription}`,
      response_text: JSON.stringify(result, null, 2)
    });

    return result;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Internal AI error';
    
    // Logging failure
    await logAIRequest({
      model: "gemini-2.0-flash",
      status: "error",
      latency: Date.now() - startTime,
      error: errorMsg,
      prompt_text: JSON.stringify(input, null, 2)
    });

    // Log failure for forensic debugging
    logAiError({
      error_type: 'AI_GENERATION_FAILED',
      message: errorMsg,
      stack: error instanceof Error ? error.stack : undefined,
      payload: input
    });

    console.error('AI GENERATION FAILED:', error);
    throw new Error(errorMsg);
  }
}
