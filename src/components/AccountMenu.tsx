"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { logoutAction } from "@/app/actions";

export function AccountMenu({ name, email }: { name?: string | null; email?: string | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const initials = (name || email || "V").trim().slice(0, 2).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-full border border-line bg-white/[0.03] py-1 pl-1 pr-2.5 hover:bg-white/[0.06] transition-colors"
      >
        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 border border-white/10 grid place-items-center font-bold text-[11px]">
          {initials}
        </span>
        <span className="hidden sm:block max-w-[160px] truncate text-sm font-semibold">
          {name || email}
        </span>
        <svg
          aria-hidden="true"
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          className={`text-zinc-500 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-40 w-60 rounded-2xl border border-line bg-card p-1.5 shadow-2xl shadow-black/60"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold">{name || "Conta"}</p>
            <p className="truncate text-xs text-zinc-500">{email}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link
            role="menuitem"
            href="/dashboard/settings"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
          >
            Alterar senha
          </Link>
          <form action={logoutAction}>
            <button
              role="menuitem"
              className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-300 hover:bg-red-500/10"
            >
              Sair
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
