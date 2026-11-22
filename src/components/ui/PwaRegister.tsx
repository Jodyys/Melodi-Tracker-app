"use client";

import { useEffect } from "react";
import { PwaInstallBanner } from "@/components/ui/PwaInstallBanner";

export function PwaRegister() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration errors in restricted contexts
      });
    }
  }, []);

  return <PwaInstallBanner />;
}
