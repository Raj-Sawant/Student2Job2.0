"use client";
import { useRouter } from "next/navigation";
import { Terminal, Cloud, Cpu, Radio, Settings2, DraftingCompass, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";

const DEPTS = [
  { name:"Computer Science",           icon:Terminal,       color:"rgba(255,255,255,0.55)", desc:"AI, ML, DSA, Full Stack, Development, Competitive Programming",    tags:["AI/ML","Web Dev","DSA"] },
  { name:"Information Technology",     icon:Cloud,          color:"rgba(255,255,255,0.55)", desc:"Software Dev, Cloud Computing, Security, Machine Learning",         tags:["Cloud","Security","Software"] },
  { name:"Electronics & CS (ECS)",     icon:Cpu,            color:"rgba(255,255,255,0.55)", desc:"Embedded Systems, IoT, AI, Networking",                            tags:["Embedded","IoT","AI"] },
  { name:"ENTC",                        icon:Radio,          color:"rgba(255,255,255,0.55)", desc:"VLSI Design, IoT, Telecom Systems, Signal Processing",             tags:["VLSI","Telecom","IoT"] },
  { name:"Mechanical Engineering",     icon:Settings2,      color:"rgba(255,255,255,0.55)", desc:"Design, CAD/CAM, Robotics, Manufacturing",                         tags:["CAD/CAM","Robotics","Design"] },
  { name:"Civil Engineering",          icon:DraftingCompass,color:"rgba(255,255,255,0.55)", desc:"Construction, Urban Planning, Architecture, Structural Analysis",  tags:["Planning","Architecture","Structures"] },
];

export default function DepartmentPage() {
  const router = useRouter();
  const select = (name: string) => {
    localStorage.setItem("selectedDepartment", name);
    router.push("/dashboard");
  };

  return (
    <div className="page-root">
      <div className="page-grid" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-violet-900/[0.06] rounded-full blur-[120px] pointer-events-none z-0" />
      <Navbar />

      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/25 bg-violet-500/[0.07] text-violet-300 text-[11px] font-semibold tracking-[0.16em] uppercase mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" /> Step 1 of 2
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-4">
            Select Your <span className="grad">Department</span>
          </h1>
          <p className="text-zinc-400 text-[15px] max-w-xl mx-auto leading-relaxed">
            Tailor your AI placement experience to your engineering discipline. Your choice personalises every tool.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEPTS.map(({ name, icon: Icon, desc, tags }) => (
            <button key={name} onClick={() => select(name)}
              className="s2j-card group text-left p-6 flex flex-col gap-4 cursor-pointer">
              {/* Icon + arrow */}
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0
                                group-hover:scale-105 group-hover:rotate-1"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
                           transition: "transform 200ms var(--ease-out)" }}>
                  <Icon className="w-5 h-5" style={{ color: "var(--text-secondary)" }} />
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-700 group-hover:text-zinc-400
                                         opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0"
                  style={{ transition: "opacity 160ms var(--ease-out), color 160ms var(--ease-out), transform 160ms var(--ease-out)" }} />
              </div>

              {/* Text */}
              <div className="flex-1">
                <h3 className="text-[15px] font-semibold text-white mb-1.5 leading-snug">{name}</h3>
                <p className="text-[12.5px] text-zinc-500 leading-relaxed">{desc}</p>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5">
                {tags.map(t => (
                  <span key={t} className="px-2 py-0.5 rounded-full text-[10.5px] font-medium border"
                    style={{ color: "rgba(255,255,255,0.6)", background: "rgba(255,255,255,0.045)", borderColor: "rgba(255,255,255,0.08)" }}>
                    {t}
                  </span>
                ))}
              </div>

              {/* Top glow on hover */}
              <div className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100"
                style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)",
                         transition: "opacity 220ms var(--ease-out)" }} />
            </button>
          ))}
        </div>

        <p className="text-center text-[12px] text-zinc-600 mt-10">
          You can change your department at any time from the dashboard.
        </p>
      </main>
    </div>
  );
}
