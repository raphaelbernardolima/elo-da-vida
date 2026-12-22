import { CalendarClock, Sparkles } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { formatDateBR } from "@/lib/formatters";

interface CooldownRingProps {
  canDonateNow: boolean;
  daysRemaining: number;
  totalCooldownDays: number;
  nextEligibleDate: Date | null;
}

export function CooldownRing({
  canDonateNow,
  daysRemaining,
  totalCooldownDays,
  nextEligibleDate,
}: CooldownRingProps) {
  const elapsed = canDonateNow
    ? totalCooldownDays
    : Math.max(0, totalCooldownDays - daysRemaining);
  const progress = Math.min(1, elapsed / totalCooldownDays);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <Card className="flex flex-col justify-between">
      <CardTitle className="mb-3 flex items-center gap-2">
        <CalendarClock className="h-5 w-5 text-brand" />
        Próxima Doação
      </CardTitle>

      <div className="flex items-center gap-5">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r={radius}
              strokeWidth="10"
              fill="none"
              className="stroke-neutral-200 dark:stroke-neutral-800"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={
                canDonateNow
                  ? "stroke-emerald-500 transition-all duration-500"
                  : "stroke-brand transition-all duration-500"
              }
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {canDonateNow ? (
              <>
                <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <span className="mt-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Liberado
                </span>
              </>
            ) : (
              <>
                <span className="text-2xl font-extrabold text-neutral-900 dark:text-white">
                  {daysRemaining}
                </span>
                <span className="text-[10px] font-semibold uppercase text-neutral-500 dark:text-neutral-400">
                  dias
                </span>
              </>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          {canDonateNow ? (
            <>
              <p className="text-base font-bold text-emerald-700 dark:text-emerald-300">
                Pronto para doar!
              </p>
              <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                Seu intervalo regulamentar de {totalCooldownDays} dias está completo. Você já pode participar de uma campanha no feed.
              </p>
            </>
          ) : (
            <>
              <p className="text-base font-bold text-neutral-900 dark:text-white">
                Em período de descanso
              </p>
              <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                Ciclo de {totalCooldownDays} dias ({Math.round(progress * 100)}% concluído).
                {nextEligibleDate && (
                  <>
                    {" "}
                    Elegível novamente em{" "}
                    <strong className="text-neutral-900 dark:text-white">
                      {formatDateBR(nextEligibleDate)}
                    </strong>
                    .
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
