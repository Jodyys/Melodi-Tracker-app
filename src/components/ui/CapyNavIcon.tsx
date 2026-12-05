import { cn } from "@/utils/cn";

const files = {
  home: "/mascots/nav-capy-home.png?v=5",
  budget: "/mascots/nav-capy-budget.png?v=5",
  transactions: "/mascots/nav-capy-transactions.png?v=5",
  report: "/mascots/nav-capy-report.png?v=5",
} as const;

export function CapyNavIcon({ kind, className }: { kind: keyof typeof files; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block h-7 w-7 aspect-square shrink-0 bg-center bg-no-repeat bg-contain", className)} style={{ backgroundImage: `url('${files[kind]}')` }} />;
}
