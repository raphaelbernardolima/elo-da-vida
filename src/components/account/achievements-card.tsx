import { Heart, Award, Star, Shield, Lock } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { ACHIEVEMENT_DEFINITIONS, type AchievementKey } from "@/domain/achievements";
import { cn } from "@/lib/formatters";

interface AchievementsCardProps {
  unlockedKeys: AchievementKey[];
}

const ICONS = {
  heart: Heart,
  award: Award,
  star: Star,
  shield: Shield,
};

export function AchievementsCard({ unlockedKeys }: AchievementsCardProps) {
  const unlockedSet = new Set(unlockedKeys);

  return (
    <Card className="col-span-full">
      <div className="mb-4 flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5 text-brand" />
          Conquistas
        </CardTitle>
        <span className="text-xs font-semibold text-neutral-500">
          {unlockedKeys.length} de {ACHIEVEMENT_DEFINITIONS.length} desbloqueadas
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ACHIEVEMENT_DEFINITIONS.map((achievement) => {
          const isUnlocked = unlockedSet.has(achievement.key);
          const Icon = ICONS[achievement.icon];

          return (
            <div
              key={achievement.key}
              className={cn(
                "flex flex-col items-center rounded-2xl border p-4 text-center transition-all",
                isUnlocked
                  ? "border-brand/25 bg-brand-soft/60 text-neutral-900 shadow-xs"
                  : "border-neutral-200 bg-neutral-50/70 text-neutral-400",
              )}
            >
              <div
                className={cn(
                  "mb-2.5 flex h-12 w-12 items-center justify-center rounded-full",
                  isUnlocked
                    ? "bg-brand text-white shadow-sm"
                    : "bg-neutral-200 text-neutral-400",
                )}
              >
                {isUnlocked ? (
                  <Icon className="h-6 w-6" />
                ) : (
                  <Lock className="h-5 w-5" />
                )}
              </div>
              <span className="text-sm font-bold">{achievement.title}</span>
              <span className="mt-1 text-xs leading-snug text-neutral-500">
                {achievement.description}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
