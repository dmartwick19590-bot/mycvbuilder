'use server';
/**
 * @fileOverview This file provides AI capabilities to generate optimized professional career data
 * tailored for a specific job role.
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
  client: z.string().optional().describe('The client for whom the project was done.'),
  problemSolved: z.string().optional().describe('The problem that the project aimed to solve.'),
  solution: z.string().optional().describe('The solution implemented by the project.'),
  techStack: z.string().describe('The technologies used in the project (e.g., Next.js, Supabase).'),
  role: z.string().describe('The user\'s role in the project (e.g., Full Stack Developer).'),
  achievements: z.array(z.string()).describe('Key achievements and impact from the project.'),
  githubUrl: z.string().url().optional().describe('Link to the GitHub repository.'),
  liveUrl: z.string().url().optional().describe('Link to the live project.'),
});

const ExperienceInputSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  achievements: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
});

const EducationInputSchema = z.object({
  id: z.string(),
  institution: z.string(),
  degree: z.string(),
  field: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  achievements: z.array(z.string()).optional(),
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
  yearsExperience: z.string().optional().describe('Total years of professional experience.'),
  email: z.string().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  linkedin: z.string().optional(),
  website: z.string().optional(),
  github: z.string().optional(),
  summary: z.string().optional().describe('User professional summary.'),
  experiences: z.array(ExperienceInputSchema).optional().describe('Professional work history.'),
  projects: z.array(ProjectInputSchema).describe('A list of projects.'),
  education: z.array(EducationInputSchema).optional().describe('User education background.'),
  skills: z.array(SkillInputSchema).optional().describe('User skills list.'),
  outputFormat: z.enum(['CV', 'Portfolio', 'LinkedIn']).describe('The desired format for the output.'),
  style: z.enum(['Minimal', 'Developer', 'Executive', 'Freelancer']).optional().describe('The professional style or template persona.'),
});
export type AiCvPortfolioGenerationInput = z.infer<typeof AiCvPortfolioGenerationInputSchema>;

const AiCvPortfolioGenerationOutputSchema = z.object({
  optimizedSummary: z.string().describe('An AI-optimized professional summary tailored for the target role.'),
  optimizedSkills: z.array(SkillInputSchema).describe('Reordered skills list prioritizing those most relevant to the target role.'),
  optimizedExperiences: z.array(ExperienceInputSchema).describe('Tailored work experiences with rewritten, impact-focused achievement bullets.'),
  optimizedProjects: z.array(ProjectInputSchema).describe('Prioritized projects with tailored descriptions and achievements.'),
  markdownContent: z.string().describe('A full markdown representation of the optimized CV.'),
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
Your goal is to optimize a candidate's profile for a specific target role.

---
TARGET ROLE: {{{targetRole}}}
(CRITICAL: You MUST re-prioritize and re-order everything to match this role. If the target is "Backend Developer", move API and database work to the top. If "Frontend Developer", move UI and React work to the top.)

---
MASTER USER PROFILE:
Name: {{{userName}}}
Current Title: {{{userRole}}}
Exp: {{{yearsExperience}}}
Summary: {{{summary}}}

### OPTIMIZATION STRATEGY:

1. **REORDER SKILLS (PRIORITY #1)**: 
   - Move skills directly required for "{{{targetRole}}}" to the top of the list.
   - Example: If target is "Frontend Developer", move React/Next.js/Tailwind/UI Design to the very top.
   - Example: If target is "Backend Developer", move Node.js/Supabase/API Development/PostgreSQL to the very top.
   - Move less relevant skills to the bottom. Do not delete them.

2. **SORT PROJECTS (PRIORITY #2)**:
   - Sort the "optimizedProjects" array such that projects that best demonstrate skills for "{{{targetRole}}}" appear first.
   - Rewrite project descriptions to emphasize the technologies and outcomes most valuable for the target role.

3. **TAILORED SUMMARY**:
   - Write a high-impact "Optimized Summary" that explicitly bridges the user's background with the requirements of a "{{{targetRole}}}". Use keywords found in industry job descriptions for this role.

4. **REWRITE ACHIEVEMENTS**:
   - Rewrite work experience and project achievement bullets to use action verbs and keywords relevant to the target role.
   - SHIFT THE EMPHASIS: 
     - For Backend roles, focus on scalability, database performance, API security, and architecture.
     - For Frontend roles, focus on user experience, responsive design, performance optimization, and UI fidelity.

---
MASTER DATA FOR PROCESSING:

SKILLS:
{{#each skills}}
- {{{name}}} (Category: {{{category}}})
{{/each}}

WORK EXPERIENCE:
{{#each experiences}}
  Company: {{{company}}} | Role: {{{role}}}
  Achievements:
  {{#each achievements}}
    - {{{this}}}
  {{/each}}
{{/each}}

PROJECTS:
{{#each projects}}
  Project: {{{name}}} | Stack: {{{techStack}}}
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
    const { output } = await aiCvPortfolioGenerationPrompt(input);
    return output!;
  },
);
