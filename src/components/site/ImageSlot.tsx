import { cn } from "@/lib/utils";

/** Sized image slot; stays empty until real brand photography (src) is supplied. */
export function ImageSlot({
  ratio = "4/5",
  label,
  className,
  src,
  alt,
  priority,
}: { ratio?: string; label?: string; className?: string; src?: string; alt?: string; priority?: boolean }) {
  if (src) {
    return (
      <div className={cn("relative w-full overflow-hidden rounded-none bg-slot", className)} style={{ aspectRatio: ratio }}>
        <img
          src={src}
          alt={alt ?? label ?? ""}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    );
  }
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
