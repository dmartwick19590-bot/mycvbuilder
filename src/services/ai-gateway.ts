'use server';
/**
 * @fileOverview AI Gateway Service (The Unified AI Service)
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
}

export interface AiTaskResult<T> {
  output: T;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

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
  const supabase = await createClient();
  const friendlyError = "AI is busy. Retrying in a few seconds…";
  
  // 1. Resolve User Context
  let effectiveUserId = metadata.userId;
  if (!effectiveUserId) {
    const { data: { session } } = await supabase.auth.getSession();
    effectiveUserId = session?.user?.id;
  }

  if (!effectiveUserId) throw new Error("Unauthorized");

  // 2. Production Cache Layer (Secured by User ID & Input Hash)
  if (metadata.useCache && metadata.inputForCache) {
    // Generate a stable key for the cache
    const inputHash = JSON.stringify(metadata.inputForCache);
    const { data: cachedResult } = await supabase
      .from('ai_cache')
      .select('result')
      .eq('task_type', taskName)
      .eq('input_hash', inputHash)
      .eq('user_id', effectiveUserId)
      .maybeSingle();

    if (cachedResult) {
      console.log(`[AI SERVICE] Cache hit for ${taskName}`);
      
      // Log Cache Hit for observability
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

  // Prevent multiple heavy tasks running at once for the same user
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
    await logAIError({
      userId: effectiveUserId,
      error_type: 'GATEWAY_THROTTLE',
      message: "User hit 5req/min limit",
      payload: { taskName }
    });
    throw new Error(friendlyError);
  }

  // 4. Execution Engine with Fallback & Retry
  let lastError: any;
  for (const modelId of MODEL_HIERARCHY) {
    try {
      console.log(`[AI SERVICE] Attempting ${taskName} with ${modelId}`);
      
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

      // Update Cache for future identical requests
      if (metadata.useCache && metadata.inputForCache) {
        const inputHash = JSON.stringify(metadata.inputForCache);
        // Using upsert to prevent unique constraint conflicts if multiple workers finish same job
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
      lastError = error;
      console.warn(`[AI SERVICE] Model ${modelId} failed for ${taskName}: ${error.message}`);
      continue; // Try next model in hierarchy
    }
  }

  const latency = Date.now() - startTime;
  await logAIError({
    userId: effectiveUserId,
    error_type: `AI_TOTAL_FAILURE_${taskName}`,
    message: lastError?.message || "All models exhausted",
    payload: { latency }
  });

  throw new Error(friendlyError);
}
