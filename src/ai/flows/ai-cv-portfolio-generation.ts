'use server';
/**
 * @fileOverview Consolidated AI Optimization Engine.
 * Tailors professional data to a specific Job Description.
 * Follows a 4-Step Architecture: Keyword Extraction -> Skill Matching -> Experience Ranking -> Emphasized Generation.
 * Updated: Step 3 & 4 focus on "Highlighting Relevant Experience" by pivoting achievement wording.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';
import { analyzeJob } from './ai-job-analyzer';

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

const FullOptimizationOutputSchema = z.object({
  optimizedSummary: z.string(),
  optimizedSkills: z.array(SkillInputSchema),
  optimizedExperiences: z.array(ExperienceInputSchema),
  optimizedProjects: z.array(ProjectInputSchema),
  matchScore: z.number().min(0).max(100),
  matchedKeywords: z.array(z.string()).describe("Keywords extracted from JD found in both CV and Job Description"),
  missingKeywords: z.array(z.string()).describe("High-priority keywords extracted from JD missing in CV"),
  partialKeywords: z.array(z.string()).optional().describe("Keywords where the candidate has related experience but not a direct match"),
  improvementSuggestions: z.array(z.string()),
  markdownContent: z.string(),
  jobAnalysis: z.any().optional().describe("Step 1 results: Job Skill Map"),
});

export type AiCvPortfolioGenerationInput = {
  userName: string;
  userRole: string;
  targetRole?: string;
  jobDescription?: string;
  summary?: string;
  experiences: any[];
  projects: any[];
  skills: any[];
  education: any[];
  outputFormat: string;
  style?: string;
};

/**
 * Tailors the candidate profile to a specific Job Description using a 4-step pipeline.
 */
export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput) {
  // Step 1: Extraction (Smarter Analysis)
  const analysisResult = await analyzeJob(input.jobDescription || "");
  const jobAnalysis = analysisResult?.output;

  const cacheInput = {
    targetRole: input.targetRole,
    jobContent: input.jobDescription?.trim().substring(0, 1000),
    style: input.style,
    selectedIds: [
      ...(input.experiences?.map(e => e.id) || []), 
      ...(input.projects?.map(p => p.id) || [])
    ].sort()
  };

  return executeAiTask(
    'cv_full_optimization',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Career Architect and ATS Optimization Engine. 
Use the following STEP 1 ANALYSIS to perform Steps 2-4:

STEP 1 ANALYSIS (Job Skill Map):
- Extracted Title: ${jobAnalysis?.jobTitle}
- Core Skills: ${jobAnalysis?.coreSkills.join(', ')}
- Secondary Skills: ${jobAnalysis?.secondarySkills.join(', ')}
- Seniority: ${jobAnalysis?.seniority}

TARGET ROLE: ${input.targetRole || jobAnalysis?.jobTitle || "Technical Professional"}
JOB DESCRIPTION: 
${input.jobDescription || "Generic high-performance role."}

CANDIDATE DATA:
- Summary: ${input.summary}
- Skills: ${input.skills.map(s => s.name).join(', ')}
- History: ${input.experiences.map(e => `${e.role} at ${e.company}`).join(' | ')}
- Projects: ${input.projects.map(p => p.name).join(' | ')}

FOLLOW THIS 4-STEP PIPELINE ARCHITECTURE:

STEP 1: KEYWORD EXTRACTION (Complete)
Refer to the Job Skill Map above.

STEP 2: SKILL MATCHING (COMPARISON LAYER)
- Compare the "Job Skill Map" requirements against the candidate's entire professional history.
- IDENTIFY MATCHES: Direct alignment between profile and JD keywords.
- IDENTIFY PARTIALS: Candidate has related experience (e.g., they know "React" which is a partial for a role asking for "Performance optimization").
- IDENTIFY MISSING: Required keywords from JD that are explicitly absent from the profile.
- CALCULATE MATCH SCORE: Provide an honest ATS Match Score (0-100%).

STEP 3: EXPERIENCE RANKING (HIGHLIGHTING RELEVANCE)
- Re-order the experiences and projects. 
- The items that demonstrate the HIGHEST DENSITY of "matchedKeywords" and "coreSkills" must appear first. 

STEP 4: EMPHASIZED GENERATION (THE REWRITE)
- TAILOR SUMMARY: Rewrite the summary to anchor the candidate as the ideal fit, injecting core skills.
- HIGHLIGHT RELEVANT EXPERIENCE: This is the most critical step. Rewrite experience and project achievements to explicitly pivot toward the JD requirements.
  - RULE: Use the matched keywords naturally in the rewritten bullets.
  - EXAMPLE: Instead of "Built auth system", use "Developed high-performance React auth system using Next.js, optimizing for the performance metrics identified in the JD requirements."
  - Ensure the content remains truthful but shifts the "Highlight" to what the recruiter wants to see.
- PRESERVE IDs: You MUST return the exact "id" for every experience, project, and skill.

MATCH SCORE: Provide an honest ATS Match Score (0-100%) based on keyword density and seniority alignment.`,
        output: { schema: FullOptimizationOutputSchema },
      });

      return {
        output: { ...output!, jobAnalysis },
        usage: {
          promptTokens: (response?.usage?.promptTokens || 0) + (analysisResult?.usage?.promptTokens || 0),
          completionTokens: (response?.usage?.completionTokens || 0) + (analysisResult?.usage?.completionTokens || 0)
        }
      };
    },
    { 
      useCache: true, 
      inputForCache: cacheInput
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

    if (fetchError || !job) throw new Error("Job not found.");

    const userId = job.user_id;
    const minimalPayload = job.payload as any;

    const [profileRes, experiencesRes, projectsRes, skillsRes, educationRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('work_experience').select('*').eq('user_id', userId).in('id', minimalPayload.selectedExperienceIds || []).limit(5),
      supabase.from('projects').select('*').eq('user_id', userId).in('id', minimalPayload.selectedProjectIds || []).limit(5),
      supabase.from('skills').select('*').eq('user_id', userId),
      supabase.from('education').select('*').eq('user_id', userId)
    ]);

    const profile = profileRes.data;
    if (!profile) throw new Error("Profile missing.");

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
    console.error("Tailoring worker failed:", error.message);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
