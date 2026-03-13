import { WorkLog, Project } from './types';

const LOGS_KEY = 'flowcv_logs';
const PROJECTS_KEY = 'flowcv_projects';

export const getLogs = (): WorkLog[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(LOGS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveLog = (logData: Partial<WorkLog>) => {
  const logs = getLogs();
  const newLog: WorkLog = {
    id: crypto.randomUUID(),
    content: logData.content || '',
    createdAt: new Date().toISOString(),
    ...logData,
  } as WorkLog;
  localStorage.setItem(LOGS_KEY, JSON.stringify([newLog, ...logs]));
  return newLog;
};

export const deleteLog = (id: string) => {
  const logs = getLogs();
  const filtered = logs.filter(l => l.id !== id);
  localStorage.setItem(LOGS_KEY, JSON.stringify(filtered));
};

export const getProjects = (): Project[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(PROJECTS_KEY);
  return stored ? JSON.parse(stored) : [];
};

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
  localStorage.setItem(PROJECTS_KEY, JSON.stringify([newProject, ...projects]));
  return newProject;
};

export const updateProject = (id: string, updates: Partial<Project>) => {
  const projects = getProjects();
  const updated = projects.map(p => p.id === id ? { ...p, ...updates } : p);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
};

export const deleteProject = (id: string) => {
  const projects = getProjects();
  const filtered = projects.filter(p => p.id !== id);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(filtered));
};
