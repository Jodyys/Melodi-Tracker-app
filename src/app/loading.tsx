import { BatteryChargeLoader } from "@/components/ui/CapyLoadingScreen";

export default function Loading() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-d2-cream px-4 text-d2-dark">
      <BatteryChargeLoader />
      <p className="font-display text-sm font-black tracking-wide text-d2-muted">
        Memuat Melodi...
      </p>
    </main>
  );
}
