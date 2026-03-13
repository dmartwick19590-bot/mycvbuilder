import React from "react"
import { UserProfile, Project, Education, Skill, WorkExperience, Certification, Language, Award, VolunteerWork, Publication } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Globe, Github, Linkedin, Mail, Phone, MapPin } from "lucide-react"

interface TemplateProps {
  profile: UserProfile
  projects: Project[]
  experiences: WorkExperience[]
  education: Education[]
  skills: Skill[]
  services?: string[]
  additional: {
    certs: Certification[]
    langs: Language[]
    awards: Award[]
    volunteers: VolunteerWork[]
    publications: Publication[]
  }
}

export function MinimalTemplate({ profile, projects, experiences, education, skills, additional }: TemplateProps) {
  return (
    <div className="max-w-4xl mx-auto p-8 bg-white text-slate-900 shadow-sm font-sans space-y-8">
      <header className="text-center space-y-2 border-b pb-6 border-slate-100">
        <h1 className="text-3xl font-bold tracking-tight uppercase">{profile.name}</h1>
        <p className="text-lg text-slate-600 font-medium">{profile.title}</p>
        <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-500">
          {profile.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {profile.email}</span>}
          {profile.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {profile.phone}</span>}
          {profile.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {profile.location}</span>}
        </div>
      </header>

      <section className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">Professional Summary</h2>
        <p className="text-sm leading-relaxed text-slate-700">{profile.summary}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">Experience</h2>
        {experiences.map((exp) => (
          <div key={exp.id} className="space-y-1">
            <div className="flex justify-between items-baseline">
              <h3 className="font-bold text-sm">{exp.role} @ {exp.company}</h3>
              <span className="text-[10px] text-slate-400 tabular-nums">{exp.startDate} – {exp.endDate || 'Present'}</span>
            </div>
            <ul className="list-disc ml-4 text-xs text-slate-600 space-y-1">
              {exp.achievements.map((a, i) => <li key={i}>{a}</li>)}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">Education</h2>
        {education.map((edu) => (
          <div key={edu.id} className="flex justify-between items-baseline">
            <div className="text-sm font-bold">{edu.degree} in {edu.field} <span className="font-normal text-slate-500">• {edu.institution}</span></div>
            <span className="text-[10px] text-slate-400 tabular-nums">{edu.startDate} – {edu.endDate || 'Present'}</span>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 border-b pb-1">Skills</h2>
        <div className="flex flex-wrap gap-2 text-xs text-slate-700">
          {skills.map(s => s.name).join(' • ')}
        </div>
      </section>
    </div>
  )
}

export function DeveloperTemplate({ profile, projects, experiences, education, skills, additional }: TemplateProps) {
  const groupedSkills = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill.name)
    return acc
  }, {} as Record<string, string[]>)

  return (
    <div className="max-w-4xl mx-auto p-10 bg-slate-950 text-slate-50 shadow-xl font-mono space-y-10 border border-slate-800">
      <header className="flex flex-col md:flex-row justify-between items-start gap-6 border-b border-slate-800 pb-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tighter text-blue-400">{profile.name}</h1>
          <p className="text-xl text-slate-400 uppercase tracking-widest">{profile.title}</p>
        </div>
        <div className="grid grid-cols-1 gap-2 text-[10px] text-slate-500">
          {profile.github && <a href={profile.github} className="flex items-center gap-2 hover:text-blue-400"><Github className="h-3 w-3" /> GITHUB</a>}
          {profile.linkedin && <a href={profile.linkedin} className="flex items-center gap-2 hover:text-blue-400"><Linkedin className="h-3 w-3" /> LINKEDIN</a>}
          {profile.website && <a href={profile.website} className="flex items-center gap-2 hover:text-blue-400"><Globe className="h-3 w-3" /> PORTFOLIO</a>}
          <span className="flex items-center gap-2"><Mail className="h-3 w-3" /> {profile.email}</span>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-blue-500/50">./stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {Object.entries(groupedSkills).map(([cat, items]) => (
            <div key={cat} className="space-y-2">
              <h3 className="text-[10px] text-slate-500 uppercase">{cat}</h3>
              <p className="text-xs leading-relaxed">{items.join(', ')}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-blue-500/50">./experience</h2>
        <div className="space-y-8">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-3">
              <div className="flex justify-between items-baseline border-b border-slate-800/50 pb-1">
                <h3 className="text-sm font-bold text-slate-200">{exp.role} <span className="text-blue-400">@ {exp.company}</span></h3>
                <span className="text-[9px] text-slate-600">{exp.startDate} - {exp.endDate || 'PRESENT'}</span>
              </div>
              <ul className="space-y-2">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-xs text-slate-400 flex gap-2">
                    <span className="text-blue-500/50">❯</span> {a}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-blue-500/50">./projects</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <div key={p.id} className="p-4 bg-slate-900/50 border border-slate-800 rounded-sm space-y-3">
              <h3 className="text-sm font-bold text-blue-400">{p.name}</h3>
              <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{p.description}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {p.techStack.split(',').map(s => (
                  <span key={s} className="text-[8px] px-1.5 py-0.5 bg-slate-800 text-slate-500 rounded uppercase">{s.trim()}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export function ExecutiveTemplate({ profile, projects, experiences, education, skills, additional }: TemplateProps) {
  return (
    <div className="max-w-4xl mx-auto p-12 bg-white text-slate-900 shadow-2xl space-y-12">
      <header className="flex flex-col items-center text-center space-y-4 border-b-4 border-slate-900 pb-10">
        <h1 className="text-5xl font-black uppercase tracking-tight">{profile.name}</h1>
        <p className="text-xl font-bold text-slate-500 uppercase tracking-[0.2em]">{profile.title}</p>
        <div className="flex gap-6 text-sm font-bold">
          <span>{profile.email}</span>
          <span className="text-slate-300">|</span>
          <span>{profile.location}</span>
          <span className="text-slate-300">|</span>
          <span>{profile.phone}</span>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-12">
        <div className="col-span-1 space-y-10">
          <section className="space-y-4">
            <h2 className="text-lg font-black uppercase border-b-2 border-slate-900 pb-1">Expertise</h2>
            <div className="flex flex-col gap-2">
              {skills.slice(0, 8).map(s => (
                <span key={s.id} className="text-sm font-bold text-slate-600 uppercase">{s.name}</span>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-black uppercase border-b-2 border-slate-900 pb-1">Education</h2>
            {education.map(edu => (
              <div key={edu.id} className="space-y-1">
                <p className="text-sm font-bold">{edu.degree}</p>
                <p className="text-xs text-slate-500">{edu.institution}</p>
              </div>
            ))}
          </section>
        </div>

        <div className="col-span-2 space-y-12">
          <section className="space-y-4">
            <h2 className="text-lg font-black uppercase border-b-2 border-slate-900 pb-1">Professional Profile</h2>
            <p className="text-md text-slate-700 leading-relaxed font-medium">{profile.summary}</p>
          </section>

          <section className="space-y-8">
            <h2 className="text-lg font-black uppercase border-b-2 border-slate-900 pb-1">Key Leadership Experience</h2>
            {experiences.map(exp => (
              <div key={exp.id} className="space-y-4">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-xl font-black">{exp.role}</h3>
                  <span className="text-xs font-bold text-slate-400">{exp.startDate} – {exp.endDate || 'PRESENT'}</span>
                </div>
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{exp.company}</p>
                <ul className="space-y-3">
                  {exp.achievements.map((a, i) => (
                    <li key={i} className="text-sm text-slate-700 flex gap-4">
                      <div className="h-1.5 w-1.5 bg-slate-900 rounded-full mt-2 shrink-0" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  )
}

export function FreelancerTemplate({ profile, projects, experiences, education, skills, services, additional }: TemplateProps) {
  return (
    <div className="max-w-4xl mx-auto p-12 bg-zinc-50 text-zinc-900 shadow-lg space-y-12">
      <header className="flex flex-col md:flex-row justify-between items-end border-b border-zinc-300 pb-10">
        <div className="space-y-2">
          <h1 className="text-6xl font-black text-zinc-900 tracking-tighter">{profile.name}</h1>
          <p className="text-2xl font-medium text-primary uppercase">{profile.title}</p>
        </div>
        <div className="flex flex-col items-end gap-1 text-sm font-medium text-zinc-500">
          <p>{profile.website}</p>
          <p>{profile.email}</p>
          <p>{profile.location}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
        <aside className="md:col-span-1 space-y-10">
          {services && services.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-primary">Services</h2>
              <div className="flex flex-col gap-2">
                {services.map((service, i) => (
                  <p key={i} className="text-sm font-bold leading-tight">{service}</p>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-zinc-400">Core Stack</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map(s => (
                <Badge key={s.id} variant="secondary" className="bg-zinc-200 text-zinc-700">{s.name}</Badge>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-zinc-400">Languages</h2>
            <div className="space-y-1">
              {additional.langs.map(l => (
                <p key={l.id} className="text-sm font-bold">{l.name} <span className="font-normal text-zinc-400">• {l.proficiency}</span></p>
              ))}
            </div>
          </section>
        </aside>

        <main className="md:col-span-3 space-y-12">
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-zinc-400">Overview</h2>
            <p className="text-lg leading-relaxed text-zinc-700">{profile.summary}</p>
          </section>

          <section className="space-y-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-primary">Client Results & Projects</h2>
            <div className="grid gap-8">
              {projects.map(p => (
                <div key={p.id} className="group space-y-4 p-6 bg-white border border-zinc-200 rounded-2xl hover:border-primary transition-all">
                  <div className="flex justify-between items-start">
                    <h3 className="text-2xl font-black group-hover:text-primary transition-colors">{p.name}</h3>
                    {p.liveUrl && <Globe className="h-5 w-5 text-zinc-300" />}
                  </div>
                  <p className="text-sm text-zinc-600 leading-relaxed">{p.description}</p>
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Key Deliverables & Outcomes</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {p.achievements.slice(0, 4).map((a, i) => (
                        <li key={i} className="text-xs text-zinc-500 flex gap-2">
                          <span className="text-primary font-bold">•</span> {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
