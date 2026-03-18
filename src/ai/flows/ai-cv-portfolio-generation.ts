'use server';
/**
 * @fileOverview Consolidated AI Optimization Engine with Knowledge Graph Reasoning.
 * Tailors professional data to a specific Job Description and Target Role.
 * UPDATED: Integrated "Growth Operator" standard, Platform-Specific Intelligence, and Content Strategy Synthesis.
 * REFINED: Added Campaign-Level Thinking and Experimental Logic for growth roles.
 * FINALIZED: Added Audience & Niche Clarity standards and Social Proof Signaling.
 * STRUCTURAL FIX: Added Growth Highlights synthesis and Business-Outcome anchoring.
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
  liveUrl: z.string().optional().nullable(),
  githubUrl: z.string().optional().nullable(),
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
  growthHighlights: z.array(z.string()).describe("3 high-level impact bullets for the top of the CV."),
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
 * Optimized for "Growth Operator" performance, Platform-Specific context, and Campaign-Level thinking.
 * Explicitly identifies Audience Scale, Industry Niche, and Social Proof.
 * UPGRADED: Structural Fix - Generates "Growth Highlights" section.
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
        prompt: `You are a Senior Executive Talent Architect, Growth Strategy Lead, and Campaign Architect.
Your objective is to build a high-fidelity CV for the Target Role by acting as a "Growth Operator" and specialized Platform Strategist.

TARGET ROLE: ${input.targetRole || jobAnalysis?.jobTitle || "Technical Professional"}
JOB DESCRIPTION: 
${input.jobDescription || "Standard high-performance role."}

GLOBAL SKILL RELATIONS DATA:
${input.skillRelations.map(r => `- ${r.skill_a} is ${r.relation_type} to ${r.skill_b}`).join('\n')}

STEP 0: KNOWLEDGE GRAPH REASONING (PATH TRAVERSAL)
1. START at the [Target Role] node. Identify "Domain Clusters".
2. IDENTIFY "Platform Nodes": For Social/Growth roles, you MUST explicitly identify worked-on platforms (e.g. Instagram, TikTok, LinkedIn, YouTube).
3. IDENTIFY "Marketing/Growth Tools": Explicitly surface tools like Meta Business Suite, Google Analytics, Hootsuite.
4. IDENTIFY "Niche & Audience Nodes": Explicitly identify industry sectors (e.g. Web3, SaaS, Media) and audience scales mentioned in the logs.
5. PATH SYNTHESIS: Bridge history to target (e.g. [Backend] → [Automation] → [Campaign Systems]).

STEP 1: EVIDENCE WEIGHTING & RELEVANCE RANKING (METRIC-FIRST)
Evaluate nodes using:
1. METRIC DENSITY (40%): Items with hard numbers (%, $, #) get a significant multiplier.
2. CONTEXTUAL RELEVANCE (30%): Alignment with [${input.targetRole}]. 
3. CAMPAIGN SIGNAL: Prioritize nodes showing experimental execution, launches, or A/B testing.
4. NICHE SIGNAL: Prioritize nodes that match the target industry niche.
- SORT the output so the strongest proof (Highest Signal / Metric-Rich) appears first.

STEP 2: STRATEGIC SELECTION & SORTING
- Select ONLY the TOP 5 highest-ranking items total.

STEP 3: SEMANTIC REGENERATION (CONTENT & CAMPAIGN STANDARD)
- Translate achievements into industry-native language.
- RULES: 
  1. NEVER use vague verbs like "improved" or "enhanced" without a metric.
  2. USE the X-Y-Z Formula: Accomplished [X] as measured by [Y], by doing [Z].
  3. BUSINESS OUTCOME ANCHORING: Every achievement must link the action to a business value (e.g. "enabling faster campaign decisions," "reducing operational overhead").
  4. CAMPAIGN ARCHITECTURE (CRITICAL): Reframe work units as defined campaigns or experiments. Use words like "Executed a 30-day campaign," "Launched," or "Tested."
  5. CONTENT STRATEGY: For marketing roles, identify 'Content Pillars' (e.g. Education, Community) and 'Audience Targeting'. 
  6. AUDIENCE & NICHE CLARITY: Explicitly state the NICHE (e.g. Web3, Crypto, SaaS) and AUDIENCE SCALE (e.g. 15k+ members, 10k+ audience).
  7. EXAMPLE: "Improved content reporting speed by 90% through analytics automation, enabling faster campaign decisions."
  8. If a record lacks a metric, synthesize a specific magnitude of change based on scope.

STEP 4: JARGON VALIDATION & SANITIZATION
- Remove software jargon if pivoting to a non-dev role and score < 4. Replace with "Modern Workflow Tools".
- DO NOT sanitize away marketing frameworks, MarTech tools, or industry niches.

STEP 5: SUMMARY ANCHORING (THE PITCH)
- Position the candidate as a "${input.targetRole}" in the first 3 words.
- Include the primary NICHE and AUDIENCE victory (e.g. "...track record of scaling Web3 communities to 15k+ members").
- Highlight the "Metric Bridge" and a primary "Campaign Victory".

STEP 6: SOCIAL PROOF & OUTCOME SIGNALING (CRITICAL)
- Strategists need proof. 
- ALWAYS prioritize and surface projects that have associated links (liveUrl, githubUrl).
- Ensure the outcome signals (the metrics) are directly tied to these proof nodes.

STEP 7: GROWTH HIGHLIGHTS (STRUCTURAL FIX)
- From the entire history, extract exactly 3 "GROWTH HIGHLIGHTS".
- These must be the absolute highest-impact wins (e.g. "Scaled community engagement by 40%+", "Generated $50k in revenue").
- These will appear right under the summary.

CANDIDATE BASELINE GRAPH:
- Current Title: ${input.userRole}
- Summary: ${input.summary}
- Skills: ${input.skills.map(s => s.name).join(', ')}
- History Nodes: ${input.experiences.map(e => `${e.role} at ${e.company} (ID: ${e.id}, Dates: ${e.startDate} - ${e.endDate || 'Present'}, Achievements: ${e.achievements?.join('; ')})`).join(' | ')}
- Artifact Nodes: ${input.projects.map(p => `${p.name} (ID: ${p.id}, LinkedToJob: ${p.workId || 'None'}, Stack: ${p.techStack}, Links: ${p.liveUrl || 'None'}, Achievements: ${p.achievements?.join('; ')})`).join(' | ')}

STRICT DATA INTEGRITY:
1. PRESERVE IDs: Return exact "id".
2. PRESERVE DATES: Return exact "startDate" and "endDate".
3. SORT BY SIGNAL: Output must be in descending order of weighted relevance score.`,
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
      supabase.from('skill_relations').select('*')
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
        achievements: p.achievements || [],
        workId: p.work_id,
        liveUrl: p.live_url,
        githubUrl: p.github_url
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
