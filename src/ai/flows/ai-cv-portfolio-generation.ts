'use server';
/**
 * @fileOverview Consolidated AI Optimization Engine with Knowledge Graph Reasoning.
 * Tailors professional data to a specific Job Description and Target Role.
 * Follows a 7-Step Architecture: Graph Reasoning -> Keyword Extraction -> Skill Matching -> Experience Ranking -> CV Regeneration -> Summary Anchoring -> Style-Tone Alignment.
 * UPDATED: Integrated Career Knowledge Graph reasoning to identify cross-entity synergy.
 * UPDATED: Added Graph-Based Pivot Logic for intelligent branch pruning.
 * UPDATED: Added Graph Path Synthesis for narrative bridging during career pivots.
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
  workId: z.string().optional().nullable(),
});

const ExperienceInputSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  achievements: z.array(z.string()).optional().default([]),
  linkedProjectIds: z.array(z.string()).optional(),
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
 * Tailors the candidate profile using a Career Knowledge Graph pipeline.
 * Explicitly optimized for Cross-Entity Signal Synthesis and Semantic Domain Translation.
 */
export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput) {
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
        prompt: `You are a Senior Executive Talent Architect and Career Knowledge Graph Engine.
Your primary objective is to transform the Candidate's relational data into a high-fidelity professional artifact for the Target Role.

TARGET ROLE: ${input.targetRole || jobAnalysis?.jobTitle || "Technical Professional"}
JOB DESCRIPTION: 
${input.jobDescription || "Standard high-performance role."}

STEP 0: KNOWLEDGE GRAPH REASONING (RELATIONAL SYNTHESIS)
Treat the input data as a connected graph of nodes (Work, Projects, Skills, Tools).
1. TRAVERSE CONNECTIONS: Identify how specific Projects provide "Artifact Proof" for specific Roles.
2. CLUSTER ANALYSIS: Identify "Domain Nodes" (e.g., if a Project uses "Premiere" and is linked to a "Content" role, anchor this as a "Video Production" cluster).
3. INFER IMPLICIT NODES: If a cluster represents a high-level skill (e.g. "Scalability") not explicitly listed, you are authorized to inject it into the 'optimizedSummary'.

GRAPH-BASED PIVOT LOGIC (BRANCH PRUNING):
Execute Career Pivot reasoning using the Knowledge Graph:
1. START at the [Target Role] node.
2. IDENTIFY PRIMARY PATHS: Select all nodes directly connected to [${input.targetRole}].
3. FOLLOW TRANSITIVE CONNECTIONS: (e.g., Target: Video Editor -> requires Video Editing -> connected to Storytelling -> connected to Content Creation).
4. SELECT CONNECTED NODES: Retain all nodes on these active paths.
5. PRUNE DISCONNECTED BRANCHES: Drop all nodes that exist on "Isolated Branches" (e.g., "Python", "PostgreSQL", or "Database Optimization" when the target is strictly creative).
6. HYBRID EXCEPTION: Bridging disconnected branches is ONLY allowed if the node supports the story (e.g., "Python for transcode automation"). If no bridge exists, OMIT IT.

GRAPH PATH SYNTHESIS (THE NARRATIVE BRIDGE):
When pivoting industries, you MUST identify the shortest logical path between the user's history and the Target Role.
Example: Backend Developer -> Automation -> Production Pipelines -> Video Editor.
Rewrite the Summary and Achievements to emphasize the "Target Domain Value" found along this path.

RELEVANCE THRESHOLD RULE:
Use a 1-10 scoring system for every piece of information.
IF a specific project, tool, or work experience scores BELOW 4 in relevance to [${input.targetRole}], you MUST OMIT it entirely.
- HYBRID EXCEPTION: If a tool (e.g., Python, OBS) provides secondary value to the primary target (e.g., Technical Video Editor), you may keep it if it scores 4 or higher.

SEMANTIC CROSS-DOMAIN TRANSLATION:
When pivoting industries, translate the "Value" of work into the language of the target domain.
- FOCUS on underlying skills: Optimization, Scale, Leadership, or Architecture.
- Translate technical jargon into industry-native synonyms.

VERBAL PERSONA ALIGNMENT:
Adjust vocabulary based on the Visual Style: [${input.style || "Developer"}]

FOLLOW THIS "BRAIN" PIPELINE:

STEP 1: EVIDENCE WEIGHTING & RELEVANCE RANKING
Evaluate nodes using:
1. CONTEXTUAL RELEVANCE (40%): Alignment with [${input.targetRole}].
2. IMPACT STRENGTH (30%): Quality of metrics.
3. RECENCY (20%): Prioritize current proof.
4. DURATION & DEPTH (10%): Value long-term contributions.
- SORT the output so the strongest proof (Highest Signal) appears first.

STEP 2: STRATEGIC SELECTION & SORTING
- Select ONLY the TOP 5 highest-ranking items total across Projects and Experiences. 

STEP 3: SEMANTIC REGENERATION (REFINEMENT)
- Rewrite using terminology native to the [${input.targetRole}] industry.

STEP 4: JARGON VALIDATION & SANITIZATION
- Remove software jargon (e.g. React, MongoDB) if pivoting to a non-dev role and score < 4. Replace with "Modern Workflow Tools".

STEP 5: SUMMARY ANCHORING
- Position the candidate as a "${input.targetRole}" in the first 3 words. Use the GRAPH PATH logic to bridge the previous identity to the new one.

CANDIDATE BASELINE GRAPH:
- Current Title: ${input.userRole}
- Summary: ${input.summary}
- Skills: ${input.skills.map(s => s.name).join(', ')}
- History Nodes: ${input.experiences.map(e => `${e.role} at ${e.company} (ID: ${e.id}, Dates: ${e.startDate} - ${e.endDate || 'Present'}, Achievements: ${e.achievements?.join('; ')})`).join(' | ')}
- Artifact Nodes: ${input.projects.map(p => `${p.name} (ID: ${p.id}, LinkedToJob: ${p.workId || 'None'}, Stack: ${p.techStack}, Achievements: ${p.achievements?.join('; ')})`).join(' | ')}
- Education: ${input.education.map(edu => `${edu.degree} from ${edu.institution} (${edu.endDate})`).join(' | ')}

STRICT DATA INTEGRITY:
1. PRESERVE IDs: Return exact "id".
2. PRESERVE DATES: Return exact "startDate" and "endDate" exactly as provided.
3. PRESERVE NAMES: Return exact "company" and "role" names.
4. SORT BY SIGNAL: Output must be in descending order of weighted relevance score.`,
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
 * Updated to enrich data with Knowledge Graph relationships.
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

    // Knowledge Graph Mapping: Associate Projects with their Experiences for the AI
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
        achievements: p.achievements || [],
        workId: p.work_id // THE GRAPH LINK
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
