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
  getAIJob
} from "@/lib/store"
import { 
  UserProfile, Education, Skill, WorkExperience, SkillCategory,
  Certification, Language, Award, VolunteerWork, Publication
} from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
  Info
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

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
    current: false, 
    achievements: [], 
    technologies: [],
    employmentType: 'Full-time'
  })
  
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
    const [prof, edu, sk, exp, c, l, a, v, p] = await Promise.all([
      getProfile(),
      getEducation(),
      getSkills(),
      getWorkExperience(),
      getCertifications(),
      getLanguages(),
      getAwards(),
      getVolunteerWork(),
      getPublications()
    ])
    if (prof) setProfile(prof)
    setEducation(edu)
    setSkills(sk)
    setExperiences(exp)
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
      
      // TRIGGER BACKGROUND WORKER
      const res = await fetch(`${window.location.origin}/api/worker`, { 
        method: "POST", 
        headers: { 
          "Content-Type": "application/json" 
        },
        credentials: "include",
        body: JSON.stringify({ jobId }) 
      })
      const text = await res.text()
      console.log("SERVER RESPONSE:", text)
      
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
      location: newExp.location || "",
      employmentType: newExp.employmentType || "Full-time",
      achievements: [],
      technologies: newExp.technologies || []
    }
    await saveWorkExperience(exp)
    setExperiences([exp, ...experiences])
    setNewExp({ company: "", role: "", location: "", startDate: "", endDate: "", description: "", current: false, achievements: [], technologies: [], employmentType: 'Full-time' })
    toast({ title: "Experience added" })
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
        <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground">Career Profile</h1>
        <p className="text-muted-foreground">Manage the structured data that powers your professional identity.</p>
      </header>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="bg-white/5 border border-white/5 p-1 flex-wrap h-auto">
          <TabsTrigger value="basic"><User className="mr-2 h-4 w-4" /> Basic</TabsTrigger>
          <TabsTrigger value="experience"><Briefcase className="mr-2 h-4 w-4" /> Work</TabsTrigger>
          <TabsTrigger value="education"><GraduationCap className="mr-2 h-4 w-4" /> Education</TabsTrigger>
          <TabsTrigger value="skills"><Code className="mr-2 h-4 w-4" /> Skills</TabsTrigger>
          <TabsTrigger value="additional"><LayoutGrid className="mr-2 h-4 w-4" /> Honors & More</TabsTrigger>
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
                  <Label>Professional Summary (AI will refine if left blank)</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3.5 w-3.5 text-slate-300 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>The first sentence should position you as your "Target Role." Keep it punchy.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Textarea value={profile.summary || ""} onChange={e => setProfile({...profile, summary: e.target.value})} className="min-h-[120px] bg-background/50" placeholder="A short 2-3 sentence introduction..." />
              </div>
              <div className="pt-6 flex justify-end"><Button onClick={handleSaveProfile} className="bg-primary"><Save className="mr-2 h-4 w-4" /> Save Profile</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experience" className="space-y-6">
          <Card className="glass-card">
            <CardHeader><CardTitle>Add Work Experience</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2"><Label>Company</Label><Input value={newExp.company || ""} onChange={e => setNewExp({...newExp, company: e.target.value})} placeholder="e.g. Atlas DeFi" /></div>
                <div className="space-y-2"><Label>Job Title</Label><Input value={newExp.role || ""} onChange={e => setNewExp({...newExp, role: e.target.value})} placeholder="e.g. Lead Full Stack Developer" /></div>
                <div className="space-y-2"><Label>Location</Label><div className="relative"><MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" value={newExp.location || ""} onChange={e => setNewExp({...newExp, location: e.target.value})} placeholder="e.g. Remote / Lagos, Nigeria" /></div></div>
                <div className="space-y-2"><Label>Employment Type</Label>
                  <Select value={newExp.employmentType} onValueChange={(v: any) => setNewExp({...newExp, employmentType: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Freelance">Freelance</SelectItem>
                      <SelectItem value="Internship">Internship</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Start Date</Label><Input value={newExp.startDate || ""} onChange={e => setNewExp({...newExp, startDate: e.target.value})} placeholder="Jan 2025" /></div>
                <div className="space-y-2"><Label>End Date</Label><Input value={newExp.endDate || ""} onChange={e => setNewExp({...newExp, endDate: e.target.value})} placeholder="Present / Dec 2025" /></div>
              </div>
              <div className="space-y-2"><Label>Brief Job Description</Label><Textarea value={newExp.description || ""} onChange={e => setNewExp({...newExp, description: e.target.value})} placeholder="Briefly describe what you built or your core responsibilities..." /></div>
              <Button onClick={handleAddExp} className="w-full bg-secondary font-bold"><Plus className="mr-2 h-4 w-4" /> Add Experience</Button>
            </CardContent>
          </Card>
          
          <div className="space-y-4">
            {experiences.map(exp => {
              const hasAchievements = exp.achievements.length > 0;
              const processingThis = isRefining === exp.id;
              return (
                <Card key={exp.id} className="glass-card border-l-4 border-l-primary">
                  <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 gap-4">
                    <div className="space-y-1">
                      <CardTitle className="text-xl font-bold">{exp.role}</CardTitle>
                      <CardDescription className="flex items-center gap-3 text-foreground/70 font-medium flex-wrap">
                        <span className="text-primary font-bold">{exp.company}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {exp.startDate} – {exp.endDate || 'Present'}</span>
                        {exp.location && <span>• {exp.location}</span>}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleRefineExperience(exp, hasAchievements)} 
                            disabled={!!isRefining} 
                            className={cn(
                              "border-primary/20 text-primary hover:bg-primary/5 min-w-[140px]",
                              hasAchievements && "bg-primary/5 border-primary/40",
                              processingThis && "border-indigo-500 animate-pulse"
                            )}
                          >
                            {processingThis ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                {jobStatus === 'pending' ? "Queuing..." : "Generating achievements..."}
                              </>
                            ) : (
                              <>
                                {hasAchievements ? <RotateCcw className="h-4 w-4 mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                                {hasAchievements ? "Regenerate" : "Refine Bullets"}
                              </>
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Uses AI to transform your description into 3 high-impact achievement statements.</p>
                        </TooltipContent>
                      </Tooltip>
                      <Button variant="ghost" size="icon" onClick={() => { deleteWorkExperience(exp.id); setExperiences(experiences.filter(e => e.id !== exp.id)) }} className="text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </CardHeader>
                  {exp.achievements.length > 0 && (
                    <CardContent className="pt-4 border-t border-white/5">
                      <ul className="space-y-2">
                        {exp.achievements.map((a, i) => (
                          <li key={i} className="text-sm flex gap-3 text-foreground/80 leading-relaxed">
                            <span className="text-primary mt-1">•</span> {a}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  )}
                </Card>
              )
            })}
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
                    <CardTitle className="text-lg">{edu.degree} in {edu.field}</CardTitle>
                    <CardDescription>{edu.institution} • {edu.endDate}</CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => { deleteEducation(edu.id); setEducation(education.filter(e => e.id !== edu.id)) }} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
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
                <CardHeader className="pb-3 border-b border-white/5"><CardTitle className="text-sm uppercase tracking-widest text-primary font-black">{category}</CardTitle></CardHeader>
                <CardContent className="pt-4 flex flex-wrap gap-2">
                  {items.map(skill => (
                    <Badge key={skill.id} className="bg-white/5 border-white/10 hover:bg-destructive/20 hover:text-destructive group transition-colors cursor-pointer" onClick={() => { deleteSkill(skill.id); setSkills(skills.filter(s => s.id !== skill.id)) }}>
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
              <CardHeader className="flex flex-row items-center gap-2"><AwardIcon className="h-5 w-5 text-primary" /><CardTitle>Certifications</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Name</Label><Input value={newCert.name || ""} onChange={e => setNewCert({...newCert, name: e.target.value})} /></div>
                <div className="space-y-2"><Label>Issuer</Label><Input value={newCert.issuer || ""} onChange={e => setNewCert({...newCert, issuer: e.target.value})} /></div>
                <Button onClick={handleAddCert} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Cert</Button>
                <div className="space-y-2 pt-4">
                  {certs.map(c => (
                    <div key={c.id} className="flex items-center justify-between p-2 rounded bg-white/5">
                      <span className="text-sm font-medium">{c.name} <span className="text-muted-foreground">({c.issuer})</span></span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { deleteCertification(c.id); setCerts(certs.filter(i => i.id !== c.id)) }}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center gap-2"><Languages className="h-5 w-5 text-primary" /><CardTitle>Languages</CardTitle></CardHeader>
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
                    <Badge key={l.id} className="gap-2">{l.name} <span className="opacity-50">• {l.proficiency}</span> <X className="h-3 w-3 cursor-pointer" onClick={() => { deleteLanguage(l.id); setLangs(langs.filter(i => i.id !== l.id)) }} /></Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center gap-2"><Trophy className="h-5 w-5 text-primary" /><CardTitle>Awards</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input placeholder="Award Title" value={newAward.title || ""} onChange={e => setNewAward({...newAward, title: e.target.value})} />
                <Input placeholder="Issuer" value={newAward.issuer || ""} onChange={e => setNewAward({...newAward, issuer: e.target.value})} />
                <Button onClick={handleAddAward} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Award</Button>
                <div className="space-y-2 pt-4">
                  {awards.map(a => (
                    <div key={a.id} className="flex items-center justify-between p-2 rounded bg-white/5 text-sm">
                      <span>{a.title}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { deleteAward(a.id); setAwards(awards.filter(i => i.id !== a.id)) }}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center gap-2"><Heart className="h-5 w-5 text-primary" /><CardTitle>Volunteer Work</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input placeholder="Organization" value={newVol.organization || ""} onChange={e => setNewVol({...newVol, organization: e.target.value})} />
                <Input placeholder="Role" value={newVol.role || ""} onChange={e => setNewVol({...newVol, role: e.target.value})} />
                <Button onClick={handleAddVol} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Volunteer</Button>
                <div className="space-y-2 pt-4">
                  {volunteers.map(v => (
                    <div key={v.id} className="flex items-center justify-between p-2 rounded bg-white/5 text-sm">
                      <span>{v.role} at {v.organization}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { deleteVolunteerWork(v.id); setVolunteers(volunteers.filter(i => i.id !== v.id)) }}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card md:col-span-2">
              <CardHeader className="flex flex-row items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /><CardTitle>Publications</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Input placeholder="Title" value={newPub.title || ""} onChange={e => setNewPub({...newPub, title: e.target.value})} />
                  <Input placeholder="Publisher" value={newPub.publisher || ""} onChange={e => setNewPub({...newPub, publisher: e.target.value})} />
                </div>
                <Button onClick={handleAddPub} className="w-full" size="sm"><Plus className="mr-2 h-4 w-4" /> Add Publication</Button>
                <div className="space-y-2 pt-4">
                  {publications.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-2 rounded bg-white/5 text-sm">
                      <span>{p.title} ({p.publisher})</span>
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
