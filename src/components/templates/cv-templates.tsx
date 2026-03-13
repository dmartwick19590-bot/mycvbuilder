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
    <div className="max-w-4xl mx-auto p-12 bg-white text-slate-900 shadow-sm font-sans space-y-10">
      <header className="space-y-4 border-b pb-8 border-slate-100">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">{profile.name}</h1>
        <p className="text-xl text-slate-500 font-medium">{profile.title}</p>
        <div className="flex flex-wrap gap-6 text-sm text-slate-500">
          {profile.email && <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {profile.email}</span>}
          {profile.phone && <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {profile.phone}</span>}
          {profile.location && <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {profile.location}</span>}
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Professional Summary</h2>
        <p className="text-md leading-relaxed text-slate-600 font-medium">{profile.summary}</p>
      </section>

      <section className="space-y-6">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Experience</h2>
        <div className="space-y-8">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-2">
              <div className="flex justify-between items-baseline">
                <h3 className="font-bold text-lg text-slate-900">{exp.role} <span className="text-slate-400 font-normal">at</span> {exp.company}</h3>
                <span className="text-sm text-slate-400 font-medium tabular-nums">{exp.startDate} – {exp.endDate || 'Present'}</span>
              </div>
              <ul className="space-y-1.5">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-sm text-slate-600 flex gap-3">
                    <span className="text-slate-300">•</span> {a}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Education</h2>
        <div className="space-y-4">
          {education.map((edu) => (
            <div key={edu.id} className="flex justify-between items-baseline">
              <div className="text-sm font-bold text-slate-800">{edu.degree} in {edu.field} <span className="font-normal text-slate-400">• {edu.institution}</span></div>
              <span className="text-sm text-slate-400 font-medium tabular-nums">{edu.startDate} – {edu.endDate || 'Present'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Skills</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold text-slate-700">
          {skills.map(s => (
            <span key={s.id} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-slate-300" />
              {s.name}
            </span>
          ))}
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
    <div className="max-w-4xl mx-auto p-12 bg-[#020617] text-slate-300 shadow-2xl font-mono space-y-12 border border-slate-800/50">
      <header className="flex flex-col md:flex-row justify-between items-start gap-8 border-b border-slate-800/50 pb-10">
        <div className="space-y-4">
          <h1 className="text-5xl font-black tracking-tight text-white">{profile.name}</h1>
          <p className="text-xl text-indigo-400 uppercase tracking-[0.2em] font-bold">{profile.title}</p>
        </div>
        <div className="flex flex-col gap-3 text-[11px] font-bold tracking-widest text-slate-500">
          {profile.github && <a href={profile.github} className="flex items-center gap-2 hover:text-indigo-400 transition-colors uppercase"><Github className="h-4 w-4" /> //github</a>}
          {profile.linkedin && <a href={profile.linkedin} className="flex items-center gap-2 hover:text-indigo-400 transition-colors uppercase"><Linkedin className="h-4 w-4" /> //linkedin</a>}
          <span className="flex items-center gap-2 uppercase"><Mail className="h-4 w-4" /> {profile.email}</span>
        </div>
      </header>

      <section className="space-y-6">
        <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-600 flex items-center gap-4">
          <span className="h-px flex-1 bg-slate-800" />
          ./technical_stack
          <span className="h-px flex-1 bg-slate-800" />
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {Object.entries(groupedSkills).map(([cat, items]) => (
            <div key={cat} className="space-y-3">
              <h3 className="text-[10px] text-indigo-500/80 font-black uppercase tracking-widest">{cat}</h3>
              <p className="text-xs leading-relaxed text-slate-400">{items.join(', ')}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-10">
        <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-600 flex items-center gap-4">
          <span className="h-px flex-1 bg-slate-800" />
          ./experience
          <span className="h-px flex-1 bg-slate-800" />
        </h2>
        <div className="space-y-12">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-4">
              <div className="flex justify-between items-baseline border-b border-slate-800/30 pb-2">
                <h3 className="text-md font-bold text-white">
                  {exp.role} <span className="text-indigo-400 font-medium">@</span> {exp.company}
                </h3>
                <span className="text-[10px] text-slate-600 font-bold">{exp.startDate} – {exp.endDate || 'PRESENT'}</span>
              </div>
              <ul className="space-y-3">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-[13px] text-slate-400 flex gap-4 leading-relaxed">
                    <span className="text-indigo-500/40 mt-1">❯</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-600 flex items-center gap-4">
          <span className="h-px flex-1 bg-slate-800" />
          ./featured_projects
          <span className="h-px flex-1 bg-slate-800" />
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <div key={p.id} className="p-6 bg-slate-900/30 border border-slate-800/50 rounded-lg space-y-4 hover:border-indigo-500/30 transition-all group">
              <h3 className="text-sm font-bold text-indigo-400 group-hover:text-indigo-300 transition-colors uppercase tracking-widest">{p.name}</h3>
              <p className="text-[12px] text-slate-500 line-clamp-2 leading-relaxed italic">{p.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {p.techStack.split(',').map(s => (
                  <span key={s} className="text-[9px] px-2 py-0.5 bg-slate-950 text-slate-500 border border-slate-800 rounded uppercase font-bold tracking-tighter">{s.trim()}</span>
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
    <div className="max-w-4xl mx-auto p-16 bg-white text-slate-900 shadow-2xl space-y-16 border-t-8 border-slate-950">
      <header className="flex flex-col items-center text-center space-y-6 border-b border-slate-100 pb-12">
        <h1 className="text-6xl font-black uppercase tracking-tight text-slate-950">{profile.name}</h1>
        <p className="text-xl font-bold text-slate-500 uppercase tracking-[0.3em]">{profile.title}</p>
        <div className="flex gap-8 text-[11px] font-black uppercase tracking-widest text-slate-400">
          <span className="flex items-center gap-2"><Mail className="h-4 w-4" /> {profile.email}</span>
          <span className="text-slate-200">|</span>
          <span className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {profile.location}</span>
          <span className="text-slate-200">|</span>
          <span className="flex items-center gap-2"><Phone className="h-4 w-4" /> {profile.phone}</span>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-16">
        <div className="col-span-1 space-y-12">
          <section className="space-y-6">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] border-b-2 border-slate-950 pb-2">Core Expertise</h2>
            <div className="flex flex-col gap-3">
              {skills.slice(0, 10).map(s => (
                <span key={s.id} className="text-sm font-bold text-slate-600 uppercase tracking-tight">{s.name}</span>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] border-b-2 border-slate-950 pb-2">Education</h2>
            <div className="space-y-6">
              {education.map(edu => (
                <div key={edu.id} className="space-y-1">
                  <p className="text-sm font-black text-slate-900 leading-tight">{edu.degree}</p>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{edu.institution}</p>
                  <p className="text-[10px] text-slate-400 font-black">{edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-2 space-y-16">
          <section className="space-y-6">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] border-b-2 border-slate-950 pb-2">Professional Summary</h2>
            <p className="text-md text-slate-700 leading-relaxed font-medium italic">"{profile.summary}"</p>
          </section>

          <section className="space-y-12">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] border-b-2 border-slate-950 pb-2">Career Milestones</h2>
            {experiences.map(exp => (
              <div key={exp.id} className="space-y-4">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-2xl font-black text-slate-950">{exp.role}</h3>
                  <span className="text-[10px] font-black text-slate-300 uppercase">{exp.startDate} – {exp.endDate || 'PRESENT'}</span>
                </div>
                <p className="text-sm font-black text-indigo-600 uppercase tracking-widest">{exp.company}</p>
                <ul className="space-y-4">
                  {exp.achievements.map((a, i) => (
                    <li key={i} className="text-sm text-slate-600 flex gap-4 leading-relaxed">
                      <div className="h-1.5 w-1.5 bg-slate-950 rounded-full mt-2 shrink-0" />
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
    <div className="max-w-4xl mx-auto p-12 bg-slate-50 text-slate-900 shadow-xl space-y-16 rounded-3xl border border-slate-200/50">
      <header className="flex flex-col md:flex-row justify-between items-end border-b border-slate-200 pb-12">
        <div className="space-y-3">
          <h1 className="text-7xl font-black text-slate-900 tracking-tighter">{profile.name}</h1>
          <p className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent uppercase tracking-tight">{profile.title}</p>
        </div>
        <div className="flex flex-col items-end gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
          {profile.website && <p className="text-indigo-600">{profile.website}</p>}
          <p>{profile.email}</p>
          <p>{profile.location}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
        <aside className="md:col-span-1 space-y-12">
          {services && services.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500">Solutions</h2>
              <div className="flex flex-col gap-3">
                {services.map((service, i) => (
                  <p key={i} className="text-sm font-black leading-tight text-slate-700">{service}</p>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">Technology</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map(s => (
                <Badge key={s.id} variant="secondary" className="bg-white border-slate-200 text-slate-600 text-[10px] uppercase font-bold px-2 py-0.5">{s.name}</Badge>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">Languages</h2>
            <div className="space-y-2">
              {additional.langs.map(l => (
                <p key={l.id} className="text-xs font-bold text-slate-600">{l.name} <span className="font-medium text-slate-400">• {l.proficiency}</span></p>
              ))}
            </div>
          </section>
        </aside>

        <main className="md:col-span-3 space-y-16">
          <section className="space-y-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">The Profile</h2>
            <p className="text-xl leading-relaxed text-slate-700 font-medium tracking-tight">"{profile.summary}"</p>
          </section>

          <section className="space-y-8">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500">Selected Case Studies</h2>
            <div className="grid gap-10">
              {projects.map(p => (
                <div key={p.id} className="group space-y-6 p-8 bg-white border border-slate-200 rounded-[2rem] hover:shadow-2xl hover:shadow-indigo-500/5 transition-all">
                  <div className="flex justify-between items-start">
                    <h3 className="text-3xl font-black group-hover:text-indigo-600 transition-colors tracking-tighter">{p.name}</h3>
                    {p.liveUrl && <Globe className="h-6 w-6 text-slate-200 group-hover:text-indigo-600 transition-colors" />}
                  </div>
                  <p className="text-md text-slate-500 leading-relaxed font-medium italic">{p.description}</p>
                  <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Results & Deliverables</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                      {p.achievements.slice(0, 4).map((a, i) => (
                        <li key={i} className="text-xs text-slate-600 flex gap-3 leading-snug">
                          <span className="text-indigo-500 font-black">•</span> {a}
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
