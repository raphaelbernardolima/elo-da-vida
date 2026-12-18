import { Droplet, Heart, ShieldCheck, Clock } from "lucide-react";
import type { BloodType } from "@prisma/client";
import { formatBloodType } from "@/domain/blood-compatibility";
import { getDonorTier } from "@/domain/achievements";

interface DonorCardProps {
  name: string;
  bloodType: BloodType | null;
  confirmedDonations: number;
  livesSaved: number;
  canDonateNow: boolean;
  daysRemaining: number;
}

export function DonorCard({
  name,
  bloodType,
  confirmedDonations,
  livesSaved,
  canDonateNow,
  daysRemaining,
}: DonorCardProps) {
  const tier = getDonorTier(confirmedDonations);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand via-[#B40928] to-[#6E0418] p-6 text-white shadow-xl shadow-brand/25">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-black/20 blur-2xl"
      />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-white/75">
            <Droplet className="h-3.5 w-3.5 fill-current" />
            Carteirinha Digital • Elo da Vida
          </p>
          <p className="mt-1 text-xl font-bold tracking-tight">{name}</p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold backdrop-blur-xs">
            <Heart className="h-3 w-3 fill-current" />
            {tier}
          </span>
        </div>

        <div className="flex h-14 min-w-14 flex-col items-center justify-center rounded-2xl bg-white/15 px-3 backdrop-blur-xs ring-1 ring-white/25">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
            Tipo
          </span>
          <span className="text-lg font-extrabold leading-tight">
            {bloodType ? formatBloodType(bloodType) : "--"}
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
        <div>
          <p className="text-[11px] text-white/70">Doações</p>
          <p className="text-2xl font-extrabold">{confirmedDonations}</p>
        </div>
        <div>
          <p className="text-[11px] text-white/70">Vidas Salvas</p>
          <p className="text-2xl font-extrabold">{livesSaved}</p>
        </div>
        <div className="flex flex-col items-end justify-end">
          {canDonateNow ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-bold text-emerald-100 ring-1 ring-emerald-300/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              Elegível
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white">
              <Clock className="h-3.5 w-3.5" />
              {daysRemaining}d
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
