"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { History, CheckCircle2, Clock, XCircle, QrCode, Copy, ArrowRight } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import type { DonationStatus } from "@prisma/client";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
  const [confirmCancelItem, setConfirmCancelItem] =
    React.useState<DonationHistoryItem | null>(null);
  const [qrItem, setQrItem] = React.useState<DonationHistoryItem | null>(null);

  const pending = donations.filter((d) => d.status === "PENDING");
  const confirmed = donations.filter((d) => d.status === "CONFIRMED");

  async function handleConfirmCancel() {
    if (!confirmCancelItem) return;
    setCancellingId(confirmCancelItem.id);
    try {
      const result = await cancelPendingDonationAction(confirmCancelItem.id);
      if (result.success) {
        toast.success("Compromisso cancelado.");
        setConfirmCancelItem(null);
        router.refresh();
      } else {
        toast.error(result.message ?? "Erro ao cancelar.");
      }
    } finally {
      setCancellingId(null);
    }
  }

  async function handleCopy(code: string) {
    await navigator.clipboard.writeText(code);
    toast.success("Código copiado!");
  }

  return (
    <>
      <Card className="col-span-full">
        <CardTitle className="mb-5 flex items-center gap-2">
          <History className="h-5 w-5 text-brand" />
          Histórico de Doações
        </CardTitle>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Pendentes */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              <Clock className="h-4 w-4 text-amber-500" />
              Aguardando Confirmação ({pending.length})
            </h3>

            {pending.length === 0 ? (
              <div className="rounded-xl bg-neutral-50 p-4 text-sm text-neutral-500 dark:bg-neutral-950/60 dark:text-neutral-400">
                <p>Você não possui compromissos pendentes.</p>
                <Link
                  href="/feed"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  Explorar campanhas
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {pending.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-500/25 dark:bg-amber-500/10"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-neutral-900 dark:text-white">
                        {item.hospitalName}
                      </span>
                      <Badge variant="warning">Pendente</Badge>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-brand ring-1 ring-neutral-200 select-all dark:bg-neutral-900 dark:ring-neutral-700">
                        {item.code}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setQrItem(item)}
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          QR Code
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          title="Cancelar compromisso"
                          aria-label="Cancelar compromisso"
                          isLoading={cancellingId === item.id}
                          onClick={() => setConfirmCancelItem(item)}
                          className="text-neutral-500 hover:text-red-600"
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Confirmadas */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Doações Confirmadas ({confirmed.length})
            </h3>

            {confirmed.length === 0 ? (
              <p className="rounded-xl bg-neutral-50 p-4 text-sm text-neutral-500 dark:bg-neutral-950/60 dark:text-neutral-400">
                Seu histórico de doações confirmadas está vazio.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {confirmed.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10"
                  >
                    <div>
                      <p className="text-sm font-bold text-neutral-900 dark:text-white">
                        {item.hospitalName}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Código: <span className="font-mono">{item.code}</span>
                      </p>
                    </div>
                    <Badge variant="success">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item.confirmedAt
                        ? formatDateBR(item.confirmedAt)
                        : "Confirmada"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Card>

      {/* Modal de QR Code do compromisso pendente */}
      <Modal
        open={Boolean(qrItem)}
        onClose={() => setQrItem(null)}
        className="text-center"
      >
        {qrItem && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                {qrItem.hospitalName}
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                Apresente este QR Code ou código na recepção do hemocentro
              </p>
            </div>
            <div className="mx-auto inline-flex rounded-2xl border border-neutral-200 bg-white p-4">
              <QRCodeSVG value={qrItem.code} size={160} level="M" />
            </div>
            <div className="rounded-xl bg-neutral-100 px-4 py-3 font-mono text-2xl font-bold tracking-widest text-brand dark:bg-neutral-800">
              {qrItem.code}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleCopy(qrItem.code)}
            >
              <Copy className="h-4 w-4" />
              Copiar código
            </Button>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmCancelItem)}
        onClose={() => setConfirmCancelItem(null)}
        onConfirm={handleConfirmCancel}
        isLoading={Boolean(cancellingId)}
        variant="danger"
        title="Cancelar este compromisso?"
        description={
          confirmCancelItem
            ? `O código ${confirmCancelItem.code} para ${confirmCancelItem.hospitalName} será invalidado e não poderá mais ser confirmado na recepção.`
            : ""
        }
        confirmLabel="Sim, cancelar"
      />
    </>
  );
}
