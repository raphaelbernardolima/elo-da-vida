"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  QrCode,
  Megaphone,
  Power,
  Clock,
  Users,
} from "lucide-react";
import type { BloodType, CampaignUrgency } from "@prisma/client";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { confirmDonationByCodeAction } from "@/server/actions/donation.actions";
import { toggleCampaignStatusAction } from "@/server/actions/campaign.actions";
import { formatBloodType } from "@/domain/blood-compatibility";
import { formatDateBR, formatTimeAgo } from "@/lib/formatters";

export interface HospitalPendingDonation {
  id: string;
  code: string;
  donorName: string;
  donorBloodType: BloodType | null;
  campaignBloodType: BloodType;
  createdAt: string;
}

export interface HospitalCampaignSummary {
  id: string;
  requiredBloodType: BloodType;
  urgency: CampaignUrgency;
  details: string;
  isActive: boolean;
  createdAt: string;
  pendingCount: number;
  confirmedCount: number;
}

interface HospitalPortalClientProps {
  pendingDonations: HospitalPendingDonation[];
  campaigns: HospitalCampaignSummary[];
  totalConfirmedCount: number;
}

export function HospitalPortalClient({
  pendingDonations,
  campaigns,
  totalConfirmedCount,
}: HospitalPortalClientProps) {
  const router = useRouter();
  const [codeInput, setCodeInput] = React.useState("");
  const [validating, setValidating] = React.useState(false);
  const [confirmingCode, setConfirmingCode] = React.useState<string | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function confirmCode(rawCode: string, fromList = false) {
    setFeedback(null);
    if (fromList) {
      setConfirmingCode(rawCode);
    } else {
      setValidating(true);
    }

    try {
      const result = await confirmDonationByCodeAction(rawCode);
      if (!result.success) {
        setFeedback({
          type: "error",
          text: result.message ?? "Não foi possível validar o código.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: result.message ?? "Doação confirmada com sucesso!",
      });
      if (!fromList) setCodeInput("");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Erro inesperado ao confirmar doação.",
      });
    } finally {
      setValidating(false);
      setConfirmingCode(null);
    }
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!codeInput.trim()) return;
    await confirmCode(codeInput, false);
  }

  async function handleToggleCampaign(campaignId: string) {
    setTogglingId(campaignId);
    try {
      await toggleCampaignStatusAction(campaignId);
      router.refresh();
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">
          Painel da Instituição
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Valide códigos de doadores que compareceram e acompanhe suas campanhas.
        </p>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Compromissos Pendentes
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-600">
            {pendingDonations.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Doações Confirmadas
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-700">
            {totalConfirmedCount}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Campanhas Ativas
          </p>
          <p className="mt-1 text-3xl font-bold text-brand">
            {campaigns.filter((c) => c.isActive).length}
          </p>
        </Card>
      </div>

      {/* Validar código manualmente */}
      <Card>
        <CardTitle className="mb-3 flex items-center gap-2">
          <QrCode className="h-5 w-5 text-brand" />
          Validar Código de Doação
        </CardTitle>
        <p className="mb-4 text-sm text-neutral-600">
          Digite o código apresentado pelo doador na recepção (ex:{" "}
          <span className="font-mono font-semibold text-neutral-800">
            ELO-7K9P-2M4X
          </span>
          ) para confirmar a doação e liberar suas conquistas.
        </p>

        <form
          onSubmit={handleFormSubmit}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <Input
            placeholder="ELO-XXXX-XXXX"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            className="font-mono uppercase tracking-widest"
          />
          <Button
            type="submit"
            size="lg"
            isLoading={validating}
            className="shrink-0"
          >
            <CheckCircle2 className="h-4 w-4" />
            Confirmar Doação
          </Button>
        </form>

        {feedback && (
          <div
            className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-red-50 text-red-700 ring-1 ring-red-200"
            }`}
          >
            {feedback.text}
          </div>
        )}
      </Card>

      {/* Lista de compromissos pendentes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-brand" />
            Doadores Aguardando Confirmação ({pendingDonations.length})
          </CardTitle>
        </CardHeader>

        {pendingDonations.length === 0 ? (
          <p className="rounded-xl bg-neutral-50 p-5 text-sm text-neutral-500">
            Nenhum compromisso pendente no momento.
          </p>
        ) : (
          <div className="space-y-3">
            {pendingDonations.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-neutral-900">
                      {item.donorName}
                    </span>
                    <Badge variant="brand">
                      Doador: {formatBloodType(item.donorBloodType)}
                    </Badge>
                    <Badge variant="neutral">
                      Campanha: {formatBloodType(item.campaignBloodType)}
                    </Badge>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                    <span className="font-mono font-bold text-brand">
                      {item.code}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      Gerado em {formatDateBR(item.createdAt)}
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  isLoading={confirmingCode === item.code}
                  onClick={() => confirmCode(item.code, true)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirmar
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Gerenciamento de campanhas da instituição */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-brand" />
            Suas Campanhas ({campaigns.length})
          </CardTitle>
        </CardHeader>

        {campaigns.length === 0 ? (
          <p className="rounded-xl bg-neutral-50 p-5 text-sm text-neutral-500">
            Você ainda não publicou nenhuma campanha. Crie uma no Feed!
          </p>
        ) : (
          <div className="space-y-3">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="brand">
                      {formatBloodType(campaign.requiredBloodType)}
                    </Badge>
                    <Badge variant={campaign.isActive ? "success" : "neutral"}>
                      {campaign.isActive ? "Ativa" : "Encerrada"}
                    </Badge>
                    <span className="text-xs text-neutral-500">
                      {formatTimeAgo(campaign.createdAt)}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm text-neutral-700">
                    {campaign.details}
                  </p>
                  <p className="text-xs font-medium text-neutral-500">
                    {campaign.confirmedCount} confirmadas • {campaign.pendingCount} pendentes
                  </p>
                </div>

                <Button
                  type="button"
                  variant={campaign.isActive ? "outline" : "secondary"}
                  size="sm"
                  isLoading={togglingId === campaign.id}
                  onClick={() => handleToggleCampaign(campaign.id)}
                  className="shrink-0"
                >
                  <Power className="h-4 w-4" />
                  {campaign.isActive ? "Encerrar" : "Reativar"}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
