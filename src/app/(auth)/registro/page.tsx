import type { Metadata } from "next";
import Image from "next/image";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Cadastro",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white/80 p-8 shadow-xl ring-1 ring-white/60 backdrop-blur-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image
            src="/images/blood-bag.png"
            alt="Logo Elo da Vida"
            width={80}
            height={80}
            priority
            className="mb-3 object-contain"
          />
          <h1 className="text-2xl font-bold text-neutral-900">Crie sua Conta</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Junte-se a nós para conectar doadores e hospitais
          </p>
        </div>

        <RegisterForm />
      </div>
    </main>
  );
}
