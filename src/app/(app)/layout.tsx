import { redirect } from "next/navigation";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { Navbar } from "@/components/layout/navbar";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, role: true, image: true },
  });

  if (!dbUser) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        userName={dbUser.name}
        userRole={dbUser.role}
        userImage={dbUser.image}
      />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-7 pb-24 sm:px-6 md:pb-12">
        {children}
      </main>
    </div>
  );
}
