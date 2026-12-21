// S2J favicon/logo — S lettermark with amber accent dot
// No gradients on the letterform (craft-floor: logo gradients look AI-generated)
interface AppLogoProps {
  size?: number;
  className?: string;
}

export default function AppLogo({ size = 32, className = "" }: AppLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Student2Job"
    >
      {/* Background */}
      <rect width="48" height="48" rx="11" fill="#141416" />
      <rect width="48" height="48" rx="11" fill="#1c1c22" opacity="0.6" />

      {/* S letterform — clean white stroke */}
      <path
        d="M15 17.5c0-3.6 2.9-6.5 6.5-6.5H28c3 0 5.5 2.5 5.5 5.5 0 2.2-1.3 4.1-3.2 5l-9.1 4.2C19.3 26.8 18 28.7 18 30.8c0 3 2.4 5.2 5.4 5.2H33"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Amber accent dot — top-right */}
      <circle cx="35" cy="13" r="4.5" fill="#f59e0b" />

      {/* Subtle border */}
      <rect
        x="0.75" y="0.75" width="46.5" height="46.5" rx="10.5"
        stroke="rgba(255,255,255,0.09)" strokeWidth="1.5" fill="none"
      />
    </svg>
  );
}
