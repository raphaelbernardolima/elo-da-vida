import * as React from "react";
import { cn } from "@/lib/formatters";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, rightElement, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-neutral-700 dark:text-neutral-200"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full h-12 rounded-xl border bg-white px-4 text-sm text-neutral-900 placeholder:text-neutral-400",
              "dark:bg-neutral-900/90 dark:text-neutral-100 dark:placeholder:text-neutral-500",
              "transition-all focus:outline-none focus:ring-2",
              rightElement && "pr-11",
              error
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : "border-neutral-200 focus:border-brand focus:ring-brand/20 dark:border-neutral-800 dark:focus:border-brand",
              className,
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute inset-y-0 right-2 flex items-center">
              {rightElement}
            </div>
          )}
        </div>
        {error && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
