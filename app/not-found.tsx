import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#03030c] flex flex-col items-center justify-center text-center px-4">
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_60%_40%_at_50%_40%,rgba(99,102,241,0.08),transparent)]" />
      <div className="relative z-10">
        <p className="text-[120px] font-extrabold leading-none text-indigo-900/60 mb-4 select-none tracking-tight">
          404
        </p>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-indigo-400 mb-3">
          Page Not Found
        </p>
        <h1 className="text-2xl font-bold text-white mb-4">
          This path doesn&apos;t exist
        </h1>
        <p className="text-zinc-500 text-sm mb-10 max-w-sm mx-auto leading-relaxed">
          The page you&apos;re looking for was moved, deleted, or never existed.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-indigo-700 hover:bg-indigo-600 text-white text-sm font-semibold"
          style={{ transition: "background 160ms var(--ease-out), transform 120ms var(--ease-out)" }}
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
