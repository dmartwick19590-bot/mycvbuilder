
"use client"

import { useState, useEffect } from "react"
import { 
  getProjects, getProfile, getEducation, getSkills, getWorkExperience,
  getCertifications, getLanguages, getAwards, getVolunteerWork, getPublications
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
import { Wand2, Loader2, Copy, Check, AlertCircle, Sparkles, Target, Layout, FileSearch, Lightbulb, Download, ShieldCheck, Cpu, TrendingUp, Heart, ZoomIn, ZoomOut, RotateCcw } from "lucide-react"
import { aiCvPortfolioGeneration, AiCvPortfolioGenerationOutput } from "@/ai/flows/ai-cv-portfolio-generation"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { MinimalTemplate, DeveloperTemplate, ExecutiveTemplate, FreelancerTemplate, AtsTemplate } from "@/components/templates/cv-templates"

type CVStyle = "Minimal" | "Developer" | "Executive" | "Freelancer"
type ViewMode = "visual" | "markdown" | "ats"

const TARGET_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Freelancer",
  "Product Engineer"
]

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
  const [optimizedData, setOptimizedData] = useState<AiCvPortfolioGenerationOutput | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>("visual")
  const [copied, setCopied] = useState(false)
  const [zoom, setZoom] = useState(0.9)
  const { toast } = useToast()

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
    
    const selectedProjects = allProjects.filter(p => selectedProjectIds.includes(p.id))
    const selectedExperiences = allExperiences.filter(e => selectedExperienceIds.includes(e.id))
    
    setGenerating(true)
    try {
      const finalTarget = customTargetRole || targetRole
      const result = await aiCvPortfolioGeneration({
        userName: profile.name,
        userRole: profile.title,
        targetRole: finalTarget,
        jobDescription: showJobMatching ? jobDescription : undefined,
        yearsExperience: profile.yearsExperience,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        linkedin: profile.linkedin,
        website: profile.website,
        github: profile.github,
        summary: profile.summary,
        experiences: selectedExperiences,
        projects: selectedProjects,
        education,
        skills,
        outputFormat: "CV",
        style: cvStyle
      })
      
      setOptimizedData(result)
      toast({ 
        title: `Optimized for ${finalTarget}`, 
        description: showJobMatching ? "CV tailored and match score calculated." : "Skills and achievements have been re-prioritized." 
      })
    } catch (error) {
      toast({ title: "Optimization Failed", variant: "destructive" })
    } finally {
      setGenerating(false)
    }
  }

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
  const resetZoom = () => setZoom(0.9)

  if (loading) {
    return (
      <div className="container mx-auto p-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!profile?.name) {
    return (
      <div className="container mx-auto max-w-2xl p-20 flex flex-col items-center text-center space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle>Profile Setup Required</AlertTitle>
          <AlertDescription>We need your basic career data to generate a professional CV.</AlertDescription>
        </Alert>
        <Button asChild size="lg"><Link href="/profile">Set Up Career Profile</Link></Button>
      </div>
    )
  }

  const renderVisualTemplate = () => {
    if (!profile) return null
    
    const displayProfile = optimizedData ? { ...profile, summary: optimizedData.optimizedSummary } : profile
    const displayProjects = optimizedData ? optimizedData.optimizedProjects : allProjects.filter(p => selectedProjectIds.includes(p.id))
    const displayExperiences = optimizedData ? optimizedData.optimizedExperiences : allExperiences.filter(e => selectedExperienceIds.includes(e.id))
    const displaySkills = optimizedData ? optimizedData.optimizedSkills : skills
    const displayServices = optimizedData?.suggestedServices

    const props = {
      profile: displayProfile,
      projects: displayProjects,
      experiences: displayExperiences,
      education,
      skills: displaySkills,
      services: displayServices,
      additional: additionalData
    }

    if (viewMode === "ats") return <AtsTemplate {...props} />

    switch(cvStyle) {
      case "Minimal": return <MinimalTemplate {...props} />
      case "Developer": return <DeveloperTemplate {...props} />
      case "Executive": return <ExecutiveTemplate {...props} />
      case "Freelancer": return <FreelancerTemplate {...props} />
      default: return <DeveloperTemplate {...props} />
    }
  }

  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-10 print:p-0 print:max-w-none">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 print:hidden">
        <div className="space-y-1">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground">CV Generator</h1>
          <p className="text-muted-foreground text-sm">One profile. Unlimited targeted applications.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleDownload} className="border-slate-200 hover:bg-slate-50">
            <Download className="h-4 w-4 mr-2" /> Export PDF
          </Button>
          <Button 
            onClick={handleRunOptimization} 
            disabled={generating}
            className="bg-primary hover:bg-primary/90 text-white font-bold px-8 shadow-lg shadow-primary/20"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Wand2 className="h-4 w-4 mr-2" />}
            Generate Targeted CV
          </Button>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-3 print:block">
        <aside className="lg:col-span-1 space-y-8 print:hidden">
          {/* AI Match Score Card */}
          {optimizedData && (
            <Card className="glass-card border-accent/20 bg-accent/5 animate-in fade-in slide-in-from-left-4 duration-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-headline flex items-center justify-between">
                  <span className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-accent" /> CV Match Score</span>
                  <span className="text-2xl font-black text-accent">{optimizedData.matchScore}%</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={optimizedData.matchScore} className="h-2 bg-slate-200" />
                <div className="space-y-3 pt-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Lightbulb className="h-3 w-3" /> Improvement Suggestions
                  </h4>
                  <ul className="space-y-2">
                    {optimizedData.improvementSuggestions.map((suggestion, i) => (
                      <li key={i} className="text-xs text-foreground/80 flex gap-2 leading-relaxed">
                        <span className="text-accent mt-1">•</span> {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Target Role & AI Matching */}
          <Card className="glass-card border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" /> Generate CV for:
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={targetRole} onValueChange={setTargetRole}>
                <SelectTrigger className="bg-background/50 border-slate-200 h-12">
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
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <Input 
                    placeholder="e.g. AI Engineer" 
                    value={customTargetRole} 
                    onChange={e => setCustomTargetRole(e.target.value)} 
                    className="bg-background/50 h-12"
                  />
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                   <Label htmlFor="job-matching-toggle" className="text-sm font-medium flex items-center gap-2 cursor-pointer">
                     <FileSearch className="h-4 w-4 text-accent" /> AI Job Matching
                   </Label>
                   <Checkbox 
                     id="job-matching-toggle" 
                     checked={showJobMatching} 
                     onCheckedChange={(checked) => setShowJobMatching(!!checked)} 
                   />
                </div>
                {showJobMatching && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Paste Job Description</Label>
                    <div className="relative">
                      <Textarea 
                        placeholder="Paste the job posting text here to extract keywords and optimize for ATS..."
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        className="min-h-[120px] bg-background/50 border-slate-200 text-xs leading-relaxed pb-8"
                      />
                      <div className="absolute bottom-2 right-2 flex items-center gap-1">
                        <span className="text-[8px] uppercase font-bold text-muted-foreground bg-slate-100 px-2 py-0.5 rounded">ATS Optimization ON</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Layout className="h-4 w-4 text-muted-foreground" /> Template Style
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={cvStyle} onValueChange={(v: CVStyle) => setCvStyle(v)} className="space-y-2">
                {[
                  { id: "Minimal", desc: "Clean ATS friendly", icon: ShieldCheck },
                  { id: "Developer", desc: "Best for engineers", icon: Cpu },
                  { id: "Executive", desc: "Leadership roles", icon: TrendingUp },
                  { id: "Freelancer", desc: "Client work focused", icon: Heart }
                ].map((style) => (
                  <div key={style.id} className="flex items-center space-x-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => setCvStyle(style.id as CVStyle)}>
                    <RadioGroupItem value={style.id} id={`style-${style.id.toLowerCase()}`} />
                    <Label htmlFor={`style-${style.id.toLowerCase()}`} className="cursor-pointer flex-1 flex items-start gap-3">
                      <style.icon className={`h-4 w-4 mt-0.5 ${cvStyle === style.id ? 'text-primary' : 'text-muted-foreground'}`} />
                      <div>
                        <p className="text-sm font-bold">{style.id} CV</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{style.desc}</p>
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-3"><CardTitle className="text-lg font-headline">Content Control</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Include Experience</Label>
                <div className="space-y-1">
                  {allExperiences.map((exp) => (
                    <div key={exp.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                      <Checkbox id={`exp-${exp.id}`} checked={selectedExperienceIds.includes(exp.id)} onCheckedChange={() => toggleExperience(exp.id)} />
                      <Label htmlFor={`exp-${exp.id}`} className="text-xs font-medium cursor-pointer flex-1 truncate">{exp.company}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Include Projects</Label>
                <div className="space-y-1">
                  {allProjects.map((project) => (
                    <div key={project.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                      <Checkbox id={`project-${project.id}`} checked={selectedProjectIds.includes(project.id)} onCheckedChange={() => toggleProject(project.id)} />
                      <Label htmlFor={`project-${project.id}`} className="text-xs font-medium cursor-pointer flex-1 truncate">{project.name}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>

        <main className="lg:col-span-2 space-y-6 print:w-full print:m-0">
          <div className="flex items-center justify-between print:hidden">
             <div className="flex gap-4 items-center">
               <h2 className="font-headline text-2xl font-bold">Preview</h2>
               <div className="flex bg-slate-100 p-1 rounded-md h-9">
                 <button 
                   onClick={() => setViewMode("visual")} 
                   className={`px-3 text-xs font-bold rounded-sm transition-all ${viewMode === "visual" ? "bg-white shadow-sm" : "opacity-50 text-slate-500"}`}
                 >
                   Visual
                 </button>
                 <button 
                   onClick={() => setViewMode("markdown")} 
                   className={`px-3 text-xs font-bold rounded-sm transition-all ${viewMode === "markdown" ? "bg-white shadow-sm" : "opacity-50 text-slate-500"}`}
                 >
                   Markdown
                 </button>
                 <button 
                   onClick={() => setViewMode("ats")} 
                   className={`px-3 text-xs font-bold rounded-sm transition-all ${viewMode === "ats" ? "bg-white shadow-sm" : "opacity-50 text-slate-500"}`}
                 >
                   ATS Version
                 </button>
               </div>

               {viewMode !== "markdown" && (
                 <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-md h-9">
                   <button onClick={handleZoomOut} className="p-1 hover:bg-white rounded-sm transition-all text-slate-500" title="Zoom Out">
                     <ZoomOut className="h-4 w-4" />
                   </button>
                   <span className="text-[10px] font-bold w-10 text-center text-slate-600">{Math.round(zoom * 100)}%</span>
                   <button onClick={handleZoomIn} className="p-1 hover:bg-white rounded-sm transition-all text-slate-500" title="Zoom In">
                     <ZoomIn className="h-4 w-4" />
                   </button>
                   <button onClick={resetZoom} className="p-1 hover:bg-white rounded-sm transition-all text-slate-500" title="Reset Zoom">
                     <RotateCcw className="h-4 w-4" />
                   </button>
                 </div>
               )}
             </div>
             {viewMode === "markdown" && optimizedData && (
               <Button variant="outline" size="sm" onClick={handleCopyMarkdown} className="text-xs h-8">
                 {copied ? <Check className="h-3 w-3 mr-2" /> : <Copy className="h-3 w-3 mr-2" />} Copy Markdown
               </Button>
             )}
          </div>

          <div className="h-[85vh] overflow-y-auto bg-slate-100/50 p-8 rounded-2xl border border-slate-200/60 relative print:border-none print:bg-white print:p-0 print:h-auto print:overflow-visible transition-all">
            {viewMode === "visual" || viewMode === "ats" ? (
              <div className="flex justify-center min-h-full">
                <div 
                  className="mx-auto w-full max-w-[800px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] bg-white rounded-sm transition-all duration-300 h-fit"
                  style={{ 
                    transform: `scale(${zoom})`,
                    transformOrigin: "top center"
                  }}
                >
                  {renderVisualTemplate()}
                </div>
              </div>
            ) : (
              <div className="p-12 h-full prose prose-slate max-w-none whitespace-pre-wrap font-mono text-sm print:hidden text-slate-600 bg-white shadow-inner rounded-xl overflow-y-auto">
                {optimizedData?.markdownContent || "Click 'Generate Targeted CV' to see the optimized content."}
              </div>
            )}

            {generating && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-20 print:hidden text-center rounded-2xl">
                <div className="flex flex-col items-center gap-6 p-10 bg-white border border-slate-200 rounded-3xl shadow-2xl">
                  <div className="relative">
                    <Loader2 className="h-16 w-16 animate-spin text-primary" />
                    <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-accent animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xl font-headline font-bold">AI Matching Engine</p>
                    <p className="text-sm text-slate-500 italic">
                      {showJobMatching 
                        ? "Extracting keywords, calculating match score, and re-prioritizing your career data..." 
                        : `Tailoring achievements and reordering skills for ${customTargetRole || targetRole}...`}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
