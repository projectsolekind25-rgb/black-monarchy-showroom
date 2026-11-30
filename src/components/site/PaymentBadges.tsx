import payflexLogo from "@/assets/payflex-logo.svg.asset.json";
import { formatRand } from "@/lib/products";
import { PAYFLEX_INSTALMENTS, payflexInstalment } from "@/lib/payments";

/** South African payment methods PayFast supports; shown as text badges until checkout is live. */
const PAYFAST_METHODS = ["Visa", "Mastercard", "Apple Pay", "Google Pay", "Samsung Pay", "Instant EFT", "SnapScan", "Zapper", "Capitec Pay"] as const;

export function PaymentMethods({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Accepted payment methods (coming soon)">
      {PAYFAST_METHODS.map((method) => (
        <li key={method} className="grid h-7 place-items-center border border-border bg-background/60 px-2.5 text-[10px] font-semibold tracking-wide text-foreground">
          {method}
        </li>
      ))}
    </ul>
  );
}

export function PaymentLogos({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-label="Payment partner: Payflex">
      <span className="grid h-9 w-24 place-items-center rounded-full bg-payflex px-3">
        <img src={payflexLogo.url} alt="Payflex" width={87} height={19} loading="lazy" className="h-4 w-auto brightness-0 invert" />
      </span>
    </div>
  );
}

export function PayflexNote({ total }: { total: number }) {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      Or {PAYFLEX_INSTALMENTS} interest-free payments of <span className="font-medium text-foreground">{formatRand(payflexInstalment(total))}</span> with Payflex. Checkout coming soon.
    </p>
  );
}
