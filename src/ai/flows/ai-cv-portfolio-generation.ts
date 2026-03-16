'use server';
/**
 * @fileOverview Consolidated AI Optimization Engine.
 * Tailors professional data to a specific Job Description and Target Role.
 * Follows a 6-Step Architecture: Keyword Extraction -> Skill Matching -> Experience Ranking -> CV Regeneration -> Summary Anchoring -> Project Suggestions.
 * Updated with Step 2 Score Breakdown for the Job Match Dashboard.
 * UPDATED: Integrated Strict Relevance Filtering, Semantic Cross-Domain Translation, and Target Role Anchoring.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';
import { analyzeJob } from './ai-job-analyzer';
import { MAX_AI_DURATION } from '@/ai/config';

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
  suggestedBridgeProjects: z.array(z.object({
    title: z.string(),
    description: z.string(),
    difficulty: z.enum(["Beginner", "Intermediate", "Advanced", "Architect"])
  })).describe("3 specific project ideas to prove mastery of missing skills."),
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
 * Tailors the candidate profile using a refined 6-step pipeline.
 * Explicitly optimized for Step 2: Scoring, Step 4: Semantic Translation, and Step 5: Target Anchoring.
 */
export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput) {
  // Step 1: Extraction (Smarter Analysis)
  let jobAnalysis = null;
  if (input.jobDescription && input.jobDescription.trim().length > 10) {
    const analysisResult = await analyzeJob(input.jobDescription);
    jobAnalysis = analysisResult?.output || analysisResult;
  } else {
    jobAnalysis = {
      jobTitle: input.targetRole || "Technical Professional",
      coreSkills: [],
      secondarySkills: [],
      seniority: "Professional",
      keywords: []
    };
  }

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
        prompt: `You are a Senior Executive Talent Architect and industry-specific CV Tailoring Engine.
Your primary objective is to transform the Candidate's data into a high-fidelity professional artifact for the Target Role.

TARGET ROLE: ${input.targetRole || jobAnalysis?.jobTitle || "Technical Professional"}
JOB DESCRIPTION: 
${input.jobDescription || "Standard high-performance role."}

STRICT RELEVANCE FILTERING RULE (THE PRUNING LAYER):
You must act as a gatekeeper. Your profile data is a "Raw Ingredient Pool," not a mandatory list. 
IF a specific project, tool (e.g. Redis, MongoDB), or work experience is purely technical/software-focused and provides ZERO relevance or signal for a non-technical role (e.g. Video Editor), you MUST OMIT it entirely from the output.
- EXCEPTION: If a skill is transferable (e.g. "Project Management" or "Agile"), proceed to SEMANTIC TRANSLATION.
- CRITICAL: Do NOT include software engineering tools (PostgreSQL, gRPC, Docker) on a Creative/Media CV unless explicitly requested in the JD.

SEMANTIC CROSS-DOMAIN TRANSLATION RULE:
When the candidate is pivoting industries (e.g. Developer -> Video Editor), you MUST translate the "Value" of their work into the language of the target domain.
- IF candidate "Optimized database queries for speed" AND target is "Video Editor":
  REWRITE AS: "Architected efficient digital asset management workflows to reduce rendering bottlenecks and accelerate production turnarounds."
- IF candidate "Built scalable microservices" AND target is "Social Media Strategist":
  REWRITE AS: "Developed multi-channel content distribution systems to handle high-volume audience engagement and ensure consistent brand delivery."
- FOCUS on the underlying skill: Optimization, Scale, Leadership, or Architecture.

TARGET ROLE ANCHORING (THE NARRATIVE LENS):
Every sentence must be refracted through the lens of the Target Role.
1. FIRST-SENTENCE ANCHOR: The Summary MUST start with the Target Role. 
   - Mandatory format: "Dedicated ${input.targetRole || "Professional"} with a background in [Original Domain]..."
2. KEYWORD DOMINANCE: Identify the top 10 keywords for ${input.targetRole || "this position"}. Ensure these keywords are dominant in the 'optimizedSkills' section and woven naturally into 'optimizedSummary'.
3. NARRATIVE PIVOT: Frame previous experience as a foundational strength for the current target, rather than a disconnected past.

FOLLOW THIS 6-STEP PIPELINE ARCHITECTURE:

STEP 1: SKILL EXTRACTION (COMPLETED)
Identify Core vs Secondary skills.

STEP 2: SKILL MATCHING, SCORING & WEIGHTING
- Compare "Candidate Skills" against "Job Requirements".
- Calculate a strict overall MATCH SCORE (0-100%).
- PERFORM WEIGHTED KEYWORD CHECK: Prioritize top 10 keywords for ${input.targetRole}.
- OMIT any candidate skill that does not align with the industry of the Target Role.

STEP 3: EXPERIENCE RANKING & OMISSION
- Re-order "optimizedProjects" and "optimizedExperiences" based on relevance to the JD.
- OMIT any experience or project that provides zero signal for the target industry.

STEP 4: SEMANTIC REGENERATION (ACHIEVEMENT REWRITING)
- Rewrite every bullet point to be high-impact and technically dense for the TARGET INDUSTRY.
- Apply SEMANTIC TRANSLATION rules to ensure all achievements sound native to the target domain.
- Use industry-specific terminology (e.g. "Post-production pipeline" instead of "CI/CD pipeline").

STEP 5: SUMMARY ANCHORING (THE LENS)
- Position the candidate as a "${input.targetRole}" in the very first sentence.
- "Dedicated ${input.targetRole} with a background in [Original Industry]..."

STEP 6: PROJECT GAP BRIDGING
- Suggest 3 concrete technical projects to bridge "Missing Keywords".

CANDIDATE BASELINE DATA:
- Current Title: ${input.userRole}
- Summary: ${input.summary}
- Skills: ${input.skills.map(s => s.name).join(', ')}
- History: ${input.experiences.map(e => `${e.role} at ${e.company} (ID: ${e.id}, Dates: ${e.startDate} - ${e.endDate || 'Present'})`).join(' | ')}
- Projects: ${input.projects.map(p => `${p.name} (ID: ${p.id})`).join(' | ')}
- Education: ${input.education.map(edu => `${edu.degree} from ${edu.institution} (${edu.endDate})`).join(' | ')}

STRICT DATA INTEGRITY RULES:
1. PRESERVE IDs: You MUST return the exact "id" for every experience, project, and skill you choose to include.
2. PRESERVE DATES: You MUST return the exact "startDate" and "endDate" provided.
3. PRESERVE NAMES: You MUST return the exact "company" and "role" names for the history items.`,
        output: { schema: FullOptimizationOutputSchema },
      });

      return {
        output: { ...output!, jobAnalysis },
        usage: {
          promptTokens: response?.usage?.promptTokens || 0,
          completionTokens: response?.usage?.completionTokens || 0
        }
      };
    },
    { 
      useCache: true, 
      inputForCache: cacheInput
    }
  );
}

/**
 * Worker for background tailoring jobs.
 * Hardened against serialization faults and payload destructuring errors.
 */
export async function processQueuedJob(jobId: string) {
  const supabase = await createClient();
  
  try {
    const { data: job, error: fetchError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (fetchError || !job) throw new Error(`Job not found or inaccessible: ${fetchError?.message || 'Empty'}`);

    const userId = job.user_id;
    // Robust payload parsing to handle potential stringified JSON from Supabase
    const payload = typeof job.payload === 'string' ? JSON.parse(job.payload) : job.payload;
    const minimalPayload = payload || {};

    const [profileRes, experiencesRes, projectsRes, skillsRes, educationRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('work_experience').select('*').eq('user_id', userId).in('id', minimalPayload.selectedExperienceIds || []).limit(10),
      supabase.from('projects').select('*').eq('user_id', userId).in('id', minimalPayload.selectedProjectIds || []).limit(10),
      supabase.from('skills').select('*').eq('user_id', userId),
      supabase.from('education').select('*').eq('user_id', userId)
    ]);

    const profile = profileRes.data;
    if (!profile) throw new Error("Profile record not found for user.");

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
      education: (educationRes.data || []).map(edu => ({
        institution: edu.institution,
        degree: edu.degree,
        endDate: edu.end_date
      })),
      outputFormat: minimalPayload.outputFormat || "CV",
      style: minimalPayload.style
    };

    const result = await aiCvPortfolioGeneration(aiInput);
    
    // CRITICAL: Force serialization to prevent "Unexpected response" faults in Next.js 15
    const serializableResult = JSON.parse(JSON.stringify(result));

    await supabase
      .from('ai_jobs')
      .update({ 
        status: 'completed', 
        result: serializableResult, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', jobId);

    return { success: true };
  } catch (error: any) {
    const errorMessage = error?.message || "Unknown internal tailoring fault";
    console.error("Tailoring worker failed:", errorMessage);
    
    try {
      await supabase.from('ai_jobs').update({ 
        status: 'failed', 
        error: errorMessage, 
        updated_at: new Date().toISOString() 
      }).eq('id', jobId);
    } catch (dbError) {
      console.error("Critical: Failed to record failure status in DB:", dbError);
    }

    return { success: false, error: errorMessage };
  }
}
