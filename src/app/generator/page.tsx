"use client"

import { useState, useEffect } from "react"
import { getProjects, getProfile, getEducation, getSkills, getWorkExperience } from "@/lib/store"
import { Project, UserProfile, Education, Skill, WorkExperience } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Wand2, Loader2, Copy, Check, Linkedin, Globe, AlertCircle } from "lucide-react"
import { aiCvPortfolioGeneration } from "@/ai/flows/ai-cv-portfolio-generation"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import Link from "next/link"

type CVStyle = "Developer" | "Freelancer" | "Startup Founder"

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
          <AlertDescription>
            We need your basic career data to generate a professional CV.
          </AlertDescription>
        </Alert>
        <Button asChild size="lg" className="bg-primary">
          <Link href="/profile">Set Up Career Profile</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-10">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">AI Resume Builder</h1>
        <p className="text-muted-foreground">Assemble your structured career data into a professional narrative.</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Select Content</CardTitle>
              <CardDescription>Choose history to include</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">Work Experiences</Label>
                {allExperiences.map((exp) => (
                  <div key={exp.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <Checkbox 
                      id={`exp-${exp.id}`} 
                      checked={selectedExperienceIds.includes(exp.id)}
                      onCheckedChange={() => toggleExperience(exp.id)}
                    />
                    <Label htmlFor={`exp-${exp.id}`} className="text-xs font-medium cursor-pointer flex-1 truncate">
                      {exp.company} - {exp.role}
                    </Label>
                  </div>
                ))}
                {allExperiences.length === 0 && <p className="text-[10px] italic opacity-50">No experiences found.</p>}
              </div>

              <div className="space-y-3">
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">Projects</Label>
                {allProjects.map((project) => (
                  <div key={project.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <Checkbox 
                      id={`project-${project.id}`} 
                      checked={selectedProjectIds.includes(project.id)}
                      onCheckedChange={() => toggleProject(project.id)}
                    />
                    <Label htmlFor={`project-${project.id}`} className="text-xs font-medium cursor-pointer flex-1 truncate">
                      {project.name}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Choose Tone</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={cvStyle} onValueChange={(v: CVStyle) => setCvStyle(v)} className="space-y-3">
                {["Developer", "Freelancer", "Startup Founder"].map((style) => (
                  <div key={style} className="flex items-center space-x-3 p-3 rounded-lg border border-white/5">
                    <RadioGroupItem value={style} id={`style-${style.toLowerCase()}`} />
                    <Label htmlFor={`style-${style.toLowerCase()}`} className="cursor-pointer text-sm">{style}</Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          <Button 
            onClick={() => handleGenerate("CV")} 
            disabled={generating}
            className="w-full h-12 bg-primary hover:bg-primary/90 text-lg font-bold shadow-xl shadow-primary/20"
          >
            {generating ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-5 w-5" />
            )}
            Assemble Resume
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => handleGenerate("LinkedIn")} disabled={generating}>
              <Linkedin className="mr-2 h-4 w-4" /> LinkedIn Summary
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleGenerate("Portfolio")} disabled={generating}>
              <Globe className="mr-2 h-4 w-4" /> About Me Bio
            </Button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-headline text-2xl font-bold text-foreground">Draft Preview</h2>
            {content && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="border-white/10" onClick={handleCopy}>
                  {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                  Copy Markdown
                </Button>
              </div>
            )}
          </div>

          <Card className="glass-card flex-1 min-h-[600px] border-white/5 shadow-2xl">
            <CardContent className="p-8">
              {content ? (
                <div className="prose prose-invert max-w-none whitespace-pre-wrap font-body text-sm leading-relaxed text-foreground/90">
                  {content}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-32 text-center text-muted-foreground space-y-4">
                  <div className="p-6 rounded-full bg-white/5">
                    <Wand2 className="h-12 w-12 opacity-20" />
                  </div>
                  <div className="max-w-xs space-y-2">
                    <p className="font-headline text-lg font-semibold text-foreground">Build Your Narrative</p>
                    <p className="text-sm">Click "Assemble Resume" to transform your career database into a professional document.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
