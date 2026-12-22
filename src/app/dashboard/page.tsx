import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { calcTotaisPorSemana } from "@/lib/calc";
import { addEntry, createMonth, deleteMonth } from "./actions";
import { EntryRow } from "@/components/EntryRow";
import { MonthSection } from "@/components/MonthSection";
import { MonthLabelForm } from "@/components/MonthLabelForm";
import { DangerConfirm } from "@/components/DangerConfirm";
import { AccountMenu } from "@/components/AccountMenu";
import { InfoTip } from "@/components/InfoTip";
import { YearOverview } from "@/components/YearOverview";
import { Logo } from "@/components/Logo";
import { formatBRL } from "@/lib/format";
import { MESES_PT } from "@/lib/meses";

const LEGENDA_PESSOAS =
  "12/13/15/20 → 1 pessoa · 22/24/25/30 → 2 · 32/33/35/40 → 3 · 42 → 4 · 52/53/55 → 5 · outros valores → 1";

const SEMANAS = [1, 2, 3, 4, 5, 6];

function StatCard({ label, value, hint }: { label: string; value: string; hint?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <p className="text-xs font-medium text-zinc-400">{label}</p>
      <p className="mt-1.5 truncate text-xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

export default async function Dashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = (session.user as { id: string }).id;

  const months = await prisma.month.findMany({
    where: { userId },
    include: { entries: true },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  const grandTotal = months.reduce((acc, m) => acc + m.entries.reduce((a, e) => a + e.value, 0), 0);
  const grandPessoas = months.reduce((acc, m) => {
    const { pessoas } = calcTotaisPorSemana(m.entries);
    return acc + pessoas;
  }, 0);
  const avg = months.length ? Math.round(grandTotal / months.length) : 0;
  const totalLancamentos = months.reduce((acc, m) => acc + m.entries.length, 0);
  const ticketMedio = grandPessoas ? grandTotal / grandPessoas : 0;
  const best = months.length
    ? [...months].sort(
        (a, b) =>
          b.entries.reduce((s, e) => s + e.value, 0) - a.entries.reduce((s, e) => s + e.value, 0),
      )[0]
    : null;

  return (
    <div className="min-h-screen bg-background text-white">
      {/* header */}
      <header className="sticky top-0 z-20 border-b border-line bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-4 lg:px-6">
          <Link href="/dashboard" aria-label="Valores Tarot - dashboard">
            <Logo />
          </Link>
          <span className="hidden text-xs text-zinc-500 md:inline">
            {months.length} meses · {totalLancamentos} lançamentos
          </span>
          <div className="ml-auto">
            <AccountMenu name={session.user.name} email={session.user.email} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] space-y-6 px-4 py-6 lg:px-6 lg:py-8">
        {/* stats */}
        <section aria-label="Resumo geral" className="grid grid-cols-2 gap-3 lg:grid-cols-6">
          <div className="col-span-2 rounded-xl bg-amber-400 p-5 text-zinc-950">
            <p className="text-xs font-semibold text-zinc-900/60">Total geral</p>
            <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums lg:text-4xl">{formatBRL(grandTotal)}</p>
            <p className="mt-2 text-xs font-medium text-zinc-900/60">
              {months.length} meses · {totalLancamentos} lançamentos
            </p>
          </div>
          <StatCard label="Média por mês" value={formatBRL(avg)} hint={`${months.length} meses ativos`} />
          <StatCard label="Média por pessoa" value={formatBRL(ticketMedio)} hint="ticket médio" />
          <StatCard
            label="Melhor mês"
            value={best ? best.label : "—"}
            hint={
              best
                ? `${MESES_PT[best.month]}/${best.year} · ${formatBRL(best.entries.reduce((a, e) => a + e.value, 0))}`
                : "sem dados ainda"
            }
          />
          <StatCard
            label="Pessoas atendidas"
            value={String(grandPessoas)}
            hint={
              <>
                pela tabela de valores
                <InfoTip label="Como as pessoas são contadas">{LEGENDA_PESSOAS}</InfoTip>
              </>
            }
          />
        </section>

        {/* criar mês */}
        <section aria-labelledby="novo-mes" className="rounded-xl border border-line bg-card p-4 lg:p-5">
          <h2 id="novo-mes" className="mb-4 text-sm font-semibold">
            Novo mês
          </h2>
          <form action={createMonth} className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[100px_90px_1fr_auto]">
            <div>
              <label htmlFor="novo-ano" className="text-xs font-medium text-zinc-400">
                Ano
              </label>
              <input
                id="novo-ano"
                name="year"
                type="number"
                defaultValue={new Date().getFullYear()}
                className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2.5 text-sm outline-none focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
              />
            </div>
            <div>
              <label htmlFor="novo-mes-num" className="text-xs font-medium text-zinc-400">
                Mês
              </label>
              <input
                id="novo-mes-num"
                name="month"
                type="number"
                min={1}
                max={12}
                defaultValue={new Date().getMonth() + 1}
                className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2.5 text-sm outline-none focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
              />
            </div>
            <div>
              <label htmlFor="novo-rotulo" className="text-xs font-medium text-zinc-400">
                Rótulo <span className="text-zinc-600">(opcional)</span>
              </label>
              <input
                id="novo-rotulo"
                name="label"
                placeholder="Setembro 2025 - Página 12"
                className="mt-1 w-full rounded-lg border border-line bg-background px-3 py-2.5 text-sm outline-none placeholder:text-zinc-600 focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
              />
            </div>
            <button className="col-span-2 rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 lg:col-span-1">
              Criar mês
            </button>
          </form>
        </section>

        <YearOverview months={months} />

        {months.length === 0 && (
          <div className="space-y-2 rounded-xl border border-dashed border-line p-12 text-center">
            <p className="text-sm font-medium">Nenhum mês criado</p>
            <p className="text-sm text-zinc-500">Use o formulário acima para criar o primeiro mês.</p>
          </div>
        )}

        {months.map((m, idx) => {
          const { porSemana, totalMes, pessoas } = calcTotaisPorSemana(m.entries);
          const maxSemana = Math.max(1, ...Object.values(porSemana));
          const entradasPorSemana: Record<number, typeof m.entries> = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
          for (const e of m.entries) entradasPorSemana[e.week]?.push(e);
          for (const s of SEMANAS) entradasPorSemana[s].sort((a, b) => b.value - a.value);

          return (
            <MonthSection
              key={m.id}
              defaultOpen={idx === 0}
              actions={
                <DangerConfirm
                  action={deleteMonth.bind(null, m.id)}
                  label="Excluir"
                  confirmLabel="Excluir mês"
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-300/80 transition-colors hover:bg-red-500/10 hover:text-red-200"
                />
              }
              header={
                <>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-white/[0.02] text-sm font-semibold text-amber-200 tabular-nums">
                      {String(m.month).padStart(2, "0")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <MonthLabelForm monthId={m.id} label={m.label} meta={`${MESES_PT[m.month]}/${m.year}`} />
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500">
                        <span className="font-semibold text-amber-200 tabular-nums">{formatBRL(totalMes)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5">
                          {pessoas} pessoas
                          <InfoTip label="Como as pessoas são contadas">{LEGENDA_PESSOAS}</InfoTip>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{m.entries.length} lançamentos</span>
                      </div>
                    </div>
                  </div>
                  <div className="hidden items-center gap-3 lg:flex">
                    {SEMANAS.map((s) => {
                      const v = porSemana[s] || 0;
                      const pct = Math.round((v / maxSemana) * 100);
                      return (
                        <div key={s} className="min-w-[64px] text-center" title={`Semana ${s}: ${formatBRL(v)}`}>
                          <div className="flex items-baseline justify-center gap-1">
                            <span className="text-[10px] font-medium text-zinc-500">S{s}</span>
                            <span className="text-[11px] font-semibold text-zinc-300 tabular-nums">{formatBRL(v)}</span>
                          </div>
                          <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              }
            >
              <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 xl:grid-cols-6">
                {SEMANAS.map((sem) => {
                  const lista = entradasPorSemana[sem] || [];
                  const totalSem = porSemana[sem] || 0;
                  return (
                    <div key={sem} className="flex flex-col bg-card p-4">
                      <div className="mb-3 flex items-baseline justify-between gap-2">
                        <h3 className="text-xs font-medium text-zinc-400">Semana {sem}</h3>
                        <span className={`text-xs font-semibold tabular-nums ${totalSem ? "text-amber-200" : "text-zinc-600"}`}>
                          {formatBRL(totalSem)}
                        </span>
                      </div>

                      <div className="max-h-[320px] flex-1 space-y-1.5 overflow-auto pr-1">
                        {lista.map((e) => (
                          <EntryRow key={e.id} entry={{ id: e.id, value: e.value, type: e.type, week: e.week }} />
                        ))}
                        {lista.length === 0 && (
                          <div className="rounded-lg border border-dashed border-line p-4 text-center text-xs text-zinc-600">
                            Sem lançamentos
                          </div>
                        )}
                      </div>

                      <form action={addEntry} className="mt-3 space-y-1.5">
                        <input type="hidden" name="monthId" value={m.id} />
                        <input type="hidden" name="week" value={sem} />
                        <div className="flex gap-1.5">
                          <label htmlFor={`valor-${m.id}-${sem}`} className="sr-only">
                            Valor do lançamento
                          </label>
                          <input
                            id={`valor-${m.id}-${sem}`}
                            name="value"
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="Valor"
                            required
                            className="min-w-0 flex-1 rounded-lg border border-line bg-background px-2.5 py-2 text-sm outline-none placeholder:text-zinc-600 focus:border-amber-400/40"
                          />
                          <button
                            aria-label={`Adicionar lançamento na semana ${sem}`}
                            className="rounded-lg border border-line bg-white/5 px-3 font-semibold text-zinc-200 transition-colors hover:bg-white/10"
                          >
                            +
                          </button>
                        </div>
                        <div>
                          <label htmlFor={`tipo-${m.id}-${sem}`} className="sr-only">
                            Tipo do lançamento
                          </label>
                          <select
                            id={`tipo-${m.id}-${sem}`}
                            name="type"
                            className="w-full rounded-lg border border-line bg-background px-2 py-1.5 text-xs text-zinc-300"
                          >
                            <option value="normal">Normal</option>
                            <option value="feitico">Feitiço</option>
                          </select>
                        </div>
                      </form>
                    </div>
                  );
                })}
              </div>
            </MonthSection>
          );
        })}
      </main>
    </div>
  );
}
