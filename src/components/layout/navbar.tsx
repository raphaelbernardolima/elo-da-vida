"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Droplet, Building2, User, LogOut, HeartHandshake } from "lucide-react";
import type { UserRole } from "@prisma/client";
import { logoutAction } from "@/server/actions/auth.actions";
import { cn } from "@/lib/formatters";

interface NavbarProps {
  userName: string;
  userRole: UserRole;
}

export function Navbar({ userName, userRole }: NavbarProps) {
  const pathname = usePathname();

  const navItems = [
    { href: "/feed", label: "Feed", icon: HeartHandshake },
    ...(userRole === "HOSPITAL"
      ? [{ href: "/hospital", label: "Painel Hospital", icon: Building2 }]
      : []),
    { href: "/conta", label: "Minha Conta", icon: User },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/40 bg-white/75 backdrop-blur-md shadow-xs">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/feed"
          className="flex items-center gap-2 text-xl font-bold text-brand"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-xs">
            <Droplet className="h-5 w-5 fill-current" />
          </span>
          <span>Elo da Vida</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-brand-soft text-brand"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}

          <div className="mx-1 hidden h-6 w-px bg-neutral-200 md:block" />

          <span className="hidden max-w-[140px] truncate text-xs font-medium text-neutral-500 md:inline">
            {userName}
          </span>

          <form action={logoutAction}>
            <button
              type="submit"
              title="Sair"
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-neutral-600 transition-colors hover:bg-red-50 hover:text-brand cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </form>
        </div>
      </nav>
    </header>
  );
}
