"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { updateProfileSchema, type UpdateProfileInput } from "@/lib/schemas";
import type { ActionResult } from "./auth.actions";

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
