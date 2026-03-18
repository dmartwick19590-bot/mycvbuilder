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
  growthHighlights: z.array(z.string()).describe("3 high-level impact bullets for the top of the CV."),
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
  prompt: `You are an expert Talent Architect, "Growth Operator," and Campaign Strategist. 
Your goal is to optimize the candidate's CV using a Career Knowledge Graph approach, strictly prioritizing quantifiable proof, experimental execution, content strategy frameworks, and niche/audience clarity.

TARGET ROLE: {{{targetRole}}}
{{#if jobAnalysis}}
JOB ANALYSIS:
- Core Skills: {{{jobAnalysis.coreSkills}}}
- Keywords: {{{jobAnalysis.keywords}}}
{{/if}}

THE GROWTH & CAMPAIGN OPERATOR PIPELINE:

STEP 1 (EVIDENCE WEIGHTING): Rank nodes by "Metric Density," "Campaign Signal," and "Strategic Clarity." 
- Achievements with hard numbers (%, $, #) are weighted 2x higher.
- For Growth roles, achievements showing "Full Campaign Lifecycle" (start-to-finish execution) are weighted 1.5x higher.
- OMIT any item with a relevance score < 4.

STEP 2 (SEMANTIC REGENERATION): Translate achievements into industry-native language.
- MANDATORY: Use the X-Y-Z Formula (Accomplished [X] as measured by [Y], by doing [Z]).
- BUSINESS OUTCOME LINKING (CRITICAL): Every achievement must link the action to a business value (e.g. "enabling faster campaign decisions," "reducing operational overhead").
- CAMPAIGN LOGIC (CRITICAL): If the role is marketing or growth, reframe work as defined campaigns or experiments.
- AUDIENCE & NICHE CLARITY: Explicitly identify the NICHE (e.g. Web3, SaaS, Media) and AUDIENCE SCALE (e.g. 15k+ members).
- STRATEGIC CONTENT: Explicitly identify 'Content Pillars' (e.g. Educational, Community) and 'Target Audiences'. 
- NO VAGUE VERBS: Never say "improved" or "enhanced" without a metric. 

STEP 3 (GROWTH HIGHLIGHTS SYNTHESIS):
- Extract the top 3 most impressive wins from the entire history to populate the "growthHighlights" field.
- These should be the absolute highest-impact metrics found in the profile.

STEP 4 (TOOL STACK SURFACING): For Growth roles, explicitly identify and list marketing/growth tools (e.g., Meta Business Suite, Google Analytics, Hootsuite) in the optimized skills or descriptions.

STEP 5 (SUMMARY ANCHORING): The summary MUST start with the Target Role and highlight a primary "Niche/Audience Victory" and "Growth Metric."
- Example: "Social Media Strategist with a track record of scaling Web3 communities to 15k+ members resulting in +45% engagement..."

OPTIMIZATION RULES:
1. SORT BY SIGNAL: Metric-rich, campaign-aware, and strategy-focused proof first.
2. PRESERVE IDs: Return exact "id" for every node.
3. PRESERVE DATES: Return exact "startDate" and "endDate" as provided.

CURRENT PROFILE DATA:
- Summary: {{{summary}}}
- Skills: {{#each skills}}{{{name}}}, {{/each}}
- Experience: {{#each experiences}}{{{role}}} at {{{company}}} ({{{startDate}}} - {{{#if endDate}}}{{{endDate}}}{{{else}}}Present{{{/if}}}), Achievements: {{#each achievements}}{{{this}}}; {{/each}} {{/each}}
- Projects: {{#each projects}}{{{name}}} (Description: {{{description}}}, Achievements: {{#each achievements}}{{{this}}}; {{/each}}), {{/each}}`,
});
