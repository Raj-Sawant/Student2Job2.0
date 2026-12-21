"use client";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  ScanLine, Mic2, Sparkles, CheckCircle2, Network, BrainCircuit, ArrowRight,
} from "lucide-react";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import NeuralPathWidget from "@/components/NeuralPathWidget";
import MagneticButton from "@/components/MagneticButton";
import SpotlightGrid from "@/components/SpotlightGrid";

const HairlineHero = dynamic(() => import("@/components/HairlineHero"), { ssr: false });
const SwarmCanvas  = dynamic(() => import("@/components/SwarmCanvas"),  { ssr: false });

// Motion variants
const fadeUp = {
  hidden: { opacity: 0, y: 12, filter: "blur(5px)" },
  show:   { opacity: 1, y: 0,  filter: "blur(0px)",
            transition: { duration: 0.38, ease: [0.23, 1, 0.32, 1] } },
};
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.06 } },
};
const cardItem = {
  hidden: { opacity: 0, y: 14 },
  show:   { opacity: 1, y: 0,
            transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] } },
};

// Number odometer
function StatNumber({ value, label, delay = 0 }: { value: string; label: string; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  return (
    <div ref={ref} className="flex flex-col items-center gap-1.5">
      <div className="overflow-hidden h-10" aria-label={value}>
        <motion.p
          className="font-bold text-white leading-none"
          style={{ fontFamily: "var(--font-display)", fontSize: "2rem", letterSpacing: "-0.04em" }}
          initial={{ y: "110%" }}
          animate={inView ? { y: "0%" } : { y: "110%" }}
          transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1], delay }}
        >
          {value}
        </motion.p>
      </div>
      <p className="text-[11px] tracking-wide uppercase font-medium" style={{ color: "var(--text-muted)", letterSpacing: "0.08em" }}>{label}</p>
    </div>
  );
}

// Each feature has its own Hairline figure — a small animated diagram
// that previews what the tool does
const features: {
  icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>;
  href: string; title: string; desc: string;
  figure: "terrain"|"keyboard"|"branches"|"terminal"|"laptop"|"phone"|"turntable";
  c: string;
}[] = [
  { icon: ScanLine,     href: "/resume",     title: "Resume Scan",      figure: "cabinet",   c: "#a8a29e",
    desc: "AI extracts skills and classifies roles via zero-shot classification. 0–100 score against real placement profiles." },
  { icon: Mic2,         href: "/mock",        title: "Mock Interview",   figure: "terminal",  c: "#a8a29e",
    desc: "RoBERTa sentiment scores your clarity and confidence on real interview questions." },
  { icon: Sparkles,     href: "/suggestion",  title: "Career Oracle",    figure: "branches",  c: "#a8a29e",
    desc: "Semantic matching maps your profile to its strongest career path." },
  { icon: CheckCircle2, href: "/eligibility", title: "Eligibility",      figure: "turntable", c: "#a8a29e",
    desc: "Instant CGPA + skills analysis against top-tier company criteria." },
  { icon: Network,      href: "/alumni",      title: "Alumni Network",   figure: "terrain",   c: "#a8a29e",
    desc: "Find placed seniors at target companies and reach out directly for mentorship." },
  { icon: BrainCircuit, href: "/career-fit",  title: "Psychometric Fit", figure: "laptop",    c: "#a8a29e",
    desc: "DeBERTa NLI maps your personality traits to the right corporate culture." },
];

export default function HomePage() {
  return (
    <div className="page-root overflow-x-hidden">
      <Navbar />

      {/* ── HERO — fully centered, symmetric ───────────────── */}
      <section
        className="relative flex flex-col items-center text-center overflow-hidden"
        style={{ minHeight: "100svh", paddingTop: "clamp(72px, 10vw, 88px)", paddingBottom: "80px" }}
      >
        {/* Swarm particles */}
        <SwarmCanvas />

        {/* Content column — strictly centered, max-width constrained */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={container}
          className="relative z-10 flex flex-col items-center w-full max-w-[720px] mx-auto px-6"
        >
          {/* Badge */}
          <motion.div variants={fadeUp}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-8 self-center"
            style={{
              border: "1px solid rgba(217,119,6,0.2)",
              background: "rgba(217,119,6,0.06)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent-hi)" }} />
            <span className="text-[11px] font-medium tracking-[0.1em] uppercase" style={{ color: "var(--text-secondary)" }}>
              AI Placement Portal
            </span>
          </motion.div>

          {/* Headline — Outfit, tight, centered */}
          <motion.h1
            variants={fadeUp}
            className="font-bold text-white mb-5"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(3rem,9vw,6rem)",
              lineHeight: 0.9,
              letterSpacing: "-0.045em",
              textAlign: "center",
            }}
          >
            Get placed.<br />
            <span style={{ color: "var(--accent-hi)" }}>Know</span> exactly how.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="max-w-[380px] leading-relaxed mb-8"
            style={{ color: "var(--text-secondary)", fontSize: "clamp(14px,2vw,15px)" }}
          >
            Real ML models analyze your resume, simulate your interview,
            and map your best career fit.
          </motion.p>

          {/* CTAs — symmetric, same width */}
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-10 w-full">
            <MagneticButton>
              <Link href="/dashboard" className="btn-primary flex items-center gap-2 text-[14.5px] px-6 py-3 rounded-xl w-full sm:w-auto">
                Launch Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link href="/resume" className="btn-ghost flex items-center gap-2 text-[14.5px] px-6 py-3 rounded-xl w-full sm:w-auto">
                Upload Resume
              </Link>
            </MagneticButton>
          </motion.div>

          {/* ── Keyboard figure — CENTERED, above path generator ── */}
          <motion.div
            variants={fadeUp}
            className="w-full mb-6"
            style={{ maxWidth: 580, width: "100%" }}
          >
            <HairlineHero figure="keyboard" intensity={0.7} />
          </motion.div>

          {/* ── Neural Path Generator — same width as keyboard, below it ── */}
          <motion.div variants={fadeUp} className="w-full" style={{ maxWidth: 580, width: "100%" }}>
            <NeuralPathWidget />
          </motion.div>
        </motion.div>
      </section>

      {/* ── FEATURES — uniform 3-col grid, Hairline per card ─── */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="mb-10 text-center"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] mb-3" style={{ color: "var(--text-muted)" }}>
            Six AI Tools
          </p>
          <h2
            className="font-bold text-white"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.7rem,3vw,2.4rem)", letterSpacing: "-0.035em" }}
          >
            Everything to get placed
          </h2>
        </motion.div>

        {/* Uniform 3-col grid — equal height rows, no bento spans */}
        <SpotlightGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, href, title, desc, figure, c }, i) => (
            <motion.div
              key={href}
              variants={cardItem}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-30px" }}
              custom={i}
              transition={{ delay: i * 0.055 }}
            >
              <Link
                href={href}
                className="card-spotlight s2j-card group flex flex-col h-full no-underline"
                style={{ minHeight: 260 }}
              >
                {/* Accent line on hover */}
                <div
                  className="h-px opacity-0 group-hover:opacity-100 shrink-0"
                  style={{
                    background: `linear-gradient(90deg, transparent, rgba(245,158,11,0.5), transparent)`,
                    transition: "opacity 220ms var(--ease-out)",
                  }}
                />

                <div className="card-surface flex flex-col flex-1 overflow-hidden">
                  {/* Hairline figure — fills top of card, responds to pointer */}
                  <div
                    className="shrink-0 w-full"
                    style={{
                      height: 110,
                      overflow: "hidden",
                      opacity: 0.65,
                      transition: "opacity 200ms var(--ease-out)",
                    }}
                  >
                    {/* Rendered only when card is in view — dynamic import per card */}
                    <HairlineHero
                      figure={figure as "terrain"|"keyboard"|"branches"|"terminal"|"laptop"|"phone"|"turntable"}
                      intensity={0.45}
                      className="w-full h-full"
                    />
                  </div>

                  {/* Card body */}
                  <div className="flex flex-col gap-3 px-5 pb-5 pt-4 flex-1">
                    {/* Icon + title */}
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: "rgba(255,255,255,0.055)", border: "1px solid rgba(255,255,255,0.08)" }}
                      >
                        <Icon style={{ color: "rgba(255,255,255,0.7)", width: 15, height: 15 }} />
                      </div>
                      <h3
                        className="font-semibold text-white leading-tight"
                        style={{ fontFamily: "var(--font-display)", fontSize: "14.5px", letterSpacing: "-0.02em" }}
                      >
                        {title}
                      </h3>
                    </div>

                    {/* Description */}
                    <p
                      className="text-[12.5px] leading-relaxed flex-1"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {desc}
                    </p>

                    {/* CTA */}
                    <div
                      className="flex items-center gap-1.5 pt-3 border-t"
                      style={{ borderColor: "rgba(255,255,255,0.055)" }}
                    >
                      <span
                        className="text-[12px] font-medium"
                        style={{ color: "var(--text-muted)", transition: "color 130ms ease" }}
                      >
                        Open
                      </span>
                      <ArrowRight
                        className="w-3 h-3 group-hover:translate-x-0.5"
                        style={{ color: "var(--accent-hi)", transition: "transform 140ms var(--ease-out)" }}
                      />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </SpotlightGrid>
      </section>

      {/* ── STATS — odometer ─────────────────────────────── */}
      <section
        className="relative z-10 py-16 px-6"
        style={{ borderTop: "1px solid rgba(255,255,255,0.055)" }}
      >
        <div className="max-w-2xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
          <StatNumber value="10K+" label="Resumes"         delay={0}     />
          <StatNumber value="95%"  label="Success Rate"    delay={0.08}  />
          <StatNumber value="500+" label="Alumni"          delay={0.16}  />
          <StatNumber value="50+"  label="Companies"       delay={0.24}  />
        </div>
      </section>

      <footer className="relative z-10 text-center py-8 px-6">
        <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
          © 2025 Student2Job · AI Placement Portal
        </p>
      </footer>
    </div>
  );
}
