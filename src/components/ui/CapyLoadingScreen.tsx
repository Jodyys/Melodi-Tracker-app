"use client";

export function CapyLoadingScreen() {
  return (
    <main className="flex min-h-[100svh] flex-col bg-d2-cream px-5 py-8 text-d2-dark sm:px-8 sm:py-10">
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
          <div className="text-lg font-extrabold text-d2-coral sm:text-2xl">Couple Tracker</div>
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
        <BatteryChargeLoader />
        <p className="mt-4 flex items-center justify-center gap-2.5 text-sm font-bold text-d2-dark sm:mt-6 sm:text-lg">
          <span className="h-3 w-3 shrink-0 rounded-full bg-d2-mint border border-d2-dark" aria-hidden="true" />
          Sedang menyinkronkan data
        </p>
      </footer>
    </main>
  );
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
