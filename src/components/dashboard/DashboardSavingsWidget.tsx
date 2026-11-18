"use client";

import React from "react";
import Link from "next/link";
import { PiggyBank } from "lucide-react";
import { SavingsGoal } from "@/types/database";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { NeoCard } from "@/components/ui/NeoDesignSystem";
import { CapyAnimatedSticker } from "@/components/ui/BrandLogo";

interface DashboardSavingsWidgetProps {
  savingsGoals: SavingsGoal[];
  maskIDR: (val: number) => string;
  language?: "id" | "en";
}

export function DashboardSavingsWidget({
  savingsGoals,
  maskIDR,
  language = "id",
}: DashboardSavingsWidgetProps) {
  return (
    <NeoCard className="p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-lavender shadow-neo-sm">
              <PiggyBank size={18} />
            </span>
            <div>
              <h2 className="font-display text-lg font-black text-d2-dark">
                {language === "en" ? "Dream Planner & Savings" : "Dream Planner & Tabungan Impian"}
              </h2>
              <p className="text-xs font-bold text-d2-muted">
                {language === "en"
                  ? "Future savings goals you accumulate together"
                  : "Target tabungan masa depan yang kalian kumpulkan berdua"}
              </p>
            </div>
          </div>
          <Link
            href="/savings"
            className="text-xs font-black text-d2-dark underline whitespace-nowrap shrink-0"
          >
            {language === "en" ? "All Dreams →" : "Semua Impian →"}
          </Link>
        </div>

        {savingsGoals.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-5 text-center my-2 flex flex-col items-center">
            <CapyAnimatedSticker
              variant="float"
              size="md"
              interactive={true}
              bubbleText="Mau liburan kemana kita? 🛟🏖️"
              showBubble={true}
              className="w-16 h-16 mb-2"
            />
            <p className="font-display text-sm font-black text-d2-dark">
              Belum ada target tabungan bersama
            </p>
            <p className="mt-1 text-xs font-bold text-d2-muted max-w-sm">
              Mulai rencana tabungan untuk Liburan, Dana Darurat, atau Tabungan Nikah.
            </p>
            <Link
              href="/savings"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-lavender px-4 py-2 text-xs font-black text-d2-dark shadow-neo-sm hover:bg-purple-300 transition"
            >
              Buat Target Impian
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {savingsGoals.slice(0, 2).map((goal) => {
              const pct =
                goal.target_amount > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (goal.current_amount / goal.target_amount) * 100
                      )
                    )
                  : 0;
              return (
                <div
                  key={goal.id}
                  className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CategoryIcon
                        iconName={goal.icon}
                        color={goal.color}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-black text-d2-dark truncate">
                          {goal.name}
                        </p>
                        <p className="text-[11px] font-bold text-d2-muted">
                          {maskIDR(goal.current_amount)} dari{" "}
                          {maskIDR(goal.target_amount)}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border-2 border-d2-dark bg-white px-2.5 py-0.5 text-xs font-black text-d2-dark">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full border-2 border-d2-dark bg-white overflow-hidden">
                    <div
                      style={{
                        width: `${pct}%`,
                        backgroundColor: goal.color,
                      }}
                      className="h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </NeoCard>
  );
}

