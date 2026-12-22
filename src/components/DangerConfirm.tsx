"use client";

import { useState, useTransition } from "react";

export function DangerConfirm({
  action,
  label = "Excluir",
  confirmLabel = "Confirmar",
  className,
}: {
  action: () => Promise<void>;
  label?: string;
  confirmLabel?: string;
  className?: string;
}) {
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className={className}>
        {label}
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 p-1.5">
      <span className="px-1 text-[11px] font-bold text-red-200">Excluir?</span>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await action();
          })
        }
        className="rounded-lg bg-red-500 px-2.5 py-1 text-[11px] font-black text-white hover:bg-red-400 disabled:opacity-50"
      >
        {pending ? "..." : confirmLabel}
      </button>
      <button
        type="button"
        onClick={() => setAsking(false)}
        className="rounded-lg px-2 py-1 text-[11px] font-bold text-zinc-300 hover:bg-white/10"
      >
        Cancelar
      </button>
    </span>
  );
}
