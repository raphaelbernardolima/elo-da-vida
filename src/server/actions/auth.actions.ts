"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { prisma } from "@/server/db/prisma";
import { signIn, signOut } from "@/server/auth/auth";
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from "@/lib/schemas";

export interface ActionResult<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
  fieldErrors?: Record<string, string[]>;
}

export async function registerUserAction(input: RegisterInput): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Verifique os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { name, email, password, role } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return {
      success: false,
      message: "Este email já está cadastrado.",
      fieldErrors: { email: ["Este email já está em uso."] },
    };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
    },
  });

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: true, message: "Conta criada! Faça login para continuar." };
    }
    throw error;
  }

  return { success: true, message: "Conta criada com sucesso!" };
}

export async function loginWithCredentialsAction(input: LoginInput): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Informe email e senha válidos.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: "Email ou senha inválidos." };
    }
    throw error;
  }
}

export async function loginWithGoogleAction(): Promise<void> {
  await signIn("google", { redirectTo: "/feed" });
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
