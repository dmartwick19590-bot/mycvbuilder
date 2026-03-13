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
  yearsExperience TEXT,
  github TEXT,
  linkedin TEXT,
  website TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- PROJECTS
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  client TEXT,
  problemSolved TEXT,
  solution TEXT,
  techStack TEXT,
  role TEXT,
  achievements TEXT[] DEFAULT '{}',
  githubUrl TEXT,
  liveUrl TEXT,
  imageUrl TEXT,
  status TEXT DEFAULT 'draft',
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- WORK LOGS
CREATE TABLE public.work_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  projectId UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  technologies TEXT[] DEFAULT '{}',
  githubUrl TEXT,
  liveUrl TEXT,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- EDUCATION
CREATE TABLE public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  field TEXT,
  startDate TEXT,
  endDate TEXT,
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
  employmentType TEXT,
  location TEXT,
  startDate TEXT NOT NULL,
  endDate TEXT,
  current BOOLEAN DEFAULT false,
  description TEXT,
  achievements TEXT[] DEFAULT '{}',
  technologies TEXT[] DEFAULT '{}'
);

-- ADDITIONAL DATA TABLES
CREATE TABLE public.certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issueDate TEXT,
  expiryDate TEXT,
  url TEXT
);

CREATE TABLE public.languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  proficiency TEXT -- 'Basic', 'Conversational', 'Fluent', 'Native'
);

CREATE TABLE public.awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  date TEXT,
  description TEXT
);

CREATE TABLE public.volunteer_work (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  organization TEXT NOT NULL,
  role TEXT NOT NULL,
  startDate TEXT,
  endDate TEXT,
  description TEXT
);

CREATE TABLE public.publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  date TEXT,
  url TEXT
);
```

## 2. Row Level Security (RLS)

Enable RLS and create policies so users can only access their own data.

```sql
-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_work ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;

-- Generic Policy Template: "Users can manage their own [TABLE]"
-- We will apply this to all tables where user_id check is needed.

DO $$ 
DECLARE 
    t text;
BEGIN 
    FOR t IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
    LOOP
        EXECUTE format('CREATE POLICY "Users can manage their own %I" ON public.%I 
                        FOR ALL USING (auth.uid() = user_id) 
                        WITH CHECK (auth.uid() = user_id);', t, t);
    END LOOP;
END $$;
```

## 3. Indexes for Performance

```sql
-- Faster lookup for user data
CREATE INDEX idx_work_logs_user_id ON public.work_logs(user_id);
CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_skills_user_id ON public.skills(user_id);

-- Faster sorting by date
CREATE INDEX idx_work_logs_created_at ON public.work_logs(createdAt DESC);
CREATE INDEX idx_projects_created_at ON public.projects(createdAt DESC);
```

## 4. Realtime Setup

Ensure you enable Realtime for your tables in the Supabase Dashboard:
1. Go to **Database** > **Replication**.
2. Click on the **supabase_realtime** publication.
3. Toggle the switch for **work_logs**, **projects**, and **user_profiles**.
