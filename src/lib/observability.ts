import { createPagesBrowserClient } from "@supabase/auth-helpers-nextjs";

const supabase = createPagesBrowserClient();

interface AiRequestLog {
  user_id?: string;
  model: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  status: 'success' | 'error';
  error?: string;
  latency_ms: number;
  prompt_text?: string;
  response_text?: string;
}

interface AiErrorLog {
  user_id?: string;
  error_type: string;
  message: string;
  stack?: string;
  payload?: any;
}

interface ServerLog {
  route: string;
  action: string;
  status: string;
  payload?: any;
  response?: any;
}

export const logAiRequest = async (log: AiRequestLog) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;

    await supabase.from('ai_requests').insert([{
      ...log,
      user_id: userId
    }]);
  } catch (err) {
    console.error('Failed to log AI request:', err);
  }
};

export const logAiError = async (log: AiErrorLog) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;

    await supabase.from('ai_errors').insert([{
      ...log,
      user_id: userId
    }]);
  } catch (err) {
    console.error('Failed to log AI error:', err);
  }
};

export const logServerAction = async (log: ServerLog) => {
  try {
    await supabase.from('server_logs').insert([log]);
  } catch (err) {
    console.error('Failed to log server action:', err);
  }
};

export const getAiStats = async () => {
  const { data, error } = await supabase
    .from('ai_requests')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) return null;

  const total = data.length;
  const errors = data.filter(r => r.status === 'error').length;
  const avgLatency = total > 0 
    ? data.reduce((acc, curr) => acc + (curr.latency_ms || 0), 0) / total 
    : 0;

  // Calculate Requests per minute (past hour)
  const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
  const recentReqs = data.filter(r => r.created_at > oneHourAgo).length;
  const reqsPerMin = (recentReqs / 60).toFixed(2);

  // Get active queue length
  const { count: queueLength } = await supabase
    .from('ai_jobs')
    .select('*', { count: 'exact', head: true })
    .in('status', ['pending', 'processing']);

  return {
    total,
    errors,
    successRate: total > 0 ? ((total - errors) / total) * 100 : 0,
    avgLatency: Math.round(avgLatency),
    reqsPerMin,
    queueLength: queueLength || 0,
    recent: data.slice(0, 50)
  };
};

export const getAiErrors = async () => {
  const { data, error } = await supabase
    .from('ai_errors')
    .select('*')
    .order('created_at', { ascending: false });
  
  return data || [];
};

export const getServerLogs = async () => {
  const { data, error } = await supabase
    .from('server_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  
  return data || [];
}