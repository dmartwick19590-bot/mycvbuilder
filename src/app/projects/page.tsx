"use client"

import { useState, useEffect } from "react"
import { getProjects, getLogs, updateProject } from "@/lib/store"
import { Project, WorkLog } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ExternalLink, Github, Pencil, Wand2, Plus, Briefcase, Search, History } from "lucide-react"
import Link from "next/link"
import { buildAchievements } from "@/ai/flows/ai-achievement-builder"
import { useToast } from "@/hooks/use-toast"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [refining, setRefining] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    setProjects(getProjects())
    setLogs(getLogs())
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

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.techStack.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getLogCount = (projectId: string) => {
    return logs.filter(l => l.projectId === projectId).length
  }

  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-4xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">Organized groupings of your work and achievements.</p>
        </div>
        <Button asChild className="bg-primary hover:bg-primary/90">
          <Link href="/projects/new">
            <Plus className="mr-2 h-4 w-4" /> Create Project
          </Link>
        </Button>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search projects by name or stack..." 
          className="pl-10 bg-background/50 border-white/10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filteredProjects.map((project) => (
          <Card key={project.id} className="glass-card flex flex-col h-full overflow-hidden group">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <CardTitle className="font-headline text-2xl group-hover:text-primary transition-colors">
                  {project.name}
                </CardTitle>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-col gap-1 mt-2">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50">Stack</p>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.split(',').map(tech => (
                    <Badge key={tech} variant="secondary" className="bg-white/5 border-white/10 text-[10px] font-medium uppercase tracking-wider">
                      {tech.trim()}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-6">
              <div className="flex items-center gap-2 text-sm text-accent">
                <History className="h-4 w-4" />
                <span className="font-semibold">{getLogCount(project.id)} work logs</span>
              </div>

              {project.achievements.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Key Achievements</h4>
                  <ul className="list-disc list-inside text-sm space-y-1 text-muted-foreground marker:text-primary">
                    {project.achievements.slice(0, 2).map((achievement, i) => (
                      <li key={i} className="line-clamp-1">{achievement}</li>
                    ))}
                    {project.achievements.length > 2 && <li className="list-none text-[10px] pl-5">+ {project.achievements.length - 2} more</li>}
                  </ul>
                </div>
              )}
              
              <div className="flex gap-4 pt-2 border-t border-white/5">
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <Github className="mr-1.5 h-3.5 w-3.5" /> Github
                  </a>
                )}
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" /> Live Site
                  </a>
                )}
                {!project.githubUrl && !project.liveUrl && (
                  <span className="text-xs text-muted-foreground italic">No links provided</span>
                )}
              </div>
            </CardContent>
            <CardFooter className="bg-white/5 p-4 flex justify-between items-center">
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

        {filteredProjects.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border-2 border-dashed border-white/10 text-center">
            <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <Briefcase className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-headline text-xl font-bold">
              {searchQuery ? "No matching projects" : "No Projects Yet"}
            </h3>
            <p className="text-muted-foreground mt-2 max-w-xs">
              {searchQuery ? "Try a different search term." : "Start by creating a project to group your daily work logs."}
            </p>
            {!searchQuery && (
              <Button asChild className="mt-6">
                <Link href="/projects/new">Create Your First Project</Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
