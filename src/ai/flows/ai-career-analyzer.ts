'use server';
/**
 * @fileOverview AI Career Analyzer Agent.
 * Performs deep analysis of professional data to provide strategic career insights.
 * Updated to include structured profile extraction (Resume Parsing).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';

const CareerAnalyzerInputSchema = z.object({
  rawProfileData: z.string().describe("Text representation of a CV, resume, or profile."),
});
export type CareerAnalyzerInput = z.infer<typeof CareerAnalyzerInputSchema>;

const CareerAnalyzerOutputSchema = z.object({
  extractedProfile: z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    skills: z.array(z.string()),
    experience: z.array(z.object({
      role: z.string(),
      company: z.string().optional(),
      years: z.number().optional()
    })),
    projects: z.array(z.string()),
    education: z.array(z.string()),
    tools: z.array(z.string())
  }).describe("The structured foundational data extracted from the input."),
  strengths: z.array(z.string()).describe("Key professional strengths and unique selling points."),
  weaknesses: z.array(z.string()).describe("Areas where the profile lacks detail or impact."),
  skillGaps: z.array(z.string()).describe("Missing technical or soft skills relative to current industry trends."),
  careerSuggestions: z.array(z.object({
    title: z.string(),
    reason: z.string()
  })).describe("Potential career pivot or growth path suggestions."),
  overallRating: z.number().min(1).max(10).describe("Professional impact score out of 10."),
  recommendedCvStyle: z.enum(["Minimal", "Developer", "Executive", "Freelancer"]).describe("The optimal template style for this candidate."),
  styleJustification: z.string().describe("Why this CV style is recommended.")
});
export type CareerAnalyzerOutput = z.infer<typeof CareerAnalyzerOutputSchema>;

/**
 * Analyzes a career profile using the AI Gateway.
 */
export async function analyzeCareer(input: CareerAnalyzerInput): Promise<CareerAnalyzerOutput> {
  return executeAiTask(
    'career_analysis',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Executive Talent Architect. Analyze the provided professional profile data and provide deep strategic insights.

PROFILE DATA:
${input.rawProfileData}

TASK:
1. Extract a structured foundation (Name, Email, Skills, Experience details, Projects, Education, Tools).
2. Identify 3-5 core professional strengths.
3. Identify 3 critical weaknesses or areas of amnesia in the profile.
4. Highlight 3-5 high-demand skill gaps based on the candidate's current trajectory.
5. Suggest 3 specific career growth paths with justifications.
6. Provide an overall Impact Rating (1-10) for the current profile presentation.
7. Recommend the most effective CV template style (Options: Minimal, Developer, Executive, Freelancer).`,
        output: { schema: CareerAnalyzerOutputSchema },
      });
      
      return {
        output: output!,
        usage: {
          promptTokens: response?.usage?.promptTokens || 0,
          completionTokens: response?.usage?.completionTokens || 0
        }
      };
    },
    { 
      useCache: true,
      inputForCache: input
    }
  );
}

/**
 * Server-side worker for background career analysis jobs.
 */
export async function processCareerAnalysisJob(jobId: string) {
  const supabase = await createClient();
  
  try {
    const { data: job, error: fetchError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (fetchError || !job) throw new Error("Job not found.");

    const { rawProfileData } = job.payload as any;
    const result = await analyzeCareer({ rawProfileData });

    // Persist result to dedicated table
    await supabase.from('career_analysis').insert([{
      user_id: job.user_id,
      raw_input: rawProfileData.substring(0, 2000),
      insights: result
    }]);

    await supabase.from('ai_jobs').update({ status: 'completed', result }).eq('id', jobId);

    return { success: true };
  } catch (error: any) {
    console.error("Career analysis worker failed:", error?.message || error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
