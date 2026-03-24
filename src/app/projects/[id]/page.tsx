
"use client"

import { useState, useEffect, useRef, use } from "react"
import { useRouter } from "next/navigation"
import { getProjects, getLogs, createAIJob, getAIJob } from "@/lib/store"
import { Project, WorkLog, ProjectMedia } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  RotateCcw,
  UserCircle,
  Wrench,
  Building2,
  Calendar,
  Layers,
  TrendingUp,
  Target,
  Link as LinkIcon,
  Globe,
  PlayCircle,
  FileText,
  Monitor,
  Image as ImageIcon,
  ShieldCheck
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { toast } = useToast()
  
  const [project, setProject] = useState<Project | null>(null)
  const [projectLogs, setProjectLogs] = useState<WorkLog[]>([])
  const [loading, setLoading] = useState(true)
  
  const [isSynthesizing, setIsSynthesizing] = useState(false)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)

  const fetchData = async () => {
    const allProjects = await getProjects()
    const foundProject = allProjects.find(p => p.id === id)
    
    if (!foundProject) {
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
  }, [id])

  const pollJobStatus = async (jobId: string) => {
    try {
      const job = await getAIJob(jobId)
      if (!job) return

      setJobStatus(job.status)

      if (job.status === 'completed' && job.result) {
        setIsSynthesizing(false)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        fetchData()
        toast({ title: "Project Synthesized", description: "Case study and achievements updated." })
      } else if (job.status === 'failed') {
        setIsSynthesizing(false)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Synthesis failed", variant: "destructive", description: job.error || "AI is busy." })
      }
    } catch (error: any) {
      console.error("Polling error:", error?.message || error)
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current)
        pollingInterval.current = null
      }
      setIsSynthesizing(false)
      setJobStatus(null)
    }
  }

  const handleSynthesize = async (force = false) => {
    if (!project || projectLogs.length < 2) {
      toast({ title: "More context needed", description: "Add at least 2 work logs.", variant: "destructive" })
      return
    }

    setIsSynthesizing(true)
    setJobStatus('pending')
    try {
      const jobId = await createAIJob('case_study_generation', { projectId: id, forceRegenerate: force })
      
      const res = await fetch(`${window.location.origin}/api/worker`, { 
        method: "POST", 
        headers: { 
          "Content-Type": "application/json" 
        },
        credentials: "include",
        body: JSON.stringify({ jobId }) 
      })
      const text = await res.text()
      console.log("SERVER RESPONSE:", text)

      if (pollingInterval.current) clearInterval(pollingInterval.current)
      pollingInterval.current = setInterval(() => pollJobStatus(jobId), 2000)
    } catch (error: any) {
      setIsSynthesizing(false)
      setJobStatus(null)
      toast({ title: "Failed to start", variant: "destructive", description: error.message })
    }
  }

  if (loading || !project) return (
    <div className="h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  )

  const hasSynthesis = project.problemSolved || project.achievements.length > 0
  const roles = project.role.split(',').map(r => r.trim())

  const getLinkIcon = (label: string) => {
    const l = label.toLowerCase()
    if (l.includes('github') || l.includes('source')) return <Github className="h-4 w-4" />
    if (l.includes('video') || l.includes('demo')) return <PlayCircle className="h-4 w-4" />
    if (l.includes('case study') || l.includes('article')) return <FileText className="h-4 w-4" />
    if (l.includes('live') || l.includes('site')) return <Globe className="h-4 w-4" />
    return <ExternalLink className="h-4 w-4" />
  }

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'video': return <PlayCircle className="h-5 w-5" />;
      case 'document': return <FileText className="h-5 w-5" />;
      default: return <ImageIcon className="h-5 w-5" />;
    }
  }

  return (
    <div className="container mx-auto max-w-5xl p-6 space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
          <Link href="/projects"><ChevronLeft className="mr-2 h-4 w-4" /> Back to Projects</Link>
        </Button>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="border-slate-200">
            <Link href={`/portfolio/projects/${project.id}`}><Eye className="mr-2 h-4 w-4" /> Preview Portfolio</Link>
          </Button>
        </div>
      </div>

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/5">
        <div className="space-y-4 flex-1">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg"><Briefcase className="h-6 w-6 text-primary" /></div>
            <div>
              <h1 className="font-headline text-4xl font-bold tracking-tight">{project.name}</h1>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400 mt-1 flex items-center gap-2">
                <Building2 className="h-3 w-3" /> {project.context}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex flex-wrap gap-1.5">
              {roles.map(role => (
                <Badge key={role} variant="outline" className="border-primary/20 text-primary bg-primary/5 px-3 py-1 font-bold uppercase text-[10px]">
                  <UserCircle className="mr-1.5 h-3 w-3" /> {role}
                </Badge>
              ))}
            </div>
            <div className="h-4 w-px bg-slate-200 hidden sm:block mx-2" />
            <div className="flex flex-wrap gap-2">
              {project.techStack.split(',').map(tech => (
                <Badge key={tech} variant="secondary" className="bg-slate-50 border-slate-200 text-slate-600 text-xs py-1 px-3">
                  <Wrench className="mr-1.5 h-3 w-3 opacity-50" /> {tech.trim()}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button 
            onClick={() => handleSynthesize(hasSynthesis)}
            disabled={isSynthesizing || projectLogs.length < 2}
            className={cn(
              "brand-gradient text-white font-bold h-10 px-6",
              hasSynthesis && "bg-white/5 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-50/10"
            )}
          >
            {isSynthesizing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : (hasSynthesis ? <RotateCcw className="h-4 w-4 mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />)}
            {isSynthesizing ? "Synthesizing..." : hasSynthesis ? "Regenerate Content" : "Full AI Synthesis"}
          </Button>
        </div>
      </header>

      {isSynthesizing && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 flex flex-col items-center gap-4 text-center animate-in fade-in slide-in-from-top-2">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
            <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-primary animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-widest text-primary">
              {jobStatus === 'pending' ? "Queuing Synthesis" : "Generating high-impact achievements..."}
            </p>
            <p className="text-[10px] text-slate-400 font-bold">Consolidating logs into case studies and CV bullets.</p>
          </div>
        </div>
      )}

      <div className="grid gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card border-slate-200 bg-white shadow-sm overflow-hidden">
            <CardHeader className="pb-4 border-b bg-slate-50/50">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Layers className="h-3.5 w-3.5" /> Artifact Architecture
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-1.5">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Strategic Context</p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Building2 className="h-4 w-4 text-primary" />
                  {project.context}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Artifact Type</p>
                <Badge variant="outline" className="font-bold border-slate-200">{project.type}</Badge>
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Engagement Timeline</p>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {project.startDate} — {project.endDate || 'Present'}
                </div>
              </div>
              {project.client && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Associated Client</p>
                  <p className="text-sm font-bold text-slate-700">{project.client}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Media Gallery Section: UPDATED FOR VISUAL PROOF */}
          {project.media && project.media.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <ImageIcon className="h-3.5 w-3.5" /> Visual Proof & Artifacts
                </h2>
                <Badge className="bg-indigo-50 text-indigo-600 border-none text-[8px] font-black uppercase">
                  <ShieldCheck className="h-3 w-3 mr-1" /> Evidence
                </Badge>
              </div>
              <div className="grid gap-4">
                {project.media.map((item, i) => (
                  <Card key={i} className="group overflow-hidden border-slate-200 bg-white hover:border-primary/30 transition-all cursor-pointer">
                    <CardContent className="p-0 flex items-center h-20">
                      <div className="w-24 h-full bg-slate-100 flex items-center justify-center shrink-0 border-r border-slate-100">
                        {item.type === 'image' ? (
                          <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                        ) : (
                          getMediaIcon(item.type)
                        )}
                      </div>
                      <div className="flex-1 px-4 space-y-0.5">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-primary transition-colors">{item.label || `Media Artifact ${i+1}`}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{item.type}</p>
                      </div>
                      <div className="px-4">
                        <ExternalLink className="h-3.5 w-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Links Section */}
          {project.links && project.links.length > 0 && (
            <Card className="border-slate-200 bg-white shadow-sm overflow-hidden">
              <CardHeader className="pb-3 border-b bg-slate-50/50">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <LinkIcon className="h-3.5 w-3.5" /> Reference Links
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                {project.links.map((link, i) => (
                  <Button key={i} asChild variant="ghost" className="w-full justify-between h-10 px-3 hover:bg-primary/5 hover:text-primary transition-all group">
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                      {getLinkIcon(link.label)}
                      <span className="text-xs font-bold">{link.label}</span>
                      <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </Button>
                ))}
              </CardContent>
            </Card>
          )}

          {project.impactResults && (
            <Card className="border-indigo-200 bg-indigo-50/20 overflow-hidden shadow-sm">
              <CardHeader className="pb-3 border-b border-indigo-100 bg-indigo-50/50">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-indigo-500 flex items-center gap-2">
                  <TrendingUp className="h-3.5 w-3.5" /> Impact / Outcome
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-sm font-medium leading-relaxed text-indigo-900 whitespace-pre-wrap">
                  {project.impactResults}
                </p>
              </CardContent>
            </Card>
          )}

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-bold flex items-center gap-2"><History className="h-5 w-5 text-muted-foreground" /> Work Logs</h2>
              <Badge variant="outline" className="text-[10px] uppercase font-bold opacity-50">{projectLogs.length} Entries</Badge>
            </div>
            <div className="space-y-4">
              {projectLogs.map((log) => (
                <Card key={log.id} className="glass-card bg-transparent border-slate-100"><CardContent className="p-4 space-y-2">
                  <p className="text-sm leading-relaxed text-slate-700">{log.content}</p>
                  <time className="text-[10px] text-muted-foreground font-mono uppercase">{new Date(log.createdAt).toLocaleDateString()}</time>
                </CardContent></Card>
              ))}
            </div>
          </section>
        </div>

        <section className="lg:col-span-3 space-y-10">
          <Card className="glass-card border-slate-200 bg-white shadow-sm">
            <CardHeader><CardTitle className="text-lg font-headline">Case Study Narrative</CardTitle><CardDescription>Strategic Problem & Solution</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary/70 flex items-center gap-2"><Target className="h-3 w-3" /> The Strategic Challenge</h4>
                <p className="text-sm leading-relaxed text-slate-700 italic">{project.problemSolved || "Use AI synthesis to define."}</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 flex items-center gap-2"><CheckCircle2 className="h-3 w-3" /> The Solution</h4>
                <p className="text-sm leading-relaxed text-slate-700 italic">{project.solution || "Use AI synthesis to define."}</p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <h2 className="font-headline text-xl font-bold flex items-center gap-2 text-slate-900"><Wand2 className="h-5 w-5 text-indigo-500" /> CV Achievements</h2>
            <Card className="glass-card border-indigo-100 bg-indigo-50/5 overflow-hidden min-h-[300px]">
              <CardContent className="p-8">
                {project.achievements.length > 0 ? (
                  <ul className="space-y-6">
                    {project.achievements.map((achievement, i) => (
                      <li key={i} className="flex gap-4 group">
                        <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                        </div>
                        <p className="text-lg font-medium leading-relaxed text-slate-800">{achievement}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                    <Wand2 className="h-8 w-8 text-indigo-200" /><p className="text-slate-400 max-w-xs font-medium">Run Synthesis to transform results and logs into professional achievements.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}
