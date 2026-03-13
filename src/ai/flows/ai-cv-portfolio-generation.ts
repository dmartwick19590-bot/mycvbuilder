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

### STAGE 1: JOB INTELLIGENCE
Analyze the TARGET ROLE and JOB DESCRIPTION below. Extract key hard skills, technologies, frameworks, and core ATS keywords.

TARGET ROLE: {{{targetRole}}}
STYLE: {{{style}}}

{{#if jobDescription}}
JOB DESCRIPTION:
{{{jobDescription}}}
{{/if}}

### STAGE 2: CONTENT OPTIMIZATION
1. **REORDER SKILLS**: Move skills directly found in the Job Description to the top.
2. **SORT PROJECTS**: Prioritize projects that demonstrate the most relevant technologies.
3. **REWRITE ACHIEVEMENTS**: Use quantifiable results and specific technical vocabulary from the JD (e.g., if they mention "Scalability", highlight scale in the achievements).
4. **TAILORED SUMMARY**: Write a summary that incorporates 2-3 high-value JD keywords naturally.

### STAGE 3: MATCH SCORING & GAP ANALYSIS
1. **MATCH SCORE**: Calculate a percentage (0-100) based on how well the candidate's existing data matches the JD requirements.
2. **IMPROVEMENT SUGGESTIONS**: Identify 3-5 specific gaps (e.g., "Missing Experience with Docker", "Add more quantifiable metrics to achievements").

---
CRITICAL: You MUST preserve the exact "id" field for every Experience, Project, Skill, and Education item.

MASTER DATA:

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
      // Pre-flight validation to prevent token waste and 500 errors
      if (!input.userName) {
        throw new Error("User name is missing from profile. Please update your Basic Profile first.");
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