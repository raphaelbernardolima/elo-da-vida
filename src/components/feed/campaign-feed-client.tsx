"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Ticket, Copy, Check, MapPin, Droplet } from "lucide-react";
import type { BloodType, UserRole } from "@prisma/client";
import { CampaignCard, type CampaignItem } from "./campaign-card";
import { CreateCampaignModal } from "./create-campaign-modal";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { commitToCampaignAction } from "@/server/actions/donation.actions";
import {
  BLOOD_TYPE_LABELS,
  CAMPAIGN_BLOOD_TYPES,
  isDonorCompatibleWithCampaign,
} from "@/domain/blood-compatibility";
import { cn } from "@/lib/formatters";

interface CampaignFeedClientProps {
  campaigns: CampaignItem[];
  userRole: UserRole;
  donorBloodType?: BloodType | null;
  defaultCity?: string | null;
  defaultState?: string | null;
  initialOpenCreate?: boolean;
}

export function CampaignFeedClient({
  campaigns,
  userRole,
  donorBloodType,
  defaultCity,
  defaultState,
  initialOpenCreate = false,
}: CampaignFeedClientProps) {
  const router = useRouter();
  const [selectedBloodFilter, setSelectedBloodFilter] = React.useState<string>("TODOS");
  const [onlyCompatible, setOnlyCompatible] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(
    initialOpenCreate && userRole === "HOSPITAL",
  );
  const [detailsCampaign, setDetailsCampaign] = React.useState<CampaignItem | null>(null);
  const [committingId, setCommittingId] = React.useState<string | null>(null);
  const [ticketModal, setTicketModal] = React.useState<{
    code?: string;
    title: string;
    message: string;
    isError?: boolean;
  } | null>(null);
  const [copied, setCopied] = React.useState(false);

  const filteredCampaigns = React.useMemo(() => {
    return campaigns.filter((campaign) => {
      if (
        selectedBloodFilter !== "TODOS" &&
        campaign.requiredBloodType !== selectedBloodFilter
      ) {
        return false;
      }
      if (
        onlyCompatible &&
        userRole === "DOADOR" &&
        donorBloodType &&
        !isDonorCompatibleWithCampaign(donorBloodType, campaign.requiredBloodType)
      ) {
        return false;
      }
      return true;
    });
  }, [campaigns, selectedBloodFilter, onlyCompatible, userRole, donorBloodType]);

  async function handleCommit(campaign: CampaignItem) {
    setCommittingId(campaign.id);
    setCopied(false);

    try {
      const result = await commitToCampaignAction(campaign.id);
      if (!result.success || !result.data) {
        setTicketModal({
          title: "Não foi possível registrar",
          message: result.message ?? "Tente novamente mais tarde.",
          isError: true,
        });
        return;
      }

      setTicketModal({
        title: "Compromisso Registrado!",
        message:
          result.message ??
          "Apresente este código na recepção do hospital após a doação para validar e desbloquear conquistas.",
        code: result.data.code,
      });
      router.refresh();
    } catch {
      setTicketModal({
        title: "Erro",
        message: "Ocorreu um erro inesperado ao registrar seu compromisso.",
        isError: true,
      });
    } finally {
      setCommittingId(null);
    }
  }

  async function handleCopyCode(code: string) {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Feed */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">
            Campanhas de Doação
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Hospitais e hemocentros da sua região precisam da sua ajuda.
          </p>
        </div>

        {userRole === "HOSPITAL" && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Nova Campanha
          </Button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/75 p-3 shadow-xs ring-1 ring-black/5 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setSelectedBloodFilter("TODOS")}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
            selectedBloodFilter === "TODOS"
              ? "bg-brand text-white"
              : "bg-white text-neutral-700 hover:bg-neutral-100",
          )}
        >
          Todas
        </button>
        {CAMPAIGN_BLOOD_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setSelectedBloodFilter(type)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              selectedBloodFilter === type
                ? "bg-brand text-white"
                : "bg-white text-neutral-700 hover:bg-neutral-100",
            )}
          >
            {BLOOD_TYPE_LABELS[type]}
          </button>
        ))}

        {userRole === "DOADOR" && donorBloodType && (
          <label className="ml-auto flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyCompatible}
              onChange={(e) => setOnlyCompatible(e.target.checked)}
              className="h-4 w-4 accent-brand rounded"
            />
            Compatíveis com {BLOOD_TYPE_LABELS[donorBloodType]}
          </label>
        )}
      </div>

      {/* Lista de Campanhas */}
      {filteredCampaigns.length === 0 ? (
        <div className="rounded-2xl bg-white/85 p-12 text-center shadow-sm ring-1 ring-black/5">
          <Droplet className="mx-auto h-10 w-10 text-brand/40" />
          <h3 className="mt-3 text-lg font-bold text-neutral-900">
            Nenhuma campanha encontrada
          </h3>
          <p className="mt-1 text-sm text-neutral-600">
            {campaigns.length === 0
              ? "Ainda não há campanhas cadastradas. Assim que um hospital publicar, ela aparecerá aqui."
              : "Tente limpar os filtros de tipo sanguíneo para ver mais campanhas."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCampaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              userRole={userRole}
              donorBloodType={donorBloodType}
              isCommitting={committingId === campaign.id}
              onCommit={handleCommit}
              onViewDetails={setDetailsCampaign}
            />
          ))}
        </div>
      )}

      {/* Modal de criação (Hospital) */}
      {userRole === "HOSPITAL" && (
        <CreateCampaignModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          defaultCity={defaultCity}
          defaultState={defaultState}
        />
      )}

      {/* Modal de Detalhes */}
      <Modal
        open={Boolean(detailsCampaign)}
        onClose={() => setDetailsCampaign(null)}
        title={detailsCampaign?.hospitalName}
      >
        {detailsCampaign && (
          <div className="space-y-4 text-sm text-neutral-700">
            <p className="flex items-center gap-1.5 font-medium text-neutral-600">
              <MapPin className="h-4 w-4 text-brand" />
              {[detailsCampaign.city, detailsCampaign.state].filter(Boolean).join(" - ") ||
                "Local não informado"}
            </p>
            <hr className="border-neutral-100" />
            <div>
              <h3 className="font-bold text-neutral-900">Detalhes da Campanha</h3>
              <p className="mt-1 leading-relaxed whitespace-pre-line">
                {detailsCampaign.details}
              </p>
            </div>
            <div>
              <h3 className="font-bold text-neutral-900">Como Ajudar</h3>
              <p className="mt-1 leading-relaxed">
                {detailsCampaign.howToHelp ||
                  "Clique em 'Vou Comparecer' para gerar seu código de doação e apresente-o na recepção do hemocentro junto com um documento oficial com foto."}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal do Código de Doação */}
      <Modal
        open={Boolean(ticketModal)}
        onClose={() => setTicketModal(null)}
        className="text-center"
      >
        {ticketModal && (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <Ticket className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-bold text-neutral-900">
              {ticketModal.title}
            </h2>
            <p className="text-sm text-neutral-600">{ticketModal.message}</p>

            {ticketModal.code && (
              <div className="space-y-2">
                <div className="rounded-xl bg-neutral-100 px-4 py-3 font-mono text-2xl font-bold tracking-widest text-brand select-all">
                  {ticketModal.code}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopyCode(ticketModal.code!)}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copiar código
                    </>
                  )}
                </Button>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="button"
                className="w-full max-w-[200px]"
                onClick={() => setTicketModal(null)}
              >
                OK
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
