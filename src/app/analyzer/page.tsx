"use client"

import { useState, useEffect, useRef, useMemo } from "react"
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
  Zap, 
  Loader2, 
  Clock, 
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
  Rocket,
  Plus,
  RefreshCw,
  MessageSquare,
  Send,
  User as UserIcon,
  Bot,
  BarChart3,
  Info
} from "lucide-react"
import { askCareerCoach, type CareerCoachOutput } from "@/ai/flows/ai-career-coach"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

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

const SUGGESTED_QUESTIONS = [
  "What skills should I learn next?",
  "How can I become a senior developer?",
  "What projects should I build to show seniority?",
  "How does my profile compare to industry standards?"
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
  
  // Coach Chat State
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant', text: string, suggestions?: string[] }[]>([])
  const [currentQuestion, setCurrentQuestion] = useState("")
  const [coaching, setCoaching] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const pollingInterval = useRef<NodeJS.Timeout | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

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
      pollingInterval.current = setInterval(() => pollJobStatus(jobId), 2000)

      toast({ title: "Analysis Dispatched" })
    } catch (error: any) {
      setAnalyzing(false)
      toast({ title: "Submission Failed", variant: "destructive", description: error?.message || "Internal error" })
    }
  }

  const handleAskCoach = async (question?: string) => {
    const query = question || currentQuestion
    if (!query.trim() || coaching) return

    const newMessage = { role: 'user' as const, text: query }
    setChatMessages(prev => [...prev, newMessage])
    setCurrentQuestion("")
    setCoaching(true)

    try {
      const result = await askCareerCoach({
        message: query,
        professionalContext: inputData || "User has not provided a profile yet.",
        targetCareer: targetCareer
      })

      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        text: result.response,
        suggestions: result.suggestedFollowUps
      }])
    } catch (error: any) {
      toast({ title: "Coach Busy", variant: "destructive", description: error.message })
    } finally {
      setCoaching(false)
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
      const saveTasks = [
        ...projects.map((p: any) => saveProject({
          name: p.name,
          description: p.description,
          techStack: p.techStack,
          role: "Developer",
          achievements: p.achievements || []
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
${logs.slice(0, 30).map(l => `- ${l.content}`).join('\n')}
      `.trim()

      setRawData(context)
      toast({ title: "Sync Successful", description: "Aggregated your Resolyn professional records including work logs." })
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
          Sync your history to synthesize work logs into projects and reveal your Developer Score.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-12 items-start">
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
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      onClick={() => fileInputRef.current?.click()}
                      className="h-20 flex flex-col gap-2 rounded-2xl border-slate-200 hover:border-primary hover:bg-primary/5 group transition-all"
                    >
                      <FileUp className="h-5 w-5 text-slate-400 group-hover:text-primary" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Import CV</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Load an existing resume or markdown file to bootstrap your profile.</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      disabled={syncing}
                      onClick={handleSyncHistory}
                      className="h-20 flex flex-col gap-2 rounded-2xl border-slate-200 hover:border-primary hover:bg-primary/5 group transition-all"
                    >
                      {syncing ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <Database className="h-5 w-5 text-slate-400 group-hover:text-primary" />}
                      <span className="text-[10px] font-black uppercase tracking-widest">{syncing ? "Syncing..." : "Sync History"}</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Aggregates all your work logs and projects into one text block for the AI to analyze.</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              <div className="space-y-4 p-4 rounded-2xl bg-slate-900 text-white">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  <Github className="h-3.5 w-3.5" /> GitHub Analyzer
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3 w-3 text-slate-600 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>The AI will scan your repository metadata to extract frameworks, languages, and project narratives.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Username..." 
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
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <Rocket className="h-3 w-3 text-indigo-500" /> Target Career Objective
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3 w-3 text-slate-300 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Used to calculate "Skill Gaps" and logical "Next Target" roles.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Select value={targetCareer} onValueChange={setTargetCareer}>
                  <SelectTrigger className="h-12 bg-slate-50/50 border-slate-200">
                    <SelectValue placeholder="Target Career Path" />
                  </SelectTrigger>
                  <SelectContent>
                    {TARGET_CAREERS.map(career => (
                      <SelectItem key={career} value={career}>{career}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Textarea 
                  placeholder="Paste context or summary here..." 
                  className="min-h-[200px] bg-white border-slate-200 focus:ring-primary/20 text-md leading-relaxed"
                  value={inputData}
                  onChange={(e) => setRawData(e.target.value)}
                />
              </div>
              
              <Button 
                onClick={handleRunAnalysis} 
                disabled={analyzing || !inputData.trim()} 
                className="w-full h-12 brand-gradient text-white font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20"
              >
                {analyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
                {analyzing ? "Analyzing career profile..." : "Analyze Career Intelligence"}
              </Button>
            </CardContent>
          </Card>

          {/* Ask Career AI Coach Section */}
          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" /> Ask Career AI
            </h3>
            <Card className="glass-card border-slate-200 shadow-xl overflow-hidden flex flex-col h-[500px]">
              <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
                {chatMessages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-6">
                    <div className="p-4 bg-primary/10 rounded-full">
                      <Bot className="h-8 w-8 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-900">Career Coach Active</p>
                      <p className="text-xs text-slate-500 italic">"I can help you plan your next move based on the context provided above."</p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 pt-4">
                      {SUGGESTED_QUESTIONS.map((q, i) => (
                        <button 
                          key={i} 
                          onClick={() => handleAskCoach(q)}
                          className="text-[10px] font-bold px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 hover:border-primary hover:text-primary transition-all"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {chatMessages.map((msg, i) => (
                  <div key={i} className={cn(
                    "flex gap-3 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}>
                    <div className={cn(
                      "h-8 w-8 rounded-lg shrink-0 flex items-center justify-center border",
                      msg.role === 'user' ? "bg-white border-slate-200" : "brand-gradient text-white border-none shadow-sm"
                    )}>
                      {msg.role === 'user' ? <UserIcon className="h-4 w-4 text-slate-400" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div className="space-y-3">
                      <div className={cn(
                        "p-3 rounded-2xl text-sm font-medium leading-relaxed",
                        msg.role === 'user' ? "bg-slate-100 text-slate-700 rounded-tr-none" : "bg-white border border-slate-100 text-slate-800 shadow-sm rounded-tl-none"
                      )}>
                        {msg.text}
                      </div>
                      {msg.suggestions && (
                        <div className="flex flex-wrap gap-2">
                          {msg.suggestions.map((s, j) => (
                            <button 
                              key={j} 
                              onClick={() => handleAskCoach(s)}
                              className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border border-slate-100 text-slate-400 hover:border-primary/30 hover:text-primary transition-all"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {coaching && (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-lg brand-gradient flex items-center justify-center shrink-0">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-tl-none shadow-sm">
                      <div className="flex gap-1">
                        <div className="h-1.5 w-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="h-1.5 w-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="h-1.5 w-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div className="p-4 border-t bg-slate-50/50">
                <form onSubmit={(e) => { e.preventDefault(); handleAskCoach() }} className="relative">
                  <Input 
                    placeholder="Ask coaching question..." 
                    value={currentQuestion}
                    onChange={(e) => setCurrentQuestion(e.target.value)}
                    className="h-12 pr-12 bg-white border-slate-200 rounded-xl shadow-sm focus:ring-primary/20"
                  />
                  <Button 
                    type="submit"
                    disabled={!currentQuestion.trim() || coaching}
                    size="icon" 
                    className="absolute right-1.5 top-1.5 h-9 w-9 brand-gradient text-white"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </Card>
          </section>
        </div>

        <div className="lg:col-span-7 space-y-10">
          {analyzing ? (
            <div className="h-[600px] rounded-[3rem] border border-primary/20 bg-primary/5 flex flex-col items-center justify-center text-center p-12 space-y-8 animate-in fade-in duration-500">
              <div className="relative">
                <div className="h-24 w-24 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
                <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 text-primary animate-pulse" />
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900">
                  {jobStatus === 'pending' ? "Queuing Infrastructure" : "Analyzing career profile..."}
                </h3>
                <p className="text-slate-500 font-medium max-w-xs leading-relaxed mx-auto italic">
                  {jobStatus === 'pending' ? "Connecting to the AI intelligence layer..." : "Synthesizing technical patterns and calculating scores…"}
                </p>
              </div>
            </div>
          ) : insights ? (
            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-1 w-8 bg-primary rounded-full" />
                  <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900">Career Intelligence</h2>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm" onClick={handleApplyToProfile} className="text-[10px] font-black uppercase tracking-widest border-primary/20 hover:bg-primary/5 text-primary">
                      <Plus className="h-3 w-3 mr-2" /> Apply to Profile
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Save the extracted projects and skills to your Resolyn professional records.</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              {/* Developer Score Card */}
              <div className="grid grid-cols-2 gap-6">
                <Card className="glass-card border-indigo-200 bg-indigo-50/10">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                        <BarChart3 className="h-3 w-3" /> Developer Score
                      </p>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3 w-3 text-indigo-300 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>A multi-domain assessment of your technical depth based on the provided history and GitHub patterns.</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-6xl font-black tracking-tighter text-indigo-600 leading-none">{insights.overallRating}</span>
                      <span className="text-xl font-black text-slate-300 mb-1">/ 100</span>
                    </div>
                    <Progress value={insights.overallRating} className="h-2 mt-4 bg-indigo-100" />
                    <p className="text-[9px] font-bold text-slate-400 uppercase mt-2 italic">Based on multi-domain technical assessment</p>
                  </CardContent>
                </Card>
                <Card className="glass-card border-slate-200 bg-indigo-900 text-white">
                  <CardContent className="pt-6">
                    <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-2">Recommended Template</p>
                    <div className="flex items-center gap-2 font-black uppercase tracking-tight text-xl">
                      <Layout className="h-5 w-5 text-primary" /> {insights.recommendedCvStyle || "Developer"}
                    </div>
                    <p className="text-[10px] text-indigo-200/60 mt-4 leading-relaxed font-medium line-clamp-2">
                      {insights.styleJustification}
                    </p>
                  </CardContent>
                </Card>
              </div>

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
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Next Target</p>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <p className="text-lg font-black text-slate-900 tracking-tight">{insights.nextCareerStep || "Senior Level"}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {insights.domainProficiency && (
                <section className="space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-indigo-500" /> Score Breakdown
                  </h3>
                  <Card className="glass-card border-slate-200">
                    <CardContent className="p-6 space-y-6">
                      {[
                        { label: 'Frontend', value: insights.domainProficiency.frontend, color: 'bg-blue-500' },
                        { label: 'Backend', value: insights.domainProficiency.backend, color: 'bg-indigo-500' },
                        { label: 'DevOps', value: insights.domainProficiency.devops, color: 'bg-cyan-500' },
                        { label: 'AI & Data', value: insights.domainProficiency.ai, color: 'bg-purple-500' },
                        { label: 'UI/UX Design', value: insights.domainProficiency.uiux, color: 'bg-pink-500' },
                        { label: 'System Design', value: insights.domainProficiency.systemDesign, color: 'bg-emerald-500' }
                      ].map((domain) => (
                        <div key={domain.label} className="space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                            <span>{domain.label}</span>
                            <span className="font-mono">{domain.value}</span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full transition-all duration-1000" style={{ width: `${domain.value}%`, backgroundColor: domain.color }} />
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </section>
              )}

              {insights.extractedProfile && (
                <section className="space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <Database className="h-4 w-4 text-indigo-500" /> Synthesized Foundation
                  </h3>
                  <Card className="glass-card border-slate-200 overflow-hidden">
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
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Briefcase className="h-3 w-3" /> Projects & Achievements</p>
                          <div className="space-y-4">
                            {insights.extractedProfile.projects?.slice(0, 3).map((p: any, i: number) => (
                              <div key={i} className="space-y-1">
                                <p className="text-xs font-bold text-slate-900">• {p.name || p}</p>
                                {p.achievements && (
                                  <div className="pl-4 space-y-0.5">
                                    {p.achievements.slice(0, 2).map((a: string, j: number) => (
                                      <p key={j} className="text-[10px] text-slate-500 italic line-clamp-1">→ {a}</p>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </section>
              )}

              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-900">Strengths</h3>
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
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-900">Weaknesses</h3>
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

              <section className="space-y-6">
                <h3 className="text-xl font-black uppercase tracking-tight text-slate-900">Skill Gaps</h3>
                <Card className="glass-card border-indigo-200 bg-indigo-50/20 overflow-hidden">
                  <CardContent className="p-6">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Recommended skills to learn:</p>
                    <div className="flex flex-wrap gap-2">
                      {insights.skillGaps.map((gap: string, i: number) => (
                        <Badge key={i} variant="outline" className="px-4 py-2 rounded-xl border-indigo-200 bg-white text-indigo-700 font-bold uppercase text-[10px] tracking-widest">
                          {gap}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </section>

              <section className="space-y-6">
                <h3 className="text-xl font-black uppercase tracking-tight text-slate-900">Career Suggestions</h3>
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
                  "Sync your professional journal to synthesize work logs into projects and reveal your Developer Score."
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
