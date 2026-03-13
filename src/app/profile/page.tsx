"use client"

import { useState, useEffect } from "react"
import { getProfile, saveProfile, getEducation, saveEducation, deleteEducation, getSkills, saveSkill, deleteSkill } from "@/lib/store"
import { UserProfile, Education, Skill } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { User, GraduationCap, Code, Save, Plus, Trash2, Github, Linkedin, Globe, Mail, Phone, MapPin, Briefcase } from "lucide-react"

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

  // New Item States
  const [newEdu, setNewEdu] = useState<Partial<Education>>({ current: false })
  const [newSkill, setNewSkill] = useState<Partial<Skill>>({ category: 'Framework', level: 'Intermediate' })

  useEffect(() => {
    setProfile(getProfile())
    setEducation(getEducation())
    setSkills(getSkills())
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
      description: newEdu.description
    }
    saveEducation(edu)
    setEducation([edu, ...education])
    setNewEdu({ current: false })
    toast({ title: "Education added" })
  }

  const handleAddSkill = () => {
    if (!newSkill.name) return
    const skill: Skill = {
      id: crypto.randomUUID(),
      name: newSkill.name!,
      category: newSkill.category as any || 'Framework',
      level: newSkill.level as any || 'Intermediate'
    }
    saveSkill(skill)
    setSkills([skill, ...skills])
    setNewSkill({ category: 'Framework', level: 'Intermediate' })
    toast({ title: "Skill added" })
  }

  return (
    <div className="container mx-auto max-w-5xl p-6 space-y-10">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">Career Profile</h1>
        <p className="text-muted-foreground">Manage the structured data that powers your resume.</p>
      </header>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="bg-white/5 border border-white/5 p-1">
          <TabsTrigger value="basic" className="data-[state=active]:bg-primary"><User className="mr-2 h-4 w-4" /> Basic Info</TabsTrigger>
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

        <TabsContent value="education" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Add Education</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Institution</Label>
                  <Input value={newEdu.institution || ""} onChange={e => setNewEdu({...newEdu, institution: e.target.value})} className="bg-background/50 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label>Degree</Label>
                  <Input value={newEdu.degree || ""} onChange={e => setNewEdu({...newEdu, degree: e.target.value})} className="bg-background/50 border-white/10" />
                </div>
              </div>
              <Button onClick={handleAddEdu} className="w-full bg-secondary hover:bg-secondary/80">
                <Plus className="mr-2 h-4 w-4" /> Add Education Entry
              </Button>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {education.map(edu => (
              <Card key={edu.id} className="glass-card group">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <h4 className="font-bold">{edu.institution}</h4>
                    <p className="text-sm text-muted-foreground">{edu.degree} in {edu.field}</p>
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
          </div>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Skills Inventory</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Input value={newSkill.name || ""} onChange={e => setNewSkill({...newSkill, name: e.target.value})} placeholder="e.g. TypeScript" className="bg-background/50 border-white/10" />
                <Button onClick={handleAddSkill} className="bg-secondary hover:bg-secondary/80">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-4">
            {skills.map(skill => (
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
        </TabsContent>
      </Tabs>
    </div>
  )
}
