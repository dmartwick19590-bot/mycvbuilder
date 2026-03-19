export interface WorkLog {
  id: string;
  content: string;
  createdAt: string;
  projectId?: string;
  technologies?: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export type ProjectType = 
  | 'Software Development' 
  | 'Content Creation' 
  | 'Community Management' 
  | 'Marketing Campaign' 
  | 'Design Project' 
  | 'Research & Analysis' 
  | 'Product Management' 
  | 'Event Coordination' 
  | 'Data Product + Internal Tool Platform (Hybrid SaaS)'
  | 'AI Productivity Software + Marketing Intelligence Tool'
  | 'Other';

export type ProjectContext = 
  | 'Client Work' 
  | 'Employment' 
  | 'Freelance' 
  | 'Personal Project' 
  | 'Open Source' 
  | 'Volunteer Work' 
  | 'Community Contribution';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectMedia {
  type: 'image' | 'video' | 'document';
  url: string;
  label?: string;
}

export interface Project {
  id: string;
  user_id: string;
  workId?: string;
  name: string;
  description: string;
  type: ProjectType;
  context: ProjectContext;
  client?: string;
  problemSolved?: string;
  solution?: string;
  impactResults?: string;
  techStack: string;
  role: string;
  achievements: string[];
  createdAt: string;
  status: 'draft' | 'published';
  githubUrl?: string;
  liveUrl?: string;
  links?: ProjectLink[];
  media?: ProjectMedia[];
  imageUrl?: string;
  aiGeneratedAt?: string;
  startDate?: string;
  endDate?: string;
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

export interface WorkAchievement {
  id: string;
  workId: string;
  title: string;
  description: string;
  impactMetric: string;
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
  description: string; // Role Summary
  responsibilities?: string;
  internalProjects?: string;
  achievements: string[];
  technologies: string[];
  usersImpacted?: string;
  revenueGenerated?: string;
  communitySize?: string;
  performanceImprovement?: string;
  aiGeneratedAt?: string;
}

export interface AIJob {
  id: string;
  userId: string;
  type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  payload: any;
  result?: any;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  url?: string;
}

export interface Language {
  id: string;
  name: string;
  proficiency: 'Basic' | 'Conversational' | 'Fluent' | 'Native';
}

export interface Award {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description?: string;
}

export interface VolunteerWork {
  id: string;
  organization: string;
  role: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface Publication {
  id: string;
  title: string;
  publisher: string;
  date: string;
  url?: string;
}

// CAREER KNOWLEDGE GRAPH TYPES
export interface SkillRelation {
  id: string;
  skillA: string;
  skill_b: string;
  relationType: string;
}

export interface IndustryTaxonomy {
  id: string;
  name: string;
  description?: string;
}

export interface ToolTaxonomy {
  id: string;
  name: string;
  category?: string;
}
