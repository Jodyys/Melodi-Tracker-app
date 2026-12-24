"use client";

import { usePathname } from "next/navigation";
import { MelodiLoader, getLoaderForPath } from "@/components/ui/CapyLoadingScreen";

export default function Loading() {
  const pathname = usePathname();
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-d2-cream px-4 text-d2-dark">
      <MelodiLoader variant={getLoaderForPath(pathname)} />
      <p className="font-display text-sm font-black tracking-wide text-d2-muted">
        Memuat Melodi...
      </p>
    </main>
  );
}
