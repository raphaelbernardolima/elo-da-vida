"use client";

import {
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Share2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { BloodType, CampaignUrgency, UserRole } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  formatBloodType,
  isDonorCompatibleWithCampaign,
} from "@/domain/blood-compatibility";
import { cn, formatTimeAgo } from "@/lib/formatters";

export interface CampaignItem {
  id: string;
  hospitalName: string;
  requiredBloodType: BloodType;
  urgency: CampaignUrgency;
  details: string;
  howToHelp: string | null;
  city: string | null;
  state: string | null;
  isActive: boolean;
  donationsCount: number;
  createdAt: string;
}

interface CampaignCardProps {
  campaign: CampaignItem;
  userRole: UserRole;
  donorBloodType?: BloodType | null;
  isCommitting?: boolean;
  onCommit: (campaign: CampaignItem) => void;
  onViewDetails: (campaign: CampaignItem) => void;
}

const URGENCY_META: Record<
  CampaignUrgency,
  { label: string; variant: "neutral" | "warning" | "danger" }
> = {
  NORMAL: { label: "Regular", variant: "neutral" },
  URGENT: { label: "Urgente", variant: "warning" },
  CRITICAL: { label: "Emergência", variant: "danger" },
};

export function CampaignCard({
  campaign,
  userRole,
  donorBloodType,
  isCommitting,
  onCommit,
  onViewDetails,
}: CampaignCardProps) {
  const locationText =
    [campaign.city, campaign.state].filter(Boolean).join(" - ") ||
    "Local não informado";
  const urgencyInfo = URGENCY_META[campaign.urgency];
  const isCritical = campaign.urgency === "CRITICAL" && campaign.isActive;
  const isCompatible =
    userRole === "DOADOR" &&
    donorBloodType &&
    isDonorCompatibleWithCampaign(donorBloodType, campaign.requiredBloodType);

  async function handleShare() {
    const shareText = `Campanha de doação de sangue (${formatBloodType(campaign.requiredBloodType)}) em ${campaign.hospitalName} (${locationText}): ${campaign.details}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Elo da Vida — ${campaign.hospitalName}`,
          text: shareText,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        toast.success("Informações da campanha copiadas para compartilhar!");
      }
    } catch {
      // Usuário cancelou o compartilhamento nativo
    }
  }

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        isCritical && "border-l-4 border-l-brand",
        !campaign.isActive && "opacity-75 grayscale-[65%]",
      )}
    >
      {!campaign.isActive && (
        <div className="pointer-events-none absolute top-5 right-5 rounded-lg border border-white/40 bg-neutral-800 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
          Encerrada
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            {isCritical && (
              <span
                title="Emergência crítica"
                className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand animate-pulse-soft"
              />
            )}
            <h2 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white">
              {campaign.hospitalName}
            </h2>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-neutral-600 dark:text-neutral-400">
            <MapPin className="h-4 w-4 text-brand" />
            {locationText}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {campaign.urgency !== "NORMAL" && (
            <Badge variant={urgencyInfo.variant}>
              <AlertTriangle className="h-3.5 w-3.5" />
              {urgencyInfo.label}
            </Badge>
          )}
          <Badge variant="brand" className="px-3.5 py-1 text-sm">
            {formatBloodType(campaign.requiredBloodType)}
          </Badge>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 whitespace-pre-line">
        {campaign.details}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {isCompatible && campaign.isActive && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Compatível com seu tipo ({formatBloodType(donorBloodType)})
          </span>
        )}

        <span className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
          <Users className="h-3.5 w-3.5 text-brand" />
          {campaign.donationsCount}{" "}
          {campaign.donationsCount === 1
            ? "doador engajado"
            : "doadores engajados"}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4 dark:border-neutral-800">
        <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
          <Clock className="h-3.5 w-3.5" />
          {formatTimeAgo(campaign.createdAt)}
        </span>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleShare}
            title="Compartilhar campanha"
          >
            <Share2 className="h-4 w-4" />
            <span className="hidden sm:inline">Compartilhar</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onViewDetails(campaign)}
          >
            Detalhes
          </Button>

          {userRole === "DOADOR" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!campaign.isActive}
              isLoading={isCommitting}
              onClick={() => onCommit(campaign)}
            >
              Vou Comparecer
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
