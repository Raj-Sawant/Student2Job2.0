"use client";
import { useState } from "react";
import { Mail, Calendar, GraduationCap, ExternalLink, Search, Briefcase, BarChart3, BrainCircuit } from "lucide-react";
import Navbar from "@/components/Navbar";
import PageShell from "@/components/PageShell";

const ALUMNI = [
  { name:"Prathmesh Patil",  photo:"/1.png", role:"Software Engineer", company:"TCS",       batch:"2022", dept:"Computer Science",       color:"rgba(255,255,255,0.6)", icon:Briefcase,   email:"mailto:prathmesh@example.com", linkedin:"https://linkedin.com", bio:"Passionate about distributed systems and cloud-native development." },
  { name:"Rutuja Lokhande",  photo:"/2.png", role:"Data Analyst",      company:"Capgemini", batch:"2021", dept:"Information Technology", color:"rgba(255,255,255,0.6)", icon:BarChart3,   email:"mailto:rutuja@example.com",    linkedin:"https://linkedin.com", bio:"Turns raw data into actionable business insights with Power BI." },
  { name:"Akshay Shinde",    photo:"/3.png", role:"AI Engineer",       company:"Infosys",   batch:"2020", dept:"ENTC",                   color:"rgba(255,255,255,0.6)", icon:BrainCircuit,email:"mailto:akshay@example.com",    linkedin:"https://linkedin.com", bio:"Building NLP and computer vision systems for enterprise AI." },
  { name:"Sneha Kulkarni",   photo:"/1.png", role:"Frontend Developer",company:"Wipro",     batch:"2022", dept:"Computer Science",       color:"rgba(255,255,255,0.6)", icon:Briefcase,   email:"mailto:sneha@example.com",     linkedin:"https://linkedin.com", bio:"React specialist focused on performance and accessibility." },
  { name:"Rahul Deshmukh",   photo:"/2.png", role:"DevOps Engineer",   company:"HCL",       batch:"2021", dept:"Information Technology", color:"rgba(255,255,255,0.6)", icon:BarChart3,   email:"mailto:rahul@example.com",     linkedin:"https://linkedin.com", bio:"Automates everything — Kubernetes, Terraform, CI/CD pipelines." },
  { name:"Priya Sharma",     photo:"/3.png", role:"Product Manager",   company:"Razorpay",  batch:"2020", dept:"Computer Science",       color:"rgba(255,255,255,0.6)", icon:BrainCircuit,email:"mailto:priya@example.com",     linkedin:"https://linkedin.com", bio:"Bridges the gap between engineering and business strategy." },
];

export default function AlumniPage() {
  const [q, setQ] = useState("");
  const list = ALUMNI.filter(a =>
    a.name.toLowerCase().includes(q.toLowerCase())   ||
    a.company.toLowerCase().includes(q.toLowerCase()) ||
    a.role.toLowerCase().includes(q.toLowerCase())    ||
    a.dept.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <PageShell>
    <div className="page-root">
      <div className="page-grid" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-indigo-900/[0.06] rounded-full blur-[110px] pointer-events-none z-0" />
      <Navbar />
      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-400 mb-2">Mentorship Network</p>
            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}>Alumni Grid</h1>
            <p className="text-zinc-500 text-[14px]">Reach out to placed seniors for guidance, referrals, and mentorship.</p>
          </div>
          <div className="relative shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input type="text" value={q} onChange={e => setQ(e.target.value)}
              placeholder="Search alumni…"
              className="s2j-input pl-10 w-full sm:w-56" />
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 mb-8 flex-wrap">
          {[
            { v: ALUMNI.length,                                    l: "Alumni" },
            { v: new Set(ALUMNI.map(a => a.company)).size,         l: "Companies" },
            { v: new Set(ALUMNI.map(a => a.dept)).size,            l: "Departments" },
          ].map(({ v, l }) => (
            <div key={l} className="flex items-center gap-2">
              <span className="text-[20px] font-bold text-white">{v}</span>
              <span className="text-[13px] text-zinc-500">{l}</span>
            </div>
          ))}
        </div>

        {/* Grid */}
        {list.length === 0 ? (
          <p className="text-center py-20 text-zinc-600">No alumni found for &quot;{q}&quot;</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 s2j-stagger">
            {list.map(({ name, photo, role, company, batch, dept, icon: Icon, email, linkedin, bio }) => (
              <div key={name} className="s2j-card s2j-card-enter group p-6 flex flex-col items-center text-center gap-4">
                {/* Avatar */}
                <div className="relative">
                  <div className="absolute inset-0 rounded-full blur-xl opacity-30 group-hover:opacity-50"
                    style={{ background: "rgba(255,255,255,0.12)", transition: "opacity 220ms var(--ease-out)" }} />
                  <img src={photo} alt={name}
                    className="relative rounded-full object-cover group-hover:scale-105"
                    style={{ width:72, height:72, outline:"2px solid rgba(255,255,255,0.12)",
                             transition: "transform 200ms var(--ease-out)" }}
                    onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1e1b4b&color=a78bfa&size=72`; }}
                  />
                  <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full border-2 border-[#08061a] bg-emerald-400" />
                </div>

                {/* Name + role badge */}
                <div>
                  <h3 className="text-[15px] font-semibold text-white mb-2">{name}</h3>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium border"
                    style={{ color:"rgba(255,255,255,0.6)", background:"rgba(255,255,255,0.055)", borderColor:"rgba(255,255,255,0.055)" }}>
                    <Icon className="w-3 h-3" />
                    {role} @ {company}
                  </div>
                </div>

                <p className="text-[12.5px] text-zinc-500 leading-relaxed line-clamp-2">{bio}</p>

                {/* Meta */}
                <div className="flex items-center justify-center gap-4 text-[12px] text-zinc-600 border-t border-white/[0.06] pt-3 w-full">
                  <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {batch}</span>
                  <span className="flex items-center gap-1.5"><GraduationCap className="w-3 h-3" /> {dept}</span>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 w-full">
                  <a href={email}
                    className="flex items-center justify-center gap-1.5 px-3 py-3 min-h-[44px] rounded-xl text-[12.5px] font-medium
                               bg-white/[0.03] border border-white/[0.07] text-zinc-300 hover:bg-white/[0.07] hover:text-white"
                    style={{ transition: "background 160ms var(--ease-out), color 160ms var(--ease-out)" }}>
                    <Mail className="w-3.5 h-3.5" /> Email
                  </a>
                  <a href={linkedin} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 px-3 py-3 min-h-[44px] rounded-xl text-[12.5px] font-medium border"
                    style={{ color:"rgba(255,255,255,0.6)", background:"rgba(255,255,255,0.055)", borderColor:"rgba(255,255,255,0.055)",
                             transition: "background 160ms var(--ease-out)" }}>
                    <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                </div>

                <div className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100"
                  style={{ background:"linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)",
                           transition: "opacity 220ms var(--ease-out)" }} />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
    </PageShell>
  );
}
