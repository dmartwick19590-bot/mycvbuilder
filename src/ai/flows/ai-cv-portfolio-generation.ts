'use server';
/**
 * @fileOverview Consolidated AI Optimization Engine.
 * Tailors professional data to a specific Job Description and Target Role.
 * Follows a 7-Step Architecture: Keyword Extraction -> Skill Matching -> Experience Ranking -> CV Regeneration -> Summary Anchoring -> Project Suggestions -> Style-Tone Alignment.
 * Updated with Step 2 Score Breakdown for the Job Match Dashboard.
 * UPDATED: Integrated Strict Relevance Filtering, Semantic Cross-Domain Translation, Target Role Anchoring, and Verbal Style Alignment.
 * FINAL LAYER: Multi-Step "Brain" Ranking Pipeline for Relevance, Selection, and Jargon Sanitization.
 * REFINEMENT: Replaced hard-omission rules with a Relevance Threshold (Score < 4) to support hybrid professional roles.
 * NEW: Integrated EVIDENCE WEIGHTING (Relevance, Impact, Recency, Duration) to ensure better signals rise to the top.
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
 * Tailors the candidate profile using a refined 7-step pipeline.
 * Explicitly optimized for Step 2: Scoring, Step 4: Semantic Translation, Step 5: Target Anchoring, and Step 7: Style Alignment.
 * Includes the "Brain" Ranking steps for Relevance and Jargon Sanitization.
 * Implements Evidence Weighting to ensure the strongest professional proof rises to the top.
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

RELEVANCE THRESHOLD RULE:
You must act as a strategic gatekeeper. Use a 1-10 scoring system for every piece of information.
IF a specific project, tool, or work experience scores BELOW 4 in relevance to [${input.targetRole}], you MUST OMIT it entirely.
- HYBRID EXCEPTION: If a tool (e.g., Python, OBS) or skill provides secondary value to the primary target (e.g., Technical Video Editor), you may keep it if it scores 4 or higher.

SEMANTIC CROSS-DOMAIN TRANSLATION RULE:
When the candidate is pivoting industries, you MUST translate the "Value" of their work into the language of the target domain.
- FOCUS on underlying skills: Optimization, Scale, Leadership, or Architecture.
- Translate technical jargon into industry-native synonyms.

TARGET ROLE ANCHORING (THE NARRATIVE LENS):
Every sentence must be refracted through the lens of the Target Role.
1. FIRST-SENTENCE ANCHOR: The Summary MUST start with the Target Role. 
2. KEYWORD DOMINANCE: Ensure top 10 industry keywords are dominant in 'optimizedSkills' and woven into 'optimizedSummary'.

STYLE-TONE ALIGNMENT (VERBAL PERSONA) RULE:
You MUST adjust your vocabulary and sentence structure based on the selected Visual Style: [${input.style || "Developer"}]

FOLLOW THIS 7-STEP "BRAIN" PIPELINE ARCHITECTURE:

STEP 1: EVIDENCE WEIGHTING & RELEVANCE RANKING
Evaluate every project and experience item using a multi-factor weighting system:
1. CONTEXTUAL RELEVANCE (40%): How well the role/project aligns with [${input.targetRole}].
2. IMPACT STRENGTH (30%): Quality and magnitude of quantifiable proof/metrics provided in 'achievements' or 'description'.
3. RECENCY (20%): Prioritize recent achievements over historical ones.
4. DURATION & DEPTH (10%): Value significant career blocks and complex projects over short-term blips.
- Assign a weighted final score (1-10).
- OMIT any items scoring < 4 unless they contain high transferable value.

STEP 2: STRATEGIC SELECTION & SORTING
- Select ONLY the TOP 5 highest-ranking items total across both Projects and Experiences. 
- SORT the output so the items with the HIGHEST scores (The Strongest Proof) appear first.
- Omit all low-signal entries.

STEP 3: SEMANTIC REGENERATION (REFINEMENT)
- Rewrite the descriptions and achievements for the selected items using terminology native to the [${input.targetRole}] industry.

STEP 4: JARGON VALIDATION & SANITIZATION (VALIDATION)
- Check for high-threshold technical terms mismatch. 
- REMOVE THEM if they score < 4. Replace with generic industry-standard synonyms.

STEP 5: SUMMARY ANCHORING
- Position the candidate as a "${input.targetRole}" in the very first sentence.

STEP 6: PROJECT GAP BRIDGING
- Suggest 3 concrete technical projects to bridge "Missing Keywords".

STEP 7: STYLE-TONE POLISH
- Final pass to ensure vocabulary matches the [${input.style || "Developer"}] persona.

CANDIDATE BASELINE DATA:
- Current Title: ${input.userRole}
- Summary: ${input.summary}
- Skills: ${input.skills.map(s => s.name).join(', ')}
- History: ${input.experiences.map(e => `${e.role} at ${e.company} (ID: ${e.id}, Dates: ${e.startDate} - ${e.endDate || 'Present'}, Achievements: ${e.achievements?.join('; ')})`).join(' | ')}
- Projects: ${input.projects.map(p => `${p.name} (ID: ${p.id}, Description: ${p.description}, Stack: ${p.techStack}, Achievements: ${p.achievements?.join('; ')})`).join(' | ')}
- Education: ${input.education.map(edu => `${edu.degree} from ${edu.institution} (${edu.endDate})`).join(' | ')}

STRICT DATA INTEGRITY RULES:
1. PRESERVE IDs: You MUST return the exact "id" for every experience, project, and skill.
2. PRESERVE DATES: You MUST return the exact "startDate" and "endDate" provided.
3. PRESERVE NAMES: You MUST return the exact "company" and "role" names for the history items.
4. SORT BY SIGNAL: The 'optimizedExperiences' and 'optimizedProjects' arrays MUST be sorted by their relevance/evidence score (Highest first).`,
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
