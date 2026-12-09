import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { pageHead } from "@/components/site/PageHead";
import { BagIcon } from "@/components/site/Icons";
import { cartTotal, removeFromCart, useCart } from "@/lib/cart";
import { initiatePayfastCheckout } from "@/lib/payfast";

// Payment mark assets approved by PayFast
import payfastLogo from "@/assets/payfast-logo.svg.asset.json";
import visaLogo from "@/assets/pay-visa.svg.asset.json";
import mastercardLogo from "@/assets/pay-mastercard.svg.asset.json";
import capitecLogo from "@/assets/pay-capitec.svg.asset.json";
import appleLogo from "@/assets/pay-apple.svg.asset.json";
import googleLogo from "@/assets/pay-google.svg.asset.json";
import samsungLogo from "@/assets/pay-samsung.svg.asset.json";
import instantEftLogo from "@/assets/pay-instant-eft.svg.asset.json";
import snapscanLogo from "@/assets/pay-snapscan.svg.asset.json";
import zapperLogo from "@/assets/pay-zapper.svg.asset.json";
import payflexLogo from "@/assets/payflex-logo.svg.asset.json";

export const Route = createFileRoute("/cart")({
  head: () => pageHead("Checkout — Black Monarchy", "Secure checkout powered by PayFast."),
  component: CartAndCheckout,
});

const rand = (n: number) => `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type DeliveryMethod = "courier_guy" | "pep_paxi";

const DELIVERY_RATES: Record<DeliveryMethod, { name: string; price: number; eta: string; description: string }> = {
  courier_guy: {
    name: "The Courier Guy",
    price: 100,
    eta: "2–4 business days",
    description: "Door-to-door courier delivery across South Africa",
  },
  pep_paxi: {
    name: "PEP PAXI",
    price: 60,
    eta: "7–9 business days",
    description: "Counter-to-counter collection at your nearest PEP store",
  },
};

const PROMO_CODES: Record<string, number> = {
  EXODUS10: 0.1,
  VIPMONARCHY: 0.2,
  LAUNCHDAY: 0.15,
};

export default function CartAndCheckout() {
  const items = useCart();
  const [summaryOpen, setSummaryOpen] = useState(true);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("courier_guy");

  // Contact fields
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(true);

  // Delivery fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [suburb, setSuburb] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("Gauteng");
  const [postalCode, setPostalCode] = useState("");

  // PAXI specific
  const [paxiStore, setPaxiStore] = useState("");

  // Discounts
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; percent: number } | null>(null);
  const [discountError, setDiscountError] = useState("");

  // Status
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const [orderParam, setOrderParam] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const status = urlParams.get("status");
      const order = urlParams.get("orderId");
      if (status) setPaymentStatus(status);
      if (order) setOrderParam(order);
    }
  }, []);

  const subtotal = cartTotal(items);
  const shippingFee = subtotal >= 1500 ? 0 : DELIVERY_RATES[deliveryMethod].price;
  const discountAmount = appliedDiscount ? subtotal * appliedDiscount.percent : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const applyDiscount = () => {
    setDiscountError("");
    const clean = discountCode.trim().toUpperCase();
    if (!clean) return;
    if (PROMO_CODES[clean]) {
      setAppliedDiscount({ code: clean, percent: PROMO_CODES[clean] });
    } else {
      setDiscountError("Invalid code");
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    setIsProcessing(true);

    const orderId = `BM-${Date.now().toString().slice(-6)}`;
    const summary = items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} x${i.qty}`).join(", ");

    try {
      const existing = JSON.parse(localStorage.getItem("bm_admin_orders") || "[]");
      const newOrder = {
        id: orderId,
        order_number: orderId,
        created_at: new Date().toISOString(),
        customer_name: `${firstName || "Customer"} ${lastName || "Guest"}`.trim(),
        customer_email: email || "customer@blackmonarchy.com",
        customer_phone: phone || "+27 00 000 0000",
        delivery_method: deliveryMethod === "courier_guy" ? "The Courier Guy" : "PEP PAXI",
        shipping_address:
          deliveryMethod === "courier_guy"
            ? `${address}, ${apartment ? `${apartment}, ` : ""}${suburb}, ${city}, ${province} ${postalCode}`
            : `PEP PAXI: ${paxiStore}, ${city}, ${province}`,
        items: items.map((i) => ({
          name: i.name,
          size: i.size || "Standard",
          qty: i.qty,
          price: i.price,
        })),
        total_zar: finalTotal,
        payment_status: "pending",
        shipping_status: "unfulfilled",
      };
      localStorage.setItem("bm_admin_orders", JSON.stringify([newOrder, ...existing]));
    } catch {
      // Ignore local storage error
    }

    initiatePayfastCheckout({
      amount: finalTotal,
      itemName: `Black Monarchy: ${summary}`,
      orderId,
      email: email || undefined,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
    });
  };

  // 1. EMPTY CART: Centered cart logo only, no text
  if (items.length === 0 && !paymentStatus) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center px-5">
        <Link
          to="/shop"
          aria-label="Empty cart — explore collection"
          className="press text-foreground/40 transition-colors hover:text-foreground"
        >
          <BagIcon className="size-16 stroke-[1.4] sm:size-20" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pt-24 pb-24 md:px-8">
      {/* Return status banners */}
      {paymentStatus === "success" && (
        <div className="mb-8 border border-primary bg-primary/5 p-6 text-foreground">
          <p className="font-serif text-lg font-semibold uppercase tracking-wider">Payment Received</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Your PayFast payment simulation for order {orderParam ?? ""} was received. We have logged your order.
          </p>
        </div>
      )}

      {paymentStatus === "cancelled" && (
        <div className="mb-8 border border-border bg-secondary/30 p-6 text-foreground">
          <p className="font-serif text-lg font-semibold uppercase tracking-wider">Payment Cancelled</p>
          <p className="mt-2 text-sm text-muted-foreground">
            The transaction was cancelled. Your items are still saved in your bag below.
          </p>
        </div>
      )}

      {/* Accordion Order Summary Header */}
      <section className="border border-border bg-card/40 p-4 sm:p-5">
        <button
          type="button"
          onClick={() => setSummaryOpen(!summaryOpen)}
          className="flex w-full items-center justify-between text-left"
          aria-expanded={summaryOpen}
        >
          <span className="flex items-center gap-2 text-sm font-semibold tracking-wide">
            Order summary
            {summaryOpen ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
          </span>
          <span className="font-serif text-lg font-bold">{rand(finalTotal)}</span>
        </button>

        {summaryOpen && (
          <div className="mt-5 border-t border-border pt-4">
            <ul className="divide-y divide-border/60">
              {items.map((i) => (
                <li key={`${i.id}-${i.size ?? ""}`} className="flex items-center gap-4 py-3">
                  <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden bg-slot border border-border">
                    {i.image ? (
                      <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-slot" />
                    )}
                    <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-foreground text-[10px] font-bold text-background shadow">
                      {i.qty}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold uppercase tracking-wider sm:text-sm">{i.name}</p>
                    <p className="text-[11px] text-muted-foreground">{i.size ? `Size: ${i.size}` : "Standard Size"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium sm:text-sm">{rand(i.price * i.qty)}</p>
                    <button
                      type="button"
                      onClick={() => removeFromCart(i.id, i.size)}
                      className="press mt-1 text-[11px] text-muted-foreground underline hover:text-foreground"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {/* Discount Code Input */}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Discount code or gift card"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                className="h-11 flex-1 border border-border bg-background px-3 text-xs tracking-wider uppercase placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={applyDiscount}
                className="press h-11 border border-border px-5 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-foreground hover:text-background"
              >
                Apply
              </button>
            </div>
            {discountError && <p className="mt-1.5 text-xs text-destructive">{discountError}</p>}
            {appliedDiscount && (
              <p className="mt-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                Code {appliedDiscount.code} applied: -{appliedDiscount.percent * 100}% off
              </p>
            )}

            {/* Totals Breakdown */}
            <div className="mt-5 space-y-2 border-t border-border pt-4 text-xs sm:text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">{rand(subtotal)}</span>
              </div>
              {appliedDiscount && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount</span>
                  <span>-{rand(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="font-medium text-foreground">
                  {shippingFee === 0 ? "FREE" : rand(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-sm sm:text-base font-bold">
                <span className="font-serif uppercase tracking-wider">Total</span>
                <span className="font-serif">{rand(finalTotal)}</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Express Checkout with PayFast approved badges */}
      <section className="mt-8">
        <p className="text-center text-xs uppercase tracking-widest text-muted-foreground">Express checkout</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleCheckout}
            className="press flex h-12 items-center justify-center gap-2 rounded border border-border bg-[#0082c3] px-3 text-xs font-bold text-white hover:opacity-90"
          >
            <img src={capitecLogo.url} alt="Capitec Pay" className="h-5 w-auto brightness-0 invert" />
            <span>Capitec Pay</span>
          </button>
          <button
            type="button"
            onClick={handleCheckout}
            className="press flex h-12 items-center justify-center gap-2 rounded border border-foreground bg-black px-3 text-xs font-bold text-white hover:opacity-90 dark:border-border"
          >
            <img src={appleLogo.url} alt="Apple Pay" className="h-5 w-auto brightness-0 invert" />
            <span>Pay</span>
          </button>
          <button
            type="button"
            onClick={handleCheckout}
            className="press col-span-2 flex h-12 items-center justify-center gap-2 rounded border border-border bg-card px-3 text-xs font-bold text-foreground hover:bg-muted sm:col-span-1"
          >
            <img src={googleLogo.url} alt="Google Pay" className="h-4 w-auto" />
            <span>PayFast</span>
          </button>
        </div>

        <div className="relative my-7 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <span className="relative bg-background px-3 text-[11px] uppercase tracking-widest text-muted-foreground">
            OR
          </span>
        </div>
      </section>

      {/* Contact Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">Contact</h2>
          <Link to="/profile" className="text-xs text-muted-foreground underline hover:text-foreground">
            Sign in
          </Link>
        </div>
        <input
          type="email"
          placeholder="Email address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 w-full border border-border bg-background px-3.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
        />
        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={marketingConsent}
            onChange={(e) => setMarketingConsent(e.target.checked)}
            className="accent-foreground size-4"
          />
          <span>Email me with news and limited collection drops</span>
        </label>
      </section>

      {/* Delivery Section */}
      <section className="mt-8 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider">Delivery</h2>

        {/* Courier Selector */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {(["courier_guy", "pep_paxi"] as DeliveryMethod[]).map((method) => {
            const opt = DELIVERY_RATES[method];
            const isSelected = deliveryMethod === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => setDeliveryMethod(method)}
                className={`press flex flex-col justify-between border p-3.5 text-left transition-colors ${
                  isSelected ? "border-foreground bg-accent/40" : "border-border bg-background"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider">{opt.name}</span>
                    <span className="text-xs font-semibold">{rand(opt.price)}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">{opt.description}</p>
                </div>
                <p className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground">{opt.eta}</p>
              </button>
            );
          })}
        </div>

        {/* Recipient details */}
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            placeholder="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="h-11 border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
          />
          <input
            type="text"
            placeholder="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="h-11 border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
          />
        </div>

        <input
          type="tel"
          placeholder={deliveryMethod === "pep_paxi" ? "Mobile Phone (Required for PEP SMS PIN)" : "Phone number"}
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="h-11 w-full border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
        />

        {deliveryMethod === "courier_guy" ? (
          <>
            <input
              type="text"
              placeholder="Street address (House / Building / Street)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="h-11 w-full border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
            />
            <input
              type="text"
              placeholder="Apartment, suite, unit (optional)"
              value={apartment}
              onChange={(e) => setApartment(e.target.value)}
              className="h-11 w-full border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
            />
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Suburb"
                value={suburb}
                onChange={(e) => setSuburb(e.target.value)}
                className="h-11 border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
              />
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-11 border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
              />
              <input
                type="text"
                placeholder="Postal code"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="h-11 border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
              />
            </div>
          </>
        ) : (
          <div className="space-y-2.5">
            <input
              type="text"
              placeholder="Nearest PEP Store name & 6-digit PAXI Code (e.g. PEP Mall of Africa - P1042)"
              value={paxiStore}
              onChange={(e) => setPaxiStore(e.target.value)}
              className="h-11 w-full border border-border bg-background px-3.5 text-xs focus:border-foreground focus:outline-none"
            />
            <p className="text-[11px] text-muted-foreground">
              You will receive an SMS from PEP PAXI with your collection PIN once your parcel arrives at your chosen store.
            </p>
          </div>
        )}
      </section>

      {/* Payment Options PayFast Approves */}
      <section className="mt-8 space-y-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider">Payment</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            All transactions are secure, encrypted, and processed by PayFast South Africa.
          </p>
        </div>

        {/* All approved payment channels box */}
        <div className="border border-border bg-card/50 p-4 space-y-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald-500" />
              <span className="text-xs font-bold uppercase tracking-wider">PayFast Secure Checkout</span>
            </div>
            <img src={payfastLogo.url} alt="PayFast" className="h-4 w-auto" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            {/* Cards */}
            <div className="space-y-1.5 border border-border/80 bg-background/50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Credit & Cheque Cards</p>
              <div className="flex items-center gap-2">
                <img src={visaLogo.url} alt="Visa" className="h-4 w-auto" />
                <img src={mastercardLogo.url} alt="Mastercard" className="h-4 w-auto" />
                <span className="text-[10px] text-muted-foreground">Visa, Mastercard, Amex</span>
              </div>
            </div>

            {/* Instant EFT */}
            <div className="space-y-1.5 border border-border/80 bg-background/50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Instant EFT / Capitec</p>
              <div className="flex items-center gap-2">
                <img src={capitecLogo.url} alt="Capitec Pay" className="h-4 w-auto" />
                <img src={instantEftLogo.url} alt="Instant EFT" className="h-3.5 w-auto" />
                <span className="text-[10px] text-muted-foreground">FNB, Standard, Absa, Nedbank</span>
              </div>
            </div>

            {/* Mobile Wallets */}
            <div className="space-y-1.5 border border-border/80 bg-background/50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Mobile Wallets</p>
              <div className="flex items-center gap-2">
                <img src={appleLogo.url} alt="Apple Pay" className="h-4 w-auto" />
                <img src={googleLogo.url} alt="Google Pay" className="h-3.5 w-auto" />
                <img src={samsungLogo.url} alt="Samsung Pay" className="h-3.5 w-auto" />
              </div>
            </div>

            {/* QR Code & BNPL */}
            <div className="space-y-1.5 border border-border/80 bg-background/50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">QR Apps & Payflex</p>
              <div className="flex items-center gap-2">
                <img src={snapscanLogo.url} alt="SnapScan" className="h-4 w-auto" />
                <img src={zapperLogo.url} alt="Zapper" className="h-4 w-auto" />
                <img src={payflexLogo.url} alt="Payflex" className="h-3.5 w-auto" />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground">
            After clicking &ldquo;Pay with PayFast&rdquo;, you will be securely redirected to PayFast to choose your preferred payment method from the options above.
          </p>
        </div>

        {/* Submit Pay Button */}
        <button
          type="button"
          onClick={handleCheckout}
          disabled={isProcessing}
          className="press mt-6 flex h-13 w-full items-center justify-center rounded-full bg-primary text-xs font-bold uppercase tracking-widest text-primary-foreground disabled:opacity-50 sm:text-sm"
        >
          {isProcessing ? "Connecting to PayFast..." : `Pay with PayFast — ${rand(finalTotal)}`}
        </button>
      </section>
    </div>
  );
}


