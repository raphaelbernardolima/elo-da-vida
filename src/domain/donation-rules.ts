import type { BiologicalSex } from "@prisma/client";
import crypto from "crypto";

/**
 * Cada doação de sangue pode salvar até 4 vidas (hemácias, plaquetas, plasma, crioprecipitado).
 */
export const LIVES_SAVED_PER_DONATION = 4;

/**
 * Intervalo mínimo regulamentar (Ministério da Saúde / ANVISA):
 * - Homens: 60 dias
 * - Mulheres: 90 dias
 * - Padrão conservador quando não informado: 60 dias
 */
export function getCooldownDays(sex?: BiologicalSex | null): number {
  if (sex === "FEMALE") return 90;
  return 60;
}

export function calculateLivesSaved(confirmedDonationsCount: number): number {
  return Math.max(0, confirmedDonationsCount) * LIVES_SAVED_PER_DONATION;
}

export interface DonationCooldownStatus {
  canDonateNow: boolean;
  daysRemaining: number;
  nextEligibleDate: Date | null;
}

export function calculateNextDonationStatus(
  lastConfirmedAt: Date | null | undefined,
  sex?: BiologicalSex | null,
  now: Date = new Date(),
): DonationCooldownStatus {
  if (!lastConfirmedAt) {
    return {
      canDonateNow: true,
      daysRemaining: 0,
      nextEligibleDate: null,
    };
  }

  const cooldownDays = getCooldownDays(sex);
  const nextEligibleDate = new Date(lastConfirmedAt.getTime());
  nextEligibleDate.setDate(nextEligibleDate.getDate() + cooldownDays);

  const diffMs = nextEligibleDate.getTime() - now.getTime();
  if (diffMs <= 0) {
    return {
      canDonateNow: true,
      daysRemaining: 0,
      nextEligibleDate,
    };
  }

  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return {
    canDonateNow: false,
    daysRemaining,
    nextEligibleDate,
  };
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Gera um código legível e sem caracteres ambíguos (sem 0/O/1/I) para validação no hospital.
 * Exemplo: ELO-7K9P-2M4X
 */
export function generateDonationCode(): string {
  const bytes = crypto.randomBytes(8);
  let part1 = "";
  let part2 = "";

  for (let i = 0; i < 4; i++) {
    part1 += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    part2 += CODE_ALPHABET[bytes[i + 4] % CODE_ALPHABET.length];
  }

  return `ELO-${part1}-${part2}`;
}
