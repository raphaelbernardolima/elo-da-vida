export type AchievementKey =
  | "FIRST_DONATION"
  | "FIVE_DONATIONS"
  | "EMERGENCY_HERO"
  | "TEN_DONATIONS";

export interface AchievementDefinition {
  key: AchievementKey;
  title: string;
  description: string;
  icon: "heart" | "award" | "star" | "shield";
  targetDonations?: number;
}

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    key: "FIRST_DONATION",
    title: "Coração de Ouro",
    description: "Completou sua primeira doação confirmada.",
    icon: "heart",
    targetDonations: 1,
  },
  {
    key: "FIVE_DONATIONS",
    title: "Elo Forte",
    description: "Alcançou 5 doações confirmadas.",
    icon: "award",
    targetDonations: 5,
  },
  {
    key: "EMERGENCY_HERO",
    title: "Herói de Emergência",
    description: "Doou em uma campanha de urgência crítica.",
    icon: "star",
  },
  {
    key: "TEN_DONATIONS",
    title: "Guardião da Vida",
    description: "Alcançou 10 doações confirmadas.",
    icon: "shield",
    targetDonations: 10,
  },
];

export interface DonorAchievementStats {
  confirmedCount: number;
  hasCriticalCampaignDonation: boolean;
}

/**
 * Função pura que determina quais conquistas um doador desbloqueou.
 */
export function evaluateUnlockedAchievements(
  stats: DonorAchievementStats,
): AchievementKey[] {
  const unlocked: AchievementKey[] = [];

  if (stats.confirmedCount >= 1) {
    unlocked.push("FIRST_DONATION");
  }
  if (stats.confirmedCount >= 5) {
    unlocked.push("FIVE_DONATIONS");
  }
  if (stats.hasCriticalCampaignDonation) {
    unlocked.push("EMERGENCY_HERO");
  }
  if (stats.confirmedCount >= 10) {
    unlocked.push("TEN_DONATIONS");
  }

  return unlocked;
}

export function getDonorTier(confirmedCount: number): string {
  if (confirmedCount >= 10) return "Guardião da Vida";
  if (confirmedCount >= 5) return "Elo Forte";
  if (confirmedCount >= 1) return "Coração de Ouro";
  return "Novo Doador";
}
