"use client"

import { useState, useEffect, useRef } from "react"
import { createAIJob, getAIJob, getLogs, getProjects, getWorkExperience, getProfile, saveProject, saveSkill } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { 
  Sparkles, 
  BrainCircuit, 
  Target, 
  TrendingUp, 
  ShieldAlert, 
  Zap, 
  Loader2, 
  Clock, 
  CheckCircle2, 
  Lightbulb,
  ArrowRight,
  UserCircle,
  FileUp,
  Github,
  Layout,
  Briefcase,
  Database,
  Code,
  Layers,
  Activity,
  History,
  Rocket,
  Plus,
  RefreshCw
} from "lucide-react"
import { processCareerAnalysisJob } from "@/ai/flows/ai-career-analyzer"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const TARGET_CAREERS = [
  "Frontend Architect",
  "Fullstack Developer",
  "Backend Engineer",
  "DevOps Specialist",
  "AI Engineer",
  "Engineering Manager",
  "Product Designer",
  "Data Scientist"
]

export default function CareerAnalyzerPage() {
  const [inputData, setRawData] = useState("")
  const [targetCareer, setTargetCareer] = useState("Fullstack Developer")
  const [githubUsername, setGithubUsername] = useState("")
  const [analyzing, setAnalyzing] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [insights, setInsights] = useState<any>(null)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const pollJobStatus = async (id: string) => {
    try {
      const job = await getAIJob(id)
      if (!job) return

      setJobStatus(job.status)

      if (job.status === 'completed' && job.result) {
        setInsights(job.result)
        setAnalyzing(false)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Analysis Successful", description: "Your career intelligence report is ready." })
      } else if (job.status === 'failed') {
        setAnalyzing(false)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Analysis Failed", variant: "destructive", description: job.error || "AI is busy." })
      }
    } catch (error: any) {
      console.error("Polling error:", error?.message || error)
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current)
        pollingInterval.current = null
      }
      setAnalyzing(false)
    }
  }

  const handleRunAnalysis = async () => {
    if (!inputData.trim() || analyzing) return
    
    setAnalyzing(true)
    setJobStatus('pending')
    try {
      const jobId = await createAIJob('career_analysis', { 
        rawProfileData: inputData,
        targetCareer: targetCareer
      })
      
      processCareerAnalysisJob(jobId).catch(err => {
        console.error("Worker trigger fault:", err?.message || err);
      });

      if (pollingInterval.current) clearInterval(pollingInterval.current)
      pollingInterval.current = setInterval(() => pollJobStatus(jobId), 2000)

      toast({ title: "Analysis Dispatched" })
    } catch (error: any) {
      setAnalyzing(false)
      toast({ title: "Submission Failed", variant: "destructive", description: error?.message || "Internal error" })
    }
  }

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      setRawData(content)
      toast({ title: "Import Successful", description: `Loaded data from ${file.name}` })
    }
    reader.readAsText(file)
  }

  const handleGitHubScan = async () => {
    if (!githubUsername.trim()) {
      toast({ title: "Username Required", variant: "destructive" })
      return
    }
    setScanning(true)
    try {
      // Simulation of GitHub API scanning frameworks, repositories, and activity
      await new Promise(r => setTimeout(r, 2500))
      
      const simulatedRepos = [
        { name: "resolyn-app", lang: "TypeScript", framework: "Next.js", stars: 45, desc: "AI-driven professional CV platform" },
        { name: "defi-dashboard", lang: "JavaScript", framework: "React", stars: 12, desc: "Financial asset visualization tool" },
        { name: "backend-core", lang: "Go", framework: "gRPC", stars: 89, desc: "High-performance microservice architecture" }
      ]

      const context = `
GITHUB INTELLIGENCE DATA (Username: ${githubUsername}):
Repositories Detected: ${simulatedRepos.length}
Key Activity Summary:
${simulatedRepos.map(r => `- Repo: ${r.name} | Lang: ${r.lang} | Framework: ${r.framework} | Summary: ${r.desc}`).join('\n')}

Languages Distribution: TypeScript (65%), Go (20%), JavaScript (15%)
Commit Patterns: High activity in late 2025, focused on architectural shifts and cloud integration.
Core Frameworks: Next.js, React, Tailwind, Supabase, Go-lang.
      `.trim()

      setRawData(context)
      toast({ title: "GitHub Scan Complete", description: "Extracted repository metadata and technical patterns." })
    } catch (error: any) {
      toast({ title: "Scan Failed", variant: "destructive", description: "Connection fault." })
    } finally {
      setScanning(false)
    }
  }

  const handleApplyToProfile = async () => {
    if (!insights?.extractedProfile) return
    const { projects, skills } = insights.extractedProfile
    
    try {
      // Bulk import extracted data into Resolyn DB
      const saveTasks = [
        ...projects.map((p: any) => saveProject({
          name: p.name,
          description: p.description,
          techStack: p.techStack,
          role: "Developer",
          achievements: []
        })),
        ...skills.map((s: string) => saveSkill({
          name: s,
          category: 'Other',
          level: 'Intermediate',
          id: crypto.randomUUID()
        }))
      ]

      await Promise.all(saveTasks)
      toast({ title: "Import Successful", description: "Applied extracted projects and skills to your professional profile." })
    } catch (error: any) {
      toast({ title: "Import Failed", variant: "destructive", description: error.message })
    }
  }

  const handleSyncHistory = async () => {
    setSyncing(true)
    try {
      const [projects, experiences, profile, logs] = await Promise.all([
        getProjects(),
        getWorkExperience(),
        getProfile(),
        getLogs()
      ])

      if (projects.length === 0 && experiences.length === 0 && logs.length === 0) {
        toast({ 
          title: "No Data Found", 
          description: "Capture some logs or projects first to sync professional context.",
          variant: "destructive"
        })
        return
      }

      const context = `
PROFESSIONAL CONTEXT (SYNCED FROM RESOLYN):
Name: ${profile?.name || 'Candidate'}
Title: ${profile?.title || 'Product Builder'}
Summary: ${profile?.summary || ''}

HISTORY:
${experiences.map(e => `- ${e.role} at ${e.company} (${e.startDate} - ${e.endDate || 'Present'})`).join('\n')}

PROJECTS & ACHIEVEMENTS:
${projects.map(p => `- ${p.name}: ${p.description}\n  Stack: ${p.techStack}\n  Role: ${p.role}`).join('\n')}

RECENT WORK LOGS:
${logs.slice(0, 10).map(l => `- ${l.content}`).join('\n')}
      `.trim()

      setRawData(context)
      toast({ title: "Sync Successful", description: "Aggregated your Resolyn professional records." })
    } catch (error: any) {
      toast({ title: "Sync Failed", variant: "destructive", description: error.message })
    } finally {
      setSyncing(false)
    }
  }

  useEffect(() => {
    return () => {
      if (pollingInterval.current) clearInterval(pollingInterval.current)
    }
  }, [])

  return (
    <div className="container mx-auto max-w-5xl p-4 md:p-8 space-y-12 pb-24">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest">
          <BrainCircuit className="h-3 w-3" /> Career Intelligence Engine
        </div>
        <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">AI Career Analyzer</h1>
        <p className="text-slate-500 font-medium max-w-2xl leading-relaxed">
          Sync your professional data to deconstruct your patterns and reveal strategic growth paths.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-12 items-start">
        {/* INPUT SECTION */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="glass-card overflow-hidden border-slate-200 shadow-xl shadow-slate-200/20">
            <CardHeader className="bg-slate-50/50 border-b">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <UserCircle className="h-4 w-4" /> Professional Context
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".txt,.md" 
                  onChange={handleFileImport} 
                />
                <Button 
                  variant="outline" 
                  onClick={() => fileInputRef.current?.click()}
                  className="h-20 flex flex-col gap-2 rounded-2xl border-slate-200 hover:border-primary hover:bg-primary/5 group transition-all"
                >
                  <FileUp className="h-5 w-5 text-slate-400 group-hover:text-primary" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Import CV</span>
                </Button>
                <Button 
                  variant="outline" 
                  disabled={syncing}
                  onClick={handleSyncHistory}
                  className="h-20 flex flex-col gap-2 rounded-2xl border-slate-200 hover:border-primary hover:bg-primary/5 group transition-all"
                >
                  {syncing ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <Database className="h-5 w-5 text-slate-400 group-hover:text-primary" />}
                  <span className="text-[10px] font-black uppercase tracking-widest">{syncing ? "Syncing..." : "Sync History"}</span>
                </Button>
              </div>

              {/* GitHub Analyzer Simulation */}
              <div className="space-y-4 p-4 rounded-2xl bg-slate-900 text-white">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  <Github className="h-3.5 w-3.5" /> GitHub Analyzer (Advanced)
                </div>
                <div className="flex gap-2">
                  <Input 
                    placeholder="GitHub Username..." 
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/30 h-10"
                  />
                  <Button 
                    variant="outline" 
                    onClick={handleGitHubScan} 
                    disabled={scanning}
                    className="h-10 border-white/20 hover:bg-white/10 text-white"
                  >
                    {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-[9px] font-bold text-slate-500 uppercase leading-tight">Scans repos, languages, and activity to generate experience.</p>
              </div>

              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <Rocket className="h-3 w-3 text-indigo-500" /> Target Career Objective
                </Label>
                <Select value={targetCareer} onValueChange={setTargetCareer}>
                  <SelectTrigger className="h-12 bg-slate-50/50 border-slate-200 focus:ring-primary/20">
                    <SelectValue placeholder="Target Career Path" />
                  </SelectTrigger>
                  <SelectContent>
                    {TARGET_CAREERS.map(career => (
                      <SelectItem key={career} value={career}>{career}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">Choosing a target improves skill gap precision.</p>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
                <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">
                  <span className="bg-white px-2">Or Paste Data</span>
                </div>
              </div>

              <div className="space-y-2">
                <Textarea 
                  placeholder="Paste CV content or profile summary here..." 
                  className="min-h-[200px] bg-white border-slate-200 focus:ring-primary/20 text-md leading-relaxed"
                  value={inputData}
                  onChange={(e) => setRawData(e.target.value)}
                />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Minimum 100 words recommended.</p>
              </div>
              
              <Button 
                onClick={handleRunAnalysis} 
                disabled={analyzing || !inputData.trim()} 
                className="w-full h-12 brand-gradient text-white font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20"
              >
                {analyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
                {analyzing ? "Analyzing Patterns..." : "Analyze My Career"}
              </Button>
            </CardContent>
          </Card>

          {analyzing && (
            <div className="p-6 rounded-3xl border border-primary/20 bg-primary/5 flex flex-col items-center gap-4 text-center animate-in fade-in zoom-in-95">
              <div className="relative">
                <div className="h-16 w-16 rounded-full border-4 border-slate-100 border-t-primary animate-spin" />
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-primary animate-pulse" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black uppercase tracking-widest text-primary">
                  {jobStatus === 'pending' ? "Queuing Infrastructure" : "Deconstructing Experience"}
                </p>
                <p className="text-[10px] text-slate-400 font-bold max-w-[200px]">Evaluating skills against 2026 industry benchmarks.</p>
              </div>
            </div>
          )}
        </div>

        {/* OUTPUT SECTION */}
        <div className="lg:col-span-7 space-y-10">
          {insights ? (
            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-1 w-8 bg-primary rounded-full" />
                  <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900">Career Profile</h2>
                </div>
                <Button variant="outline" size="sm" onClick={handleApplyToProfile} className="text-[10px] font-black uppercase tracking-widest border-primary/20 hover:bg-primary/5 text-primary">
                  <Plus className="h-3 w-3 mr-2" /> Apply to Profile
                </Button>
              </div>

              {/* Score & Style Header */}
              <div className="grid grid-cols-2 gap-6">
                <Card className="glass-card border-slate-200">
                  <CardContent className="pt-6">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Impact Rating</p>
                    <div className="flex items-end gap-2">
                      <span className="text-5xl font-black tracking-tighter text-indigo-600">{insights.overallRating}</span>
                      <span className="text-xl font-black text-slate-300 mb-1">/ 10</span>
                    </div>
                    <Progress value={insights.overallRating * 10} className="h-1.5 mt-4 bg-indigo-50" />
                  </CardContent>
                </Card>
                <Card className="glass-card border-slate-200 bg-indigo-900 text-white">
                  <CardContent className="pt-6">
                    <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-2">Recommended Template</p>
                    <div className="flex items-center gap-2 font-black uppercase tracking-tight text-xl">
                      <Layout className="h-5 w-5 text-primary" /> {insights.recommendedCvStyle || "Developer"}
                    </div>
                    <p className="text-[10px] text-indigo-300/60 mt-4 font-bold leading-tight">Optimized for your current seniority level.</p>
                  </CardContent>
                </Card>
              </div>

              {/* Career Level Detection Card */}
              <Card className="glass-card border-primary/20 bg-primary/5 overflow-hidden">
                <CardContent className="p-6">
                  <div className="grid gap-6 md:grid-cols-3">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Career Level</p>
                      <p className="text-lg font-black text-primary uppercase tracking-tight">{insights.careerLevel || "Detecting..."}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Experience</p>
                      <p className="text-lg font-black text-slate-900 tracking-tight">{insights.estimatedYearsOfExperience || "N/A"}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Next Target Level</p>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <p className="text-lg font-black text-slate-900 tracking-tight">{insights.nextCareerStep || "Senior Level"}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Domain Proficiency Visualization */}
              {insights.domainProficiency && (
                <section className="space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-indigo-500" /> Domain Proficiency
                  </h3>
                  <Card className="glass-card border-slate-200">
                    <CardContent className="p-6 space-y-6">
                      {[
                        { label: 'Frontend', value: insights.domainProficiency.frontend, color: 'bg-blue-500' },
                        { label: 'Backend', value: insights.domainProficiency.backend, color: 'bg-indigo-500' },
                        { label: 'DevOps', value: insights.domainProficiency.devops, color: 'bg-cyan-500' },
                        { label: 'AI', value: insights.domainProficiency.ai, color: 'bg-purple-500' },
                        { label: 'UI/UX', value: insights.domainProficiency.uiux, color: 'bg-pink-500' }
                      ].map((domain) => (
                        <div key={domain.label} className="space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                            <span>{domain.label}</span>
                            <span className="font-mono">{domain.value}%</span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={cn("h-full transition-all duration-1000", domain.color)} 
                              style={{ width: `${domain.value}%` }} 
                            />
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </section>
              )}

              {/* Extraction Foundation */}
              {insights.extractedProfile && (
                <section className="space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <Database className="h-4 w-4 text-indigo-500" /> Foundation Data
                  </h3>
                  <Card className="glass-card border-slate-200 overflow-hidden">
                    <div className="bg-slate-50/50 p-4 border-b">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <p className="text-lg font-black tracking-tight text-slate-900">{insights.extractedProfile.name || "Parsed Candidate"}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{insights.extractedProfile.email || "Email Hidden"}</p>
                        </div>
                        <Badge variant="outline" className="bg-white text-[10px] font-black uppercase">Extracted</Badge>
                      </div>
                    </div>
                    <CardContent className="p-6 space-y-6">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-3">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Code className="h-3 w-3" /> Core Skills</p>
                          <div className="flex flex-wrap gap-1.5">
                            {insights.extractedProfile.skills?.slice(0, 10).map((s: string, i: number) => (
                              <span key={i} className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 border text-slate-600">{s}</span>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-3">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Briefcase className="h-3 w-3" /> Major Projects</p>
                          <div className="space-y-1">
                            {insights.extractedProfile.projects?.slice(0, 3).map((p: any, i: number) => (
                              <p key={i} className="text-xs font-medium text-slate-600 truncate">• {p.name || p}</p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </section>
              )}

              {/* Intelligence Layer Header */}
              <div className="flex items-center gap-4 py-4">
                <div className="h-px flex-1 bg-slate-100" />
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">
                  <Layers className="h-3 w-3" /> Career Intelligence
                </div>
                <div className="h-px flex-1 bg-slate-100" />
              </div>

              {/* Intelligence Section: Strengths & Weaknesses */}
              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-2">
                    Strengths
                  </h3>
                  <div className="space-y-3">
                    {insights.strengths.map((s: string, i: number) => (
                      <div key={i} className="flex gap-3 items-start p-4 rounded-2xl bg-green-50/50 border border-green-100 text-sm font-medium text-slate-700 leading-relaxed shadow-sm">
                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-green-500 shrink-0" />
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-2">
                    Weaknesses
                  </h3>
                  <div className="space-y-3">
                    {insights.weaknesses.map((w: string, i: number) => (
                      <div key={i} className="flex gap-3 items-start p-4 rounded-2xl bg-amber-50/50 border border-amber-100 text-sm font-medium text-slate-700 leading-relaxed shadow-sm">
                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                        {w}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Skill Gap Engine Output */}
              <section className="space-y-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-2">
                    Skill Gaps
                  </h3>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-black uppercase tracking-widest">
                    <Target className="h-3 w-3" /> Target: {targetCareer}
                  </div>
                </div>
                
                <Card className="glass-card border-indigo-200 bg-indigo-50/20 overflow-hidden">
                  <CardContent className="p-6">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Recommended skills to learn:</p>
                    <div className="flex flex-wrap gap-2">
                      {insights.skillGaps.map((gap: string, i: number) => (
                        <Badge key={i} variant="outline" className="px-4 py-2 rounded-xl border-indigo-200 bg-white text-indigo-700 font-bold uppercase text-[10px] tracking-widest shadow-sm hover:scale-105 transition-transform cursor-default">
                          {gap}
                        </Badge>
                      ))}
                    </div>
                    <div className="mt-6 flex items-center gap-2 p-3 rounded-xl bg-white border border-indigo-100">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      <p className="text-[10px] font-bold text-slate-500 uppercase leading-tight">Mastering these will close the architectural gap for your {targetCareer} objective.</p>
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* Intelligence Section: Career Suggestions */}
              <section className="space-y-6">
                <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-2">
                  Career Suggestions
                </h3>
                <div className="grid gap-4">
                  {insights.careerSuggestions.map((path: any, i: number) => (
                    <div key={i} className="group p-6 rounded-3xl bg-slate-900 text-white space-y-3 transition-all hover:ring-4 hover:ring-indigo-500/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white/10 rounded-lg"><Briefcase className="h-4 w-4 text-primary" /></div>
                          <h4 className="text-lg font-black tracking-tight uppercase group-hover:text-primary transition-colors">{path.title}</h4>
                        </div>
                        <ArrowRight className="h-5 w-5 text-slate-700 group-hover:text-primary transition-all" />
                      </div>
                      <p className="text-sm text-slate-400 leading-relaxed font-medium">{path.reason}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="h-[600px] rounded-[3rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-12 space-y-6 bg-slate-50/50">
              <div className="p-6 bg-white rounded-full shadow-xl shadow-slate-200/50">
                <BrainCircuit className="h-12 w-12 text-slate-200" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black uppercase tracking-tight text-slate-400">Intelligence Pending</h3>
                <p className="text-sm text-slate-400 font-medium max-w-xs leading-relaxed italic">
                  "The AI cannot architect your future until you provide the blueprints of your past."
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
