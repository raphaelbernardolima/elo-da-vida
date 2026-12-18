import Link from "next/link";
import { Droplet, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/30">
        <Droplet className="h-8 w-8 fill-current" />
      </div>
      <p className="mt-6 text-sm font-bold uppercase tracking-widest text-brand">
        Erro 404
      </p>
      <h1 className="mt-2 text-3xl font-bold text-neutral-900 dark:text-white">
        Página não encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm text-neutral-600 dark:text-neutral-400">
        O caminho que você tentou acessar não existe ou foi movido.
      </p>
      <Link href="/" className="mt-6">
        <Button size="lg">
          <ArrowLeft className="h-4 w-4" />
          Voltar para o início
        </Button>
      </Link>
    </main>
  );
}
