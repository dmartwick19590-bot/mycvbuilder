'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { logAIRequest, logAIError, logAIJobTrace } from '@/lib/logger';
import { retryAI } from '@/lib/ai-retry';

/**
 * @fileOverview This file defines the Genkit flow for AI Project Formation & Grouping.
 * Optimized with a server-side worker and context limits to prevent TPM explosion.
 */

const AiProjectFormationAndGroupingInputSchema = z.object({
  workLogs: z.array(z.string()).describe('An array of daily work log entries.'),
});
export type AiProjectFormationAndGroupingInput = z.infer<
  typeof AiProjectFormationAndGroupingInputSchema
>;

const AiProjectFormationAndGroupingOutputSchema = z.object({
  suggestedProjects: z
    .array(
      z.object({
        title: z.string().describe('A suggested title for the project.'),
        logEntries: z
          .array(z.string())
          .describe(
            'The original work log entries that are grouped under this project.'
          ),
      })
    )
    .describe(
      'A list of suggested projects, each with a title and grouped work log entries.'
    ),
});
export type AiProjectFormationAndGroupingOutput = z.infer<
  typeof AiProjectFormationAndGroupingOutputSchema
>;

export async function aiProjectFormationAndGrouping(
  input: AiProjectFormationAndGroupingInput
): Promise<AiProjectFormationAndGroupingOutput> {
  return retryAI(() => aiProjectFormationAndGroupingFlow(input));
}

const aiProjectFormationAndGroupingPrompt = ai.definePrompt({
  name: 'aiProjectFormationAndGroupingPrompt',
  input: { schema: AiProjectFormationAndGroupingInputSchema },
  output: { schema: AiProjectFormationAndGroupingOutputSchema },
  prompt: `You are an AI assistant specialized in organizing work logs. Your task is to analyze a list of individual daily work log entries and group them into logical, cohesive projects.
For each identified project, you must provide a clear and descriptive project title.
The 'logEntries' field for each project must contain the *exact original text* of the work log entries that belong to that project, without any modifications or rephrasing.
Ensure every provided work log entry is assigned to exactly one project.

Here are the daily work log entries:
{{#each workLogs}}
- {{{this}}}
{{/each}}

Please output the result as a JSON object matching the schema.`,
});

const aiProjectFormationAndGroupingFlow = ai.defineFlow(
  {
    name: 'aiProjectFormationAndGroupingFlow',
    inputSchema: AiProjectFormationAndGroupingInputSchema,
    outputSchema: AiProjectFormationAndGroupingOutputSchema,
  },
  async (input) => {
    const { output } = await aiProjectFormationAndGroupingPrompt(input);
    return output!;
  }
);

/**
 * Server-Side Worker for Project Formation
 * Optimized to fetch logs internally and limit context to 30 most recent logs.
 */
export async function processProjectFormationJob(jobId: string) {
  const startTime = Date.now();
  const supabase = await createClient();
  
  try {
    const { data: job, error: fetchError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (fetchError || !job) throw new Error("Could not find or claim analysis job.");

    const userId = job.user_id;

    // Limit to 30 most recent logs to prevent huge context windows
    const { data: logs, error: logsError } = await supabase
      .from('work_logs')
      .select('content')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);

    if (logsError || !logs || logs.length === 0) {
      throw new Error("No logs found to analyze.");
    }

    const aiInput: AiProjectFormationAndGroupingInput = {
      workLogs: logs.map(l => l.content)
    };

    const result = await aiProjectFormationAndGrouping(aiInput);

    await supabase
      .from('ai_jobs')
      .update({ 
        status: 'completed', 
        result, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', jobId);

    await logAIJobTrace({
      jobId,
      model: "gemini-2.0-flash",
      status: "success",
      latency: Date.now() - startTime
    });

    return { success: true };
  } catch (error: any) {
    console.error("Analysis Worker failed:", error);
    
    await supabase
      .from('ai_jobs')
      .update({ 
        status: 'failed', 
        error: error.message, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', jobId);

    await logAIJobTrace({
      jobId,
      model: "gemini-2.0-flash",
      status: "error",
      latency: Date.now() - startTime,
      error: error.message
    });

    return { success: false, error: error.message };
  }
}