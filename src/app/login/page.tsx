import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions";
import { AuthShell } from "@/components/AuthShell";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <AuthShell
      title="O controle das suas lives, sem planilha."
      subtitle="Cada mês vira uma página: semanas, lançamentos, total e pessoas atendidas calculados sozinhos."
      footnote="Valores Tarot"
    >
      <form action={loginAction} className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Entrar</h2>
          <p className="mt-1.5 text-sm text-zinc-400">Use o email e a senha da sua conta.</p>
          {error === "invalid" && (
            <p role="alert" className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              Email ou senha incorretos. Tente novamente.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="login-email" className="text-xs font-medium text-zinc-400">
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="seu@email.com"
              required
              className="mt-1.5 w-full rounded-lg border border-line bg-card px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-600 focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="text-xs font-medium text-zinc-400">
              Senha
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              required
              className="mt-1.5 w-full rounded-lg border border-line bg-card px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-600 focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-amber-400 py-3 font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
        >
          Entrar
        </button>

        <p className="text-center text-sm text-zinc-400">
          Ainda não tem conta?{" "}
          <a href="/register" className="font-medium text-white underline decoration-amber-400/50 underline-offset-4 hover:decoration-amber-400">
            Criar conta
          </a>
        </p>
      </form>
    </AuthShell>
  );
}
