export interface WorkLog {
  id: string;
  content: string;
  createdAt: string;
  projectId?: string;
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
  githubUrl?: string;
  liveUrl?: string;
  createdAt: string;
  status: 'draft' | 'published';
}
