import type { BloodType } from "@prisma/client";

export type DonorBloodType = Exclude<BloodType, "ALL">;

export const BLOOD_TYPE_LABELS: Record<BloodType, string> = {
  A_POS: "A+",
  A_NEG: "A-",
  B_POS: "B+",
  B_NEG: "B-",
  AB_POS: "AB+",
  AB_NEG: "AB-",
  O_POS: "O+",
  O_NEG: "O-",
  ALL: "Todos os tipos",
};

export const DONOR_BLOOD_TYPES: DonorBloodType[] = [
  "A_POS",
  "A_NEG",
  "B_POS",
  "B_NEG",
  "AB_POS",
  "AB_NEG",
  "O_POS",
  "O_NEG",
];

export const CAMPAIGN_BLOOD_TYPES: BloodType[] = [...DONOR_BLOOD_TYPES, "ALL"];

/**
 * Mapa de compatibilidade: quais tipos de receptores cada doador pode atender.
 */
const DONOR_CAN_DONATE_TO: Record<DonorBloodType, DonorBloodType[]> = {
  O_NEG: ["O_NEG", "O_POS", "A_NEG", "A_POS", "B_NEG", "B_POS", "AB_NEG", "AB_POS"],
  O_POS: ["O_POS", "A_POS", "B_POS", "AB_POS"],
  A_NEG: ["A_NEG", "A_POS", "AB_NEG", "AB_POS"],
  A_POS: ["A_POS", "AB_POS"],
  B_NEG: ["B_NEG", "B_POS", "AB_NEG", "AB_POS"],
  B_POS: ["B_POS", "AB_POS"],
  AB_NEG: ["AB_NEG", "AB_POS"],
  AB_POS: ["AB_POS"],
};

export function getCompatibleRecipients(donorType: DonorBloodType): DonorBloodType[] {
  return DONOR_CAN_DONATE_TO[donorType];
}

export function getCompatibleDonors(recipientType: DonorBloodType): DonorBloodType[] {
  return DONOR_BLOOD_TYPES.filter((donor) =>
    DONOR_CAN_DONATE_TO[donor].includes(recipientType),
  );
}

export function isDonorCompatibleWithCampaign(
  donorBloodType: BloodType | null | undefined,
  requiredBloodType: BloodType,
): boolean {
  if (requiredBloodType === "ALL") return true;
  if (!donorBloodType || donorBloodType === "ALL") return true;
  return DONOR_CAN_DONATE_TO[donorBloodType].includes(requiredBloodType);
}

export function formatBloodType(bloodType: BloodType | null | undefined): string {
  if (!bloodType) return "Não informado";
  return BLOOD_TYPE_LABELS[bloodType];
}
