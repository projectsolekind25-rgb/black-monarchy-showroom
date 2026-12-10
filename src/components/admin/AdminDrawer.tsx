import { ReactNode, useState } from "react";
import { X, Upload, Link as LinkIcon, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Slide-over panel with soft Apple-like curved corners and clean modern typography. */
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
    <div className="fixed inset-0 z-[80] font-sans">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
      />
      {/* Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-[90] flex w-full flex-col border-l border-border bg-background shadow-2xl transition-transform duration-200 ease-out sm:rounded-l-3xl",
          wide ? "max-w-2xl" : "max-w-lg",
        )}
      >
        <div className="flex items-start justify-between border-b border-border/80 px-6 py-5">
          <div className="min-w-0">
            <p className="truncate text-lg font-bold tracking-tight">{title}</p>
            {subtitle && <p className="truncate text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="press rounded-xl border border-border p-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>

        {footer && (
          <div className="flex gap-3 border-t border-border/80 bg-background px-6 py-4 sm:rounded-bl-3xl">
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
      <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
        {title}
      </p>
      {children}
    </section>
  );
}

export const fieldClass =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-foreground placeholder:text-muted-foreground transition-colors";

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
      <span className="mb-1 block text-xs font-medium text-muted-foreground">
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

export function FieldTextarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldClass, "resize-none")}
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
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border p-3.5 text-sm hover:border-foreground/40 transition-colors">
      <div>
        <span className="font-semibold text-xs tracking-tight">{label}</span>
        {description && <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded accent-foreground"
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
        "press rounded-xl border border-foreground bg-foreground px-5 py-2.5 text-xs font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-50",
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
        "press rounded-xl border px-5 py-2.5 text-xs font-semibold transition-colors disabled:opacity-40",
        danger
          ? "border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground"
          : "border-border text-foreground hover:bg-foreground hover:text-background",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Dual-mode image selector: attach local photo or enter an image URL with live preview. */
export function ImageUploadField({
  value,
  onChange,
  label = "Garment Photography",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [mode, setMode] = useState<"attach" | "link">("attach");
  const [urlInput, setUrlInput] = useState(value && !value.startsWith("data:") ? value : "");

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-muted-foreground">{label}</label>
        <div className="flex rounded-lg border border-border bg-muted/40 p-0.5 text-[10px] font-medium">
          <button
            type="button"
            onClick={() => setMode("attach")}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 transition-colors",
              mode === "attach" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Upload className="size-3" /> Attach File
          </button>
          <button
            type="button"
            onClick={() => setMode("link")}
            className={cn(
              "flex items-center gap-1 rounded-md px-2 py-1 transition-colors",
              mode === "link" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LinkIcon className="size-3" /> Image Link
          </button>
        </div>
      </div>

      {mode === "attach" ? (
        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-4 text-center cursor-pointer transition-colors hover:border-foreground/40 bg-muted/10">
          <Upload className="size-5 text-muted-foreground mb-1" />
          <span className="text-xs font-semibold text-foreground">Attach photo from device</span>
          <span className="text-[10px] text-muted-foreground mt-0.5">JPEG, PNG, WebP (camera roll or files)</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === "string") {
                  onChange(reader.result);
                }
              };
              reader.readAsDataURL(file);
            }}
          />
        </label>
      ) : (
        <div className="space-y-1.5">
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://example.com/garment.jpg"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
            />
            <button
              type="button"
              onClick={() => {
                if (urlInput.trim()) onChange(urlInput.trim());
              }}
              className="rounded-xl border border-foreground bg-foreground px-3 py-2 text-xs font-semibold text-background hover:bg-background hover:text-foreground transition-colors"
            >
              Apply
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground">Paste direct web URL to an image asset.</p>
        </div>
      )}

      {value && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5">
          <img
            src={value}
            alt="Preview"
            className="size-12 rounded-lg object-cover border border-border shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">Selected Image</p>
            <p className="text-[10px] text-muted-foreground font-mono truncate">
              {value.startsWith("data:") ? "Device File Attachment" : value}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange("");
              setUrlInput("");
            }}
            className="rounded-lg p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            title="Remove image"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}

