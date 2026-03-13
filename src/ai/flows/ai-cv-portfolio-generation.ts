'use server';
/**
 * @fileOverview This file provides AI capabilities to generate customized professional outputs
 * such as CVs, portfolio content, or LinkedIn summaries based on user project data.
 *
 * - aiCvPortfolioGeneration - A function that handles the generation of professional content.
 * - AiCvPortfolioGenerationInput - The input type for the aiCvPortfolioGeneration function.
 * - AiCvPortfolioGenerationOutput - The return type for the aiCvPortfolioGeneration function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ProjectInputSchema = z.object({
  name: z.string().describe('The name of the project.'),
  client: z.string().optional().describe('The client for whom the project was done.'),
  problemSolved: z.string().optional().describe('The problem that the project aimed to solve.'),
  solution: z.string().optional().describe('The solution implemented by the project.'),
  techStack: z.string().describe('The technologies used in the project (e.g., Next.js, Supabase).'),
  role: z.string().describe('The user\'s role in the project (e.g., Full Stack Developer).'),
  achievements: z.array(z.string()).describe('Key achievements and impact from the project.'),
  githubUrl: z.string().url().optional().describe('Link to the GitHub repository.'),
  liveUrl: z.string().url().optional().describe('Link to the live project.'),
});

const AiCvPortfolioGenerationInputSchema = z.object({
  userName: z.string().describe('The name of the user.'),
  userRole: z.string().describe('The professional role of the user (e.g., Full Stack Developer).'),
  projects: z.array(ProjectInputSchema).describe('A list of projects with their details and achievements.'),
  outputFormat: z.enum(['CV', 'Portfolio', 'LinkedIn']).describe('The desired format for the output (CV, Portfolio, or LinkedIn).'),
});
export type AiCvPortfolioGenerationInput = z.infer<typeof AiCvPortfolioGenerationInputSchema>;

const AiCvPortfolioGenerationOutputSchema = z.object({
  generatedContent: z.string().describe('The AI-generated professional content in the specified format.'),
});
export type AiCvPortfolioGenerationOutput = z.infer<typeof AiCvPortfolioGenerationOutputSchema>;

export async function aiCvPortfolioGeneration(input: AiCvPortfolioGenerationInput): Promise<AiCvPortfolioGenerationOutput> {
  return aiCvPortfolioGenerationFlow(input);
}

const aiCvPortfolioGenerationPrompt = ai.definePrompt({
  name: 'aiCvPortfolioGenerationPrompt',
  input: { schema: AiCvPortfolioGenerationInputSchema },
  output: { schema: AiCvPortfolioGenerationOutputSchema },
  prompt: `You are an expert career coach and content generator specializing in creating professional profiles for developers.
Your task is to generate professional content based on the provided user's details, projects, and a specified output format.

---
User Details:
Name: {{{userName}}}
Role: {{{userRole}}}
---
Projects:
{{#each projects}}
  Project Name: {{{name}}}
  Role: {{{role}}}
  Tech Stack: {{{techStack}}}
  {{#if client}}Client: {{{client}}}{{/if}}
  {{#if problemSolved}}Problem Solved: {{{problemSolved}}}{{/if}}
  {{#if solution}}Solution: {{{solution}}}{{/if}}
  Achievements:
  {{#each achievements}}
    - {{{this}}}
  {{/each}}
  {{#if githubUrl}}GitHub: {{{githubUrl}}}{{/if}}
  {{#if liveUrl}}Live Site: {{{liveUrl}}}{{/if}}
  ---
{{/each}}
---

Generate content for a "{{{outputFormat}}}" based on the projects and user details provided above.

Here are the specific instructions for each output format:

If the output format is "CV":
Focus on generating concise, impactful bullet points for each project. Start with the user's name and role, then list projects with their key achievements as action-oriented bullet points. Combine achievements into stronger statements where appropriate.
Example:
John Doe - Full Stack Developer

Project: SaaS Authentication System
• Implemented secure OAuth login using Next.js and Supabase to enhance user security.
• Built robust middleware authentication flow, reducing unauthorized access.
• Integrated Supabase auth helpers, streamlining development.

Project: Another Project
• ...

If the output format is "Portfolio":
Provide a more descriptive overview for each project, suitable for a portfolio page. Include the project name, tech stack, and a summary that elaborates on the problem, solution, and key achievements. Include links if available.
Example:
Project: SaaS Authentication System
Stack: Next.js, Supabase

Description: Developed a comprehensive authentication system for a SaaS dashboard, addressing the critical need for secure user access. Implemented OAuth login and a robust middleware authentication flow, significantly enhancing data protection. Integrated Supabase auth helpers to ensure efficient and scalable user management.
GitHub: [link]
Live Site: [link]

Project: Another Project
Stack: ...

If the output format is "LinkedIn":
Generate a concise, engaging summary (max 3-4 sentences) that highlights the user's recent work and key skills, suitable for a LinkedIn "About" section or a brief post. Focus on overall impact and broad technologies rather than specific bullet points.
Example:
As a dedicated Full Stack Developer, I've recently been instrumental in building scalable web applications. My work includes developing secure authentication systems with Next.js and Supabase, and contributing to advanced data visualization projects. I am passionate about creating robust and efficient solutions that drive user engagement and business growth.

Your output should strictly adhere to the requested format without any additional conversational text.
`,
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
