"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatBRL } from "@/lib/format";
import { useToast } from "@/components/Toast";

type Entry = { id: string; value: number; type: string; week: number };

export function EntryRow({ entry }: { entry: Entry }) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [value, setValue] = useState(String(entry.value));
  const [week, setWeek] = useState(String(entry.week));
  const [type, setType] = useState(entry.type);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const { push } = useToast();

  function reset() {
    setValue(String(entry.value));
    setWeek(String(entry.week));
    setType(entry.type);
    setEditing(false);
  }

  async function save() {
    const num = Number(value);
    if (!num || num <= 0) {
      push("Informe um valor maior que zero", "error");
      return;
    }
    setSaving(true);
    const res = await fetch(`/api/entries/${entry.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: num, week: Number(week), type }),
    });
    setSaving(false);
    if (res.ok) {
      setEditing(false);
      push("Lançamento atualizado", "success");
      router.refresh();
    } else {
      const j = await res.json().catch(() => ({}));
      push(j.error || "Erro ao salvar", "error");
    }
  }

  async function del() {
    setDeleting(true);
    const res = await fetch(`/api/entries/${entry.id}`, { method: "DELETE" });
    if (res.ok) {
      push("Lançamento excluído", "success");
      router.refresh();
    } else {
      setDeleting(false);
      setConfirming(false);
      push("Erro ao excluir", "error");
    }
  }

  if (!editing) {
    return (
      <div
        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
          entry.type === "feitico"
            ? "border-purple-400/20 bg-purple-500/[0.06] text-purple-200"
            : "border-line bg-background text-zinc-200"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2 tabular-nums">
          <span className="truncate font-medium">{formatBRL(entry.value)}</span>
          {entry.type === "feitico" && (
            <span className="shrink-0 rounded border border-purple-400/20 px-1.5 py-0.5 text-[10px] font-medium text-purple-300">
              Feitiço
            </span>
          )}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          {confirming ? (
            <>
              <span className="text-[11px] text-red-300">Excluir?</span>
              <button
                type="button"
                onClick={del}
                disabled={deleting}
                className="rounded-md bg-red-500 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-400 disabled:opacity-50"
              >
                {deleting ? "..." : "Sim"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-md px-2 py-1 text-[11px] text-zinc-400 hover:bg-white/5"
              >
                Não
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label={`Editar lançamento de ${formatBRL(entry.value)}`}
                className="rounded-md px-2 py-1 text-[11px] font-medium text-zinc-400 hover:bg-white/5 hover:text-white"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                aria-label="Excluir lançamento"
                className="grid h-7 w-7 place-items-center rounded-md text-zinc-500 hover:bg-white/5 hover:text-red-400"
              >
                <svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M3.5 3.5l9 9m0-9l-9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-amber-400/25 bg-background p-3">
      <div className="flex gap-2">
        <div className="flex-1">
          <label htmlFor={`valor-${entry.id}`} className="text-[11px] font-medium text-zinc-400">
            Valor
          </label>
          <input
            id={`valor-${entry.id}`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            type="number"
            step="0.01"
            autoFocus
            className="mt-1 w-full rounded-lg border border-line bg-card px-2.5 py-2 text-sm font-semibold tabular-nums outline-none focus:border-amber-400/50"
          />
        </div>
        <div className="w-[84px]">
          <label htmlFor={`semana-${entry.id}`} className="text-[11px] font-medium text-zinc-400">
            Semana
          </label>
          <select
            id={`semana-${entry.id}`}
            value={week}
            onChange={(e) => setWeek(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-card px-2 py-2 text-xs font-semibold"
          >
            {[1, 2, 3, 4, 5, 6].map((s) => (
              <option key={s} value={s}>
                S{s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor={`tipo-${entry.id}`} className="text-[11px] font-medium text-zinc-400">
          Tipo
        </label>
        <select
          id={`tipo-${entry.id}`}
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="mt-1 w-full rounded-lg border border-line bg-card px-2.5 py-2 text-xs font-semibold"
        >
          <option value="normal">Normal</option>
          <option value="feitico">Feitiço</option>
        </select>
      </div>
      <div className="flex gap-2 pt-0.5">
        <button
          type="button"
          onClick={reset}
          className="flex-1 rounded-lg border border-line py-2 text-xs font-medium text-zinc-300 hover:bg-white/5"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex-1 rounded-lg bg-amber-400 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
        >
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </div>
  );
}
