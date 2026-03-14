import { createClient } from "@/lib/supabase/server"

/**
 * @fileOverview Server-side logging utility for AI and system events.
 * This file is designed to be called from Server Actions and Server Components.
 */

export async function logAIRequest(data: {
  userId?: string
  model: string
  status: "success" | "error"
  latency: number
  error?: string
  prompt_text?: string
  response_text?: string
  prompt_tokens?: number
  completion_tokens?: number
}) {
  try {
    const supabase = await createClient()
    
    // Resolve user ID from session if not provided
    let effectiveUserId = data.userId
    if (!effectiveUserId) {
      const { data: { session } } = await supabase.auth.getSession()
      effectiveUserId = session?.user?.id
    }

    await supabase.from("ai_requests").insert({
      user_id: effectiveUserId,
      model: data.model,
      status: data.status,
      latency_ms: data.latency,
      error: data.error ?? null,
      prompt_text: data.prompt_text,
      response_text: data.response_text,
      prompt_tokens: data.prompt_tokens,
      completion_tokens: data.completion_tokens
    })
  } catch (err) {
    console.error("Failed to log AI request to Supabase:", err)
  }
}

export async function logAIError(data: {
  userId?: string
  error_type: string
  message: string
  stack?: string
  payload?: any
}) {
  try {
    const supabase = await createClient()

    // Resolve user ID from session if not provided
    let effectiveUserId = data.userId
    if (!effectiveUserId) {
      const { data: { session } } = await supabase.auth.getSession()
      effectiveUserId = session?.user?.id
    }

    await supabase.from("ai_errors").insert({
      user_id: effectiveUserId,
      error_type: data.error_type,
      message: data.message,
      stack: data.stack,
      payload: data.payload,
      created_at: new Date().toISOString()
    })
  } catch (err) {
    console.error("Failed to log AI error to Supabase:", err)
  }
}

/**
 * Specialized tracing for queued AI jobs to enable forensic debugging.
 */
export async function logAIJobTrace(data: {
  jobId: string
  model: string
  status: "success" | "error" | "processing"
  latency: number
  prompt_tokens?: number
  completion_tokens?: number
  error?: string
}) {
  try {
    const supabase = await createClient()

    await supabase.from("ai_logs").insert({
      job_id: data.jobId,
      model: data.model,
      status: data.status,
      latency_ms: data.latency,
      prompt_tokens: data.prompt_tokens,
      completion_tokens: data.completion_tokens,
      error: data.error ?? null
    })
  } catch (err) {
    console.error("Failed to record AI job trace:", err)
  }
}

/**
 * PROFESSIONAL AI DEBUG LOGGER
 * Logs to the debug_ai_requests table for high-fidelity tracing.
 */
export async function logDebugAIRequest(data: {
  user_id: string;
  task: string;
  model: string;
  latency_ms: number;
  status: string;
  input_tokens?: number;
  output_tokens?: number;
  retry_count?: number;
  quota_metric?: string;
  quota_limit?: number;
  error_message?: string;
  trace_steps?: any[];
}) {
  try {
    const supabase = await createClient();
    await supabase.from("debug_ai_requests").insert({
      ...data,
      created_at: new Date().toISOString()
    });
  } catch (err) {
    console.error("Failed to log debug AI request:", err);
  }
}
