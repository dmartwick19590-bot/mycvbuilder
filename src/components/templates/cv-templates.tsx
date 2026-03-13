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
    <div className="max-w-4xl mx-auto p-16 bg-white text-slate-900 shadow-sm font-sans space-y-16 min-h-[1100px]">
      <header className="space-y-6 border-b pb-12 border-slate-100">
        <h1 className="text-6xl font-black tracking-tight text-slate-950 leading-none">{profile.name}</h1>
        <p className="text-2xl text-slate-500 font-semibold tracking-tight">{profile.title}</p>
        <div className="flex flex-wrap gap-x-10 gap-y-3 text-sm font-medium text-slate-400">
          {profile.email && <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-300" /> {profile.email}</span>}
          {profile.phone && <span className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-300" /> {profile.phone}</span>}
          {profile.location && <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-300" /> {profile.location}</span>}
        </div>
      </header>

      <section className="grid grid-cols-4 gap-12">
        <h2 className="col-span-1 text-[11px] font-black uppercase tracking-[0.3em] text-slate-300 pt-1">About</h2>
        <div className="col-span-3">
           <p className="text-[17px] leading-relaxed text-slate-600 font-medium">{profile.summary}</p>
        </div>
      </section>

      <section className="grid grid-cols-4 gap-12">
        <h2 className="col-span-1 text-[11px] font-black uppercase tracking-[0.3em] text-slate-300 pt-1">Experience</h2>
        <div className="col-span-3 space-y-14">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-4">
              <div className="flex justify-between items-baseline">
                <h3 className="font-bold text-xl text-slate-900 tracking-tight">{exp.role} <span className="text-slate-300 font-light">/</span> {exp.company}</h3>
                <span className="text-xs text-slate-400 font-bold tabular-nums uppercase tracking-widest">{exp.startDate} – {exp.endDate || 'Present'}</span>
              </div>
              <ul className="space-y-3">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-[15px] text-slate-600 flex gap-4 leading-relaxed">
                    <span className="text-slate-200 mt-1.5">•</span> {a}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-12">
        <h2 className="col-span-1 text-[11px] font-black uppercase tracking-[0.3em] text-slate-300 pt-1">Education</h2>
        <div className="col-span-3 space-y-6">
          {education.map((edu) => (
            <div key={edu.id} className="flex justify-between items-baseline">
              <div className="text-[15px] font-bold text-slate-800 tracking-tight">{edu.degree} in {edu.field} <span className="font-medium text-slate-400 ml-2">@ {edu.institution}</span></div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{edu.endDate || 'Ongoing'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-12 pb-10">
        <h2 className="col-span-1 text-[11px] font-black uppercase tracking-[0.3em] text-slate-300 pt-1">Skills</h2>
        <div className="col-span-3 flex flex-wrap gap-x-8 gap-y-4 text-[15px] font-bold text-slate-700">
          {skills.map(s => (
            <span key={s.id} className="flex items-center gap-2 group">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-100 group-hover:bg-primary transition-colors" />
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
    <div className="max-w-4xl mx-auto p-16 bg-[#020617] text-[#E2E8F0] shadow-2xl font-mono space-y-20 min-h-[1100px] border border-slate-800/50">
      <header className="flex flex-col md:flex-row justify-between items-start gap-10 border-b border-[#0F172A] pb-14">
        <div className="space-y-4">
          <h1 className="text-6xl font-black tracking-tighter text-[#60A5FA] leading-none uppercase">{profile.name}</h1>
          <p className="text-xl text-[#94A3B8] uppercase tracking-[0.4em] font-bold">{profile.title}</p>
        </div>
        <div className="flex flex-col gap-4 text-[11px] font-black tracking-[0.25em] text-[#64748B] uppercase">
          {profile.github && <a href={profile.github} className="flex items-center gap-3 hover:text-[#22D3EE] transition-colors"><Github className="h-4 w-4 text-[#60A5FA]" /> // GITHUB</a>}
          {profile.linkedin && <a href={profile.linkedin} className="flex items-center gap-3 hover:text-[#22D3EE] transition-colors"><Linkedin className="h-4 w-4 text-[#60A5FA]" /> // LINKEDIN</a>}
          <span className="flex items-center gap-3"><Mail className="h-4 w-4 text-[#60A5FA]" /> {profile.email}</span>
        </div>
      </header>

      <section className="space-y-12">
        <h2 className="text-[12px] font-black uppercase tracking-[0.5em] text-[#22D3EE] flex items-center gap-6">
          ./TECH_STACK
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
          {Object.entries(groupedSkills).map(([cat, items]) => (
            <div key={cat} className="space-y-4">
              <h3 className="text-[10px] text-[#64748B] font-black uppercase tracking-widest">{cat}</h3>
              <p className="text-[13px] leading-relaxed text-[#E2E8F0] font-medium tracking-tight">{items.join(', ')}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-16">
        <h2 className="text-[12px] font-black uppercase tracking-[0.5em] text-[#22D3EE] flex items-center gap-6">
          ./WORK_HISTORY
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="space-y-20">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-6">
              <div className="flex justify-between items-baseline border-b border-[#0F172A] pb-4">
                <h3 className="text-lg font-bold text-[#E2E8F0] tracking-tight">
                  {exp.role} <span className="text-[#60A5FA] font-light mx-2 opacity-50">::</span> {exp.company}
                </h3>
                <span className="text-[11px] text-[#64748B] font-black tracking-widest">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
              </div>
              <ul className="space-y-4">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-[14px] text-[#E2E8F0] flex gap-6 leading-relaxed opacity-90">
                    <span className="text-[#60A5FA] mt-1.5 opacity-60 tracking-tighter">❯</span>
                    <span className="flex-1">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-12 pb-10">
        <h2 className="text-[12px] font-black uppercase tracking-[0.5em] text-[#22D3EE] flex items-center gap-6">
          ./FEATURED_PROJECTS
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid gap-8 md:grid-cols-2">
          {projects.map((p) => (
            <div key={p.id} className="p-8 bg-[#0F172A]/40 border border-[#0F172A] rounded-xl space-y-6 hover:border-[#60A5FA]/40 hover:bg-[#0F172A]/60 transition-all group">
              <h3 className="text-md font-bold text-[#60A5FA] group-hover:text-[#22D3EE] transition-colors uppercase tracking-[0.1em]">{p.name}</h3>
              <p className="text-[13px] text-[#94A3B8] leading-relaxed font-medium italic opacity-90 line-clamp-3">{p.description}</p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {p.techStack.split(',').map(s => (
                  <span key={s} className="text-[10px] px-3 py-1 bg-[#020617] text-[#22D3EE] border border-[#0F172A] rounded-md uppercase font-black tracking-tight">{s.trim()}</span>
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
    <div className="max-w-4xl mx-auto p-20 bg-white text-slate-900 shadow-2xl space-y-20 border-t-[16px] border-slate-950 min-h-[1100px]">
      <header className="flex flex-col items-center text-center space-y-8 border-b border-slate-100 pb-16">
        <h1 className="text-7xl font-black uppercase tracking-tighter text-slate-950 leading-[0.85]">{profile.name}</h1>
        <p className="text-2xl font-bold text-slate-400 uppercase tracking-[0.5em]">{profile.title}</p>
        <div className="flex gap-10 text-[12px] font-black uppercase tracking-[0.3em] text-slate-300">
          <span className="flex items-center gap-3 hover:text-slate-600 transition-colors"><Mail className="h-5 w-5" /> {profile.email}</span>
          <span className="text-slate-100 opacity-50">|</span>
          <span className="flex items-center gap-3 hover:text-slate-600 transition-colors"><MapPin className="h-5 w-5" /> {profile.location}</span>
          <span className="text-slate-100 opacity-50">|</span>
          <span className="flex items-center gap-3 hover:text-slate-600 transition-colors"><Phone className="h-5 w-5" /> {profile.phone}</span>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-20">
        <div className="col-span-4 space-y-16">
          <section className="space-y-8">
            <h2 className="text-[12px] font-black uppercase tracking-[0.4em] border-b-4 border-slate-950 pb-3 text-slate-950">Expertise</h2>
            <div className="flex flex-col gap-5">
              {skills.slice(0, 8).map(s => (
                <span key={s.id} className="text-[15px] font-bold text-slate-600 uppercase tracking-tight flex items-center gap-4">
                   <div className="h-1.5 w-1.5 bg-slate-200" /> {s.name}
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-8">
            <h2 className="text-[12px] font-black uppercase tracking-[0.4em] border-b-4 border-slate-950 pb-3 text-slate-950">Academic</h2>
            <div className="space-y-10">
              {education.map(edu => (
                <div key={edu.id} className="space-y-3">
                  <p className="text-md font-black text-slate-950 leading-tight uppercase tracking-tight">{edu.degree}</p>
                  <p className="text-[12px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">{edu.institution}</p>
                  <p className="text-[11px] text-slate-300 font-black uppercase tracking-widest">{edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-8 space-y-24">
          <section className="space-y-8">
            <h2 className="text-[12px] font-black uppercase tracking-[0.4em] border-b-4 border-slate-950 pb-3 text-slate-950">Executive Profile</h2>
            <p className="text-[19px] text-slate-700 leading-relaxed font-medium italic serif tracking-tight">"{profile.summary}"</p>
          </section>

          <section className="space-y-20">
            <h2 className="text-[12px] font-black uppercase tracking-[0.4em] border-b-4 border-slate-950 pb-3 text-slate-950">Career Trajectory</h2>
            {experiences.map(exp => (
              <div key={exp.id} className="space-y-8">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-3xl font-black text-slate-950 tracking-tighter uppercase leading-none">{exp.role}</h3>
                  <span className="text-[11px] font-black text-slate-200 uppercase tracking-widest">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
                </div>
                <p className="text-md font-black text-indigo-600 uppercase tracking-[0.3em]">{exp.company}</p>
                <ul className="space-y-5">
                  {exp.achievements.map((a, i) => (
                    <li key={i} className="text-[15px] text-slate-600 flex gap-5 leading-relaxed font-medium">
                      <div className="h-2 w-2 bg-slate-950 mt-2 shrink-0" />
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
    <div className="max-w-4xl mx-auto p-16 bg-slate-50 text-slate-900 shadow-xl space-y-20 rounded-[3rem] border border-slate-200/60 overflow-hidden min-h-[1100px]">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-200/60 pb-16 gap-10">
        <div className="space-y-4">
          <h1 className="text-8xl font-black text-slate-900 tracking-tighter leading-[0.8]">{profile.name}</h1>
          <p className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent uppercase tracking-tighter">{profile.title}</p>
        </div>
        <div className="flex flex-col items-end gap-3 text-[11px] font-black text-slate-400 uppercase tracking-[0.25em]">
          {profile.website && <p className="text-indigo-600 font-bold">{profile.website}</p>}
          <p>{profile.email}</p>
          <p>{profile.location}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-20">
        <aside className="md:col-span-4 space-y-16">
          {services && services.length > 0 && (
            <section className="space-y-8">
              <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-indigo-500/60">Services</h2>
              <div className="flex flex-col gap-5">
                {services.map((service, i) => (
                  <p key={i} className="text-md font-black leading-tight text-slate-800 tracking-tight">{service}</p>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-8">
            <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-300">Toolbox</h2>
            <div className="flex flex-wrap gap-3">
              {skills.map(s => (
                <Badge key={s.id} variant="secondary" className="bg-white border-slate-200 text-slate-600 text-[10px] uppercase font-black px-3.5 py-1.5 tracking-wider shadow-sm">{s.name}</Badge>
              ))}
            </div>
          </section>

          <section className="space-y-8">
            <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-300">Linguistic</h2>
            <div className="space-y-4">
              {additional.langs.map(l => (
                <p key={l.id} className="text-sm font-bold text-slate-700 tracking-tight">{l.name} <span className="font-bold text-slate-300 uppercase text-[10px] ml-3 tracking-widest">• {l.proficiency}</span></p>
              ))}
            </div>
          </section>
        </aside>

        <main className="md:col-span-8 space-y-24">
          <section className="space-y-8">
            <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-300">Narrative</h2>
            <p className="text-2xl leading-relaxed text-slate-700 font-semibold tracking-tight">"{profile.summary}"</p>
          </section>

          <section className="space-y-14">
            <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-indigo-500/60">Case Studies</h2>
            <div className="grid gap-14">
              {projects.map(p => (
                <div key={p.id} className="group space-y-10 p-12 bg-white border border-slate-100 rounded-[3rem] hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500">
                  <div className="flex justify-between items-start">
                    <h3 className="text-4xl font-black group-hover:text-indigo-600 transition-colors tracking-tighter leading-none uppercase">{p.name}</h3>
                    {p.liveUrl && <Globe className="h-8 w-8 text-slate-100 group-hover:text-indigo-600 transition-all" />}
                  </div>
                  <p className="text-[17px] text-slate-500 leading-relaxed font-medium italic opacity-85">{p.description}</p>
                  <div className="space-y-8">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">Impact & Results</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                      {p.achievements.slice(0, 4).map((a, i) => (
                        <li key={i} className="text-[13px] text-slate-600 flex gap-5 leading-snug font-medium">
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
