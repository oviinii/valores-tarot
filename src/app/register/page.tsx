import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { registerAction } from "@/app/actions";
import { AuthShell } from "@/components/AuthShell";

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <AuthShell
      title="Crie sua conta em um minuto."
      subtitle="Cada conta tem seus próprios meses e lançamentos, separados dos de qualquer outra pessoa."
      footnote="Valores Tarot"
    >
      <form action={registerAction} className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Criar conta</h2>
          <p className="mt-1.5 text-sm text-zinc-400">Preencha os dados para começar.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="register-name" className="text-xs font-medium text-zinc-400">
              Nome
            </label>
            <input
              id="register-name"
              name="name"
              autoComplete="name"
              placeholder="Seu nome"
              className="mt-1.5 w-full rounded-lg border border-line bg-card px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-600 focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
          <div>
            <label htmlFor="register-email" className="text-xs font-medium text-zinc-400">
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="seu@email.com"
              required
              className="mt-1.5 w-full rounded-lg border border-line bg-card px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-600 focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
          <div>
            <label htmlFor="register-password" className="text-xs font-medium text-zinc-400">
              Senha
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo 6 caracteres"
              required
              className="mt-1.5 w-full rounded-lg border border-line bg-card px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-600 focus:border-amber-400/50 focus:ring-4 focus:ring-amber-400/10"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-amber-400 py-3 font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
        >
          Criar conta
        </button>

        <p className="text-center text-sm text-zinc-400">
          Já tem conta?{" "}
          <a href="/login" className="font-medium text-white underline decoration-amber-400/50 underline-offset-4 hover:decoration-amber-400">
            Entrar
          </a>
        </p>
      </form>
    </AuthShell>
  );
}
