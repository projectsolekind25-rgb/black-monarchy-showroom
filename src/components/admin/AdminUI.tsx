import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8 font-sans">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-xs font-medium text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-border/80 bg-card/60 shadow-xs overflow-hidden", className)}>
      {children}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card/60 p-5 shadow-xs transition-colors hover:border-foreground/30 font-sans">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-muted-foreground">
          {label}
        </p>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <p className="mt-3 text-2xl md:text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const TONE: Record<string, string> = {
  neutral: "border-border text-muted-foreground bg-muted/40",
  positive: "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  warning: "border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10",
  danger: "border-destructive/30 text-destructive bg-destructive/10",
};

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "positive" | "warning" | "danger";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap",
        TONE[tone] ?? TONE["neutral"],
      )}
    >
      {label}
    </span>
  );
}

export function paymentTone(status?: string | null): "positive" | "warning" | "danger" | "neutral" {
  switch (status?.toLowerCase()) {
    case "paid":
    case "paid (payfast)":
      return "positive";
    case "failed":
    case "refunded":
      return "danger";
    case "pending":
      return "warning";
    default:
      return "neutral";
  }
}

export function shippingTone(status?: string | null): "positive" | "warning" | "danger" | "neutral" {
  switch (status?.toLowerCase()) {
    case "delivered":
    case "shipped":
    case "dispatched":
      return "positive";
    case "cancelled":
      return "danger";
    case "unfulfilled":
    case "processing":
      return "warning";
    default:
      return "neutral";
  }
}

export type StockStatus = "in_stock" | "low_stock" | "sold_out" | "untracked";

export function stockStatus(p: {
  stock_quantity?: number | null;
  low_stock_threshold?: number | null;
  track_inventory?: boolean | null;
}): StockStatus {
  if (p.track_inventory === false) return "untracked";
  const qty = p.stock_quantity ?? 0;
  if (qty <= 0) return "sold_out";
  if (qty <= (p.low_stock_threshold ?? 5)) return "low_stock";
  return "in_stock";
}

export const STOCK_LABEL: Record<StockStatus, string> = {
  in_stock: "In Stock",
  low_stock: "Low Stock",
  sold_out: "Sold Out",
  untracked: "Untracked",
};

export function stockTone(s: StockStatus): "neutral" | "positive" | "warning" | "danger" {
  if (s === "sold_out") return "danger";
  if (s === "low_stock") return "warning";
  if (s === "in_stock") return "positive";
  return "neutral";
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="py-16 text-center font-sans">
      <p className="text-sm font-semibold tracking-tight">{title}</p>
      {description && <p className="mt-2 text-xs text-muted-foreground">{description}</p>}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-border/60">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-4">
          <div className="h-3 w-1/5 animate-pulse rounded bg-muted-foreground/10" />
          <div className="h-3 w-1/4 animate-pulse rounded bg-muted-foreground/10" />
          <div className="h-3 w-1/6 animate-pulse rounded bg-muted-foreground/10" />
          <div className="ml-auto h-3 w-16 animate-pulse rounded bg-muted-foreground/10" />
        </div>
      ))}
    </div>
  );
}

export function Pagination({
  page,
  pageCount,
  onChange,
  total,
}: {
  page: number;
  pageCount: number;
  onChange: (p: number) => void;
  total?: number;
}) {
  if (pageCount <= 1) return null;
  return (
    <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 font-sans">
      <p className="text-xs text-muted-foreground">
        Page {page} of {pageCount}
        {typeof total === "number" ? ` · ${total} total` : ""}
      </p>
      <div className="flex gap-2">
        <button
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          className="press rounded-xl border border-border px-4 py-2 text-xs font-medium disabled:opacity-30"
        >
          Previous
        </button>
        <button
          disabled={page >= pageCount}
          onClick={() => onChange(page + 1)}
          className="press rounded-xl border border-border px-4 py-2 text-xs font-medium disabled:opacity-30"
        >
          Next
        </button>
      </div>
    </div>
  );
}

/** Download rows as a CSV file. */
export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  const firstRow = rows[0];
  if (!rows.length || !firstRow) return;
  const headers = Object.keys(firstRow);
  const escape = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

