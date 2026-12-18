import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { isGoogleAuthEnabled } from "@/server/auth/auth";

export const metadata: Metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Bem-vindo de volta"
      subtitle="Entre na sua conta para acompanhar campanhas e doações"
    >
      <LoginForm googleEnabled={isGoogleAuthEnabled} />
    </AuthShell>
  );
}
