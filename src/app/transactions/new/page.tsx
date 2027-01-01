"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { HeartHandshake, PlusCircle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { JoyTransactionForm } from "@/components/transactions/JoyTransactionForm";
import { CoralPageHeader, NeoCard } from "@/components/ui/NeoDesignSystem";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useDesignTheme } from "@/hooks/useDesignTheme";
import { useLanguage } from "@/hooks/useLanguage";
import type { TransactionFormValues } from "@/schemas/validation";

function NewTransactionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const autoScan = searchParams.get("scan") === "1";
  const initialType =
    searchParams.get("type") === "income" ? "income" : "expense";
  const { t } = useLanguage();
  const { isJoy } = useDesignTheme();
  const { profile, couple, members, categories, addTransaction } =
    useCoupleWorkspace();

  const handleCreate = async (values: TransactionFormValues) => {
    await addTransaction(values);
    if (!isJoy) {
      router.push("/transactions");
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        {!isJoy && (
          <CoralPageHeader
            title={t.catatBaruTitle}
            subtitle={t.catatBaruSub}
            backHref="/transactions"
            backLabel={t.kembaliKeRiwayat}
          />
        )}

        {!couple || !profile ? (
          <NeoCard className="p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm">
              <HeartHandshake size={22} />
            </div>
            <h2 className="font-display text-xl font-black text-d2-dark">
              Hubungkan Ruang Pasangan Terlebih Dahulu
            </h2>
            <p className="mt-1 text-xs font-bold text-d2-muted max-w-md mx-auto">
              Setiap transaksi tersimpan di dalam ruang bersama pasangan. Buat
              workspace atau gabung menggunakan kode undangan pasanganmu.
            </p>
            <Link
              href="/invite"
              className="mt-5 inline-flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter px-5 py-3 font-display text-sm font-black text-d2-dark shadow-neo-sm"
            >
              <PlusCircle size={16} />
              <span>Atur Couple Workspace</span>
            </Link>
          </NeoCard>
        ) : isJoy ? (
          <JoyTransactionForm
            currentProfile={profile}
            members={members}
            categories={categories}
            initialType={initialType}
            initialOpenScanner={autoScan}
            onSubmitTransaction={handleCreate}
          />
        ) : (
          <NeoCard className="p-6 sm:p-8">
            <TransactionForm
              currentProfile={profile}
              members={members}
              categories={categories}
              initialOpenScanner={autoScan}
              onSubmitTransaction={handleCreate}
              onCancel={() => router.back()}
              submitLabel={t.simpanTransaksi}
            />
          </NeoCard>
        )}
      </div>
    </AppShell>
  );
}

export default function NewTransactionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-d2-cream flex items-center justify-center font-black text-d2-dark">
          Memuat Form Transaksi...
        </div>
      }
    >
      <NewTransactionContent />
    </Suspense>
  );
}
