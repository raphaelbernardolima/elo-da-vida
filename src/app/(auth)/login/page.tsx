import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/components/auth/login-form";
import { isGoogleAuthEnabled } from "@/server/auth/auth";

export const metadata: Metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white/80 p-8 shadow-xl ring-1 ring-white/60 backdrop-blur-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <Image
            src="/images/blood-bag.png"
            alt="Logo Elo da Vida"
            width={88}
            height={88}
            priority
            className="mb-4 object-contain"
          />
          <h1 className="text-2xl font-bold text-neutral-900">
            Bem-vindo ao Elo da Vida
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Faça o login para continuar salvando vidas
          </p>
        </div>

        <LoginForm googleEnabled={isGoogleAuthEnabled} />
      </div>
    </main>
  );
}
