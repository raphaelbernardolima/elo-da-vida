import { z } from "zod";

export const userRoleSchema = z.enum(["DOADOR", "HOSPITAL"]);

export const bloodTypeSchema = z.enum([
  "A_POS",
  "A_NEG",
  "B_POS",
  "B_NEG",
  "AB_POS",
  "AB_NEG",
  "O_POS",
  "O_NEG",
  "ALL",
]);

export const donorBloodTypeSchema = z.enum([
  "A_POS",
  "A_NEG",
  "B_POS",
  "B_NEG",
  "AB_POS",
  "AB_NEG",
  "O_POS",
  "O_NEG",
]);

export const biologicalSexSchema = z.enum(["MALE", "FEMALE", "OTHER"]);

export const campaignUrgencySchema = z.enum(["NORMAL", "URGENT", "CRITICAL"]);

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Informe seu nome completo (mínimo 2 caracteres).").max(100),
    email: z.string().trim().email("Informe um email válido.").toLowerCase(),
    password: z.string().min(6, "A senha precisa ter no mínimo 6 caracteres.").max(100),
    confirmPassword: z.string(),
    role: userRoleSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Email inválido.").toLowerCase(),
  password: z.string().min(1, "Informe sua senha."),
});

export const createCampaignSchema = z.object({
  requiredBloodType: bloodTypeSchema,
  urgency: campaignUrgencySchema.default("NORMAL"),
  details: z
    .string()
    .trim()
    .min(10, "Descreva a campanha com pelo menos 10 caracteres.")
    .max(1000),
  howToHelp: z.string().trim().max(500).optional().or(z.literal("")),
  city: z.string().trim().max(100).optional().or(z.literal("")),
  state: z.string().trim().max(2).toUpperCase().optional().or(z.literal("")),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto.").max(100).optional(),
  bloodType: donorBloodTypeSchema.nullable().optional(),
  age: z.coerce.number().int().min(16, "Idade mínima para doar é 16 anos.").max(99).nullable().optional(),
  sex: biologicalSexSchema.nullable().optional(),
  addressCity: z.string().trim().max(100).nullable().optional(),
  addressState: z.string().trim().max(2).toUpperCase().nullable().optional(),
  conditions: z.string().trim().max(500).nullable().optional(),
});

export const confirmDonationSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, "Informe o código de doação."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ConfirmDonationInput = z.infer<typeof confirmDonationSchema>;
