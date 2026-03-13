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
}
