"use client";

import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, Droplet } from "lucide-react";
import {
  BLOOD_TYPE_LABELS,
  DONOR_BLOOD_TYPES,
  getCompatibleDonors,
  getCompatibleRecipients,
  type DonorBloodType,
} from "@/domain/blood-compatibility";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/formatters";

interface BloodCompatibilityExplorerProps {
  initialType?: DonorBloodType;
  compact?: boolean;
}

export function BloodCompatibilityExplorer({
  initialType = "O_NEG",
  compact = false,
}: BloodCompatibilityExplorerProps) {
  const [selected, setSelected] = React.useState<DonorBloodType>(initialType);

  const canDonateTo = getCompatibleRecipients(selected);
  const canReceiveFrom = getCompatibleDonors(selected);

  return (
    <Card className={cn(compact ? "p-5" : "p-6 sm:p-8")}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-neutral-900 dark:text-white">
              <Droplet className="h-5 w-5 fill-brand text-brand" />
              Compatibilidade Sanguínea
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
              Selecione um tipo sanguíneo para ver quem ele pode salvar.
            </p>
          </div>
          {selected === "O_NEG" && (
            <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand dark:bg-brand/20">
              Doador Universal
            </span>
          )}
          {selected === "AB_POS" && (
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              Receptor Universal
            </span>
          )}
        </div>

        {/* Botões de seleção */}
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {DONOR_BLOOD_TYPES.map((type) => {
            const isSelected = type === selected;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelected(type)}
                className={cn(
                  "flex h-11 items-center justify-center rounded-xl text-sm font-bold transition-all cursor-pointer",
                  isSelected
                    ? "bg-brand text-white shadow-md shadow-brand/30 scale-[1.03]"
                    : "border border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-brand/40 hover:text-brand dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300",
                )}
              >
                {BLOOD_TYPE_LABELS[type]}
              </button>
            );
          })}
        </div>

        {/* Resultados */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-brand/20 bg-brand/5 p-4 dark:border-brand/30 dark:bg-brand/10">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
              <ArrowUpRight className="h-4 w-4" />
              {BLOOD_TYPE_LABELS[selected]} pode doar para ({canDonateTo.length})
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {canDonateTo.map((type) => (
                <span
                  key={type}
                  className="rounded-lg bg-brand px-2.5 py-1 text-xs font-bold text-white shadow-2xs"
                >
                  {BLOOD_TYPE_LABELS[type]}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <ArrowDownLeft className="h-4 w-4" />
              {BLOOD_TYPE_LABELS[selected]} pode receber de ({canReceiveFrom.length})
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {canReceiveFrom.map((type) => (
                <span
                  key={type}
                  className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow-2xs dark:bg-emerald-500"
                >
                  {BLOOD_TYPE_LABELS[type]}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
