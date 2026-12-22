import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { HospitalPortalClient } from "@/components/hospital/hospital-portal-client";

export const metadata: Metadata = {
  title: "Painel da Instituição",
};

export default async function HospitalPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "HOSPITAL") redirect("/feed");

  const [hospitalUser, pendingDonations, campaigns, totalConfirmedCount] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { addressCity: true, addressState: true },
      }),
      prisma.donation.findMany({
        where: {
          hospitalId: session.user.id,
          status: "PENDING",
        },
        orderBy: { createdAt: "desc" },
        include: {
          donor: { select: { name: true, bloodType: true } },
          campaign: { select: { requiredBloodType: true } },
        },
      }),
      prisma.campaign.findMany({
        where: { hospitalId: session.user.id },
        orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
        include: {
          donations: { select: { status: true } },
        },
      }),
      prisma.donation.count({
        where: {
          hospitalId: session.user.id,
          status: "CONFIRMED",
        },
      }),
    ]);

  return (
    <HospitalPortalClient
      defaultCity={hospitalUser?.addressCity}
      defaultState={hospitalUser?.addressState}
      totalConfirmedCount={totalConfirmedCount}
      pendingDonations={pendingDonations.map((d) => ({
        id: d.id,
        code: d.code,
        donorName: d.donor.name,
        donorBloodType: d.donor.bloodType,
        campaignBloodType: d.campaign.requiredBloodType,
        createdAt: d.createdAt.toISOString(),
      }))}
      campaigns={campaigns.map((c) => ({
        id: c.id,
        requiredBloodType: c.requiredBloodType,
        urgency: c.urgency,
        details: c.details,
        howToHelp: c.howToHelp,
        city: c.city,
        state: c.state,
        isActive: c.isActive,
        createdAt: c.createdAt.toISOString(),
        pendingCount: c.donations.filter((d) => d.status === "PENDING").length,
        confirmedCount: c.donations.filter((d) => d.status === "CONFIRMED").length,
      }))}
    />
  );
}
