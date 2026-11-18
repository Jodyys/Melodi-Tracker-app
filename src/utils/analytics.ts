import { format, parseISO, subMonths } from "date-fns";
import {
  Category,
  CategorySpendingBreakdown,
  CoupleMember,
  PartnerFinancialBreakdown,
  Transaction,
} from "@/types/database";

/**
 * Filters transactions matching a specific YYYY-MM month string.
 */
export function filterTransactionsByMonth(
  transactions: Transaction[],
  monthYear: string
): Transaction[] {
  if (!monthYear) return transactions;
  return transactions.filter((tx) => tx.occurred_on.startsWith(monthYear));
}

/**
 * Calculates combined total income, expenses, and net cash flow.
 */
export function calculateCombinedTotals(transactions: Transaction[]): {
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  savingsRatePercent: number;
} {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of transactions) {
    const amount = Math.round(Number(tx.amount) || 0);
    if (tx.type === "income") {
      totalIncome += amount;
    } else if (tx.type === "expense") {
      totalExpenses += amount;
    }
  }

  const netCashFlow = totalIncome - totalExpenses;
  const savingsRatePercent =
    totalIncome > 0
      ? Math.max(-100, Math.min(100, Math.round((netCashFlow / totalIncome) * 100)))
      : 0;

  return {
    totalIncome,
    totalExpenses,
    netCashFlow,
    savingsRatePercent,
  };
}

/**
 * Computes individual partner financial activity (Paid By & Created By).
 */
export function calculatePartnerBreakdown(
  transactions: Transaction[],
  members: CoupleMember[]
): PartnerFinancialBreakdown[] {
  // Deduplicate members by user_id to ensure exactly one breakdown per partner
  const uniqueMembers = Array.from(
    new Map(members.map((m) => [m.user_id, m])).values()
  );

  return uniqueMembers.map((member) => {
    const profile = member.profile;
    let incomePaid = 0;
    let expensePaid = 0;
    let transactionsLoggedCount = 0;
    let transactionsPaidCount = 0;

    for (const tx of transactions) {
      const amount = Math.round(Number(tx.amount) || 0);
      if (tx.created_by === member.user_id) {
        transactionsLoggedCount += 1;
      }
      if (tx.paid_by === member.user_id) {
        transactionsPaidCount += 1;
        if (tx.type === "income") {
          incomePaid += amount;
        } else {
          expensePaid += amount;
        }
      }
    }

    return {
      userId: member.user_id,
      fullName: profile?.full_name || "Partner",
      avatarColor: profile?.avatar_color || "#B9A3FF",
      avatarEmoji: profile?.avatar_emoji || "✨",
      role: member.role,
      incomePaid,
      expensePaid,
      netCashFlow: incomePaid - expensePaid,
      transactionsLoggedCount,
      transactionsPaidCount,
    };
  });
}

/**
 * Computes category breakdown for either 'expense' or 'income' transactions.
 */
export function calculateCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  type: "expense" | "income" = "expense"
): CategorySpendingBreakdown[] {
  const filtered = transactions.filter((t) => t.type === type);
  const grandTotal = filtered.reduce((acc, t) => acc + Math.round(Number(t.amount) || 0), 0);

  const catMap = new Map<string, Category>();
  categories.forEach((c) => catMap.set(c.id, c));

  const totalsMap = new Map<string, { amount: number; count: number }>();
  for (const tx of filtered) {
    const prev = totalsMap.get(tx.category_id) ?? { amount: 0, count: 0 };
    totalsMap.set(tx.category_id, {
      amount: prev.amount + Math.round(Number(tx.amount) || 0),
      count: prev.count + 1,
    });
  }

  const items: CategorySpendingBreakdown[] = [];
  totalsMap.forEach((val, catId) => {
    const cat = catMap.get(catId);
    items.push({
      categoryId: catId,
      name: cat?.name || "Other",
      icon: cat?.icon || "MoreHorizontal",
      color: cat?.color || "#B9A3FF",
      type,
      totalAmount: val.amount,
      transactionCount: val.count,
      percentage:
        grandTotal > 0 ? Math.round((val.amount / grandTotal) * 1000) / 10 : 0,
    });
  });

  return items.sort((a, b) => b.totalAmount - a.totalAmount);
}

/**
 * Generates daily spending & income series for a selected YYYY-MM month.
 */
export function buildDailyMonthSeries(
  transactions: Transaction[],
  monthYear: string
): Array<{
  date: string;
  dayLabel: string;
  income: number;
  expense: number;
}> {
  const [yearStr, monthStr] = monthYear.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return [];

  const daysInMonth = new Date(year, month, 0).getDate();
  const map = new Map<string, { income: number; expense: number }>();

  for (let d = 1; d <= daysInMonth; d++) {
    const dayPadded = String(d).padStart(2, "0");
    const dateKey = `${monthYear}-${dayPadded}`;
    map.set(dateKey, { income: 0, expense: 0 });
  }

  for (const tx of transactions) {
    if (tx.occurred_on.startsWith(monthYear)) {
      const bucket = map.get(tx.occurred_on);
      if (bucket) {
        const amt = Math.round(Number(tx.amount) || 0);
        if (tx.type === "income") bucket.income += amt;
        else bucket.expense += amt;
      }
    }
  }

  const result: Array<{
    date: string;
    dayLabel: string;
    income: number;
    expense: number;
  }> = [];

  map.forEach((val, key) => {
    result.push({
      date: key,
      dayLabel: key.slice(8, 10),
      income: val.income,
      expense: val.expense,
    });
  });

  return result;
}

/**
 * Builds a 6-month historical comparison series ending at anchorMonthYear.
 */
export function buildSixMonthTrendSeries(
  transactions: Transaction[],
  anchorMonthYear: string
): Array<{
  monthYear: string;
  label: string;
  income: number;
  expense: number;
  net: number;
}> {
  const anchorDate = parseISO(`${anchorMonthYear}-01`);
  const months: string[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = subMonths(anchorDate, i);
    months.push(format(d, "yyyy-MM"));
  }

  return months.map((m) => {
    const monthTx = filterTransactionsByMonth(transactions, m);
    const { totalIncome, totalExpenses, netCashFlow } =
      calculateCombinedTotals(monthTx);
    const label = format(parseISO(`${m}-01`), "MMM yy");

    return {
      monthYear: m,
      label,
      income: totalIncome,
      expense: totalExpenses,
      net: netCashFlow,
    };
  });
}

