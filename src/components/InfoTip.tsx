export function InfoTip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="relative inline-flex group">
      <button
        type="button"
        aria-label={label}
        className="w-4.5 h-4.5 min-w-4.5 grid place-items-center rounded-full border border-white/15 text-[10px] font-black leading-none text-zinc-400 hover:text-white hover:border-white/30"
      >
        i
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute right-0 top-6 z-30 w-64 rounded-xl border border-line bg-zinc-950/95 p-3 text-[11px] font-medium leading-relaxed text-zinc-300 opacity-0 shadow-xl backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {children}
      </span>
    </span>
  );
}
