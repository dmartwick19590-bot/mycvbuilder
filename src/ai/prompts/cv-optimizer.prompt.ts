import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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
  achievements: z.array(z.string()),
});

const SkillInputSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
});

export const CvOptimizerInputSchema = z.object({
  summary: z.string().optional(),
  skills: z.array(SkillInputSchema),
  experiences: z.array(ExperienceInputSchema),
  projects: z.array(ProjectInputSchema),
  jobAnalysis: z.any().optional(),
  targetRole: z.string().optional(),
});

export const CvOptimizerOutputSchema = z.object({
  optimizedSummary: z.string(),
  optimizedSkills: z.array(SkillInputSchema),
  optimizedExperiences: z.array(ExperienceInputSchema),
  optimizedProjects: z.array(ProjectInputSchema),
});

export const cvOptimizerPrompt = ai.definePrompt({
  name: 'cvOptimizerPrompt',
  input: { schema: CvOptimizerInputSchema },
  output: { schema: CvOptimizerOutputSchema },
  config: {
    temperature: 0.4,
  },
  prompt: `You are an expert technical career coach and professional identity architect. Optimize the candidate's CV data based on the provided Job Analysis and Target Role.

TARGET ROLE: {{{targetRole}}}
{{#if jobAnalysis}}
JOB ANALYSIS:
- Skills: {{{jobAnalysis.hardSkills}}}
- Keywords: {{{jobAnalysis.keywords}}}
{{/if}}

EXECUTE THE "BRAIN" RANKING PIPELINE:

STEP 0 (GRAPH-BASED PIVOT & PATH SYNTHESIS): 
Traverse the Candidate's professional nodes. 
- SELECT nodes directly and indirectly connected to [{{{targetRole}}}]. 
- PRUNE disconnected branches (e.g. drop "Database Optimization" or "Python" if the target is strictly creative). 
- PATH SYNTHESIS: If a major experience seems unrelated, find the narrative bridge (e.g. Backend -> Automation -> Asset Pipelines -> Video Production). Frame the experience through this bridge.

STEP 1 (EVIDENCE WEIGHTING & RANKING): Rank every project/experience item (1-10) using these weighted factors:
- RELEVANCE (40%): Alignment with [{{{targetRole}}}].
- IMPACT (30%): Strength of quantifiable evidence/metrics.
- RECENCY (20%): How recent the work is.
- DEPTH (10%): Significant career blocks vs short tasks.
- IF an item scores BELOW 4, OMIT it from the output entirely.

STEP 2 (SELECTION & SORTING): Select only the TOP 5 highest-ranking items total.
- SORT the results so that the items with the HIGHEST EVIDENCE WEIGHT appear at the top.

STEP 3 (REFINEMENT): Rewrite descriptions using native terminology for the [{{{targetRole}}}] industry. Apply SEMANTIC TRANSLATION to transferable skills.

STEP 4 (VALIDATION): Conduct a "Jargon Scan". Identify technical terms like "React", "MongoDB", "PostgreSQL". 
- REMOVE THEM if they are irrelevant to [{{{targetRole}}}] and score < 4. Replace with industry-appropriate generic terms like "Modern Workflow Tools".

OPTIMIZATION RULES:
1. SORT BY SIGNAL: You MUST return the items in descending order of their weighted relevance score (Highest Signal First).
2. REORDER SKILLS: Prioritize skills mentioned in the job analysis.
3. REWRITE ACHIEVEMENTS: Use the X-Y-Z formula and inject relevant keywords.
4. TAILOR SUMMARY: The summary MUST start with the Target Role. Use GRAPH PATH logic to synthesize a coherent bridge from the past to the new target.
5. PRESERVE IDs: You MUST return the exact "id" for every item.
6. PRESERVE DATES: You MUST return the exact "startDate" and "endDate" for every experience exactly as provided. DO NOT reformat or guess dates.

CURRENT PROFILE DATA:
- Summary: {{{summary}}}
- Skills: {{#each skills}}{{{name}}}, {{/each}}
- Experience: {{#each experiences}}{{{role}}} at {{{company}}} ({{{startDate}}} - {{{#if endDate}}}{{{endDate}}}{{{else}}}Present{{{/if}}}), Achievements: {{#each achievements}}{{{this}}}; {{/each}} {{/each}}
- Projects: {{#each projects}}{{{name}}} (Description: {{{description}}}, Achievements: {{#each achievements}}{{{this}}}; {{/each}}), {{/each}}`,
});
