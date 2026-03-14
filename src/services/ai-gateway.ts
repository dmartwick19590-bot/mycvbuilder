'use server';
/**
 * @fileOverview AI Gateway Service (The Unified AI Controller)
 * Provides a production-ready layer for managing AI request lifecycles.
 * Handles Caching, Throttling, Retries, Model Fallback, and Forensic Tracing.
 */

import { createClient } from "@/lib/supabase/server";
import { retryAI } from "@/lib/ai-retry";
import { logAIRequest, logAIError, logAIJobTrace } from "@/lib/logger";

export interface AiTaskMetadata {
  userId?: string;
  model?: string;
  jobId?: string;
  taskType?: string;
  useCache?: boolean;
  inputForCache?: any;
  forceRegenerate?: boolean;
}

export interface AiTaskResult<T> {
  output: T;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

// Hierarchical list of models to attempt in order of preference.
// Standardized to currently supported Gemini production models to avoid 404s.
const MODEL_HIERARCHY = ["gemini-2.0-flash", "gemini-1.5-flash"];

/**
 * Executes an AI task through the gateway with fallback logic, user-level throttling, and persistent caching.
 */
export async function executeAiTask<T>(
  taskName: string,
  task: (modelId: string) => Promise<AiTaskResult<T>>,
  metadata: AiTaskMetadata = {}
): Promise<T> {
  const startTime = Date.now();
  const friendlyError = "AI is busy. Retrying in a few seconds…";
  
  try {
    const supabase = await createClient();
    
    // 1. Resolve User Context
    let effectiveUserId = metadata.userId;
    if (!effectiveUserId) {
      const { data: { session } } = await supabase.auth.getSession();
      effectiveUserId = session?.user?.id;
    }

    if (!effectiveUserId) throw new Error("Unauthorized");

    // 2. Production Cache Layer
    if (metadata.useCache && metadata.inputForCache && !metadata.forceRegenerate) {
      const inputHash = JSON.stringify(metadata.inputForCache);
      const { data: cachedResult } = await supabase
        .from('ai_cache')
        .select('result')
        .eq('task_type', taskName)
        .eq('input_hash', inputHash)
        .eq('user_id', effectiveUserId)
        .maybeSingle();

      if (cachedResult) {
        await logAIRequest({
          userId: effectiveUserId,
          model: 'cache',
          status: "success",
          latency: Date.now() - startTime,
          prompt_text: `Task: ${taskName} (CACHE HIT)`,
          response_text: "Served from local persistent storage."
        });

        return cachedResult.result as T;
      }
    }

    // 3. User Guard: Parallel Job Lock & Throttle
    const { count: activeJobs } = await supabase
      .from('ai_jobs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', effectiveUserId)
      .eq('status', 'processing');

    if (activeJobs && activeJobs > 0 && taskName === 'cv_full_optimization') {
      throw new Error("Already processing a full CV optimization. Please wait.");
    }

    const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
    const { count: recentReqs } = await supabase
      .from('ai_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', effectiveUserId)
      .gt('created_at', oneMinuteAgo);

    if (recentReqs !== null && recentReqs >= 5) {
      throw new Error(friendlyError);
    }

    // 4. Execution Engine with Fallback & Retry
    let lastTechnicalError: any;
    
    for (const modelId of MODEL_HIERARCHY) {
      try {
        const { output, usage } = await retryAI(() => task(modelId));
        const latency = Date.now() - startTime;

        // Log Success
        await logAIRequest({
          userId: effectiveUserId,
          model: modelId,
          status: "success",
          latency,
          prompt_text: `Task: ${taskName}`,
          response_text: JSON.stringify(output).substring(0, 500),
          prompt_tokens: usage?.promptTokens,
          completion_tokens: usage?.completionTokens
        });

        if (metadata.jobId) {
          await logAIJobTrace({
            jobId: metadata.jobId,
            model: modelId,
            status: "success",
            latency,
            prompt_tokens: usage?.promptTokens,
            completion_tokens: usage?.completionTokens
          });
        }

        // Update Cache
        if (metadata.useCache && metadata.inputForCache) {
          const inputHash = JSON.stringify(metadata.inputForCache);
          await supabase.from('ai_cache').upsert({
            task_type: taskName,
            input_hash: inputHash,
            result: output as any,
            user_id: effectiveUserId,
            created_at: new Date().toISOString()
          }, { onConflict: 'task_type, input_hash, user_id' });
        }

        return output;
      } catch (error: any) {
        lastTechnicalError = error;
        console.warn(`[AI CONTROLLER] Model ${modelId} failed for task ${taskName}: ${error.message}`);
        continue;
      }
    }

    // 5. Total Failure Logging
    await logAIError({
      userId: effectiveUserId,
      error_type: `AI_TOTAL_FAILURE_${taskName.toUpperCase()}`,
      message: lastTechnicalError?.message || "All models in hierarchy failed.",
      stack: lastTechnicalError?.stack,
      payload: metadata.inputForCache
    });

    throw new Error(friendlyError);
  } catch (outerError: any) {
    console.error(`[AI GATEWAY FATAL]`, outerError.message);
    throw new Error(friendlyError);
  }
}
