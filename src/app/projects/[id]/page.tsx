"use client"

import { useState, useEffect, useRef, use } from "react"
import { useRouter } from "next/navigation"
import { getProjects, getLogs, createAIJob, getAIJob } from "@/lib/store"
import { Project, WorkLog } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  ChevronLeft, 
  Wand2, 
  Loader2, 
  History, 
  Briefcase, 
  Cpu, 
  ExternalLink, 
  Github,
  CheckCircle2,
  Sparkles,
  Eye,
  Clock,
  RotateCcw
} from "lucide-react"
import Link from "next/link"
import { processAchievementRefinementJob } from "@/ai/flows/ai-achievement-builder"
import { processCaseStudyJob } from "@/ai/flows/ai-case-study-generator"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { toast } = useToast()
  
  const [project, setProject] = useState<Project | null>(null)
  const [projectLogs, setProjectLogs] = useState<WorkLog[]>([])
  const [loading, setLoading] = useState(true)
  
  const [isRefining, setIsRefining] = useState(false)
  const [isGeneratingCaseStudy, setIsGeneratingCaseStudy] = useState(false)
  const [activeJobId, setActiveJobId] = useState<string | null>(null)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)

  const fetchData = async () => {
    const allProjects = await getProjects()
    const foundProject = allProjects.find(p => p.id === id)
    
    if (!foundProject) {
      toast({
        title: "Project not found",
        description: "Redirecting to projects list.",
        variant: "destructive"
      })
      router.push("/projects")
      return
    }

    setProject(foundProject)
    const allLogs = await getLogs()
    setProjectLogs(allLogs.filter(l => l.projectId === id))
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
    return () => {
      if (pollingInterval.current) clearInterval(pollingInterval.current)
    }
  }, [id, router, toast])

  const pollJobStatus = async (jobId: string, type: 'refinement' | 'casestudy') => {
    try {
      const job = await getAIJob(jobId)
      if (!job) return

      setJobStatus(job.status)

      if (job.status === 'completed' && job.result) {
        setIsRefining(false)
        setIsGeneratingCaseStudy(false)
        setActiveJobId(null)
        setJobStatus(null)
        
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        
        fetchData()
        toast({ title: type === 'refinement' ? "Bullets Refined" : "Case Study Generated" })
      } else if (job.status === 'failed') {
        setIsRefining(false)
        setIsGeneratingCaseStudy(false)
        setActiveJobId(null)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Operation failed", variant: "destructive", description: job.error })
      }
    } catch (error) {
      console.error("Polling error:", error)
    }
  }

  const handleRefineWithAI = async (force = false) => {
    if (!project) return
    setIsRefining(true)
    setJobStatus('pending')
    try {
      const jobId = await createAIJob('achievement_refinement', { projectId: id, forceRegenerate: force })
      setActiveJobId(jobId)
      processAchievementRefinementJob(jobId).catch(err => console.error(err))
      
      if (pollingInterval.current) clearInterval(pollingInterval.current)
      pollingInterval.current = setInterval(() => pollJobStatus(jobId, 'refinement'), 2000)
    } catch (error: any) {
      setIsRefining(false)
      setJobStatus(null)
      toast({ title: "Failed to start", variant: "destructive", description: error.message })
    }
  }

  const handleGenerateCaseStudy = async (force = false) => {
    if (!project) return
    if (projectLogs.length < 2) {
      toast({ title: "More context needed", description: "Add at least 2 work logs.", variant: "destructive" })
      return
    }

    setIsGeneratingCaseStudy(true)
    setJobStatus('pending')
    try {
      const jobId = await createAIJob('case_study_generation', { projectId: id, forceRegenerate: force })
      setActiveJobId(jobId)
      processCaseStudyJob(jobId).catch(err => console.error(err))

      if (pollingInterval.current) clearInterval(pollingInterval.current)
      pollingInterval.current = setInterval(() => pollJobStatus(jobId, 'casestudy'), 2000)
    } catch (error: any) {
      setIsGeneratingCaseStudy(false)
      setJobStatus(null)
      toast({ title: "Failed to start", variant: "destructive", description: error.message })
    }
  }

  if (loading || !project) return (
    <div className="h-screen flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )

  const isAnyAIPunning = isRefining || isGeneratingCaseStudy
  const hasCaseStudy = project.problemSolved || project.solution
  const hasAchievements = project.achievements.length > 0

  return (
    <div className="container mx-auto max-w-5xl p-6 space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
          <Link href="/projects">
            <ChevronLeft className="mr-2 h-4 w-4" /> Back to Projects
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm" className="border-white/10">
          <Link href={`/portfolio/projects/${project.id}`}>
            <Eye className="mr-2 h-4 w-4" /> Preview Case Study
          </Link>
        </Button>
      </div>

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/5">
        <div className="space-y-4 flex-1">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Briefcase className="h-6 w-6 text-primary" />
            </div>
            <h1 className="font-headline text-4xl font-bold tracking-tight">{project.name}</h1>
          </div>
          
          <div className="flex flex-wrap gap-2 pt-2">
            {project.techStack.split(',').map(tech => (
              <Badge key={tech} variant="secondary" className="bg-white/5 border-white/10 text-xs py-1 px-3">
                <Cpu className="mr-1.5 h-3 w-3 opacity-50" />
                {tech.trim()}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          {project.githubUrl && (
            <Button asChild variant="outline" size="sm" className="border-white/10">
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <Github className="mr-2 h-4 w-4" /> Github
              </a>
            </Button>
          )}
          {project.liveUrl && (
            <Button asChild variant="outline" size="sm" className="border-white/10">
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" /> Live Site
              </a>
            </Button>
          )}
        </div>
      </header>

      {isAnyAIPunning && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 flex flex-col items-center gap-4 text-center animate-in fade-in slide-in-from-top-2">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
            {jobStatus === 'pending' && <Clock className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-primary animate-pulse" />}
            {jobStatus === 'processing' && <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-primary animate-pulse" />}
          </div>
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-widest text-primary">
              {jobStatus === 'pending' ? "Queuing Synthesis" : "Synthesizing Professional Impact"}
            </p>
            <p className="text-[10px] text-slate-400 font-bold">The AI is analyzing your work logs to extract high-impact achievements.</p>
          </div>
        </div>
      )}

      <div className="grid gap-12 lg:grid-cols-5">
        <section className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-xl font-bold flex items-center gap-2">
              <History className="h-5 w-5 text-muted-foreground" />
              Work Logs
            </h2>
            <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-tighter opacity-50">
              {projectLogs.length} Entries
            </Badge>
          </div>

          <div className="space-y-4">
            {projectLogs.length > 0 ? (
              projectLogs.map((log) => (
                <Card key={log.id} className="glass-card bg-transparent border-white/5 hover:border-white/10 transition-colors">
                  <CardContent className="p-4 space-y-2">
                    <p className="text-sm leading-relaxed text-foreground/80">{log.content}</p>
                    <time className="text-[10px] text-muted-foreground font-mono uppercase">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </time>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="p-8 text-center border-2 border-dashed border-white/5 rounded-xl opacity-40">
                <p className="text-sm italic">No logs associated yet.</p>
                <Button asChild variant="link" size="sm">
                  <Link href="/logs">Add your first log</Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-3 space-y-10">
          <Card className="glass-card border-white/10 bg-white/5">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0 pb-6">
              <div className="space-y-1">
                <CardTitle className="text-lg font-headline">Case Study Narrative</CardTitle>
                <CardDescription>Problem & Solution definitions</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className={cn(
                  "border-primary/20 text-primary hover:bg-primary/10",
                  hasCaseStudy && "bg-primary/5 border-primary/40"
                )}
                onClick={() => handleGenerateCaseStudy(hasCaseStudy)}
                disabled={isAnyAIPunning || projectLogs.length < 2}
              >
                {isGeneratingCaseStudy ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : (hasCaseStudy ? <RotateCcw className="h-3 w-3 mr-2" /> : <Sparkles className="h-3 w-3 mr-2" />)}
                {hasCaseStudy ? "Regenerate" : "Generate Case Study"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary/70">The Problem</h4>
                  {project.aiGeneratedAt && <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Verified AI • {new Date(project.aiGeneratedAt).toLocaleDateString()}</span>}
                </div>
                <p className="text-sm leading-relaxed text-foreground/90 italic">
                  {project.problemSolved || "Not defined. Use AI to generate based on logs."}
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-accent/70">The Solution</h4>
                <p className="text-sm leading-relaxed text-foreground/90 italic">
                  {project.solution || "Not defined. Use AI to generate based on logs."}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-bold flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-accent" />
                AI Generated CV Bullets
              </h2>
              <Button 
                size="sm" 
                className={cn(
                  "bg-accent text-accent-foreground hover:bg-accent/90",
                  hasAchievements && "bg-white/5 border border-accent/40 text-accent hover:bg-accent/10"
                )}
                onClick={() => handleRefineWithAI(hasAchievements)}
                disabled={isAnyAIPunning || projectLogs.length === 0}
              >
                {isRefining ? (
                  <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                ) : (
                  hasAchievements ? <RotateCcw className="mr-2 h-3 w-3" /> : <Wand2 className="mr-2 h-3 w-3" />
                )}
                {hasAchievements ? "Regenerate" : "Generate Bullets"}
              </Button>
            </div>

            <Card className="glass-card border-accent/20 bg-accent/5 overflow-hidden min-h-[300px] flex flex-col">
              <CardContent className="p-8 flex-1">
                {project.achievements.length > 0 ? (
                  <ul className="space-y-6">
                    {project.achievements.map((achievement, i) => (
                      <li key={i} className="flex gap-4 group">
                        <div className="mt-1">
                          <CheckCircle2 className="h-5 w-5 text-accent opacity-60 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <p className="text-lg font-medium leading-relaxed text-foreground/90">
                          {achievement}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                    <div className="h-16 w-16 bg-accent/10 rounded-full flex items-center justify-center">
                      <Wand2 className="h-8 w-8 text-accent/50" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-muted-foreground max-w-xs">
                        {projectLogs.length > 0 
                          ? "Click 'Generate Bullets' to transform your logs into a professional narrative."
                          : "Add some work logs first so the AI has context to build your CV."}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
              {project.achievements.length > 0 && (
                <div className="p-4 bg-accent/10 border-t border-accent/20 text-center">
                  <p className="text-[10px] text-accent font-bold uppercase tracking-[0.2em]">
                    READY FOR YOUR PORTFOLIO OR CV
                  </p>
                </div>
              )}
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}
