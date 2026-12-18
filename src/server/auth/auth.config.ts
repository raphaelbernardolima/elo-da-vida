import type { NextAuthConfig } from "next-auth";
import type { UserRole } from "@prisma/client";

/**
 * Configuração compatível com Edge Runtime (usada no middleware).
 * Providers com acesso a banco/bcrypt ficam em `auth.ts`.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role ?? "DOADOR") as UserRole;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id ?? token.sub ?? "") as string;
        session.user.role = (token.role ?? "DOADOR") as UserRole;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
