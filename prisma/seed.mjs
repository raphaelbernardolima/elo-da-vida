import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

async function main() {
  console.log("Iniciando seed completo do Elo da Vida...");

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

  const hospitalRJ = await prisma.user.upsert({
    where: { email: "hemorio@elodavida.demo" },
    update: {},
    create: {
      name: "Instituto Estadual de Hematologia",
      email: "hemorio@elodavida.demo",
      passwordHash,
      role: "HOSPITAL",
      addressCity: "Rio de Janeiro",
      addressState: "RJ",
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

  const donor3 = await prisma.user.upsert({
    where: { email: "rafael@elodavida.demo" },
    update: {},
    create: {
      name: "Rafael Oliveira",
      email: "rafael@elodavida.demo",
      passwordHash,
      role: "DOADOR",
      bloodType: "B_POS",
      age: 34,
      sex: "MALE",
      addressCity: "Rio de Janeiro",
      addressState: "RJ",
      conditions: "Doador frequente",
    },
  });

  // Garante campanhas e doações de demonstração se o banco ainda tiver poucas
  const existingCampaigns = await prisma.campaign.count();
  if (existingCampaigns >= 6) {
    console.log("Banco já possui dataset completo. Seed concluído.");
    return;
  }

  // 3. Campanhas adicionais (se já existiam 4 do seed anterior, adiciona só as novas)
  if (existingCampaigns === 0) {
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

    await prisma.donation.createMany({
      data: [
        {
          code: "ELO-9K4M-2P7X",
          donorId: donor1.id,
          campaignId: campCritical.id,
          hospitalId: hospitalSP.id,
          status: "CONFIRMED",
          confirmedAt: daysAgo(95),
        },
        {
          code: "ELO-3V8N-5R2T",
          donorId: donor1.id,
          campaignId: campNormal.id,
          hospitalId: hospitalSP.id,
          status: "CONFIRMED",
          confirmedAt: daysAgo(185),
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
      skipDuplicates: true,
    });
  }

  // Campanhas extras (RJ + AB-)
  const campRJ = await prisma.campaign.create({
    data: {
      hospitalId: hospitalRJ.id,
      requiredBloodType: "B_POS",
      urgency: "CRITICAL",
      details:
        "Necessidade imediata de doadores B+ e O- para o centro cirúrgico e UTI neonatal.",
      howToHelp: "Atendimento prioritário para doadores com código Elo da Vida.",
      city: "Rio de Janeiro",
      state: "RJ",
      isActive: true,
    },
  });

  await prisma.campaign.create({
    data: {
      hospitalId: hospitalSP.id,
      requiredBloodType: "AB_NEG",
      urgency: "URGENT",
      details:
        "Estoque reduzido de AB-. Se você é AB- ou A-/B-/O-, sua doação é essencial!",
      howToHelp: "Aberto hoje até as 18h.",
      city: "São Paulo",
      state: "SP",
      isActive: true,
    },
  });

  // Doações do Rafael (5 doações confirmadas -> Elo Forte + Herói de Emergência)
  await prisma.donation.createMany({
    data: [
      {
        code: "ELO-2A5D-7G9K",
        donorId: donor3.id,
        campaignId: campRJ.id,
        hospitalId: hospitalRJ.id,
        status: "CONFIRMED",
        confirmedAt: daysAgo(15), // Em período de descanso (45 dias restantes)
      },
      {
        code: "ELO-6H8J-3L4P",
        donorId: donor3.id,
        campaignId: campRJ.id,
        hospitalId: hospitalRJ.id,
        status: "CONFIRMED",
        confirmedAt: daysAgo(85),
      },
      {
        code: "ELO-5M2N-8Q1W",
        donorId: donor3.id,
        campaignId: campRJ.id,
        hospitalId: hospitalRJ.id,
        status: "CONFIRMED",
        confirmedAt: daysAgo(160),
      },
      {
        code: "ELO-8R4T-2Y6U",
        donorId: donor3.id,
        campaignId: campRJ.id,
        hospitalId: hospitalRJ.id,
        status: "CONFIRMED",
        confirmedAt: daysAgo(240),
      },
      {
        code: "ELO-9Z3X-5C7V",
        donorId: donor3.id,
        campaignId: campRJ.id,
        hospitalId: hospitalRJ.id,
        status: "CONFIRMED",
        confirmedAt: daysAgo(320),
      },
    ],
    skipDuplicates: true,
  });

  // Conquistas
  await prisma.userAchievement.createMany({
    data: [
      { userId: donor1.id, badgeKey: "FIRST_DONATION" },
      { userId: donor1.id, badgeKey: "EMERGENCY_HERO" },
      { userId: donor3.id, badgeKey: "FIRST_DONATION" },
      { userId: donor3.id, badgeKey: "FIVE_DONATIONS" },
      { userId: donor3.id, badgeKey: "EMERGENCY_HERO" },
    ],
    skipDuplicates: true,
  });

  console.log("Seed completo concluído com sucesso!");
}

main()
  .catch((error) => {
    console.error("Erro no seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
