import * as React from "react";
import { cn } from "@/lib/formatters";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "brand" | "neutral" | "success" | "warning" | "danger";
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  brand: "bg-brand text-white",
  neutral: "bg-neutral-100 text-neutral-700 ring-1 ring-neutral-200",
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  warning: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  danger: "bg-red-50 text-red-700 ring-1 ring-red-200",
};

export function Badge({
  className,
  variant = "brand",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tracking-wide",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
