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

export function PaymentMethods({
  className = "",
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md";
}) {
  const isSm = size === "sm";
  return (
    <ul
      className={`flex flex-wrap ${isSm ? "gap-1.5" : "gap-2.5"} ${className}`}
      aria-label="Accepted payment methods (coming soon)"
    >
      {PAYFAST_METHODS.map((method) => (
        <li
          key={method.name}
          role="img"
          aria-label={method.name}
          className={`grid place-items-center border border-foreground/70 ${
            isSm ? "h-[26px] w-11 rounded-[5px]" : "h-[34px] w-14 rounded-[7px]"
          }`}
        >
          {/* The mark is a mask so it takes the theme's text colour in light and dark mode. */}
          <span
            aria-hidden
            className={`block bg-foreground ${isSm ? "h-2.5 w-7" : "h-3.5 w-[34px]"}`}
            style={{ mask: `url(${method.src}) center / contain no-repeat` }}
          />
        </li>
      ))}
    </ul>
  );
}

export function PaymentLogos({
  className = "",
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md";
}) {
  const isSm = size === "sm";
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-label="Payment partner: Payflex">
      <span
        className={`grid place-items-center rounded-full bg-payflex ${
          isSm ? "h-[26px] w-[72px] px-2" : "h-9 w-24 px-3"
        }`}
      >
        <img
          src={payflexLogo.url}
          alt="Payflex"
          width={87}
          height={19}
          loading="lazy"
          className={`w-auto brightness-0 invert ${isSm ? "h-3" : "h-4"}`}
        />
      </span>
    </div>
  );
}

export function PayflexNote({ total }: { total: number }) {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      Or {PAYFLEX_INSTALMENTS} interest-free payments of{" "}
      <span className="font-medium text-foreground">{formatRand(payflexInstalment(total))}</span> with Payflex. Checkout coming soon.
    </p>
  );
}

