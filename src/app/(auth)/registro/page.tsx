import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Cadastro",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Crie sua conta"
      subtitle="Cadastre-se como doador ou instituição de saúde em menos de 1 minuto"
    >
      <RegisterForm />
    </AuthShell>
  );
}
