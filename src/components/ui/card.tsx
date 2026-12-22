import * as React from "react";
import { cn } from "@/lib/formatters";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-neutral-200/75 bg-white/95 p-6 shadow-sm backdrop-blur-sm",
        "dark:border-neutral-800/90 dark:bg-neutral-900/85 dark:shadow-none",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mb-4 flex items-start justify-between gap-4", className)}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={cn(
        "text-lg font-bold text-neutral-900 dark:text-neutral-100",
        className,
      )}
      {...props}
    />
  );
}
