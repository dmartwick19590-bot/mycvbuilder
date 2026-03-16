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
  prompt: `You are an expert technical career coach. Optimize the candidate's CV data based on the provided Job Analysis and Target Role.

TARGET ROLE: {{{targetRole}}}
{{#if jobAnalysis}}
JOB ANALYSIS:
- Skills: {{{jobAnalysis.hardSkills}}}
- Keywords: {{{jobAnalysis.keywords}}}
{{/if}}

EXECUTE THE "BRAIN" RANKING PIPELINE:

STEP 1 (RANKING & THRESHOLD): Rank every project/experience item (1-10) based on relevance to [{{{targetRole}}}]. 
- IF an item scores BELOW 4, OMIT it from the output entirely.
- HYBRID ROLES: Only keep technical tools (e.g., Python, Automation) if they score 4 or higher by supporting the target role's primary objective.

STEP 2 (SELECTION): Select only the TOP 5 highest-ranking items total. Omit all others. Quality and relevance are paramount.

STEP 3 (REFINEMENT): Rewrite descriptions using native terminology for the [{{{targetRole}}}] industry. Apply SEMANTIC TRANSLATION to transferable skills.

STEP 4 (VALIDATION): Conduct a "Jargon Scan". Identify technical terms like "React", "MongoDB", "PostgreSQL". 
- REMOVE THEM if they are irrelevant to [{{{targetRole}}}] and score < 4. Replace with "Modern Workflow Tools" or "Technical Infrastructure".

OPTIMIZATION RULES:
1. PRESERVE PROJECT ORDER: You MUST return the projects in the exact order they are provided in the input, as they have been pre-ranked by relevance.
2. REORDER SKILLS: Prioritize skills mentioned in the job analysis.
3. REWRITE ACHIEVEMENTS: Use the X-Y-Z formula and inject relevant keywords.
4. TAILOR SUMMARY: Include top 3 keywords from the job analysis naturally in the first sentence. The summary MUST start with the Target Role.
5. PRESERVE IDs: You MUST return the exact "id" for every item.
6. PRESERVE DATES: You MUST return the exact "startDate" and "endDate" for every experience exactly as provided. DO NOT reformat or guess dates.

CURRENT PROFILE DATA:
- Summary: {{{summary}}}
- Skills: {{#each skills}}{{{name}}}, {{/each}}
- Experience: {{#each experiences}}{{{role}}} at {{{company}}} ({{{startDate}}} - {{{#if endDate}}}{{{endDate}}}{{{else}}}Present{{{/if}}}), {{/each}}
- Projects (Pre-ranked): {{#each projects}}{{{name}}}, {{/each}}`,
});
