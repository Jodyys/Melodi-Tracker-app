import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CoupleWorkspaceProvider } from "@/hooks/useCoupleWorkspace";
import { LanguageProvider } from "@/hooks/useLanguage";
import { PwaRegister } from "@/components/ui/PwaRegister";

export const viewport: Viewport = {
  themeColor: "#EE6A5E",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Melodi — Atur Cuan Berdua Tanpa Drama.",
  description:
    "Aplikasi pengatur keuangan pasangan modern Gen Z bersama maskot Capy & Bara. Catat pemasukan, pengeluaran, budget, dan impian berdua secara real-time.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Melodi",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap"
        />
      </head>
      <body className="font-sans bg-d2-cream text-d2-dark antialiased selection:bg-d2-lavender selection:text-d2-dark">
        <PwaRegister />
        <LanguageProvider>
          <CoupleWorkspaceProvider>{children}</CoupleWorkspaceProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

