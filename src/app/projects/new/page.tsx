"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { saveProject } from "@/lib/store"
import { ProjectType } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Github, Globe, ChevronLeft, Layers, Box, Megaphone, Palette, Search, Briefcase, Calendar, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

const PROJECT_TYPES: ProjectType[] = [
  'Software Development',
  'Content Creation',
  'Community Management',
  'Marketing Campaign',
  'Design Project',
  'Research & Analysis',
  'Product Management',
  'Event Coordination',
  'Other'
]

const TYPE_CONFIG: Record<ProjectType, { label: string, stackLabel: string, stackPlaceholder: string, sourceLabel: string, sourceIcon: any }> = {
  'Software Development': { label: 'Project', stackLabel: 'Tech Stack', stackPlaceholder: 'Next.js, Supabase, Tailwind', sourceLabel: 'GitHub URL', sourceIcon: Github },
  'Content Creation': { label: 'Content Piece', stackLabel: 'Platforms & Tools', stackPlaceholder: 'YouTube, Premiere Pro, Substack', sourceLabel: 'Source/Platform Link', sourceIcon: Box },
  'Community Management': { label: 'Community', stackLabel: 'Tools Used', stackPlaceholder: 'Discord, Telegram, Zealy', sourceLabel: 'Reference Link', sourceIcon: Search },
  'Marketing Campaign': { label: 'Campaign', stackLabel: 'Channels & Analytics', stackPlaceholder: 'Meta Ads, Google Analytics, Mailchimp', sourceLabel: 'Portfolio Link', sourceIcon: Megaphone },
  'Design Project': { label: 'Artifact', stackLabel: 'Design Tools', stackPlaceholder: 'Figma, Adobe CC, Spline', sourceLabel: 'Behance/Dribbble URL', sourceIcon: Palette },
  'Research & Analysis': { label: 'Research Unit', stackLabel: 'Methodologies & Tools', stackPlaceholder: 'Qualitative Analysis, SPSS, Python', sourceLabel: 'Paper/Source Link', sourceIcon: Info },
  'Product Management': { label: 'Product/Feature', stackLabel: 'Management Tools', stackPlaceholder: 'Jira, Linear, Mixpanel', sourceLabel: 'Documentation Link', sourceIcon: Briefcase },
  'Event Coordination': { label: 'Event', stackLabel: 'Event Tech', stackPlaceholder: 'Luma, Eventbrite, Zoom', sourceLabel: 'Event Page URL', sourceIcon: Calendar },
  'Other': { label: 'Work Artifact', stackLabel: 'Relevant Tools', stackPlaceholder: 'Excel, Slack, Notion', sourceLabel: 'Reference URL', sourceIcon: Box }
}

export default function NewProjectPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    name: "",
    type: 'Software Development' as ProjectType,
    description: "",
    client: "",
    role: "",
    techStack: "",
    problemSolved: "",
    githubUrl: "",
    liveUrl: ""
  })

  const config = TYPE_CONFIG[formData.type]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.techStack || !formData.role || !formData.description) {
      toast({
        title: "Missing Information",
        description: "Name, Role, Description, and Stack/Tools are required.",
        variant: "destructive"
      })
      return
    }

    saveProject({
      ...formData,
      achievements: []
    })

    toast({
      title: "Artifact Created",
      description: "Your work unit has been successfully archived."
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
        <h1 className="font-headline text-4xl font-bold tracking-tight">New Professional Artifact</h1>
        <p className="text-muted-foreground">Define a major container for your related work logs and achievements.</p>
      </header>

      <Card className="glass-card shadow-xl border-slate-200/60">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" /> Artifact Details
          </CardTitle>
          <CardDescription>This context helps the AI synthesize high-impact achievement statements for your CV.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Artifact Type</Label>
              <Select value={formData.type} onValueChange={(v: ProjectType) => setFormData({ ...formData, type: v })}>
                <SelectTrigger className="h-12 bg-slate-50/50 border-slate-200">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent>
                  {PROJECT_TYPES.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">{config.label} Name *</Label>
                <Input 
                  id="name" 
                  placeholder={`e.g., ${formData.type === 'Software Development' ? 'ATLAS DeFi Dashboard' : 'Global Growth Campaign'}`}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-background/50 border-slate-200 h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Your Professional Role *</Label>
                <Input 
                  id="role" 
                  placeholder="e.g., Campaign Manager" 
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="bg-background/50 border-slate-200 h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="techStack">{config.stackLabel} *</Label>
                <Input 
                  id="techStack" 
                  placeholder={config.stackPlaceholder}
                  value={formData.techStack}
                  onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                  className="bg-background/50 border-slate-200 h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client">Client / Employer (optional)</Label>
                <Input 
                  id="client" 
                  placeholder="e.g., Acme Corp" 
                  value={formData.client}
                  onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                  className="bg-background/50 border-slate-200 h-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Core Description *</Label>
              <Textarea 
                id="description" 
                placeholder="A brief overview of the work unit's scope..." 
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-background/50 border-slate-200 min-h-[100px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="problemSolved">The Challenge (Recommended)</Label>
              <Textarea 
                id="problemSolved" 
                placeholder="What specific problem or objective was this artifact addressing?" 
                value={formData.problemSolved}
                onChange={(e) => setFormData({ ...formData, problemSolved: e.target.value })}
                className="bg-background/50 border-slate-200 min-h-[100px]"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2 pt-6 border-t border-slate-100">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  <config.sourceIcon className="h-3 w-3" /> {config.sourceLabel}
                </div>
                <Input 
                  placeholder="https://..." 
                  value={formData.githubUrl}
                  onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                  className="bg-background/50 border-slate-200 h-11"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                  <Globe className="h-3 w-3" /> Public/Live Link
                </div>
                <Input 
                  placeholder="https://..." 
                  value={formData.liveUrl}
                  onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                  className="bg-background/50 border-slate-200 h-11"
                />
              </div>
            </div>

            <div className="pt-6 flex justify-end gap-4 border-t border-slate-100">
              <Button type="button" variant="ghost" asChild className="font-bold">
                <Link href="/projects">Cancel</Link>
              </Button>
              <Button type="submit" className="brand-gradient text-white px-10 h-12 font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20">
                Create Artifact
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
