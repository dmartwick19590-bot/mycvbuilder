import React from "react"
import { UserProfile, Project, Education, Skill, WorkExperience, Certification, Language, Award, VolunteerWork, Publication } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Globe, Github, Linkedin, Mail, Phone, MapPin } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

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

function ContactItem({ icon: Icon, text, label }: { icon: any, text: string | undefined, label?: string }) {
  if (!text) return null
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="flex items-center gap-3 break-words max-w-[280px] cursor-help">
          <Icon className="h-4 w-4 shrink-0 text-slate-300 print:text-slate-400" />
          <span className="truncate print:whitespace-normal print:overflow-visible break-words">{text}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-xs font-bold">{label || text}</p>
      </TooltipContent>
    </Tooltip>
  )
}

export function MinimalTemplate({ profile, projects, experiences, education, skills }: TemplateProps) {
  return (
    <div className="w-full bg-white text-slate-900 font-sans p-20 space-y-20 min-h-[1123px] overflow-visible">
      <header className="border-b pb-16 border-slate-100">
        <div className="flex justify-between items-start">
          <div className="space-y-6 flex-1 pr-12">
            <h1 className="text-7xl font-black tracking-tighter text-slate-950 leading-[0.85] break-words uppercase">{profile.name}</h1>
            <p className="text-2xl text-slate-400 font-bold uppercase tracking-[0.5em]">{profile.title}</p>
          </div>
          <div className="flex flex-col items-end gap-4 text-xs font-bold uppercase tracking-widest text-slate-300 max-w-[240px] text-right">
            <ContactItem icon={Mail} text={profile.email} />
            <ContactItem icon={Phone} text={profile.phone} />
            <ContactItem icon={MapPin} text={profile.location} />
          </div>
        </div>
      </header>

      <section className="grid grid-cols-4 gap-20 cv-section">
        <h2 className="col-span-1 text-[11px] font-black uppercase tracking-[0.4em] text-slate-300 pt-2">About</h2>
        <div className="col-span-3">
           <p className="text-xl leading-relaxed text-slate-600 font-medium italic break-words">{profile.summary}</p>
        </div>
      </section>

      <section className="grid grid-cols-4 gap-20 cv-section">
        <h2 className="col-span-1 text-[11px] font-black uppercase tracking-[0.4em] text-slate-300 pt-2">History</h2>
        <div className="col-span-3 space-y-24">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-8 cv-section-item">
              <div className="flex justify-between items-baseline border-b border-slate-50 pb-6">
                <h3 className="font-black text-3xl text-slate-900 tracking-tighter uppercase break-words max-w-[70%]">
                  {exp.role} <span className="text-slate-200 font-light mx-2">/</span> {exp.company}
                </h3>
                <span className="text-[11px] text-slate-300 font-black tabular-nums uppercase tracking-[0.2em]">{exp.startDate} – {exp.endDate || 'Present'}</span>
              </div>
              <ul className="list-none space-y-6">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-lg text-slate-600 flex gap-6 leading-relaxed font-medium">
                    <span className="text-slate-200 mt-2 font-black shrink-0">•</span>
                    <span className="break-words">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-20 cv-section">
        <h2 className="col-span-1 text-[11px] font-black uppercase tracking-[0.4em] text-slate-300 pt-2">Academic</h2>
        <div className="col-span-3 space-y-12">
          {education.map((edu) => (
            <div key={edu.id} className="flex justify-between items-baseline group cv-section-item">
              <div className="text-lg font-black text-slate-800 tracking-tight uppercase break-words">
                {edu.degree} in {edu.field} 
                <span className="font-bold text-slate-300 ml-4 lowercase tracking-normal">@ {edu.institution}</span>
              </div>
              <span className="text-[11px] text-slate-200 font-black uppercase tracking-[0.2em]">{edu.endDate || 'Ongoing'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-4 gap-20 pb-12 cv-section">
        <h2 className="col-span-1 text-[11px] font-black uppercase tracking-[0.4em] text-slate-300 pt-2">Expertise</h2>
        <div className="col-span-3 flex flex-wrap gap-x-12 gap-y-8 text-lg font-black text-slate-700 uppercase tracking-tighter">
          {skills.map(s => (
            <span key={s.id} className="flex items-center gap-4 group cv-section-item">
              <div className="h-2 w-2 bg-slate-100 group-hover:bg-[#4F46E5] transition-all rounded-full" />
              {s.name}
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}

export function DeveloperTemplate({ profile, projects, experiences, education, skills }: TemplateProps) {
  const groupedSkills = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill.name)
    return acc
  }, {} as Record<string, string[]>)

  return (
    <div className="w-full bg-[#020617] text-[#E2E8F0] font-mono p-20 space-y-24 min-h-[1123px] overflow-visible">
      <header className="border-b border-[#0F172A] pb-20">
        <div className="flex justify-between items-start">
          <div className="space-y-10 flex-1 pr-16">
            <h1 className="text-8xl font-black tracking-tighter bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] bg-clip-text text-transparent leading-[0.85] uppercase break-words">
              {profile.name}
            </h1>
            <p className="text-2xl text-[#64748B] uppercase tracking-[0.5em] font-bold">{profile.title}</p>
          </div>
          <div className="flex flex-col gap-6 text-[11px] font-black tracking-[0.4em] text-[#64748B] uppercase max-w-[280px] items-end text-right">
            <ContactItem icon={Github} text={profile.github} label="GITHUB" />
            <ContactItem icon={Linkedin} text={profile.linkedin} label="LINKEDIN" />
            <ContactItem icon={Mail} text={profile.email} />
          </div>
        </div>
      </header>

      <section className="space-y-20 cv-section">
        <h2 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#22D3EE] flex items-center gap-12">
          ./STACK
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-16">
          {Object.entries(groupedSkills).map(([cat, items]) => (
            <div key={cat} className="space-y-6 cv-section-item">
              <h3 className="text-[10px] text-[#64748B] font-black uppercase tracking-[0.3em]">{cat}</h3>
              <p className="text-[15px] leading-relaxed text-[#E2E8F0] font-medium tracking-tight opacity-90 break-words">{items.join(', ')}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-28 cv-section">
        <h2 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#22D3EE] flex items-center gap-12">
          ./EXPERIENCE
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="space-y-32">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-12 cv-section-item">
              <div className="flex justify-between items-baseline border-b border-[#0F172A] pb-8">
                <h3 className="text-3xl font-bold text-[#E2E8F0] tracking-tighter uppercase break-words max-w-[70%]">
                  {exp.role} <span className="text-[#3B82F6] font-light mx-4 opacity-40">::</span> {exp.company}
                </h3>
                <span className="text-[11px] text-[#64748B] font-black tracking-[0.2em] tabular-nums">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
              </div>
              <ul className="space-y-8 list-none">
                {exp.achievements.map((a, i) => (
                  <li key={i} className="text-lg text-[#E2E8F0] flex gap-10 leading-relaxed opacity-85 group">
                    <span className="text-[#3B82F6] mt-1.5 opacity-40 group-hover:opacity-100 transition-opacity tracking-tighter shrink-0">❯</span>
                    <span className="flex-1 font-medium break-words">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-20 pb-16 cv-section">
        <h2 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#22D3EE] flex items-center gap-12">
          ./PROJECTS
          <span className="h-px flex-1 bg-[#0F172A]" />
        </h2>
        <div className="grid gap-16 md:grid-cols-2">
          {projects.map((p) => (
            <div key={p.id} className="p-14 bg-[#0F172A]/40 border border-[#0F172A] rounded-[2rem] space-y-10 hover:border-[#3B82F6]/30 hover:bg-[#0F172A]/60 transition-all group cv-section-item">
              <h3 className="text-2xl font-black text-[#3B82F6] group-hover:text-[#22D3EE] transition-colors uppercase tracking-[0.1em] break-words">{p.name}</h3>
              <p className="text-lg text-[#94A3B8] leading-relaxed font-medium italic opacity-85 line-clamp-4 break-words">{p.description}</p>
              <div className="flex flex-wrap gap-4 pt-4">
                {p.techStack.split(',').map(s => (
                  <span key={s} className="text-[10px] px-4 py-2 bg-[#020617] text-[#22D3EE] border border-[#0F172A] rounded-xl uppercase font-black tracking-[0.1em] shadow-sm">{s.trim()}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export function ExecutiveTemplate({ profile, projects, experiences, education, skills }: TemplateProps) {
  return (
    <div className="w-full bg-white text-slate-900 p-24 space-y-28 border-t-[20px] border-slate-950 min-h-[1123px] overflow-visible">
      <header className="border-b border-slate-100 pb-24">
        <div className="flex flex-col items-center text-center space-y-12">
          <h1 className="text-9xl font-black uppercase tracking-tighter text-slate-950 leading-[0.8] break-words">{profile.name}</h1>
          <p className="text-3xl font-black text-slate-400 uppercase tracking-[0.6em]">{profile.title}</p>
          <div className="flex flex-wrap justify-center gap-x-12 gap-y-6 text-[13px] font-black uppercase tracking-[0.5em] text-slate-300 max-w-[80%]">
            <ContactItem icon={Mail} text={profile.email} />
            <ContactItem icon={MapPin} text={profile.location} />
            <ContactItem icon={Phone} text={profile.phone} />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-32">
        <div className="col-span-4 space-y-24">
          <section className="space-y-12 cv-section">
            <h2 className="text-[12px] font-black uppercase tracking-[0.6em] border-b-[6px] border-slate-950 pb-6 text-slate-950">Expertise</h2>
            <div className="flex flex-col gap-8">
              {skills.slice(0, 10).map(s => (
                <span key={s.id} className="text-lg font-black text-slate-600 uppercase tracking-tighter flex items-center gap-6 cv-section-item">
                   <div className="h-3 w-3 bg-slate-200 rounded-sm shrink-0" /> <span className="break-words">{s.name}</span>
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-12 cv-section">
            <h2 className="text-[12px] font-black uppercase tracking-[0.6em] border-b-[6px] border-slate-950 pb-6 text-slate-950">Academic</h2>
            <div className="space-y-16">
              {education.map(edu => (
                <div key={edu.id} className="space-y-6 cv-section-item">
                  <p className="text-2xl font-black text-slate-950 leading-tight uppercase tracking-tighter break-words">{edu.degree}</p>
                  <p className="text-sm text-slate-400 font-bold uppercase tracking-[0.2em] leading-relaxed break-words">{edu.institution}</p>
                  <p className="text-[11px] text-slate-300 font-black uppercase tracking-[0.3em]">{edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-8 space-y-32">
          <section className="space-y-12 cv-section">
            <h2 className="text-[12px] font-black uppercase tracking-[0.6em] border-b-[6px] border-slate-950 pb-6 text-slate-950">Executive Profile</h2>
            <p className="text-3xl text-slate-700 leading-relaxed font-medium italic tracking-tight opacity-90 break-words">"{profile.summary}"</p>
          </section>

          <section className="space-y-28 cv-section">
            <h2 className="text-[12px] font-black uppercase tracking-[0.6em] border-b-[6px] border-slate-950 pb-6 text-slate-950">Career Trajectory</h2>
            {experiences.map(exp => (
              <div key={exp.id} className="space-y-12 cv-section-item">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-5xl font-black text-slate-950 tracking-tighter uppercase leading-none break-words max-w-[70%]">{exp.role}</h3>
                  <span className="text-[11px] font-black text-slate-200 uppercase tracking-[0.3em]">{exp.startDate} — {exp.endDate || 'PRESENT'}</span>
                </div>
                <p className="text-lg font-black text-[#4F46E5] uppercase tracking-[0.5em] break-words">{exp.company}</p>
                <ul className="list-none space-y-8">
                  {exp.achievements.map((a, i) => (
                    <li key={i} className="text-xl text-slate-600 flex gap-8 leading-relaxed font-medium">
                      <div className="h-3 w-3 bg-slate-950 mt-2.5 shrink-0 rounded-sm" />
                      <span className="break-words">{a}</span>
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

export function FreelancerTemplate({ profile, projects, experiences, skills, services, additional }: TemplateProps) {
  return (
    <div className="w-full bg-slate-50 text-slate-900 p-24 space-y-32 min-h-[1123px] overflow-visible">
      <header className="border-b border-slate-200/60 pb-24">
        <div className="flex justify-between items-start">
          <div className="space-y-10 flex-1 pr-16">
            <h1 className="text-9xl font-black text-slate-900 tracking-tighter leading-[0.7] break-words uppercase">{profile.name}</h1>
            <p className="text-5xl font-black bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent uppercase tracking-tighter">{profile.title}</p>
          </div>
          <div className="flex flex-col items-end gap-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] max-w-[280px] text-right">
            <ContactItem icon={Globe} text={profile.website} />
            <ContactItem icon={Mail} text={profile.email} />
            <ContactItem icon={MapPin} text={profile.location} />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-32">
        <aside className="md:col-span-4 space-y-24">
          {services && services.length > 0 && (
            <section className="space-y-12 cv-section">
              <h2 className="text-[11px] font-black uppercase tracking-[0.7em] text-indigo-500/50">Services</h2>
              <div className="flex flex-col gap-8">
                {services.map((service, i) => (
                  <p key={i} className="text-2xl font-black leading-none text-slate-800 tracking-tighter cv-section-item break-words">{service}</p>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-12 cv-section">
            <h2 className="text-[11px] font-black uppercase tracking-[0.7em] text-slate-300">Toolbox</h2>
            <div className="flex flex-wrap gap-5">
              {skills.map(s => (
                <Badge key={s.id} variant="secondary" className="bg-white border-slate-200 text-slate-600 text-[11px] uppercase font-black px-5 py-2.5 tracking-[0.2em] shadow-sm rounded-xl cv-section-item break-words">{s.name}</Badge>
              ))}
            </div>
          </section>

          <section className="space-y-12 cv-section">
            <h2 className="text-[11px] font-black uppercase tracking-[0.7em] text-slate-300">Linguistic</h2>
            <div className="space-y-8">
              {additional.langs.map(l => (
                <p key={l.id} className="text-xl font-black text-slate-700 tracking-tighter uppercase cv-section-item break-words">{l.name} <span className="font-bold text-slate-200 uppercase text-[10px] ml-4 tracking-[0.4em]">• {l.proficiency}</span></p>
              ))}
            </div>
          </section>
        </aside>

        <main className="md:col-span-8 space-y-32">
          <section className="space-y-12 cv-section">
            <h2 className="text-[11px] font-black uppercase tracking-[0.7em] text-slate-300">Narrative</h2>
            <p className="text-4xl leading-relaxed text-slate-700 font-black tracking-tighter break-words">"{profile.summary}"</p>
          </section>

          <section className="space-y-24 cv-section">
            <h2 className="text-[11px] font-black uppercase tracking-[0.7em] text-indigo-500/50">Case Studies</h2>
            <div className="grid gap-24">
              {projects.map(p => (
                <div key={p.id} className="group space-y-16 p-16 bg-white border border-slate-100 rounded-[4rem] hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-700 overflow-hidden cv-section-item">
                  <div className="flex justify-between items-start">
                    <h3 className="text-6xl font-black group-hover:text-[#4F46E5] transition-colors tracking-tighter leading-none uppercase break-words max-w-[80%]">{p.name}</h3>
                    {p.liveUrl && <Globe className="h-12 w-12 text-slate-100 group-hover:text-[#4F46E5] transition-all" />}
                  </div>
                  <p className="text-2xl text-slate-400 leading-relaxed font-medium italic opacity-90 line-clamp-4 break-words">{p.description}</p>
                  <div className="space-y-12">
                    <p className="text-[10px] font-black uppercase tracking-[0.6em] text-slate-300">Impact & Results</p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-10 list-none">
                      {p.achievements.slice(0, 4).map((a, i) => (
                        <li key={i} className="text-[15px] text-slate-600 flex gap-6 leading-relaxed font-bold">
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
        </main>
      </div>
    </div>
  )
}

export function AtsTemplate({ profile, projects, experiences, education, skills }: TemplateProps) {
  return (
    <div className="w-full bg-white text-black font-sans p-20 space-y-10 min-h-[1123px] overflow-visible">
      <div className="border-b-2 border-black pb-8">
        <div className="flex justify-between items-start">
          <div className="flex-1 pr-12">
            <h1 className="text-4xl font-bold uppercase tracking-tight break-words">{profile.name}</h1>
            <p className="text-lg font-semibold mt-1 text-slate-700">{profile.title}</p>
          </div>
          <div className="flex flex-col items-end text-sm space-y-1 max-w-[280px] text-right">
            <span className="break-words font-medium">{profile.location}</span>
            <span className="break-words font-medium">{profile.phone}</span>
            <span className="break-words font-medium underline">{profile.email}</span>
            <div className="flex flex-wrap justify-end gap-3 mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
               {profile.linkedin && <span>LinkedIn</span>}
               {profile.github && <span>GitHub</span>}
               {profile.website && <span>Portfolio</span>}
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-4 cv-section">
        <h2 className="text-lg font-bold border-b-2 border-black tracking-[0.2em] uppercase">Professional Summary</h2>
        <p className="text-sm leading-relaxed break-words">{profile.summary}</p>
      </section>

      <section className="space-y-8 cv-section">
        <h2 className="text-lg font-bold border-b-2 border-black tracking-[0.2em] uppercase">Experience</h2>
        {experiences.map((exp) => (
          <div key={exp.id} className="space-y-2 cv-section-item">
            <div className="flex justify-between font-bold text-sm">
              <span className="uppercase break-words max-w-[70%]">{exp.company}</span>
              <span className="tabular-nums">{exp.startDate} – {exp.endDate || 'Present'}</span>
            </div>
            <div className="italic text-sm font-semibold text-slate-700 break-words">{exp.role}</div>
            <ul className="list-disc ml-6 text-sm space-y-2">
              {exp.achievements.map((a, i) => (
                <li key={i} className="leading-relaxed break-words">{a}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-8 cv-section">
        <h2 className="text-lg font-bold border-b-2 border-black tracking-[0.2em] uppercase">Projects</h2>
        {projects.map((p) => (
          <div key={p.id} className="space-y-2 cv-section-item">
            <div className="flex justify-between font-bold text-sm">
              <span className="uppercase break-words max-w-[60%]">{p.name}</span>
              <span className="text-slate-500 break-words max-w-[30%]">{p.techStack}</span>
            </div>
            <p className="text-sm italic font-semibold break-words">{p.role}</p>
            <p className="text-sm leading-relaxed break-words">{p.description}</p>
            <ul className="list-disc ml-6 text-sm space-y-2">
              {p.achievements.map((a, i) => (
                <li key={i} className="leading-relaxed break-words">{a}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-4 cv-section">
        <h2 className="text-lg font-bold border-b-2 border-black tracking-[0.2em] uppercase">Education</h2>
        {education.map((edu) => (
          <div key={edu.id} className="flex justify-between text-sm cv-section-item">
            <div className="break-words max-w-[70%]">
              <span className="font-bold uppercase">{edu.institution}</span>, {edu.degree} in {edu.field}
            </div>
            <span className="font-bold tabular-nums">{edu.endDate}</span>
          </div>
        ))}
      </section>

      <section className="space-y-4 cv-section">
        <h2 className="text-lg font-bold border-b-2 border-black tracking-[0.2em] uppercase">Skills</h2>
        <p className="text-sm leading-relaxed cv-section-item break-words">
          <span className="font-bold">Technical Skills: </span>
          {skills.map(s => s.name).join(', ')}
        </p>
      </section>
    </div>
  )
}
