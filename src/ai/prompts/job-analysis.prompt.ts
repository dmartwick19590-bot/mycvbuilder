import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const JobAnalysisOutputSchema = z.object({
  jobTitle: z.string().describe('Extracted role name.'),
  coreSkills: z.array(z.string()).describe('Must-have technical requirements (Hard Skills).'),
  secondarySkills: z.array(z.string()).describe('Preferred or supporting skills (Tools, Processes, Soft Skills).'),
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
Analyze the job description below and extract a structured "Job Skill Map" (Step 2 of the tailoring pipeline).

GOALS:
1. Extract the Job Title.
2. Scan sections like Responsibilities, Requirements, Preferred Skills, and Tools.
3. Identify Core Skills: Primary technical requirements, must-have hard skills (e.g., React, Next.js, Go).
4. Identify Secondary Skills: Supporting tools, preferred skills, methodologies, or soft skills (e.g., Testing, performance, SEO, AWS).
5. Identify required Seniority level.
6. Extract top ATS Keywords.

JOB DESCRIPTION:
{{{jobDescription}}}

Output the result as a JSON object matching the schema.`,
});
