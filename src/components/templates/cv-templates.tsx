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
    <div className="max-w-4xl mx-auto p-12 bg-white text-slate-900 shadow-sm font-sans space-y-12 min-h-[1100px]">
      <header className="space-y-4 border-b pb-10 border-slate-100">
        <h1 className="text-5xl font-black tracking-tight text-slate-950 leading-none">{profile.name}</h1>
        <p className="text-xl text-slate-500 font-semibold tracking-tight">{profile.title}</p>
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-[13px] font-medium text-slate-400">
          {profile.email && <span className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-slate-300" /> {profile.email}</span>}
          {profile.phone && <span className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-300" /> {profile.phone}</span>}
          {profile.location && <span className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-slate-300" /> {profile.location}</span>}
        </div>
      </header>

      <section className="grid grid-cols-4 gap-8">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 pt-1">About</h2>
        <div className="col-span-3">
           <p className="text-[15px] leading-relaxed text-slate-600 font-medium">{profile.summary}</p>
        </div>
      </section>

      <section className="grid grid-cols-4 gap-8">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 pt-1">Experience</h2>
        <div className="col-span-3 space-y-10">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-3">
              <div className="flex justify-between items-baseline">
                <h3 className="font-bold text-lg text-slate-900 tracking-tight">{exp.role} <span className="text-slate-400 font-medium">/</span> {exp.company}</h3>
                <span className="text-[11px] text-slate-400 font-bold tabular-nums uppercase tracking-widest">{exp.startDate} – {exp.endDate || 'Present'}</span>
              </div>
              <ul className="space-y-2">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-sm text-slate-600 flex gap-3 leading-relaxed">
                    <span className="text-slate-200 mt-1">•</span> {a}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-8">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 pt-1">Education</h2>
        <div className="col-span-3 space-y-4">
          {education.map((edu) => (
            <div key={edu.id} className="flex justify-between items-baseline">
              <div className="text-sm font-bold text-slate-800 tracking-tight">{edu.degree} in {edu.field} <span className="font-medium text-slate-400">@ {edu.institution}</span></div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{edu.endDate || 'Ongoing'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-8">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 pt-1">Skills</h2>
        <div className="col-span-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-slate-700">
          {skills.map(s => (
            <span key={s.id} className="flex items-center gap-2 group">
              <span className="h-1 w-1 rounded-full bg-slate-200 group-hover:bg-primary transition-colors" />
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

  // Palette from Feedback:
  // Background: #020617 (Deep Navy)
  // Surface: #0F172A (Slate Navy)
  // Primary Accent: #3B82F6 (Blue)
  // Secondary Accent: #22D3EE (Cyan)
  // Primary Text: #E2E8F0 (Slate-200)
  // Secondary Text: #94A3B8 (Slate-400)

  return (
    <div className="max-w-4xl mx-auto p-12 bg-[#020617] text-[#94A3B8] shadow-2xl font-mono space-y-12 min-h-[1100px] border border-slate-800/50">
      <header className="flex flex-col md:flex-row justify-between items-start gap-8 border-b border-[#0F172A] pb-10">
        <div className="space-y-4">
          <h1 className="text-5xl font-black tracking-tight text-[#E2E8F0] leading-none">{profile.name}</h1>
          <p className="text-lg text-[#3B82F6] uppercase tracking-[0.3em] font-bold">{profile.title}</p>
        </div>
        <div className="flex flex-col gap-3 text-[10px] font-bold tracking-[0.2em] text-[#94A3B8] uppercase">
          {profile.github && <a href={profile.github} className="flex items-center gap-2 hover:text-[#22D3EE] transition-colors"><Github className="h-4 w-4 text-[#3B82F6]" /> // github</a>}
          {profile.linkedin && <a href={profile.linkedin} className="flex items-center gap-2 hover:text-[#22D3EE] transition-colors"><Linkedin className="h-4 w-4 text-[#3B82F6]" /> // linkedin</a>}
          <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-[#3B82F6]" /> {profile.email}</span>
        </div>
      </header>

      <section className="space-y-8">
        <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-[#0F172A] flex items-center gap-4">
          <span className="h-px flex-1 bg-[#0F172A]" />
          ./tech_stack
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {Object.entries(groupedSkills).map(([cat, items]) => (
            <div key={cat} className="space-y-3">
              <h3 className="text-[9px] text-[#3B82F6] font-black uppercase tracking-widest">{cat}</h3>
              <p className="text-[12px] leading-relaxed text-[#94A3B8] font-medium">{items.join(', ')}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-12">
        <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-[#0F172A] flex items-center gap-4">
          <span className="h-px flex-1 bg-[#0F172A]" />
          ./work_history
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="space-y-14">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-5">
              <div className="flex justify-between items-baseline border-b border-[#0F172A] pb-3">
                <h3 className="text-md font-bold text-[#E2E8F0]">
                  {exp.role} <span className="text-[#22D3EE] font-medium">@</span> {exp.company}
                </h3>
                <span className="text-[10px] text-[#94A3B8] font-black tracking-widest">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
              </div>
              <ul className="space-y-3">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-[13px] text-[#94A3B8] flex gap-5 leading-relaxed">
                    <span className="text-[#3B82F6] mt-1 opacity-50">❯</span>
                    <span className="flex-1">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-[#0F172A] flex items-center gap-4">
          <span className="h-px flex-1 bg-[#0F172A]" />
          ./selected_projects
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <div key={p.id} className="p-6 bg-[#0F172A]/30 border border-[#0F172A] rounded-lg space-y-4 hover:border-[#3B82F6]/30 transition-all group">
              <h3 className="text-sm font-bold text-[#22D3EE] group-hover:text-[#E2E8F0] transition-colors uppercase tracking-widest">{p.name}</h3>
              <p className="text-[12px] text-[#94A3B8] leading-relaxed font-medium italic opacity-80">{p.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {p.techStack.split(',').map(s => (
                  <span key={s} className="text-[9px] px-2 py-0.5 bg-[#020617] text-[#3B82F6] border border-[#0F172A] rounded uppercase font-black tracking-tighter">{s.trim()}</span>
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
    <div className="max-w-4xl mx-auto p-16 bg-white text-slate-900 shadow-2xl space-y-16 border-t-[12px] border-slate-950 min-h-[1100px]">
      <header className="flex flex-col items-center text-center space-y-6 border-b border-slate-100 pb-14">
        <h1 className="text-6xl font-black uppercase tracking-tight text-slate-950 leading-[0.9]">{profile.name}</h1>
        <p className="text-xl font-bold text-slate-400 uppercase tracking-[0.4em]">{profile.title}</p>
        <div className="flex gap-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-300">
          <span className="flex items-center gap-2 hover:text-slate-600 transition-colors"><Mail className="h-4 w-4" /> {profile.email}</span>
          <span className="text-slate-100">|</span>
          <span className="flex items-center gap-2 hover:text-slate-600 transition-colors"><MapPin className="h-4 w-4" /> {profile.location}</span>
          <span className="text-slate-100">|</span>
          <span className="flex items-center gap-2 hover:text-slate-600 transition-colors"><Phone className="h-4 w-4" /> {profile.phone}</span>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-16">
        <div className="col-span-4 space-y-14">
          <section className="space-y-6">
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] border-b-2 border-slate-950 pb-2 text-slate-950">Expertise</h2>
            <div className="flex flex-col gap-4">
              {skills.slice(0, 8).map(s => (
                <span key={s.id} className="text-sm font-bold text-slate-600 uppercase tracking-tight flex items-center gap-3">
                   <div className="h-1 w-1 bg-slate-200" /> {s.name}
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] border-b-2 border-slate-950 pb-2 text-slate-950">Academic</h2>
            <div className="space-y-8">
              {education.map(edu => (
                <div key={edu.id} className="space-y-2">
                  <p className="text-sm font-black text-slate-950 leading-tight uppercase tracking-tight">{edu.degree}</p>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">{edu.institution}</p>
                  <p className="text-[10px] text-slate-300 font-black uppercase">{edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-8 space-y-20">
          <section className="space-y-6">
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] border-b-2 border-slate-950 pb-2 text-slate-950">Executive Profile</h2>
            <p className="text-[17px] text-slate-700 leading-relaxed font-medium italic serif tracking-tight">"{profile.summary}"</p>
          </section>

          <section className="space-y-16">
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] border-b-2 border-slate-950 pb-2 text-slate-950">Career Trajectory</h2>
            {experiences.map(exp => (
              <div key={exp.id} className="space-y-6">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-2xl font-black text-slate-950 tracking-tighter uppercase">{exp.role}</h3>
                  <span className="text-[10px] font-black text-slate-200 uppercase tracking-widest">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
                </div>
                <p className="text-sm font-black text-indigo-600 uppercase tracking-[0.2em]">{exp.company}</p>
                <ul className="space-y-4">
                  {exp.achievements.map((a, i) => (
                    <li key={i} className="text-sm text-slate-600 flex gap-4 leading-relaxed font-medium">
                      <div className="h-1.5 w-1.5 bg-slate-950 mt-2 shrink-0" />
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
    <div className="max-w-4xl mx-auto p-14 bg-slate-50 text-slate-900 shadow-xl space-y-16 rounded-[2.5rem] border border-slate-200/60 overflow-hidden min-h-[1100px]">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-200/60 pb-12 gap-8">
        <div className="space-y-3">
          <h1 className="text-7xl font-black text-slate-900 tracking-tighter leading-[0.85]">{profile.name}</h1>
          <p className="text-2xl font-black bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent uppercase tracking-tighter">{profile.title}</p>
        </div>
        <div className="flex flex-col items-end gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
          {profile.website && <p className="text-indigo-600 font-bold">{profile.website}</p>}
          <p>{profile.email}</p>
          <p>{profile.location}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-16">
        <aside className="md:col-span-4 space-y-14">
          {services && services.length > 0 && (
            <section className="space-y-6">
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500/60">Services</h2>
              <div className="flex flex-col gap-4">
                {services.map((service, i) => (
                  <p key={i} className="text-sm font-black leading-tight text-slate-800 tracking-tight">{service}</p>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">Toolbox</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map(s => (
                <Badge key={s.id} variant="secondary" className="bg-white border-slate-200 text-slate-600 text-[9px] uppercase font-black px-2.5 py-1 tracking-wider shadow-sm">{s.name}</Badge>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">Communication</h2>
            <div className="space-y-3">
              {additional.langs.map(l => (
                <p key={l.id} className="text-xs font-bold text-slate-700 tracking-tight">{l.name} <span className="font-bold text-slate-300 uppercase text-[9px] ml-2 tracking-widest">• {l.proficiency}</span></p>
              ))}
            </div>
          </section>
        </aside>

        <main className="md:col-span-8 space-y-20">
          <section className="space-y-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">Bio</h2>
            <p className="text-xl leading-relaxed text-slate-700 font-semibold tracking-tight">"{profile.summary}"</p>
          </section>

          <section className="space-y-10">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500/60">Case Studies</h2>
            <div className="grid gap-10">
              {projects.map(p => (
                <div key={p.id} className="group space-y-8 p-10 bg-white border border-slate-100 rounded-[2.5rem] hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500">
                  <div className="flex justify-between items-start">
                    <h3 className="text-3xl font-black group-hover:text-indigo-600 transition-colors tracking-tighter leading-none">{p.name}</h3>
                    {p.liveUrl && <Globe className="h-6 w-6 text-slate-100 group-hover:text-indigo-600 transition-all" />}
                  </div>
                  <p className="text-[15px] text-slate-500 leading-relaxed font-medium italic opacity-80">{p.description}</p>
                  <div className="space-y-6">
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-300">Impact & Results</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                      {p.achievements.slice(0, 4).map((a, i) => (
                        <li key={i} className="text-[12px] text-slate-600 flex gap-4 leading-snug font-medium">
                          <span className="text-indigo-400 font-black">•</span> {a}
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
