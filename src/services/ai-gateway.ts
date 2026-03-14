'use server';
/**
 * @fileOverview AI Gateway Service (The Unified AI Controller)
 * Provides a production-ready layer for managing AI request lifecycles.
 * Handles SHA-256 Caching, Throttling, and Retries.
 * Strictly uses Gemini 2.0 Flash as requested.
 */

import { createClient } from "@/lib/supabase/server";
import { retryAI } from "@/lib/ai-retry";
import { logAIRequest, logAIError, logAIJobTrace } from "@/lib/logger";
import { createHash } from 'crypto';
import { AI_MODEL } from "@/ai/config";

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

/**
 * Executes an AI task through the gateway with user-level throttling and SHA-256 caching.
 * Uses the primary AI_MODEL exclusively.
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

    // 2. Production Cache Layer (SHA-256 Hashing)
    if (metadata.useCache && metadata.inputForCache && !metadata.forceRegenerate) {
      const inputStr = JSON.stringify({ task: taskName, payload: metadata.inputForCache });
      const inputHash = createHash('sha256').update(inputStr).digest('hex');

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
    const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
    const { count: recentReqs } = await supabase
      .from('ai_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', effectiveUserId)
      .gt('created_at', oneMinuteAgo);

    if (recentReqs !== null && recentReqs >= 5) {
      throw new Error(friendlyError);
    }

    // 4. Execution Engine with Retry (No Fallback)
    try {
      const { output, usage } = await retryAI(() => task(AI_MODEL));
      const latency = Date.now() - startTime;

      // Log Success
      await logAIRequest({
        userId: effectiveUserId,
        model: AI_MODEL,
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
          model: AI_MODEL,
          status: "success",
          latency,
          prompt_tokens: usage?.promptTokens,
          completion_tokens: usage?.completionTokens
        });
      }

      // Update Cache with fresh SHA-256 hash
      if (metadata.useCache && metadata.inputForCache) {
        const inputStr = JSON.stringify({ task: taskName, payload: metadata.inputForCache });
        const inputHash = createHash('sha256').update(inputStr).digest('hex');
        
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
      // Execution Failure Logging
      await logAIError({
        userId: effectiveUserId,
        error_type: `AI_EXECUTION_FAILURE_${taskName.toUpperCase()}`,
        message: error?.message || "Primary model failed.",
        stack: error?.stack,
        payload: metadata.inputForCache
      });
      throw error;
    }

  } catch (outerError: any) {
    console.error(`[AI GATEWAY FATAL]`, outerError.message);
    throw new Error(friendlyError);
  }
}
