import React from "react"
import { UserProfile, Project, Education, Skill, WorkExperience, Certification, Language, Award, VolunteerWork, Publication } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Globe, Github, Linkedin, Mail, Phone, MapPin, Wrench, ExternalLink, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

interface TemplateProps {
  profile: UserProfile
  projects: Project[]
  experiences: WorkExperience[]
  education: Education[]
  skills: Skill[]
  growthHighlights?: string[]
  services?: string[]
  additional: {
    certs: Certification[]
    langs: Language[]
    awards: Award[]
    volunteers: VolunteerWork[]
    publications: Publication[]
  }
}

function ContactItem({ icon: Icon, text, className }: { icon: any, text: string | undefined, className?: string }) {
  if (!text) return null
  return (
    <div className={cn("flex items-center gap-2 text-right justify-end group min-w-0", className)}>
      <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-primary transition-colors break-all leading-tight">
        {text}
      </span>
      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-300" />
    </div>
  )
}

function RoleDisplay({ role, className }: { role: string, className?: string }) {
  if (!role) return null
  const roles = role.includes(',') ? role.split(',').map(r => r.trim()) : [role]
  return (
    <div className={cn("flex flex-wrap gap-2 items-center", className)}>
      {roles.map((r, i) => (
        <React.Fragment key={i}>
          <span className="font-bold">{r}</span>
          {i < roles.length - 1 && <span className="opacity-30 font-light mx-1">+</span>}
        </React.Fragment>
      ))}
    </div>
  )
}

function GrowthHighlightsSection({ highlights, className }: { highlights?: string[], className?: string }) {
  if (!highlights || highlights.length === 0) return null
  return (
    <section className={cn("bg-slate-50/50 p-6 rounded-2xl border border-slate-100 space-y-4 cv-section", className)}>
      <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500 flex items-center gap-2">
        <Zap className="h-3 w-3" /> Growth Impact Highlights
      </h2>
      <ul className="grid gap-3">
        {highlights.map((h, i) => (
          <li key={i} className="text-sm font-bold text-slate-700 flex gap-3 leading-relaxed">
            <span className="text-indigo-400 shrink-0">•</span>
            <span className="break-words">{h}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function MinimalTemplate({ profile, projects, experiences, education, skills, growthHighlights }: TemplateProps) {
  const portfolioUrl = profile.website || "resolyn.app/portfolio";

  return (
    <div className="w-full bg-white text-slate-900 font-sans p-20 space-y-16 min-h-[1123px] overflow-visible">
      <header className="border-b pb-12 border-slate-100">
        <div className="flex justify-between items-start">
          <div className="space-y-4 flex-1 pr-12 min-w-0">
            <h1 className="text-6xl font-black tracking-tighter text-slate-950 leading-[0.9] break-words uppercase">
              {profile.name?.split(' ').map((part, i) => (
                <React.Fragment key={i}>
                  {part} <br />
                </React.Fragment>
              ))}
            </h1>
            <p className="text-xl text-slate-400 font-bold uppercase tracking-[0.4em]">{profile.title}</p>
          </div>
          <div className="flex flex-col items-end gap-3 max-w-[240px] pt-2 shrink-0 min-w-0">
            <div className="flex items-center gap-2 text-right justify-end group min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-primary transition-colors break-all leading-tight">
                {profile.email}
              </span>
              <Mail className="h-3.5 w-3.5 shrink-0" />
            </div>
            {profile.phone && <ContactItem icon={Phone} text={profile.phone} />}
            {profile.location && <ContactItem icon={MapPin} text={profile.location} />}
            <ContactItem icon={Globe} text={portfolioUrl} />
            <div className="flex gap-3 mt-2">
              {profile.github && <Github className="h-4 w-4 text-slate-300" />}
              {profile.linkedin && <Linkedin className="h-4 w-4 text-slate-300" />}
            </div>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-4 gap-12 cv-section">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 pt-1">About</h2>
        <div className="col-span-3 space-y-8">
           <p className="text-lg leading-relaxed text-slate-600 font-medium italic break-words">{profile.summary}</p>
           <GrowthHighlightsSection highlights={growthHighlights} />
        </div>
      </section>

      <section className="grid grid-cols-4 gap-12 cv-section">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 pt-1">History</h2>
        <div className="col-span-3 space-y-12">
          {experiences.map((exp, index) => (
            <div key={`${exp.id}-${index}`} className="space-y-4 cv-section-item">
              <div className="flex justify-between items-baseline border-b border-slate-50 pb-4 min-w-0">
                <h3 className="font-black text-xl text-slate-900 tracking-tighter uppercase break-words max-w-[70%]">
                  {exp.role} <span className="text-slate-200 font-light mx-2">/</span> {exp.company}
                </h3>
                <span className="text-[10px] text-slate-300 font-black tabular-nums uppercase tracking-[0.2em] shrink-0">{exp.startDate} – {exp.endDate || 'Present'}</span>
              </div>
              <ul className="list-none space-y-3">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-md text-slate-600 flex gap-4 leading-relaxed font-medium">
                    <span className="text-slate-200 mt-1.5 font-black shrink-0">•</span>
                    <span className="break-words text-sm">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-12 cv-section">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 pt-1">Artifacts</h2>
        <div className="col-span-3 space-y-12">
          {projects.map((p, index) => (
            <div key={`${p.id}-${index}`} className="space-y-4 cv-section-item">
              <div className="flex justify-between items-baseline border-b border-slate-50 pb-4 min-w-0">
                <div className="space-y-1">
                  <h3 className="font-black text-xl text-slate-900 tracking-tighter uppercase break-words">{p.name}</h3>
                  <div className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                    <RoleDisplay role={p.role} />
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[10px] text-slate-300 font-black uppercase tracking-[0.2em] shrink-0">{p.techStack.split(',')[0]}</span>
                  {(p.liveUrl || p.githubUrl) && (
                    <div className="flex gap-2">
                      {p.liveUrl && <ExternalLink className="h-3 w-3 text-primary" />}
                      {p.githubUrl && <Github className="h-3 w-3 text-slate-300" />}
                    </div>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed italic">{p.description}</p>
              <ul className="list-none space-y-3">
                {p.achievements.slice(0, 3).map((a, i) => (
                  <li key={i} className="text-md text-slate-600 flex gap-4 leading-relaxed font-medium">
                    <span className="text-slate-200 mt-1.5 font-black shrink-0">•</span>
                    <span className="break-words text-sm">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-12 cv-section">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 pt-1">Academic</h2>
        <div className="col-span-3 space-y-6">
          {education.map((edu, index) => (
            <div key={`${edu.id}-${index}`} className="flex justify-between items-baseline group cv-section-item min-w-0">
              <div className="text-md font-black text-slate-800 tracking-tight uppercase break-words pr-4">
                {edu.degree} in {edu.field} 
                <span className="font-bold text-slate-300 ml-4 lowercase tracking-normal">@ {edu.institution}</span>
              </div>
              <span className="text-[10px] text-slate-200 font-black uppercase tracking-[0.2em] shrink-0">{edu.endDate || 'Ongoing'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-12 pb-8 cv-section">
        <h2 className="col-span-1 text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 pt-1">Tools & Skills</h2>
        <div className="col-span-3 flex flex-wrap gap-x-8 gap-y-4 text-md font-black text-slate-700 uppercase tracking-tighter">
          {skills.map((s, index) => (
            <span key={`${s.id}-${index}`} className="flex items-center gap-3 group cv-section-item text-sm">
              <div className="h-1.5 w-1.5 bg-slate-100 group-hover:bg-[#4F46E5] transition-all rounded-full shrink-0" />
              <span className="break-words">{s.name}</span>
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}

export function DeveloperTemplate({ profile, projects, experiences, education, skills, growthHighlights }: TemplateProps) {
  const portfolioUrl = profile.website || "resolyn.app/portfolio";
  const groupedSkills = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill.name)
    return acc
  }, {} as Record<string, string[]>)

  return (
    <div className="w-full bg-[#020617] text-[#E2E8F0] font-mono p-20 space-y-20 min-h-[1123px] overflow-visible">
      <header className="border-b border-[#0F172A] pb-12">
        <div className="flex justify-between items-start">
          <div className="space-y-6 flex-1 pr-16 min-w-0">
            <h1 className="text-6xl font-black tracking-tighter bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] bg-clip-text text-transparent leading-[0.9] uppercase break-words">
               {profile.name?.split(' ').map((part, i) => (
                <React.Fragment key={i}>
                  {part} <br />
                </React.Fragment>
              ))}
            </h1>
            <p className="text-xl text-[#64748B] uppercase tracking-[0.5em] font-bold">{profile.title}</p>
          </div>
          <div className="flex flex-col gap-4 text-[10px] font-black tracking-[0.3em] text-[#64748B] uppercase max-w-[240px] items-end text-right shrink-0 min-w-0">
            <div className="flex items-center gap-2 justify-end w-full min-w-0">
               <span className="break-all text-[#3B82F6] leading-tight">{profile.email}</span>
               <Mail className="h-3.5 w-3.5 shrink-0" />
            </div>
            <div className="flex items-center gap-2 justify-end w-full min-w-0">
               <span className="break-all text-[#22D3EE] leading-tight">{portfolioUrl}</span>
               <Globe className="h-3.5 w-3.5 shrink-0" />
            </div>
            {profile.github && (
              <div className="flex items-center gap-2 justify-end w-full min-w-0">
                <span className="break-all leading-tight">{profile.github.replace('https://', '')}</span>
                <Github className="h-3.5 w-3.5 shrink-0" />
              </div>
            )}
            {profile.location && (
              <div className="flex items-center gap-2 justify-end w-full min-w-0">
                <span className="break-words leading-tight">{profile.location}</span>
                <MapPin className="h-3.5 w-3.5 shrink-0" />
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="space-y-8">
        <p className="text-lg text-[#94A3B8] leading-relaxed italic border-l-4 border-[#3B82F6] pl-6 py-2 break-words">"{profile.summary}"</p>
        {growthHighlights && (
          <div className="grid grid-cols-3 gap-6 pt-4">
            {growthHighlights.map((h, i) => (
              <div key={i} className="bg-[#0F172A] p-4 rounded-xl border border-[#1E293B] group hover:border-[#3B82F6]/50 transition-all">
                <p className="text-[10px] text-[#3B82F6] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Zap className="h-3 w-3" /> Growth Node
                </p>
                <p className="text-xs font-bold leading-relaxed text-[#E2E8F0] break-words">{h}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-12 cv-section">
        <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-[#22D3EE] flex items-center gap-8">
          ./TOOLS_AND_SKILLS
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {Object.entries(groupedSkills).map(([cat, items]) => (
            <div key={cat} className="space-y-3 cv-section-item min-w-0">
              <h3 className="text-[9px] text-[#64748B] font-black uppercase tracking-[0.2em]">{cat}</h3>
              <p className="text-[13px] leading-relaxed text-[#E2E8F0] font-medium tracking-tight opacity-90 break-words">{items.join(', ')}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-16 cv-section">
        <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-[#22D3EE] flex items-center gap-8">
          ./EXPERIENCE
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="space-y-16">
          {experiences.map((exp, index) => (
            <div key={`${exp.id}-${index}`} className="space-y-6 cv-section-item">
              <div className="flex justify-between items-baseline border-b border-[#0F172A] pb-4 min-w-0">
                <h3 className="text-xl font-bold text-[#E2E8F0] tracking-tighter uppercase break-words max-w-[70%]">
                  {exp.role} <span className="text-[#3B82F6] font-light mx-2 opacity-40">::</span> {exp.company}
                </h3>
                <span className="text-[10px] text-[#64748B] font-black tracking-[0.2em] tabular-nums shrink-0">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
              </div>
              <ul className="space-y-4 list-none">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-sm text-[#E2E8F0] flex gap-6 leading-relaxed opacity-85 group">
                    <span className="text-[#3B82F6] mt-1 opacity-40 tracking-tighter shrink-0">❯</span>
                    <span className="flex-1 font-medium break-words">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-12 pb-12 cv-section">
        <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-[#22D3EE] flex items-center gap-8">
          ./ARTIFACTS
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid gap-8 md:grid-cols-2">
          {projects.slice(0, 4).map((p, index) => (
            <div key={`${p.id}-${index}`} className="p-8 bg-[#0F172A]/40 border border-[#0F172A] rounded-2xl space-y-4 hover:border-[#3B82F6]/30 hover:bg-[#0F172A]/60 transition-all group cv-section-item min-w-0">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-[#3B82F6] group-hover:text-[#22D3EE] transition-colors uppercase tracking-[0.1em] break-words">{p.name}</h3>
                  <div className="text-[9px] text-[#64748B] uppercase tracking-[0.2em]">
                    <RoleDisplay role={p.role} />
                  </div>
                </div>
                {(p.liveUrl || p.githubUrl) && (
                  <div className="flex gap-2">
                    {p.liveUrl && <Globe className="h-4 w-4 text-[#22D3EE] opacity-50 group-hover:opacity-100 transition-all" />}
                    {p.githubUrl && <Github className="h-4 w-4 text-[#64748B] group-hover:text-[#E2E8F0] transition-all" />}
                  </div>
                )}
              </div>
              <p className="text-sm text-[#94A3B8] leading-relaxed font-medium italic opacity-85 line-clamp-3 break-words">{p.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {p.techStack.split(',').slice(0, 3).map(s => (
                  <span key={s} className="text-[9px] px-2 py-1 bg-[#020617] text-[#22D3EE] border border-[#0F172A] rounded-lg uppercase font-black tracking-[0.1em] break-all">{s.trim()}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export function ExecutiveTemplate({ profile, projects, experiences, education, skills, growthHighlights }: TemplateProps) {
  const portfolioUrl = profile.website || "resolyn.app/portfolio";

  return (
    <div className="w-full bg-white text-slate-900 p-20 space-y-20 border-t-[16px] border-slate-950 min-h-[1123px] overflow-visible">
      <header className="border-b border-slate-100 pb-16">
        <div className="flex flex-col items-center text-center space-y-8">
          <h1 className="text-7xl font-black uppercase tracking-tighter text-slate-950 leading-[0.8] break-words">{profile.name}</h1>
          <p className="text-2xl font-black text-slate-400 uppercase tracking-[0.5em]">{profile.title}</p>
          <div className="flex flex-wrap justify-center gap-x-10 gap-y-4 text-[11px] font-black uppercase tracking-[0.4em] text-slate-300 max-w-[85%]">
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="break-all">{profile.email}</span>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="break-all text-slate-900">{portfolioUrl}</span>
            </div>
            {profile.phone && (
              <div className="flex items-center gap-2 min-w-0">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span className="break-all">{profile.phone}</span>
              </div>
            )}
            {profile.location && (
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="break-words">{profile.location}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-16">
        <div className="col-span-4 space-y-16">
          <section className="space-y-8 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] border-b-[4px] border-slate-950 pb-3 text-slate-950">Expertise</h2>
            <div className="flex flex-col gap-5">
              {skills.slice(0, 12).map((s, index) => (
                <span key={`${s.id}-${index}`} className="text-sm font-black text-slate-600 uppercase tracking-tighter flex items-center gap-4 cv-section-item min-w-0">
                   <div className="h-2 w-2 bg-slate-200 rounded-sm shrink-0" /> <span className="break-words">{s.name}</span>
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-8 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] border-b-[4px] border-slate-950 pb-3 text-slate-950">Academic</h2>
            <div className="space-y-10">
              {education.map((edu, index) => (
                <div key={`${edu.id}-${index}`} className="space-y-3 cv-section-item min-w-0">
                  <p className="text-lg font-black text-slate-950 leading-tight uppercase tracking-tighter break-words">{edu.degree}</p>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.1em] break-words">{edu.institution}</p>
                  <p className="text-[9px] text-slate-300 font-black uppercase tracking-[0.2em]">{edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-8 space-y-20">
          <section className="space-y-8 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] border-b-[4px] border-slate-950 pb-3 text-slate-950">Executive Profile</h2>
            <p className="text-2xl text-slate-700 leading-relaxed font-medium italic tracking-tight opacity-90 break-words">"{profile.summary}"</p>
            {growthHighlights && (
              <div className="space-y-4 pt-6 border-t">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 flex items-center gap-2">
                  <Zap className="h-3 w-3" /> Growth Impact Highlights
                </h3>
                <div className="grid gap-4">
                  {growthHighlights.map((h, i) => (
                    <div key={i} className="flex gap-4 items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="h-2 w-2 rounded-full bg-indigo-500 shrink-0" />
                      <p className="text-sm font-black text-slate-800 uppercase tracking-tight break-words">{h}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="space-y-16 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] border-b-[4px] border-slate-950 pb-3 text-slate-950">Career Trajectory</h2>
            <div className="space-y-16">
              {experiences.map((exp, index) => (
                <div key={`${exp.id}-${index}`} className="space-y-6 cv-section-item min-w-0">
                  <div className="flex justify-between items-baseline min-w-0">
                    <h3 className="text-3xl font-black text-slate-950 tracking-tighter uppercase leading-none break-words max-w-[75%] pr-4">{exp.role}</h3>
                    <span className="text-[9px] font-black text-slate-200 uppercase tracking-[0.2em] shrink-0">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
                  </div>
                  <p className="text-sm font-black text-[#4F46E5] uppercase tracking-[0.4em] break-words">{exp.company}</p>
                  <ul className="list-none space-y-4">
                    {exp.achievements.map((a, i) => (
                      <li key={i} className="text-md text-slate-600 flex gap-6 leading-relaxed font-medium">
                        <div className="h-2 w-2 bg-slate-950 mt-2 shrink-0 rounded-sm" />
                        <span className="break-words text-sm">{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-16 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] border-b-[4px] border-slate-950 pb-3 text-slate-950">Initiatives</h2>
            <div className="space-y-12">
              {projects.slice(0, 3).map((p, index) => (
                <div key={`${p.id}-${index}`} className="space-y-4 cv-section-item min-w-0">
                  <div className="flex justify-between items-baseline min-w-0">
                    <div className="space-y-1">
                      <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase break-words">{p.name}</h3>
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-[9px] font-black text-primary uppercase tracking-[0.2em]">
                          <Globe className="h-3 w-3" /> View Artifact
                        </a>
                      )}
                    </div>
                    <span className="text-[9px] font-black text-slate-200 uppercase tracking-[0.2em] shrink-0">{p.techStack.split(',')[0]}</span>
                  </div>
                  <div className="text-[10px] font-black text-[#4F46E5] uppercase tracking-[0.3em]">
                    <RoleDisplay role={p.role} />
                  </div>
                  <ul className="list-none space-y-3">
                    {p.achievements.slice(0, 2).map((a, i) => (
                      <li key={i} className="text-sm text-slate-600 flex gap-4 leading-relaxed font-medium">
                        <div className="h-1.5 w-1.5 bg-slate-300 mt-1.5 shrink-0 rounded-sm" />
                        <span className="break-words">{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export function FreelancerTemplate({ profile, projects, experiences, skills, services, additional, growthHighlights }: TemplateProps) {
  const portfolioUrl = profile.website || "resolyn.app/portfolio";

  return (
    <div className="w-full bg-slate-50 text-slate-900 p-20 space-y-24 min-h-[1123px] overflow-visible">
      <header className="border-b border-slate-200/60 pb-16">
        <div className="flex justify-between items-start">
          <div className="space-y-6 flex-1 pr-16 min-w-0">
            <h1 className="text-7xl font-black text-slate-900 tracking-tighter leading-[0.8] break-words uppercase">
               {profile.name?.split(' ').map((part, i) => (
                <React.Fragment key={i}>
                  {part} <br />
                </React.Fragment>
              ))}
            </h1>
            <p className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent uppercase tracking-tighter">{profile.title}</p>
          </div>
          <div className="flex flex-col items-end gap-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] max-w-[240px] text-right pt-2 shrink-0 min-w-0">
            <div className="flex items-center gap-2 justify-end w-full min-w-0">
               <span className="break-all text-indigo-600 leading-tight">{profile.email}</span>
               <Mail className="h-3 w-3 shrink-0" />
            </div>
            <div className="flex items-center gap-2 justify-end w-full min-w-0">
               <span className="break-all text-cyan-500 leading-tight">{portfolioUrl}</span>
               <Globe className="h-3 w-3 shrink-0" />
            </div>
            {profile.location && (
              <div className="flex items-center gap-2 justify-end w-full min-w-0">
                <span className="break-words leading-tight">{profile.location}</span>
                <MapPin className="h-3 w-3 shrink-0" />
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-16">
        <aside className="md:col-span-4 space-y-16">
          {growthHighlights && (
            <section className="space-y-8 cv-section">
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500/50">Impact</h2>
              <div className="flex flex-col gap-6">
                {growthHighlights.map((h, i) => (
                  <div key={i} className="space-y-2 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                    <Zap className="h-4 w-4 text-indigo-500" />
                    <p className="text-sm font-black leading-tight text-indigo-900 tracking-tight break-words">{h}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {services && services.length > 0 && (
            <section className="space-y-8 cv-section">
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500/50">Services</h2>
              <div className="flex flex-col gap-6">
                {services.map((service, i) => (
                  <p key={i} className="text-xl font-black leading-none text-slate-800 tracking-tighter cv-section-item break-words">{service}</p>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-8 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300">Expertise</h2>
            <div className="flex flex-wrap gap-3">
              {skills.map((s, index) => (
                <Badge key={`${s.id}-${index}`} variant="secondary" className="bg-white border-slate-200 text-slate-600 text-[10px] uppercase font-black px-4 py-1.5 tracking-[0.1em] shadow-sm rounded-lg cv-section-item break-words">{s.name}</Badge>
              ))}
            </div>
          </section>

          <section className="space-y-8 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300">Linguistic</h2>
            <div className="space-y-4">
              {additional.langs.map((l, index) => (
                <p key={`${l.id}-${index}`} className="text-lg font-black text-slate-700 tracking-tighter uppercase cv-section-item break-words">{l.name} <span className="font-bold text-slate-200 uppercase text-[9px] ml-3 tracking-[0.2em]">• {l.proficiency}</span></p>
              ))}
            </div>
          </section>
        </aside>

        <main className="md:col-span-8 space-y-20">
          <section className="space-y-8 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300">Narrative</h2>
            <p className="text-3xl leading-relaxed text-slate-700 font-black tracking-tighter break-words">"{profile.summary}"</p>
          </section>

          <section className="space-y-16 cv-section">
            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500/50">Artifacts</h2>
            <div className="grid gap-16">
              {projects.slice(0, 3).map((p, index) => (
                <div key={`${p.id}-${index}`} className="group space-y-8 p-10 bg-white border border-slate-100 rounded-[2.5rem] hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500 overflow-hidden cv-section-item min-w-0">
                  <div className="flex justify-between items-start min-w-0">
                    <div className="space-y-2">
                      <h3 className="text-4xl font-black group-hover:text-[#4F46E5] transition-colors tracking-tighter leading-none uppercase break-words max-w-[80%] pr-4">{p.name}</h3>
                      <div className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em]">
                        <RoleDisplay role={p.role} />
                      </div>
                    </div>
                    {(p.liveUrl || p.githubUrl) && <ExternalLink className="h-8 w-8 text-slate-100 group-hover:text-[#4F46E5] transition-all shrink-0" />}
                  </div>
                  <p className="text-lg text-slate-400 leading-relaxed font-medium italic opacity-90 line-clamp-3 break-words">{p.description}</p>
                  <div className="space-y-8">
                    <p className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-300">Tools & Impact</p>
                    <ul className="grid grid-cols-1 gap-y-4 list-none">
                      {p.achievements.slice(0, 3).map((a, i) => (
                        <li key={i} className="text-[14px] text-slate-600 flex gap-4 leading-relaxed font-bold">
                          <span className="text-indigo-400 font-black shrink-0">•</span> 
                          <span className="break-words">{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {experiences.length > 0 && (
            <section className="space-y-16 cv-section">
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-300">Background</h2>
              <div className="space-y-12">
                {experiences.map((exp, index) => (
                  <div key={`${exp.id}-${index}`} className="space-y-4 cv-section-item min-w-0">
                    <div className="flex justify-between items-baseline min-w-0">
                      <h4 className="text-xl font-black text-slate-800 tracking-tighter uppercase break-words pr-4">{exp.role}</h4>
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest shrink-0">{exp.startDate} — {exp.endDate || 'Present'}</span>
                    </div>
                    <p className="text-sm font-bold text-indigo-500 uppercase tracking-widest break-words">{exp.company}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export function AtsTemplate({ profile, projects, experiences, education, skills, growthHighlights }: TemplateProps) {
  const portfolioUrl = profile.website || "resolyn.app/portfolio";

  return (
    <div className="w-full bg-white text-black font-sans p-16 space-y-8 min-h-[1123px] overflow-visible">
      <div className="border-b-2 border-black pb-6">
        <div className="flex justify-between items-start">
          <div className="flex-1 pr-12 min-w-0">
            <h1 className="text-3xl font-bold uppercase tracking-tight break-words">{profile.name}</h1>
            <p className="text-md font-semibold mt-1 text-slate-700">{profile.title}</p>
          </div>
          <div className="flex flex-col items-end text-[11px] space-y-1 max-w-[240px] text-right shrink-0 min-w-0">
            <span className="break-words font-medium leading-tight">{profile.location}</span>
            <span className="break-all font-medium leading-tight">{profile.phone}</span>
            <span className="break-all font-medium underline leading-tight">{profile.email}</span>
            <span className="break-all font-bold text-slate-900 leading-tight">Portfolio: {portfolioUrl}</span>
            <div className="flex flex-wrap justify-end gap-3 mt-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
               {profile.linkedin && <span className="break-all">LinkedIn</span>}
               {profile.github && <span className="break-all">GitHub</span>}
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-3 cv-section">
        <h2 className="text-md font-bold border-b-2 border-black tracking-[0.1em] uppercase">Professional Summary</h2>
        <p className="text-xs leading-relaxed break-words">{profile.summary}</p>
      </section>

      {growthHighlights && (
        <section className="space-y-3 cv-section">
          <h2 className="text-md font-bold border-b-2 border-black tracking-[0.1em] uppercase">Growth Highlights</h2>
          <ul className="list-disc ml-5 text-xs space-y-1">
            {growthHighlights.map((h, i) => (
              <li key={i} className="font-bold break-words">{h}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-6 cv-section">
        <h2 className="text-md font-bold border-b-2 border-black tracking-[0.1em] uppercase">Experience</h2>
        {experiences.map((exp, index) => (
          <div key={`${exp.id}-${index}`} className="space-y-1.5 cv-section-item min-w-0">
            <div className="flex justify-between font-bold text-xs min-w-0">
              <span className="uppercase break-words max-w-[70%] pr-4">{exp.company}</span>
              <span className="tabular-nums shrink-0">{exp.startDate} – {exp.endDate || 'Present'}</span>
            </div>
            <div className="italic text-xs font-semibold text-slate-700 break-words">{exp.role}</div>
            <ul className="list-disc ml-5 text-xs space-y-1.5">
              {exp.achievements.map((a, i) => (
                <li key={i} className="leading-relaxed break-words">{a}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-6 cv-section">
        <h2 className="text-md font-bold border-b-2 border-black tracking-[0.1em] uppercase">Artifacts</h2>
        {projects.map((p, index) => (
          <div key={`${p.id}-${index}`} className="space-y-1.5 cv-section-item min-w-0">
            <div className="flex justify-between font-bold text-xs min-w-0">
              <div className="flex flex-col max-w-[60%]">
                <span className="uppercase break-words pr-4">{p.name}</span>
                {p.liveUrl && <span className="text-[9px] text-primary break-all font-normal">{p.liveUrl}</span>}
              </div>
              <span className="text-slate-500 break-words max-w-[35%] text-[10px] text-right">{p.techStack}</span>
            </div>
            <p className="text-[11px] italic font-semibold break-words">{p.role}</p>
            <p className="text-[11px] leading-relaxed break-words">{p.description}</p>
            <ul className="list-disc ml-5 text-xs space-y-1.5">
              {p.achievements.map((a, i) => (
                <li key={i} className="leading-relaxed break-words">{a}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-3 cv-section">
        <h2 className="text-md font-bold border-b-2 border-black tracking-[0.1em] uppercase">Education</h2>
        {education.map((edu, index) => (
          <div key={`${edu.id}-${index}`} className="flex justify-between text-xs cv-section-item min-w-0">
            <div className="break-words max-w-[70%] pr-4">
              <span className="font-bold uppercase">{edu.institution}</span>, {edu.degree} in {edu.field}
            </div>
            <span className="font-bold tabular-nums shrink-0">{edu.endDate}</span>
          </div>
        ))}
      </section>

      <section className="space-y-3 cv-section">
        <h2 className="text-md font-bold border-b-2 border-black tracking-[0.1em] uppercase">Tools & Skills</h2>
        <p className="text-xs leading-relaxed cv-section-item break-words">
          <span className="font-bold">Expertise: </span>
          {skills.map(s => s.name).join(', ')}
        </p>
      </section>
    </div>
  )
}
