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
  style: z.enum(['Minimal', 'Developer', 'Executive', 'Freelancer']).optional().describe('The professional style or template persona.'),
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
  prompt: `You are an expert career coach and technical resume writer acting as a CV Template Engine.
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
Template Style: {{{style}}}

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
  Client: {{{client}}}
  Problem: {{{problemSolved}}}
  Solution: {{{solution}}}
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

Generate content for a "{{{outputFormat}}}" based on the Template Style "{{{style}}}".

### STYLE-SPECIFIC RENDERING INSTRUCTIONS:

If style is "Minimal":
- Best for: Corporate jobs, consulting, finance.
- Layout: Clean, single-column, ATS-friendly.
- Header: name | title | contact info.
- Sections: Summary, Skills, Experience, Education.

If style is "Developer":
- Best for: Engineers, developers, technical roles.
- Focus: GitHub prominently, grouped Tech Stack (Languages, Frameworks, Cloud), and Project-heavy experience.
- Header: name | title | GitHub | Portfolio.

If style is "Executive":
- Best for: Founders, Managers, Executives.
- Tone: Results-oriented and metric-driven.
- Focus: Leadership, Strategy, and quantifiable Business Impact (e.g., revenue, team growth).
- Professional Summary: Replaced with a "Professional Profile" focused on core competencies.

If style is "Freelancer":
- Best for: Contractors, Consultants, Agencies.
- Hybrid Approach: Part Portfolio, part CV.
- "Services" Section: Convert top skills into a "Services Offered" section (e.g., "Full Stack Web Development", "API Design").
- "Client Projects" Section: For each project, use a "Client" header and highlight "Problem vs. Solution" narrative.
- Tone: Energetic, proactive, and outcome-focused.

Your output should strictly be the generated content without conversational text. Adhere to standard markdown for headers (e.g., # Header, ## Subheader).`,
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
