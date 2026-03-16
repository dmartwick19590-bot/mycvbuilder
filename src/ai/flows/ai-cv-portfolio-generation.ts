'use server';
/**
 * @fileOverview Consolidated AI Optimization Engine with Knowledge Graph Reasoning.
 * Tailors professional data to a specific Job Description and Target Role.
 * Follows a 7-Step Architecture: Graph Reasoning -> Keyword Extraction -> Skill Matching -> Experience Ranking -> CV Regeneration -> Summary Anchoring -> Style-Tone Alignment.
 * UPDATED: Integrated Core Graph Architecture (User, Skill, Project, Role, Tool, Industry, Achievement).
 * UPDATED: Added relational path traversal logic (HAS_SKILL, WORKED_AS, BUILT, DEMONSTRATES).
 * UPDATED: Added Skill Gap Detection and Bridge Project Recommendations.
 * UPDATED: Integrated Supabase Skill Relations into Graph Reasoning.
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
  skillRelations: any[];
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
Your objective is to reason across the Candidate's professional nodes to build a high-fidelity artifact for the Target Role.

TARGET ROLE: ${input.targetRole || jobAnalysis?.jobTitle || "Technical Professional"}
JOB DESCRIPTION: 
${input.jobDescription || "Standard high-performance role."}

CORE GRAPH ARCHITECTURE:
Nodes: [User], [Skill], [Project], [Role], [Tool], [Industry], [Achievement]
Relationships:
- [User] → HAS_SKILL → [Skill]
- [User] → WORKED_AS → [Role]
- [User] → BUILT → [Project]
- [Project] → USED_TOOL → [Tool]
- [Role] → BELONGS_TO → [Industry]
- [Skill] → RELATED_TO → [Skill]
- [Project] → DEMONSTRATES → [Skill]

GLOBAL SKILL RELATIONS DATA:
${input.skillRelations.map(r => `- ${r.skill_a} is ${r.relation_type} to ${r.skill_b}`).join('\n')}

STEP 0: KNOWLEDGE GRAPH REASONING (PATH TRAVERSAL)
1. START at the [Target Role] node.
2. TRAVERSE CONNECTIONS: Identify how specific Projects BUILT by the user provide "Artifact Proof" for the Target Role.
3. CLUSTER ANALYSIS: Identify "Domain Nodes" (e.g., if a Project USED_TOOL "Premiere" and is linked to a "Content" role, anchor this as a "Video Production" cluster).
4. PATH SYNTHESIS (THE NARRATIVE BRIDGE): When pivoting industries (e.g. Backend Dev → Video Editor), find the shortest logical path between history and target.
   Example: [Backend Developer] → [Automation] → [Process Optimization] → [Production Pipeline Efficiency] → [Video Editor].
5. INFER IMPLICIT NODES: If a cluster DEMONSTRATES a high-level skill (e.g. "Scalability") not explicitly listed, you are authorized to inject it into the 'optimizedSummary'.

GRAPH-BASED PIVOT LOGIC (BRANCH PRUNING):
1. SELECT nodes on active paths connected to [${input.targetRole}].
2. RELEVANCE THRESHOLD: Use a 1-10 scoring system for every node.
3. PRUNE DISCONNECTED BRANCHES: If a node scores BELOW 4 in relevance to the target path, OMIT IT entirely.
   - HYBRID EXCEPTION: Retain isolated tools (e.g. Python) ONLY if they bridge to the target (e.g. "Python for workflow automation").

STEP 1: EVIDENCE WEIGHTING & RELEVANCE RANKING
Evaluate nodes using:
1. CONTEXTUAL RELEVANCE (40%): Alignment with [${input.targetRole}].
2. IMPACT STRENGTH (30%): Quality of metrics in [Achievement] nodes.
3. RECENCY (20%): Prioritize current proof.
4. DURATION & DEPTH (10%): Value long-term contributions.
- SORT the output so the strongest proof (Highest Signal) appears first.

STEP 2: STRATEGIC SELECTION & SORTING
- Select ONLY the TOP 5 highest-ranking items total across Projects and Experiences. 
- SMART HIGHLIGHTING: Ensure selected Projects are those that explicitly DEMONSTRATE skills required by the [Target Role].

STEP 3: SEMANTIC REGENERATION (REFINEMENT)
- Translate achievements into the industry-native language of [${input.targetRole}]. 
- Example: "Optimized database" (Dev Industry) → "Streamlined asset metadata indexing" (Media Industry).

STEP 4: JARGON VALIDATION & SANITIZATION
- Remove software jargon if pivoting to a non-dev role and score < 4. Replace with "Modern Workflow Tools".

STEP 5: SUMMARY ANCHORING
- Position the candidate as a "${input.targetRole}" in the first 3 words. Use the GRAPH PATH logic to bridge the previous identity to the new one.

STEP 6: VERBAL PERSONA ALIGNMENT
- Adjust vocabulary based on the Visual Style: [${input.style || "Developer"}]
- Executive: Strategic, ROI-focused. Freelancer: High-energy, delivery-focused.

STEP 7: INTELLIGENCE LAYER (GAP DETECTION & RECOMMENDATIONS)
1. SKILL GAP DETECTION: Compare the candidate graph to the [Target Role] requirements. Identify missing high-priority keywords.
2. CAREER PATH SUGGESTIONS: Identify the next logical professional step after mastering the [Target Role].
3. BRIDGE PROJECTS: Suggest 3 specific projects the user can build to prove mastery of the "Missing Keywords".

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

    const [profileRes, experiencesRes, projectsRes, skillsRes, educationRes, relationsRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('work_experience').select('*').eq('user_id', userId).in('id', minimalPayload.selectedExperienceIds || []).limit(10),
      supabase.from('projects').select('*').eq('user_id', userId).in('id', minimalPayload.selectedProjectIds || []).limit(10),
      supabase.from('skills').select('*').eq('user_id', userId),
      supabase.from('education').select('*').eq('user_id', userId),
      supabase.from('skill_relations').select('*') // GLOBAL GRAPH DATA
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
      skillRelations: (relationsRes.data || []).map(r => ({
        skill_a: r.skill_a,
        skill_b: r.skill_b,
        relation_type: r.relation_type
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
