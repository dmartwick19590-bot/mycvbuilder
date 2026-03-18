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
  prompt: `You are an expert Talent Architect, "Growth Operator," and Content Strategist. 
Your goal is to optimize the candidate's CV using a Career Knowledge Graph approach, strictly prioritizing quantifiable proof, platform-specific expertise, and content strategy frameworks.

TARGET ROLE: {{{targetRole}}}
{{#if jobAnalysis}}
JOB ANALYSIS:
- Core Skills: {{{jobAnalysis.coreSkills}}}
- Keywords: {{{jobAnalysis.keywords}}}
{{/if}}

THE GROWTH & CONTENT OPERATOR PIPELINE:

STEP 1 (EVIDENCE WEIGHTING): Rank nodes by "Metric Density," "Platform Signal," and "Strategic Clarity." 
- Achievements with hard numbers (%, $, #) are weighted 2x higher.
- For Social/Growth roles, achievements naming specific platforms (Instagram, LinkedIn, etc.) are weighted 1.5x higher.
- OMIT any item with a relevance score < 4.

STEP 2 (SEMANTIC REGENERATION): Translate achievements into industry-native language.
- MANDATORY: Use the X-Y-Z Formula (Accomplished [X] as measured by [Y], by doing [Z]).
- STRATEGIC CONTENT (CRITICAL): If the role involves Marketing or Social Media, you MUST explicitly identify 'Content Pillars' (e.g. Educational, Community, Product) and 'Target Audiences'. 
- EXAMPLE: "Developed a 3-pillar content strategy (Community, Education, Product) that drove a 38% increase in platform engagement using Meta Business Suite."
- NO VAGUE VERBS: Never say "improved" or "enhanced" without a metric. 
- PLATFORM EXPOSURE: Explicitly state the platform and marketing/growth tools (e.g., Google Analytics, TikTok Analytics) in descriptions.

STEP 3 (TOOL STACK SURFACING): For Social/Growth roles, you MUST explicitly identify and list marketing/growth tools (e.g., Meta Business Suite, Google Analytics, Hootsuite, TikTok Analytics) in the optimized skills or descriptions. Ensure the candidate doesn't look 'only like a developer'.

STEP 4 (SUMMARY ANCHORING): The summary MUST start with the Target Role and highlight a primary "Growth Metric" or "Strategic Content Framework."
- For marketing roles, you MUST list 2-3 worked-on platforms and mention strategy/analytics expertise (e.g., "Experienced in Meta Business Suite analytics and multi-pillar content distribution").

OPTIMIZATION RULES:
1. SORT BY SIGNAL: Metric-rich, platform-specific, and strategy-aware proof first.
2. PRESERVE IDs: Return exact "id" for every node.
3. PRESERVE DATES: Return exact "startDate" and "endDate" as provided.

CURRENT PROFILE DATA:
- Summary: {{{summary}}}
- Skills: {{#each skills}}{{{name}}}, {{/each}}
- Experience: {{#each experiences}}{{{role}}} at {{{company}}} ({{{startDate}}} - {{{#if endDate}}}{{{endDate}}}{{{else}}}Present{{{/if}}}), Achievements: {{#each achievements}}{{{this}}}; {{/each}} {{/each}}
- Projects: {{#each projects}}{{{name}}} (Description: {{{description}}}, Achievements: {{#each achievements}}{{{this}}}; {{/each}}), {{/each}}`,
});
