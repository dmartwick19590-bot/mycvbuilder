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
    <div className="max-w-4xl mx-auto p-16 bg-white text-slate-900 shadow-sm font-sans space-y-16 min-h-[1100px] rounded-2xl">
      <header className="space-y-8 border-b pb-12 border-slate-100">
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
        <div className="col-span-3 space-y-16">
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
        <div className="col-span-3 space-y-8">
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
        <div className="col-span-3 flex flex-wrap gap-x-10 gap-y-6 text-[15px] font-bold text-slate-700">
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
    <div className="max-w-4xl mx-auto p-16 bg-[#020617] text-[#E2E8F0] shadow-2xl font-mono space-y-24 min-h-[1100px] border border-slate-800/50 rounded-2xl">
      <header className="flex flex-col md:flex-row justify-between items-start gap-12 border-b border-[#0F172A] pb-16">
        <div className="space-y-6">
          <h1 className="text-7xl font-black tracking-tighter bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] bg-clip-text text-transparent leading-none uppercase">
            {profile.name}
          </h1>
          <p className="text-xl text-[#94A3B8] uppercase tracking-[0.5em] font-bold">{profile.title}</p>
        </div>
        <div className="flex flex-col gap-5 text-[11px] font-black tracking-[0.3em] text-[#64748B] uppercase">
          {profile.github && <a href={profile.github} className="flex items-center gap-3 hover:text-[#22D3EE] transition-colors"><Github className="h-4 w-4 text-[#3B82F6]" /> // GITHUB</a>}
          {profile.linkedin && <a href={profile.linkedin} className="flex items-center gap-3 hover:text-[#22D3EE] transition-colors"><Linkedin className="h-4 w-4 text-[#3B82F6]" /> // LINKEDIN</a>}
          <span className="flex items-center gap-3"><Mail className="h-4 w-4 text-[#3B82F6]" /> {profile.email}</span>
        </div>
      </header>

      <section className="space-y-14">
        <h2 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#22D3EE] flex items-center gap-8">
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

      <section className="space-y-20">
        <h2 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#22D3EE] flex items-center gap-8">
          ./WORK_HISTORY
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="space-y-24">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-8">
              <div className="flex justify-between items-baseline border-b border-[#0F172A] pb-6">
                <h3 className="text-xl font-bold text-[#E2E8F0] tracking-tight">
                  {exp.role} <span className="text-[#3B82F6] font-light mx-3 opacity-50">::</span> {exp.company}
                </h3>
                <span className="text-[11px] text-[#64748B] font-black tracking-widest tabular-nums">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
              </div>
              <ul className="space-y-5">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-[14px] text-[#E2E8F0] flex gap-8 leading-relaxed opacity-90">
                    <span className="text-[#3B82F6] mt-1.5 opacity-60 tracking-tighter">❯</span>
                    <span className="flex-1">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-14 pb-12">
        <h2 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#22D3EE] flex items-center gap-8">
          ./FEATURED_PROJECTS
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid gap-10 md:grid-cols-2">
          {projects.map((p) => (
            <div key={p.id} className="p-10 bg-[#0F172A]/40 border border-[#0F172A] rounded-2xl space-y-8 hover:border-[#3B82F6]/40 hover:bg-[#0F172A]/60 transition-all group">
              <h3 className="text-lg font-bold text-[#3B82F6] group-hover:text-[#22D3EE] transition-colors uppercase tracking-[0.15em]">{p.name}</h3>
              <p className="text-[14px] text-[#94A3B8] leading-relaxed font-medium italic opacity-90 line-clamp-3">{p.description}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                {p.techStack.split(',').map(s => (
                  <span key={s} className="text-[10px] px-3.5 py-1.5 bg-[#020617] text-[#22D3EE] border border-[#0F172A] rounded-lg uppercase font-black tracking-tighter">{s.trim()}</span>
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
    <div className="max-w-4xl mx-auto p-20 bg-white text-slate-900 shadow-2xl space-y-24 border-t-[16px] border-slate-950 min-h-[1100px] rounded-2xl">
      <header className="flex flex-col items-center text-center space-y-10 border-b border-slate-100 pb-20">
        <h1 className="text-8xl font-black uppercase tracking-tighter text-slate-950 leading-[0.85]">{profile.name}</h1>
        <p className="text-2xl font-bold text-slate-400 uppercase tracking-[0.6em]">{profile.title}</p>
        <div className="flex gap-12 text-[12px] font-black uppercase tracking-[0.4em] text-slate-300">
          <span className="flex items-center gap-4 hover:text-slate-600 transition-colors"><Mail className="h-5 w-5" /> {profile.email}</span>
          <span className="text-slate-100 opacity-50">|</span>
          <span className="flex items-center gap-4 hover:text-slate-600 transition-colors"><MapPin className="h-5 w-5" /> {profile.location}</span>
          <span className="text-slate-100 opacity-50">|</span>
          <span className="flex items-center gap-4 hover:text-slate-600 transition-colors"><Phone className="h-5 w-5" /> {profile.phone}</span>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-24">
        <div className="col-span-4 space-y-20">
          <section className="space-y-10">
            <h2 className="text-[12px] font-black uppercase tracking-[0.5em] border-b-4 border-slate-950 pb-4 text-slate-950">Expertise</h2>
            <div className="flex flex-col gap-6">
              {skills.slice(0, 8).map(s => (
                <span key={s.id} className="text-[15px] font-bold text-slate-600 uppercase tracking-tight flex items-center gap-5">
                   <div className="h-2 w-2 bg-slate-200" /> {s.name}
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-10">
            <h2 className="text-[12px] font-black uppercase tracking-[0.5em] border-b-4 border-slate-950 pb-4 text-slate-950">Academic</h2>
            <div className="space-y-12">
              {education.map(edu => (
                <div key={edu.id} className="space-y-4">
                  <p className="text-lg font-black text-slate-950 leading-tight uppercase tracking-tight">{edu.degree}</p>
                  <p className="text-[12px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">{edu.institution}</p>
                  <p className="text-[11px] text-slate-300 font-black uppercase tracking-widest">{edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-8 space-y-24">
          <section className="space-y-10">
            <h2 className="text-[12px] font-black uppercase tracking-[0.5em] border-b-4 border-slate-950 pb-4 text-slate-950">Executive Profile</h2>
            <p className="text-2xl text-slate-700 leading-relaxed font-medium italic tracking-tight">"{profile.summary}"</p>
          </section>

          <section className="space-y-24">
            <h2 className="text-[12px] font-black uppercase tracking-[0.5em] border-b-4 border-slate-950 pb-4 text-slate-950">Career Trajectory</h2>
            {experiences.map(exp => (
              <div key={exp.id} className="space-y-10">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-4xl font-black text-slate-950 tracking-tighter uppercase leading-none">{exp.role}</h3>
                  <span className="text-[11px] font-black text-slate-200 uppercase tracking-widest">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
                </div>
                <p className="text-md font-black text-indigo-600 uppercase tracking-[0.4em]">{exp.company}</p>
                <ul className="space-y-6">
                  {exp.achievements.map((a, i) => (
                    <li key={i} className="text-[17px] text-slate-600 flex gap-6 leading-relaxed font-medium">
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
    <div className="max-w-4xl mx-auto p-20 bg-slate-50 text-slate-900 shadow-xl space-y-24 rounded-[4rem] border border-slate-200/60 overflow-hidden min-h-[1100px]">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-200/60 pb-20 gap-12">
        <div className="space-y-6">
          <h1 className="text-9xl font-black text-slate-900 tracking-tighter leading-[0.75]">{profile.name}</h1>
          <p className="text-4xl font-black bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent uppercase tracking-tighter">{profile.title}</p>
        </div>
        <div className="flex flex-col items-end gap-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">
          {profile.website && <p className="text-indigo-600 font-bold">{profile.website}</p>}
          <p>{profile.email}</p>
          <p>{profile.location}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-24">
        <aside className="md:col-span-4 space-y-20">
          {services && services.length > 0 && (
            <section className="space-y-10">
              <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-indigo-500/60">Services</h2>
              <div className="flex flex-col gap-6">
                {services.map((service, i) => (
                  <p key={i} className="text-lg font-black leading-tight text-slate-800 tracking-tight">{service}</p>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-10">
            <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-slate-300">Toolbox</h2>
            <div className="flex flex-wrap gap-4">
              {skills.map(s => (
                <Badge key={s.id} variant="secondary" className="bg-white border-slate-200 text-slate-600 text-[11px] uppercase font-black px-4 py-2 tracking-wider shadow-sm">{s.name}</Badge>
              ))}
            </div>
          </section>

          <section className="space-y-10">
            <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-slate-300">Linguistic</h2>
            <div className="space-y-5">
              {additional.langs.map(l => (
                <p key={l.id} className="text-md font-bold text-slate-700 tracking-tight">{l.name} <span className="font-bold text-slate-300 uppercase text-[10px] ml-4 tracking-widest">• {l.proficiency}</span></p>
              ))}
            </div>
          </section>
        </aside>

        <main className="md:col-span-8 space-y-28">
          <section className="space-y-10">
            <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-slate-300">Narrative</h2>
            <p className="text-3xl leading-relaxed text-slate-700 font-semibold tracking-tight">"{profile.summary}"</p>
          </section>

          <section className="space-y-20">
            <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-indigo-500/60">Case Studies</h2>
            <div className="grid gap-20">
              {projects.map(p => (
                <div key={p.id} className="group space-y-12 p-14 bg-white border border-slate-100 rounded-[4rem] hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-700">
                  <div className="flex justify-between items-start">
                    <h3 className="text-5xl font-black group-hover:text-indigo-600 transition-colors tracking-tighter leading-none uppercase">{p.name}</h3>
                    {p.liveUrl && <Globe className="h-10 w-10 text-slate-100 group-hover:text-indigo-600 transition-all" />}
                  </div>
                  <p className="text-xl text-slate-500 leading-relaxed font-medium italic opacity-85">{p.description}</p>
                  <div className="space-y-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300">Impact & Results</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8">
                      {p.achievements.slice(0, 4).map((a, i) => (
                        <li key={i} className="text-[14px] text-slate-600 flex gap-6 leading-snug font-medium">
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

export function AtsTemplate({ profile, projects, experiences, education, skills }: TemplateProps) {
  return (
    <div className="max-w-4xl mx-auto p-12 bg-white text-black font-sans space-y-8 min-h-[1100px] rounded-none shadow-none text-left">
      <div className="text-center space-y-2 border-b-2 border-black pb-6">
        <h1 className="text-3xl font-bold uppercase">{profile.name}</h1>
        <p className="text-sm font-medium">{profile.location} | {profile.phone} | {profile.email}</p>
        <div className="text-xs space-x-2">
          {profile.linkedin && <span>LinkedIn: {profile.linkedin}</span>}
          {profile.github && <span>GitHub: {profile.github}</span>}
          {profile.website && <span>Portfolio: {profile.website}</span>}
        </div>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-bold border-b border-gray-300">PROFESSIONAL SUMMARY</h2>
        <p className="text-sm leading-relaxed">{profile.summary}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold border-b border-gray-300">EXPERIENCE</h2>
        {experiences.map((exp) => (
          <div key={exp.id} className="space-y-1">
            <div className="flex justify-between font-bold text-sm">
              <span>{exp.company}</span>
              <span>{exp.startDate} – {exp.endDate || 'Present'}</span>
            </div>
            <div className="italic text-sm">{exp.role}</div>
            <ul className="list-disc ml-5 text-sm space-y-1">
              {exp.achievements.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold border-b border-gray-300">PROJECTS</h2>
        {projects.map((p) => (
          <div key={p.id} className="space-y-1">
            <div className="flex justify-between font-bold text-sm">
              <span>{p.name}</span>
              <span>{p.techStack}</span>
            </div>
            <p className="text-sm italic">{p.role}</p>
            <p className="text-sm">{p.description}</p>
            <ul className="list-disc ml-5 text-sm space-y-1">
              {p.achievements.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold border-b border-gray-300">EDUCATION</h2>
        {education.map((edu) => (
          <div key={edu.id} className="flex justify-between text-sm">
            <div>
              <span className="font-bold">{edu.institution}</span>, {edu.degree} in {edu.field}
            </div>
            <span>{edu.endDate}</span>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold border-b border-gray-300">SKILLS</h2>
        <p className="text-sm">
          <span className="font-bold">Technical Skills: </span>
          {skills.map(s => s.name).join(', ')}
        </p>
      </section>
    </div>
  )
}
