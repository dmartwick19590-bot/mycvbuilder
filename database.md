# Supabase Database Schema

Execute the following SQL in your Supabase SQL Editor to set up the tables, Row Level Security (RLS), and indexes for the WorkCV platform.

## 1. Tables Setup

```sql
-- USER PROFILES
CREATE TABLE public.user_profiles (
  user_id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name TEXT,
  title TEXT,
  email TEXT,
  phone TEXT,
  location TEXT,
  summary TEXT,
  years_experience TEXT,
  github TEXT,
  linkedin TEXT,
  website TEXT,
  ai_requests_last_minute INT DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- PROJECTS (Flexible Artifact Model)
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  work_id UUID REFERENCES public.work_experience(id) ON DELETE SET NULL, -- Linked Work Experience
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT, -- e.g., 'Software Development', 'Community Management'
  context TEXT, -- e.g., 'Freelance', 'Employment'
  client TEXT,
  problem_solved TEXT,
  solution TEXT,
  impact_results TEXT, -- Measurable outcomes
  tech_stack TEXT, -- Tools / Skills used
  role TEXT, -- Roles (stored as string or comma-separated)
  achievements TEXT[] DEFAULT '{}',
  github_url TEXT, -- Flexible Links (Serialized JSON)
  live_url TEXT,
  image_url TEXT, -- Media Gallery (Serialized JSON)
  status TEXT DEFAULT 'draft',
  start_date TEXT, -- Professional Timeline
  end_date TEXT, -- Professional Timeline
  ai_generated_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- WORK LOGS
CREATE TABLE public.work_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  technologies TEXT[] DEFAULT '{}',
  github_url TEXT,
  live_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- EDUCATION
CREATE TABLE public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  field TEXT,
  start_date TEXT,
  end_date TEXT,
  current BOOLEAN DEFAULT false,
  description TEXT,
  achievements TEXT[] DEFAULT '{}'
);

-- SKILLS
CREATE TABLE public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- e.g., 'Frontend', 'Backend'
  level TEXT -- 'Beginner', 'Intermediate', 'Expert'
);

-- WORK EXPERIENCE
CREATE TABLE public.work_experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  employment_type TEXT,
  location TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT,
  current BOOLEAN DEFAULT false,
  description TEXT, -- Role Summary
  responsibilities TEXT, -- Structured Layer 2
  internal_projects TEXT, -- Structured Layer 4
  achievements TEXT[] DEFAULT '{}',
  technologies TEXT[] DEFAULT '{}',
  users_impacted TEXT,
  revenue_generated TEXT,
  community_size TEXT,
  performance_improvement TEXT,
  ai_generated_at TIMESTAMP WITH TIME ZONE
);

-- STRUCTURED ACHIEVEMENTS
CREATE TABLE public.work_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_id UUID REFERENCES public.work_experience(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  impact_metric TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- ADDITIONAL DATA TABLES
CREATE TABLE public.certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issue_date TEXT,
  expiry_date TEXT,
  url TEXT
);

CREATE TABLE public.languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  proficiency TEXT -- 'Basic', 'Conversational', 'Fluent', 'Native'
);

-- OBSERVABILITY TABLES
CREATE TABLE public.ai_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  model TEXT,
  prompt_tokens INT,
  completion_tokens INT,
  status TEXT,
  error TEXT,
  latency_ms INT,
  prompt_text TEXT,
  response_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE public.ai_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  error_type TEXT,
  message TEXT,
  stack TEXT,
  payload JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- AI JOBS QUEUE
CREATE TABLE public.ai_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  type TEXT NOT NULL, -- e.g., 'cv_optimization'
  status TEXT DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  payload JSONB NOT NULL,
  result JSONB,
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- AI CACHE (Production Resilience Layer)
CREATE TABLE public.ai_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  task_type TEXT NOT NULL,
  input_hash TEXT NOT NULL,
  result JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);
CREATE INDEX idx_ai_cache_hash ON public.ai_cache(input_hash, task_type);
CREATE INDEX idx_ai_cache_user ON public.ai_cache(user_id);

CREATE TABLE public.server_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route TEXT,
  action TEXT,
  status TEXT,
  payload JSONB,
  response JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- ADVANCED DEBUGGING LOGS
CREATE TABLE public.ai_logs (
 id uuid primary key default gen_random_uuid(),
 job_id uuid REFERENCES public.ai_jobs(id),
 model text,
 prompt_tokens int,
 completion_tokens int,
 latency_ms int,
 status text,
 error text,
 created_at timestamp default now()
);

-- PROFESSIONAL AI DEBUG TABLE
CREATE TABLE public.debug_ai_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  task TEXT,
  model TEXT,
  input_tokens INT,
  output_tokens INT,
  latency_ms INT,
  retry_count INT DEFAULT 0,
  quota_metric TEXT,
  quota_limit INT,
  status TEXT,
  error_message TEXT,
  trace_steps JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- CAREER ANALYSIS TABLE
CREATE TABLE public.career_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  raw_input TEXT NOT NULL,
  insights JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. CAREER KNOWLEDGE GRAPH TABLES
-- INDUSTRIES TAXONOMY
CREATE TABLE public.industries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  description TEXT
);

-- TOOLS TAXONOMY
CREATE TABLE public.tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  category TEXT
);

-- SKILL RELATIONS (The Graph Edges)
CREATE TABLE public.skill_relations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_a TEXT NOT NULL,
  skill_b TEXT NOT NULL,
  relation_type TEXT NOT NULL DEFAULT 'related_to', -- 'related_to', 'requires', 'parent_of'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  UNIQUE(skill_a, skill_b, relation_type)
);

-- PROJECT SKILLS LINK (Many-to-Many)
CREATE TABLE public.project_skills (
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  skill_id UUID REFERENCES public.skills(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, skill_id)
);

-- ROLE SKILLS LINK (Many-to-Many)
CREATE TABLE public.role_skills (
  work_id UUID REFERENCES public.work_experience(id) ON DELETE CASCADE,
  skill_id UUID REFERENCES public.skills(id) ON DELETE CASCADE,
  PRIMARY KEY (work_id, skill_id)
);

-- PROJECT TOOLS LINK (Many-to-Many)
CREATE TABLE public.project_tools (
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  PRIMARY KEY (project_id, tool_name)
);
```

## 2. Row Level Security (RLS)

```sql
-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.server_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.debug_ai_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_analysis ENABLE ROW LEVEL SECURITY;

-- Graph Tables RLS
ALTER TABLE public.industries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tools ENABLE ROW LEVEL SECURITY;

-- Generic Policy for User Data
DO $$ 
DECLARE 
    t text;
BEGIN 
    FOR t IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('projects', 'work_logs', 'education', 'skills', 'work_experience', 'work_achievements', 'certifications', 'languages', 'ai_jobs', 'ai_requests', 'ai_errors', 'ai_cache', 'debug_ai_requests', 'career_analysis', 'project_skills', 'role_skills', 'project_tools')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Users can manage their own %I" ON public.%I;', t, t);
        EXECUTE format('CREATE POLICY "Users can manage their own %I" ON public.%I FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);', t, t);
    END LOOP;
END $$;

-- Exceptions for link tables that don't have user_id but link to entities that do
DROP POLICY IF EXISTS "Users can manage project_skills" ON public.project_skills;
CREATE POLICY "Users can manage project_skills" ON public.project_skills FOR ALL 
USING (EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can manage role_skills" ON public.role_skills;
CREATE POLICY "Users can manage role_skills" ON public.role_skills FOR ALL 
USING (EXISTS (SELECT 1 FROM public.work_experience WHERE id = work_id AND user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can manage project_tools" ON public.project_tools;
CREATE POLICY "Users can manage project_tools" ON public.project_tools FOR ALL 
USING (EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()));

-- Global taxonomy tables (Read Only for everyone)
CREATE POLICY "Anyone can view industries" ON public.industries FOR SELECT USING (true);
CREATE POLICY "Anyone can view tools" ON public.tools FOR SELECT USING (true);
CREATE POLICY "Anyone can view skill_relations" ON public.skill_relations FOR SELECT USING (true);

-- Special policy for user_profiles (Primary Key is user_id)
DROP POLICY IF EXISTS "Users can manage their own profile" ON public.user_profiles;
CREATE POLICY "Users can manage their own profile" ON public.user_profiles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Secure AI Forensic Traces (ai_logs)
DROP POLICY IF EXISTS "Users can view logs for their own jobs" ON public.ai_logs;
CREATE POLICY "Users can view logs for their own jobs" ON public.ai_logs FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.ai_jobs 
    WHERE ai_jobs.id = ai_logs.job_id 
    AND ai_jobs.user_id = auth.uid()
  )
);

-- Public Portfolio Access (Read Only for Projects)
DROP POLICY IF EXISTS "Anyone can view projects for portfolio" ON public.projects;
CREATE POLICY "Anyone can view projects for portfolio" ON public.projects FOR SELECT USING (true);

-- Server Logs (Admin access only - placeholder allowing authenticated users)
DROP POLICY IF EXISTS "Users can view their own server logs" ON public.server_logs;
CREATE POLICY "Users can view their own server logs" ON public.server_logs FOR SELECT USING (auth.role() = 'authenticated');
```

## 3. Indexes for Performance

```sql
CREATE INDEX idx_work_logs_user_id ON public.work_logs(user_id);
CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_projects_work_id ON public.projects(work_id);
CREATE INDEX idx_skills_user_id ON public.skills(user_id);
CREATE INDEX idx_ai_requests_user_id ON public.ai_requests(user_id);
CREATE INDEX idx_ai_jobs_user_id ON public.ai_jobs(user_id);
CREATE INDEX idx_ai_jobs_status ON public.ai_jobs(status);
CREATE INDEX idx_ai_errors_created_at ON public.ai_errors(created_at DESC);
CREATE INDEX idx_ai_logs_job_id ON public.ai_logs(job_id);
CREATE INDEX idx_debug_ai_requests_user_id ON public.debug_ai_requests(user_id);
CREATE INDEX idx_career_analysis_user_id ON public.career_analysis(user_id);
CREATE INDEX idx_work_achievements_work_id ON public.work_achievements(work_id);
CREATE INDEX idx_skill_relations_a ON public.skill_relations(skill_a);
CREATE INDEX idx_skill_relations_b ON public.skill_relations(skill_b);
```
