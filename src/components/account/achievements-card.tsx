import { Heart, Award, Star, Shield, Lock } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import {
  ACHIEVEMENT_DEFINITIONS,
  type AchievementKey,
} from "@/domain/achievements";
import { cn } from "@/lib/formatters";

interface AchievementsCardProps {
  unlockedKeys: AchievementKey[];
  confirmedDonationsCount: number;
}

const ICONS = {
  heart: Heart,
  award: Award,
  star: Star,
  shield: Shield,
};

export function AchievementsCard({
  unlockedKeys,
  confirmedDonationsCount,
}: AchievementsCardProps) {
  const unlockedSet = new Set(unlockedKeys);

  return (
    <Card className="col-span-full">
      <div className="mb-4 flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5 text-brand" />
          Conquistas
        </CardTitle>
        <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
          {unlockedKeys.length} de {ACHIEVEMENT_DEFINITIONS.length} desbloqueadas
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ACHIEVEMENT_DEFINITIONS.map((achievement) => {
          const isUnlocked = unlockedSet.has(achievement.key);
          const Icon = ICONS[achievement.icon];
          const target = achievement.targetDonations;
          const progressPct = target
            ? Math.min(100, Math.round((confirmedDonationsCount / target) * 100))
            : isUnlocked
              ? 100
              : 0;

          return (
            <div
              key={achievement.key}
              className={cn(
                "flex flex-col items-center justify-between rounded-2xl border p-4 text-center transition-all",
                isUnlocked
                  ? "border-brand/30 bg-brand/5 text-neutral-900 shadow-xs dark:border-brand/40 dark:bg-brand/15 dark:text-white"
                  : "border-neutral-200 bg-neutral-50/70 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-400",
              )}
            >
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "mb-3 flex h-12 w-12 items-center justify-center rounded-full",
                    isUnlocked
                      ? "bg-brand text-white shadow-md shadow-brand/30"
                      : "bg-neutral-200 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500",
                  )}
                >
                  {isUnlocked ? (
                    <Icon className="h-6 w-6" />
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>
                <span className="text-sm font-bold">{achievement.title}</span>
                <span className="mt-1 text-xs leading-snug text-neutral-500 dark:text-neutral-400">
                  {achievement.description}
                </span>
              </div>

              {target && (
                <div className="mt-3 w-full space-y-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        isUnlocked ? "bg-brand" : "bg-brand/50",
                      )}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                    {Math.min(confirmedDonationsCount, target)} / {target}{" "}
                    {target === 1 ? "doação" : "doações"}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
