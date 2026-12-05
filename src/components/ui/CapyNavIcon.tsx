import { cn } from "@/utils/cn";

const files = {
  home: "/mascots/nav-capy-home.png",
  budget: "/mascots/nav-capy-budget.png",
  transactions: "/mascots/nav-capy-transactions.png",
  report: "/mascots/nav-capy-report.png",
} as const;

export function CapyNavIcon({ kind, className }: { kind: keyof typeof files; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block aspect-square shrink-0 bg-center bg-no-repeat bg-contain", className)} style={{ backgroundImage: `url('${files[kind]}')` }} />;
}
