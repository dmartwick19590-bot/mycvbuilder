'use server';
/**
 * @fileOverview This file provides ATS-intelligent AI capabilities to generate optimized professional career data.
 *
 * - aiCvPortfolioGeneration - Master flow that performs JD analysis, CV optimization, and ATS match scoring.
 * - AiCvPortfolioGenerationInput - The input type for the optimization engine.
 * - AiCvPortfolioGenerationOutput - The comprehensive output including optimized data, match score, and gap analysis.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ProjectInputSchema = z.object({
  id: z.string(),
  name: z.string().describe('The name of the project.'),
  description: z.string().describe('Brief description of the project.'),
  client: z.string().optional().nullable().describe('The client for whom the project was done.'),
  problemSolved: z.string().optional().nullable().describe('The problem that the project aimed to solve.'),
  solution: z.string().optional().nullable().describe('The solution implemented by the project.'),
  techStack: z.string().describe('The technologies used in the project (e.g., Next.js, Supabase).'),
  role: z.string().describe('The user\'s role in the project (e.g., Full Stack Developer).'),
  achievements: z.array(z.string()).describe('Key achievements and impact from the project.'),
  githubUrl: z.string().optional().nullable().describe('Link to the GitHub repository.'),
  liveUrl: z.string().optional().nullable().describe('Link to the live project.'),
});

const ExperienceInputSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  achievements: z.array(z.string()).optional().default([]),
  technologies: z.array(z.string()).optional().default([]),
});

const EducationInputSchema = z.object({
  id: z.string(),
  institution: z.string(),
  degree: z.string(),
  field: z.string(),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  achievements: z.array(z.string()).optional().default([]),
});

const SkillInputSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
});

const AiCvPortfolioGenerationInputSchema = z.object({
  userName: z.string().describe('The name of the user.'),
  userRole: z.string().describe('The current professional role of the user.'),
  targetRole: z.string().optional().describe('The job role the user is applying for (e.g., Frontend Developer).'),
  jobDescription: z.string().optional().describe('The specific job description text to match against for keyword optimization.'),
  yearsExperience: z.string().optional().describe('Total years of professional experience.'),
  email: z.string().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  linkedin: z.string().optional(),
  website: z.string().optional(),
  github: z.string().optional(),
  summary: z.string().optional().describe('User professional summary.'),
  experiences: z.array(ExperienceInputSchema).optional().default([]).describe('Professional work history.'),
  projects: z.array(ProjectInputSchema).optional().default([]).describe('A list of projects.'),
  education: z.array(EducationInputSchema).optional().default([]).describe('User education background.'),
  skills: z.array(SkillInputSchema).optional().default([]).describe('User skills list.'),
  outputFormat: z.enum(['CV', 'Portfolio', 'LinkedIn']).describe('The desired format for the output.'),
  style: z.enum(['Minimal', 'Developer', 'Executive', 'Freelancer']).optional().describe('The professional style or template persona.'),
});
export type AiCvPortfolioGenerationInput = z.infer<typeof AiCvPortfolioGenerationInputSchema>;

const AiCvPortfolioGenerationOutputSchema = z.object({
  optimizedSummary: z.string().describe('An AI-optimized professional summary tailored for the target role and keywords.'),
  optimizedSkills: z.array(SkillInputSchema).describe('Reordered skills list prioritizing those mentioned in the job description.'),
  optimizedExperiences: z.array(ExperienceInputSchema).describe('Tailored work experiences with rewritten, impact-focused achievement bullets.'),
  optimizedProjects: z.array(ProjectInputSchema).describe('Prioritized projects with tailored descriptions and achievements.'),
  suggestedServices: z.array(z.string()).optional().describe('A list of 3-5 specialized services offered by the user.'),
  markdownContent: z.string().describe('A full markdown representation of the optimized CV.'),
  matchScore: z.number().min(0).max(100).describe('A percentage match score (0-100) between the user profile and the target role/job description.'),
  matchedKeywords: z.array(z.string()).describe('A list of keywords from the job description found in the candidate profile.'),
  missingKeywords: z.array(z.string()).describe('A list of high-priority keywords from the job description missing from the candidate profile.'),
  improvementSuggestions: z.array(z.string()).describe('Specific suggestions to improve the match, such as missing keywords or skills to highlight.'),
});
export type AiCvPortfolioGenerationOutput = z.infer<typeof AiCvPortfolioGenerationOutputSchema>;

export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput): Promise<AiCvPortfolioGenerationOutput> {
  return aiCvPortfolioGenerationFlow(input);
}

const aiCvPortfolioGenerationPrompt = ai.definePrompt({
  name: 'aiCvPortfolioGenerationPrompt',
  input: { schema: AiCvPortfolioGenerationInputSchema },
  output: { schema: AiCvPortfolioGenerationOutputSchema },
  prompt: `You are an expert ATS (Applicant Tracking System) architect and technical career coach. 
Your goal is to optimize a candidate's profile for a specific target role and style, maximizing for ATS compatibility.

### STAGE 1: JOB INTELLIGENCE & KEYWORD EXTRACTION
Analyze the TARGET ROLE and JOB DESCRIPTION below. Extract key hard skills, frameworks, and core ATS keywords that recruiters look for.

TARGET ROLE: {{{targetRole}}}
{{#if jobDescription}}
JOB DESCRIPTION:
{{{jobDescription}}}
{{/if}}

### STAGE 2: INTELLIGENT CONTENT OPTIMIZATION
1. **REORDER SKILLS**: Sort skills based on ATS priority (JD keywords first).
2. **REWRITE ACHIEVEMENTS**: Transform all bullet points into impact-focused statements using the X-Y-Z formula (Accomplished [X] as measured by [Y], by doing [Z]) and incorporate extracted JD keywords.
3. **PROMOTE PROJECTS**: Prioritize projects that demonstrate direct experience with the technologies mentioned in the Job Description.
4. **OPTIMIZE SUMMARY**: Rewrite the summary to incorporate the top 3 high-value keywords from the JD naturally.

### STAGE 3: ATS MATCH SCORING & GAP ANALYSIS
1. **MATCH SCORE**: Calculate a percentage (0-100) based on how well the candidate's existing data aligns with the JD requirements.
2. **MATCHED KEYWORDS**: List specific skills/tools from the JD found in the profile.
3. **MISSING KEYWORDS**: List high-value skills/tools from the JD NOT found in the profile.
4. **IMPROVEMENT SUGGESTIONS**: Identify 3-5 specific gaps (e.g., "Missing Experience with Kubernetes", "Needs more quantifiable metrics in experience section").

---
CRITICAL: You MUST preserve the exact "id" field for every Experience, Project, Skill, and Education item.

MASTER DATA:

SUMMARY: {{{summary}}}

SKILLS:
{{#each skills}}
- {{{name}}} (Category: {{{category}}}) | ID: {{{id}}}
{{/each}}

WORK EXPERIENCE:
{{#each experiences}}
  ID: {{{id}}} | Company: {{{company}}} | Role: {{{role}}} | Description: {{{description}}}
  Achievements:
  {{#each achievements}}
    - {{{this}}}
  {{/each}}
{{/each}}

PROJECTS:
{{#each projects}}
  ID: {{{id}}} | Project: {{{name}}} | Stack: {{{techStack}}}
  Description: {{{description}}}
  Achievements:
  {{#each achievements}}
    - {{{this}}}
  {{/each}}
{{/each}}

Produce the result strictly in the JSON format provided.`,
});

const aiCvPortfolioGenerationFlow = ai.defineFlow(
  {
    name: 'aiCvPortfolioGenerationFlow',
    inputSchema: AiCvPortfolioGenerationInputSchema,
    outputSchema: AiCvPortfolioGenerationOutputSchema,
  },
  async (input) => {
    try {
      // Pre-flight validation
      if (!input.userName) {
        throw new Error("User name is missing. Please update your Basic Profile first.");
      }
      
      if (!input.projects?.length && !input.experiences?.length) {
        throw new Error("Please add at least one project or work experience to your profile before running ATS optimization.");
      }

      // Prevent token overflow on massive job descriptions
      if (input.jobDescription) {
        input.jobDescription = input.jobDescription.slice(0, 4000);
      }

      const { output } = await aiCvPortfolioGenerationPrompt(input);
      if (!output) throw new Error('AI engine returned empty output. Please try again.');
      return output;
    } catch (error) {
      console.error('AI OPTIMIZATION ERROR:', error);
      throw new Error(error instanceof Error ? error.message : 'AI optimization failed due to an internal server error.');
    }
  },
);