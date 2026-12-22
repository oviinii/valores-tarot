import { formatBRL } from "@/lib/format";
import { MESES_PT } from "@/lib/meses";

type MonthLike = { id: string; year: number; month: number; entries: { value: number }[] };

export function YearOverview({ months }: { months: MonthLike[] }) {
  if (months.length === 0) return null;

  const byYear = new Map<number, MonthLike[]>();
  for (const m of months) {
    const arr = byYear.get(m.year) ?? [];
    arr.push(m);
    byYear.set(m.year, arr);
  }
  const anos = [...byYear.keys()].sort((a, b) => b - a);

  return (
    <section aria-labelledby="visao-anual" className="space-y-4 rounded-xl border border-line bg-card p-4 lg:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="visao-anual" className="text-sm font-semibold">
          Visão anual
        </h2>
        <span className="text-xs text-zinc-500">total por mês</span>
      </div>
      <div className="space-y-5">
        {anos.map((ano) => {
          const mesesDoAno = byYear.get(ano)!;
          const valores = Array.from({ length: 12 }, (_, i) => {
            const m = mesesDoAno.find((x) => x.month === i + 1);
            return m ? m.entries.reduce((a, e) => a + e.value, 0) : 0;
          });
          const max = Math.max(1, ...valores);
          const totalAno = valores.reduce((a, b) => a + b, 0);
          return (
            <div key={ano}>
              <div className="mb-2 flex items-baseline justify-between">
                <p className="text-sm font-medium">{ano}</p>
                <p className="text-xs text-zinc-400 tabular-nums">{formatBRL(totalAno)}</p>
              </div>
              <div className="flex items-end gap-1.5" role="img" aria-label={`Total por mês em ${ano}`}>
                {valores.map((v, i) => (
                  <div
                    key={i}
                    className="flex min-w-0 flex-1 flex-col items-center gap-1"
                    title={`${MESES_PT[i + 1]} ${ano}: ${formatBRL(v)}`}
                  >
                    <div
                      className={`w-full rounded-t-sm ${v ? "bg-amber-400/70" : "bg-white/5"}`}
                      style={{ height: `${Math.max(v ? 6 : 2, Math.round((v / max) * 64))}px` }}
                    />
                    <span className="text-[10px] text-zinc-500">{MESES_PT[i + 1]}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
