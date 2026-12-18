import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  PlusCircle,
  Heart,
  CalendarClock,
  Sparkles,
} from "lucide-react";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AchievementsCard } from "@/components/account/achievements-card";
import { ProfileInfoCard } from "@/components/account/profile-info-card";
import { DonationHistoryCard } from "@/components/account/donation-history-card";
import {
  calculateLivesSaved,
  calculateNextDonationStatus,
} from "@/domain/donation-rules";
import type { AchievementKey } from "@/domain/achievements";
import { formatDateBR } from "@/lib/formatters";

export const metadata: Metadata = {
  title: "Minha Conta",
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      donationsAsDonor: {
        orderBy: { createdAt: "desc" },
        include: {
          hospital: { select: { name: true } },
        },
      },
      achievements: true,
    },
  });

  if (!user) redirect("/login");

  const confirmedDonations = user.donationsAsDonor.filter(
    (d) => d.status === "CONFIRMED",
  );
  const lastConfirmedAt = confirmedDonations[0]?.confirmedAt ?? null;
  const cooldown = calculateNextDonationStatus(lastConfirmedAt, user.sex);
  const livesSaved = calculateLivesSaved(confirmedDonations.length);
  const unlockedKeys = user.achievements.map(
    (a) => a.badgeKey as AchievementKey,
  );

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Perfil */}
      <section className="flex flex-col items-center rounded-3xl bg-white/85 p-6 text-center shadow-sm ring-1 ring-black/5 backdrop-blur-sm sm:flex-row sm:text-left sm:gap-5">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white shadow-md">
          {initials || "EV"}
        </div>
        <div className="mt-3 sm:mt-0">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-2xl font-bold text-neutral-900">{user.name}</h1>
            <Badge variant={user.role === "HOSPITAL" ? "neutral" : "brand"}>
              {user.role === "HOSPITAL" ? "Instituição" : "Doador"}
            </Badge>
          </div>
          <p className="mt-0.5 text-sm text-neutral-500">{user.email}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Painel rápido da Instituição */}
        {user.role === "HOSPITAL" && (
          <Card className="col-span-full">
            <CardTitle className="mb-4 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-brand" />
              Painel da Instituição
            </CardTitle>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link
                href="/hospital"
                className="flex items-start gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4 transition-all hover:border-brand/40 hover:bg-brand-soft/40"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-bold text-neutral-900">
                    Confirmar Doações
                  </span>
                  <p className="mt-0.5 text-xs text-neutral-600">
                    Valide os códigos dos doadores que compareceram e gerencie campanhas.
                  </p>
                </div>
              </Link>

              <Link
                href="/feed?acao=criar"
                className="flex items-start gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4 transition-all hover:border-brand/40 hover:bg-brand-soft/40"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
                  <PlusCircle className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-bold text-neutral-900">
                    Criar Nova Campanha
                  </span>
                  <p className="mt-0.5 text-xs text-neutral-600">
                    Publique um novo pedido de doação no feed para doadores da região.
                  </p>
                </div>
              </Link>
            </div>
          </Card>
        )}

        {/* Cards exclusivos do Doador */}
        {user.role === "DOADOR" && (
          <>
            <Card>
              <CardTitle className="mb-4 flex items-center gap-2">
                <Heart className="h-5 w-5 text-brand" />
                Seu Impacto
              </CardTitle>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-brand-soft/60 p-4 text-center">
                  <span className="block text-4xl font-bold text-brand">
                    {confirmedDonations.length}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-neutral-600">
                    Doações Feitas
                  </span>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-4 text-center">
                  <span className="block text-4xl font-bold text-emerald-700">
                    {livesSaved}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-neutral-600">
                    Vidas Salvas
                  </span>
                </div>
              </div>
            </Card>

            <Card>
              <CardTitle className="mb-4 flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-brand" />
                Próxima Doação
              </CardTitle>
              <div className="flex flex-col items-center justify-center rounded-2xl bg-neutral-50 p-5 text-center">
                {cooldown.canDonateNow ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-lg font-bold text-emerald-700">
                      <Sparkles className="h-5 w-5" />
                      Pronto para doar!
                    </span>
                    <span className="mt-1 text-xs text-neutral-500">
                      Você já pode participar de uma nova campanha no feed.
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-4xl font-bold text-brand">
                      {cooldown.daysRemaining}
                    </span>
                    <span className="mt-1 text-xs font-semibold text-neutral-600">
                      Dias Restantes
                      {cooldown.nextEligibleDate &&
                        ` (elegível em ${formatDateBR(cooldown.nextEligibleDate)})`}
                    </span>
                  </>
                )}
              </div>
            </Card>

            <AchievementsCard unlockedKeys={unlockedKeys} />
          </>
        )}

        {/* Informações editáveis (Doador ou Instituição) */}
        <ProfileInfoCard
          user={{
            name: user.name,
            role: user.role,
            bloodType: user.bloodType,
            age: user.age,
            sex: user.sex,
            addressCity: user.addressCity,
            addressState: user.addressState,
            conditions: user.conditions,
          }}
        />

        {/* Histórico de Doações (Doador) */}
        {user.role === "DOADOR" && (
          <DonationHistoryCard
            donations={user.donationsAsDonor.map((d) => ({
              id: d.id,
              code: d.code,
              status: d.status,
              hospitalName: d.hospital.name,
              createdAt: d.createdAt.toISOString(),
              confirmedAt: d.confirmedAt ? d.confirmedAt.toISOString() : null,
            }))}
          />
        )}
      </div>
    </div>
  );
}
