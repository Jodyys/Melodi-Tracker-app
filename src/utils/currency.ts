/**
 * Indonesian Rupiah (IDR) Currency Formatting & BIGINT-Safe Integer Utilities.
 * Examples:
 *   formatIDR(1500000) -> "Rp1.500.000"
 *   formatIDR(-250000) -> "-Rp250.000"
 */

export function formatIDR(amount: number | bigint | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === "") {
    return "Rp0";
  }

  const numericValue =
    typeof amount === "bigint"
      ? Number(amount)
      : typeof amount === "string"
      ? Math.round(Number(amount))
      : Math.round(amount);

  if (Number.isNaN(numericValue)) {
    return "Rp0";
  }

  const isNegative = numericValue < 0;
  const absoluteValue = Math.abs(numericValue);

  const formattedNumber = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(absoluteValue);

  return `${isNegative ? "-" : ""}Rp${formattedNumber}`;
}

/**
 * Formats large IDR figures compactly for chart axes & badges.
 * Examples:
 *   formatCompactIDR(1500000) -> "Rp1,5 jt"
 *   formatCompactIDR(500000)  -> "Rp500 rb"
 */
export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const prefix = amount < 0 ? "-Rp" : "Rp";

  if (abs >= 1_000_000_000) {
    return `${prefix}${(abs / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  }
  if (abs >= 1_000_000) {
    const millions = abs / 1_000_000;
    const formatted = Number.isInteger(millions)
      ? millions.toString()
      : millions.toFixed(1).replace(".", ",");
    return `${prefix}${formatted} jt`;
  }
  if (abs >= 1_000) {
    return `${prefix}${Math.round(abs / 1_000)} rb`;
  }
  return `${prefix}${abs}`;
}

/**
 * Parses a user-entered string (e.g., "1.500.000" or "Rp1.500.000") into an integer IDR amount.
 */
export function parseIDRInput(raw: string): number {
  const digitsOnly = raw.replace(/[^\d]/g, "");
  if (!digitsOnly) return 0;
  const parsed = Number.parseInt(digitsOnly, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Formats raw numeric input with Indonesian thousand separators (dots) while typing.
 */
export function formatIDRInputDisplay(value: number | string): string {
  const numeric = typeof value === "number" ? value : parseIDRInput(value);
  if (!numeric || numeric <= 0) return "";
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(numeric);
}

