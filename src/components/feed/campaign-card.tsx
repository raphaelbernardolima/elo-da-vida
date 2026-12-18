"use client";

import { MapPin, Clock, AlertTriangle, CheckCircle2 } from "lucide-react";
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
  const locationText = [campaign.city, campaign.state].filter(Boolean).join(" - ") || "Local não informado";
  const urgencyInfo = URGENCY_META[campaign.urgency];
  const isCompatible =
    userRole === "DOADOR" &&
    donorBloodType &&
    isDonorCompatibleWithCampaign(donorBloodType, campaign.requiredBloodType);

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg",
        !campaign.isActive && "opacity-75 grayscale-[70%]",
      )}
    >
      {!campaign.isActive && (
        <div className="pointer-events-none absolute top-5 right-5 rounded-lg border-2 border-white bg-brand px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md">
          Encerrada
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-neutral-900">
            {campaign.hospitalName}
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-neutral-600">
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
          <Badge variant="brand" className="text-sm px-3.5 py-1">
            {formatBloodType(campaign.requiredBloodType)}
          </Badge>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-neutral-700 whitespace-pre-line">
        {campaign.details}
      </p>

      {isCompatible && campaign.isActive && (
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Seu tipo sanguíneo ({formatBloodType(donorBloodType)}) é compatível
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
        <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
          <Clock className="h-3.5 w-3.5" />
          {formatTimeAgo(campaign.createdAt)}
        </span>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onViewDetails(campaign)}
          >
            Ver detalhes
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
