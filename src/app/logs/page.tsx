"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { useSupabaseClient } from "@supabase/auth-helpers-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { getLogs, saveLog, getProjects, createAIJob, getAIJob } from "@/lib/store"
import { WorkLog, Project } from "@/lib/types"
import { 
  History, 
  Wand2, 
  Loader2, 
  Sparkles, 
  Plus, 
  X, 
  Clock, 
  Info, 
  TrendingUp, 
  Target, 
  Github, 
  Globe, 
  Zap,
  CheckCircle2,
  AlertCircle,
  Activity,
  Layers,
  ArrowRight
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export default function LogsPage() {
  const supabase = useSupabaseClient()
  const [content, setContent] = useState("")
  const [impact, setImpact] = useState("")
  const [projectId, setProjectId] = useState<string>("none")
  const [techInput, setTechInput] = useState("")
  const [technologies, setTechnologies] = useState<string[]>([])
  const [githubUrl, setGithubUrl] = useState("")
  const [liveUrl, setLiveUrl] = useState("")
  
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)
  const { toast } = useToast()

  // Signal Strength Logic: Encourages structured data capture
  const signalStrength = useMemo(() => {
    let score = 0;
    if (content.length > 20) score += 25;
    if (impact.length > 15) score += 25;
    if (technologies.length > 0) score += 20;
    if (projectId !== "none") score += 15;
    if (githubUrl || liveUrl) score += 15;
    return score;
  }, [content, impact, technologies, projectId, githubUrl, liveUrl]);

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
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Analysis complete", description: "AI has synthesized patterns from your logs." })
      } else if (job.status === 'failed') {
        setAnalyzing(false)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Analysis failed", variant: "destructive", description: job.error || "Intelligence layer busy." })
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
      toast({ title: "Action required", description: "At least describe the core activity.", variant: "destructive" })
      return
    }

    try {
      // Structure the content strategically for AI consumption
      const structuredContent = impact.trim() 
        ? `ACTIVITY: ${content}\nIMPACT: ${impact}`
        : content;

      await saveLog({
        content: structuredContent,
        projectId: projectId === "none" ? undefined : projectId,
        technologies,
        githubUrl: githubUrl || undefined,
        liveUrl: liveUrl || undefined,
      })
      
      setContent("")
      setImpact("")
      setProjectId("none")
      setTechnologies([])
      setGithubUrl("")
      setLiveUrl("")
      
      toast({ title: "Signal Captured", description: "Your professional trace has been archived." })
    } catch (error) {
      toast({ title: "Capture Failed", variant: "destructive" })
    }
  }

  const handleAnalyze = async () => {
    if (logs.length < 3) {
      toast({ title: "Insufficient Data", description: "Add at least 3 logs for pattern analysis.", variant: "destructive" })
      return
    }

    setAnalyzing(true)
    setJobStatus('pending')
    try {
      const jobId = await createAIJob('project_formation', { count: logs.length })

      const res = await fetch(`${window.location.origin}/api/worker`, { 
        method: "POST", 
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ jobId }) 
      })

      if (pollingInterval.current) clearInterval(pollingInterval.current)
      pollingInterval.current = setInterval(() => pollAnalysisStatus(jobId), 2000)

      toast({ title: "Synthesizing Patterns" })
    } catch (error: any) {
      setAnalyzing(false)
      setJobStatus(null)
      toast({ title: "Analysis Failed", variant: "destructive", description: error.message })
    }
  }

  return (
    <div className="container mx-auto max-w-5xl p-4 md:p-8 space-y-12 pb-32">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest">
          <Activity className="h-3 w-3" /> Career Intelligence Capture
        </div>
        <h1 className="font-headline text-4xl font-black tracking-tight text-slate-900 uppercase">Work Log</h1>
        <p className="text-slate-500 font-medium max-w-2xl leading-relaxed">
          Record daily wins, technical hurdles, and measurable results. These logs are the "high-signal" context AI uses to build your CV.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Main Capture Card */}
        <div className="lg:col-span-7 space-y-10">
          <Card className="glass-card bg-white shadow-2xl border-slate-200/60 overflow-hidden rounded-[2rem]">
            <CardHeader className="bg-slate-50/50 border-b pb-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" /> Log Entry
                </CardTitle>
                <div className="flex flex-col items-end gap-1.5 min-w-[120px]">
                  <div className="flex justify-between w-full text-[9px] font-black uppercase tracking-widest text-slate-400">
                    <span>Signal Strength</span>
                    <span className={cn(
                      "font-mono",
                      signalStrength > 70 ? "text-green-500" : signalStrength > 40 ? "text-amber-500" : "text-slate-400"
                    )}>{signalStrength}%</span>
                  </div>
                  <Progress value={signalStrength} className="h-1 w-full bg-slate-100" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-8 space-y-8">
              <div className="space-y-6">
                {/* Layer 1: The Activity */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="content" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">The Activity / Action</Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-slate-300 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">Be specific about the technical or strategic task. "Fixed bugs" is low signal. "Resolved memory leak in worker process" is high signal.</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Textarea 
                    id="content"
                    placeholder="e.g., Improved the AI job queue stability by reducing payload sizes and implementing a retry mechanism..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[120px] bg-slate-50/50 border-slate-200 text-lg leading-relaxed focus:ring-primary/20 rounded-2xl"
                  />
                </div>

                {/* Layer 2: The Impact */}
                <div className="space-y-3 p-6 rounded-3xl bg-indigo-50/30 border border-indigo-100 shadow-sm transition-all hover:bg-indigo-50/50">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="impact" className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 flex items-center gap-2">
                      <TrendingUp className="h-3.5 w-3.5" /> Impact / Measurable Result
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-indigo-300 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">Crucial for "Growth Operator" CVs. Quantify the result (e.g. 40% speed boost, $10k saved, 200 users impacted).</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input 
                    id="impact"
                    placeholder="e.g., Resulted in a 40% reduction in reporting latency..."
                    value={impact}
                    onChange={(e) => setImpact(e.target.value)}
                    className="h-12 bg-white border-slate-200 rounded-xl focus:ring-indigo-500/20 font-bold text-indigo-900"
                  />
                </div>
              </div>

              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5" /> Strategic Artifact
                  </Label>
                  <Select value={projectId} onValueChange={setProjectId}>
                    <SelectTrigger className="bg-white h-12 border-slate-200 rounded-xl">
                      <SelectValue placeholder="Select Project" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">General History (No Project)</SelectItem>
                      {projects.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tools & Skills</Label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Add tech..." 
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTech()}
                      className="bg-white h-12 border-slate-200 rounded-xl"
                    />
                    <Button variant="outline" onClick={handleAddTech} className="h-12 w-12 p-0 border-slate-200 rounded-xl hover:bg-primary/5 hover:text-primary">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {technologies.map(tech => (
                      <Badge key={tech} className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 py-1.5 px-3 rounded-lg">
                        {tech}
                        <button onClick={() => handleRemoveTech(tech)} className="ml-2 hover:text-red-500 transition-colors">
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Layer 3: Evidence */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Verification / Proof Links</Label>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="relative">
                    <Github className="absolute left-3 top-3.5 h-4 w-4 text-slate-300" />
                    <Input 
                      placeholder="GitHub URL..." 
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      className="pl-9 h-11 bg-slate-50/50 border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3.5 h-4 w-4 text-slate-300" />
                    <Input 
                      placeholder="Live Site / Demo..." 
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                      className="pl-9 h-11 bg-slate-50/50 border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-4">
                  {logs.length >= 3 ? (
                    <Button 
                      variant="ghost" 
                      onClick={handleAnalyze} 
                      disabled={analyzing} 
                      className="text-primary font-black uppercase tracking-widest text-[10px] hover:bg-primary/5 h-10 px-4"
                    >
                      {analyzing ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-2 h-3.5 w-3.5" />}
                      Synthesize Patterns
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-300">
                      <AlertCircle className="h-3.5 w-3.5" /> {3 - logs.length} more logs to unlock AI synthesis
                    </div>
                  )}
                </div>
                <Button 
                  onClick={handleSave} 
                  disabled={!content.trim()}
                  className="brand-gradient hover:opacity-90 min-w-[200px] h-14 font-black uppercase tracking-widest text-xs text-white shadow-2xl shadow-indigo-500/30 rounded-2xl"
                >
                  Archive Log Signal
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Insights & Real-time Synthesis */}
        <div className="lg:col-span-5 space-y-10">
          <section className="space-y-6">
            <h2 className="font-headline text-xl font-black uppercase tracking-tight flex items-center gap-2 text-slate-900">
              <History className="h-5 w-5 text-slate-400" />
              Professional Trace
            </h2>
            
            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-primary/40" /></div>
              ) : logs.length > 0 ? (
                logs.map((log) => {
                  const parts = log.content.split('\nIMPACT: ');
                  const activity = parts[0].replace('ACTIVITY: ', '');
                  const result = parts[1];

                  return (
                    <Card key={log.id} className="glass-card hover:border-primary/30 transition-all group overflow-hidden border-slate-200/60 rounded-3xl">
                      <CardContent className="p-6 flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
                            {new Date(log.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                          {log.projectId && (
                            <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/10 bg-primary/5 text-primary">
                              Linked Artifact
                            </Badge>
                          )}
                        </div>
                        
                        <div className="space-y-3">
                          <p className="text-sm md:text-md leading-relaxed text-slate-700 font-medium">{activity}</p>
                          {result && (
                            <div className="p-3 rounded-xl bg-green-50/50 border border-green-100 flex gap-3 items-start">
                              <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                              <p className="text-xs font-bold text-green-800 leading-relaxed italic">{result}</p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-50 mt-2">
                          <div className="flex flex-wrap gap-1.5">
                            {log.technologies?.map(t => (
                              <span key={t} className="text-[9px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">{t}</span>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            {log.githubUrl && <Github className="h-3.5 w-3.5 text-slate-200" />}
                            {log.liveUrl && <Globe className="h-3.5 w-3.5 text-slate-200" />}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              ) : (
                <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                  <div className="p-6 rounded-full bg-white inline-block mb-6 shadow-sm">
                    <History className="h-10 w-10 text-slate-200 mx-auto" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-black uppercase tracking-tight text-slate-400">Trace Empty</h3>
                    <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto leading-relaxed italic px-8">
                      "Capture your first signal to start building a professional legacy that AI can understand."
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Contextual Tip */}
          <Card className="rounded-[2.5rem] bg-slate-900 text-white border-none shadow-2xl overflow-hidden p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-xl"><Sparkles className="h-5 w-5 text-primary" /></div>
              <h3 className="text-xs font-black uppercase tracking-[0.2em]">Resolyn Insight</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 font-medium italic">
              "The more logs you associate with a <span className="text-white font-bold">Strategic Artifact</span>, the better the AI can synthesize your case studies and CV highlights."
            </p>
            <Button asChild variant="link" className="p-0 text-primary h-auto font-bold uppercase text-[10px] tracking-widest">
              <a href="/projects" className="flex items-center gap-2">Explore Artifacts <ArrowRight className="h-3 w-3" /></a>
            </Button>
          </Card>
        </div>
      </div>

      {/* Background Synthesis State Overlay */}
      {analyzing && (
        <div className="fixed bottom-10 right-10 z-50 bg-white p-6 rounded-[2rem] shadow-2xl border border-primary/20 flex items-center gap-6 animate-in slide-in-from-bottom-10 duration-500 max-w-sm">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-4 border-slate-100 border-t-primary animate-spin" />
            <Wand2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-primary animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-widest text-slate-900">
              {jobStatus === 'pending' ? "Queuing Synthesis" : "Synthesizing Patterns"}
            </p>
            <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic">AI is grouping logs into professional artifacts...</p>
          </div>
        </div>
      )}
    </div>
  )
}
