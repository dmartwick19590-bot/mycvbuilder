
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

// Helper to get current user ID
const getUserId = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id;
};

// --- WORK LOGS ---
export const getLogs = async (): Promise<WorkLog[]> => {
  const { data, error } = await supabase
    .from('work_logs')
    .select('*')
    .order('createdAt', { ascending: false });
  if (error) {
    console.error('Error fetching logs:', error.message);
    return [];
  }
  return data || [];
};

export const saveLog = async (logData: Partial<WorkLog>) => {
  const userId = await getUserId();
  if (!userId) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from('work_logs')
    .insert([{
      ...logData,
      user_id: userId,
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
    console.error('Error fetching projects:', error.message);
    return [];
  }
  return data || [];
};

export const saveProject = async (project: Partial<Project>) => {
  const userId = await getUserId();
  if (!userId) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from('projects')
    .insert([{
      ...project,
      user_id: userId,
      createdAt: new Date().toISOString(),
      status: 'draft',
      achievements: project.achievements || []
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
  const userId = await getUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching profile:', error.message);
  }
  return data;
};

export const saveProfile = async (profile: UserProfile) => {
  const userId = await getUserId();
  if (!userId) throw new Error("User not authenticated");

  const { error } = await supabase
    .from('user_profiles')
    .upsert({ ...profile, user_id: userId });
  if (error) throw error;
};

// --- EDUCATION ---
export const getEducation = async (): Promise<Education[]> => {
  const { data, error } = await supabase.from('education').select('*');
  if (error) console.error('Error fetching education:', error.message);
  return data || [];
};

export const saveEducation = async (edu: Education) => {
  const userId = await getUserId();
  if (!userId) return;
  const { error } = await supabase.from('education').insert([{ ...edu, user_id: userId }]);
  if (error) throw error;
};

export const deleteEducation = async (id: string) => {
  const { error } = await supabase.from('education').delete().eq('id', id);
  if (error) throw error;
};

// --- SKILLS ---
export const getSkills = async (): Promise<Skill[]> => {
  const { data, error } = await supabase.from('skills').select('*');
  if (error) console.error('Error fetching skills:', error.message);
  return data || [];
};

export const saveSkill = async (skill: Skill) => {
  const userId = await getUserId();
  if (!userId) return;
  const { error } = await supabase.from('skills').insert([{ ...skill, user_id: userId }]);
  if (error) throw error;
};

export const deleteSkill = async (id: string) => {
  const { error } = await supabase.from('skills').delete().eq('id', id);
  if (error) throw error;
};

// --- EXPERIENCE ---
export const getWorkExperience = async (): Promise<WorkExperience[]> => {
  const { data, error } = await supabase.from('work_experience').select('*');
  if (error) console.error('Error fetching experience:', error.message);
  return data || [];
};

export const saveWorkExperience = async (exp: WorkExperience) => {
  const userId = await getUserId();
  if (!userId) return;
  const { error } = await supabase.from('work_experience').upsert({ ...exp, user_id: userId });
  if (error) throw error;
};

export const updateWorkExperience = async (id: string, updates: Partial<WorkExperience>) => {
  const { error } = await supabase
    .from('work_experience')
    .update(updates)
    .eq('id', id);
  if (error) throw error;
};

export const deleteWorkExperience = async (id: string) => {
  const { error } = await supabase.from('work_experience').delete().eq('id', id);
  if (error) throw error;
};

// --- CERTIFICATIONS ---
export const getCertifications = async (): Promise<Certification[]> => {
  const { data, error } = await supabase.from('certifications').select('*');
  return data || [];
};

export const saveCertification = async (cert: Certification) => {
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('certifications').insert([{ ...cert, user_id: userId }]);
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
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('languages').insert([{ ...lang, user_id: userId }]);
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
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('awards').insert([{ ...award, user_id: userId }]);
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
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('volunteer_work').insert([{ ...vol, user_id: userId }]);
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
  const userId = await getUserId();
  if (!userId) return;
  await supabase.from('publications').insert([{ ...pub, user_id: userId }]);
};

export const deletePublication = async (id: string) => {
  await supabase.from('publications').delete().eq('id', id);
};
