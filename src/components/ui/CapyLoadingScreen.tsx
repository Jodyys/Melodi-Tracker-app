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

      <footer className="mx-auto mb-[2vh] w-full max-w-[700px]">
        <div className="h-3.5 overflow-hidden rounded-full border-[2.5px] border-d2-dark bg-d2-cream sm:h-4">
          <div className="h-full w-3/4 animate-pulse rounded-full bg-[#F18F8F]" />
        </div>
        <p className="mt-5 flex items-center justify-center gap-3 text-sm font-bold text-d2-dark sm:mt-8 sm:text-xl">
          <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-[#65BF96] sm:h-5 sm:w-5" aria-hidden="true" />
          Sedang menyinkronkan data
        </p>
      </footer>
    </main>
  );
}
