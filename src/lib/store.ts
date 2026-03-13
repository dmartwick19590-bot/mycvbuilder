
import { createBrowserSupabaseClient } from "@supabase/auth-helpers-nextjs"
import { 
  WorkLog, 
  Project, 
  UserProfile, 
  Education, 
  Skill, 
  WorkExperience,
  Certification,
  Language,
  Award,
  VolunteerWork,
  Publication
} from './types';

const supabase = createBrowserSupabaseClient()

// --- WORK LOGS ---
export const getLogs = async (): Promise<WorkLog[]> => {
  const { data, error } = await supabase
    .from('work_logs')
    .select('*')
    .order('createdAt', { ascending: false });
  if (error) {
    console.error('Error fetching logs:', error);
    return [];
  }
  return data || [];
};

export const saveLog = async (logData: Partial<WorkLog>) => {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('work_logs')
    .insert([{
      ...logData,
      user_id: user?.id,
      createdAt: new Date().toISOString()
    }])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// --- PROJECTS ---
export const getProjects = async (): Promise<Project[]> => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('createdAt', { ascending: false });
  if (error) {
    console.error('Error fetching projects:', error);
    return [];
  }
  return data || [];
};

export const saveProject = async (project: Partial<Project>) => {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('projects')
    .insert([{
      ...project,
      user_id: user?.id,
      createdAt: new Date().toISOString(),
      status: 'draft'
    }])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const updateProject = async (id: string, updates: Partial<Project>) => {
  const { error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id);
  if (error) throw error;
};

// --- PROFILE ---
export const getProfile = async (): Promise<UserProfile | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching profile:', error);
  }
  return data;
};

export const saveProfile = async (profile: UserProfile) => {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('user_profiles')
    .upsert({ ...profile, user_id: user?.id });
  if (error) throw error;
};

// --- EDUCATION ---
export const getEducation = async (): Promise<Education[]> => {
  const { data, error } = await supabase.from('education').select('*');
  return data || [];
};
export const saveEducation = async (edu: Education) => {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('education').insert([{ ...edu, user_id: user?.id }]);
};
export const deleteEducation = async (id: string) => {
  await supabase.from('education').delete().eq('id', id);
};

// --- SKILLS ---
export const getSkills = async (): Promise<Skill[]> => {
  const { data, error } = await supabase.from('skills').select('*');
  return data || [];
};
export const saveSkill = async (skill: Skill) => {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('skills').insert([{ ...skill, user_id: user?.id }]);
};
export const deleteSkill = async (id: string) => {
  await supabase.from('skills').delete().eq('id', id);
};

// --- EXPERIENCE ---
export const getWorkExperience = async (): Promise<WorkExperience[]> => {
  const { data, error } = await supabase.from('work_experience').select('*');
  return data || [];
};
export const saveWorkExperience = async (exp: WorkExperience) => {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('work_experience').upsert({ ...exp, user_id: user?.id });
};
export const updateWorkExperience = async (id: string, updates: Partial<WorkExperience>) => {
  const { error } = await supabase
    .from('work_experience')
    .update(updates)
    .eq('id', id);
  if (error) throw error;
};
export const deleteWorkExperience = async (id: string) => {
  await supabase.from('work_experience').delete().eq('id', id);
};

// --- CERTIFICATIONS ---
export const getCertifications = async (): Promise<Certification[]> => {
  const { data, error } = await supabase.from('certifications').select('*');
  return data || [];
};
export const saveCertification = async (cert: Certification) => {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('certifications').insert([{ ...cert, user_id: user?.id }]);
};
export const deleteCertification = async (id: string) => {
  await supabase.from('certifications').delete().eq('id', id);
};

// --- LANGUAGES ---
export const getLanguages = async (): Promise<Language[]> => {
  const { data, error } = await supabase.from('languages').select('*');
  return data || [];
};
export const saveLanguage = async (lang: Language) => {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('languages').insert([{ ...lang, user_id: user?.id }]);
};
export const deleteLanguage = async (id: string) => {
  await supabase.from('languages').delete().eq('id', id);
};

// --- AWARDS ---
export const getAwards = async (): Promise<Award[]> => {
  const { data, error } = await supabase.from('awards').select('*');
  return data || [];
};
export const saveAward = async (award: Award) => {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('awards').insert([{ ...award, user_id: user?.id }]);
};
export const deleteAward = async (id: string) => {
  await supabase.from('awards').delete().eq('id', id);
};

// --- VOLUNTEER WORK ---
export const getVolunteerWork = async (): Promise<VolunteerWork[]> => {
  const { data, error } = await supabase.from('volunteer_work').select('*');
  return data || [];
};
export const saveVolunteerWork = async (vol: VolunteerWork) => {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('volunteer_work').insert([{ ...vol, user_id: user?.id }]);
};
export const deleteVolunteerWork = async (id: string) => {
  await supabase.from('volunteer_work').delete().eq('id', id);
};

// --- PUBLICATIONS ---
export const getPublications = async (): Promise<Publication[]> => {
  const { data, error } = await supabase.from('publications').select('*');
  return data || [];
};
export const savePublication = async (pub: Publication) => {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('publications').insert([{ ...pub, user_id: user?.id }]);
};
export const deletePublication = async (id: string) => {
  await supabase.from('publications').delete().eq('id', id);
};
