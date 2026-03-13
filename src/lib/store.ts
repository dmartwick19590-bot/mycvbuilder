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

const LOGS_KEY = 'flowcv_logs';
const PROJECTS_KEY = 'flowcv_projects';
const PROFILE_KEY = 'flowcv_profile';
const EDUCATION_KEY = 'flowcv_education';
const SKILLS_KEY = 'flowcv_skills';
const EXPERIENCE_KEY = 'flowcv_experience';
const CERTS_KEY = 'flowcv_certs';
const LANGUAGES_KEY = 'flowcv_languages';
const AWARDS_KEY = 'flowcv_awards';
const VOLUNTEER_KEY = 'flowcv_volunteer';
const PUBLICATIONS_KEY = 'flowcv_publications';

// Helper for local storage access
const getStored = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultValue;
};

const setStored = (key: string, value: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

// Logs
export const getLogs = (): WorkLog[] => getStored(LOGS_KEY, []);
export const saveLog = (logData: Partial<WorkLog>) => {
  const logs = getLogs();
  const newLog: WorkLog = {
    id: crypto.randomUUID(),
    content: logData.content || '',
    createdAt: new Date().toISOString(),
    ...logData,
  } as WorkLog;
  setStored(LOGS_KEY, [newLog, ...logs]);
  return newLog;
};

// Projects
export const getProjects = (): Project[] => getStored(PROJECTS_KEY, []);
export const saveProject = (project: Partial<Project>) => {
  const projects = getProjects();
  const newProject: Project = {
    id: crypto.randomUUID(),
    name: project.name || 'New Project',
    techStack: project.techStack || '',
    role: project.role || '',
    achievements: project.achievements || [],
    createdAt: new Date().toISOString(),
    status: 'draft',
    ...project,
  } as Project;
  setStored(PROJECTS_KEY, [newProject, ...projects]);
  return newProject;
};
export const updateProject = (id: string, updates: Partial<Project>) => {
  const projects = getProjects();
  const updated = projects.map(p => p.id === id ? { ...p, ...updates } : p);
  setStored(PROJECTS_KEY, updated);
};

// Profile
export const getProfile = (): UserProfile => {
  const defaults: UserProfile = {
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    summary: '',
    yearsExperience: '',
    github: '',
    linkedin: '',
    website: ''
  };
  const stored = getStored(PROFILE_KEY, defaults);
  return { ...defaults, ...stored };
};
export const saveProfile = (profile: UserProfile) => setStored(PROFILE_KEY, profile);

// Education
export const getEducation = (): Education[] => getStored(EDUCATION_KEY, []);
export const saveEducation = (edu: Education) => {
  const all = getEducation();
  setStored(EDUCATION_KEY, [edu, ...all]);
};
export const deleteEducation = (id: string) => {
  setStored(EDUCATION_KEY, getEducation().filter(e => e.id !== id));
};

// Skills
export const getSkills = (): Skill[] => getStored(SKILLS_KEY, []);
export const saveSkill = (skill: Skill) => {
  const all = getSkills();
  setStored(SKILLS_KEY, [skill, ...all]);
};
export const deleteSkill = (id: string) => {
  setStored(SKILLS_KEY, getSkills().filter(s => s.id !== id));
};

// Work Experience
export const getWorkExperience = (): WorkExperience[] => getStored(EXPERIENCE_KEY, []);
export const saveWorkExperience = (exp: WorkExperience) => {
  const all = getWorkExperience();
  const exists = all.find(e => e.id === exp.id);
  if (exists) {
    const updated = all.map(e => e.id === exp.id ? exp : e);
    setStored(EXPERIENCE_KEY, updated);
  } else {
    setStored(EXPERIENCE_KEY, [exp, ...all]);
  }
};
export const updateWorkExperience = (id: string, updates: Partial<WorkExperience>) => {
  const all = getWorkExperience();
  const updated = all.map(e => e.id === id ? { ...e, ...updates } : e);
  setStored(EXPERIENCE_KEY, updated);
};
export const deleteWorkExperience = (id: string) => {
  setStored(EXPERIENCE_KEY, getWorkExperience().filter(e => e.id !== id));
};

// Certifications
export const getCertifications = (): Certification[] => getStored(CERTS_KEY, []);
export const saveCertification = (cert: Certification) => setStored(CERTS_KEY, [cert, ...getCertifications()]);
export const deleteCertification = (id: string) => setStored(CERTS_KEY, getCertifications().filter(c => c.id !== id));

// Languages
export const getLanguages = (): Language[] => getStored(LANGUAGES_KEY, []);
export const saveLanguage = (lang: Language) => setStored(LANGUAGES_KEY, [lang, ...getLanguages()]);
export const deleteLanguage = (id: string) => setStored(LANGUAGES_KEY, getLanguages().filter(l => l.id !== id));

// Awards
export const getAwards = (): Award[] => getStored(AWARDS_KEY, []);
export const saveAward = (award: Award) => setStored(AWARDS_KEY, [award, ...getAwards()]);
export const deleteAward = (id: string) => setStored(AWARDS_KEY, getAwards().filter(a => a.id !== id));

// Volunteer
export const getVolunteerWork = (): VolunteerWork[] => getStored(VOLUNTEER_KEY, []);
export const saveVolunteerWork = (work: VolunteerWork) => setStored(VOLUNTEER_KEY, [work, ...getVolunteerWork()]);
export const deleteVolunteerWork = (id: string) => setStored(VOLUNTEER_KEY, getVolunteerWork().filter(v => v.id !== id));

// Publications
export const getPublications = (): Publication[] => getStored(PUBLICATIONS_KEY, []);
export const savePublication = (pub: Publication) => setStored(PUBLICATIONS_KEY, [pub, ...getPublications()]);
export const deletePublication = (id: string) => setStored(PUBLICATIONS_KEY, getPublications().filter(p => p.id !== id));
