'use server';
/**
 * @fileOverview AI Gateway Service (The Unified AI Service)
 * Provides a production-ready layer for managing AI request lifecycles.
 * Handles Rate Limiting, Retries, Logging, Caching, and Forensic Tracing.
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
    completion_tokens: number;
  };
}

/**
 * Executes an AI task through the gateway with full production infrastructure protection.
 */
export async function executeAiTask<T>(
  taskName: string,
  task: () => Promise<AiTaskResult<T>>,
  metadata: AiTaskMetadata = {}
): Promise<T> {
  const startTime = Date.now();
  const supabase = await createClient();
  
  // 1. Resolve Effective User Context
  let effectiveUserId = metadata.userId;
  if (!effectiveUserId) {
    const { data: { session } } = await supabase.auth.getSession();
    effectiveUserId = session?.user?.id;
  }

  // 2. Production Cache Check
  if (metadata.useCache && metadata.inputForCache) {
    const inputHash = JSON.stringify(metadata.inputForCache);
    const { data: cachedResult } = await supabase
      .from('ai_cache')
      .select('result')
      .eq('task_type', taskName)
      .eq('input_hash', inputHash)
      .maybeSingle();

    if (cachedResult) {
      console.log(`[AI SERVICE] Cache hit for ${taskName}`);
      return cachedResult.result as T;
    }
  }

  // 3. Gatekeeper: Rate Limit Enforcement (5 req/min)
  if (effectiveUserId) {
    const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
    const { count } = await supabase
      .from('ai_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', effectiveUserId)
      .gt('created_at', oneMinuteAgo);

    if (count !== null && count >= 5) {
      // Small UX Improvement: Friendly message for internal throttle
      const errorMsg = "AI is busy. Retrying in a few seconds…";
      await logAIError({
        userId: effectiveUserId,
        error_type: 'GATEWAY_RATE_LIMIT',
        message: "Internal 5req/min throttle hit",
        payload: { taskName, metadata }
      });
      throw new Error(errorMsg);
    }
  }

  // 4. Execution Engine with Resilient Retries
  try {
    const { output, usage } = await retryAI(task);
    const latency = Date.now() - startTime;

    // 5. Success Telemetry (Standard & Forensic)
    await logAIRequest({
      userId: effectiveUserId,
      model: metadata.model || "gemini-2.0-flash",
      status: "success",
      latency,
      prompt_text: `Task: ${taskName} | Meta: ${JSON.stringify(metadata)}`,
      response_text: JSON.stringify(output).substring(0, 2000),
      prompt_tokens: usage?.promptTokens,
      completion_tokens: usage?.completionTokens
    });

    if (metadata.jobId) {
      await logAIJobTrace({
        jobId: metadata.jobId,
        model: metadata.model || "gemini-2.0-flash",
        status: "success",
        latency,
        prompt_tokens: usage?.promptTokens,
        completion_tokens: usage?.completionTokens
      });
    }

    // 6. Persistence: Update Cache
    if (metadata.useCache && metadata.inputForCache) {
      const inputHash = JSON.stringify(metadata.inputForCache);
      await supabase.from('ai_cache').insert({
        task_type: taskName,
        input_hash: inputHash,
        result: output as any
      });
    }

    return output;
  } catch (error: any) {
    const latency = Date.now() - startTime;
    const rawErrorMessage = error.message || "Unknown Gateway Error";
    
    // Small UX Improvement: Map scary technical errors to friendly messages
    let displayErrorMessage = rawErrorMessage;
    if (rawErrorMessage.includes('429') || rawErrorMessage.includes('RESOURCE_EXHAUSTED')) {
      displayErrorMessage = "AI is busy. Retrying in a few seconds…";
    }

    // 7. Failure Forensic Analysis (logs the raw error for admins)
    await logAIError({
      userId: effectiveUserId,
      error_type: `AI_TASK_FAILURE_${taskName}`,
      message: rawErrorMessage,
      payload: { metadata, latency }
    });

    if (metadata.jobId) {
      await logAIJobTrace({
        jobId: metadata.jobId,
        model: metadata.model || "gemini-2.0-flash",
        status: "error",
        latency,
        error: rawErrorMessage
      });
    }

    throw new Error(displayErrorMessage);
  }
}
