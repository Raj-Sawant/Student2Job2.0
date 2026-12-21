"use client";

// Pure SVG animated wave background — matching the screenshot's purple wave lines
// No WebGL required — performant, accessible, no canvas flickering
export default function WaveBackground() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Deep dark background with purple tint */}
      <div className="absolute inset-0 bg-[#06060f]" />

      {/* Radial purple glow center */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,rgba(88,28,135,0.35)_0%,rgba(6,6,15,0)_70%)]" />

      {/* Top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(139,92,246,0.25),transparent_70%)]" />

      {/* SVG wave lines — matching screenshot purple flowing waves */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="wg1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(139,92,246,0)" />
            <stop offset="20%" stopColor="rgba(168,85,247,0.7)" />
            <stop offset="50%" stopColor="rgba(192,132,252,0.9)" />
            <stop offset="80%" stopColor="rgba(168,85,247,0.7)" />
            <stop offset="100%" stopColor="rgba(139,92,246,0)" />
          </linearGradient>
          <linearGradient id="wg2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(99,102,241,0)" />
            <stop offset="20%" stopColor="rgba(139,92,246,0.5)" />
            <stop offset="50%" stopColor="rgba(167,139,250,0.8)" />
            <stop offset="80%" stopColor="rgba(139,92,246,0.5)" />
            <stop offset="100%" stopColor="rgba(99,102,241,0)" />
          </linearGradient>
          <linearGradient id="wg3" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(139,92,246,0)" />
            <stop offset="30%" stopColor="rgba(196,181,253,0.4)" />
            <stop offset="60%" stopColor="rgba(167,139,250,0.6)" />
            <stop offset="100%" stopColor="rgba(139,92,246,0)" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <filter id="softglow">
            <feGaussianBlur stdDeviation="1.2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Primary bright wave — center hero */}
        <path className="wave-line" filter="url(#glow)"
          d="M -200 450 C 100 200, 300 700, 600 400 S 900 150, 1200 420 S 1500 650, 1700 380"
          stroke="url(#wg1)" strokeWidth="1.5" fill="none"
        />

        {/* Second bright wave */}
        <path className="wave-line" filter="url(#glow)"
          d="M -200 500 C 50 280, 250 680, 550 440 S 850 220, 1150 470 S 1450 700, 1700 430"
          stroke="url(#wg1)" strokeWidth="1.2" fill="none"
          style={{animationDelay: "-1.5s, -0.8s"}}
        />

        {/* Upper waves */}
        <path className="wave-line" filter="url(#softglow)"
          d="M -100 300 C 150 100, 350 550, 650 280 S 950 80, 1250 320 S 1520 560, 1700 300"
          stroke="url(#wg2)" strokeWidth="1" fill="none"
          style={{animationDelay: "-2s, -1.2s"}}
        />
        <path className="wave-line" filter="url(#softglow)"
          d="M -150 250 C 100 80, 300 480, 600 230 S 900 50, 1200 260 S 1500 490, 1750 250"
          stroke="url(#wg2)" strokeWidth="0.8" fill="none"
          style={{animationDelay: "-3s, -1.8s"}}
        />
        <path className="wave-line"
          d="M -100 180 C 200 20, 400 400, 700 180 S 1000 0, 1300 200 S 1600 420, 1800 200"
          stroke="url(#wg3)" strokeWidth="0.6" fill="none"
          style={{animationDelay: "-4s, -2.2s"}}
        />

        {/* Lower waves */}
        <path className="wave-line" filter="url(#softglow)"
          d="M -200 620 C 50 420, 280 800, 580 560 S 880 340, 1180 590 S 1480 800, 1700 570"
          stroke="url(#wg2)" strokeWidth="1" fill="none"
          style={{animationDelay: "-0.8s, -2.8s"}}
        />
        <path className="wave-line"
          d="M -100 700 C 200 520, 420 860, 700 640 S 1000 440, 1280 660 S 1560 860, 1800 680"
          stroke="url(#wg3)" strokeWidth="0.7" fill="none"
          style={{animationDelay: "-1.8s, -3.5s"}}
        />
        <path className="wave-line"
          d="M -200 780 C 100 620, 350 900, 620 720 S 900 560, 1200 740 S 1500 900, 1800 760"
          stroke="url(#wg3)" strokeWidth="0.5" fill="none"
          style={{animationDelay: "-5s, -4s"}}
        />

        {/* Extra subtle waves for depth */}
        <path className="wave-line"
          d="M -100 380 C 200 180, 440 620, 720 360 S 1020 140, 1320 380 S 1600 600, 1800 360"
          stroke="rgba(167,139,250,0.25)" strokeWidth="0.5" fill="none"
          style={{animationDelay: "-6s, -0.5s"}}
        />
        <path className="wave-line"
          d="M 0 560 C 280 380, 500 740, 760 520 S 1060 330, 1360 540 S 1640 740, 1800 540"
          stroke="rgba(139,92,246,0.2)" strokeWidth="0.4" fill="none"
          style={{animationDelay: "-2.5s, -1.5s"}}
        />
      </svg>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#06060f] to-transparent" />

      {/* Subtle star dots */}
      <svg className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        {[
          [120,80],[380,140],[650,60],[900,110],[1150,75],[1350,140],
          [200,820],[480,760],[750,830],[1000,780],[1280,820],
          [50,450],[1400,400],[680,300],[960,650],
        ].map(([cx,cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="1" fill="rgba(196,181,253,0.6)">
            <animate attributeName="opacity" values="0.3;1;0.3" dur={`${2.5+i*0.3}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>
    </div>
  );
}
