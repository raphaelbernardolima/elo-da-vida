import { redirect } from "next/navigation";
import { auth } from "@/server/auth/auth";
import { Navbar } from "@/components/layout/navbar";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        userName={session.user.name ?? "Usuário"}
        userRole={session.user.role}
      />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
