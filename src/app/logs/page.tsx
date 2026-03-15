"use client"

import { useState, useEffect, useRef } from "react"
import { useSupabaseClient } from "@supabase/auth-helpers-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { getLogs, saveLog, getProjects, createAIJob, getAIJob } from "@/lib/store"
import { WorkLog, Project } from "@/lib/types"
import { History, Wand2, Loader2, Sparkles, Plus, X, Clock, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export default function LogsPage() {
  const supabase = useSupabaseClient()
  const [content, setContent] = useState("")
  const [projectId, setProjectId] = useState<string>("none")
  const [techInput, setTechInput] = useState("")
  const [technologies, setTechnologies] = useState<string[]>([])
  const [githubUrl, setGithubUrl] = useState("")
  const [liveUrl, setLiveUrl] = useState("")
  
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisJobId, setAnalysisJobId] = useState<string | null>(null)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)
  const { toast } = useToast()

  const fetchData = async () => {
    setLoading(true)
    const [fetchedLogs, fetchedProjects] = await Promise.all([
      getLogs(),
      getProjects()
    ])
    setLogs(fetchedLogs)
    setProjects(fetchedProjects)
    setLoading(false)
  }

  useEffect(() => {
    fetchData()

    const channel = supabase
      .channel('realtime_logs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'work_logs' }, () => {
        fetchData()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
      if (pollingInterval.current) clearInterval(pollingInterval.current)
    }
  }, [supabase])

  const pollAnalysisStatus = async (id: string) => {
    try {
      const job = await getAIJob(id)
      if (!job) return

      setJobStatus(job.status)

      if (job.status === 'completed' && job.result) {
        setAnalyzing(false)
        setAnalysisJobId(null)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Analysis complete", description: "AI has grouped your logs." })
      } else if (job.status === 'failed') {
        setAnalyzing(false)
        setAnalysisJobId(null)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Analysis failed", variant: "destructive", description: job.error || "Could not analyze logs." })
      }
    } catch (error: any) {
      console.error("Polling error:", error?.message || error)
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current)
        pollingInterval.current = null
      }
      setAnalyzing(false)
      setJobStatus(null)
    }
  }

  const handleAddTech = () => {
    if (techInput.trim() && !technologies.includes(techInput.trim())) {
      setTechnologies([...technologies, techInput.trim()])
      setTechInput("")
    }
  }

  const handleRemoveTech = (tech: string) => {
    setTechnologies(technologies.filter(t => t !== tech))
  }

  const handleSave = async () => {
    if (!content.trim()) {
      toast({ title: "Content required", variant: "destructive" })
      return
    }

    try {
      await saveLog({
        content,
        projectId: projectId === "none" ? undefined : projectId,
        technologies,
        githubUrl: githubUrl || undefined,
        liveUrl: liveUrl || undefined,
      })
      
      setContent("")
      setProjectId("none")
      setTechnologies([])
      setGithubUrl("")
      setLiveUrl("")
      
      toast({ title: "Log captured" })
    } catch (error) {
      toast({ title: "Failed to save log", variant: "destructive" })
    }
  }

  const handleAnalyze = async () => {
    if (logs.length < 3) {
      toast({ title: "More data needed", description: "Add at least 3 logs for AI grouping.", variant: "destructive" })
      return
    }

    setAnalyzing(true)
    setJobStatus('pending')
    try {
      const jobId = await createAIJob('project_formation', { count: logs.length })
      setAnalysisJobId(jobId)

      // TRIGGER BACKGROUND WORKER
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
      pollingInterval.current = setInterval(() => pollAnalysisStatus(jobId), 2000)

      toast({ title: "Analysis Started" })
    } catch (error: any) {
      setAnalyzing(false)
      setJobStatus(null)
      toast({ 
        title: "Analysis Failed", 
        variant: "destructive", 
        description: error instanceof Error ? error.message : "Internal error" 
      })
    }
  }

  return (
    <div className="container mx-auto max-w-4xl p-4 md:p-6 space-y-8 md:space-y-12 pb-20">
      <header className="space-y-1">
        <h1 className="font-headline text-3xl md:text-4xl font-black tracking-tight text-slate-900 uppercase">Work Log</h1>
        <p className="text-muted-foreground text-sm font-medium">Record daily wins and architectural decisions.</p>
      </header>

      <Card className="glass-card bg-primary/5 overflow-hidden border-primary/10">
        <CardContent className="pt-8 space-y-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="content" className="text-sm font-black uppercase tracking-widest text-slate-400">What did you work on today?</Label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 text-slate-300 cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Be specific. "Fixed bug" is weak. "Optimized API response time by 40% using Redis" is world-class.</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <Textarea 
              id="content"
              placeholder="e.g., Improved the AI job queue stability by reducing payload sizes..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[140px] bg-white border-slate-200 text-lg leading-relaxed focus:ring-primary/20"
            />
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Strategic Project (optional)</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-3 w-3 text-slate-300 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Link this log to an existing Artifact to build its narrative automatically.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger className="bg-white h-12 border-slate-200">
                  <SelectValue placeholder="Select Project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">General / No Project</SelectItem>
                  {projects.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Technologies</Label>
              <div className="flex gap-2">
                <Input 
                  placeholder="e.g., Supabase" 
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTech()}
                  className="bg-white h-12 border-slate-200"
                />
                <Button variant="outline" onClick={handleAddTech} className="h-12 w-12 p-0 border-slate-200">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {technologies.map(tech => (
                  <Badge key={tech} className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors py-1 px-3">
                    {tech}
                    <button onClick={() => handleRemoveTech(tech)} className="ml-2 hover:text-red-500">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-primary/10">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  onClick={handleAnalyze} 
                  disabled={analyzing || logs.length === 0} 
                  className="text-primary font-black uppercase tracking-widest text-[10px] hover:bg-primary/5 w-full sm:w-auto"
                >
                  {analyzing ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-2 h-3.5 w-3.5" />}
                  {analyzing ? "AI Analyzing..." : "Analyze Patterns"}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>The AI will scan your history to suggest cohesive projects and groupings.</p>
              </TooltipContent>
            </Tooltip>
            <Button onClick={handleSave} size="lg" className="brand-gradient hover:opacity-90 min-w-[180px] font-black uppercase tracking-widest text-xs text-white shadow-xl shadow-indigo-500/20 w-full sm:w-auto">
              Save Log
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analyzing State Overlay */}
      {analyzing && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 flex flex-col items-center gap-4 text-center animate-in fade-in slide-in-from-top-2">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
            {jobStatus === 'pending' && <Clock className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-primary animate-pulse" />}
            {jobStatus === 'processing' && <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-primary animate-pulse" />}
          </div>
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-widest text-primary">
              {jobStatus === 'pending' ? "Queuing Infrastructure" : "Synthesizing career patterns..."}
            </p>
            <p className="text-[10px] text-slate-400 font-bold">This background process organizes logs into cohesive strategic projects.</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h2 className="font-headline text-xl font-black uppercase tracking-tight flex items-center gap-2 text-slate-900">
          <History className="h-5 w-5 text-slate-400" />
          Professional Journal
        </h2>
        
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-primary/40" /></div>
          ) : logs.length > 0 ? (
            logs.map((log) => (
              <Card key={log.id} className="glass-card hover:border-primary/30 transition-all group overflow-hidden border-slate-200">
                <CardContent className="p-5 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60 bg-primary/5 px-2.5 py-1 rounded-full border border-primary/10">
                      {new Date(log.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                    {log.projectId && (
                      <Badge variant="outline" className="text-[9px] font-bold uppercase border-slate-100 bg-slate-50 text-slate-400">
                        Linked to Project
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm md:text-md leading-relaxed text-slate-700 font-medium">{log.content}</p>
                  {log.technologies && log.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {log.technologies.map(t => (
                        <span key={t} className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{t}</span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <History className="h-10 w-10 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400 font-medium italic">No logs captured yet. Start building your legacy today.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
