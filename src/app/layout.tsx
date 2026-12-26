import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ThemeToaster } from "@/components/theme/theme-toaster";
import { ThemeProvider } from "@/components/theme/theme-provider";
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
    "Conectando hospitais e doadores de sangue com campanhas em tempo real, validação por código/QR e conquistas.",
  icons: {
    icon: "/images/medical.png",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('elo-da-vida-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={poppins.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="antialiased selection:bg-brand/15 selection:text-brand"
        suppressHydrationWarning
      >
        <ThemeProvider>
          {children}
          <ThemeToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
