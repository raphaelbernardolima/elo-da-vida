"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Building2 } from "lucide-react";
import type { UserRole } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerUserAction } from "@/server/actions/auth.actions";
import { cn } from "@/lib/formatters";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [role, setRole] = React.useState<UserRole>("DOADOR");
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});
  const [isPending, setIsPending] = React.useState(false);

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
        setError(result.message ?? "Não foi possível criar sua conta.");
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }

      router.push("/conta");
      router.refresh();
    } catch {
      setError("Erro inesperado ao cadastrar. Tente novamente.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <span className="block text-sm font-semibold text-neutral-700">
          Você é:
        </span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("DOADOR")}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 text-sm font-semibold transition-all cursor-pointer",
              role === "DOADOR"
                ? "border-brand bg-brand-soft text-brand shadow-xs"
                : "border-neutral-200 bg-white text-neutral-600 hover:border-accent",
            )}
          >
            <Heart className="h-5 w-5" />
            <span>Doador</span>
          </button>

          <button
            type="button"
            onClick={() => setRole("HOSPITAL")}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 text-sm font-semibold transition-all cursor-pointer",
              role === "HOSPITAL"
                ? "border-brand bg-brand-soft text-brand shadow-xs"
                : "border-neutral-200 bg-white text-neutral-600 hover:border-accent",
            )}
          >
            <Building2 className="h-5 w-5" />
            <span>Instituição</span>
          </button>
        </div>
      </div>

      <Input
        placeholder={role === "HOSPITAL" ? "Nome da instituição / hemocentro" : "Seu nome completo"}
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldErrors.name?.[0]}
        required
      />
      <Input
        type="email"
        placeholder="Seu melhor email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email?.[0]}
        autoComplete="email"
        required
      />
      <Input
        type="password"
        placeholder="Crie uma senha forte (mín. 6 caracteres)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={fieldErrors.password?.[0]}
        autoComplete="new-password"
        required
      />
      <Input
        type="password"
        placeholder="Confirme sua senha"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        error={fieldErrors.confirmPassword?.[0]}
        autoComplete="new-password"
        required
      />

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" isLoading={isPending}>
        Criar Conta
      </Button>

      <p className="text-center text-sm text-neutral-600">
        Já tem uma conta?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Faça o login
        </Link>
      </p>
    </form>
  );
}
