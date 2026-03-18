"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { 
  getProjects, getProfile, getEducation, getSkills, getWorkExperience,
  getCertifications, getLanguages, getAwards, getVolunteerWork, getPublications,
  createAIJob, getAIJob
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
  Sparkles, 
  Target, 
  Layout, 
  ShieldCheck, 
  ZoomIn, 
  ZoomOut, 
  Layers,
  FileText,
  Monitor,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Download,
  Heart,
  TrendingUp,
  Cpu,
  BrainCircuit,
  Zap,
  Briefcase,
  Search,
  History,
  XCircle,
  Activity,
  BarChart3,
  Lightbulb,
  Rocket,
  ArrowRight,
  Linkedin,
  Info
} from "lucide-react"
import { extractLinkedInJob } from "@/ai/flows/ai-linkedin-extractor"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { MinimalTemplate, DeveloperTemplate, ExecutiveTemplate, FreelancerTemplate, AtsTemplate } from "@/components/templates/cv-templates"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type CVStyle = "Minimal" | "Developer" | "Executive" | "Freelancer"
type ViewMode = "visual" | "markdown" | "ats"

const ROLE_BUCKETS = {
  "Engineering & Development": [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Mobile Engineer (iOS/Android)",
    "Systems Architect",
    "DevOps Engineer",
    "Cloud Engineer",
    "Security Engineer"
  ],
  "Data & Artificial Intelligence": [
    "AI Specialist / Machine Learning Engineer",
    "Data Scientist",
    "Data Engineer",
    "Data Analyst",
    "NLP (Natural Language Processing) Engineer"
  ],
  "Creative & Video Production": [
    "Video Editor (Post-Production Specialist)",
    "Motion Designer (Animations & VFX)",
    "Videographer (Shooting & Editing)",
    "Colorist (Color Grading Specialist)",
    "Video Producer (Project Oversight)",
    "Multimedia Artist"
  ],
  "Marketing & Social Media": [
    "Social Media Manager (Platform Strategy)",
    "Content Creator (Digital Assets)",
    "Community Manager (Audience Engagement)",
    "Social Media Strategist (Growth & Analytics)",
    "Influencer Marketing Manager",
    "UGC (User-Generated Content) Creator"
  ],
  "Product & Design": [
    "Product Manager (PM)",
    "UI/UX Designer",
    "Product Designer",
    "Technical Program Manager (TPM)",
    "QA Engineer / SDET"
  ]
}

const ALL_ROLES = Object.values(ROLE_BUCKETS).flat()

function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="cv-page shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-sm mb-6 lg:mb-12 overflow-visible print:shadow-none print:m-0 print:rounded-none bg-white">
      {children}
    </div>
  )
}

function DocumentViewer({ children, zoom, viewMode }: { children: React.ReactNode, zoom: number, viewMode: string }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-12 flex flex-col items-center scroll-smooth print:p-0 print:overflow-visible bg-slate-100/50">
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
  const isMobile = useIsMobile()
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
  const [targetRole, setTargetRole] = useState<string>(ALL_ROLES[0])
  const [roleSearch, setRoleSearch] = useState("")
  const [jobDescription, setJobDescription] = useState("")
  const [linkedinUrl, setLinkedinUrl] = useState("")
  const [showJobMatching, setShowJobMatching] = useState(false)
  const [showEditorMobile, setShowEditorMobile] = useState(false)
  
  const [generating, setGenerating] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [cooldown, setCooldown] = useState(false)
  const [loading, setLoading] = useState(true)
  const [optimizedData, setOptimizedData] = useState<any>(null)
  const [viewMode, setViewMode] = useState<ViewMode>("visual")
  const [zoom, setZoom] = useState(0.85)
  const { toast } = useToast()

  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isMobile) setZoom(0.4)
    else setZoom(0.85)
  }, [isMobile])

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

  const filteredBuckets = useMemo(() => {
    if (!roleSearch) return ROLE_BUCKETS
    const result: Record<string, string[]> = {}
    Object.entries(ROLE_BUCKETS).forEach(([category, roles]) => {
      const matches = roles.filter(role => 
        role.toLowerCase().includes(roleSearch.toLowerCase())
      )
      if (matches.length > 0) result[category] = matches
    })
    return result
  }, [roleSearch])

  const pollJobStatus = async (id: string) => {
    try {
      const job = await getAIJob(id)
      if (!job) return

      setJobStatus(job.status)

      if (job.status === 'completed' && job.result) {
        setOptimizedData(job.result)
        setGenerating(false)
        setJobStatus(null)
        setCooldown(true)
        setTimeout(() => setCooldown(false), 5000)
        
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Tailoring complete", description: "Your profile has been matched to the JD." })
      } else if (job.status === 'failed') {
        setGenerating(false)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Optimization failed", variant: "destructive", description: job.error || "AI is busy." })
      }
    } catch (error: any) {
      console.error("Polling error:", error?.message || error)
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current)
        pollingInterval.current = null
      }
      setGenerating(false)
      setJobStatus(null)
    }
  }

  const handleLinkedInExtract = async () => {
    if (!linkedinUrl.trim() || extracting) return
    
    setExtracting(true)
    try {
      const result = await extractLinkedInJob(linkedinUrl)
      setJobDescription(result.description)
      setTargetRole(result.job_title)
      setShowJobMatching(true)
      
      toast({ 
        title: "Magic Extraction Successful", 
        description: `Extracted ${result.job_title} at ${result.company}.` 
      })
    } catch (error: any) {
      toast({ title: "Extraction Failed", variant: "destructive", description: error.message })
    } finally {
      setExtracting(false)
    }
  }

  const handleRunOptimization = async () => {
    if (!profile?.name || generating || cooldown) return
    
    setGenerating(true)
    setJobStatus('pending')
    try {
      const payload = {
        targetRole: targetRole,
        jobDescription: showJobMatching ? jobDescription : undefined,
        selectedProjectIds,
        selectedExperienceIds,
        outputFormat: "CV",
        style: cvStyle
      }

      const jobId = await createAIJob('cv_optimization', payload)
      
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

      toast({ title: `AI Matching Started` })
      if (isMobile) setShowEditorMobile(false)
    } catch (error: any) {
      setGenerating(false)
      setJobStatus(null)
      toast({ title: "Submission Failed", variant: "destructive", description: error instanceof Error ? error.message : "AI is busy." })
    }
  }

  const handleDownload = () => { window.print() }
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 1.5))
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.2))

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  const renderVisualTemplate = () => {
    if (!profile) return null
    
    const displayProfile = optimizedData ? { ...profile, summary: optimizedData.optimizedSummary } : profile
    const displayProjects = optimizedData ? optimizedData.optimizedProjects : allProjects.filter(p => selectedProjectIds.includes(p.id))
    const displayExperiences = optimizedData ? optimizedData.optimizedExperiences : allExperiences.filter(e => selectedExperienceIds.includes(e.id))
    const displaySkills = optimizedData ? optimizedData.optimizedSkills : skills
    const displayGrowthHighlights = optimizedData ? optimizedData.growthHighlights : []

    const props = {
      profile: displayProfile,
      projects: displayProjects,
      experiences: displayExperiences,
      education,
      skills: displaySkills,
      growthHighlights: displayGrowthHighlights,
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
    <div className="flex flex-col lg:flex-row h-screen overflow-hidden bg-background font-body print:block print:h-auto print:overflow-visible">
      <aside className={cn(
        "lg:w-[400px] flex flex-col border-r bg-white z-20 print:hidden shrink-0 transition-all duration-300",
        isMobile && !showEditorMobile ? "h-14 overflow-hidden" : "h-auto lg:h-full"
      )}>
        <div className="p-4 lg:p-6 border-b flex items-center justify-between bg-white sticky top-0 z-20">
          <div className="space-y-0.5">
            <h1 className="text-lg lg:text-xl font-black tracking-tight brand-text-gradient flex items-center gap-2">
              AI Tailoring
              {isMobile && (
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowEditorMobile(!showEditorMobile)}>
                  {showEditorMobile ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              )}
            </h1>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button onClick={handleRunOptimization} disabled={generating || (showJobMatching && !jobDescription.trim())} size="sm" className="brand-gradient text-white font-bold h-9">
                {generating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3 mr-2" />}
                {generating ? "Thinking..." : "Tailor CV"}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Execute the 7-Step Tailoring Pipeline to match your profile to the job requirements.</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6 space-y-8 pb-20">
            {optimizedData && (
              <section className="space-y-6 animate-in fade-in slide-in-from-top-4">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                  <BarChart3 className="h-3.5 w-3.5" /> Job Match Dashboard
                </div>
                
                <Card className="border-indigo-200 bg-indigo-50/10 overflow-hidden shadow-sm">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Match Score</p>
                        <span className="text-4xl font-black text-indigo-600">{optimizedData.matchScore}%</span>
                      </div>
                      <div className="p-2 bg-white rounded-xl shadow-sm border border-indigo-100">
                        <Zap className="h-6 w-6 text-indigo-500" />
                      </div>
                    </div>
                    <Progress value={optimizedData.matchScore} className="h-2 bg-indigo-100" />
                  </CardHeader>
                  <CardContent className="p-4 pt-4 space-y-4">
                    {[
                      { label: 'Skills Match', value: optimizedData.scoreBreakdown?.skills || 0 },
                      { label: 'Experience Match', value: optimizedData.scoreBreakdown?.experience || 0 },
                      { label: 'Tools Match', value: optimizedData.scoreBreakdown?.tools || 0 }
                    ].map((item) => (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-500 tracking-tighter">
                          <span>{item.label}</span>
                          <span className="font-mono text-indigo-600">{item.value}%</span>
                        </div>
                        <Progress value={item.value} className="h-1 bg-slate-100" />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="border-primary/20 bg-primary/5 overflow-hidden shadow-sm">
                  <CardContent className="p-4 space-y-6 pt-4">
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3 text-green-500" /> Matched Skills
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {optimizedData.matchedKeywords?.map((kw: string, i: number) => (
                          <span key={i} className="text-[9px] font-bold px-2 py-0.5 rounded bg-green-50 text-green-700 border border-green-100">{kw}</span>
                        ))}
                      </div>
                    </div>

                    {optimizedData.missingKeywords && optimizedData.missingKeywords.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-red-500 flex items-center gap-2">
                          <XCircle className="h-3 w-3" /> Missing Skills (Gaps)
                        </h4>
                        <div className="space-y-1.5">
                          {optimizedData.missingKeywords.slice(0, 6).map((kw: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
                              <div className="h-1 w-1 rounded-full bg-red-400" />
                              {kw}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {optimizedData.improvementSuggestions && (
                  <Card className="border-indigo-900 bg-indigo-900 text-white overflow-hidden shadow-xl">
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-300">
                        <Lightbulb className="h-3.5 w-3.5" /> Strategic Learning Path
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-2 space-y-3">
                      {optimizedData.improvementSuggestions.map((suggestion: string, i: number) => (
                        <div key={i} className="flex gap-3 items-start group">
                          <div className="h-5 w-5 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-10px font-black text-indigo-300">{i + 1}</span>
                          </div>
                          <p className="text-xs font-medium leading-relaxed text-indigo-100 group-hover:text-white transition-colors">{suggestion}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {optimizedData.suggestedBridgeProjects && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                      <Rocket className="h-3.5 w-3.5" /> Bridge Project Ideas
                    </div>
                    {optimizedData.suggestedBridgeProjects.map((proj: any, i: number) => (
                      <Card key={i} className="border-slate-200 bg-white hover:border-primary/30 transition-all group cursor-default">
                        <CardContent className="p-4 space-y-2">
                          <div className="flex justify-between items-start gap-2">
                            <h5 className="text-[11px] font-black uppercase tracking-tight text-slate-900 group-hover:text-primary transition-colors">{proj.title}</h5>
                            <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-100">{proj.difficulty}</Badge>
                          </div>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-medium italic">
                            {proj.description}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            )}

            <div className="space-y-4 p-4 rounded-2xl bg-indigo-900 text-white shadow-lg ring-4 ring-indigo-500/10">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><Linkedin className="h-4 w-4" /> LinkedIn Magic Link</Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3 w-3 text-indigo-300 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Paste any job URL to automatically scrape the description and extract ATS keywords.</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <p className="text-[8px] text-indigo-300 font-bold uppercase tracking-widest">Step 1: Scrape & Structure</p>
                </div>
                <Badge className="bg-indigo-500/20 text-indigo-300 border-none text-[8px] font-black uppercase">Alpha</Badge>
              </div>
              <div className="flex gap-2">
                <input type="text" placeholder="Paste LinkedIn Job URL..." value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className="bg-white/10 border-white/20 text-white placeholder:text-white/30 h-10 text-xs focus:ring-indigo-500/20 rounded-md w-full px-3" />
                <Button variant="outline" onClick={handleLinkedInExtract} disabled={extracting || !linkedinUrl.includes('linkedin.com/jobs')} className="h-10 border-white/20 hover:bg-white/10 text-white shrink-0">
                  {extracting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" /> Target Role
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3.5 w-3.5 text-slate-300 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Tell the AI exactly what position you're aiming for to anchor the Summary and Career Narrative.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input 
                      placeholder="Search roles (e.g. Video)..." 
                      value={roleSearch}
                      onChange={(e) => setRoleSearch(e.target.value)}
                      className="pl-9 h-10 text-xs bg-slate-50 border-slate-200"
                    />
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm">
                    <ScrollArea className="h-[240px]">
                      <div className="p-2 space-y-4">
                        {Object.keys(filteredBuckets).length > 0 ? (
                          Object.entries(filteredBuckets).map(([category, roles]) => (
                            <div key={category} className="space-y-1.5">
                              <h4 className="px-2 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 bg-slate-50/50 rounded-lg">{category}</h4>
                              <div className="space-y-0.5">
                                {roles.map(role => (
                                  <button
                                    key={role}
                                    onClick={() => setTargetRole(role)}
                                    className={cn(
                                      "w-full text-left px-2.5 py-2 rounded-xl text-[11px] font-bold transition-all",
                                      targetRole === role 
                                        ? "bg-primary text-white shadow-md shadow-primary/20" 
                                        : "hover:bg-slate-50 text-slate-600"
                                    )}
                                  >
                                    {role}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="py-10 text-center space-y-2">
                            <Search className="h-6 w-6 text-slate-200 mx-auto" />
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">No roles found</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><Zap className="h-4 w-4 text-primary" /> Step 2: Extract Req</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3 w-3 text-slate-300 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Manual mode: Paste any text JD here to optimize your CV for its specific keywords.</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <p className="text-[9px] text-muted-foreground font-bold uppercase">Extract keywords from JD</p>
                  </div>
                  <Switch checked={showJobMatching} onCheckedChange={setShowJobMatching} />
                </div>
                {showJobMatching && (
                  <div className="pt-2 space-y-2 animate-in fade-in slide-in-from-top-2">
                    <Textarea placeholder="Paste the job description here to optimize..." className="min-h-[150px] text-xs bg-white border-slate-200" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2"><Layout className="h-4 w-4 text-primary" /><Label className="text-xs font-black uppercase tracking-widest">Visual Template</Label></div>
              <RadioGroup value={cvStyle} onValueChange={(v: CVStyle) => setCvStyle(v)} className="grid grid-cols-2 gap-2">
                {[
                  { id: "Minimal", icon: FileText, desc: "Sleek, black & white layout for corporate roles." },
                  { id: "Developer", icon: Cpu, desc: "Monospace font and grid layout for tech engineers." },
                  { id: "Executive", icon: TrendingUp, desc: "High-contrast, bold design for leadership positions." },
                  { id: "Freelancer", icon: Heart, desc: "Modern, cyan-cyan gradient accents for creatives." }
                ].map((style) => (
                  <Tooltip key={style.id}>
                    <TooltipTrigger asChild>
                      <div onClick={() => setCvStyle(style.id as CVStyle)} className={cn("flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all cursor-pointer gap-2", cvStyle === style.id ? "border-primary bg-primary/5 text-primary shadow-sm" : "border-slate-100 bg-white hover:border-slate-200 text-slate-400")}>
                        <style.icon className="h-5 w-5" /><span className="text-[10px] font-black uppercase tracking-tighter">{style.id}</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{style.desc}</p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between"><Label className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><Layers className="h-4 w-4 text-primary" /> Include Experiences</Label><span className="text-[10px] text-muted-foreground font-bold">{selectedExperienceIds.length}/{allExperiences.length}</span></div>
                <div className="space-y-2">
                  {allExperiences.map(exp => (
                    <div key={exp.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => { setSelectedExperienceIds(prev => prev.includes(exp.id) ? prev.filter(p => p !== exp.id) : [...prev, exp.id]) }}>
                      <Checkbox checked={selectedExperienceIds.includes(exp.id)} className="mt-1" />
                      <div className="space-y-0.5"><p className="text-[11px] font-bold leading-none">{exp.role}</p><p className="text-[10px] text-muted-foreground font-medium">{exp.company}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </aside>

      <main className="flex-1 flex flex-col bg-slate-100 overflow-hidden relative print:bg-white print:overflow-visible">
        <header className="h-14 lg:h-16 bg-white border-b px-4 lg:px-8 flex items-center justify-between z-10 print:hidden shrink-0">
          <div className="flex items-center gap-2 lg:gap-6">
            <div className="flex bg-slate-100 p-1 rounded-lg">
              {[ 
                { id: "visual", label: "Visual", icon: Monitor, tip: "High-fidelity template for human recruiters." }, 
                { id: "ats", label: "ATS", icon: ShieldCheck, tip: "Machine-readable single-column for recruitment algorithms." } 
              ].map((mode) => (
                <Tooltip key={mode.id}>
                  <TooltipTrigger asChild>
                    <button onClick={() => setViewMode(mode.id as ViewMode)} className={cn("px-2 lg:px-4 py-1 rounded-md text-[10px] lg:text-[11px] font-black uppercase tracking-widest transition-all flex items-center gap-1 lg:gap-2", viewMode === mode.id ? "bg-white text-primary shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                      <mode.icon className="h-3 w-3 lg:h-3.5 lg:w-3.5" /><span className="hidden sm:inline">{mode.label}</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{mode.tip}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
            <Separator orientation="vertical" className="h-8 hidden md:block" />
            {!isMobile && (
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" onClick={handleZoomOut}><ZoomOut className="h-4 w-4" /></Button>
                <div className="w-12 text-center text-[11px] font-black text-slate-600">{Math.round(zoom * 100)}%</div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" onClick={handleZoomIn}><ZoomIn className="h-4 w-4" /></Button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleDownload} className="bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] lg:text-[11px] px-3 lg:px-6 h-9"><Download className="h-3.5 w-3.5 lg:mr-2" /> <span className="hidden lg:inline">Export PDF</span></Button>
          </div>
        </header>

        <DocumentViewer zoom={zoom} viewMode={viewMode}>
           {renderVisualTemplate()}
           {(generating || extracting) && (
              <div className="fixed inset-0 lg:ml-[400px] bg-slate-100/60 backdrop-blur-[2px] z-20 flex items-center justify-center transition-opacity duration-300">
                <div className="bg-white p-8 lg:p-12 rounded-[2rem] shadow-2xl border flex flex-col items-center gap-6 lg:gap-8 text-center max-w-[280px] lg:max-w-sm mx-4">
                  <div className="relative">
                    <div className={cn("h-16 w-16 lg:h-20 lg:w-20 rounded-full border-4 border-slate-100 border-t-primary animate-spin", jobStatus === 'failed' && "border-red-500 border-t-red-500 animate-none", jobStatus === 'completed' && "border-green-500 border-t-green-500 animate-none")} />
                    {(jobStatus === 'pending' || extracting) && <Clock className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 lg:h-8 w-6 lg:w-8 text-primary animate-pulse" />}
                    {jobStatus === 'processing' && <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 lg:h-8 w-6 lg:w-8 text-primary animate-pulse" />}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg lg:text-xl font-black tracking-tight uppercase">
                      {extracting ? "Magic Extraction..." : jobStatus === 'pending' ? "Queuing Pipeline" : "Optimizing CV for job..."}
                    </h3>
                    <p className="text-xs lg:sm text-slate-500 leading-relaxed font-medium">
                      {extracting ? "Scraping Job Requirements…" : jobStatus === 'pending' ? "Initializing background worker..." : "Analyzing Career Knowledge Graph and identifying skill gaps…"}
                    </p>
                  </div>
                </div>
              </div>
           )}
        </DocumentViewer>
      </main>
    </div>
  )
}
