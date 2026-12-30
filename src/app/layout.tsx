import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CoupleWorkspaceProvider } from "@/hooks/useCoupleWorkspace";
import { DesignThemeProvider } from "@/hooks/useDesignTheme";
import { LanguageProvider } from "@/hooks/useLanguage";
import { NoteAlarmPopup } from "@/components/notes/NoteAlarmPopup";
import { PwaRegister } from "@/components/ui/PwaRegister";

export const viewport: Viewport = {
  themeColor: "#EE6A5E",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Melodi Couple Tracker",
  description:
    "Aplikasi pengatur keuangan pasangan modern Gen Z bersama maskot Capy & Bara. Catat pemasukan, pengeluaran, budget, dan impian berdua secara real-time.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Melodi Couple Tracker",
  },
  icons: {
    icon: "/icons/icon-192.png?v=4",
    apple: "/icons/icon-192.png?v=4",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-design-theme="classic">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-sans bg-d2-cream text-d2-dark antialiased selection:bg-d2-lavender selection:text-d2-dark">
        <PwaRegister />
        <NoteAlarmPopup />
        <DesignThemeProvider>
          <LanguageProvider>
            <CoupleWorkspaceProvider>{children}</CoupleWorkspaceProvider>
          </LanguageProvider>
        </DesignThemeProvider>
      </body>
    </html>
  );
}

