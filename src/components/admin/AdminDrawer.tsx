import { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Slide-over panel matching Black Monarchy luxury aesthetic (sharp square corners, editorial typography). */
export function AdminDrawer({
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-[80]">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
      />
      {/* Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-[90] flex w-full flex-col border-l border-border bg-background shadow-2xl transition-transform duration-200 ease-out",
          wide ? "max-w-2xl" : "max-w-lg",
        )}
      >
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div className="min-w-0">
            <p className="truncate font-serif text-lg font-bold uppercase tracking-[0.08em]">{title}</p>
            {subtitle && <p className="truncate text-xs uppercase tracking-widest text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="press border border-border p-1.5 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>

        {footer && (
          <div className="flex gap-3 border-t border-border bg-background px-6 py-4">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}

export function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-7 space-y-3 last:mb-0">
      <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
        {title}
      </p>
      {children}
    </section>
  );
}

export const fieldClass =
  "w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground placeholder:text-muted-foreground transition-colors";

export function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  min,
  step,
  disabled,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  min?: number;
  step?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold">
        {label}
      </span>
      <input
        type={type}
        value={value}
        min={min}
        step={step}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldClass, disabled && "opacity-50 cursor-not-allowed")}
      />
    </label>
  );
}

export function DrawerToggle({
  label,
  checked,
  onChange,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between border border-border p-3 text-sm hover:border-foreground/40 transition-colors">
      <div>
        <span className="font-semibold text-xs uppercase tracking-wider">{label}</span>
        {description && <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-foreground"
      />
    </label>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "press border border-foreground bg-foreground px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-background transition-opacity disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  disabled,
  danger,
  className,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "press border px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors disabled:opacity-40",
        danger
          ? "border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground"
          : "border-border text-foreground hover:bg-foreground hover:text-background",
        className,
      )}
    >
      {children}
    </button>
  );
}
