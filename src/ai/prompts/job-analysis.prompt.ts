import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const JobAnalysisOutputSchema = z.object({
  jobTitle: z.string().describe('Extracted role name.'),
  coreSkills: z.array(z.string()).describe('Must-have technical requirements.'),
  secondarySkills: z.array(z.string()).describe('Preferred or supporting skills (Testing, SEO, soft skills).'),
  seniority: z.string().describe('Expected experience level.'),
  keywords: z.array(z.string()).describe('Top 15 ATS keywords.'),
});

export const jobAnalysisPrompt = ai.definePrompt({
  name: 'jobAnalysisPrompt',
  input: { 
    schema: z.object({ 
      jobDescription: z.string() 
    }) 
  },
  output: { schema: JobAnalysisOutputSchema },
  config: {
    temperature: 0.4,
  },
  prompt: `You are an expert ATS (Applicant Tracking System) intelligence engine. 
Analyze the job description below and extract a structured "Job Skill Map" (Step 1 of the tailoring pipeline).

GOALS:
1. Extract the Job Title.
2. Identify Core Skills (Primary technical requirements like React, Next.js, etc.).
3. Identify Secondary Skills (Supporting tools, processes like Performance optimization, Testing, SEO, and soft skills).
4. Identify required Seniority level.
5. Extract top ATS Keywords.

JOB DESCRIPTION:
{{{jobDescription}}}

Output the result as a JSON object matching the schema.`,
});
