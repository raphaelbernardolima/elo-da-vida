import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, CheckCircle2, PlusCircle } from "lucide-react";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AvatarUploader } from "@/components/account/avatar-uploader";
import { DonorCard } from "@/components/account/donor-card";
import { CooldownRing } from "@/components/account/cooldown-ring";
import { AchievementsCard } from "@/components/account/achievements-card";
import { ProfileInfoCard } from "@/components/account/profile-info-card";
import { DonationHistoryCard } from "@/components/account/donation-history-card";
import { BloodCompatibilityExplorer } from "@/components/landing/blood-compatibility-explorer";
import {
  calculateLivesSaved,
  calculateNextDonationStatus,
  getCooldownDays,
} from "@/domain/donation-rules";
import type { AchievementKey } from "@/domain/achievements";
import type { DonorBloodType } from "@/domain/blood-compatibility";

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
  const totalCooldownDays = getCooldownDays(user.sex);
  const cooldown = calculateNextDonationStatus(lastConfirmedAt, user.sex);
  const livesSaved = calculateLivesSaved(confirmedDonations.length);
  const unlockedKeys = user.achievements.map(
    (a) => a.badgeKey as AchievementKey,
  );

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Perfil com Upload via Cloudinary */}
      <section className="flex flex-col items-center rounded-3xl border border-neutral-200/75 bg-white/90 p-6 text-center shadow-sm backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/85 sm:flex-row sm:gap-5 sm:text-left">
        <AvatarUploader name={user.name} imageUrl={user.image} />
        <div className="mt-3 sm:mt-0">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              {user.name}
            </h1>
            <Badge variant={user.role === "HOSPITAL" ? "neutral" : "brand"}>
              {user.role === "HOSPITAL" ? "Instituição" : "Doador"}
            </Badge>
          </div>
          <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
            {user.email}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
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
                className="flex items-start gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4 transition-all hover:border-brand/40 hover:bg-brand/5 dark:border-neutral-800 dark:bg-neutral-950/60 dark:hover:border-brand/50"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm shadow-brand/25">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-bold text-neutral-900 dark:text-white">
                    Confirmar Doações
                  </span>
                  <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
                    Valide os códigos dos doadores que compareceram e gerencie campanhas.
                  </p>
                </div>
              </Link>

              <Link
                href="/feed?acao=criar"
                className="flex items-start gap-4 rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4 transition-all hover:border-brand/40 hover:bg-brand/5 dark:border-neutral-800 dark:bg-neutral-950/60 dark:hover:border-brand/50"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
                  <PlusCircle className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-bold text-neutral-900 dark:text-white">
                    Criar Nova Campanha
                  </span>
                  <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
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
            <DonorCard
              name={user.name}
              bloodType={user.bloodType}
              confirmedDonations={confirmedDonations.length}
              livesSaved={livesSaved}
              canDonateNow={cooldown.canDonateNow}
              daysRemaining={cooldown.daysRemaining}
            />

            <CooldownRing
              canDonateNow={cooldown.canDonateNow}
              daysRemaining={cooldown.daysRemaining}
              totalCooldownDays={totalCooldownDays}
              nextEligibleDate={cooldown.nextEligibleDate}
            />

            <AchievementsCard
              unlockedKeys={unlockedKeys}
              confirmedDonationsCount={confirmedDonations.length}
            />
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

        {/* Guia de Compatibilidade personalizado para o Doador */}
        {user.role === "DOADOR" && user.bloodType && user.bloodType !== "ALL" && (
          <div className="col-span-full">
            <BloodCompatibilityExplorer
              initialType={user.bloodType as DonorBloodType}
              compact
            />
          </div>
        )}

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
