"use client";

import { useId, useState } from "react";

export function MonthSection({
  defaultOpen = false,
  header,
  actions,
  children,
}: {
  defaultOpen?: boolean;
  header: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={open ? "Recolher mês" : "Expandir mês"}
          className="shrink-0 border-r border-line px-3 text-zinc-500 transition-colors hover:bg-white/[0.03] hover:text-white"
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4 px-4 py-4">{header}</div>
        {actions && <div className="flex shrink-0 items-center px-3">{actions}</div>}
      </div>
      <div id={bodyId} hidden={!open}>
        {children}
      </div>
    </section>
  );
}
