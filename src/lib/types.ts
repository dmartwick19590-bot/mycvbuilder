export interface WorkLog {
  id: string;
  content: string;
  createdAt: string;
  projectId?: string;
  technologies?: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  client?: string;
  problemSolved?: string;
  solution?: string;
  techStack: string;
  role: string;
  achievements: string[];
  createdAt: string;
  status: 'draft' | 'published';
  githubUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
}

export interface UserProfile {
  name: string;
  title: string;
  email: string;
  phone?: string;
  location?: string;
  summary: string;
  yearsExperience?: string;
  github?: string;
  linkedin?: string;
  website?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
  achievements?: string[];
}

export type SkillCategory = 'Frontend' | 'Backend' | 'Mobile' | 'Database' | 'DevOps' | 'Tools' | 'Soft Skills' | 'Other';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  level: 'Beginner' | 'Intermediate' | 'Expert';
}

export interface WorkExperience {
  id: string;
  company: string;
  role: string;
  employmentType?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements: string[];
  technologies: string[];
}
