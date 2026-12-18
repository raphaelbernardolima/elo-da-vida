"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { confirmDonationSchema } from "@/lib/schemas";
import {
  calculateNextDonationStatus,
  generateDonationCode,
} from "@/domain/donation-rules";
import { evaluateUnlockedAchievements } from "@/domain/achievements";
import type { ActionResult } from "./auth.actions";

export async function commitToCampaignAction(
  campaignId: string,
): Promise<ActionResult<{ code: string; donationId: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Faça login para assumir um compromisso." };
  }
  if (session.user.role !== "DOADOR") {
    return { success: false, message: "Apenas doadores podem gerar códigos de doação." };
  }

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { id: true, hospitalId: true, isActive: true },
  });

  if (!campaign || !campaign.isActive) {
    return { success: false, message: "Esta campanha não está mais ativa." };
  }

  // Verifica se o doador está no período de intervalo obrigatório
  const donor = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      sex: true,
      donationsAsDonor: {
        where: { status: "CONFIRMED" },
        orderBy: { confirmedAt: "desc" },
        take: 1,
        select: { confirmedAt: true },
      },
    },
  });

  const lastConfirmed = donor?.donationsAsDonor[0]?.confirmedAt;
  const cooldown = calculateNextDonationStatus(lastConfirmed, donor?.sex);
  if (!cooldown.canDonateNow) {
    return {
      success: false,
      message: `Você ainda está no período de descanso. Faltam ${cooldown.daysRemaining} dias para sua próxima doação.`,
    };
  }

  // Evita duplicar compromisso pendente na mesma campanha
  const existingPending = await prisma.donation.findFirst({
    where: {
      donorId: session.user.id,
      campaignId: campaign.id,
      status: "PENDING",
    },
    select: { id: true, code: true },
  });

  if (existingPending) {
    return {
      success: true,
      message: "Você já possui um compromisso pendente nesta campanha.",
      data: { code: existingPending.code, donationId: existingPending.id },
    };
  }

  const code = generateDonationCode();

  const donation = await prisma.donation.create({
    data: {
      code,
      donorId: session.user.id,
      campaignId: campaign.id,
      hospitalId: campaign.hospitalId,
      status: "PENDING",
    },
    select: { id: true, code: true },
  });

  revalidatePath("/conta");
  revalidatePath("/hospital");

  return {
    success: true,
    message: "Compromisso registrado com sucesso!",
    data: { code: donation.code, donationId: donation.id },
  };
}

export async function confirmDonationByCodeAction(
  rawCode: string,
): Promise<ActionResult<{ donorName: string; unlockedCount: number }>> {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "HOSPITAL") {
    return { success: false, message: "Apenas instituições podem confirmar doações." };
  }

  const parsed = confirmDonationSchema.safeParse({ code: rawCode });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Código inválido.",
    };
  }

  const donation = await prisma.donation.findUnique({
    where: { code: parsed.data.code },
    include: {
      donor: { select: { id: true, name: true } },
      campaign: { select: { urgency: true } },
    },
  });

  if (!donation) {
    return { success: false, message: "Código de doação não encontrado." };
  }
  if (donation.hospitalId !== session.user.id) {
    return {
      success: false,
      message: "Este código pertence a outra instituição.",
    };
  }
  if (donation.status === "CONFIRMED") {
    return { success: false, message: "Esta doação já foi confirmada anteriormente." };
  }
  if (donation.status === "CANCELLED") {
    return { success: false, message: "Este compromisso foi cancelado pelo doador." };
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.donation.update({
      where: { id: donation.id },
      data: {
        status: "CONFIRMED",
        confirmedAt: new Date(),
      },
    });

    const [confirmedCount, criticalCount] = await Promise.all([
      tx.donation.count({
        where: { donorId: donation.donorId, status: "CONFIRMED" },
      }),
      tx.donation.count({
        where: {
          donorId: donation.donorId,
          status: "CONFIRMED",
          campaign: { urgency: "CRITICAL" },
        },
      }),
    ]);

    const unlockedKeys = evaluateUnlockedAchievements({
      confirmedCount,
      hasCriticalCampaignDonation: criticalCount > 0,
    });

    if (unlockedKeys.length > 0) {
      await tx.userAchievement.createMany({
        data: unlockedKeys.map((badgeKey) => ({
          userId: donation.donorId,
          badgeKey,
        })),
        skipDuplicates: true,
      });
    }

    return { unlockedCount: unlockedKeys.length };
  });

  revalidatePath("/hospital");
  revalidatePath("/conta");

  return {
    success: true,
    message: `Doação de ${donation.donor.name} confirmada com sucesso!`,
    data: {
      donorName: donation.donor.name,
      unlockedCount: result.unlockedCount,
    },
  };
}

export async function cancelPendingDonationAction(
  donationId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Não autenticado." };
  }

  const donation = await prisma.donation.findUnique({
    where: { id: donationId },
    select: { id: true, donorId: true, status: true },
  });

  if (!donation || donation.donorId !== session.user.id) {
    return { success: false, message: "Compromisso não encontrado." };
  }
  if (donation.status !== "PENDING") {
    return { success: false, message: "Apenas compromissos pendentes podem ser cancelados." };
  }

  await prisma.donation.update({
    where: { id: donationId },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/conta");
  revalidatePath("/hospital");

  return { success: true, message: "Compromisso cancelado." };
}
