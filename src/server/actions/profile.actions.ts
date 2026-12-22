"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { updateProfileSchema, type UpdateProfileInput } from "@/lib/schemas";
import type { ActionResult } from "./auth.actions";

const avatarUrlSchema = z
  .string()
  .url("URL de imagem inválida.")
  .refine(
    (url) => url.startsWith("https://res.cloudinary.com/"),
    "A imagem precisa ser hospedada no Cloudinary.",
  );

export async function updateProfileAction(
  input: UpdateProfileInput,
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Você precisa estar autenticado." };
  }

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Verifique os dados informados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...(data.name ? { name: data.name } : {}),
      bloodType: data.bloodType ?? null,
      age: data.age ?? null,
      sex: data.sex ?? null,
      addressCity: data.addressCity || null,
      addressState: data.addressState || null,
      conditions: data.conditions || null,
    },
  });

  revalidatePath("/conta");
  revalidatePath("/feed");

  return { success: true, message: "Perfil atualizado com sucesso!" };
}

export async function updateProfileAvatarAction(
  imageUrl: string,
): Promise<ActionResult<{ imageUrl: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Você precisa estar autenticado." };
  }

  const parsed = avatarUrlSchema.safeParse(imageUrl);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "URL de foto inválida.",
    };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { image: parsed.data },
  });

  revalidatePath("/conta");
  revalidatePath("/feed");

  return {
    success: true,
    message: "Foto de perfil atualizada!",
    data: { imageUrl: parsed.data },
  };
}
