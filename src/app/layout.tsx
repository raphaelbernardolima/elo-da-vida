import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Elo da Vida | Plataforma de Doação de Sangue",
    template: "%s | Elo da Vida",
  },
  description:
    "Conectando hospitais e doadores de sangue com campanhas em tempo real, validação de doações e conquistas.",
  icons: {
    icon: "/images/medical.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={poppins.variable}>
      <body className="antialiased selection:bg-brand/15 selection:text-brand">
        {children}
      </body>
    </html>
  );
}
