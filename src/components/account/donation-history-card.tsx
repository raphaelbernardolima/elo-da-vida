"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { History, CheckCircle2, Clock, XCircle } from "lucide-react";
import type { DonationStatus } from "@prisma/client";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cancelPendingDonationAction } from "@/server/actions/donation.actions";
import { formatDateBR } from "@/lib/formatters";

export interface DonationHistoryItem {
  id: string;
  code: string;
  status: DonationStatus;
  hospitalName: string;
  createdAt: string;
  confirmedAt: string | null;
}

interface DonationHistoryCardProps {
  donations: DonationHistoryItem[];
}

export function DonationHistoryCard({ donations }: DonationHistoryCardProps) {
  const router = useRouter();
  const [cancellingId, setCancellingId] = React.useState<string | null>(null);

  const pending = donations.filter((d) => d.status === "PENDING");
  const confirmed = donations.filter((d) => d.status === "CONFIRMED");

  async function handleCancel(donationId: string) {
    setCancellingId(donationId);
    try {
      await cancelPendingDonationAction(donationId);
      router.refresh();
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <Card className="col-span-full">
      <CardTitle className="mb-5 flex items-center gap-2">
        <History className="h-5 w-5 text-brand" />
        Histórico de Doações
      </CardTitle>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Pendentes */}
        <div className="space-y-3">
          <h3 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-neutral-500">
            <Clock className="h-4 w-4 text-amber-600" />
            Aguardando Confirmação ({pending.length})
          </h3>

          {pending.length === 0 ? (
            <p className="rounded-xl bg-neutral-50 p-4 text-sm text-neutral-500">
              Você não possui compromissos pendentes.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {pending.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-neutral-900">
                      {item.hospitalName}
                    </span>
                    <Badge variant="warning">Pendente</Badge>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-brand ring-1 ring-neutral-200 select-all">
                      {item.code}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      isLoading={cancellingId === item.id}
                      onClick={() => handleCancel(item.id)}
                      className="text-neutral-500 hover:text-red-600"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancelar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Confirmadas */}
        <div className="space-y-3">
          <h3 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-neutral-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Doações Confirmadas ({confirmed.length})
          </h3>

          {confirmed.length === 0 ? (
            <p className="rounded-xl bg-neutral-50 p-4 text-sm text-neutral-500">
              Seu histórico de doações confirmadas está vazio.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {confirmed.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-neutral-900">
                      {item.hospitalName}
                    </p>
                    <p className="text-xs text-neutral-500">
                      Código: <span className="font-mono">{item.code}</span>
                    </p>
                  </div>
                  <Badge variant="success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {item.confirmedAt ? formatDateBR(item.confirmedAt) : "Confirmada"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}
