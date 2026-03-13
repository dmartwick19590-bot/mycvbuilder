"use client"

import { useState, useEffect } from "react"
import { getProjects } from "@/lib/store"
import { Project } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Wand2, Loader2, Copy, Check, Download } from "lucide-react"
import { aiCvPortfolioGeneration } from "@/ai/flows/ai-cv-portfolio-generation"
import { useToast } from "@/hooks/use-toast"

export default function GeneratorPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [format, setFormat] = useState<"CV" | "Portfolio" | "LinkedIn">("CV")
  const [generating, setGenerating] = useState(false)
  const [content, setContent] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setProjects(getProjects())
  }, [])

  const handleGenerate = async () => {
    if (projects.length === 0) {
      toast({
        title: "No data",
        description: "Add some projects first to generate content.",
        variant: "destructive"
      })
      return
    }

    setGenerating(true)
    try {
      const result = await aiCvPortfolioGeneration({
        userName: "John Doe", // Mock name
        userRole: "Full Stack Developer", // Mock role
        projects: projects.map(p => ({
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
        outputFormat: format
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
    <div className="container mx-auto max-w-5xl p-6 space-y-8">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">AI Generator</h1>
        <p className="text-muted-foreground">Transform your work history into professional assets.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="glass-card h-fit lg:col-span-1">
          <CardHeader>
            <CardTitle className="font-headline">Configuration</CardTitle>
            <CardDescription>Choose your output target</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Output Format</label>
              <Select value={format} onValueChange={(v: any) => setFormat(v)}>
                <SelectTrigger className="bg-background/50 border-white/10">
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CV">Professional CV</SelectItem>
                  <SelectItem value="Portfolio">Portfolio Content</SelectItem>
                  <SelectItem value="LinkedIn">LinkedIn Summary</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Context</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Using {projects.length} project(s) to generate your {format}. 
                Ensure your projects have refined achievements for best results.
              </p>
            </div>

            <Button 
              onClick={handleGenerate} 
              disabled={generating || projects.length === 0}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {generating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              {generating ? "Generating..." : "Magic Generate"}
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-card lg:col-span-2 overflow-hidden flex flex-col min-h-[600px]">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
            <div className="space-y-1">
              <CardTitle className="font-headline">Generated Content</CardTitle>
              <CardDescription>AI-crafted professional narrative</CardDescription>
            </div>
            {content && (
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" onClick={handleCopy}>
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-auto">
            {content ? (
              <div className="p-8 prose prose-invert max-w-none prose-p:text-sm prose-p:leading-relaxed prose-headings:font-headline whitespace-pre-wrap font-body">
                {content}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                <Wand2 className="h-12 w-12 mb-4 opacity-20" />
                <p>Configure your output and click "Magic Generate" to see the results.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
