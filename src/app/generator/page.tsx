"use client"

import { useState, useEffect, useRef } from "react"
import { 
  getProjects, getProfile, getEducation, getSkills, getWorkExperience,
  getCertifications, getLanguages, getAwards, getVolunteerWork, getPublications,
  createAIJob, getAIJob, updateAIJob
} from "@/lib/store"
import { Project, UserProfile, Education, Skill, WorkExperience, Certification, Language, Award, VolunteerWork, Publication } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { 
  Wand2, 
  Loader2, 
  Copy, 
  Check, 
  AlertCircle, 
  Sparkles, 
  Target, 
  Layout, 
  FileSearch, 
  Lightbulb, 
  Download, 
  ShieldCheck, 
  Cpu, 
  TrendingUp, 
  Heart, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  Layers,
  FileText,
  Monitor,
  Briefcase,
  XCircle,
  CheckCircle2,
  Clock
} from "lucide-react"
import { aiCvPortfolioGeneration } from "@/ai/flows/ai-cv-portfolio-generation"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { MinimalTemplate, DeveloperTemplate, ExecutiveTemplate, FreelancerTemplate, AtsTemplate } from "@/components/templates/cv-templates"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

type CVStyle = "Minimal" | "Developer" | "Executive" | "Freelancer"
type ViewMode = "visual" | "markdown" | "ats"

const TARGET_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Freelancer",
  "Product Engineer"
]

function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="cv-page shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-sm mb-12 overflow-visible print:shadow-none print:m-0 print:rounded-none bg-white">
      {children}
    </div>
  )
}

function DocumentViewer({ children, zoom, viewMode }: { children: React.ReactNode, zoom: number, viewMode: string }) {
  return (
    <div className="flex-1 overflow-y-auto p-12 flex flex-col items-center scroll-smooth print:p-0 print:overflow-visible bg-slate-100/50">
      <div 
         className="relative origin-top transition-all duration-300 print:transform-none print:w-full print:bg-white overflow-visible"
         style={{ 
           transform: viewMode !== "markdown" ? `scale(${zoom})` : 'none',
         }}
      >
        {children}
      </div>
    </div>
  )
}

export default function GeneratorPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [allProjects, setAllProjects] = useState<Project[]>([])
  const [allExperiences, setAllExperiences] = useState<WorkExperience[]>([])
  const [education, setEducation] = useState<Education[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [additionalData, setAdditionalData] = useState({
    certs: [] as Certification[],
    langs: [] as Language[],
    awards: [] as Award[],
    volunteers: [] as VolunteerWork[],
    publications: [] as Publication[]
  })
  
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([])
  const [selectedExperienceIds, setSelectedExperienceIds] = useState<string[]>([])
  
  const [cvStyle, setCvStyle] = useState<CVStyle>("Developer")
  const [targetRole, setTargetRole] = useState<string>(TARGET_ROLES[0])
  const [customTargetRole, setCustomTargetRole] = useState("")
  const [jobDescription, setJobDescription] = useState("")
  const [showJobMatching, setShowJobMatching] = useState(false)
  
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [optimizedData, setOptimizedData] = useState<any>(null)
  const [viewMode, setViewMode] = useState<ViewMode>("visual")
  const [copied, setCopied] = useState(false)
  const [zoom, setZoom] = useState(0.85)
  const { toast } = useToast()

  // Job Queue Management
  const [jobIdInProgress, setJobIdInProgress] = useState<string | null>(null)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const [estimatedTime, setEstimatedTime] = useState(6)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [prof, projects, experiences, edu, sk, c, l, a, v, p] = await Promise.all([
          getProfile(),
          getProjects(),
          getWorkExperience(),
          getEducation(),
          getSkills(),
          getCertifications(),
          getLanguages(),
          getAwards(),
          getVolunteerWork(),
          getPublications()
        ])
        
        setProfile(prof)
        setAllProjects(projects)
        setAllExperiences(experiences)
        setEducation(edu)
        setSkills(sk)
        setAdditionalData({
          certs: c,
          langs: l,
          awards: a,
          volunteers: v,
          publications: p
        })
        
        setSelectedProjectIds(projects.map(p => p.id))
        setSelectedExperienceIds(experiences.map(e => e.id))
      } catch (error) {
        console.error("Failed to fetch generator data", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (generating && jobStatus === 'processing') {
      timer = setInterval(() => {
        setEstimatedTime(prev => (prev > 1 ? prev - 1 : 1))
      }, 1000)
    } else {
      setEstimatedTime(6)
    }
    return () => clearInterval(timer)
  }, [generating, jobStatus])

  const pollJobStatus = async (id: string) => {
    try {
      const job = await getAIJob(id)
      if (!job) return

      setJobStatus(job.status)

      if (job.status === 'completed' && job.result) {
        setOptimizedData(job.result)
        setGenerating(false)
        setJobIdInProgress(null)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Optimization complete", description: "Your profile has been tailored via the job queue." })
      } else if (job.status === 'failed') {
        setGenerating(false)
        setJobIdInProgress(null)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Optimization failed", variant: "destructive", description: job.error || "Unknown error occurred during processing." })
      }
    } catch (error) {
      console.error("Polling error:", error)
    }
  }

  const toggleProject = (id: string) => {
    setSelectedProjectIds(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  const toggleExperience = (id: string) => {
    setSelectedExperienceIds(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  const handleRunOptimization = async () => {
    if (!profile?.name) return
    
    // Payload Optimization: Only send essential fields to stay within token budgets
    const selectedProjects = allProjects
      .filter(p => selectedProjectIds.includes(p.id))
      .map(p => ({
        id: p.id,
        name: p.name,
        description: p.description?.substring(0, 1000), // AI only needs the gist
        techStack: p.techStack,
        role: p.role,
        achievements: p.achievements
      }));

    const selectedExperiences = allExperiences
      .filter(e => selectedExperienceIds.includes(e.id))
      .map(e => ({
        id: e.id,
        company: e.company,
        role: e.role,
        startDate: e.startDate,
        endDate: e.endDate,
        description: e.description?.substring(0, 1000),
        achievements: e.achievements
      }));
    
    setGenerating(true)
    setJobStatus('pending')
    try {
      const finalTarget = customTargetRole || targetRole
      const payload = {
        userName: profile.name,
        userRole: profile.title,
        targetRole: finalTarget,
        jobDescription: showJobMatching ? jobDescription : undefined,
        summary: profile.summary,
        experiences: selectedExperiences,
        projects: selectedProjects,
        skills: skills.map(s => ({ id: s.id, name: s.name, category: s.category })), // Minify skills
        outputFormat: "CV",
      }

      // Step 1: Submit to Queue
      const jobId = await createAIJob('cv_optimization', payload)
      setJobIdInProgress(jobId)

      // Step 2: Start Background Processing
      (async () => {
        try {
          await updateAIJob(jobId, { status: 'processing' } as any)
          const result = await aiCvPortfolioGeneration(payload as any)
          await updateAIJob(jobId, { status: 'completed', result } as any)
        } catch (err: any) {
          await updateAIJob(jobId, { status: 'failed', error: err.message } as any)
        }
      })()

      // Step 3: Start Polling
      if (pollingInterval.current) clearInterval(pollingInterval.current)
      pollingInterval.current = setInterval(() => pollJobStatus(jobId), 2000)

      toast({ 
        title: `Job Submitted`, 
        description: "Optimization job added to queue. Analyzing history..." 
      })
    } catch (error: any) {
      setGenerating(false)
      setJobStatus(null)
      const isRateLimit = error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED')
      toast({ 
        title: isRateLimit ? "Queue Overload" : "Submission Failed", 
        variant: "destructive", 
        description: isRateLimit 
          ? "The AI queue is full. Please wait a few seconds." 
          : error instanceof Error ? error.message : "Internal error" 
      })
    }
  }

  useEffect(() => {
    return () => {
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current)
      }
    }
  }, [])

  const handleCopyMarkdown = () => {
    if (!optimizedData?.markdownContent) return
    navigator.clipboard.writeText(optimizedData.markdownContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast({ title: "Markdown copied" })
  }

  const handleDownload = () => {
    window.print()
  }

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 1.5))
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5))
  const resetZoom = () => setZoom(0.85)

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm font-bold text-muted-foreground animate-pulse">Initializing Resolyn Workspace...</p>
        </div>
      </div>
    )
  }

  if (!profile?.name) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <Card className="max-w-md w-full mx-4 shadow-2xl border-none p-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black tracking-tight">Profile Incomplete</h2>
            <p className="text-slate-500 text-sm">We need your basic career data to build your professional Resolyn profile before we can generate a CV.</p>
          </div>
          <Button asChild size="lg" className="w-full brand-gradient">
            <Link href="/profile">Set Up Career Profile</Link>
          </Button>
        </Card>
      </div>
    )
  }

  const renderVisualTemplate = () => {
    if (!profile) return null
    
    const displayProfile = optimizedData ? { ...profile, summary: optimizedData.optimizedSummary } : profile
    const displayProjects = optimizedData ? optimizedData.optimizedProjects : allProjects.filter(p => selectedProjectIds.includes(p.id))
    const displayExperiences = optimizedData ? optimizedData.optimizedExperiences : allExperiences.filter(e => selectedExperienceIds.includes(e.id))
    const displaySkills = optimizedData ? optimizedData.optimizedSkills : skills

    const props = {
      profile: displayProfile,
      projects: displayProjects,
      experiences: displayExperiences,
      education,
      skills: displaySkills,
      additional: additionalData
    }

    if (viewMode === "ats") return <Page><AtsTemplate {...props} /></Page>

    switch(cvStyle) {
      case "Minimal": return <Page><MinimalTemplate {...props} /></Page>
      case "Developer": return <Page><DeveloperTemplate {...props} /></Page>
      case "Executive": return <Page><ExecutiveTemplate {...props} /></Page>
      case "Freelancer": return <Page><FreelancerTemplate {...props} /></Page>
      default: return <Page><DeveloperTemplate {...props} /></Page>
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background font-body print:block print:h-auto print:overflow-visible">
      {/* LEFT: EDITOR PANEL */}
      <aside className="w-[380px] flex flex-col border-r bg-white z-10 print:hidden shrink-0">
        <div className="p-6 border-b flex items-center justify-between bg-white sticky top-0 z-20">
          <div className="space-y-0.5">
            <h1 className="text-xl font-black tracking-tight brand-text-gradient">Resolyn Editor</h1>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Configuration Engine</p>
          </div>
          <Button 
            onClick={handleRunOptimization} 
            disabled={generating}
            size="sm"
            className="brand-gradient text-white font-bold shadow-lg shadow-indigo-500/10"
          >
            {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3 mr-2" />}
            {generating ? "AI Thinking..." : "Optimize"}
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6 space-y-8 pb-20">
            {/* AI Insights Card */}
            {optimizedData && (
              <div className="space-y-4">
                <Card className="border-accent/30 bg-accent/5 overflow-hidden">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-accent">ATS Match Score</span>
                      <span className="text-xl font-black text-accent">{optimizedData.matchScore}%</span>
                    </div>
                    <Progress value={optimizedData.matchScore} className="h-1.5 bg-accent/20" />
                  </CardHeader>
                  <CardContent className="p-4 pt-4 space-y-6">
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Monitor className="h-3 w-3" /> Keyword Match
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {optimizedData.matchedKeywords?.slice(0, 8).map((kw: string, i: number) => (
                          <div key={i} className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold border border-green-100">
                            <CheckCircle2 className="h-2.5 w-2.5" /> {kw}
                          </div>
                        ))}
                        {optimizedData.missingKeywords?.slice(0, 5).map((kw: string, i: number) => (
                          <div key={i} className="flex items-center gap-1 bg-red-50 text-red-700 px-2 py-0.5 rounded text-[10px] font-bold border border-red-100">
                            <XCircle className="h-2.5 w-2.5" /> {kw}
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator className="opacity-10" />

                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <Lightbulb className="h-3 w-3" /> Improvement Gaps
                      </h4>
                      <ul className="space-y-2">
                        {optimizedData.improvementSuggestions?.slice(0, 3).map((suggestion: string, i: number) => (
                          <li key={i} className="text-[11px] text-slate-600 flex gap-2 leading-relaxed">
                            <span className="text-accent font-black">•</span> {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Target Role Selector */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                <Label className="text-xs font-black uppercase tracking-widest">Target Objective</Label>
              </div>
              <Select value={targetRole} onValueChange={setTargetRole}>
                <SelectTrigger className="h-11 bg-slate-50 border-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TARGET_ROLES.map(role => (
                    <SelectItem key={role} value={role}>{role}</SelectItem>
                  ))}
                  <SelectItem value="custom">-- Custom Role --</SelectItem>
                </SelectContent>
              </Select>
              {targetRole === "custom" && (
                <Input 
                  placeholder="e.g. Senior ML Engineer" 
                  value={customTargetRole} 
                  onChange={e => setCustomTargetRole(e.target.value)} 
                  className="bg-slate-50"
                />
              )}
            </div>

            <Separator className="opacity-50" />

            {/* AI Optimization Toggle */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="job-match" className="text-xs font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer">
                  <FileSearch className="h-4 w-4 text-accent" /> Tailor to Job Description
                </Label>
                <Checkbox 
                  id="job-match" 
                  checked={showJobMatching} 
                  onCheckedChange={(checked) => setShowJobMatching(!!checked)} 
                />
              </div>
              {showJobMatching && (
                <Textarea 
                  placeholder="Paste job posting here to extract keywords and align your achievements..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="min-h-[120px] bg-slate-50 text-[11px] leading-relaxed"
                />
              )}
            </div>

            <Separator className="opacity-50" />

            {/* Template Style */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Layout className="h-4 w-4 text-primary" />
                <Label className="text-xs font-black uppercase tracking-widest">Visual Style</Label>
              </div>
              <RadioGroup value={cvStyle} onValueChange={(v: CVStyle) => setCvStyle(v)} className="grid grid-cols-2 gap-2">
                {[
                  { id: "Minimal", icon: FileText },
                  { id: "Developer", icon: Cpu },
                  { id: "Executive", icon: TrendingUp },
                  { id: "Freelancer", icon: Heart }
                ].map((style) => (
                  <div 
                    key={style.id} 
                    onClick={() => setCvStyle(style.id as CVStyle)}
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all cursor-pointer gap-2 group",
                      cvStyle === style.id 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "border-slate-100 bg-white hover:border-slate-200 text-slate-400"
                    )}
                  >
                    <style.icon className="h-5 w-5" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">{style.id}</span>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <Separator className="opacity-50" />

            {/* Selection Toggles */}
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><Layers className="h-4 w-4 text-primary" /> Experiences</Label>
                   <span className="text-[10px] text-muted-foreground font-bold">{selectedExperienceIds.length}/{allExperiences.length}</span>
                </div>
                <div className="space-y-2">
                  {allExperiences.map(exp => (
                    <div key={exp.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => toggleExperience(exp.id)}>
                      <Checkbox checked={selectedExperienceIds.includes(exp.id)} className="mt-1" />
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold leading-none">{exp.role}</p>
                        <p className="text-[10px] text-muted-foreground font-medium">{exp.company}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /> Strategic Projects</Label>
                   <span className="text-[10px] text-muted-foreground font-bold">{selectedProjectIds.length}/{allProjects.length}</span>
                </div>
                <div className="space-y-2">
                  {allProjects.map(proj => (
                    <div key={proj.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => toggleProject(proj.id)}>
                      <Checkbox checked={selectedProjectIds.includes(proj.id)} className="mt-1" />
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold leading-none">{proj.name}</p>
                        <p className="text-[10px] text-muted-foreground font-medium">{proj.techStack}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </aside>

      {/* RIGHT: PREVIEW WORKSPACE */}
      <main className="flex-1 flex flex-col bg-slate-100 overflow-hidden relative print:bg-white print:overflow-visible">
        <header className="h-16 bg-white border-b px-8 flex items-center justify-between z-10 print:hidden shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              {[
                { id: "visual", label: "Visual", icon: Monitor },
                { id: "ats", label: "ATS", icon: ShieldCheck },
                { id: "markdown", label: "Markdown", icon: FileText }
              ].map((mode) => (
                <button 
                  key={mode.id}
                  onClick={() => setViewMode(mode.id as ViewMode)}
                  className={cn(
                    "px-4 py-1.5 rounded-md text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                    viewMode === mode.id 
                      ? "bg-white text-primary shadow-sm" 
                      : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  <mode.icon className="h-3.5 w-3.5" />
                  {mode.label}
                </button>
              ))}
            </div>

            <Separator orientation="vertical" className="h-8" />

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" onClick={handleZoomOut}><ZoomOut className="h-4 w-4" /></Button>
              <div className="w-12 text-center text-[11px] font-black text-slate-600">{Math.round(zoom * 100)}%</div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" onClick={handleZoomIn}><ZoomIn className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400" onClick={resetZoom}><RotateCcw className="h-3 w-3" /></Button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {viewMode === "markdown" && optimizedData && (
              <Button variant="outline" size="sm" onClick={handleCopyMarkdown} className="font-bold border-slate-200">
                {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                Copy Raw
              </Button>
            )}
            <Button onClick={handleDownload} className="bg-slate-900 text-white font-black uppercase tracking-widest text-[11px] px-6">
              <Download className="h-3.5 w-3.5 mr-2" /> Export PDF
            </Button>
          </div>
        </header>

        <DocumentViewer zoom={zoom} viewMode={viewMode}>
           {viewMode === "markdown" ? (
             <div className="bg-white rounded-2xl shadow-xl p-16 prose prose-slate max-w-none whitespace-pre-wrap font-mono text-sm text-slate-600 w-[1000px] overflow-visible">
               {optimizedData?.markdownContent || "# Optimization Required\n\nClick the 'Optimize' button in the left panel to generate your professional narrative."}
             </div>
           ) : (
             renderVisualTemplate()
           )}

           {generating && (
              <div className="fixed inset-0 lg:ml-[380px] bg-slate-100/60 backdrop-blur-[2px] z-20 flex items-center justify-center rounded-sm transition-opacity duration-300">
                <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl border flex flex-col items-center gap-8 text-center max-w-sm">
                  <div className="relative">
                    <div className={cn(
                      "h-20 w-20 rounded-full border-4 border-slate-100 border-t-primary animate-spin",
                      jobStatus === 'failed' && "border-red-500 border-t-red-500 animate-none",
                      jobStatus === 'completed' && "border-green-500 border-t-green-500 animate-none"
                    )} />
                    {jobStatus === 'pending' && <Clock className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-primary animate-pulse" />}
                    {jobStatus === 'processing' && <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-primary animate-pulse" />}
                    {jobStatus === 'failed' && <XCircle className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-red-500" />}
                    {jobStatus === 'completed' && <CheckCircle2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-green-500" />}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black tracking-tight uppercase">
                      {jobStatus === 'pending' && "Job Pending"}
                      {jobStatus === 'processing' && "AI Processing"}
                      {jobStatus === 'completed' && "Optimization Ready"}
                      {jobStatus === 'failed' && "Job Failed"}
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed font-medium">
                      {jobStatus === 'pending' && "Waiting for infrastructure resources..."}
                      {jobStatus === 'processing' && "Synthesizing professional achievements and matching job context..."}
                      {jobStatus === 'failed' && "An error occurred during the optimization process."}
                    </p>
                    
                    {jobStatus === 'processing' && (
                      <div className="pt-4 space-y-2">
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                           <span>Estimated time</span>
                           <span className="text-primary">{estimatedTime} seconds</span>
                        </div>
                        <Progress value={((6 - estimatedTime) / 6) * 100} className="h-1 bg-slate-100" />
                      </div>
                    )}
                    
                    <div className="pt-2 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <div className={cn("h-1.5 w-1.5 rounded-full", jobStatus === 'processing' ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
                      Status: <span className="text-slate-900">{jobStatus || "Submitting"}</span>
                    </div>
                  </div>
                </div>
              </div>
           )}
        </DocumentViewer>
      </main>
    </div>
  )
}
