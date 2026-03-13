"use client"

import { useState, useEffect } from "react"
import { getProjects, updateProject } from "@/lib/store"
import { Project } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ExternalLink, Github, Pencil, Trash2, Wand2, Plus, Briefcase } from "lucide-react"
import Link from "next/link"
import { buildAchievements } from "@/ai/flows/ai-achievement-builder"
import { useToast } from "@/hooks/use-toast"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [refining, setRefining] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    setProjects(getProjects())
  }, [])

  const handleRefineAchievements = async (project: Project) => {
    setRefining(project.id)
    try {
      const result = await buildAchievements({
        rawWorkDescription: project.problemSolved || "Project built by developer",
        existingBulletPoints: project.achievements
      })

      if (result.achievementStatements) {
        updateProject(project.id, { achievements: result.achievementStatements })
        setProjects(getProjects())
        toast({
          title: "Achievements Refined",
          description: "AI has polished your project bullet points.",
        })
      }
    } catch (error) {
      toast({
        title: "Refinement Failed",
        description: "Something went wrong with the AI achievement builder.",
        variant: "destructive"
      })
    } finally {
      setRefining(null)
    }
  }

  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-4xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">Organized groupings of your work and achievements.</p>
        </div>
        <Button asChild className="bg-primary hover:bg-primary/90">
          <Link href="/projects/new">
            <Plus className="mr-2 h-4 w-4" /> New Project
          </Link>
        </Button>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <Card key={project.id} className="glass-card flex flex-col h-full overflow-hidden group">
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="font-headline text-2xl group-hover:text-primary transition-colors">
                  {project.name}
                </CardTitle>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {project.techStack.split(',').map(tech => (
                  <Badge key={tech} variant="secondary" className="bg-white/5 border-white/10 text-[10px] font-medium uppercase tracking-wider">
                    {tech.trim()}
                  </Badge>
                ))}
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Achievements</h4>
                <ul className="list-disc list-inside text-sm space-y-2 text-muted-foreground marker:text-primary">
                  {project.achievements.map((achievement, i) => (
                    <li key={i}>{achievement}</li>
                  ))}
                </ul>
              </div>
              
              <div className="flex gap-4 pt-2">
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <Github className="mr-1 h-3 w-3" /> GitHub
                  </a>
                )}
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <ExternalLink className="mr-1 h-3 w-3" /> Live Site
                  </a>
                )}
              </div>
            </CardContent>
            <CardFooter className="bg-white/5 p-4 flex justify-between">
               <span className="text-[10px] text-muted-foreground font-mono uppercase">
                 Role: {project.role || 'Contributor'}
               </span>
               <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 text-xs font-semibold text-accent hover:bg-accent/10 hover:text-accent"
                onClick={() => handleRefineAchievements(project)}
                disabled={refining === project.id}
              >
                {refining === project.id ? "Refining..." : "AI Refine"}
                <Wand2 className="ml-2 h-3 w-3" />
              </Button>
            </CardFooter>
          </Card>
        ))}

        {projects.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border-2 border-dashed border-white/10 text-center">
            <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <Briefcase className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-headline text-xl font-bold">No Projects Yet</h3>
            <p className="text-muted-foreground mt-2 max-w-xs">
              Go to Work Logs to capture your daily output and let the AI group them into professional projects.
            </p>
            <Button asChild className="mt-6">
              <Link href="/logs">Capture Logs</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
