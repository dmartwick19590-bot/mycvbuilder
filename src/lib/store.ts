import { createPagesBrowserClient } from "@supabase/auth-helpers-nextjs"
import { 
  WorkLog, 
  Project, 
  UserProfile, 
  Education, 
  Skill, 
  WorkExperience,
  WorkAchievement,
  Certification,
  Language,
  Award,
  VolunteerWork,
  Publication,
  AIJob,
  ProjectLink,
  ProjectMedia,
  SkillRelation
} from './types';

const supabase = createPagesBrowserClient()

// Helper to get current user ID
const getUserId = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user?.id;
};

// --- WORK LOGS ---
export const getLogs = async (): Promise<WorkLog[]> => {
  const { data, error } = await supabase
    .from('work_logs')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching logs:', error.message);
    return [];
  }
  return (data || []).map(log => ({
    id: log.id,
    content: log.content,
    projectId: log.project_id,
    technologies: log.technologies || [],
    githubUrl: log.github_url,
    liveUrl: log.live_url,
    createdAt: log.created_at
  }));
};

export const saveLog = async (logData: Partial<WorkLog>) => {
  const userId = await getUserId();
  if (!userId) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from('work_logs')
    .insert([{
      content: logData.content,
      project_id: logData.projectId,
      technologies: logData.technologies || [],
      github_url: logData.github_url,
      live_url: logData.liveUrl,
      user_id: userId,
      created_at: new Date().toISOString()
    }])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const updateLog = async (id: string, updates: Partial<WorkLog>) => {
  const mappedUpdates: any = {};
  if (updates.projectId !== undefined) mappedUpdates.project_id = updates.projectId;
  if (updates.technologies !== undefined) mappedUpdates.technologies = updates.technologies;
  if (updates.githubUrl !== undefined) mappedUpdates.github_url = updates.githubUrl;
  if (updates.liveUrl !== undefined) mappedUpdates.live_url = updates.liveUrl;

  const { error } = await supabase
    .from('work_logs')
    .update(mappedUpdates)
    .eq('id', id);
  if (error) throw error;
};

// --- PROJECTS (Flexible Artifact Model) ---
export const getProjects = async (): Promise<Project[]> => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching projects:', error.message);
    return [];
  }
  return (data || []).map(p => {
    let parsedLinks: ProjectLink[] = [];
    let parsedMedia: ProjectMedia[] = [];
    
    // Parse Links from github_url column
    try {
      if (p.github_url && p.github_url.startsWith('[')) {
        parsedLinks = JSON.parse(p.github_url);
      } else {
        if (p.github_url) parsedLinks.push({ label: 'GitHub', url: p.github_url });
        if (p.live_url) parsedLinks.push({ label: 'Live Site', url: p.live_url });
      }
    } catch (e) {
      if (p.github_url) parsedLinks.push({ label: 'GitHub', url: p.github_url });
      if (p.live_url) parsedLinks.push({ label: 'Live Site', url: p.live_url });
    }

    // Parse Media from image_url column
    try {
      if (p.image_url && p.image_url.startsWith('[')) {
        parsedMedia = JSON.parse(p.image_url);
      } else if (p.image_url) {
        parsedMedia.push({ type: 'image', url: p.image_url, label: 'Primary Artifact' });
      }
    } catch (e) {
      if (p.image_url) parsedMedia.push({ type: 'image', url: p.image_url, label: 'Primary Artifact' });
    }

    return {
      id: p.id,
      user_id: p.user_id,
      workId: p.work_id,
      name: p.name,
      description: p.description,
      type: p.type || 'Software Development',
      context: p.context || 'Employment',
      client: p.client,
      problemSolved: p.problem_solved,
      solution: p.solution,
      impactResults: p.impact_results,
      techStack: p.tech_stack,
      role: p.role,
      achievements: p.achievements || [],
      githubUrl: p.github_url,
      liveUrl: p.live_url,
      links: parsedLinks,
      media: parsedMedia,
      imageUrl: p.image_url && !p.image_url.startsWith('[') ? p.image_url : (parsedMedia[0]?.url || undefined),
      createdAt: p.created_at,
      status: p.status,
      startDate: p.start_date,
      endDate: p.end_date,
      aiGeneratedAt: p.ai_generated_at
    };
  });
};

export const saveProject = async (project: Partial<Project>) => {
  const userId = await getUserId();
  if (!userId) throw new Error("User not authenticated");

  // Serialization Layer for Flexible Architectures
  const linksJson = project.links ? JSON.stringify(project.links) : null;
  const mediaJson = project.media ? JSON.stringify(project.media) : (project.imageUrl ? project.imageUrl : null);

  const { data, error } = await supabase
    .from('projects')
    .insert([{
      name: project.name,
      description: project.description,
      type: project.type || 'Software Development',
      context: project.context || 'Employment',
      client: project.client,
      problem_solved: project.problemSolved,
      solution: project.solution,
      impact_results: project.impactResults,
      tech_stack: project.techStack,
      role: project.role,
      achievements: project.achievements || [],
      github_url: linksJson,
      live_url: project.liveUrl,
      image_url: mediaJson,
      start_date: project.startDate,
      end_date: project.endDate,
      work_id: project.workId,
      user_id: userId,
      created_at: new Date().toISOString(),
      status: 'draft'
    }])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const updateProject = async (id: string, updates: Partial<Project>) => {
  const mappedUpdates: any = {};
  if (updates.name !== undefined) mappedUpdates.name = updates.name;
  if (updates.description !== undefined) mappedUpdates.description = updates.description;
  if (updates.type !== undefined) mappedUpdates.type = updates.type;
  if (updates.context !== undefined) mappedUpdates.context = updates.context;
  if (updates.problemSolved !== undefined) mappedUpdates.problem_solved = updates.problemSolved;
  if (updates.solution !== undefined) mappedUpdates.solution = updates.solution;
  if (updates.impactResults !== undefined) mappedUpdates.impact_results = updates.impactResults;
  if (updates.achievements !== undefined) mappedUpdates.achievements = updates.achievements;
  if (updates.status !== undefined) mappedUpdates.status = updates.status;
  if (updates.startDate !== undefined) mappedUpdates.start_date = updates.startDate;
  if (updates.endDate !== undefined) mappedUpdates.end_date = updates.endDate;
  if (updates.aiGeneratedAt !== undefined) mappedUpdates.ai_generated_at = updates.aiGeneratedAt;
  if (updates.workId !== undefined) mappedUpdates.work_id = updates.workId;
  
  if (updates.links !== undefined) {
    mappedUpdates.github_url = JSON.stringify(updates.links);
  }
  
  if (updates.media !== undefined) {
    mappedUpdates.image_url = JSON.stringify(updates.media);
  } else if (updates.imageUrl !== undefined) {
    mappedUpdates.image_url = updates.imageUrl;
  }

  const { error } = await supabase
    .from('projects')
    .update(mappedUpdates)
    .eq('id', id);
  if (error) throw error;
};

// --- PROFILE ---
export const getProfile = async (): Promise<UserProfile | null> => {
  const userId = await getUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching profile:', error.message);
    return null;
  }
  
  if (!data) return null;

  return {
    name: data.name,
    title: data.title,
    email: data.email,
    phone: data.phone,
    location: data.location,
    summary: data.summary,
    yearsExperience: data.years_experience,
    github: data.github,
    linkedin: data.linkedin,
    website: data.website
  };
};

export const saveProfile = async (profile: UserProfile) => {
  const userId = await getUserId();
  if (!userId) throw new Error("User not authenticated");

  const { error } = await supabase
    .from('user_profiles')
    .upsert({ 
      user_id: userId,
      name: profile.name,
      title: profile.title,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
      summary: profile.summary,
      years_experience: profile.yearsExperience,
      github: profile.github,
      linkedin: profile.linkedin,
      website: profile.website,
      updated_at: new Date().toISOString()
    });
  if (error) throw error;
};

// --- EDUCATION ---
export const getEducation = async (): Promise<Education[]> => {
  const { data, error } = await supabase.from('education').select('*').order('start_date', { ascending: false });
  if (error) return [];
  return (data || []).map(edu => ({
    id: edu.id,
    institution: edu.institution,
    degree: edu.degree,
    field: edu.field,
    startDate: edu.start_date,
    endDate: edu.end_date,
    current: edu.current,
    description: edu.description,
    achievements: edu.achievements || []
  }));
};

export const saveEducation = async (edu: Education) => {
  const userId = await getUserId();
  if (!userId) return;
  const { error } = await supabase.from('education').insert([{ 
    institution: edu.institution,
    degree: edu.degree,
    field: edu.field,
    start_date: edu.startDate,
    end_date: edu.endDate,
    current: edu.current,
    description: edu.description,
    achievements: edu.achievements || [],
    user_id: userId 
  }]);
  if (error) throw error;
};

export const deleteEducation = async (id: string) => {
  const { error } = await supabase.from('education').delete().eq('id', id);
  if (error) throw error;
};

// --- SKILLS ---
export const getSkills = async (): Promise<Skill[]> => {
  const { data, error } = await supabase.from('skills').select('*').order('category');
  if (error) return [];
  return data || [];
};

export const saveSkill = async (skill: Skill) => {
  const userId = await getUserId();
  if (!userId) return;
  const { error } = await supabase.from('skills').insert([{ 
    name: skill.name,
    category: skill.category,
    level: skill.level,
    user_id: userId 
  }]);
  if (error) throw error;
};

export const deleteSkill = async (id: string) => {
  const { error } = await supabase.from('skills').delete().eq('id', id);
  if (error) throw error;
};

// --- EXPERIENCE ---
export const getWorkExperience = async (): Promise<WorkExperience[]> => {
  const { data, error } = await supabase.from('work_experience').select('*').order('start_date', { ascending: false });
  if (error) return [];
  return (data || []).map(exp => ({
    id: exp.id,
    company: exp.company,
    role: exp.role,
    employmentType: exp.employment_type,
    location: exp.location,
    startDate: exp.start_date,
    endDate: exp.end_date,
    current: exp.current,
    description: exp.description,
    responsibilities: exp.responsibilities,
    internalProjects: exp.internal_projects,
    achievements: exp.achievements || [],
    technologies: exp.technologies || [],
    usersImpacted: exp.users_impacted,
    revenueGenerated: exp.revenue_generated,
    communitySize: exp.community_size,
    performanceImprovement: exp.performance_improvement,
    aiGeneratedAt: exp.ai_generated_at
  }));
};

export const saveWorkExperience = async (exp: WorkExperience) => {
  const userId = await getUserId();
  if (!userId) return;
  const { error } = await supabase.from('work_experience').insert([{ 
    company: exp.company,
    role: exp.role,
    employment_type: exp.employment_type,
    location: exp.location,
    start_date: exp.startDate,
    end_date: exp.endDate,
    current: exp.current,
    description: exp.description,
    responsibilities: exp.responsibilities,
    internal_projects: exp.internalProjects,
    achievements: exp.achievements || [],
    technologies: exp.technologies || [],
    users_impacted: exp.users_impacted,
    revenue_generated: exp.revenueGenerated,
    community_size: exp.communitySize,
    performance_improvement: exp.performance_improvement,
    user_id: userId 
  }]);
  if (error) throw error;
};

export const updateWorkExperience = async (id: string, updates: Partial<WorkExperience>) => {
  const mappedUpdates: any = {};
  if (updates.achievements !== undefined) mappedUpdates.achievements = updates.achievements;
  if (updates.aiGeneratedAt !== undefined) mappedUpdates.ai_generated_at = updates.aiGeneratedAt;
  if (updates.responsibilities !== undefined) mappedUpdates.responsibilities = updates.responsibilities;
  if (updates.internalProjects !== undefined) mappedUpdates.internal_projects = updates.internalProjects;
  if (updates.technologies !== undefined) mappedUpdates.technologies = updates.technologies;
  if (updates.description !== undefined) mappedUpdates.description = updates.description;
  if (updates.usersImpacted !== undefined) mappedUpdates.users_impacted = updates.usersImpacted;
  if (updates.revenueGenerated !== undefined) mappedUpdates.revenue_generated = updates.revenueGenerated;
  if (updates.communitySize !== undefined) mappedUpdates.community_size = updates.communitySize;
  if (updates.performanceImprovement !== undefined) mappedUpdates.performance_improvement = updates.performanceImprovement;
  
  const { error } = await supabase
    .from('work_experience')
    .update(mappedUpdates)
    .eq('id', id);
  if (error) throw error;
};

export const deleteWorkExperience = async (id: string) => {
  const { error } = await supabase.from('work_experience').delete().eq('id', id);
  if (error) throw error;
};

// --- STRUCTURED ACHIEVEMENTS ---
export const getWorkAchievements = async (workId?: string): Promise<WorkAchievement[]> => {
  let query = supabase.from('work_achievements').select('*').order('created_at', { ascending: true });
  if (workId) query = query.eq('work_id', workId);
  
  const { data, error } = await query;
  if (error) return [];
  return (data || []).map(a => ({
    id: a.id,
    workId: a.work_id,
    title: a.title,
    description: a.description,
    impactMetric: a.impact_metric
  }));
};

export const saveWorkAchievement = async (achievement: Partial<WorkAchievement>) => {
  const userId = await getUserId();
  if (!userId || !achievement.workId) return;
  
  const { error } = await supabase.from('work_achievements').insert([{
    work_id: achievement.workId,
    user_id: userId,
    title: achievement.title,
    description: achievement.description,
    impact_metric: achievement.impactMetric
  }]);
  if (error) throw error;
};

export const deleteWorkAchievement = async (id: string) => {
  const { error } = await supabase.from('work_achievements').delete().eq('id', id);
  if (error) throw error;
};

// --- AI JOBS ---
export const createAIJob = async (type: string, payload: any): Promise<string> => {
  const userId = await getUserId();
  if (!userId) throw new Error("Not authenticated");

  // Rate Limit Protection: Max 5 AI requests per minute per user
  const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
  const { count, error: countError } = await supabase
    .from('ai_requests')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gt('created_at', oneMinuteAgo);

  if (count !== null && count >= 5) {
    throw new Error("AI Rate Limit Exceeded: You can only make 5 requests per minute. Please slow down and wait.");
  }

  const { data, error } = await supabase
    .from('ai_jobs')
    .insert([{
      user_id: userId,
      type,
      payload,
      status: 'pending'
    }])
    .select('id')
    .single();

  if (error) throw error;
  return data.id;
};

export const getAIJob = async (id: string): Promise<AIJob | null> => {
  const { data, error } = await supabase
    .from('ai_jobs')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) return null;
  if (!data) return null;

  return {
    id: data.id,
    userId: data.user_id,
    type: data.type,
    status: data.status,
    payload: data.payload,
    result: data.result,
    error: data.error,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  };
};

export const updateAIJob = async (id: string, updates: Partial<AIJob>) => {
  const { error } = await supabase
    .from('ai_jobs')
    .update({
      status: updates.status,
      result: updates.result,
      error: updates.error,
      updated_at: new Date().toISOString()
    })
    .eq('id', id);
  if (error) throw error;
};

// --- CAREER KNOWLEDGE GRAPH FETCHERS ---
export const getSkillRelations = async (): Promise<SkillRelation[]> => {
  const { data, error } = await supabase.from('skill_relations').select('*');
  if (error) return [];
  return (data || []).map(r => ({
    id: r.id,
    skillA: r.skill_a,
    skill_b: r.skill_b,
    relationType: r.relation_type
  }));
};

// --- ADDITIONAL DATA ---
export const getCertifications = async (): Promise<Certification[]> => {
  const { data, error } = await supabase.from('certifications').select('*');
  return (data || []).map(c => ({ 
    id: c.id, 
    name: c.name, 
    issuer: c.issuer, 
    issueDate: c.issue_date, 
    expiryDate: c.expiry_date,
    url: c.url
  }));
};

export const saveCertification = async (cert: Certification) => {
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('certifications').insert([{ 
    name: cert.name, 
    issuer: cert.issuer, 
    issue_date: cert.issueDate, 
    user_id: userId 
  }]);
};

export const deleteCertification = async (id: string) => {
  await supabase.from('certifications').delete().eq('id', id);
};

export const getLanguages = async (): Promise<Language[]> => {
  const { data, error } = await supabase.from('languages').select('*');
  return (data || []).map(l => ({
    id: l.id,
    name: l.name,
    proficiency: l.proficiency
  }));
};

export const saveLanguage = async (lang: Language) => {
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('languages').insert([{ name: lang.name, proficiency: lang.proficiency, user_id: userId }]);
};

export const deleteLanguage = async (id: string) => {
  await supabase.from('languages').delete().eq('id', id);
};

export const getAwards = async (): Promise<Award[]> => {
  const { data, error } = await supabase.from('awards').select('*');
  return (data || []).map(a => ({
    id: a.id,
    title: a.title,
    issuer: a.issuer,
    date: a.date,
    description: a.description
  }));
};

export const saveAward = async (award: Award) => {
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('awards').insert([{ title: award.title, issuer: award.issuer, date: award.date, user_id: userId }]);
};

export const deleteAward = async (id: string) => {
  await supabase.from('awards').delete().eq('id', id);
};

export const getVolunteerWork = async (): Promise<VolunteerWork[]> => {
  const { data, error } = await supabase.from('volunteer_work').select('*');
  return (data || []).map(v => ({ 
    id: v.id, 
    organization: v.organization, 
    role: v.role, 
    startDate: v.start_date, 
    endDate: v.end_date,
    description: v.description
  }));
};

export const saveVolunteerWork = async (vol: VolunteerWork) => {
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('volunteer_work').insert([{ 
    organization: vol.organization, 
    role: vol.role, 
    start_date: vol.startDate, 
    user_id: userId 
  }]);
};

export const deleteVolunteerWork = async (id: string) => {
  await supabase.from('volunteer_work').delete().eq('id', id);
};

export const getPublications = async (): Promise<Publication[]> => {
  const { data, error } = await supabase.from('publications').select('*');
  return (data || []).map(p => ({
    id: p.id,
    title: p.title,
    publisher: p.publisher,
    date: p.date,
    url: p.url
  }));
};

export const savePublication = async (pub: Publication) => {
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('publications').insert([{ title: pub.title, publisher: pub.publisher, date: pub.date, user_id: userId }]);
};

export const deletePublication = async (id: string) => {
  await supabase.from('publications').delete().eq('id', id);
};
