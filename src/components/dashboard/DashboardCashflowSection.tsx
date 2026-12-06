"use client";

import React from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ArrowRight, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CategorySpendingBreakdown } from "@/types/database";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { NeoCard } from "@/components/ui/NeoDesignSystem";
import { formatCompactIDR, formatIDR } from "@/utils/currency";

export interface DailyChartItem {
  date: string;
  dayLabel: string;
  income: number;
  expense: number;
}

interface DashboardCashflowSectionProps {
  selectedMonth: string;
  dailyChartData: DailyChartItem[];
  expenseCategories: CategorySpendingBreakdown[];
  maskIDR: (val: number) => string;
  language?: "id" | "en";
}

export function DashboardCashflowSection({
  selectedMonth,
  dailyChartData,
  expenseCategories,
  maskIDR,
  language = "id",
}: DashboardCashflowSectionProps) {
  const [isMounted, setIsMounted] = React.useState(false);
  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const monthDate = parseISO(`${selectedMonth}-01`);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* 1. DAILY ARUS KAS AREA CHART */}
      <NeoCard className="lg:col-span-7 p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-lg font-black text-d2-dark">
              {language === "en" ? "Daily Cash Flow Trend" : "Grafik Arus Kas Harian"}
            </h2>
            <p className="text-xs font-bold text-d2-muted">
              Pemasukan (Mint) vs. Pengeluaran (Coral) sepanjang{" "}
              {format(monthDate, "MMMM yyyy")}
            </p>
          </div>
          <Link
            href="/statistics"
            className="text-xs font-black text-d2-dark hover:underline flex items-center gap-1"
          >
            <span>Report Lengkap</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="h-64 w-full">
          {isMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dailyChartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5CE18B" stopOpacity={0.9} />
                    <stop offset="95%" stopColor="#5CE18B" stopOpacity={0.15} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F47A75" stopOpacity={0.9} />
                    <stop offset="95%" stopColor="#F47A75" stopOpacity={0.15} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D0" />
                <XAxis
                  dataKey="dayLabel"
                  tick={{ fontSize: 11, fill: "#141414", fontWeight: 800 }}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactIDR(Number(v))}
                  tick={{ fontSize: 10, fill: "#5C5852", fontWeight: 700 }}
                  width={52}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatIDR(value),
                    name === "income" ? "Pemasukan" : "Pengeluaran",
                  ]}
                  labelFormatter={(label) => `Tanggal ${label}`}
                  contentStyle={{
                    borderRadius: "16px",
                    border: "2.5px solid #141414",
                    boxShadow: "4px 4px 0px #141414",
                    fontWeight: 800,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#141414"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorIncome)"
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#141414"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorExpense)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center rounded-2xl bg-d2-cream/70 border-2 border-dashed border-d2-dark/20 text-xs font-black text-d2-muted animate-pulse">
              Memuat grafik arus kas...
            </div>
          )}
        </div>
      </NeoCard>

      {/* 2. TOP EXPENSE CATEGORIES BREAKDOWN */}
      <NeoCard className="lg:col-span-5 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-black text-d2-dark">
                {language === "en" ? "Top Expense Categories" : "Kategori Pengeluaran Terbesar"}
              </h2>
              <p className="text-xs font-bold text-d2-muted">
                {language === "en" ? "Spending breakdown for this period" : "Rincian pos jajan pasangan periode ini"}
              </p>
            </div>
            <TrendingUp size={18} className="text-d2-coral" />
          </div>

          {expenseCategories.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-8 text-center my-4">
              <p className="text-sm font-black text-d2-dark">
                Belum ada pengeluaran periode ini
              </p>
              <p className="mt-1 text-xs font-bold text-d2-muted">
                Catat pengeluaran pertama kalian untuk melihat grafik kategori.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {expenseCategories.slice(0, 5).map((cat) => (
                <div key={cat.categoryId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-black text-d2-dark">
                      <CategoryIcon
                        iconName={cat.icon}
                        categoryName={cat.name}
                        color={cat.color}
                        size="sm"
                      />
                      <span>{cat.name}</span>
                      <span className="text-d2-muted font-bold">
                        ({cat.transactionCount}x)
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-d2-dark">
                        {maskIDR(cat.totalAmount)}
                      </span>
                      <span className="ml-1.5 text-[11px] font-extrabold text-d2-muted">
                        {cat.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full border-2 border-d2-dark bg-d2-cream overflow-hidden">
                    <div
                      style={{
                        width: `${Math.min(100, cat.percentage)}%`,
                        backgroundColor: cat.color,
                      }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Link
          href="/statistics"
          className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-butter py-2.5 px-4 text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5"
        >
          <span>{language === "en" ? "View Full Monthly Report" : "Lihat Report Bulanan Lengkap"}</span>
          <ArrowRight size={14} />
        </Link>
      </NeoCard>
    </div>
  );
}
