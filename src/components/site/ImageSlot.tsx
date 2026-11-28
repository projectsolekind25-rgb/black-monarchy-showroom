import { cn } from "@/lib/utils";

/** Empty, correctly-sized slot where real brand photography will go. */
export function ImageSlot({ ratio = "4/5", label, className }: { ratio?: string; label?: string; className?: string }) {
  return (
    <div
      className={cn("relative w-full overflow-hidden rounded-none bg-slot", className)}
      style={{ aspectRatio: ratio }}
      aria-label={label ? `${label} image` : "Image"}
      role="img"
    >
      {label && (
        <span className="absolute bottom-3 left-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {label}
        </span>
      )}
    </div>
  );
}
