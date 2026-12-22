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
  Search,
  Plus,
  TrendingUp,
  Pencil,
  Trash2,
  ClipboardPaste,
} from "lucide-react";
import { toast } from "sonner";
import type { BloodType } from "@prisma/client";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  CreateCampaignModal,
  type EditableCampaignData,
} from "@/components/feed/create-campaign-modal";
import { confirmDonationByCodeAction } from "@/server/actions/donation.actions";
import {
  deleteCampaignAction,
  toggleCampaignStatusAction,
} from "@/server/actions/campaign.actions";
import { formatBloodType } from "@/domain/blood-compatibility";
import { cn, formatDateBR, formatTimeAgo } from "@/lib/formatters";

export interface HospitalPendingDonation {
  id: string;
  code: string;
  donorName: string;
  donorBloodType: BloodType | null;
  campaignBloodType: BloodType;
  createdAt: string;
}

export interface HospitalCampaignSummary extends EditableCampaignData {
  isActive: boolean;
  createdAt: string;
  pendingCount: number;
  confirmedCount: number;
}

interface HospitalPortalClientProps {
  pendingDonations: HospitalPendingDonation[];
  campaigns: HospitalCampaignSummary[];
  totalConfirmedCount: number;
  defaultCity?: string | null;
  defaultState?: string | null;
}

export function HospitalPortalClient({
  pendingDonations,
  campaigns,
  totalConfirmedCount,
  defaultCity,
  defaultState,
}: HospitalPortalClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<"queue" | "campaigns">("queue");
  const [codeInput, setCodeInput] = React.useState("");
  const [queueSearch, setQueueSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editingCampaign, setEditingCampaign] =
    React.useState<EditableCampaignData | null>(null);
  const [confirmTarget, setConfirmTarget] = React.useState<{
    type: "close" | "delete";
    campaign: HospitalCampaignSummary;
  } | null>(null);
  const [validating, setValidating] = React.useState(false);
  const [confirmingCode, setConfirmingCode] = React.useState<string | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [isConfirmActionLoading, setIsConfirmActionLoading] = React.useState(false);

  const totalCommitments = totalConfirmedCount + pendingDonations.length;
  const attendanceRate =
    totalCommitments > 0
      ? Math.round((totalConfirmedCount / totalCommitments) * 100)
      : 0;

  const filteredPending = React.useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    if (!q) return pendingDonations;
    return pendingDonations.filter(
      (item) =>
        item.donorName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q),
    );
  }, [pendingDonations, queueSearch]);

  async function confirmCode(rawCode: string, fromList = false) {
    if (fromList) {
      setConfirmingCode(rawCode);
    } else {
      setValidating(true);
    }

    try {
      const result = await confirmDonationByCodeAction(rawCode);
      if (!result.success) {
        toast.error(result.message ?? "Não foi possível validar o código.");
        return;
      }

      toast.success(result.message ?? "Doação confirmada com sucesso!");
      if (!fromList) setCodeInput("");
      router.refresh();
    } catch {
      toast.error("Erro inesperado ao confirmar doação.");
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

  async function handlePasteCode() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.info("A área de transferência está vazia.");
        return;
      }
      setCodeInput(text.trim().toUpperCase());
      toast.success("Código colado!");
    } catch {
      toast.error("Não foi possível acessar a área de transferência.");
    }
  }

  async function handleToggleCampaign(campaign: HospitalCampaignSummary) {
    if (campaign.isActive) {
      setConfirmTarget({ type: "close", campaign });
      return;
    }

    setTogglingId(campaign.id);
    try {
      const result = await toggleCampaignStatusAction(campaign.id);
      if (result.success) {
        toast.success(result.message ?? "Campanha reativada.");
        router.refresh();
      } else {
        toast.error(result.message ?? "Erro ao reativar campanha.");
      }
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmedAction() {
    if (!confirmTarget) return;
    setIsConfirmActionLoading(true);
    try {
      const result =
        confirmTarget.type === "close"
          ? await toggleCampaignStatusAction(confirmTarget.campaign.id)
          : await deleteCampaignAction(confirmTarget.campaign.id);

      if (result.success) {
        toast.success(result.message ?? "Ação concluída.");
        setConfirmTarget(null);
        router.refresh();
      } else {
        toast.error(result.message ?? "Não foi possível concluir a ação.");
      }
    } catch {
      toast.error("Erro inesperado ao executar ação.");
    } finally {
      setIsConfirmActionLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white">
            Painel da Instituição
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Valide códigos de doadores na recepção e gerencie suas campanhas.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingCampaign(null);
            setCreateOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Nova Campanha
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Pendentes
            </span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400">
            {pendingDonations.length}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Confirmadas
            </span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {totalConfirmedCount}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-brand">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Campanhas Ativas
            </span>
            <Megaphone className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-brand">
            {campaigns.filter((c) => c.isActive).length}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-sky-600 dark:text-sky-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Comparecimento
            </span>
            <TrendingUp className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-neutral-900 dark:text-white">
            {attendanceRate}%
          </p>
        </Card>
      </div>

      {/* Navegação por Abas */}
      <div className="inline-flex rounded-2xl border border-neutral-200/80 bg-white/80 p-1.5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-900/80">
        <button
          type="button"
          onClick={() => setActiveTab("queue")}
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer",
            activeTab === "queue"
              ? "bg-brand text-white shadow-xs"
              : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
          )}
        >
          <QrCode className="h-4 w-4" />
          Validar & Fila ({pendingDonations.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("campaigns")}
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer",
            activeTab === "campaigns"
              ? "bg-brand text-white shadow-xs"
              : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white",
          )}
        >
          <Megaphone className="h-4 w-4" />
          Minhas Campanhas ({campaigns.length})
        </button>
      </div>

      {activeTab === "queue" ? (
        <div className="space-y-6">
          {/* Validar código manualmente */}
          <Card>
            <CardTitle className="mb-2 flex items-center gap-2">
              <QrCode className="h-5 w-5 text-brand" />
              Validar Código de Doação
            </CardTitle>
            <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
              Digite ou cole o código apresentado pelo doador na recepção (ex:{" "}
              <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">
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
                rightElement={
                  <button
                    type="button"
                    onClick={handlePasteCode}
                    title="Colar código"
                    aria-label="Colar código da área de transferência"
                    className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
                  >
                    <ClipboardPaste className="h-4 w-4" />
                  </button>
                }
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
          </Card>

          {/* Lista de compromissos pendentes */}
          <Card>
            <CardHeader className="flex-col sm:flex-row sm:items-center">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-brand" />
                Fila de Doadores ({filteredPending.length})
              </CardTitle>

              {pendingDonations.length > 0 && (
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="search"
                    placeholder="Filtrar por nome ou código..."
                    value={queueSearch}
                    onChange={(e) => setQueueSearch(e.target.value)}
                    className="h-10 w-full rounded-xl border border-neutral-200 bg-white pr-3 pl-9 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
                  />
                </div>
              )}
            </CardHeader>

            {filteredPending.length === 0 ? (
              <div className="rounded-xl bg-neutral-50 p-6 text-center dark:bg-neutral-950/60">
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  {pendingDonations.length === 0
                    ? "Nenhum compromisso pendente no momento."
                    : "Nenhum doador encontrado com esse filtro."}
                </p>
                {pendingDonations.length > 0 && queueSearch && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => setQueueSearch("")}
                  >
                    Limpar busca
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPending.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-950/60 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-neutral-900 dark:text-white">
                          {item.donorName}
                        </span>
                        <Badge variant="brand">
                          Doador: {formatBloodType(item.donorBloodType)}
                        </Badge>
                        <Badge variant="neutral">
                          Campanha: {formatBloodType(item.campaignBloodType)}
                        </Badge>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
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
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-brand" />
              Suas Campanhas ({campaigns.length})
            </CardTitle>
          </CardHeader>

          {campaigns.length === 0 ? (
            <div className="rounded-xl bg-neutral-50 p-8 text-center dark:bg-neutral-950/60">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Você ainda não publicou nenhuma campanha.
              </p>
              <Button
                size="sm"
                className="mt-4"
                onClick={() => {
                  setEditingCampaign(null);
                  setCreateOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Criar primeira campanha
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="brand">
                        {formatBloodType(campaign.requiredBloodType)}
                      </Badge>
                      <Badge variant={campaign.isActive ? "success" : "neutral"}>
                        {campaign.isActive ? "Ativa" : "Encerrada"}
                      </Badge>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        {formatTimeAgo(campaign.createdAt)}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm text-neutral-700 dark:text-neutral-300">
                      {campaign.details}
                    </p>
                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                      {campaign.confirmedCount} confirmadas • {campaign.pendingCount}{" "}
                      pendentes
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      title="Editar campanha"
                      aria-label="Editar campanha"
                      onClick={() => {
                        setEditingCampaign({
                          id: campaign.id,
                          requiredBloodType: campaign.requiredBloodType,
                          urgency: campaign.urgency,
                          details: campaign.details,
                          howToHelp: campaign.howToHelp,
                          city: campaign.city,
                          state: campaign.state,
                        });
                        setCreateOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>

                    <Button
                      type="button"
                      variant={campaign.isActive ? "outline" : "secondary"}
                      size="sm"
                      isLoading={togglingId === campaign.id}
                      onClick={() => handleToggleCampaign(campaign)}
                    >
                      <Power className="h-4 w-4" />
                      {campaign.isActive ? "Encerrar" : "Reativar"}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      title="Excluir campanha"
                      aria-label="Excluir campanha"
                      className="text-neutral-400 hover:text-red-600 dark:hover:text-red-400"
                      onClick={() =>
                        setConfirmTarget({ type: "delete", campaign })
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <CreateCampaignModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setEditingCampaign(null);
        }}
        defaultCity={defaultCity}
        defaultState={defaultState}
        campaign={editingCampaign}
      />

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleConfirmedAction}
        isLoading={isConfirmActionLoading}
        variant="danger"
        title={
          confirmTarget?.type === "delete"
            ? "Excluir campanha permanentemente?"
            : "Encerrar esta campanha?"
        }
        description={
          confirmTarget?.type === "delete"
            ? "Esta ação removerá a campanha e todos os compromissos vinculados a ela. Não é possível desfazer."
            : "Os doadores não poderão gerar novos códigos para esta campanha enquanto ela estiver encerrada. Você pode reativá-la depois."
        }
        confirmLabel={
          confirmTarget?.type === "delete"
            ? "Sim, excluir"
            : "Sim, encerrar"
        }
      />
    </div>
  );
}
