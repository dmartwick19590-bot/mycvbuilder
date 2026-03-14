'use server';
/**
 * @fileOverview AI Gateway Service (The Unified AI Controller)
 * Provides a production-ready layer for managing AI request lifecycles.
 * Handles SHA-256 Caching, Throttling, and Retries.
 * Strictly uses Gemini 2.0 Flash.
 * Includes Debug Middleware for forensic pipeline tracing.
 */

import { createClient } from "@/lib/supabase/server";
import { retryAI } from "@/lib/ai-retry";
import { logAIRequest, logAIError, logAIJobTrace, logDebugAIRequest } from "@/lib/logger";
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
 * AI Debug Middleware Wrapper
 * Logs the start, duration, and outcome of specific AI tasks to debug_ai_requests.
 */
export async function debugAI<T>(
  taskName: string, 
  fn: () => Promise<AiTaskResult<T>>, 
  userId: string,
  extra: any = {}
): Promise<AiTaskResult<T>> {
  const start = Date.now();
  try {
    const result = await fn();
    const latency = Date.now() - start;

    await logDebugAIRequest({
      user_id: userId,
      task: taskName,
      model: AI_MODEL,
      latency_ms: latency,
      status: "success",
      input_tokens: result.usage?.promptTokens,
      output_tokens: result.usage?.completionTokens,
      trace_steps: [...(extra.traceSteps || []), { step: "GEMINI_RESPONSE", time: Date.now() }]
    });

    return result;
  } catch (error: any) {
    const latency = Date.now() - start;
    
    // Extract quota info from common Gemini error formats if possible
    const quotaInfo = error.message?.includes('quota') || error.message?.includes('429') 
      ? { metric: "generate_content", limit: 0 } 
      : {};

    await logDebugAIRequest({
      user_id: userId,
      task: taskName,
      model: AI_MODEL,
      latency_ms: latency,
      status: "failed",
      error_message: error.message,
      quota_metric: quotaInfo.metric,
      quota_limit: quotaInfo.limit,
      trace_steps: [...(extra.traceSteps || []), { step: "GEMINI_FAULT", time: Date.now(), error: error.message }]
    });

    throw error;
  }
}

/**
 * Executes an AI task through the gateway with user-level throttling and SHA-256 caching.
 */
export async function executeAiTask<T>(
  taskName: string,
  task: (modelId: string) => Promise<AiTaskResult<T>>,
  metadata: AiTaskMetadata = {}
): Promise<T> {
  const startTime = Date.now();
  const friendlyError = "AI is busy. Retrying in a few seconds…";
  const traceSteps: any[] = [{ step: "SERVER_ACTION", time: startTime }];
  
  try {
    const supabase = await createClient();
    
    // 1. Resolve User Context
    let effectiveUserId = metadata.userId;
    if (!effectiveUserId) {
      const { data: { session } } = await supabase.auth.getSession();
      effectiveUserId = session?.user?.id;
    }

    if (!effectiveUserId) throw new Error("Unauthorized");

    // TRACE: Server Action Entry
    traceSteps.push({ step: "AI_TASK_INIT", time: Date.now() });
    await logAIJobTrace({
      jobId: metadata.jobId || 'trace_' + Date.now(),
      model: AI_MODEL,
      status: "processing",
      latency: 0,
      error: `[TRACE: SERVER_ACTION] Task started: ${taskName}`
    });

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
        traceSteps.push({ step: "CACHE_HIT", time: Date.now() });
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

    // 3. User Guard: Throttle (10 requests per minute)
    const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
    const { count: recentReqs } = await supabase
      .from('ai_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', effectiveUserId)
      .gt('created_at', oneMinuteAgo);

    if (recentReqs !== null && recentReqs >= 10) {
      traceSteps.push({ step: "THROTTLE_BLOCK", time: Date.now() });
      throw new Error(friendlyError);
    }

    // 4. Execution Engine with Retry & Debug Middleware
    try {
      traceSteps.push({ step: "RETRY_PIPELINE_START", time: Date.now() });
      
      const result = await retryAI(() => 
        debugAI(taskName, () => task(AI_MODEL), effectiveUserId!, { traceSteps })
      );
      
      const { output, usage } = result;
      const latency = Date.now() - startTime;

      // Log Success to standard logs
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
        error_type: `AI_GATEWAY_FAULT_${taskName.toUpperCase()}`,
        message: error?.message || "Execution failed.",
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
