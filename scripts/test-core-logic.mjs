import test from "node:test";
import assert from "node:assert/strict";

// Pure helper mirror tests for core invariants (money math & safe redirects)
function isSafeRedirect(target) {
  return typeof target === "string" && target.startsWith("/") && !target.startsWith("//");
}

function calculateCombinedTotals(transactions) {
  let totalIncome = 0;
  let totalExpense = 0;
  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;
    if (tx.type === "income") totalIncome += amount;
    else if (tx.type === "expense") totalExpense += amount;
  }
  return { totalIncome, totalExpense, netBalance: totalIncome - totalExpense };
}

function calculateSettlement(partnerAExpense, partnerBExpense) {
  const total = partnerAExpense + partnerBExpense;
  const fairShare = total / 2;
  const diff = Math.round(Math.abs(partnerAExpense - fairShare));
  return { total, fairShare, diff };
}

test("redirect guard blocks protocol-relative and external URLs", () => {
  assert.equal(isSafeRedirect("/dashboard"), true);
  assert.equal(isSafeRedirect("/transactions?month=2026-12"), true);
  assert.equal(isSafeRedirect("//evil.com"), false);
  assert.equal(isSafeRedirect("https://evil.com"), false);
  assert.equal(isSafeRedirect(""), false);
});

test("combined totals handle income, expense, zero, and empty list", () => {
  assert.deepEqual(calculateCombinedTotals([]), {
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
  });

  assert.deepEqual(
    calculateCombinedTotals([
      { type: "income", amount: 5000000 },
      { type: "expense", amount: 1250000 },
      { type: "expense", amount: 750000 },
    ]),
    { totalIncome: 5000000, totalExpense: 2000000, netBalance: 3000000 }
  );
});

test("couple 50/50 settlement computes fair share and reimbursement diff", () => {
  assert.deepEqual(calculateSettlement(300000, 100000), {
    total: 400000,
    fairShare: 200000,
    diff: 100000,
  });
  assert.deepEqual(calculateSettlement(0, 0), {
    total: 0,
    fairShare: 0,
    diff: 0,
  });
});
