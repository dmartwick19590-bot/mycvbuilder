'use server';
/**
 * @fileOverview Consolidated AI Optimization Engine.
 * Tailors professional data to a specific Job Description.
 * Follows a 5-Step Architecture: Keyword Extraction -> Skill Matching -> Emphasized Generation -> Strategic Ranking -> Summary Anchoring.
 * Updated: Includes Granular Match Score Breakdown and Strategic Learning Paths.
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
  scoreBreakdown: z.object({
    skills: z.number().min(0).max(100).describe("Percentage match for technical keywords."),
    experience: z.number().min(0).max(100).describe("Percentage match for role relevance and seniority."),
    tools: z.number().min(0).max(100).describe("Percentage match for secondary tools and software.")
  }),
  matchedKeywords: z.array(z.string()).describe("Keywords extracted from JD found in both CV and Job Description"),
  missingKeywords: z.array(z.string()).describe("High-priority keywords extracted from JD missing in CV"),
  partialKeywords: z.array(z.string()).optional().describe("Keywords where the candidate has related experience but not a direct match"),
  improvementSuggestions: z.array(z.string()).describe("3-step Strategic Learning Path based on missing keywords."),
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
 * Tailors the candidate profile to a specific Job Description using a 5-step pipeline.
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
Use the following STEP 1 ANALYSIS to perform Steps 2-5:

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

FOLLOW THIS 5-STEP PIPELINE ARCHITECTURE:

STEP 1: KEYWORD EXTRACTION (Complete)
Refer to the Job Skill Map above.

STEP 2: SKILL MATCHING & SCORING
- Compare requirements against the candidate's history.
- IDENTIFY MATCHES: Direct alignment.
- IDENTIFY PARTIALS: Related experience.
- IDENTIFY MISSING: Critical JD keywords absent from profile.
- CALCULATE MATCH SCORE: Provide an honest ATS Match Score (0-100%).
- BREAKDOWN SCORING: 
  1. SKILLS: How many core technical keywords match?
  2. EXPERIENCE: How well does the roles/years/seniority align?
  3. TOOLS: How well do secondary software and frameworks align?
- CAREER GUIDANCE: Create a 3-step 'Recommended Learning Path' in the improvementSuggestions field. Focus on bridging the gap for the most critical missingKeywords.

STEP 3: EMPHASIZED GENERATION (THE REWRITE)
- HIGHLIGHT RELEVANT EXPERIENCE: Pivot experience and project achievements to mirror the JD requirements.
  - RULE: Use the matched keywords naturally in the rewritten bullets.
  - Ensure the content remains truthful but shifts the "Emphasis" to what the recruiter wants to see.

STEP 4: STRATEGIC REORDERING (THE RANKING)
- Re-order the "optimizedExperiences" and "optimizedProjects" arrays in the output.
- CRITICAL RULE: The items that demonstrate the HIGHEST RELEVANCE and HIGHEST DENSITY of matched Core Skills MUST appear first.

STEP 5: SUMMARY ANCHORING (THE MIRROR)
- TAILOR SUMMARY: Rewrite the professional summary to act as a mirror for the job description.
- Use the candidate's actual experience but frame it using the "Core Skills" and "Job Title" from Step 1.
- Ensure the first sentence explicitly positions the candidate as the professional the JD is asking for.

PRESERVE IDs: You MUST return the exact "id" for every experience, project, and skill.`,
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
