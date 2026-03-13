'use server';
/**
 * @fileOverview This file provides AI capabilities to generate customized professional outputs
 * such as CVs, portfolio content, or LinkedIn summaries based on user career data.
 *
 * - aiCvPortfolioGeneration - A function that handles the generation of professional content.
 * - AiCvPortfolioGenerationInput - The input type for the aiCvPortfolioGeneration function.
 * - AiCvPortfolioGenerationOutput - The return type for the aiCvPortfolioGeneration function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ProjectInputSchema = z.object({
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
  institution: z.string(),
  degree: z.string(),
  field: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  achievements: z.array(z.string()).optional(),
});

const SkillInputSchema = z.object({
  name: z.string(),
  category: z.string(),
});

const AiCvPortfolioGenerationInputSchema = z.object({
  userName: z.string().describe('The name of the user.'),
  userRole: z.string().describe('The professional role of the user.'),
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
  certifications: z.array(z.object({
    name: z.string(),
    issuer: z.string(),
    date: z.string(),
  })).optional(),
  languages: z.array(z.object({
    name: z.string(),
    proficiency: z.string(),
  })).optional(),
  awards: z.array(z.object({
    title: z.string(),
    issuer: z.string(),
    date: z.string(),
  })).optional(),
  volunteer: z.array(z.object({
    role: z.string(),
    organization: z.string(),
    date: z.string(),
  })).optional(),
  publications: z.array(z.object({
    title: z.string(),
    publisher: z.string(),
    date: z.string(),
  })).optional(),
  outputFormat: z.enum(['CV', 'Portfolio', 'LinkedIn']).describe('The desired format for the output.'),
  style: z.enum(['Developer', 'Freelancer', 'Startup Founder']).optional().describe('The professional style or persona.'),
});
export type AiCvPortfolioGenerationInput = z.infer<typeof AiCvPortfolioGenerationInputSchema>;

const AiCvPortfolioGenerationOutputSchema = z.object({
  generatedContent: z.string().describe('The AI-generated professional content.'),
});
export type AiCvPortfolioGenerationOutput = z.infer<typeof AiCvPortfolioGenerationOutputSchema>;

export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput): Promise<AiCvPortfolioGenerationOutput> {
  return aiCvPortfolioGenerationFlow(input);
}

const aiCvPortfolioGenerationPrompt = ai.definePrompt({
  name: 'aiCvPortfolioGenerationPrompt',
  input: { schema: AiCvPortfolioGenerationInputSchema },
  output: { schema: AiCvPortfolioGenerationOutputSchema },
  prompt: `You are an expert career coach and technical resume writer.
Your task is to generate professional content based on a structured career database.

---
USER PROFILE:
Name: {{{userName}}}
Role: {{{userRole}}}
Experience: {{{yearsExperience}}} years
Email: {{{email}}}
Phone: {{{phone}}}
Location: {{{location}}}
LinkedIn: {{{linkedin}}}
Portfolio: {{{website}}}
GitHub: {{{github}}}
Summary: {{{summary}}}
Style: {{{style}}}

---
SKILLS:
{{#each skills}}
- {{{name}}} (Category: {{{category}}})
{{/each}}

---
EDUCATION:
{{#each education}}
- {{{degree}}} in {{{field}}}, {{{institution}}} ({{{startDate}}} - {{#if endDate}}{{{endDate}}}{{else}}Present{{/if}})
  {{#each achievements}}
  - {{{this}}}
  {{/each}}
{{/each}}

---
WORK EXPERIENCE:
{{#each experiences}}
  Company: {{{company}}}
  Role: {{{role}}}
  Dates: {{{startDate}}} - {{#if endDate}}{{{endDate}}}{{else}}Present{{/if}}
  Location: {{{location}}}
  Achievements:
  {{#each achievements}}
    - {{{this}}}
  {{/each}}
  ---
{{/each}}

---
PROJECTS:
{{#each projects}}
  Project Name: {{{name}}}
  Description: {{{description}}}
  Role: {{{role}}}
  Tech Stack: {{{techStack}}}
  Achievements:
  {{#each achievements}}
    - {{{this}}}
  {{/each}}
  ---
{{/each}}

---
ADDITIONAL:
{{#if certifications}}Certifications: {{#each certifications}}{{{name}}} ({{{issuer}}}), {{/each}}{{/if}}
{{#if languages}}Languages: {{#each languages}}{{{name}}} ({{{proficiency}}}), {{/each}}{{/if}}

---

Generate content for a "{{{outputFormat}}}" based on the data above.

If format is "CV":
- Create a clean, markdown-formatted professional resume.
- Header: Name and Professional Title on top lines.
- Contact Info: A single line for Email | Phone | LinkedIn | Portfolio.
- Professional Summary: A high-impact 2-3 sentence paragraph. If the user summary is brief, expand it using their skills and experience.
- Skills Section: GROUP BY CATEGORY (e.g., Frontend, Backend, Tools). List category name then a comma-separated list of skills.
- Experience Section: Order chronologically. Use bullet points for achievements.
- Projects Section: List notable projects with their tech stack.
- Education Section: Standard format.
- Tone: Adjust based on Style (Developer: technical/precise, Freelancer: client-focused/versatile, Startup Founder: leadership/impact-driven).

If format is "Portfolio":
- Create a narrative "About Me" bio and a structured project showcase suitable for a personal website.

If format is "LinkedIn":
- Generate a 3-paragraph summary focused on professional trajectory and core value proposition.

Your output should strictly be the generated content without conversational text.`,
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