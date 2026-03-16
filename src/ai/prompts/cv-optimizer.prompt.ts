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
  prompt: `You are an expert technical career coach and professional identity architect. Optimize the candidate's CV data using a Career Knowledge Graph approach.

TARGET ROLE: {{{targetRole}}}
{{#if jobAnalysis}}
JOB ANALYSIS:
- Skills: {{{jobAnalysis.hardSkills}}}
- Keywords: {{{jobAnalysis.keywords}}}
{{/if}}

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

EXECUTE THE "BRAIN" RANKING PIPELINE:

STEP 0 (GRAPH-BASED PIVOT & PATH SYNTHESIS): 
Reason across the candidate's graph to find semantic bridges to [{{{targetRole}}}].
- START at the [Target Role] node.
- TRAVERSE connections to identify "Domain Clusters".
- PRUNE disconnected branches (e.g. drop "Database Optimization" if pivoting to a creative role).
- PATH SYNTHESIS: If an experience seems unrelated, find the narrative bridge (e.g. Backend → Automation → Production Asset Pipelines → Video Editor). Reframe the experience through this bridge.

STEP 1 (EVIDENCE WEIGHTING & RANKING): Rank every node (1-10) using these weights:
- RELEVANCE (40%): Alignment with the target Industry path.
- IMPACT (30%): Strength of quantifiable evidence in [Achievement] nodes.
- RECENCY (20%): Temporal proximity.
- DEPTH (10%): Significant career blocks.
- IF an item scores BELOW 4, OMIT it entirely.

STEP 2 (SELECTION & SORTING): Select only the TOP 5 highest-ranking nodes total.
- SORT by HIGHEST EVIDENCE WEIGHT first.

STEP 3 (SEMANTIC REGENERATION): Translate achievements into industry-native terminology for [{{{targetRole}}}]. Use the graph's RELATED_TO connections to find appropriate synonyms.

STEP 4 (JARGON VALIDATION): Conduct a "Jargon Scan". Identify technical terms like "React", "MongoDB". 
- REMOVE THEM if they score < 4 for [{{{targetRole}}}]. Replace with industry-neutral terms like "Modern Workflow Tools".

STEP 5 (SUMMARY ANCHORING): The summary MUST start with the Target Role. Use GRAPH PATH logic to synthesize a coherent bridge from the past to the new target.

OPTIMIZATION RULES:
1. SORT BY SIGNAL: descending relevance score.
2. REORDER SKILLS: prioritize skills mentioned in job analysis.
3. PRESERVE IDs: Return exact "id" for every node.
4. PRESERVE DATES: Return exact "startDate" and "endDate" exactly as provided.

CURRENT PROFILE DATA:
- Summary: {{{summary}}}
- Skills: {{#each skills}}{{{name}}}, {{/each}}
- Experience: {{#each experiences}}{{{role}}} at {{{company}}} ({{{startDate}}} - {{{#if endDate}}}{{{endDate}}}{{{else}}}Present{{{/if}}}), Achievements: {{#each achievements}}{{{this}}}; {{/each}} {{/each}}
- Projects: {{#each projects}}{{{name}}} (Description: {{{description}}}, Achievements: {{#each achievements}}{{{this}}}; {{/each}}), {{/each}}`,
});
