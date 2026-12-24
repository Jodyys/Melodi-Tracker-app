"use client";

import { usePathname } from "next/navigation";

export type MelodiLoaderVariant =
  | "battery"
  | "bouncing-dots"
  | "spinner-arc"
  | "equalizer"
  | "indeterminate-bar"
  | "pulse-rings"
  | "orbit"
  | "typing-dots"
  | "chasing-squares"
  | "dot-grid";

export function getLoaderForPath(pathname: string | null): MelodiLoaderVariant {
  if (!pathname) return "battery";
  if (pathname.startsWith("/dashboard")) return "bouncing-dots";
  if (pathname.startsWith("/transactions")) return "spinner-arc";
  if (pathname.startsWith("/statistics")) return "equalizer";
  if (pathname.startsWith("/budget")) return "indeterminate-bar";
  if (pathname.startsWith("/savings")) return "pulse-rings";
  if (pathname.startsWith("/invite")) return "orbit";
  if (pathname.startsWith("/notes")) return "typing-dots";
  if (pathname.startsWith("/settings")) return "chasing-squares";
  if (pathname.startsWith("/widget") || pathname.startsWith("/login") || pathname.startsWith("/register")) {
    return "dot-grid";
  }
  return "battery";
}

export function MelodiLoader({
  variant = "battery",
  className = "",
}: {
  variant?: MelodiLoaderVariant;
  className?: string;
}) {
  if (variant === "bouncing-dots") {
    return (
      <div className={`inline-flex items-end gap-2 h-10 ${className}`} role="progressbar" aria-label="Memuat">
        <span className="loader-bounce-dot h-4 w-4 rounded-full border-2 border-d2-dark bg-d2-coral-dark" style={{ animationDelay: "0ms" }} />
        <span className="loader-bounce-dot h-4 w-4 rounded-full border-2 border-d2-dark bg-d2-butter" style={{ animationDelay: "150ms" }} />
        <span className="loader-bounce-dot h-4 w-4 rounded-full border-2 border-d2-dark bg-d2-mint" style={{ animationDelay: "300ms" }} />
      </div>
    );
  }

  if (variant === "spinner-arc") {
    return (
      <div className={`inline-flex items-center justify-center ${className}`} role="progressbar" aria-label="Memuat">
        <span className="h-11 w-11 animate-spin rounded-full border-4 border-d2-dark/20 border-t-d2-coral-dark border-r-d2-dark" />
      </div>
    );
  }

  if (variant === "equalizer") {
    return (
      <div className={`inline-flex items-end gap-1.5 h-10 ${className}`} role="progressbar" aria-label="Memuat">
        {[0, 140, 280, 140, 0].map((delay, i) => (
          <span
            key={i}
            className="loader-eq-bar h-9 w-2.5 rounded-md border-2 border-d2-dark bg-d2-mint"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    );
  }

  if (variant === "indeterminate-bar") {
    return (
      <div className={`relative h-4 w-48 overflow-hidden rounded-full border-[2.5px] border-d2-dark bg-white shadow-neo-sm ${className}`} role="progressbar" aria-label="Memuat">
        <span className="loader-indeterminate absolute inset-y-0 left-0 w-2/5 rounded-full bg-d2-coral-dark" />
      </div>
    );
  }

  if (variant === "pulse-rings") {
    return (
      <div className={`relative inline-flex h-12 w-12 items-center justify-center ${className}`} role="progressbar" aria-label="Memuat">
        <span className="loader-pulse-ring absolute inset-0 rounded-full border-[3px] border-d2-dark" />
        <span className="loader-pulse-ring absolute inset-0 rounded-full border-[3px] border-d2-coral-dark" style={{ animationDelay: "450ms" }} />
        <span className="h-4 w-4 rounded-full border-2 border-d2-dark bg-d2-butter" />
      </div>
    );
  }

  if (variant === "orbit") {
    return (
      <div className={`relative inline-flex h-12 w-12 items-center justify-center ${className}`} role="progressbar" aria-label="Memuat">
        <span className="h-4 w-4 rounded-full border-2 border-d2-dark bg-d2-coral-dark" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-d2-dark/40">
          <span className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-d2-dark bg-d2-mint" />
        </span>
      </div>
    );
  }

  if (variant === "typing-dots") {
    return (
      <div className={`inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-d2-dark bg-white px-4 py-2.5 shadow-neo-sm ${className}`} role="progressbar" aria-label="Memuat">
        <span className="loader-bounce-dot h-2.5 w-2.5 rounded-full bg-d2-dark" style={{ animationDelay: "0ms" }} />
        <span className="loader-bounce-dot h-2.5 w-2.5 rounded-full bg-d2-dark" style={{ animationDelay: "180ms" }} />
        <span className="loader-bounce-dot h-2.5 w-2.5 rounded-full bg-d2-dark" style={{ animationDelay: "360ms" }} />
      </div>
    );
  }

  if (variant === "chasing-squares") {
    return (
      <div className={`grid grid-cols-2 gap-1.5 ${className}`} role="progressbar" aria-label="Memuat">
        {[0, 200, 600, 400].map((delay, i) => (
          <span
            key={i}
            className="loader-chase h-4 w-4 rounded border-2 border-d2-dark bg-d2-butter"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    );
  }

  if (variant === "dot-grid") {
    return (
      <div className={`grid grid-cols-3 gap-1.5 ${className}`} role="progressbar" aria-label="Memuat">
        {[0, 100, 200, 100, 200, 300, 200, 300, 400].map((delay, i) => (
          <span
            key={i}
            className="loader-chase h-2.5 w-2.5 rounded-full border border-d2-dark bg-d2-mint"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    );
  }

  return <BatteryChargeLoader className={className} />;
}

export function BatteryChargeLoader({ className = "" }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center ${className}`}
      role="progressbar"
      aria-label="Memuat"
    >
      <div className="relative flex h-11 w-24 items-center gap-1 rounded-xl border-[3px] border-d2-dark bg-d2-butter p-1.5 shadow-neo-sm">
        <span className="animate-battery-1 h-full flex-1 rounded-md bg-d2-dark" />
        <span className="animate-battery-2 h-full flex-1 rounded-md bg-d2-dark" />
        <span className="animate-battery-3 h-full flex-1 rounded-md bg-d2-dark" />
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute inset-0 m-auto h-5 w-5 text-d2-butter drop-shadow-[0_0_2px_#141414]"
          fill="currentColor"
          stroke="#141414"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
        </svg>
      </div>
      <span className="h-4 w-1.5 rounded-r-md bg-d2-dark" aria-hidden="true" />
    </div>
  );
}

export function CapyLoadingScreen() {
  const pathname = usePathname();
  const variant = getLoaderForPath(pathname);

  return (
    <main className="flex min-h-[100dvh] flex-col bg-d2-cream px-5 py-8 text-d2-dark sm:px-8 sm:py-10">
      <header className="mx-auto mt-[2vh] flex items-center gap-3.5 sm:gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascots/capy-heart-logo.png?v=4"
          alt=""
          aria-hidden="true"
          className="h-14 w-14 shrink-0 object-contain sm:h-20 sm:w-20"
        />
        <div className="font-display leading-tight">
          <div className="text-2xl font-black sm:text-4xl">Melodi</div>
          <div className="text-lg font-extrabold text-d2-coral-dark sm:text-2xl">Couple Tracker</div>
        </div>
      </header>

      <section
        role="status"
        aria-live="polite"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-5 text-center sm:py-8"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascots/capy-couple-sync.png"
          alt="Dua capybara berbagi tabungan sambil menyinkronkan data"
          className="h-[38vh] min-h-[230px] max-h-[440px] w-full max-w-[640px] object-contain sm:h-[42vh]"
        />

        <h1 className="mt-5 font-display text-2xl font-black leading-tight sm:mt-7 sm:text-4xl">
          Sebentar ya, kami sinkronkan
        </h1>
        <p className="mt-2 text-base font-semibold text-d2-muted sm:mt-3 sm:text-2xl">
          Ruang keuangan kalian sedang disiapkan
        </p>
      </section>

      <footer className="mx-auto mb-[2vh] flex w-full max-w-[700px] flex-col items-center">
        <MelodiLoader variant={variant} />
        <p className="mt-4 flex items-center justify-center gap-2.5 text-sm font-bold text-d2-dark sm:mt-6 sm:text-lg">
          <span className="h-3 w-3 shrink-0 rounded-full bg-d2-mint border border-d2-dark" aria-hidden="true" />
          Sedang menyinkronkan data
        </p>
      </footer>
    </main>
  );
}
