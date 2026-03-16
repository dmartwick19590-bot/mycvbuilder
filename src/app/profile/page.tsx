"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { 
  getProfile, 
  saveProfile, 
  getEducation, 
  saveEducation, 
  deleteEducation, 
  getSkills, 
  saveSkill, 
  deleteSkill,
  getWorkExperience,
  saveWorkExperience,
  deleteWorkExperience,
  updateWorkExperience,
  getWorkAchievements,
  saveWorkAchievement,
  deleteWorkAchievement,
  getCertifications,
  saveCertification,
  deleteCertification,
  getLanguages,
  saveLanguage,
  deleteLanguage,
  getAwards,
  saveAward,
  deleteAward,
  getVolunteerWork,
  saveVolunteerWork,
  deleteVolunteerWork,
  getPublications,
  savePublication,
  deletePublication,
  createAIJob,
  getAIJob,
  getProjects,
  updateProject
} from "@/lib/store"
import { 
  UserProfile, Education, Skill, WorkExperience, SkillCategory,
  WorkAchievement, Certification, Language, Award, VolunteerWork, Publication, Project
} from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { 
  User, 
  GraduationCap, 
  Code, 
  Save, 
  Plus, 
  Trash2, 
  Github, 
  Linkedin, 
  Globe, 
  Briefcase,
  History as HistoryIcon,
  Sparkles,
  Loader2,
  X,
  Award as AwardIcon,
  Languages,
  Trophy,
  Heart,
  BookOpen,
  LayoutGrid,
  MapPin,
  Clock,
  RotateCcw,
  Info,
  Wrench,
  Target,
  Layers,
  ChevronRight,
  ListChecks,
  Rocket,
  TrendingUp,
  FileText,
  Activity,
  DollarSign,
  Users,
  Box
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog"

const SKILL_CATEGORIES: SkillCategory[] = [
  'Frontend', 'Backend', 'Mobile', 'Database', 'DevOps', 'Tools', 'Soft Skills', 'Other'
]

export default function ProfilePage() {
  const { toast } = useToast()
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    yearsExperience: "",
    github: "",
    linkedin: "",
    website: ""
  })

  const [education, setEducation] = useState<Education[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [experiences, setExperiences] = useState<WorkExperience[]>([])
  const [allProjects, setAllProjects] = useState<Project[]>([])
  const [achievementsMap, setAchievementsMap] = useState<Record<string, WorkAchievement[]>>({})
  const [certs, setCerts] = useState<Certification[]>([])
  const [langs, setLangs] = useState<Language[]>([])
  const [awards, setAwards] = useState<Award[]>([])
  const [volunteers, setVolunteers] = useState<VolunteerWork[]>([])
  const [publications, setPublications] = useState<Publication[]>([])
  const [loading, setLoading] = useState(true)

  // New Item States
  const [newEdu, setNewEdu] = useState<Partial<Education>>({ 
    institution: "",
    degree: "",
    field: "",
    startDate: "",
    endDate: "",
    current: false, 
    achievements: [] 
  })
  const [newSkill, setNewSkill] = useState<Partial<Skill>>({ 
    name: "",
    category: 'Frontend', 
    level: 'Intermediate' 
  })
  const [newExp, setNewExp] = useState<Partial<WorkExperience>>({ 
    company: "",
    role: "",
    location: "",
    startDate: "",
    endDate: "",
    description: "", 
    responsibilities: "",
    internalProjects: "",
    current: false, 
    achievements: [], 
    technologies: [],
    employmentType: 'Full-time',
    usersImpacted: "",
    revenueGenerated: "",
    communitySize: "",
    performanceImprovement: ""
  })
  
  const [newAch, setNewAch] = useState({ title: "", description: "", impactMetric: "" })
  const [techInput, setTechInput] = useState("")
  const [editTechInputs, setEditTechInputs] = useState<Record<string, string>>({})
  const [newCert, setNewCert] = useState<Partial<Certification>>({ name: "", issuer: "", issueDate: "" })
  const [newLang, setNewLang] = useState<Partial<Language>>({ name: "", proficiency: 'Conversational' })
  const [newAward, setNewAward] = useState<Partial<Award>>({ title: "", issuer: "", date: "" })
  const [newVol, setNewVol] = useState<Partial<VolunteerWork>>({ organization: "", role: "", startDate: "" })
  const [newPub, setNewPub] = useState<Partial<Publication>>({ title: "", publisher: "", date: "" })

  const [isRefining, setIsRefining] = useState<string | null>(null)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)

  const fetchData = async () => {
    setLoading(true)
    const [prof, edu, sk, exp, achs, c, l, a, v, p, projects] = await Promise.all([
      getProfile(),
      getEducation(),
      getSkills(),
      getWorkExperience(),
      getWorkAchievements(),
      getCertifications(),
      getLanguages(),
      getAwards(),
      getVolunteerWork(),
      getPublications(),
      getProjects()
    ])
    if (prof) setProfile(prof)
    setEducation(edu)
    setSkills(sk)
    setExperiences(exp)
    setAllProjects(projects)
    
    const achMap = achs.reduce((acc, ach) => {
      if (!acc[ach.workId]) acc[ach.workId] = []
      acc[ach.workId].push(ach)
      return acc
    }, {} as Record<string, WorkAchievement[]>)
    setAchievementsMap(achMap)
    
    setCerts(c)
    setLangs(l)
    setAwards(a)
    setVolunteers(v)
    setPublications(p)
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
    return () => {
      if (pollingInterval.current) clearInterval(pollingInterval.current)
    }
  }, [])

  const groupedSkills = useMemo(() => {
    return skills.reduce((acc, skill) => {
      const category = skill.category || 'Other'
      if (!acc[category]) acc[category] = []
      acc[category].push(skill)
      return acc
    }, {} as Record<string, Skill[]>)
  }, [skills])

  // Career Timeline Data Logic
  const groupedByYear = useMemo(() => {
    const groups: Record<string, WorkExperience[]> = {};
    experiences.forEach(exp => {
      const yearMatch = exp.startDate?.match(/\d{4}/);
      const year = yearMatch ? yearMatch[0] : "Active";
      if (!groups[year]) groups[year] = [];
      groups[year].push(exp);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [experiences]);

  const handleSaveProfile = async () => {
    await saveProfile(profile)
    toast({ title: "Profile updated" })
  }

  const pollRefinementStatus = async (jobId: string, expId: string) => {
    try {
      const job = await getAIJob(jobId)
      if (!job) return

      setJobStatus(job.status)

      if (job.status === 'completed' && job.result) {
        await updateWorkExperience(expId, { achievements: job.result.achievementStatements, aiGeneratedAt: new Date().toISOString() })
        setIsRefining(null)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        fetchData()
        toast({ title: "Achievements Refined" })
      } else if (job.status === 'failed') {
        setIsRefining(null)
        setJobStatus(null)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Refinement failed", variant: "destructive", description: job.error })
      }
    } catch (error: any) {
      console.error("Polling error:", error?.message || error)
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current)
        pollingInterval.current = null
      }
      setIsRefining(null)
      setJobStatus(null)
    }
  }

  const handleRefineExperience = async (exp: WorkExperience, force = false) => {
    setIsRefining(exp.id)
    setJobStatus('pending')
    try {
      const jobId = await createAIJob('achievement_refinement', { experienceId: exp.id, forceRegenerate: force })
      
      const res = await fetch(`${window.location.origin}/api/worker`, { 
        method: "POST", 
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ jobId }) 
      })
      
      if (pollingInterval.current) clearInterval(pollingInterval.current)
      pollingInterval.current = setInterval(() => pollRefinementStatus(jobId, exp.id), 2000)
    } catch (error: any) {
      setIsRefining(null)
      setJobStatus(null)
      toast({ title: "Refinement failed", variant: "destructive", description: error.message })
    }
  }

  const handleAddEdu = async () => {
    if (!newEdu.institution || !newEdu.degree) return
    const edu: Education = {
      id: crypto.randomUUID(),
      institution: newEdu.institution!,
      degree: newEdu.degree!,
      field: newEdu.field || "",
      startDate: newEdu.startDate || "",
      endDate: newEdu.endDate,
      current: newEdu.current || false,
      description: newEdu.description,
      achievements: newEdu.achievements || []
    }
    await saveEducation(edu)
    setEducation([edu, ...education])
    setNewEdu({ institution: "", degree: "", field: "", startDate: "", endDate: "", current: false, achievements: [] })
    toast({ title: "Education added" })
  }

  const handleAddSkill = async () => {
    if (!newSkill.name) return
    const skill: Skill = {
      id: crypto.randomUUID(),
      name: newSkill.name!,
      category: newSkill.category as SkillCategory || 'Frontend',
      level: newSkill.level as any || 'Intermediate'
    }
    await saveSkill(skill)
    setSkills([skill, ...skills])
    setNewSkill({ name: "", category: 'Frontend', level: 'Intermediate' })
    toast({ title: "Skill added" })
  }

  const handleAddTechTag = () => {
    if (techInput.trim() && !newExp.technologies?.includes(techInput.trim())) {
      setNewExp({ ...newExp, technologies: [...(newExp.technologies || []), techInput.trim()] })
      setTechInput("")
    }
  }

  const handleRemoveTechTag = (tech: string) => {
    setNewExp({ ...newExp, technologies: newExp.technologies?.filter(t => t !== tech) })
  }

  const handleAddEditTechTag = async (exp: WorkExperience) => {
    const input = editTechInputs[exp.id] || ""
    if (input.trim() && !exp.technologies.includes(input.trim())) {
      const newTechs = [...exp.technologies, input.trim()]
      await updateWorkExperience(exp.id, { technologies: newTechs })
      setEditTechInputs({ ...editTechInputs, [exp.id]: "" })
      fetchData()
    }
  }

  const handleRemoveEditTechTag = async (exp: WorkExperience, tech: string) => {
    const newTechs = exp.technologies.filter(t => t !== tech)
    await updateWorkExperience(exp.id, { technologies: newTechs })
    fetchData()
  }

  const handleAddExp = async () => {
    if (!newExp.company || !newExp.role) return
    const exp: WorkExperience = {
      id: crypto.randomUUID(),
      company: newExp.company!,
      role: newExp.role!,
      startDate: newExp.startDate || "",
      endDate: newExp.endDate,
      current: newExp.current || false,
      description: newExp.description || "",
      responsibilities: newExp.responsibilities || "",
      internalProjects: newExp.internalProjects || "",
      location: newExp.location || "",
      employmentType: newExp.employmentType || "Full-time",
      achievements: [],
      technologies: newExp.technologies || [],
      usersImpacted: newExp.usersImpacted,
      revenueGenerated: newExp.revenueGenerated,
      communitySize: newExp.communitySize,
      performanceImprovement: newExp.performanceImprovement
    }
    await saveWorkExperience(exp)
    setExperiences([exp, ...experiences])
    setNewExp({ company: "", role: "", location: "", startDate: "", endDate: "", description: "", responsibilities: "", internalProjects: "", current: false, achievements: [], technologies: [], employmentType: 'Full-time', usersImpacted: "", revenueGenerated: "", communitySize: "", performanceImprovement: "" })
    toast({ title: "Experience added" })
  }

  const handleAddAch = async (workId: string) => {
    if (!newAch.title) return
    await saveWorkAchievement({ ...newAch, workId })
    setNewAch({ title: "", description: "", impactMetric: "" })
    fetchData()
    toast({ title: "Achievement captured" })
  }

  const handleToggleProjectLink = async (projectId: string, currentWorkId: string, isLinked: boolean) => {
    try {
      await updateProject(projectId, { workId: isLinked ? null : currentWorkId })
      fetchData()
      toast({ title: isLinked ? "Artifact Unlinked" : "Artifact Linked" })
    } catch (error: any) {
      toast({ title: "Update failed", variant: "destructive" })
    }
  }

  const handleSaveExpOverview = async (expId: string, data: Partial<WorkExperience>) => {
    await updateWorkExperience(expId, data)
    fetchData()
    toast({ title: "Changes saved" })
  }

  const handleAddCert = async () => {
    if (!newCert.name || !newCert.issuer) return
    const item: Certification = { id: crypto.randomUUID(), name: newCert.name!, issuer: newCert.issuer!, issueDate: newCert.issueDate || "" }
    await saveCertification(item)
    setCerts([item, ...certs])
    setNewCert({ name: "", issuer: "", issueDate: "" })
    toast({ title: "Certification added" })
  }

  const handleAddLang = async () => {
    if (!newLang.name) return
    const item: Language = { id: crypto.randomUUID(), name: newLang.name!, proficiency: newLang.proficiency as any || 'Conversational' }
    await saveLanguage(item)
    setLangs([item, ...langs])
    setNewLang({ name: "", proficiency: 'Conversational' })
    toast({ title: "Language added" })
  }

  const handleAddAward = async () => {
    if (!newAward.title || !newAward.issuer) return
    const item: Award = { id: crypto.randomUUID(), title: newAward.title!, issuer: newAward.issuer!, date: newAward.date || "" }
    await saveAward(item)
    setAwards([item, ...awards])
    setNewAward({ title: "", issuer: "", date: "" })
    toast({ title: "Award added" })
  }

  const handleAddVol = async () => {
    if (!newVol.organization || !newVol.role) return
    const item: VolunteerWork = { id: crypto.randomUUID(), organization: newVol.organization!, role: newVol.role!, startDate: newVol.startDate || "" }
    await saveVolunteerWork(item)
    setVolunteers([item, ...volunteers])
    setNewVol({ organization: "", role: "", startDate: "" })
    toast({ title: "Volunteer work added" })
  }

  const handleAddPub = async () => {
    if (!newPub.title || !newPub.publisher) return
    const item: Publication = { id: crypto.randomUUID(), title: newPub.title!, publisher: newPub.publisher!, date: newPub.date || "" }
    await savePublication(item)
    setPublications([item, ...publications])
    setNewPub({ title: "", publisher: "", date: "" })
    toast({ title: "Publication added" })
  }

  if (loading) {
    return (
      <div className="container mx-auto p-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-5xl p-6 space-y-10 pb-20">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground uppercase">Career Profile</h1>
        <p className="text-muted-foreground">Manage the structured career intelligence that powers your professional identity.</p>
      </header>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="bg-white/5 border border-white/5 p-1 flex-wrap h-auto">
          <TabsTrigger value="basic" className="font-bold"><User className="mr-2 h-4 w-4" /> Basic</TabsTrigger>
          <TabsTrigger value="experience" className="font-bold"><Briefcase className="mr-2 h-4 w-4" /> Work History</TabsTrigger>
          <TabsTrigger value="education" className="font-bold"><GraduationCap className="mr-2 h-4 w-4" /> Education</TabsTrigger>
          <TabsTrigger value="skills" className="font-bold"><Code className="mr-2 h-4 w-4" /> Skills</TabsTrigger>
          <TabsTrigger value="additional" className="font-bold"><LayoutGrid className="mr-2 h-4 w-4" /> Honors & More</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card className="glass-card">
            <CardHeader><CardTitle>Professional Profile</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2"><Label>Full Name</Label><Input value={profile.name || ""} onChange={e => setProfile({...profile, name: e.target.value})} className="bg-background/50" /></div>
                <div className="space-y-2"><Label>Professional Title</Label><Input value={profile.title || ""} onChange={e => setProfile({...profile, title: e.target.value})} className="bg-background/50" /></div>
                <div className="space-y-2"><Label>Years of Experience</Label><Input value={profile.yearsExperience || ""} onChange={e => setProfile({...profile, yearsExperience: e.target.value})} className="bg-background/50" placeholder="e.g. 5+" /></div>
                <div className="space-y-2"><Label>Email</Label><Input value={profile.email || ""} onChange={e => setProfile({...profile, email: e.target.value})} className="bg-background/50" /></div>
                <div className="space-y-2"><Label>Location</Label><Input value={profile.location || ""} onChange={e => setProfile({...profile, location: e.target.value})} className="bg-background/50" /></div>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2"><Label className="flex items-center gap-2"><Linkedin className="h-3 w-3" /> LinkedIn</Label><Input value={profile.linkedin || ""} onChange={e => setProfile({...profile, linkedin: e.target.value})} className="bg-background/50" /></div>
                <div className="space-y-2"><Label className="flex items-center gap-2"><Github className="h-3 w-3" /> GitHub</Label><Input value={profile.github || ""} onChange={e => setProfile({...profile, github: e.target.value})} className="bg-background/50" /></div>
                <div className="space-y-2"><Label className="flex items-center gap-2"><Globe className="h-3 w-3" /> Website</Label><Input value={profile.website || ""} onChange={e => setProfile({...profile, website: e.target.value})} className="bg-background/50" /></div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label>Professional Summary (AI Target Anchor)</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3.5 w-3.5 text-slate-300 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>This anchors your entire career narrative. The AI will refine this to match your Target Role during CV generation.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Textarea value={profile.summary || ""} onChange={e => setProfile({...profile, summary: e.target.value})} className="min-h-[120px] bg-background/50" placeholder="A short 2-3 sentence introduction..." />
              </div>
              <div className="pt-6 flex justify-end"><Button onClick={handleSaveProfile} className="bg-primary shadow-lg shadow-primary/20 font-bold"><Save className="mr-2 h-4 w-4" /> Save Profile</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experience" className="animate-in fade-in duration-500">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Left Side: Job Info Form & History Trace */}
            <div className="lg:col-span-7 space-y-10">
              <Card className="glass-card border-indigo-100 bg-indigo-50/5 shadow-xl overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b">
                  <CardTitle className="flex items-center gap-2 uppercase tracking-tight">
                    <Layers className="h-5 w-5 text-primary" /> Add Career Intelligence Layer
                  </CardTitle>
                  <CardDescription>Capture structured data across 4 layers to power senior-level AI synthesis.</CardDescription>
                </CardHeader>
                <CardContent className="pt-8 space-y-8">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2"><Label className="text-xs font-bold uppercase text-slate-500">Company *</Label><Input value={newExp.company || ""} onChange={e => setNewExp({...newExp, company: e.target.value})} placeholder="e.g. Atlas DeFi" className="h-11" /></div>
                    <div className="space-y-2"><Label className="text-xs font-bold uppercase text-slate-500">Job Title *</Label><Input value={newExp.role || ""} onChange={e => setNewExp({...newExp, role: e.target.value})} placeholder="e.g. Lead Full Stack Developer" className="h-11" /></div>
                    <div className="space-y-2"><Label className="text-xs font-bold uppercase text-slate-500">Location</Label><div className="relative"><MapPin className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9 h-11" value={newExp.location || ""} onChange={e => setNewExp({...newExp, location: e.target.value})} placeholder="e.g. Remote / Lagos, Nigeria" /></div></div>
                    <div className="space-y-2"><Label className="text-xs font-bold uppercase text-slate-500">Role Context</Label>
                      <Select value={newExp.employmentType} onValueChange={(v: any) => setNewExp({...newExp, employmentType: v})}>
                        <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Full-time">Full-time</SelectItem>
                          <SelectItem value="Freelance">Freelance</SelectItem>
                          <SelectItem value="Contract">Contract</SelectItem>
                          <SelectItem value="Volunteer">Volunteer</SelectItem>
                          <SelectItem value="Open Source">Open Source</SelectItem>
                          <SelectItem value="Community Role">Community Role</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Start Date</Label><Input value={newExp.startDate || ""} onChange={e => setNewExp({...newExp, startDate: e.target.value})} placeholder="Jan 2025" className="h-11" /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">End Date</Label><Input value={newExp.endDate || ""} onChange={e => setNewExp({...newExp, endDate: e.target.value})} placeholder="Present" className="h-11" /></div>
                  </div>

                  <Tabs defaultValue="overview" className="border rounded-2xl overflow-hidden bg-white shadow-sm">
                    <TabsList className="w-full justify-start rounded-none border-b h-12 bg-slate-50/50 p-0">
                      <TabsTrigger value="overview" className="flex-1 rounded-none data-[state=active]:bg-white data-[state=active]:shadow-none border-r font-bold text-xs"><Target className="h-3 w-3 mr-2" /> Overview</TabsTrigger>
                      <TabsTrigger value="responsibilities" className="flex-1 rounded-none data-[state=active]:bg-white data-[state=active]:shadow-none border-r font-bold text-xs"><ListChecks className="h-3 w-3 mr-2" /> Responsibilities</TabsTrigger>
                      <TabsTrigger value="achievements" className="flex-1 rounded-none data-[state=active]:bg-white data-[state=active]:shadow-none border-r font-bold text-xs"><Rocket className="h-3 w-3 mr-2" /> Achievements</TabsTrigger>
                      <TabsTrigger value="projects" className="flex-1 rounded-none data-[state=active]:bg-white data-[state=active]:shadow-none border-r font-bold text-xs"><Box className="h-3 w-3 mr-2" /> Projects</TabsTrigger>
                      <TabsTrigger value="tools" className="flex-1 rounded-none data-[state=active]:bg-white data-[state=active]:shadow-none border-r font-bold text-xs"><Wrench className="h-3 w-3 mr-2" /> Tools</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="overview" className="p-6 m-0 animate-in fade-in duration-300 space-y-6">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Layer 1: Role Summary</Label>
                          <Tooltip>
                            <TooltipTrigger asChild><Info className="h-3 w-3 text-slate-300 cursor-help" /></TooltipTrigger>
                            <TooltipContent><p>A 1-sentence strategic overview of your purpose in this role.</p></TooltipContent>
                          </Tooltip>
                        </div>
                        <Textarea value={newExp.description || ""} onChange={e => setNewExp({...newExp, description: e.target.value})} placeholder="Describe your core mission and primary objective..." className="min-h-[80px] bg-slate-50/50" />
                      </div>

                      <div className="space-y-4 pt-4 border-t border-dashed">
                        <div className="flex items-center gap-2">
                          <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Job Impact Metrics</Label>
                          <Tooltip>
                            <TooltipTrigger asChild><Info className="h-3 w-3 text-slate-300 cursor-help" /></TooltipTrigger>
                            <TooltipContent><p>Quantifiable data points that AI can use to generate senior-level resume bullets.</p></TooltipContent>
                          </Tooltip>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1.5"><Users className="h-3 w-3" /> Users Impacted</Label>
                            <Input value={newExp.usersImpacted || ""} onChange={e => setNewExp({...newExp, usersImpacted: e.target.value})} placeholder="e.g. 2000+" className="h-9" />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1.5"><DollarSign className="h-3 w-3" /> Revenue Generated</Label>
                            <Input value={newExp.revenueGenerated || ""} onChange={e => setNewExp({...newExp, revenueGenerated: e.target.value})} placeholder="e.g. $50k ARR" className="h-9" />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1.5"><Activity className="h-3 w-3" /> Performance improvement</Label>
                            <Input value={newExp.performanceImprovement || ""} onChange={e => setNewExp({...newExp, performanceImprovement: e.target.value})} placeholder="e.g. 40% speed boost" className="h-9" />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1.5"><Globe className="h-3 w-3" /> Community Size</Label>
                            <Input value={newExp.communitySize || ""} onChange={e => setNewExp({...newExp, communitySize: e.target.value})} placeholder="e.g. 15k members" className="h-9" />
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="responsibilities" className="p-6 m-0 animate-in fade-in duration-300">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Layer 2: Core Responsibilities</Label>
                          <Tooltip>
                            <TooltipTrigger asChild><Info className="h-3 w-3 text-slate-300 cursor-help" /></TooltipTrigger>
                            <TooltipContent><p>List your primary duties. This helps the AI extract skills and keywords for ATS matching.</p></TooltipContent>
                          </Tooltip>
                        </div>
                        <Textarea value={newExp.responsibilities || ""} onChange={e => setNewExp({...newExp, responsibilities: e.target.value})} placeholder="e.g. Managed a team of 5, led architectural decisions, architected the CI/CD pipeline..." className="min-h-[100px] bg-slate-50/50" />
                      </div>
                    </TabsContent>

                    <TabsContent value="projects" className="p-6 m-0 animate-in fade-in duration-300">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Layer 4: Internal Key Projects</Label>
                          <Tooltip>
                            <TooltipTrigger asChild><Info className="h-3 w-3 text-slate-300 cursor-help" /></TooltipTrigger>
                            <TooltipContent><p>List high-impact initiatives you completed during this tenure.</p></TooltipContent>
                          </Tooltip>
                        </div>
                        <Textarea value={newExp.internalProjects || ""} onChange={e => setNewExp({...newExp, internalProjects: e.target.value})} placeholder="e.g. Successfully migrated legacy monolithic system to microservices..." className="min-h-[100px] bg-slate-50/50" />
                      </div>
                    </TabsContent>

                    <TabsContent value="tools" className="p-6 m-0 animate-in fade-in duration-300 space-y-4">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Layer 3: Tools & Skills Used</Label>
                          <Tooltip>
                            <TooltipTrigger asChild><Info className="h-3 w-3 text-slate-300 cursor-help" /></TooltipTrigger>
                            <TooltipContent><p>Track the specific tools used in this job. Helps AI build your skill frequency profile.</p></TooltipContent>
                          </Tooltip>
                        </div>
                        <div className="flex gap-2">
                          <Input placeholder="Add a tool (e.g. Redis, Figma)..." value={techInput} onChange={e => setTechInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddTechTag()} className="h-11" />
                          <Button variant="outline" onClick={handleAddTechTag} className="h-11 w-11 p-0 border-slate-200"><Plus className="h-4 w-4" /></Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {newExp.technologies?.map(tech => (
                            <Badge key={tech} className="bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200 py-1 px-3">
                              {tech} <button onClick={() => handleRemoveTechTag(tech)} className="ml-2 hover:text-red-500"><X className="h-3 w-3" /></button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>

                  <Button onClick={handleAddExp} className="w-full brand-gradient text-white font-black uppercase tracking-widest h-12 shadow-xl shadow-indigo-500/20"><Plus className="mr-2 h-4 w-4" /> Add Structured Experience</Button>
                </CardContent>
              </Card>
              
              <div className="space-y-8">
                <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-2 text-slate-900">
                  <HistoryIcon className="h-5 w-5 text-slate-400" /> Career History Trace
                </h2>
                {experiences.map(exp => {
                  const hasRefinedAchievements = exp.achievements.length > 0;
                  const processingThis = isRefining === exp.id;
                  const structuredAchievements = achievementsMap[exp.id] || [];
                  
                  return (
                    <Card key={exp.id} className="glass-card border-l-4 border-l-primary hover:shadow-lg transition-all overflow-hidden">
                      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-4 bg-slate-50/30">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-xl font-black uppercase tracking-tight">{exp.role}</CardTitle>
                            <Badge variant="outline" className="text-[10px] font-bold text-primary border-primary/20">{exp.employmentType}</Badge>
                          </div>
                          <CardDescription className="flex items-center gap-3 text-foreground/70 font-medium flex-wrap">
                            <span className="text-primary font-black uppercase tracking-tighter">{exp.company}</span>
                            <span className="h-1 w-1 rounded-full bg-slate-300" />
                            <span className="flex items-center gap-1 font-bold"><Clock className="h-3 w-3" /> {exp.startDate} – {exp.endDate || 'Present'}</span>
                          </CardDescription>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handleRefineExperience(exp, hasRefinedAchievements)} 
                                disabled={!!isRefining} 
                                className={cn(
                                  "border-primary/20 text-primary hover:bg-primary/5 min-w-[160px] font-bold uppercase text-[10px] tracking-widest",
                                  hasRefinedAchievements && "bg-primary/5 border-primary/40",
                                  processingThis && "border-indigo-500 animate-pulse"
                                )}
                              >
                                {processingThis ? (
                                  <><Loader2 className="h-3 w-3 animate-spin mr-2" />{jobStatus === 'pending' ? "Queuing..." : "Generating..."}</>
                                ) : (
                                  <>{hasRefinedAchievements ? <RotateCcw className="h-3.5 w-3.5 mr-2" /> : <Sparkles className="h-3.5 w-3.5 mr-2" />} {hasRefinedAchievements ? "Regenerate" : "✨ Generate Achievements"}</>
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Transforms structured layers and metrics into high-impact CV achievement bullets.</p></TooltipContent>
                          </Tooltip>
                          <Button variant="ghost" size="icon" onClick={() => { deleteWorkExperience(exp.id); setExperiences(experiences.filter(e => e.id !== exp.id)) }} className="text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </CardHeader>
                      <CardContent className="p-0">
                        <Tabs defaultValue="overview" className="w-full">
                          <TabsList className="w-full justify-start rounded-none border-y bg-slate-50/20 h-10 px-4">
                            <TabsTrigger value="overview" className="text-[10px] font-black uppercase tracking-widest px-4">Overview</TabsTrigger>
                            <TabsTrigger value="responsibilities" className="text-[10px] font-black uppercase tracking-widest px-4">Responsibilities</TabsTrigger>
                            <TabsTrigger value="achievements" className="text-[10px] font-black uppercase tracking-widest px-4">Achievements</TabsTrigger>
                            <TabsTrigger value="projects" className="text-[10px] font-black uppercase tracking-widest px-4">Projects</TabsTrigger>
                            <TabsTrigger value="tools" className="text-[10px] font-black uppercase tracking-widest px-4">Tools</TabsTrigger>
                          </TabsList>
                          
                          <TabsContent value="overview" className="p-6 m-0 animate-in fade-in duration-300 space-y-8">
                            <div className="space-y-3">
                              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Role Summary</Label>
                              <Textarea 
                                defaultValue={exp.description} 
                                onBlur={(e) => handleSaveExpOverview(exp.id, { description: e.target.value })}
                                className="min-h-[80px] bg-slate-50/30 text-sm italic"
                              />
                            </div>

                            <div className="space-y-4 pt-4 border-t border-dashed">
                              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Job Impact Metrics</Label>
                              <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-1.5">
                                  <Label className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1.5"><Users className="h-3 w-3" /> Users Impacted</Label>
                                  <Input 
                                    defaultValue={exp.usersImpacted} 
                                    onBlur={(e) => handleSaveExpOverview(exp.id, { usersImpacted: e.target.value })} 
                                    className="h-9 bg-slate-50/30"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <Label className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1.5"><DollarSign className="h-3 w-3" /> Revenue Generated</Label>
                                  <Input 
                                    defaultValue={exp.revenueGenerated} 
                                    onBlur={(e) => handleSaveExpOverview(exp.id, { revenueGenerated: e.target.value })} 
                                    className="h-9 bg-slate-50/30"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <Label className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1.5"><Activity className="h-3 w-3" /> Performance improvement</Label>
                                  <Input 
                                    defaultValue={exp.performanceImprovement} 
                                    onBlur={(e) => handleSaveExpOverview(exp.id, { performanceImprovement: e.target.value })} 
                                    className="h-9 bg-slate-50/30"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <Label className="text-[9px] font-bold uppercase text-slate-400 flex items-center gap-1.5"><Globe className="h-3 w-3" /> Community Size</Label>
                                  <Input 
                                    defaultValue={exp.communitySize} 
                                    onBlur={(e) => handleSaveExpOverview(exp.id, { communitySize: e.target.value })} 
                                    className="h-9 bg-slate-50/30"
                                  />
                                </div>
                              </div>
                            </div>
                          </TabsContent>

                          <TabsContent value="responsibilities" className="p-6 m-0 animate-in fade-in duration-300">
                            <div className="space-y-3">
                              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Core Responsibilities</Label>
                              <Textarea 
                                defaultValue={exp.responsibilities} 
                                onBlur={(e) => handleSaveExpOverview(exp.id, { responsibilities: e.target.value })}
                                className="min-h-[120px] bg-slate-50/30 text-sm"
                              />
                            </div>
                          </TabsContent>

                          <TabsContent value="achievements" className="p-6 m-0 animate-in fade-in duration-300 space-y-8">
                            <div className="space-y-6">
                              <div className="flex items-center justify-between border-b pb-2">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 flex items-center gap-2">
                                  <Target className="h-3.5 w-3.5" /> Structured raw achievements
                                </h4>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button variant="ghost" size="sm" className="text-primary font-black uppercase text-[9px] tracking-widest h-7">
                                      <Plus className="h-3 w-3 mr-1" /> Add raw win
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Capture Professional Achievement</DialogTitle>
                                      <DialogDescription>Define a high-impact win with a title, description, and metric.</DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4 pt-4">
                                      <div className="space-y-2">
                                        <Label>Achievement Title</Label>
                                        <Input placeholder="e.g. Improved Platform Performance" value={newAch.title} onChange={e => setNewAch({...newAch, title: e.target.value})} />
                                      </div>
                                      <div className="space-y-2">
                                        <Label>Strategic Description</Label>
                                        <Textarea placeholder="How did you achieve this?" value={newAch.description} onChange={e => setNewAch({...newAch, description: e.target.value})} />
                                      </div>
                                      <div className="space-y-2">
                                        <Label>Impact Metric (Critical)</Label>
                                        <Input placeholder="e.g. Reduced load time by 40%" value={newAch.impactMetric} onChange={e => setNewAch({...newAch, impactMetric: e.target.value})} />
                                      </div>
                                      <Button onClick={() => handleAddAch(exp.id)} className="w-full brand-gradient text-white">Save Achievement</Button>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              </div>

                              <div className="grid gap-4">
                                {structuredAchievements.map((ach) => (
                                  <Card key={ach.id} className="border-slate-100 bg-slate-50/50">
                                    <CardContent className="p-4 flex justify-between gap-4">
                                      <div className="space-y-1">
                                        <p className="text-xs font-black uppercase tracking-tight text-slate-900">{ach.title}</p>
                                        <p className="text-[11px] text-slate-500 leading-relaxed italic">{ach.description}</p>
                                        {ach.impactMetric && (
                                          <Badge className="mt-2 bg-indigo-50 text-indigo-600 border-indigo-100 font-bold text-[9px] uppercase">
                                            <TrendingUp className="h-3 w-3 mr-1" /> {ach.impactMetric}
                                          </Badge>
                                        )}
                                      </div>
                                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-red-500" onClick={() => { deleteWorkAchievement(ach.id); fetchData(); }}>
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </Button>
                                    </CardContent>
                                  </Card>
                                ))}
                                {structuredAchievements.length === 0 && (
                                  <p className="text-xs text-slate-400 italic text-center py-4">No structured achievements recorded for this role yet.</p>
                                )}
                              </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-dashed">
                              <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                                  <Sparkles className="h-3.5 w-3.5" /> AI Refined Statements
                                </h4>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => handleRefineExperience(exp, true)}
                                  disabled={!!isRefining}
                                  className="text-[9px] font-black uppercase tracking-widest h-7 border-primary/20 text-primary hover:bg-primary/5"
                                >
                                  {processingThis ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Sparkles className="h-3 w-3 mr-1" />}
                                  ✨ Generate Achievements
                                </Button>
                              </div>
                              {exp.achievements.length > 0 ? (
                                <ul className="space-y-3">
                                  {exp.achievements.map((a, i) => (
                                    <li key={i} className="text-sm flex gap-3 text-slate-700 leading-relaxed font-medium">
                                      <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" /> {a}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
                                  <Sparkles className="h-5 w-5 text-slate-200" />
                                  <p className="text-xs text-slate-400 italic">No refined statements generated yet. Click "Generate Achievements" to start.</p>
                                </div>
                              )}
                            </div>
                          </TabsContent>

                          <TabsContent value="projects" className="p-6 m-0 animate-in fade-in duration-300 space-y-8">
                            <div className="space-y-3">
                              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Internal Key Projects</Label>
                              <Textarea 
                                defaultValue={exp.internalProjects} 
                                onBlur={(e) => handleSaveExpOverview(exp.id, { internalProjects: e.target.value })}
                                className="min-h-[120px] bg-slate-50/30 text-sm"
                              />
                            </div>

                            <div className="space-y-4 pt-4 border-t border-dashed">
                              <div className="flex items-center justify-between">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Linked Artifacts</h4>
                                <Tooltip>
                                  <TooltipTrigger asChild><Info className="h-3.5 w-3.5 text-slate-300 cursor-help" /></TooltipTrigger>
                                  <TooltipContent><p>Link existing professional artifacts to this role to build a cohesive narrative.</p></TooltipContent>
                                </Tooltip>
                              </div>
                              
                              <div className="space-y-2">
                                {allProjects.map(p => {
                                  const isLinked = p.workId === exp.id;
                                  const isLinkedToOther = p.workId && p.workId !== exp.id;
                                  if (isLinkedToOther) return null;

                                  return (
                                    <div key={p.id} className="flex items-center space-x-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white transition-colors">
                                      <Checkbox 
                                        id={`link-${exp.id}-${p.id}`}
                                        checked={isLinked}
                                        onCheckedChange={() => handleToggleProjectLink(p.id, exp.id, isLinked)}
                                      />
                                      <label htmlFor={`link-${exp.id}-${p.id}`} className="flex-1 text-xs font-bold text-slate-700 cursor-pointer">{p.name}</label>
                                      <Badge variant="outline" className="text-[8px] font-black uppercase">{p.type.split(' ')[0]}</Badge>
                                    </div>
                                  );
                                })}
                                {allProjects.length === 0 && (
                                  <p className="text-xs text-slate-400 italic text-center py-4">No artifacts created yet. Visit Projects to add one.</p>
                                )}
                              </div>
                            </div>
                          </TabsContent>

                          <TabsContent value="tools" className="p-6 m-0 animate-in fade-in duration-300 space-y-6">
                            <div className="space-y-4">
                              <div className="flex items-center gap-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Manage Tools / Skills Used</Label>
                              </div>
                              <div className="flex gap-2">
                                <Input 
                                  placeholder="Add a tool (e.g. Next.js, Figma)..." 
                                  value={editTechInputs[exp.id] || ""} 
                                  onChange={e => setEditTechInputs({ ...editTechInputs, [exp.id]: e.target.value })} 
                                  onKeyDown={e => e.key === 'Enter' && handleAddEditTechTag(exp)} 
                                  className="h-10" 
                                />
                                <Button variant="outline" onClick={() => handleAddEditTechTag(exp)} className="h-10 w-10 p-0 border-slate-200"><Plus className="h-4 w-4" /></Button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {exp.technologies && exp.technologies.length > 0 ? (
                                  exp.technologies.map(t => (
                                    <Badge key={t} className="bg-slate-50 border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 group transition-colors py-1.5 px-3 cursor-default">
                                      {t} <button onClick={() => handleRemoveEditTechTag(exp, t)} className="ml-2 hover:text-red-500 opacity-40 group-hover:opacity-100"><X className="h-3 w-3" /></button>
                                    </Badge>
                                  ))
                                ) : (
                                  <p className="text-xs text-slate-400 italic">No tools specified for this role.</p>
                                )}
                              </div>
                            </div>
                          </TabsContent>
                        </Tabs>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>

            {/* Right Side: Timeline Preview (Sticky) */}
            <div className="lg:col-span-5 sticky top-24 space-y-6">
              <div className="flex flex-col gap-1">
                <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <HistoryIcon className="h-4 w-4 text-primary" /> Career Timeline Preview
                </h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Visual map of your professional evolution</p>
              </div>

              {experiences.length > 0 ? (
                <Card className="glass-card border-slate-200 bg-white shadow-xl overflow-hidden rounded-[2rem]">
                  <CardContent className="pt-10 pb-12 px-8">
                    <div className="space-y-12 relative before:absolute before:inset-0 before:left-2.5 before:h-full before:w-0.5 before:bg-slate-100">
                      {groupedByYear.map(([year, exps]) => (
                        <div key={year} className="relative pl-10">
                          <div className="absolute left-0 top-1 h-5 w-5 rounded-full bg-white border-4 border-primary z-10 shadow-sm" />
                          <div className="space-y-6">
                            <div className="inline-flex bg-primary text-white px-4 py-1 rounded-lg font-headline font-black text-lg shadow-lg shadow-primary/20">
                              {year}
                            </div>
                            <div className="space-y-6">
                              {exps.map(e => (
                                <div key={e.id} className="group relative p-4 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-slate-50/50 transition-all">
                                  <p className="text-sm font-black uppercase tracking-tight text-slate-900 group-hover:text-primary transition-colors">{e.role}</p>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{e.company}</p>
                                  <div className="mt-3 flex flex-wrap gap-1.5">
                                    {e.technologies.slice(0, 3).map(t => (
                                      <span key={t} className="text-[8px] font-black uppercase px-1.5 py-0.5 bg-white border rounded text-slate-400">{t}</span>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50 p-12 text-center rounded-[2rem]">
                  <HistoryIcon className="h-10 w-10 text-slate-200 mx-auto mb-4" />
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Timeline Pending</p>
                  <p className="text-[10px] text-slate-400 mt-2 italic">"Your professional trace will appear here once history is added."</p>
                </Card>
              )}

              {/* Tips for better AI results */}
              <div className="p-6 rounded-3xl bg-indigo-900 text-white space-y-4 shadow-2xl shadow-indigo-500/20">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <p className="text-[10px] font-black uppercase tracking-[0.2em]">Strategy Insight</p>
                </div>
                <p className="text-xs font-medium leading-relaxed text-indigo-100">
                  Fill in the <span className="text-primary font-bold">Impact Metrics</span> and <span className="text-primary font-bold">Technologies</span> tabs to provide the AI with the high-signal context it needs to build senior-level achievement statements.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="education" className="space-y-6">
           <Card className="glass-card">
            <CardHeader><CardTitle>Add Education</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2"><Label>Institution</Label><Input value={newEdu.institution || ""} onChange={e => setNewEdu({...newEdu, institution: e.target.value})} placeholder="e.g. University of Lagos" /></div>
                <div className="space-y-2"><Label>Degree</Label><Input value={newEdu.degree || ""} onChange={e => setNewEdu({...newEdu, degree: e.target.value})} placeholder="e.g. BSc" /></div>
                <div className="space-y-2"><Label>Field of Study</Label><Input value={newEdu.field || ""} onChange={e => setNewEdu({...newEdu, field: e.target.value})} placeholder="e.g. Computer Science" /></div>
                <div className="space-y-2"><Label>Graduation Year</Label><Input value={newEdu.endDate || ""} onChange={e => setNewEdu({...newEdu, endDate: e.target.value})} placeholder="2022" /></div>
              </div>
              <Button onClick={handleAddEdu} className="w-full bg-secondary font-bold"><Plus className="mr-2 h-4 w-4" /> Add Education</Button>
            </CardContent>
          </Card>
          <div className="space-y-4">
            {education.map(edu => (
              <Card key={edu.id} className="glass-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <CardTitle className="text-lg uppercase tracking-tight font-black">{edu.degree} in {edu.field}</CardTitle>
                    <CardDescription className="font-bold text-primary uppercase text-[10px] tracking-widest">{edu.institution} • {edu.endDate}</CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => { deleteEducation(edu.id); setEducation(education.filter(e => e.id !== edu.id)) }} className="text-slate-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></Button>
                </CardHeader>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          <Card className="glass-card">
            <CardHeader><CardTitle>Add Skill</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2"><Label>Skill Name</Label><Input value={newSkill.name || ""} onChange={e => setNewSkill({...newSkill, name: e.target.value})} placeholder="e.g. Next.js" /></div>
                <div className="space-y-2"><Label>Category</Label>
                  <Select value={newSkill.category} onValueChange={(v: any) => setNewSkill({...newSkill, category: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SKILL_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 pt-8"><Button onClick={handleAddSkill} className="w-full bg-secondary font-bold"><Plus className="mr-2 h-4 w-4" /> Add Skill</Button></div>
              </div>
            </CardContent>
          </Card>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(groupedSkills).map(([category, items]) => (
              <Card key={category} className="glass-card">
                <CardHeader className="pb-3 border-b border-white/5"><CardTitle className="text-[10px] uppercase tracking-[0.2em] text-primary font-black">{category}</CardTitle></CardHeader>
                <CardContent className="pt-4 flex flex-wrap gap-2">
                  {items.map(skill => (
                    <Badge key={skill.id} className="bg-slate-50 border-slate-200 text-slate-600 hover:bg-destructive/10 hover:text-destructive group transition-colors cursor-pointer py-1.5" onClick={() => { deleteSkill(skill.id); setSkills(skills.filter(s => s.id !== skill.id)) }}>
                      {skill.name} <X className="h-3 w-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Badge>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="additional" className="space-y-10">
          <div className="grid gap-8 md:grid-cols-2">
            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center gap-2"><AwardIcon className="h-5 w-5 text-primary" /><CardTitle className="uppercase tracking-tight text-lg">Certifications</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Name</Label><Input value={newCert.name || ""} onChange={e => setNewCert({...newCert, name: e.target.value})} /></div>
                <div className="space-y-2"><Label>Issuer</Label><Input value={newCert.issuer || ""} onChange={e => setNewCert({...newCert, issuer: e.target.value})} /></div>
                <Button onClick={handleAddCert} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Cert</Button>
                <div className="space-y-2 pt-4">
                  {certs.map(c => (
                    <div key={c.id} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100">
                      <span className="text-sm font-medium">{c.name} <span className="text-muted-foreground">({c.issuer})</span></span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { deleteCertification(c.id); setCerts(certs.filter(i => i.id !== c.id)) }}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center gap-2"><Languages className="h-5 w-5 text-primary" /><CardTitle className="uppercase tracking-tight text-lg">Languages</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Language</Label><Input value={newLang.name || ""} onChange={e => setNewLang({...newLang, name: e.target.value})} /></div>
                <div className="space-y-2"><Label>Proficiency</Label>
                  <Select value={newLang.proficiency} onValueChange={(v: any) => setNewLang({...newLang, proficiency: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Basic">Basic</SelectItem>
                      <SelectItem value="Conversational">Conversational</SelectItem>
                      <SelectItem value="Fluent">Fluent</SelectItem>
                      <SelectItem value="Native">Native</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleAddLang} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Language</Button>
                <div className="flex flex-wrap gap-2 pt-4">
                  {langs.map(l => (
                    <Badge key={l.id} className="gap-2 bg-indigo-50 border-indigo-100 text-indigo-700">{l.name} <span className="opacity-50 font-bold">• {l.proficiency}</span> <X className="h-3 w-3 cursor-pointer" onClick={() => { deleteLanguage(l.id); setLangs(langs.filter(i => i.id !== l.id)) }} /></Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center gap-2"><Trophy className="h-5 w-5 text-primary" /><CardTitle className="uppercase tracking-tight text-lg">Awards</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input placeholder="Award Title" value={newAward.title || ""} onChange={e => setNewAward({...newAward, title: e.target.value})} />
                <Input placeholder="Issuer" value={newAward.issuer || ""} onChange={e => setNewAward({...newAward, issuer: e.target.value})} />
                <Button onClick={handleAddAward} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Award</Button>
                <div className="space-y-2 pt-4">
                  {awards.map(a => (
                    <div key={a.id} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100 text-sm">
                      <span className="font-bold">{a.title}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { deleteAward(a.id); setAwards(awards.filter(i => i.id !== a.id)) }}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center gap-2"><Heart className="h-5 w-5 text-primary" /><CardTitle className="uppercase tracking-tight text-lg">Volunteer Work</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input placeholder="Organization" value={newVol.organization || ""} onChange={e => setNewVol({...newVol, organization: e.target.value})} />
                <Input placeholder="Role" value={newVol.role || ""} onChange={e => setNewVol({...newVol, role: e.target.value})} />
                <Button onClick={handleAddVol} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Volunteer</Button>
                <div className="space-y-2 pt-4">
                  {volunteers.map(v => (
                    <div key={v.id} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100 text-sm">
                      <span className="font-bold">{v.role} at {v.organization}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { deleteVolunteerWork(v.id); setVolunteers(volunteers.filter(i => i.id !== v.id)) }}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card md:col-span-2">
              <CardHeader className="flex flex-row items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /><CardTitle className="uppercase tracking-tight text-lg">Publications</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Input placeholder="Title" value={newPub.title || ""} onChange={e => setNewPub({...newPub, title: e.target.value})} />
                  <Input placeholder="Publisher" value={newPub.publisher || ""} onChange={e => setNewPub({...newPub, publisher: e.target.value})} />
                </div>
                <Button onClick={handleAddPub} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Publication</Button>
                <div className="space-y-2 pt-4">
                  {publications.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-100 text-sm">
                      <span className="font-bold">{p.title} ({p.publisher})</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { deletePublication(p.id); setPublications(publications.filter(i => i.id !== p.id)) }}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
