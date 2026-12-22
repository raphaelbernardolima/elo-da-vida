"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { createCampaignSchema, type CreateCampaignInput } from "@/lib/schemas";
import type { ActionResult } from "./auth.actions";

export async function createCampaignAction(
  input: CreateCampaignInput,
): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Você precisa estar autenticado." };
  }
  if (session.user.role !== "HOSPITAL") {
    return { success: false, message: "Apenas instituições podem criar campanhas." };
  }

  const parsed = createCampaignSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Verifique os dados da campanha.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const hospital = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { addressCity: true, addressState: true },
  });

  const campaign = await prisma.campaign.create({
    data: {
      hospitalId: session.user.id,
      requiredBloodType: parsed.data.requiredBloodType,
      urgency: parsed.data.urgency,
      details: parsed.data.details,
      howToHelp: parsed.data.howToHelp || null,
      city: parsed.data.city || hospital?.addressCity || null,
      state: parsed.data.state || hospital?.addressState || null,
      isActive: true,
    },
    select: { id: true },
  });

  revalidatePath("/feed");
  revalidatePath("/hospital");

  return {
    success: true,
    message: "Campanha publicada com sucesso!",
    data: { id: campaign.id },
  };
}

export async function toggleCampaignStatusAction(
  campaignId: string,
): Promise<ActionResult<{ isActive: boolean }>> {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "HOSPITAL") {
    return { success: false, message: "Acesso não autorizado." };
  }

  const existing = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { id: true, hospitalId: true, isActive: true },
  });

  if (!existing || existing.hospitalId !== session.user.id) {
    return { success: false, message: "Campanha não encontrada." };
  }

  const updated = await prisma.campaign.update({
    where: { id: campaignId },
    data: { isActive: !existing.isActive },
    select: { isActive: true },
  });

  revalidatePath("/feed");
  revalidatePath("/hospital");

  return {
    success: true,
    message: updated.isActive ? "Campanha reativada." : "Campanha encerrada.",
    data: { isActive: updated.isActive },
  };
}

export async function updateCampaignAction(
  campaignId: string,
  input: CreateCampaignInput,
): Promise<ActionResult<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "HOSPITAL") {
    return { success: false, message: "Acesso não autorizado." };
  }

  const parsed = createCampaignSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Verifique os dados da campanha.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const existing = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { id: true, hospitalId: true },
  });

  if (!existing || existing.hospitalId !== session.user.id) {
    return { success: false, message: "Campanha não encontrada." };
  }

  const updated = await prisma.campaign.update({
    where: { id: campaignId },
    data: {
      requiredBloodType: parsed.data.requiredBloodType,
      urgency: parsed.data.urgency,
      details: parsed.data.details,
      howToHelp: parsed.data.howToHelp || null,
      city: parsed.data.city || null,
      state: parsed.data.state || null,
    },
    select: { id: true },
  });

  revalidatePath("/feed");
  revalidatePath("/hospital");

  return {
    success: true,
    message: "Campanha atualizada com sucesso!",
    data: { id: updated.id },
  };
}

export async function deleteCampaignAction(
  campaignId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "HOSPITAL") {
    return { success: false, message: "Acesso não autorizado." };
  }

  const existing = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { id: true, hospitalId: true },
  });

  if (!existing || existing.hospitalId !== session.user.id) {
    return { success: false, message: "Campanha não encontrada." };
  }

  await prisma.campaign.delete({
    where: { id: campaignId },
  });

  revalidatePath("/feed");
  revalidatePath("/hospital");

  return {
    success: true,
    message: "Campanha excluída com sucesso.",
  };
}
