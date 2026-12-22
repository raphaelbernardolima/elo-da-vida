import Link from "next/link";
import {
  Droplet,
  Heart,
  QrCode,
  Award,
  Building2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { auth } from "@/server/auth/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { BloodCompatibilityExplorer } from "@/components/landing/blood-compatibility-explorer";

export default async function LandingPage() {
  const session = await auth();
  const isLoggedIn = Boolean(session?.user);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header Público */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-white/80 backdrop-blur-md dark:border-neutral-800/80 dark:bg-neutral-950/80">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold text-neutral-900 dark:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-sm shadow-brand/30">
              <Droplet className="h-5 w-5 fill-current" />
            </span>
            <span className="tracking-tight">
              Elo da <span className="text-brand">Vida</span>
            </span>
          </Link>

          <div className="hidden items-center gap-6 text-sm font-semibold text-neutral-600 dark:text-neutral-300 md:flex">
            <a href="#como-funciona" className="hover:text-brand transition-colors">
              Como Funciona
            </a>
            <a href="#compatibilidade" className="hover:text-brand transition-colors">
              Compatibilidade
            </a>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isLoggedIn ? (
              <Link href="/feed">
                <Button size="sm">
                  Ir para o Feed
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Entrar
                  </Button>
                </Link>
                <Link href="/registro">
                  <Button size="sm">Criar Conta</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-3.5 py-1.5 text-xs font-bold text-brand dark:border-brand/30 dark:bg-brand/15">
                <Sparkles className="h-3.5 w-3.5" />
                Plataforma conectando hemocentros e doadores
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-5xl lg:text-6xl lg:leading-[1.1]">
                Uma única doação pode salvar{" "}
                <span className="text-brand">até 4 vidas</span>.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-lg">
                O <strong>Elo da Vida</strong> aproxima hospitais com estoques
                críticos de doadores compatíveis. Gere seu código de doação,
                valide no hemocentro, acompanhe seu intervalo e desbloqueie
                conquistas reais.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href={isLoggedIn ? "/feed" : "/registro"}>
                  <Button size="lg" className="px-7">
                    <Heart className="h-4 w-4 fill-current" />
                    {isLoggedIn ? "Ver Campanhas Ativas" : "Quero ser Doador"}
                  </Button>
                </Link>
                <Link href={isLoggedIn ? "/conta" : "/registro"}>
                  <Button variant="outline" size="lg">
                    <Building2 className="h-4 w-4" />
                    Sou um Hemocentro
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Regras oficiais ANVISA (60/90 dias)
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand" />
                  Validação via QR Code & Código Único
                </span>
              </div>
            </div>

            {/* Preview visual da Carteirinha + Campanha */}
            <div className="relative lg:col-span-5">
              <div className="relative mx-auto max-w-md space-y-4">
                {/* Carteirinha Digital Preview */}
                <div className="rounded-3xl bg-gradient-to-br from-brand via-[#B90929] to-[#7A051B] p-6 text-white shadow-2xl shadow-brand/30">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-white/75">
                        Carteirinha Digital
                      </p>
                      <p className="mt-0.5 text-lg font-bold">Elo da Vida</p>
                    </div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-lg font-extrabold backdrop-blur-xs">
                      O-
                    </span>
                  </div>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-white/70">Doador(a)</p>
                      <p className="text-base font-bold">Guardião da Vida</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-white/70">Vidas Salvas</p>
                      <p className="text-xl font-extrabold">20+</p>
                    </div>
                  </div>
                </div>

                {/* Mini Card de Campanha */}
                <div className="rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-lg backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/95">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-brand animate-pulse-soft" />
                      <span className="text-sm font-bold text-neutral-900 dark:text-white">
                        Hemocentro Regional
                      </span>
                    </div>
                    <Badge variant="danger">Emergência • O-</Badge>
                  </div>
                  <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
                    Estoques em nível crítico para cirurgias de emergência.
                    Compareça hoje com seu código gerado no app.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Como Funciona */}
        <section
          id="como-funciona"
          className="border-y border-neutral-200/70 bg-white/60 py-16 backdrop-blur-xs dark:border-neutral-800/80 dark:bg-neutral-950/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-brand">
                Fluxo simples e transparente
              </p>
              <h2 className="mt-2 text-3xl font-bold text-neutral-900 dark:text-white">
                Como o Elo da Vida funciona
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  icon: Droplet,
                  title: "Encontre uma campanha",
                  desc: "Hospitais publicam necessidades reais por tipo sanguíneo e nível de urgência na sua região.",
                },
                {
                  step: "02",
                  icon: QrCode,
                  title: "Gere seu código ou QR",
                  desc: "Assuma o compromisso com 1 clique e apresente o código ELO-XXXX-XXXX na recepção do hemocentro.",
                },
                {
                  step: "03",
                  icon: Award,
                  title: "Salve vidas e ganhe conquistas",
                  desc: "O hospital confirma sua doação, seu contador de próxima doação inicia e suas medalhas são desbloqueadas.",
                },
              ].map(({ step, icon: Icon, title, desc }) => (
                <div
                  key={step}
                  className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/20">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-bold text-neutral-400">
                      PASSO {step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-neutral-900 dark:text-white">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Guia Interativo de Compatibilidade */}
        <section id="compatibilidade" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <BloodCompatibilityExplorer />
        </section>
      </main>

      <footer className="border-t border-neutral-200/70 py-8 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
        <p>
          <strong>Elo da Vida</strong> — Engenharia de Software moderna para
          incentivar a doação voluntária de sangue.
        </p>
      </footer>
    </div>
  );
}
