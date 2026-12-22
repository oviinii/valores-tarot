import Link from "next/link";
import { Logo } from "@/components/Logo";

export function AuthShell({
  title,
  subtitle,
  footnote,
  children,
}: {
  title: React.ReactNode;
  subtitle: React.ReactNode;
  footnote?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-background text-white lg:grid-cols-[1.1fr_1fr]">
      {/* branding */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-[#0d0d12] p-12 lg:flex">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full border border-white/5" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-10 h-48 w-48 rounded-full border border-white/[0.07]" />
        <Link href="/" aria-label="Valores Tarot - início" className="relative w-fit">
          <Logo />
        </Link>
        <div className="relative max-w-md space-y-4">
          <h1 className="text-4xl font-semibold leading-[1.15] tracking-tight">{title}</h1>
          <p className="text-[15px] leading-relaxed text-zinc-400">{subtitle}</p>
        </div>
        {footnote ? <p className="relative text-xs text-zinc-600">{footnote}</p> : <span />}
      </aside>

      {/* conteúdo */}
      <div className="flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-10 flex w-fit lg:hidden" aria-label="Valores Tarot - início">
            <Logo />
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
