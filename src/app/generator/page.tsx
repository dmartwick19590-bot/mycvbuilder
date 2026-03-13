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
import { Wand2, Loader2, Copy, Check, AlertCircle, FileText, Briefcase, ShieldCheck, Cpu, TrendingUp, Heart, Download, Target, Sparkles, Layout } from "lucide-react"
import { aiCvPortfolioGeneration, AiCvPortfolioGenerationOutput } from "@/ai/flows/ai-cv-portfolio-generation"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { MinimalTemplate, DeveloperTemplate, ExecutiveTemplate, FreelancerTemplate } from "@/components/templates/cv-templates"

type CVStyle = "Minimal" | "Developer" | "Executive" | "Freelancer"

const TARGET_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Engineer",
  "Product Engineer",
  "Engineering Manager",
  "CTO / Tech Lead",
  "SaaS Architect",
  "Freelance Consultant",
  "DevOps Engineer"
]

export default function GeneratorPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [allProjects, setAllProjects] = useState<Project[]>([])
  const [allExperiences, setAllExperiences] = useState<WorkExperience[]>([])
  const [education, setEducation] = useState<Education[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([])
  const [selectedExperienceIds, setSelectedExperienceIds] = useState<string[]>([])
  
  const [cvStyle, setCvStyle] = useState<CVStyle>("Developer")
  const [targetRole, setTargetRole] = useState<string>(TARGET_ROLES[2])
  const [customTargetRole, setCustomTargetRole] = useState("")
  
  const [generating, setGenerating] = useState(false)
  const [optimizedData, setOptimizedData] = useState<AiCvPortfolioGenerationOutput | null>(null)
  const [viewMode, setViewMode] = useState<"visual" | "markdown">("visual")
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const additionalData = {
    certs: getCertifications(),
    langs: getLanguages(),
    awards: getAwards(),
    volunteers: getVolunteerWork(),
    publications: getPublications()
  }

  useEffect(() => {
    const prof = getProfile()
    const projects = getProjects()
    const experiences = getWorkExperience()
    const edu = getEducation()
    const sk = getSkills()
    
    setProfile(prof)
    setAllProjects(projects)
    setAllExperiences(experiences)
    setEducation(edu)
    setSkills(sk)
    
    setSelectedProjectIds(projects.map(p => p.id))
    setSelectedExperienceIds(experiences.map(e => e.id))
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
      toast({ title: `Optimized for ${finalTarget}`, description: "Skills and achievements have been re-prioritized." })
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
    
    // Use optimized data if available, otherwise fallback to raw selected data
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
      <header className="flex justify-between items-end print:hidden">
        <div className="space-y-1">
          <h1 className="font-headline text-4xl font-bold tracking-tight">CV Generator</h1>
          <p className="text-muted-foreground text-sm">One profile. Unlimited targeted applications.</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="secondary" 
            onClick={handleRunOptimization} 
            disabled={generating}
            className="bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20 shadow-lg shadow-accent/5"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
            Generate Targeted CV
          </Button>
          <Button variant="default" onClick={handleDownload} className="bg-primary hover:bg-primary/90">
            <Download className="h-4 w-4 mr-2" /> Export PDF
          </Button>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-3 print:block">
        <aside className="lg:col-span-1 space-y-8 print:hidden">
          {/* Targeted Optimization Section */}
          <Card className="glass-card border-accent/20 bg-accent/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10">
              <Target className="h-20 w-20" />
            </div>
            <CardHeader>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Target className="h-4 w-4 text-accent" /> Target Job Role
              </CardTitle>
              <CardDescription className="text-[10px] uppercase tracking-wider">AI will re-prioritize and rewrite your CV for this role</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Select value={targetRole} onValueChange={setTargetRole}>
                  <SelectTrigger className="bg-background/50 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TARGET_ROLES.map(role => (
                      <SelectItem key={role} value={role}>{role}</SelectItem>
                    ))}
                    <SelectItem value="custom">-- Custom Role --</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {targetRole === "custom" && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <Input 
                    placeholder="e.g. AI Engineer" 
                    value={customTargetRole} 
                    onChange={e => setCustomTargetRole(e.target.value)} 
                    className="bg-background/50"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Layout className="h-4 w-4 text-primary" /> Template Style
              </CardTitle>
              <CardDescription className="text-[10px] uppercase tracking-wider">Visual presentation layer</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={cvStyle} onValueChange={(v: CVStyle) => setCvStyle(v)} className="space-y-3">
                {[
                  { id: "Minimal", desc: "Clean ATS friendly", icon: ShieldCheck },
                  { id: "Developer", desc: "Code & Stack focused", icon: Cpu },
                  { id: "Executive", desc: "Impact & Leadership", icon: TrendingUp },
                  { id: "Freelancer", desc: "Services & Results", icon: Heart }
                ].map((style) => (
                  <div key={style.id} className="flex items-center space-x-3 p-3 rounded-lg border border-white/5 hover:bg-white/5 transition-colors group cursor-pointer" onClick={() => setCvStyle(style.id as CVStyle)}>
                    <RadioGroupItem value={style.id} id={`style-${style.id.toLowerCase()}`} />
                    <Label htmlFor={`style-${style.id.toLowerCase()}`} className="cursor-pointer flex-1 flex items-start gap-3">
                      <style.icon className={`h-4 w-4 mt-0.5 ${cvStyle === style.id ? 'text-primary' : 'text-muted-foreground'}`} />
                      <div>
                        <p className="text-sm font-bold">{style.id}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{style.desc}</p>
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader><CardTitle className="text-lg font-headline">Select Content</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Briefcase className="h-3 w-3" /> Work Experiences
                </Label>
                <div className="space-y-1">
                  {allExperiences.map((exp) => (
                    <div key={exp.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                      <Checkbox id={`exp-${exp.id}`} checked={selectedExperienceIds.includes(exp.id)} onCheckedChange={() => toggleExperience(exp.id)} />
                      <Label htmlFor={`exp-${exp.id}`} className="text-xs font-medium cursor-pointer flex-1 truncate">{exp.company}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <FileText className="h-3 w-3" /> Projects
                </Label>
                <div className="space-y-1">
                  {allProjects.map((project) => (
                    <div key={project.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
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
               <h2 className="font-headline text-2xl font-bold">Draft Preview</h2>
               <div className="flex bg-muted p-1 rounded-md h-9">
                 <button 
                   onClick={() => setViewMode("visual")} 
                   className={`px-3 text-xs font-bold rounded-sm transition-all ${viewMode === "visual" ? "bg-background shadow-sm" : "opacity-50"}`}
                 >
                   Visual
                 </button>
                 <button 
                   onClick={() => setViewMode("markdown")} 
                   className={`px-3 text-xs font-bold rounded-sm transition-all ${viewMode === "markdown" ? "bg-background shadow-sm" : "opacity-50"}`}
                 >
                   Markdown
                 </button>
               </div>
             </div>
             {viewMode === "markdown" && optimizedData && (
               <Button variant="outline" size="sm" onClick={handleCopyMarkdown}>
                 {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />} Copy Optimized Markdown
               </Button>
             )}
          </div>

          <div className="min-h-[800px] rounded-xl border border-white/5 bg-white/5 overflow-hidden relative print:border-none print:bg-white print:min-h-0 print:overflow-visible">
            {viewMode === "visual" ? (
              <div className="p-4 overflow-auto max-h-[1000px] print:p-0 print:max-h-none print:overflow-visible">
                {renderVisualTemplate()}
              </div>
            ) : (
              <div className="p-12 prose prose-invert max-w-none whitespace-pre-wrap font-mono text-sm print:hidden text-muted-foreground">
                {optimizedData?.markdownContent || "Click 'Generate Targeted CV' to see the optimized content."}
              </div>
            )}

            {generating && (
              <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center z-20 print:hidden text-center">
                <div className="flex flex-col items-center gap-6 p-10 bg-card border border-white/10 rounded-2xl shadow-2xl">
                  <div className="relative">
                    <Loader2 className="h-16 w-16 animate-spin text-primary" />
                    <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-accent animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xl font-headline font-bold">Targeted Optimization Engine</p>
                    <p className="text-sm text-muted-foreground italic">Tailoring achievements and reordering skills for <br/><span className="text-accent font-bold">{customTargetRole || targetRole}</span>...</p>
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
