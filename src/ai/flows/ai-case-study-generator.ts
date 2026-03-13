'use server';
/**
 * @fileOverview An AI agent for generating structured case studies from project data and work logs.
 *
 * - generateCaseStudy - A function that transforms project context and logs into a Problem/Solution/Outcome narrative.
 * - CaseStudyGeneratorInput - The input type for the generateCaseStudy function.
 * - CaseStudyGeneratorOutput - The return type for the generateCaseStudy function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CaseStudyGeneratorInputSchema = z.object({
  projectName: z.string().describe("The name of the project."),
  techStack: z.string().describe("The technologies used."),
  rawLogs: z.array(z.string()).describe("Individual work logs recorded for this project."),
  existingProblem: z.string().optional().describe("User-provided problem description if available."),
  existingSolution: z.string().optional().describe("User-provided solution description if available."),
});
export type CaseStudyGeneratorInput = z.infer<typeof CaseStudyGeneratorInputSchema>;

const CaseStudyGeneratorOutputSchema = z.object({
  problem: z.string().describe("A professional description of the challenge or problem."),
  solution: z.string().describe("A detailed explanation of the technical solution implemented."),
  outcome: z.string().describe("A summary of the impact or final results of the project."),
});
export type CaseStudyGeneratorOutput = z.infer<typeof CaseStudyGeneratorOutputSchema>;

export async function generateCaseStudy(input: CaseStudyGeneratorInput): Promise<CaseStudyGeneratorOutput> {
  return caseStudyGeneratorFlow(input);
}

const caseStudyPrompt = ai.definePrompt({
  name: 'caseStudyPrompt',
  input: { schema: CaseStudyGeneratorInputSchema },
  output: { schema: CaseStudyGeneratorOutputSchema },
  prompt: `You are an expert technical portfolio writer. Your task is to analyze a developer's work logs and project metadata to generate a compelling, professional case study.

Project: {{{projectName}}}
Technologies: {{{techStack}}}

Work Logs:
{{#each rawLogs}}
- {{{this}}}
{{/each}}

{{#if existingProblem}}Original Problem Statement: {{{existingProblem}}}{{/if}}
{{#if existingSolution}}Original Solution Statement: {{{existingSolution}}}{{/if}}

Based on the logs, craft a structured case study with the following three components:
1. Problem: What was the specific pain point, requirement, or technical hurdle? (Make it sound challenging and business-relevant).
2. Solution: How was it built? Focus on the architecture, specific tools used, and the development approach.
3. Outcome: What was the result? Focus on efficiency, performance, user experience, or successful delivery.

Keep the tone professional, technical, and high-impact.`,
});

const caseStudyGeneratorFlow = ai.defineFlow(
  {
    name: 'caseStudyGeneratorFlow',
    inputSchema: CaseStudyGeneratorInputSchema,
    outputSchema: CaseStudyGeneratorOutputSchema,
  },
  async (input) => {
    const { output } = await caseStudyPrompt(input);
    return output!;
  }
);
