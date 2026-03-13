"use client"

import { useState, useEffect } from "react"
import { getProjects } from "@/lib/store"
import { Project } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Wand2, Loader2, Copy, Check, FileText, Globe, Linkedin, Download } from "lucide-react"
import { aiCvPortfolioGeneration } from "@/ai/flows/ai-cv-portfolio-generation"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"

type CVStyle = "Developer" | "Freelancer" | "Startup Founder"

export default function GeneratorPage() {
  const [allProjects, setAllProjects] = useState<Project[]>([])
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([])
  const [cvStyle, setCvStyle] = useState<CVStyle>("Developer")
  const [generating, setGenerating] = useState(false)
  const [content, setContent] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const projects = getProjects()
    setAllProjects(projects)
    // Select all by default
    setSelectedProjectIds(projects.map(p => p.id))
  }, [])

  const toggleProject = (id: string) => {
    setSelectedProjectIds(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  const handleGenerate = async (format: "CV" | "Portfolio" | "LinkedIn") => {
    const selectedProjects = allProjects.filter(p => selectedProjectIds.includes(p.id))
    
    if (selectedProjects.length === 0) {
      toast({
        title: "No projects selected",
        description: "Please select at least one project to generate content.",
        variant: "destructive"
      })
      return
    }

    setGenerating(true)
    try {
      const result = await aiCvPortfolioGeneration({
        userName: "John Doe", // Mock name
        userRole: "Full Stack Developer", // Mock role
        projects: selectedProjects.map(p => ({
          name: p.name,
          techStack: p.techStack,
          role: p.role,
          achievements: p.achievements,
          client: p.client,
          problemSolved: p.problemSolved,
          solution: p.solution,
          githubUrl: p.githubUrl,
          liveUrl: p.liveUrl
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

  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-10">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">Generate CV</h1>
        <p className="text-muted-foreground">Transform your curated projects into professional narratives.</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-3">
        {/* Left Column: Configuration */}
        <div className="lg:col-span-1 space-y-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Select Projects</CardTitle>
              <CardDescription>Choose the work you want to highlight</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {allProjects.length > 0 ? (
                <div className="space-y-3">
                  {allProjects.map((project) => (
                    <div key={project.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                      <Checkbox 
                        id={`project-${project.id}`} 
                        checked={selectedProjectIds.includes(project.id)}
                        onCheckedChange={() => toggleProject(project.id)}
                        className="border-white/20 data-[state=checked]:bg-primary"
                      />
                      <Label htmlFor={`project-${project.id}`} className="text-sm font-medium leading-none cursor-pointer flex-1">
                        {project.name}
                      </Label>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic p-4 text-center border-2 border-dashed border-white/5 rounded-xl">
                  No projects found. Add some projects first.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Choose Style</CardTitle>
              <CardDescription>Select the professional persona</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={cvStyle} onValueChange={(v: CVStyle) => setCvStyle(v)} className="space-y-3">
                <div className="flex items-center space-x-3 p-3 rounded-lg border border-white/5 bg-white/5">
                  <RadioGroupItem value="Developer" id="style-developer" />
                  <Label htmlFor="style-developer" className="cursor-pointer">Developer CV</Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border border-white/5">
                  <RadioGroupItem value="Freelancer" id="style-freelancer" />
                  <Label htmlFor="style-freelancer" className="cursor-pointer">Freelancer CV</Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border border-white/5">
                  <RadioGroupItem value="Startup Founder" id="style-founder" />
                  <Label htmlFor="style-founder" className="cursor-pointer">Startup Founder CV</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          <Button 
            onClick={() => handleGenerate("CV")} 
            disabled={generating || selectedProjectIds.length === 0}
            className="w-full h-12 bg-primary hover:bg-primary/90 text-lg font-bold shadow-xl shadow-primary/20"
          >
            {generating ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-5 w-5" />
            )}
            {generating ? "Crafting..." : "Magic Generate"}
          </Button>
        </div>

        {/* Right Column: Preview */}
        <div className="lg:col-span-2 space-y-6 flex flex-col h-full">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-headline text-2xl font-bold text-foreground">Preview</h2>
            {content && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="border-white/10" onClick={handleCopy}>
                  {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                  Copy
                </Button>
                <Button variant="outline" size="sm" className="border-white/10">
                  <Download className="h-4 w-4 mr-2" /> Export PDF
                </Button>
              </div>
            )}
          </div>

          <Card className="glass-card flex-1 overflow-hidden flex flex-col min-h-[600px] border-white/5 shadow-2xl">
            <CardContent className="p-0 overflow-auto flex-1">
              {content ? (
                <div className="p-10 prose prose-invert max-w-none whitespace-pre-wrap font-body">
                  <div className="space-y-8">
                    {content}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground space-y-4">
                  <div className="p-6 rounded-full bg-white/5">
                    <Wand2 className="h-12 w-12 opacity-20" />
                  </div>
                  <div className="max-w-xs space-y-2">
                    <p className="font-headline text-lg font-semibold text-foreground">Ready to Build?</p>
                    <p className="text-sm">Select your best projects and style, then click "Magic Generate" to see your professional narrative come to life.</p>
                  </div>
                </div>
              )}
            </CardContent>
            
            {content && (
              <div className="p-6 bg-white/5 border-t border-white/5 grid grid-cols-3 gap-4">
                <Button variant="ghost" className="flex flex-col h-auto py-3 gap-2 hover:bg-white/5" onClick={() => handleGenerate("CV")}>
                  <FileText className="h-5 w-5 text-primary" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Update CV</span>
                </Button>
                <Button variant="ghost" className="flex flex-col h-auto py-3 gap-2 hover:bg-white/5" asChild>
                  <Link href="/portfolio">
                    <Globe className="h-5 w-5 text-accent" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">View Portfolio</span>
                  </Link>
                </Button>
                <Button variant="ghost" className="flex flex-col h-auto py-3 gap-2 hover:bg-white/5" onClick={() => handleGenerate("LinkedIn")}>
                  <Linkedin className="h-5 w-5 text-blue-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">LinkedIn Sync</span>
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
