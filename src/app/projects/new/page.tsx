"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { saveProject } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Github, Globe, ChevronLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

export default function NewProjectPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    client: "",
    role: "",
    techStack: "",
    problemSolved: "",
    githubUrl: "",
    liveUrl: ""
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.techStack || !formData.role || !formData.description) {
      toast({
        title: "Missing Information",
        description: "Name, Role, Description, and Tech Stack are required.",
        variant: "destructive"
      })
      return
    }

    saveProject({
      ...formData,
      achievements: []
    })

    toast({
      title: "Project Created",
      description: "You can now assign work logs to this project."
    })
    router.push("/projects")
  }

  return (
    <div className="container mx-auto max-w-3xl p-6 space-y-8">
      <Button asChild variant="ghost" className="mb-4">
        <Link href="/projects" className="flex items-center gap-2">
          <ChevronLeft className="h-4 w-4" /> Back to Projects
        </Link>
      </Button>

      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">New Project</h1>
        <p className="text-muted-foreground">Define a major container for your related work logs.</p>
      </header>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="font-headline text-xl">Project Details</CardTitle>
          <CardDescription>This information helps the AI understand the context of your work.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name *</Label>
                <Input 
                  id="name" 
                  placeholder="e.g., ATLAS DeFi Dashboard" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-background/50 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Your Role *</Label>
                <Input 
                  id="role" 
                  placeholder="e.g., Lead Frontend Engineer" 
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="bg-background/50 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="techStack">Tech Stack * (comma separated)</Label>
                <Input 
                  id="techStack" 
                  placeholder="Next.js, Supabase, Tailwind" 
                  value={formData.techStack}
                  onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                  className="bg-background/50 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client">Client (optional)</Label>
                <Input 
                  id="client" 
                  placeholder="e.g., Acme Corp" 
                  value={formData.client}
                  onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                  className="bg-background/50 border-white/10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Project Description *</Label>
              <Textarea 
                id="description" 
                placeholder="A brief overview of what the project is..." 
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-background/50 border-white/10 min-h-[80px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="problemSolved">Specific Challenge (Optional)</Label>
              <Textarea 
                id="problemSolved" 
                placeholder="What specific problem did this project solve?" 
                value={formData.problemSolved}
                onChange={(e) => setFormData({ ...formData, problemSolved: e.target.value })}
                className="bg-background/50 border-white/10 min-h-[100px]"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2 pt-4 border-t border-white/5">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Github className="h-3 w-3" /> Github URL
                </div>
                <Input 
                  placeholder="https://github.com/..." 
                  value={formData.githubUrl}
                  onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                  className="bg-background/50 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Globe className="h-3 w-3" /> Live Site URL
                </div>
                <Input 
                  placeholder="https://..." 
                  value={formData.liveUrl}
                  onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                  className="bg-background/50 border-white/10"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-4">
              <Button type="button" variant="ghost" asChild>
                <Link href="/projects">Cancel</Link>
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90 px-8">
                Create Project
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
