"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Building2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import type { UserRole } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerUserAction } from "@/server/actions/auth.actions";
import { cn } from "@/lib/formatters";

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
} {
  if (!password) return { score: 0, label: "", color: "bg-neutral-200" };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: "Fraca", color: "bg-red-500" };
  if (score === 2) return { score: 2, label: "Média", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Boa", color: "bg-emerald-500" };
  return { score: 4, label: "Forte", color: "bg-emerald-600" };
}

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [role, setRole] = React.useState<UserRole>("DOADOR");
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isPending, setIsPending] = React.useState(false);

  const strength = getPasswordStrength(password);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setIsPending(true);

    try {
      const result = await registerUserAction({
        name,
        email,
        password,
        confirmPassword,
        role,
      });

      if (!result.success) {
        const msg = result.message ?? "Não foi possível criar sua conta.";
        setError(msg);
        toast.error(msg);
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }

      toast.success("Conta criada! Complete seu perfil para começar.");
      router.push("/conta");
      router.refresh();
    } catch {
      setError("Erro inesperado ao cadastrar. Tente novamente.");
      toast.error("Erro inesperado ao cadastrar.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <span className="block text-sm font-semibold text-neutral-700 dark:text-neutral-200">
          Qual é o seu perfil?
        </span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("DOADOR")}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3.5 text-sm font-semibold transition-all cursor-pointer",
              role === "DOADOR"
                ? "border-brand bg-brand/5 text-brand shadow-xs dark:bg-brand/15"
                : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400",
            )}
          >
            <Heart className="h-5 w-5" />
            <span>Doador</span>
          </button>

          <button
            type="button"
            onClick={() => setRole("HOSPITAL")}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3.5 text-sm font-semibold transition-all cursor-pointer",
              role === "HOSPITAL"
                ? "border-brand bg-brand/5 text-brand shadow-xs dark:bg-brand/15"
                : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400",
            )}
          >
            <Building2 className="h-5 w-5" />
            <span>Instituição</span>
          </button>
        </div>
      </div>

      <Input
        label={role === "HOSPITAL" ? "Nome da Instituição" : "Nome Completo"}
        placeholder={
          role === "HOSPITAL" ? "Ex: Hemocentro Regional" : "Seu nome completo"
        }
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldErrors.name?.[0]}
        required
      />
      <Input
        label="Email"
        type="email"
        placeholder="voce@exemplo.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email?.[0]}
        autoComplete="email"
        required
      />
      <div className="space-y-2">
        <Input
          label="Senha"
          type={showPassword ? "text" : "password"}
          placeholder="Mínimo 6 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password?.[0]}
          autoComplete="new-password"
          required
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              className="rounded-lg p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          }
        />

        {password && (
          <div className="space-y-1">
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={cn(
                    "h-1.5 rounded-full transition-colors",
                    level <= strength.score
                      ? strength.color
                      : "bg-neutral-200 dark:bg-neutral-800",
                  )}
                />
              ))}
            </div>
            <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              Força da senha:{" "}
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                {strength.label}
              </span>
            </p>
          </div>
        )}
      </div>

      <Input
        label="Confirmar Senha"
        type={showPassword ? "text" : "password"}
        placeholder="Repita sua senha"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        error={fieldErrors.confirmPassword?.[0]}
        autoComplete="new-password"
        required
      />

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" isLoading={isPending}>
        Criar Conta
      </Button>

      <p className="text-center text-sm text-neutral-600 dark:text-neutral-400">
        Já tem uma conta?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Faça o login
        </Link>
      </p>
    </form>
  );
}
