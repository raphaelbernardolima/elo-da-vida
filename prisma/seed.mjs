import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando seed do Elo da Vida...");

  const passwordHash = await bcrypt.hash("123456", 12);

  // 1. Hospitais de demonstração
  const hospitalSP = await prisma.user.upsert({
    where: { email: "hemocentro@elodavida.demo" },
    update: {},
    create: {
      name: "Hemocentro Regional Paulista",
      email: "hemocentro@elodavida.demo",
      passwordHash,
      role: "HOSPITAL",
      addressCity: "São Paulo",
      addressState: "SP",
    },
  });

  const hospitalCampinas = await prisma.user.upsert({
    where: { email: "santacasa@elodavida.demo" },
    update: {},
    create: {
      name: "Hospital Santa Casa Vida",
      email: "santacasa@elodavida.demo",
      passwordHash,
      role: "HOSPITAL",
      addressCity: "Campinas",
      addressState: "SP",
    },
  });

  // 2. Doadores de demonstração
  const donor1 = await prisma.user.upsert({
    where: { email: "doador@elodavida.demo" },
    update: {},
    create: {
      name: "Lucas Andrade",
      email: "doador@elodavida.demo",
      passwordHash,
      role: "DOADOR",
      bloodType: "O_NEG",
      age: 26,
      sex: "MALE",
      addressCity: "São Paulo",
      addressState: "SP",
      conditions: "Nenhuma restrição",
    },
  });

  const donor2 = await prisma.user.upsert({
    where: { email: "mariana@elodavida.demo" },
    update: {},
    create: {
      name: "Mariana Costa",
      email: "mariana@elodavida.demo",
      passwordHash,
      role: "DOADOR",
      bloodType: "A_POS",
      age: 29,
      sex: "FEMALE",
      addressCity: "Campinas",
      addressState: "SP",
      conditions: "Nenhuma",
    },
  });

  // Evitar duplicar campanhas/doações se o seed rodar mais de uma vez
  const existingCampaigns = await prisma.campaign.count();
  if (existingCampaigns > 0) {
    console.log("Banco já possui campanhas cadastradas. Seed concluído.");
    return;
  }

  // 3. Campanhas
  const campCritical = await prisma.campaign.create({
    data: {
      hospitalId: hospitalSP.id,
      requiredBloodType: "O_NEG",
      urgency: "CRITICAL",
      details:
        "Estoque de sangue O- em nível crítico para cirurgias de emergência e pronto-socorro. Sua doação hoje faz toda a diferença!",
      howToHelp:
        "Compareça das 7h30 às 17h com documento oficial com foto e alimentado.",
      city: "São Paulo",
      state: "SP",
      isActive: true,
    },
  });

  const campUrgent = await prisma.campaign.create({
    data: {
      hospitalId: hospitalCampinas.id,
      requiredBloodType: "A_POS",
      urgency: "URGENT",
      details:
        "Precisamos reforçar as bolsas de A+ para atendimentos oncológicos desta semana.",
      howToHelp: "Atendimento de segunda a sábado, das 8h às 16h.",
      city: "Campinas",
      state: "SP",
      isActive: true,
    },
  });

  const campNormal = await prisma.campaign.create({
    data: {
      hospitalId: hospitalSP.id,
      requiredBloodType: "ALL",
      urgency: "NORMAL",
      details:
        "Campanha de reposição mensal para manter todos os tipos sanguíneos em nível seguro.",
      howToHelp: "Estacionamento gratuito para doadores no local.",
      city: "São Paulo",
      state: "SP",
      isActive: true,
    },
  });

  await prisma.campaign.create({
    data: {
      hospitalId: hospitalCampinas.id,
      requiredBloodType: "B_NEG",
      urgency: "URGENT",
      details: "Campanha emergencial concluída com sucesso graças aos doadores!",
      city: "Campinas",
      state: "SP",
      isActive: false,
    },
  });

  // 4. Doações confirmadas (antigas, para o doador já estar liberado para doar novamente)
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 95);

  const oneHundredEightyDaysAgo = new Date();
  oneHundredEightyDaysAgo.setDate(oneHundredEightyDaysAgo.getDate() - 185);

  await prisma.donation.createMany({
    data: [
      {
        code: "ELO-9K4M-2P7X",
        donorId: donor1.id,
        campaignId: campCritical.id,
        hospitalId: hospitalSP.id,
        status: "CONFIRMED",
        confirmedAt: ninetyDaysAgo,
      },
      {
        code: "ELO-3V8N-5R2T",
        donorId: donor1.id,
        campaignId: campNormal.id,
        hospitalId: hospitalSP.id,
        status: "CONFIRMED",
        confirmedAt: oneHundredEightyDaysAgo,
      },
      {
        code: "ELO-7W2Q-8H5J",
        donorId: donor2.id,
        campaignId: campUrgent.id,
        hospitalId: hospitalCampinas.id,
        status: "PENDING",
      },
      {
        code: "ELO-4C6Z-9M3L",
        donorId: donor1.id,
        campaignId: campUrgent.id,
        hospitalId: hospitalCampinas.id,
        status: "PENDING",
      },
    ],
  });

  // 5. Conquistas desbloqueadas do doador 1
  await prisma.userAchievement.createMany({
    data: [
      { userId: donor1.id, badgeKey: "FIRST_DONATION" },
      { userId: donor1.id, badgeKey: "EMERGENCY_HERO" },
    ],
    skipDuplicates: true,
  });

  console.log("Seed concluído com sucesso!");
}

main()
  .catch((error) => {
    console.error("Erro no seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
