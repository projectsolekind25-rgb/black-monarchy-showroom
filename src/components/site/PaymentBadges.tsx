import applePay from "@/assets/pay-apple.svg.asset.json";
import capitecPay from "@/assets/pay-capitec.svg.asset.json";
import googlePay from "@/assets/pay-google.svg.asset.json";
import instantEft from "@/assets/pay-instant-eft.svg.asset.json";
import mastercard from "@/assets/pay-mastercard.svg.asset.json";
import samsungPay from "@/assets/pay-samsung.svg.asset.json";
import snapScan from "@/assets/pay-snapscan.svg.asset.json";
import visa from "@/assets/pay-visa.svg.asset.json";
import zapper from "@/assets/pay-zapper.svg.asset.json";
import payflexLogo from "@/assets/payflex-logo.svg.asset.json";
import { formatRand } from "@/lib/products";
import { PAYFLEX_INSTALMENTS, payflexInstalment } from "@/lib/payments";

/** South African payment methods PayFast supports; brand badges only until checkout is live. */
const PAYFAST_METHODS = [
  { name: "Capitec Pay", src: capitecPay.url },
  { name: "Apple Pay", src: applePay.url },
  { name: "Google Pay", src: googlePay.url },
  { name: "Visa", src: visa.url },
  { name: "Mastercard", src: mastercard.url },
  { name: "Samsung Pay", src: samsungPay.url },
  { name: "Instant EFT", src: instantEft.url },
  { name: "SnapScan", src: snapScan.url },
  { name: "Zapper", src: zapper.url },
] as const;

export function PaymentMethods({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Accepted payment methods (coming soon)">
      {PAYFAST_METHODS.map((method) => (
        <li key={method.name}>
          <img src={method.src} alt={method.name} width={38} height={24} decoding="async" className="h-7 w-auto" />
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
