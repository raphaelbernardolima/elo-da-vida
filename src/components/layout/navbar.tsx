"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Droplet, Building2, User, LogOut, HeartHandshake } from "lucide-react";
import type { UserRole } from "@prisma/client";
import { logoutAction } from "@/server/actions/auth.actions";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/formatters";

interface NavbarProps {
  userName: string;
  userRole: UserRole;
  userImage?: string | null;
}

export function Navbar({ userName, userRole, userImage }: NavbarProps) {
  const pathname = usePathname();

  const navItems = [
    { href: "/feed", label: "Feed", icon: HeartHandshake },
    ...(userRole === "HOSPITAL"
      ? [{ href: "/hospital", label: "Hospital", icon: Building2 }]
      : []),
    { href: "/conta", label: "Conta", icon: User },
  ];

  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-neutral-200/70 bg-white/80 backdrop-blur-md dark:border-neutral-800/80 dark:bg-neutral-950/80">
        <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/feed"
            className="flex items-center gap-2.5 text-lg font-bold text-neutral-900 dark:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-sm shadow-brand/30">
              <Droplet className="h-5 w-5 fill-current" />
            </span>
            <span className="tracking-tight">
              Elo da <span className="text-brand">Vida</span>
            </span>
          </Link>

          {/* Navegação Desktop */}
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-brand/10 text-brand dark:bg-brand/20"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>

          {/* Ações à direita */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Link
              href="/conta"
              className="hidden items-center gap-2.5 rounded-xl border border-neutral-200/80 bg-white/70 px-2.5 py-1.5 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900/70 dark:hover:bg-neutral-800 sm:flex"
            >
              {userImage ? (
                <Image
                  src={userImage}
                  alt={userName}
                  width={26}
                  height={26}
                  className="h-6.5 w-6.5 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                  {initials || "EV"}
                </span>
              )}
              <div className="max-w-[130px] leading-tight">
                <p className="truncate text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  {userName}
                </p>
                <p className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400">
                  {userRole === "HOSPITAL" ? "Instituição" : "Doador"}
                </p>
              </div>
            </Link>

            <form action={logoutAction}>
              <button
                type="submit"
                title="Sair"
                aria-label="Sair da conta"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-neutral-600 transition-colors hover:bg-red-50 hover:text-brand dark:text-neutral-400 dark:hover:bg-red-950/50 dark:hover:text-red-400 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden lg:inline">Sair</span>
              </button>
            </form>
          </div>
        </nav>
      </header>

      {/* Bottom Navigation Bar para Mobile */}
      <nav
        aria-label="Navegação principal mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200/80 bg-white/90 px-2 py-1.5 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/90 md:hidden"
      >
        <div className="mx-auto flex max-w-md items-center justify-around">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-[11px] font-semibold transition-colors",
                  isActive
                    ? "text-brand"
                    : "text-neutral-500 dark:text-neutral-400",
                )}
              >
                <Icon className={cn("h-5 w-5", isActive && "scale-105")} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
