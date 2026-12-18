"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { BloodType, CampaignUrgency } from "@prisma/client";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCampaignAction } from "@/server/actions/campaign.actions";
import {
  BLOOD_TYPE_LABELS,
  CAMPAIGN_BLOOD_TYPES,
} from "@/domain/blood-compatibility";
import { BRAZILIAN_STATES } from "@/lib/formatters";

interface CreateCampaignModalProps {
  open: boolean;
  onClose: () => void;
  defaultCity?: string | null;
  defaultState?: string | null;
}

const selectClasses =
  "h-12 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100";

export function CreateCampaignModal({
  open,
  onClose,
  defaultCity,
  defaultState,
}: CreateCampaignModalProps) {
  const router = useRouter();
  const [requiredBloodType, setRequiredBloodType] = React.useState<BloodType>("ALL");
  const [urgency, setUrgency] = React.useState<CampaignUrgency>("NORMAL");
  const [details, setDetails] = React.useState("");
  const [howToHelp, setHowToHelp] = React.useState("");
  const [city, setCity] = React.useState(defaultCity ?? "");
  const [state, setState] = React.useState(defaultState ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    try {
      const result = await createCampaignAction({
        requiredBloodType,
        urgency,
        details,
        howToHelp,
        city,
        state,
      });

      if (!result.success) {
        const msg = result.message ?? "Erro ao publicar campanha.";
        setError(msg);
        toast.error(msg);
        return;
      }

      toast.success("Campanha publicada no feed!");
      setDetails("");
      setHowToHelp("");
      onClose();
      router.refresh();
    } catch {
      setError("Erro inesperado ao publicar campanha.");
      toast.error("Erro inesperado ao publicar campanha.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Criar Nova Campanha de Doação">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="required-blood-type"
              className="block text-sm font-semibold text-neutral-700 dark:text-neutral-200"
            >
              Tipo Sanguíneo
            </label>
            <select
              id="required-blood-type"
              value={requiredBloodType}
              onChange={(e) => setRequiredBloodType(e.target.value as BloodType)}
              className={selectClasses}
            >
              {CAMPAIGN_BLOOD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {BLOOD_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="campaign-urgency"
              className="block text-sm font-semibold text-neutral-700 dark:text-neutral-200"
            >
              Nível de Urgência
            </label>
            <select
              id="campaign-urgency"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as CampaignUrgency)}
              className={selectClasses}
            >
              <option value="NORMAL">Regular</option>
              <option value="URGENT">Urgente</option>
              <option value="CRITICAL">Emergência Crítica</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Cidade"
              placeholder="Ex: São Paulo"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="campaign-state"
              className="block text-sm font-semibold text-neutral-700 dark:text-neutral-200"
            >
              UF
            </label>
            <select
              id="campaign-state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className={selectClasses}
            >
              <option value="">--</option>
              {BRAZILIAN_STATES.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="campaign-details"
            className="block text-sm font-semibold text-neutral-700 dark:text-neutral-200"
          >
            Mensagem da Campanha
          </label>
          <textarea
            id="campaign-details"
            rows={4}
            required
            placeholder="Ex: Nossas reservas de sangue O- estão em nível crítico. Precisamos da sua ajuda!"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 bg-white p-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
          />
        </div>

        <Input
          label="Como ajudar / Horário de atendimento (opcional)"
          placeholder="Ex: Compareça das 8h às 17h com documento com foto"
          value={howToHelp}
          onChange={(e) => setHowToHelp(e.target.value)}
        />

        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isPending}>
            Publicar Campanha
          </Button>
        </div>
      </form>
    </Modal>
  );
}
