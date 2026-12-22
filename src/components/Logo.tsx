export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32" fill="none" className="text-amber-300">
        <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.25" opacity=".4" />
        <path
          d="M16 6.5l2.3 7.2 7.2 2.3-7.2 2.3L16 25.5l-2.3-7.2-7.2-2.3 7.2-2.3L16 6.5Z"
          fill="currentColor"
        />
      </svg>
      <span className="font-display text-sm font-bold tracking-[0.14em]">VALORES TAROT</span>
    </span>
  );
}
