import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { CampaignFeedClient } from "@/components/feed/campaign-feed-client";

export const metadata: Metadata = {
  title: "Feed de Campanhas",
};

interface FeedPageProps {
  searchParams: Promise<{ acao?: string }>;
}

export default async function FeedPage({ searchParams }: FeedPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const params = await searchParams;

  const [currentUser, campaigns] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        role: true,
        bloodType: true,
        addressCity: true,
        addressState: true,
      },
    }),
    prisma.campaign.findMany({
      orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
      include: {
        hospital: { select: { name: true } },
        _count: {
          select: {
            donations: {
              where: { status: { not: "CANCELLED" } },
            },
          },
        },
      },
    }),
  ]);

  if (!currentUser) redirect("/login");

  const serializedCampaigns = campaigns.map((campaign) => ({
    id: campaign.id,
    hospitalName: campaign.hospital.name,
    requiredBloodType: campaign.requiredBloodType,
    urgency: campaign.urgency,
    details: campaign.details,
    howToHelp: campaign.howToHelp,
    city: campaign.city,
    state: campaign.state,
    isActive: campaign.isActive,
    donationsCount: campaign._count.donations,
    createdAt: campaign.createdAt.toISOString(),
  }));

  return (
    <CampaignFeedClient
      campaigns={serializedCampaigns}
      userRole={currentUser.role}
      donorBloodType={currentUser.bloodType}
      defaultCity={currentUser.addressCity}
      defaultState={currentUser.addressState}
      initialOpenCreate={params.acao === "criar"}
    />
  );
}
