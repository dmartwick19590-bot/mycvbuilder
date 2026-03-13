'use server';
/**
 * @fileOverview This file provides AI capabilities to generate optimized professional career data
 * tailored for a specific job role and job description.
 *
 * - aiCvPortfolioGeneration - A function that handles the optimization of professional content.
 * - AiCvPortfolioGenerationInput - The input type for the aiCvPortfolioGeneration function.
 * - AiCvPortfolioGenerationOutput - The return type for the aiCvPortfolioGeneration function.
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
  prompt: `You are an expert career coach and technical resume architect. 
Your goal is to optimize a candidate's profile for a specific target role and style, specifically matching for ATS keywords found in a job description if provided.

---
TARGET ROLE: {{{targetRole}}}
STYLE: {{{style}}}

{{#if jobDescription}}
JOB DESCRIPTION:
{{{jobDescription}}}
(CRITICAL: Analyze this text. Extract core technologies, soft skills, and requirements. You MUST re-prioritize and re-order everything to match these keywords.)
{{/if}}

### OPTIMIZATION STRATEGY:

1. **REORDER SKILLS (PRIORITY #1)**: 
   - Move skills directly required for "{{{targetRole}}}" and those found in the "JOB DESCRIPTION" to the top.
   - For a Freelancer, prioritize technical tools that can be sold as "Services".

2. **SORT PROJECTS (PRIORITY #2)**:
   - Sort "optimizedProjects" such that projects best demonstrating skills mentioned in the job description appear first.
   - For Freelancers, this section is CRITICAL and should be highly detailed.

3. **TAILORED SUMMARY**:
   - Write a high-impact "Optimized Summary". 
   - Incorporate 2-3 key keywords from the Job Description naturally.
   - If style is "Freelancer", write as a Consultant offering solutions.

4. **REWRITE ACHIEVEMENTS**:
   - Focus on quantifiable results.
   - Use the specific technical vocabulary from the Job Description (e.g., if they say "UI performance", mention "performance optimization" in achievements).

5. **SUGGESTED SERVICES (For Freelancer style)**:
   - Generate a list of 3-5 specific services the user can offer based on their history.

6. **MATCH SCORING & GAP ANALYSIS**:
   - Calculate a "matchScore" (0-100) based on how well the user's current data matches the target role and job description.
   - Provide "improvementSuggestions" (3-5 items) highlighting missing keywords, skills to learn, or specific achievements to add to increase the match score.

---
CRITICAL: You MUST preserve the exact "id" field for every Experience, Project, Skill, and Education item in your JSON response.

MASTER DATA FOR PROCESSING:

SKILLS:
{{#each skills}}
- {{{name}}} (Category: {{{category}}}) | ID: {{{id}}}
{{/each}}

WORK EXPERIENCE:
{{#each experiences}}
  ID: {{{id}}} | Company: {{{company}}} | Role: {{{role}}}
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
        throw new Error("User name is missing from profile.");
      }
      
      if (!input.projects?.length && !input.experiences?.length) {
        throw new Error("Please add at least one project or work experience to your profile before optimizing.");
      }

      // Prevent token overflow on massive job descriptions
      if (input.jobDescription) {
        input.jobDescription = input.jobDescription.slice(0, 4000);
      }

      const { output } = await aiCvPortfolioGenerationPrompt(input);
      if (!output) throw new Error('AI returned empty output');
      return output;
    } catch (error) {
      console.error('AI OPTIMIZATION ERROR:', error);
      throw new Error(error instanceof Error ? error.message : 'AI optimization failed');
    }
  },
);
