import payfastLogo from "@/assets/payfast-logo.svg.asset.json";
import payflexLogo from "@/assets/payflex-logo.svg.asset.json";
import { formatRand } from "@/lib/products";
import { PAYFLEX_INSTALMENTS, payflexInstalment } from "@/lib/payments";

export function PaymentLogos({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-label="Payment partners: PayFast and Payflex">
      <span className="grid h-9 w-24 place-items-center rounded-full border border-border bg-white px-3">
        <img src={payfastLogo.url} alt="PayFast" width={112} height={40} loading="lazy" className="h-5 w-auto" />
      </span>
      <span className="grid h-9 w-24 place-items-center rounded-full border border-border bg-white px-3">
        <img src={payflexLogo.url} alt="Payflex" width={87} height={19} loading="lazy" className="h-4 w-auto" />
      </span>
    </div>
  );
}

export function PayflexNote({ total }: { total: number }) {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      Or {PAYFLEX_INSTALMENTS} interest-free payments of <span className="font-medium text-foreground">{formatRand(payflexInstalment(total))}</span> with Payflex. PayFast and Payflex checkout coming soon.
    </p>
  );
}