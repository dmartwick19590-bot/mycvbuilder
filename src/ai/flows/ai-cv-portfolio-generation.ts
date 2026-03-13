'use server';
/**
 * @fileOverview Modular ATS-intelligent optimization engine.
 * Orchestrates Job Analysis, CV Optimization, and ATS Scoring.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { analyzeJob } from './ai-job-analyzer';
import { optimizeCv } from './ai-cv-optimizer';
import { scoreAts } from './ai-ats-scorer';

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

export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput) {
  try {
    // 1. Validation
    if (!input.userName) throw new Error("User name is missing.");
    if (!input.projects?.length && !input.experiences?.length) {
      throw new Error("Add at least one project or experience to optimize.");
    }

    // 2. Stage 1: Job Analysis (if JD provided)
    let jobAnalysis = null;
    if (input.jobDescription) {
      jobAnalysis = await analyzeJob(input.jobDescription.slice(0, 4000));
    }

    // 3. Stage 2: CV Optimization
    const optimizedProfile = await optimizeCv({
      summary: input.summary,
      skills: input.skills,
      experiences: input.experiences,
      projects: input.projects,
      jobAnalysis,
      targetRole: input.targetRole,
    });

    // 4. Stage 3: ATS Scoring
    const scoringResult = await scoreAts({
      optimizedProfile,
      jobAnalysis,
    });

    // 5. Final Assembly
    return {
      ...optimizedProfile,
      ...scoringResult,
      suggestedServices: [], // Optional addition
    };
  } catch (error) {
    console.error('AI GENERATION FAILED:', error);
    throw new Error(error instanceof Error ? error.message : 'Internal AI error');
  }
}
