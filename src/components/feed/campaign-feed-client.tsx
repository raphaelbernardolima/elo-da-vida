"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Ticket,
  Copy,
  Check,
  MapPin,
  Droplet,
  Search,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import type { BloodType, CampaignUrgency, UserRole } from "@prisma/client";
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
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedBloodFilter, setSelectedBloodFilter] = React.useState<string>("TODOS");
  const [urgencyFilter, setUrgencyFilter] = React.useState<"ALL" | CampaignUrgency>("ALL");
  const [onlyCompatible, setOnlyCompatible] = React.useState(false);
  const [onlyMyCity, setOnlyMyCity] = React.useState(false);
  const [showClosed, setShowClosed] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(
    initialOpenCreate && userRole === "HOSPITAL",
  );
  const [detailsCampaign, setDetailsCampaign] = React.useState<CampaignItem | null>(null);
  const [committingId, setCommittingId] = React.useState<string | null>(null);
  const [ticketModal, setTicketModal] = React.useState<{
    code?: string;
    hospitalName?: string;
    title: string;
    message: string;
    isError?: boolean;
  } | null>(null);
  const [copied, setCopied] = React.useState(false);

  const filteredCampaigns = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((campaign) => {
      if (!showClosed && !campaign.isActive) return false;
      if (
        selectedBloodFilter !== "TODOS" &&
        campaign.requiredBloodType !== selectedBloodFilter
      ) {
        return false;
      }
      if (urgencyFilter !== "ALL" && campaign.urgency !== urgencyFilter) {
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
      if (
        onlyMyCity &&
        defaultCity &&
        campaign.city?.trim().toLowerCase() !== defaultCity.trim().toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const haystack =
          `${campaign.hospitalName} ${campaign.city ?? ""} ${campaign.state ?? ""} ${campaign.details}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    campaigns,
    searchQuery,
    selectedBloodFilter,
    urgencyFilter,
    onlyCompatible,
    onlyMyCity,
    showClosed,
    userRole,
    donorBloodType,
    defaultCity,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedBloodFilter !== "TODOS" ||
    urgencyFilter !== "ALL" ||
    onlyCompatible ||
    onlyMyCity ||
    showClosed;

  function clearFilters() {
    setSearchQuery("");
    setSelectedBloodFilter("TODOS");
    setUrgencyFilter("ALL");
    setOnlyCompatible(false);
    setOnlyMyCity(false);
    setShowClosed(false);
  }

  async function handleCommit(campaign: CampaignItem) {
    setCommittingId(campaign.id);
    setCopied(false);

    try {
      const result = await commitToCampaignAction(campaign.id);
      if (!result.success || !result.data) {
        const msg = result.message ?? "Tente novamente mais tarde.";
        toast.error(msg);
        setTicketModal({
          title: "Não foi possível registrar",
          message: msg,
          isError: true,
        });
        return;
      }

      toast.success("Código de doação gerado!");
      setTicketModal({
        title: "Compromisso Registrado!",
        hospitalName: campaign.hospitalName,
        message:
          "Apresente o QR Code ou o código abaixo na recepção do hemocentro para validar sua doação.",
        code: result.data.code,
      });
      router.refresh();
    } catch {
      toast.error("Erro inesperado ao registrar compromisso.");
    } finally {
      setCommittingId(null);
    }
  }

  async function handleCopyCode(code: string) {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Código copiado!");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white">
            Campanhas de Doação
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Hospitais e hemocentros que precisam da sua ajuda agora.
          </p>
        </div>

        {userRole === "HOSPITAL" && (
          <Button onClick={() => setCreateOpen(true)} className="hidden sm:inline-flex">
            <Plus className="h-4 w-4" />
            Nova Campanha
          </Button>
        )}
      </div>

      {/* Banner de Perfil Incompleto para Doadores */}
      {userRole === "DOADOR" && !donorBloodType && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-brand/25 bg-brand/5 p-4 sm:flex-row sm:items-center dark:border-brand/35 dark:bg-brand/10">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-neutral-900 dark:text-white">
                Informe seu tipo sanguíneo
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-300">
                Complete seu perfil para destacarmos automaticamente as campanhas compatíveis com você.
              </p>
            </div>
          </div>
          <Link href="/conta" className="shrink-0">
            <Button size="sm" variant="primary">
              Completar Perfil
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Barra de Busca e Filtros */}
      <div className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white/85 p-4 shadow-xs backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/80">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              placeholder="Buscar por hospital, cidade ou mensagem..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full rounded-xl border border-neutral-200 bg-white pr-4 pl-10 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>

          <div className="flex items-center gap-2">
            {(
              [
                { value: "ALL", label: "Todas" },
                { value: "CRITICAL", label: "Emergência" },
                { value: "URGENT", label: "Urgente" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setUrgencyFilter(opt.value)}
                className={cn(
                  "h-11 rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer",
                  urgencyFilter === opt.value
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pills de Tipo Sanguíneo */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedBloodFilter("TODOS")}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
              selectedBloodFilter === "TODOS"
                ? "bg-brand text-white"
                : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300",
            )}
          >
            Todos
          </button>
          {CAMPAIGN_BLOOD_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedBloodFilter(type)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
                selectedBloodFilter === type
                  ? "bg-brand text-white"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300",
              )}
            >
              {BLOOD_TYPE_LABELS[type]}
            </button>
          ))}

          <div className="ml-auto flex flex-wrap items-center gap-4 pt-1 sm:pt-0">
            {userRole === "DOADOR" && donorBloodType && (
              <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyCompatible}
                  onChange={(e) => setOnlyCompatible(e.target.checked)}
                  className="h-4 w-4 rounded accent-brand"
                />
                Compatíveis ({BLOOD_TYPE_LABELS[donorBloodType]})
              </label>
            )}

            {defaultCity && (
              <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyMyCity}
                  onChange={(e) => setOnlyMyCity(e.target.checked)}
                  className="h-4 w-4 rounded accent-brand"
                />
                Em {defaultCity}
              </label>
            )}

            <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 dark:text-neutral-400 cursor-pointer">
              <input
                type="checkbox"
                checked={showClosed}
                onChange={(e) => setShowClosed(e.target.checked)}
                className="h-4 w-4 rounded accent-brand"
              />
              Ver encerradas
            </label>
          </div>
        </div>
      </div>

      {/* Lista de Campanhas */}
      {filteredCampaigns.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200/80 bg-white/85 p-12 text-center shadow-xs dark:border-neutral-800 dark:bg-neutral-900/80">
          <Droplet className="mx-auto h-10 w-10 text-brand/40" />
          <h3 className="mt-3 text-lg font-bold text-neutral-900 dark:text-white">
            Nenhuma campanha encontrada
          </h3>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {campaigns.length === 0
              ? "Ainda não há campanhas publicadas. Assim que um hemocentro criar uma, ela aparecerá aqui."
              : "Tente ajustar a busca ou limpar os filtros para ver mais campanhas."}
          </p>
          {campaigns.length > 0 && hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={clearFilters}
            >
              Limpar filtros
            </Button>
          )}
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

      {/* FAB Mobile para Hospitais */}
      {userRole === "HOSPITAL" && (
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          aria-label="Criar nova campanha"
          className="fixed right-5 bottom-20 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/35 transition-transform active:scale-95 sm:hidden cursor-pointer"
        >
          <Plus className="h-6 w-6" />
        </button>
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
          <div className="space-y-4 text-sm text-neutral-700 dark:text-neutral-300">
            <p className="flex items-center gap-1.5 font-medium text-neutral-600 dark:text-neutral-400">
              <MapPin className="h-4 w-4 text-brand" />
              {[detailsCampaign.city, detailsCampaign.state]
                .filter(Boolean)
                .join(" - ") || "Local não informado"}
            </p>
            <hr className="border-neutral-200 dark:border-neutral-800" />
            <div>
              <h3 className="font-bold text-neutral-900 dark:text-white">
                Detalhes da Campanha
              </h3>
              <p className="mt-1 leading-relaxed whitespace-pre-line">
                {detailsCampaign.details}
              </p>
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 dark:text-white">
                Como Ajudar
              </h3>
              <p className="mt-1 leading-relaxed">
                {detailsCampaign.howToHelp ||
                  "Clique em 'Vou Comparecer' para gerar seu código e QR Code de doação e apresente na recepção do hemocentro junto com um documento oficial com foto."}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal do Ticket de Doação com QR Code */}
      <Modal
        open={Boolean(ticketModal)}
        onClose={() => setTicketModal(null)}
        className="text-center"
      >
        {ticketModal && (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand dark:bg-brand/20">
              <Ticket className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                {ticketModal.title}
              </h2>
              {ticketModal.hospitalName && (
                <p className="mt-0.5 text-xs font-semibold text-brand">
                  {ticketModal.hospitalName}
                </p>
              )}
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {ticketModal.message}
            </p>

            {ticketModal.code && (
              <div className="space-y-3 pt-1">
                <div className="mx-auto inline-flex rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs">
                  <QRCodeSVG
                    value={ticketModal.code}
                    size={148}
                    fgColor="#171717"
                    bgColor="#FFFFFF"
                    level="M"
                  />
                </div>

                <div className="rounded-xl bg-neutral-100 px-4 py-3 font-mono text-2xl font-bold tracking-widest text-brand select-all dark:bg-neutral-800">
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
                Concluir
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
