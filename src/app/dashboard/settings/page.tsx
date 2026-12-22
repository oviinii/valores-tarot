import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { changePasswordAction } from "./actions";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const sp = await searchParams;

  return (
    <div className="min-h-screen bg-background text-white">
      <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-line bg-background/85 px-4 backdrop-blur-md lg:px-6">
        <Link href="/dashboard" aria-label="Valores Tarot - dashboard">
          <Logo />
        </Link>
        <Link
          href="/dashboard"
          className="ml-auto rounded-lg border border-line px-3.5 py-1.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5"
        >
          Voltar ao dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-xl space-y-6 px-4 py-8 lg:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Configurações</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Altere sua senha. Logado como <span className="text-white">{session.user.email}</span>
          </p>
        </div>

        {sp.error && (
          <div role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {decodeURIComponent(sp.error)}
          </div>
        )}
        {sp.success && (
          <div role="status" className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {decodeURIComponent(sp.success)}
          </div>
        )}

        <form action={changePasswordAction} className="space-y-4 rounded-xl border border-line bg-card p-6">
          <h2 className="text-sm font-semibold">Alterar senha</h2>
          <div>
            <label htmlFor="senha-atual" className="text-xs font-medium text-zinc-400">
              Senha atual
            </label>
            <input
              id="senha-atual"
              name="current"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-line bg-background px-3.5 py-2.5 text-sm outline-none focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
          <div>
            <label htmlFor="senha-nova" className="text-xs font-medium text-zinc-400">
              Nova senha
            </label>
            <input
              id="senha-nova"
              name="next"
              type="password"
              autoComplete="new-password"
              required
              placeholder="Mínimo 6 caracteres"
              className="mt-1 w-full rounded-lg border border-line bg-background px-3.5 py-2.5 text-sm outline-none focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
          <div>
            <label htmlFor="senha-confirmar" className="text-xs font-medium text-zinc-400">
              Confirmar nova senha
            </label>
            <input
              id="senha-confirmar"
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
              placeholder="Repita a nova senha"
              className="mt-1 w-full rounded-lg border border-line bg-background px-3.5 py-2.5 text-sm outline-none focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-amber-400 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
          >
            Alterar senha
          </button>
          <p className="text-center text-xs text-zinc-500">Após alterar, use a nova senha no próximo login.</p>
        </form>

        <div className="rounded-xl border border-line bg-white/[0.02] p-4 text-sm text-zinc-500">
          <p className="font-medium text-zinc-300">Dica de segurança</p>
          <p className="mt-1">Use uma senha forte e não compartilhe. O sistema guarda apenas o hash da senha.</p>
        </div>
      </main>
    </div>
  );
}
