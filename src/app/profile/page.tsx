"use client"

import { useState, useEffect } from "react"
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
  updateWorkExperience
} from "@/lib/store"
import { UserProfile, Education, Skill, WorkExperience, SkillCategory } from "@/lib/types"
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
  CheckCircle2,
  X
} from "lucide-react"
import { buildAchievements } from "@/ai/flows/ai-achievement-builder"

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

  // New Item States
  const [newEdu, setNewEdu] = useState<Partial<Education>>({ current: false, achievements: [] })
  const [eduAchievementInput, setEduAchievementInput] = useState("")
  
  const [newSkill, setNewSkill] = useState<Partial<Skill>>({ category: 'Frontend', level: 'Intermediate' })
  const [newExp, setNewExp] = useState<Partial<WorkExperience>>({ current: false, achievements: [], technologies: [] })
  
  const [isRefining, setIsRefining] = useState<string | null>(null)

  useEffect(() => {
    setProfile(getProfile())
    setEducation(getEducation())
    setSkills(getSkills())
    setExperiences(getWorkExperience())
  }, [])

  const handleSaveProfile = () => {
    saveProfile(profile)
    toast({ title: "Profile updated", description: "Your basic information has been saved." })
  }

  const handleAddEdu = () => {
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
    saveEducation(edu)
    setEducation([edu, ...education])
    setNewEdu({ current: false, achievements: [] })
    toast({ title: "Education added" })
  }

  const handleAddEduAchievement = () => {
    if (eduAchievementInput.trim()) {
      setNewEdu({
        ...newEdu,
        achievements: [...(newEdu.achievements || []), eduAchievementInput.trim()]
      })
      setEduAchievementInput("")
    }
  }

  const removeEduAchievement = (index: number) => {
    setNewEdu({
      ...newEdu,
      achievements: (newEdu.achievements || []).filter((_, i) => i !== index)
    })
  }

  const handleAddSkill = () => {
    if (!newSkill.name) return
    const skill: Skill = {
      id: crypto.randomUUID(),
      name: newSkill.name!,
      category: newSkill.category as SkillCategory || 'Frontend',
      level: newSkill.level as any || 'Intermediate'
    }
    saveSkill(skill)
    setSkills([skill, ...skills])
    setNewSkill({ name: "", category: 'Frontend', level: 'Intermediate' })
    toast({ title: "Skill added" })
  }

  const handleAddExp = () => {
    if (!newExp.company || !newExp.role) return
    const exp: WorkExperience = {
      id: crypto.randomUUID(),
      company: newExp.company!,
      role: newExp.role!,
      employmentType: newExp.employmentType || "Full-time",
      location: newExp.location || "Remote",
      startDate: newExp.startDate || "",
      endDate: newExp.endDate,
      current: newExp.current || false,
      description: newExp.description || "",
      achievements: [],
      technologies: newExp.technologies || []
    }
    saveWorkExperience(exp)
    setExperiences([exp, ...experiences])
    setNewExp({ current: false, achievements: [], technologies: [] })
    toast({ title: "Experience added" })
  }

  const handleRefineExperience = async (exp: WorkExperience) => {
    setIsRefining(exp.id)
    try {
      const result = await buildAchievements({
        rawWorkDescription: `Company: ${exp.company}\nRole: ${exp.role}\nDescription: ${exp.description}`,
        existingBulletPoints: exp.achievements
      })

      if (result.achievementStatements) {
        updateWorkExperience(exp.id, { achievements: result.achievementStatements })
        setExperiences(prev => prev.map(e => e.id === exp.id ? { ...e, achievements: result.achievementStatements } : e))
        toast({
          title: "AI Analysis Complete",
          description: "Your work experience has been transformed into professional bullet points.",
        })
      }
    } catch (error) {
      toast({
        title: "Refinement Failed",
        variant: "destructive"
      })
    } finally {
      setIsRefining(null)
    }
  }

  // Group skills by category for display
  const groupedSkills = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill)
    return acc
  }, {} as Record<string, Skill[]>)

  return (
    <div className="container mx-auto max-w-5xl p-6 space-y-10">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground">Career Profile</h1>
        <p className="text-muted-foreground">Manage the structured data that powers your resume.</p>
      </header>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="bg-white/5 border border-white/5 p-1">
          <TabsTrigger value="basic" className="data-[state=active]:bg-primary"><User className="mr-2 h-4 w-4" /> Basic Info</TabsTrigger>
          <TabsTrigger value="experience" className="data-[state=active]:bg-primary"><Briefcase className="mr-2 h-4 w-4" /> Work Experience</TabsTrigger>
          <TabsTrigger value="education" className="data-[state=active]:bg-primary"><GraduationCap className="mr-2 h-4 w-4" /> Education</TabsTrigger>
          <TabsTrigger value="skills" className="data-[state=active]:bg-primary"><Code className="mr-2 h-4 w-4" /> Skills</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Professional Summary</CardTitle>
              <CardDescription>How you present yourself to the world.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="bg-background/50 border-white/10" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label>Professional Title</Label>
                  <Input value={profile.title} onChange={e => setProfile({...profile, title: e.target.value})} className="bg-background/50 border-white/10" placeholder="Senior Full Stack Developer" />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} className="bg-background/50 border-white/10" placeholder="john@example.com" />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} className="bg-background/50 border-white/10" placeholder="+1 (555) 000-0000" />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input value={profile.location} onChange={e => setProfile({...profile, location: e.target.value})} className="bg-background/50 border-white/10" placeholder="New York, NY" />
                </div>
                <div className="space-y-2">
                  <Label>Years of Experience</Label>
                  <Input value={profile.yearsExperience} onChange={e => setProfile({...profile, yearsExperience: e.target.value})} className="bg-background/50 border-white/10" placeholder="e.g., 5+" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Professional Summary</Label>
                <Textarea value={profile.summary} onChange={e => setProfile({...profile, summary: e.target.value})} className="min-h-[120px] bg-background/50 border-white/10" placeholder="Tell your story... (If left blank or short, AI will generate one based on your data)" />
              </div>

              <div className="grid gap-6 md:grid-cols-3 pt-6 border-t border-white/5">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Github className="h-4 w-4" /> GitHub</Label>
                  <Input value={profile.github} onChange={e => setProfile({...profile, github: e.target.value})} className="bg-background/50 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Linkedin className="h-4 w-4" /> LinkedIn</Label>
                  <Input value={profile.linkedin} onChange={e => setProfile({...profile, linkedin: e.target.value})} className="bg-background/50 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Globe className="h-4 w-4" /> Portfolio/Site</Label>
                  <Input value={profile.website} onChange={e => setProfile({...profile, website: e.target.value})} className="bg-background/50 border-white/10" />
                </div>
              </div>

              <div className="pt-6 flex justify-end">
                <Button onClick={handleSaveProfile} className="bg-primary hover:bg-primary/90">
                  <Save className="mr-2 h-4 w-4" /> Save Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experience" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Add Work Experience</CardTitle>
              <CardDescription>Document your career milestones.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input value={newExp.company || ""} onChange={e => setNewExp({...newExp, company: e.target.value})} className="bg-background/50 border-white/10" placeholder="e.g. Atlas DeFi" />
                </div>
                <div className="space-y-2">
                  <Label>Job Title</Label>
                  <Input value={newExp.role || ""} onChange={e => setNewExp({...newExp, role: e.target.value})} className="bg-background/50 border-white/10" placeholder="e.g. Lead Full Stack Developer" />
                </div>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input value={newExp.startDate || ""} onChange={e => setNewExp({...newExp, startDate: e.target.value})} className="bg-background/50 border-white/10" placeholder="Jan 2025" />
                </div>
                <div className="space-y-2">
                  <Label>End Date (or Present)</Label>
                  <Input value={newExp.endDate || ""} onChange={e => setNewExp({...newExp, endDate: e.target.value})} className="bg-background/50 border-white/10" placeholder="Present" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Short Description</Label>
                <Textarea value={newExp.description || ""} onChange={e => setNewExp({...newExp, description: e.target.value})} className="bg-background/50 border-white/10 h-24" placeholder="Briefly describe what you worked on..." />
              </div>
              <Button onClick={handleAddExp} className="w-full bg-secondary hover:bg-secondary/80">
                <Plus className="mr-2 h-4 w-4" /> Add Experience Entry
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {experiences.map(exp => (
              <Card key={exp.id} className="glass-card group overflow-hidden border-white/10">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="space-y-1">
                    <CardTitle className="text-xl">{exp.role}</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <span className="font-bold text-foreground">{exp.company}</span>
                      <span className="opacity-50">•</span>
                      <span>{exp.startDate} - {exp.endDate || "Present"}</span>
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleRefineExperience(exp)}
                      disabled={isRefining === exp.id}
                      className="border-primary/20 text-primary hover:bg-primary/10"
                    >
                      {isRefining === exp.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                      {exp.achievements.length > 0 ? "Regenerate Bullets" : "Refine with AI"}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => {
                      deleteWorkExperience(exp.id)
                      setExperiences(experiences.filter(e => e.id !== exp.id))
                    }} className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {exp.achievements.length > 0 ? (
                    <ul className="space-y-2">
                      {exp.achievements.map((a, i) => (
                        <li key={i} className="flex gap-3 text-sm leading-relaxed text-foreground/80">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          {a}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Click "Refine with AI" to generate professional achievement bullets from your description.
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="education" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Add Education</CardTitle>
              <CardDescription>Academic background and achievements.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Institution</Label>
                  <Input value={newEdu.institution || ""} onChange={e => setNewEdu({...newEdu, institution: e.target.value})} className="bg-background/50 border-white/10" placeholder="e.g. University of Lagos" />
                </div>
                <div className="space-y-2">
                  <Label>Degree</Label>
                  <Input value={newEdu.degree || ""} onChange={e => setNewEdu({...newEdu, degree: e.target.value})} className="bg-background/50 border-white/10" placeholder="e.g. BSc" />
                </div>
                <div className="space-y-2">
                  <Label>Field of Study</Label>
                  <Input value={newEdu.field || ""} onChange={e => setNewEdu({...newEdu, field: e.target.value})} className="bg-background/50 border-white/10" placeholder="e.g. Computer Science" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label>Start Year</Label>
                    <Input value={newEdu.startDate || ""} onChange={e => setNewEdu({...newEdu, startDate: e.target.value})} className="bg-background/50 border-white/10" placeholder="2018" />
                  </div>
                  <div className="space-y-2">
                    <Label>End Year</Label>
                    <Input value={newEdu.endDate || ""} onChange={e => setNewEdu({...newEdu, endDate: e.target.value})} className="bg-background/50 border-white/10" placeholder="2022" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Achievements / Honors</Label>
                <div className="flex gap-2">
                  <Input 
                    value={eduAchievementInput} 
                    onChange={e => setEduAchievementInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddEduAchievement()}
                    placeholder="e.g. First Class Honors, Dean's List..." 
                    className="bg-background/50 border-white/10" 
                  />
                  <Button variant="outline" onClick={handleAddEduAchievement} className="border-white/10">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {(newEdu.achievements || []).map((a, i) => (
                    <Badge key={i} className="bg-primary/10 text-primary border-primary/20 py-1 pl-3 pr-2 flex items-center gap-2 group">
                      {a}
                      <button onClick={() => removeEduAchievement(i)} className="hover:text-foreground transition-colors">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <Button onClick={handleAddEdu} className="w-full bg-secondary hover:bg-secondary/80">
                <Plus className="mr-2 h-4 w-4" /> Add Education Entry
              </Button>
            </CardContent>
          </Card>

          <div className="grid gap-6">
            {education.map(edu => (
              <Card key={edu.id} className="glass-card group border-white/10">
                <CardContent className="p-6 flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-primary" />
                      <h4 className="text-xl font-bold">{edu.degree} in {edu.field}</h4>
                    </div>
                    <div className="text-muted-foreground font-medium">
                      {edu.institution} • {edu.startDate} - {edu.endDate || "Present"}
                    </div>
                    {edu.achievements && edu.achievements.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {edu.achievements.map((a, i) => (
                          <span key={i} className="text-xs text-foreground/80 bg-white/5 px-2 py-1 rounded border border-white/5">
                            {a}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => {
                    deleteEducation(edu.id)
                    setEducation(education.filter(e => e.id !== edu.id))
                  }} className="text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
            {education.length === 0 && (
              <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-xl opacity-50">
                <p className="text-muted-foreground italic">No education entries added yet.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Skills Inventory</CardTitle>
              <CardDescription>Build a structured list of your expertise.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2 space-y-2">
                  <Label>Skill Name</Label>
                  <Input 
                    value={newSkill.name || ""} 
                    onChange={e => setNewSkill({...newSkill, name: e.target.value})} 
                    placeholder="e.g. TypeScript" 
                    className="bg-background/50 border-white/10" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select 
                    value={newSkill.category} 
                    onValueChange={(v: SkillCategory) => setNewSkill({...newSkill, category: v})}
                  >
                    <SelectTrigger className="bg-background/50 border-white/10">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {SKILL_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleAddSkill} className="w-full bg-secondary hover:bg-secondary/80">
                <Plus className="mr-2 h-4 w-4" /> Add Skill
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-8">
            {SKILL_CATEGORIES.filter(cat => groupedSkills[cat]?.length > 0).map(category => (
              <div key={category} className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{category}</h3>
                <div className="flex flex-wrap gap-3">
                  {groupedSkills[category].map(skill => (
                    <Badge key={skill.id} className="bg-primary/20 text-primary border-primary/30 py-1 pl-3 pr-2 flex items-center gap-2 group">
                      {skill.name}
                      <button onClick={() => {
                        deleteSkill(skill.id)
                        setSkills(skills.filter(s => s.id !== skill.id))
                      }} className="hover:text-foreground transition-colors">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
            {skills.length === 0 && (
              <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-xl opacity-50">
                <p className="text-muted-foreground italic">No skills added yet.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
