import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const JobAnalysisOutputSchema = z.object({
  hardSkills: z.array(z.string()),
  softSkills: z.array(z.string()),
  technologies: z.array(z.string()),
  seniority: z.string(),
  keywords: z.array(z.string()),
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
  prompt: `You are an ATS (Applicant Tracking System) intelligence system. 
Analyze the job description below and extract core recruitment data.

JOB DESCRIPTION:
{{{jobDescription}}}

Extract and return:
1. Technical/Hard skills
2. Soft skills
3. Specific technologies, frameworks, and tools
4. Required seniority level
5. Key ATS keywords used for filtering candidates`,
});
