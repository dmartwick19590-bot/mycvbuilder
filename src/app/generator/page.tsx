"use client"

import { useState, useEffect } from "react"
import { 
  getProjects, getProfile, getEducation, getSkills, getWorkExperience,
  getCertifications, getLanguages, getAwards, getVolunteerWork, getPublications
} from "@/lib/store"
import { Project, UserProfile, Education, Skill, WorkExperience } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Wand2, Loader2, Copy, Check, Linkedin, Globe, AlertCircle, FileText, Briefcase, User, ShieldCheck, Cpu, TrendingUp, Users, Heart } from "lucide-react"
import { aiCvPortfolioGeneration } from "@/ai/flows/ai-cv-portfolio-generation"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import Link from "next/link"

type CVStyle = "Minimal" | "Developer" | "Executive" | "Freelancer"

export default function GeneratorPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [allProjects, setAllProjects] = useState<Project[]>([])
  const [allExperiences, setAllExperiences] = useState<WorkExperience[]>([])
  const [education, setEducation] = useState<Education[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([])
  const [selectedExperienceIds, setSelectedExperienceIds] = useState<string[]>([])
  
  const [cvStyle, setCvStyle] = useState<CVStyle>("Developer")
  const [generating, setGenerating] = useState(false)
  const [content, setContent] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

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

  const handleGenerate = async (format: "CV" | "Portfolio" | "LinkedIn") => {
    if (!profile?.name) {
      toast({
        title: "Profile incomplete",
        description: "Please fill out your basic profile info first.",
        variant: "destructive"
      })
      return
    }

    const selectedProjects = allProjects.filter(p => selectedProjectIds.includes(p.id))
    const selectedExperiences = allExperiences.filter(e => selectedExperienceIds.includes(e.id))
    
    setGenerating(true)
    try {
      const result = await aiCvPortfolioGeneration({
        userName: profile.name,
        userRole: profile.title,
        yearsExperience: profile.yearsExperience,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        linkedin: profile.linkedin,
        website: profile.website,
        github: profile.github,
        summary: profile.summary,
        experiences: selectedExperiences.map(e => ({
          company: e.company,
          role: e.role,
          startDate: e.startDate,
          endDate: e.endDate,
          location: e.location,
          description: e.description,
          achievements: e.achievements,
          technologies: e.technologies
        })),
        projects: selectedProjects.map(p => ({
          name: p.name,
          description: p.description || p.problemSolved || "Project developed with modern technologies.",
          techStack: p.techStack,
          role: p.role,
          achievements: p.achievements,
          client: p.client,
          problemSolved: p.problemSolved,
          solution: p.solution,
          githubUrl: p.githubUrl,
          liveUrl: p.liveUrl
        })),
        education: education.map(e => ({
          institution: e.institution,
          degree: e.degree,
          field: e.field,
          startDate: e.startDate,
          endDate: e.endDate,
          achievements: e.achievements
        })),
        skills: skills.map(s => ({
          name: s.name,
          category: s.category
        })),
        certifications: getCertifications().map(c => ({ name: c.name, issuer: c.issuer, date: c.issueDate })),
        languages: getLanguages().map(l => ({ name: l.name, proficiency: l.proficiency })),
        awards: getAwards().map(a => ({ title: a.title, issuer: a.issuer, date: a.date })),
        volunteer: getVolunteerWork().map(v => ({ role: v.role, organization: v.organization, date: v.startDate })),
        publications: getPublications().map(p => ({ title: p.title, publisher: p.publisher, date: p.date })),
        outputFormat: format,
        style: cvStyle
      })
      setContent(result.generatedContent)
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "The AI was unable to generate your content.",
        variant: "destructive"
      })
    } finally {
      setGenerating(false)
    }
  }

  const handleCopy = () => {
    if (!content) return
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast({ title: "Copied to clipboard" })
  }

  if (!profile?.name) {
    return (
      <div className="container mx-auto max-w-2xl p-20 flex flex-col items-center text-center space-y-6">
        <Alert variant="destructive" className="bg-destructive/5 border-destructive/20">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle>Profile Setup Required</AlertTitle>
          <AlertDescription>We need your basic career data to generate a professional CV.</AlertDescription>
        </Alert>
        <Button asChild size="lg" className="bg-primary"><Link href="/profile">Set Up Career Profile</Link></Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-10">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">AI CV Generator</h1>
        <p className="text-muted-foreground">Assemble your structured career database into a targeted professional narrative.</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-8">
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
                      <Label htmlFor={`exp-${exp.id}`} className="text-xs font-medium cursor-pointer flex-1 truncate">{exp.company} - {exp.role}</Label>
                    </div>
                  ))}
                  {allExperiences.length === 0 && <p className="text-[10px] text-muted-foreground italic px-2">No experiences added yet.</p>}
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
                  {allProjects.length === 0 && <p className="text-[10px] text-muted-foreground italic px-2">No projects added yet.</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader><CardTitle className="text-lg font-headline">Select Template</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={cvStyle} onValueChange={(v: CVStyle) => setCvStyle(v)} className="space-y-3">
                {[
                  { id: "Minimal", desc: "Clean, ATS-friendly, corporate layout", icon: ShieldCheck },
                  { id: "Developer", desc: "Technical, stack, and GitHub focused", icon: Cpu },
                  { id: "Executive", desc: "Leadership, metrics, and business impact", icon: TrendingUp },
                  { id: "Freelancer", desc: "Client, service, and outcome hybrid", icon: Heart }
                ].map((style) => (
                  <div key={style.id} className="flex items-center space-x-3 p-3 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                    <RadioGroupItem value={style.id} id={`style-${style.id.toLowerCase()}`} />
                    <Label htmlFor={`style-${style.id.toLowerCase()}`} className="cursor-pointer flex-1 flex items-start gap-3">
                      <div className="mt-0.5 p-1.5 bg-primary/10 rounded-md">
                        <style.icon className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{style.id}</p>
                        <p className="text-[10px] text-muted-foreground">{style.desc}</p>
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          <Button onClick={() => handleGenerate("CV")} disabled={generating} className="w-full h-12 bg-primary shadow-lg shadow-primary/20">
            {generating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Wand2 className="mr-2 h-5 w-5" />} Generate CV
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => handleGenerate("LinkedIn")} disabled={generating} className="border-white/10">
              <Linkedin className="mr-2 h-4 w-4" /> LinkedIn
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleGenerate("Portfolio")} disabled={generating} className="border-white/10">
              <Globe className="mr-2 h-4 w-4" /> About Bio
            </Button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-headline text-2xl font-bold text-foreground">Draft Preview</h2>
            {content && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy} className="border-white/10">
                  {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />} Copy Markdown
                </Button>
              </div>
            )}
          </div>
          <Card className="glass-card flex-1 min-h-[700px] border-white/5 shadow-2xl relative overflow-hidden">
            <CardContent className="p-8 md:p-12">
              {content ? (
                <div className="prose prose-invert max-w-none whitespace-pre-wrap font-body text-sm leading-relaxed text-foreground/90 selection:bg-primary/40">
                  {content}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-32 text-center text-muted-foreground space-y-4">
                  <div className="p-6 rounded-full bg-white/5 border border-white/10">
                    <Wand2 className="h-12 w-12 opacity-20" />
                  </div>
                  <div className="max-w-xs space-y-2">
                    <p className="font-headline text-xl font-bold text-foreground">Ready to Assemble</p>
                    <p className="text-sm">Select your experiences and pick a template style to generate your professional narrative.</p>
                  </div>
                </div>
              )}
            </CardContent>
            {generating && (
              <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="text-sm font-bold animate-pulse">Consulting the career coach...</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
