import { describe, it, expect } from "vitest";
import {
  isDonorCompatibleWithCampaign,
  formatBloodType,
  getCompatibleRecipients,
  getCompatibleDonors,
} from "../blood-compatibility";
import {
  calculateLivesSaved,
  calculateNextDonationStatus,
  generateDonationCode,
  getCooldownDays,
} from "../donation-rules";
import { evaluateUnlockedAchievements, getDonorTier } from "../achievements";

describe("Blood compatibility rules", () => {
  it("allows O- (universal donor) to donate to any blood type", () => {
    expect(isDonorCompatibleWithCampaign("O_NEG", "A_POS")).toBe(true);
    expect(isDonorCompatibleWithCampaign("O_NEG", "AB_NEG")).toBe(true);
    expect(isDonorCompatibleWithCampaign("O_NEG", "O_NEG")).toBe(true);
    expect(getCompatibleRecipients("O_NEG")).toHaveLength(8);
  });

  it("restricts AB+ to only AB+ or ALL campaigns and accepts all 8 donors", () => {
    expect(isDonorCompatibleWithCampaign("AB_POS", "AB_POS")).toBe(true);
    expect(isDonorCompatibleWithCampaign("AB_POS", "ALL")).toBe(true);
    expect(isDonorCompatibleWithCampaign("AB_POS", "O_POS")).toBe(false);
    expect(isDonorCompatibleWithCampaign("AB_POS", "A_POS")).toBe(false);
    expect(getCompatibleDonors("AB_POS")).toHaveLength(8);
    expect(getCompatibleDonors("O_NEG")).toEqual(["O_NEG"]);
  });

  it("formats blood types cleanly", () => {
    expect(formatBloodType("O_NEG")).toBe("O-");
    expect(formatBloodType("ALL")).toBe("Todos os tipos");
    expect(formatBloodType(null)).toBe("Não informado");
  });
});

describe("Donation rules", () => {
  it("calculates 4 lives saved per confirmed donation", () => {
    expect(calculateLivesSaved(0)).toBe(0);
    expect(calculateLivesSaved(3)).toBe(12);
    expect(calculateLivesSaved(-2)).toBe(0);
  });

  it("applies 60-day cooldown for male/default and 90-day cooldown for female", () => {
    expect(getCooldownDays("MALE")).toBe(60);
    expect(getCooldownDays("FEMALE")).toBe(90);
    expect(getCooldownDays(null)).toBe(60);
  });

  it("returns eligible when donor has no prior confirmed donation", () => {
    const status = calculateNextDonationStatus(null, "MALE");
    expect(status.canDonateNow).toBe(true);
    expect(status.daysRemaining).toBe(0);
  });

  it("calculates remaining cooldown days accurately", () => {
    const now = new Date("2026-05-01T12:00:00Z");
    const tenDaysAgo = new Date("2026-04-21T12:00:00Z");

    const maleStatus = calculateNextDonationStatus(tenDaysAgo, "MALE", now);
    expect(maleStatus.canDonateNow).toBe(false);
    expect(maleStatus.daysRemaining).toBe(50);

    const femaleStatus = calculateNextDonationStatus(tenDaysAgo, "FEMALE", now);
    expect(femaleStatus.canDonateNow).toBe(false);
    expect(femaleStatus.daysRemaining).toBe(80);
  });

  it("generates human-readable donation codes without ambiguous characters", () => {
    const code = generateDonationCode();
    expect(code).toMatch(/^ELO-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  });
});

describe("Achievements evaluator & donor tier", () => {
  it("returns empty list for zero donations", () => {
    expect(
      evaluateUnlockedAchievements({
        confirmedCount: 0,
        hasCriticalCampaignDonation: false,
      }),
    ).toEqual([]);
  });

  it("unlocks milestones progressively", () => {
    expect(
      evaluateUnlockedAchievements({
        confirmedCount: 1,
        hasCriticalCampaignDonation: false,
      }),
    ).toEqual(["FIRST_DONATION"]);

    expect(
      evaluateUnlockedAchievements({
        confirmedCount: 5,
        hasCriticalCampaignDonation: true,
      }),
    ).toEqual(["FIRST_DONATION", "FIVE_DONATIONS", "EMERGENCY_HERO"]);

    expect(
      evaluateUnlockedAchievements({
        confirmedCount: 10,
        hasCriticalCampaignDonation: true,
      }),
    ).toEqual([
      "FIRST_DONATION",
      "FIVE_DONATIONS",
      "EMERGENCY_HERO",
      "TEN_DONATIONS",
    ]);
  });

  it("maps confirmed counts to donor tiers", () => {
    expect(getDonorTier(0)).toBe("Novo Doador");
    expect(getDonorTier(1)).toBe("Coração de Ouro");
    expect(getDonorTier(5)).toBe("Elo Forte");
    expect(getDonorTier(10)).toBe("Guardião da Vida");
  });
});
