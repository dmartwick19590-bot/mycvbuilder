
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { saveProject } from "@/lib/store"
import { ProjectType, ProjectContext, ProjectLink, ProjectMedia } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { 
  Github, 
  Globe, 
  ChevronLeft, 
  Layers, 
  Box, 
  Megaphone, 
  Palette, 
  Search, 
  Briefcase, 
  Calendar, 
  Info,
  Check,
  Plus,
  UserCircle,
  Wrench,
  Building2,
  Heart,
  Code2,
  Users,
  TrendingUp,
  Target,
  ExternalLink,
  Trash2,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  FileText,
  Clock,
  ShieldCheck,
  Sparkles,
  Upload,
  CheckCircle2,
  Eye
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const PROJECT_TYPES: ProjectType[] = [
  'Software Development',
  'Content Creation',
  'Community Management',
  'Marketing Campaign',
  'Design Project',
  'Research & Analysis',
  'Product Management',
  'Event Coordination',
  'Data Product + Internal Tool Platform (Hybrid SaaS)',
  'AI Productivity Software + Marketing Intelligence Tool',
  'Other'
]

const PROJECT_CONTEXTS: { value: ProjectContext, icon: any }[] = [
  { value: 'Employment', icon: Building2 },
  { value: 'Freelance', icon: Briefcase },
  { value: 'Client Work', icon: Users },
  { value: 'Personal Project', icon: Heart },
  { value: 'Open Source', icon: Code2 },
  { value: 'Volunteer Work', icon: Heart },
  { value: 'Community Contribution', icon: Users }
]

const AVAILABLE_ROLES = [
  "Lead Developer",
  "Moderator",
  "Content Creator",
  "Designer",
  "Product Manager",
  "Community Manager",
  "Researcher",
  "Contributor",
  "Maintainer",
  "Founder",
  "Consultant"
]

const LINK_LABELS = [
  "GitHub",
  "Live Site",
  "Demo",
  "Video",
  "Case Study",
  "Article",
  "Portfolio",
  "Documentation",
  "Source Code",
  "Other"
]

const MEDIA_TYPES = [
  { value: 'image', label: 'Screenshot / Photo', icon: ImageIcon },
  { value: 'video', label: 'Video / Clip', icon: Video },
  { value: 'document', label: 'PDF / Document', icon: FileText }
]

const TYPE_CONFIG: Record<ProjectType, { label: string, stackLabel: string, stackPlaceholder: string }> = {
  'Software Development': { label: 'Project', stackLabel: 'Tech Stack', stackPlaceholder: 'Next.js, Supabase, Tailwind, TypeScript' },
  'Content Creation': { label: 'Content Piece', stackLabel: 'Platforms & Tools', stackPlaceholder: 'YouTube, Premiere Pro, CapCut, Storytelling' },
  'Community Management': { label: 'Community', stackLabel: 'Tools & Soft Skills', stackPlaceholder: 'Discord, Telegram, Conflict Resolution, Bots' },
  'Marketing Campaign': { label: 'Campaign', stackLabel: 'Channels & Analytics', stackPlaceholder: 'Meta Ads, Google Analytics, SEO, Copywriting' },
  'Design Project': { label: 'Artifact', stackLabel: 'Design Tools', stackPlaceholder: 'Figma, Adobe CC, Spline, UI/UX Design' },
  'Research & Analysis': { label: 'Research Unit', stackLabel: 'Methodologies & Tools', stackPlaceholder: 'Qualitative Analysis, Python, Data Visualization' },
  'Product Management': { label: 'Product/Feature', stackLabel: 'Management Tools', stackPlaceholder: 'Jira, Linear, Mixpanel, Agile' },
  'Event Coordination': { label: 'Event', stackLabel: 'Event Tech & Tools', stackPlaceholder: 'Luma, Eventbrite, Zoom, Logistics' },
  'Data Product + Internal Tool Platform (Hybrid SaaS)': { label: 'Platform / SaaS', stackLabel: 'Tech & Data Stack', stackPlaceholder: 'Next.js, Python, PostgreSQL, Retool, BigQuery' },
  'AI Productivity Software + Marketing Intelligence Tool': { label: 'Software / Tool', stackLabel: 'AI & Marketing Stack', stackPlaceholder: 'OpenAI, LangChain, Python, Google Analytics API, Mixpanel' },
  'Other': { label: 'Work Artifact', stackLabel: 'Relevant Tools & Skills', stackPlaceholder: 'Excel, Slack, Notion, Project Management' }
}

export default function NewProjectPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [customRole, setCustomRole] = useState("")
  const [links, setLinks] = useState<ProjectLink[]>([{ label: "GitHub", url: "" }])
  const [media, setMedia] = useState<ProjectMedia[]>([])
  const [formData, setFormData] = useState({
    name: "",
    type: 'Software Development' as ProjectType,
    context: 'Employment' as ProjectContext,
    description: "",
    client: "",
    techStack: "",
    problemSolved: "",
    impactResults: "",
    startDate: "",
    endDate: ""
  })

  const config = TYPE_CONFIG[formData.type]

  const toggleRole = (role: string) => {
    setSelectedRoles(prev => 
      prev.includes(role) 
        ? prev.filter(r => r !== role) 
        : [...prev, role]
    )
  }

  const handleAddCustomRole = () => {
    if (customRole.trim() && !selectedRoles.includes(customRole.trim())) {
      setSelectedRoles(prev => [...prev, customRole.trim()])
      setCustomRole("")
    }
  }

  const handleAddLink = () => {
    setLinks([...links, { label: "Live Site", url: "" }])
  }

  const handleRemoveLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index))
  }

  const handleLinkChange = (index: number, field: keyof ProjectLink, value: string) => {
    const newLinks = [...links]
    newLinks[index][field] = value
    setLinks(newLinks)
  }

  const handleAddMedia = () => {
    setMedia([...media, { type: 'image', url: "", label: "" }])
  }

  const handleRemoveMedia = (index: number) => {
    setMedia(media.filter((_, i) => i !== index))
  }

  const handleMediaChange = (index: number, field: keyof ProjectMedia, value: string) => {
    const newMedia = [...media]
    newMedia[index] = { ...newMedia[index], [field]: value }
    setMedia(newMedia)
  }

  const handleFileUpload = (index: number, file: File) => {
    if (!file) return;
    
    // Check file size (limit to 2MB for base64 storage in text columns)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 2MB for storage performance.",
        variant: "destructive"
      })
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      handleMediaChange(index, 'url', reader.result as string);
      toast({
        title: "Proof Uploaded",
        description: `${file.name} is ready to be saved.`
      })
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.techStack || selectedRoles.length === 0 || !formData.description) {
      toast({
        title: "Missing Information",
        description: "Name, Roles, Description, and Tools/Skills are required.",
        variant: "destructive"
      })
      return
    }

    const finalLinks = links.filter(l => l.url.trim() !== "")
    const finalMedia = media.filter(m => m.url.trim() !== "")

    try {
      await saveProject({
        ...formData,
        role: selectedRoles.join(", "),
        links: finalLinks,
        media: finalMedia,
        achievements: []
      })

      toast({
        title: "Artifact Created",
        description: "Your professional work unit has been successfully archived."
      })
      router.push("/projects")
    } catch (error: any) {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  return (
    <div className="container mx-auto max-w-3xl p-6 space-y-8 pb-24">
      <Button asChild variant="ghost" className="mb-4">
        <Link href="/projects" className="flex items-center gap-2">
          <ChevronLeft className="h-4 w-4" /> Back to Projects
        </Link>
      </Button>

      <header className="space-y-2">
        <h1 className="font-headline text-4xl font-black tracking-tight uppercase">New Professional Artifact</h1>
        <p className="text-muted-foreground font-medium">Define a strategic container for your professional legacy.</p>
      </header>

      <Card className="glass-card shadow-2xl border-slate-200/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b">
          <CardTitle className="font-headline text-xl flex items-center gap-2 uppercase tracking-tight">
            <Layers className="h-5 w-5 text-primary" /> Artifact Architecture
          </CardTitle>
          <CardDescription>Comprehensive details help the AI synthesize high-impact achievements.</CardDescription>
        </CardHeader>
        <CardContent className="pt-8">
          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Visual Proof Hint */}
            <div className="p-6 rounded-[2rem] bg-indigo-900 text-white space-y-4 shadow-xl shadow-indigo-500/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <ShieldCheck className="h-20 w-20" />
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-xl"><Sparkles className="h-5 w-5 text-primary" /></div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em]">Strategy: Visual Proof</h3>
              </div>
              <p className="text-sm leading-relaxed text-indigo-100 font-medium">
                Projects with <span className="text-white font-bold">Visual Proof</span> (Dashboard screenshots, UI previews, or Before/After comparisons) increase professional trust by <span className="text-white font-bold underline">3-5x</span>.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <Box className="h-3 w-3" /> Artifact Type
                  </Label>
                </div>
                <Select value={formData.type} onValueChange={(v: ProjectType) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger className="h-12 bg-slate-50/50 border-slate-200 rounded-xl">
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_TYPES.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <Briefcase className="h-3 w-3" /> Strategic Context
                  </Label>
                </div>
                <Select value={formData.context} onValueChange={(v: ProjectContext) => setFormData({ ...formData, context: v })}>
                  <SelectTrigger className="h-12 bg-slate-50/50 border-slate-200 rounded-xl">
                    <SelectValue placeholder="Select Context" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_CONTEXTS.map(ctx => (
                      <SelectItem key={ctx.value} value={ctx.value}>
                        <div className="flex items-center gap-2">
                          <ctx.icon className="h-3.5 w-3.5 text-muted-foreground" />
                          {ctx.value}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-bold uppercase text-slate-500">{config.label} Name *</Label>
                <Input 
                  id="name" 
                  placeholder={`e.g., ${formData.type === 'Software Development' ? 'ATLAS DeFi Dashboard' : 'Global Growth Campaign'}`}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-background/50 border-slate-200 h-12 rounded-xl focus:ring-primary/20"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client" className="text-xs font-bold uppercase text-slate-500">Client / Employer (optional)</Label>
                <Input 
                  id="client" 
                  placeholder="e.g., Acme Corp" 
                  value={formData.client}
                  onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                  className="bg-background/50 border-slate-200 h-12 rounded-xl focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <Calendar className="h-3 w-3" /> Start Date
                </Label>
                <Input 
                  type="text" 
                  placeholder="Jan 2025" 
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="bg-background/50 border-slate-200 h-12 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <Clock className="h-3 w-3" /> End Date
                </Label>
                <Input 
                  type="text" 
                  placeholder="Present / Mar 2025" 
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="bg-background/50 border-slate-200 h-12 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <UserCircle className="h-3 w-3" /> Professional Roles *
                </Label>
              </div>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_ROLES.map(role => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleRole(role)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                      selectedRoles.includes(role)
                        ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                        : "bg-white text-slate-500 border-slate-200 hover:border-primary/40"
                    )}
                  >
                    {selectedRoles.includes(role) && <Check className="h-3 w-3 mr-2 inline-block" />}
                    {role}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <Input 
                  placeholder="Custom role..." 
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomRole())}
                  className="bg-slate-50 border-slate-200 h-10 rounded-xl text-xs"
                />
                <Button type="button" variant="outline" onClick={handleAddCustomRole} className="h-10 px-4 rounded-xl border-slate-200">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="techStack" className="text-xs font-bold uppercase text-slate-500">{config.stackLabel} Used *</Label>
              <Input 
                id="techStack" 
                placeholder={config.stackPlaceholder}
                value={formData.techStack}
                onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                className="bg-background/50 border-slate-200 h-12 rounded-xl focus:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-xs font-bold uppercase text-slate-500">Core Narrative *</Label>
              <Textarea 
                id="description" 
                placeholder="A brief overview of the work unit's scope and objectives..." 
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-background/50 border-slate-200 min-h-[120px] rounded-xl focus:ring-primary/20 text-md leading-relaxed"
              />
            </div>

            <div className="space-y-6 pt-4 p-6 rounded-3xl bg-indigo-50/30 border border-indigo-100 shadow-sm">
              <div className="space-y-2">
                <Label htmlFor="problemSolved" className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
                  <Target className="h-3.5 w-3.5" /> The Strategic Challenge
                </Label>
                <Textarea 
                  id="problemSolved" 
                  placeholder="What specific problem or objective was this artifact addressing?" 
                  value={formData.problemSolved}
                  onChange={(e) => setFormData({ ...formData, problemSolved: e.target.value })}
                  className="bg-white border-slate-200 min-h-[100px] rounded-xl focus:ring-indigo-500/20 text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="impactResults" className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
                    <TrendingUp className="h-3.5 w-3.5" /> Impact / Outcome (Critical)
                  </Label>
                </div>
                <Textarea 
                  id="impactResults" 
                  placeholder={`e.g.,\n- Moderated 10k members community and reduced spam by 60%\n- Built dashboard used by 2k+ users reducing load time by 40%\n- Onboarded 300+ new community contributors`} 
                  value={formData.impactResults}
                  onChange={(e) => setFormData({ ...formData, impactResults: e.target.value })}
                  className="bg-white border-slate-200 min-h-[112px] rounded-xl focus:ring-indigo-500/20 text-sm font-medium"
                />
              </div>
            </div>

            {/* Media Upload Section */}
            <div className="space-y-6 pt-8 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <ImageIcon className="h-3.5 w-3.5" /> Professional Media & Visual Proof
                  </Label>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Dashboards, UI Previews, Before vs After</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-[8px] font-bold text-indigo-500 border-indigo-100 bg-indigo-50/50 uppercase">Trust Assets</Badge>
                  <Button type="button" variant="ghost" size="sm" onClick={handleAddMedia} className="text-primary font-black uppercase text-[9px] tracking-widest">
                    <Plus className="h-3 w-3 mr-1" /> Add Proof
                  </Button>
                </div>
              </div>
              
              <div className="space-y-4">
                {media.map((item, index) => (
                  <div key={index} className="grid gap-3 md:grid-cols-12 items-end bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                    <div className="md:col-span-3 space-y-1.5">
                      <Label className="text-[9px] font-bold uppercase text-slate-400">Type</Label>
                      <Select value={item.type} onValueChange={(v: any) => handleMediaChange(index, 'type', v)}>
                        <SelectTrigger className="h-10 bg-white border-slate-200 rounded-lg text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MEDIA_TYPES.map(t => (
                            <SelectItem key={t.value} value={t.value}>
                              <div className="flex items-center gap-2">
                                <t.icon className="h-3 w-3" /> {t.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="md:col-span-4 space-y-1.5">
                      <Label className="text-[9px] font-bold uppercase text-slate-400">Label (e.g. Before vs After)</Label>
                      <Input 
                        placeholder="Dashboard Screenshot, UI Preview..." 
                        value={item.label}
                        onChange={(e) => handleMediaChange(index, 'label', e.target.value)}
                        className="bg-white border-slate-200 h-10 rounded-lg text-xs"
                      />
                    </div>
                    <div className="md:col-span-4 space-y-1.5">
                      <Label className="text-[9px] font-bold uppercase text-slate-400">Professional Proof (Upload)</Label>
                      <div className="flex gap-2">
                        <Button 
                          type="button" 
                          variant="outline" 
                          className="w-full h-10 border-dashed border-slate-200 hover:border-primary hover:bg-primary/5 text-[10px] font-bold uppercase overflow-hidden"
                          onClick={() => document.getElementById(`file-upload-${index}`)?.click()}
                        >
                          {item.url ? <CheckCircle2 className="h-3 w-3 mr-2 text-green-500 shrink-0" /> : <Upload className="h-3 w-3 mr-2 shrink-0" />}
                          <span className="truncate">{item.url ? "File Ready" : "Choose File"}</span>
                        </Button>
                        <input 
                          id={`file-upload-${index}`}
                          type="file" 
                          className="hidden" 
                          accept={item.type === 'image' ? "image/*" : item.type === 'video' ? "video/*" : ".pdf,.doc,.docx"}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(index, file);
                          }}
                        />
                        {item.url && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button type="button" variant="outline" size="icon" className="h-10 w-10 shrink-0 border-slate-200">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl rounded-[2rem]">
                              <DialogHeader><DialogTitle className="uppercase tracking-tight font-black">Proof Preview</DialogTitle></DialogHeader>
                              <div className="mt-4 border rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center min-h-[300px] shadow-inner">
                                {item.type === 'image' ? (
                                  <img src={item.url} alt="Preview" className="max-w-full max-h-[600px] object-contain" />
                                ) : (
                                  <div className="flex flex-col items-center gap-4 text-slate-400 p-12">
                                    <FileText className="h-12 w-12" />
                                    <p className="text-sm font-bold uppercase tracking-widest">Document / Media Attached</p>
                                  </div>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </div>
                    <div className="md:col-span-1 flex justify-center pb-1">
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleRemoveMedia(index)}
                        className="text-slate-300 hover:text-red-500 h-8 w-8"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {media.length === 0 && (
                  <div className="p-8 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/30">
                    <ImageIcon className="h-8 w-8 text-slate-200 mx-auto mb-3" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No Visual Proof Attached</p>
                    <p className="text-[10px] text-slate-400 italic mt-1">Recommended: Upload a dashboard or UI preview to increase trust.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6 pt-8 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <LinkIcon className="h-3.5 w-3.5" /> Professional Links & References
                </Label>
                <Button type="button" variant="ghost" size="sm" onClick={handleAddLink} className="text-primary font-black uppercase text-[9px] tracking-widest">
                  <Plus className="h-3 w-3 mr-1" /> Add Link
                </Button>
              </div>
              
              <div className="space-y-4">
                {links.map((link, index) => (
                  <div key={index} className="grid gap-3 md:grid-cols-12 items-end bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                    <div className="md:col-span-4 space-y-1.5">
                      <Label className="text-[9px] font-bold uppercase text-slate-400">Label</Label>
                      <Select value={link.label} onValueChange={(v) => handleLinkChange(index, 'label', v)}>
                        <SelectTrigger className="h-10 bg-white border-slate-200 rounded-lg text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LINK_LABELS.map(l => (
                            <SelectItem key={l} value={l}>{l}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="md:col-span-7 space-y-1.5">
                      <Label className="text-[9px] font-bold uppercase text-slate-400">URL</Label>
                      <Input 
                        placeholder="https://..." 
                        value={link.url}
                        onChange={(e) => handleLinkChange(index, 'url', e.target.value)}
                        className="bg-white border-slate-200 h-10 rounded-lg text-xs"
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-center pb-1">
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleRemoveLink(index)}
                        disabled={links.length === 1}
                        className="text-slate-300 hover:text-red-500 h-8 w-8"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-10 flex justify-end gap-4 border-t border-slate-100">
              <Button type="button" variant="ghost" asChild className="font-bold text-slate-400 hover:text-slate-600">
                <Link href="/projects">Cancel</Link>
              </Button>
              <Button type="submit" className="brand-gradient text-white px-12 h-14 font-black uppercase tracking-widest shadow-2xl shadow-indigo-500/30 rounded-2xl">
                Create Artifact
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
