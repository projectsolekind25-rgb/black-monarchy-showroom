import applePay from "@/assets/pay-mono-apple.svg.asset.json";
import capitecPay from "@/assets/pay-mono-capitec.svg.asset.json";
import googlePay from "@/assets/pay-mono-google.svg.asset.json";
import mastercard from "@/assets/pay-mono-mastercard.svg.asset.json";
import visa from "@/assets/pay-mono-visa.svg.asset.json";
import payflexLogo from "@/assets/payflex-logo.svg.asset.json";
import { formatRand } from "@/lib/products";
import { PAYFLEX_INSTALMENTS, payflexInstalment } from "@/lib/payments";

/** Payment methods PayFast supports; one-colour brand marks in outlined badges, shown only until checkout is live. */
const PAYFAST_METHODS = [
  { name: "Capitec Pay", src: capitecPay.url },
  { name: "Apple Pay", src: applePay.url },
  { name: "Google Pay", src: googlePay.url },
  { name: "Mastercard", src: mastercard.url },
  { name: "Visa", src: visa.url },
] as const;

export function PaymentMethods({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2.5 ${className}`} aria-label="Accepted payment methods (coming soon)">
      {PAYFAST_METHODS.map((method) => (
        <li key={method.name} role="img" aria-label={method.name} className="grid h-[34px] w-14 place-items-center rounded-[7px] border border-foreground">
          {/* The mark is a mask so it takes the theme's text colour in light and dark mode. */}
          <span aria-hidden className="block h-3.5 w-[34px] bg-foreground" style={{ mask: `url(${method.src}) center / contain no-repeat` }} />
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
