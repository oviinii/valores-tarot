"use client";

import { useState } from "react";
import { updateMonthLabel } from "@/app/dashboard/actions";
import { useToast } from "@/components/Toast";

export function MonthLabelForm({ monthId, label, meta }: { monthId: string; label: string; meta: string }) {
  const [value, setValue] = useState(label);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();
  const dirty = value.trim() !== label && value.trim().length > 0;

  async function submit(formData: FormData) {
    setSaving(true);
    try {
      await updateMonthLabel(formData);
      push("Nome do mês atualizado", "success");
    } catch {
      push("Não foi possível salvar o nome do mês", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form action={submit} className="flex min-w-0 items-center gap-2">
      <input type="hidden" name="monthId" value={monthId} />
      <label htmlFor={`label-${monthId}`} className="sr-only">
        Nome do mês
      </label>
      <input
        id={`label-${monthId}`}
        name="label"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="min-w-0 max-w-[260px] flex-1 rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-[15px] font-semibold leading-tight tracking-tight outline-none hover:border-white/10 focus:border-amber-400/40"
      />
      <span className="whitespace-nowrap text-xs text-zinc-500">{meta}</span>
      {dirty && (
        <button
          disabled={saving}
          className="rounded-md border border-line bg-white/5 px-2 py-1 text-[11px] font-medium text-zinc-300 hover:bg-white/10 disabled:opacity-50"
        >
          {saving ? "..." : "Salvar"}
        </button>
      )}
    </form>
  );
}
