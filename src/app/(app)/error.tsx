"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="max-w-md text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-brand dark:bg-red-950/50">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
            Ops! Algo saiu do esperado
          </h2>
          <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
            Não foi possível carregar esta página agora. Verifique sua conexão com o banco ou tente novamente.
          </p>
        </div>
        <Button onClick={reset} className="mx-auto">
          <RotateCcw className="h-4 w-4" />
          Tentar novamente
        </Button>
      </Card>
    </div>
  );
}
