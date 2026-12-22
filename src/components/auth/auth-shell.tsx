import Link from "next/link";
import Image from "next/image";
import { Droplet, Heart, ShieldCheck, ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Painel Editorial (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand via-[#B40928] to-[#6E0418] p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-black/20 blur-3xl"
        />

        <Link
          href="/"
          className="relative z-10 inline-flex items-center gap-2.5 text-lg font-bold"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
            <Droplet className="h-5 w-5 fill-current" />
          </span>
          <span>Elo da Vida</span>
        </Link>

        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-bold leading-tight xl:text-4xl">
            Seu gesto simples cria o elo que salva vidas hoje.
          </h2>
          <p className="text-sm leading-relaxed text-white/80">
            Conectamos doadores voluntários a hemocentros com transparência,
            validação instantânea por QR Code e acompanhamento do seu impacto
            real.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
              <Heart className="h-5 w-5 text-white/90" />
              <p className="mt-2 text-2xl font-bold">4 vidas</p>
              <p className="text-xs text-white/75">salvas por cada doação</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
              <ShieldCheck className="h-5 w-5 text-white/90" />
              <p className="mt-2 text-2xl font-bold">100%</p>
              <p className="text-xs text-white/75">validado pelo hemocentro</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/65">
          Elo da Vida • Plataforma de Doação Voluntária de Sangue
        </p>
      </aside>

      {/* Painel do Formulário */}
      <main className="relative flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="absolute top-4 right-4 left-4 flex items-center justify-between sm:top-6 sm:right-6 sm:left-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Início
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto w-full max-w-md pt-8">
          <div className="mb-7 flex flex-col items-center text-center lg:items-start lg:text-left">
            <Image
              src="/images/blood-bag.png"
              alt="Logo Elo da Vida"
              width={64}
              height={64}
              priority
              className="mb-4 object-contain lg:hidden"
            />
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              {subtitle}
            </p>
          </div>

          <div className="rounded-3xl border border-neutral-200/80 bg-white/90 p-6 shadow-xl shadow-black/5 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/85 sm:p-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
