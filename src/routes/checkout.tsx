import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ChevronUp, ArrowLeft, ShieldCheck, Truck, Store, CheckCircle2, Lock } from "lucide-react";
import { pageHead } from "@/components/site/PageHead";
import { cartTotal, useCart } from "@/lib/cart";
import { initiatePayfastCheckout } from "@/lib/payfast";

// Payment logos
import payfastLogo from "@/assets/payfast-logo.svg.asset.json";
import visaLogo from "@/assets/pay-visa.svg.asset.json";
import mastercardLogo from "@/assets/pay-mastercard.svg.asset.json";
import capitecLogo from "@/assets/pay-capitec.svg.asset.json";
import appleLogo from "@/assets/pay-apple.svg.asset.json";

export const Route = createFileRoute("/checkout")({
  head: () => pageHead("Checkout — Black Monarchy", "Secure checkout powered by PayFast."),
  component: CheckoutPage,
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

export default function CheckoutPage() {
  const items = useCart();
  const search = useSearch({ strict: false }) as { status?: string; orderId?: string };
  const paymentStatus = search.status;
  const orderParam = search.orderId;

  const [summaryOpen, setSummaryOpen] = useState(true);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("courier_guy");

  // Contact fields
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // Courier Guy Address
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [suburb, setSuburb] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("Gauteng");
  const [postalCode, setPostalCode] = useState("");

  // PEP PAXI Address
  const [paxiStore, setPaxiStore] = useState("");
  const [paxiCode, setPaxiCode] = useState("");

  // Discount code
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; percent: number } | null>(null);
  const [discountError, setDiscountError] = useState("");

  const [formError, setFormError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cartTotal(items);
  const discountAmount = appliedDiscount ? Math.round(subtotal * appliedDiscount.percent) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const selectedDelivery = DELIVERY_RATES[deliveryMethod];
  const shippingFee = discountedSubtotal >= 1500 ? 0 : selectedDelivery.price;
  const finalTotal = discountedSubtotal + shippingFee;

  const applyDiscount = () => {
    setDiscountError("");
    const cleaned = discountCode.trim().toUpperCase();
    if (!cleaned) return;
    const rate = PROMO_CODES[cleaned];
    if (rate !== undefined) {
      setAppliedDiscount({ code: cleaned, percent: rate });
    } else {
      setDiscountError("Invalid promo code");
    }
  };

  const handleCheckout = () => {
    setFormError("");

    if (!email.trim() || !email.includes("@")) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (!phone.trim()) {
      setFormError("Please enter your mobile phone number for delivery notifications.");
      return;
    }
    if (!firstName.trim() || !lastName.trim()) {
      setFormError("Please provide your first and last name.");
      return;
    }

    if (deliveryMethod === "courier_guy") {
      if (!address.trim() || !city.trim() || !postalCode.trim()) {
        setFormError("Please provide your full delivery address, city, and postal code for The Courier Guy.");
        return;
      }
    } else {
      if (!paxiStore.trim()) {
        setFormError("Please provide your nearest PEP store name or PAXI collection code.");
        return;
      }
    }

    setIsProcessing(true);

    const orderId = `BM-${Date.now().toString().slice(-6)}`;
    const summary = items.map((i) => `${i.qty}x ${i.name}${i.size ? ` (${i.size})` : ""}`).join(", ");

    try {
      const existing = JSON.parse(localStorage.getItem("bm_admin_orders") || "[]") as Array<Record<string, unknown>>;
      const newOrder = {
        id: orderId,
        created_at: new Date().toISOString(),
        customer_name: `${firstName} ${lastName}`.trim(),
        customer_email: email,
        customer_phone: phone,
        delivery_method: deliveryMethod === "courier_guy" ? "The Courier Guy" : "PEP PAXI",
        shipping_address:
          deliveryMethod === "courier_guy"
            ? `${address}, ${apartment ? `${apartment}, ` : ""}${suburb ? `${suburb}, ` : ""}${city}, ${province} ${postalCode}`
            : `PEP PAXI: ${paxiStore}${paxiCode ? ` (${paxiCode})` : ""}, ${city || province}`,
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
      // Local storage fallback
    }

    const checkoutPayload: Parameters<typeof initiatePayfastCheckout>[0] = {
      amount: finalTotal,
      itemName: `Black Monarchy: ${summary}`,
      orderId,
    };
    if (email) checkoutPayload.email = email;
    if (firstName) checkoutPayload.firstName = firstName;
    if (lastName) checkoutPayload.lastName = lastName;

    initiatePayfastCheckout(checkoutPayload);
  };

  if (items.length === 0 && !paymentStatus) {
    return (
      <div className="mx-auto max-w-md px-5 pt-36 pb-24 text-center font-sans">
        <p className="text-xl font-medium tracking-tight">Your bag is empty</p>
        <Link
          to="/shop"
          className="press mt-6 inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-xs font-semibold tracking-wider uppercase text-primary-foreground"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pt-20 pb-24 font-sans md:px-8">
      {/* Return to Bag & SSL indicator */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/cart"
          className="press inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Return to bag
        </Link>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3 text-emerald-600 dark:text-emerald-400" />
          <span>Secure 256-Bit SSL Checkout</span>
        </div>
      </div>

      {paymentStatus === "success" && (
        <div className="mb-8 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-foreground">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-5" />
            <p className="text-base font-semibold">Payment Received</p>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Your PayFast payment for order {orderParam ?? ""} was received. We have logged your order and will begin fulfillment shortly.
          </p>
        </div>
      )}

      {paymentStatus === "cancelled" && (
        <div className="mb-8 rounded-2xl border border-border bg-secondary/30 p-6 text-foreground">
          <p className="text-base font-semibold">Payment Cancelled</p>
          <p className="mt-2 text-sm text-muted-foreground">
            The transaction was cancelled. Your items and details are preserved below so you can try again.
          </p>
        </div>
      )}

      {/* Accordion Order Summary Header */}
      <section className="rounded-2xl border border-border/80 bg-card/60 p-5 shadow-xs sm:p-6">
        <button
          type="button"
          onClick={() => setSummaryOpen(!summaryOpen)}
          className="flex w-full items-center justify-between text-left"
          aria-expanded={summaryOpen}
        >
          <span className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
            Order summary ({items.reduce((acc, i) => acc + i.qty, 0)} {items.reduce((acc, i) => acc + i.qty, 0) === 1 ? "item" : "items"})
            {summaryOpen ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
          </span>
          <span className="text-lg font-bold tracking-tight">{rand(finalTotal)}</span>
        </button>

        {summaryOpen && (
          <div className="mt-5 border-t border-border/60 pt-4">
            <ul className="divide-y divide-border/50">
              {items.map((i) => (
                <li key={`${i.id}-${i.size ?? ""}`} className="flex items-center gap-4 py-3">
                  <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-lg bg-slot border border-border/70">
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
                    <p className="truncate text-sm font-medium tracking-tight">{i.name}</p>
                    <p className="text-xs text-muted-foreground">{i.size ? `Size: ${i.size}` : "One Size"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{rand(i.price * i.qty)}</p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Discount Code */}
            <div className="mt-5 flex gap-2">
              <input
                type="text"
                placeholder="Discount code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                className="h-11 flex-1 rounded-xl border border-border bg-background px-4 text-xs uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={applyDiscount}
                className="press h-11 rounded-xl border border-border bg-foreground px-5 text-xs font-semibold uppercase tracking-wider text-background transition-opacity hover:opacity-90"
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

            {/* Totals */}
            <div className="mt-5 space-y-2.5 border-t border-border/60 pt-4 text-sm">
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
                <span>Shipping ({selectedDelivery.name})</span>
                <span className="font-medium text-foreground">
                  {shippingFee === 0 ? "FREE" : rand(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-3 text-base font-bold">
                <span>Total</span>
                <span>{rand(finalTotal)}</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Customer Contact */}
      <section className="mt-8 space-y-4">
        <h2 className="text-base font-semibold tracking-tight">Contact Information</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.co.za"
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground">Mobile phone (for delivery updates)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="082 123 4567"
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Delivery Method Picker */}
      <section className="mt-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">Delivery Method</h2>
          <span className="text-xs text-muted-foreground">South Africa only</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* The Courier Guy */}
          <button
            type="button"
            onClick={() => setDeliveryMethod("courier_guy")}
            className={`press flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
              deliveryMethod === "courier_guy"
                ? "border-foreground bg-foreground/5 shadow-xs ring-1 ring-foreground"
                : "border-border hover:border-foreground/40 bg-card/40"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="size-4" />
                  <span className="text-sm font-semibold tracking-tight">The Courier Guy</span>
                </div>
                <span className="text-sm font-bold">R 100.00</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Door-to-door courier · 2–4 business days</p>
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">Delivered directly to your door</p>
          </button>

          {/* PEP PAXI */}
          <button
            type="button"
            onClick={() => setDeliveryMethod("pep_paxi")}
            className={`press flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
              deliveryMethod === "pep_paxi"
                ? "border-foreground bg-foreground/5 shadow-xs ring-1 ring-foreground"
                : "border-border hover:border-foreground/40 bg-card/40"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Store className="size-4" />
                  <span className="text-sm font-semibold tracking-tight">PEP PAXI</span>
                </div>
                <span className="text-sm font-bold">R 60.00</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Counter-to-counter · 7–9 business days</p>
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">Collect at your nearest PEP store with SMS pin</p>
          </button>
        </div>
      </section>

      {/* Shipping Address Inputs */}
      <section className="mt-8 space-y-4">
        <h2 className="text-base font-semibold tracking-tight">
          {deliveryMethod === "courier_guy" ? "Delivery Address" : "PEP Store Collection Point"}
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-muted-foreground">First name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground">Last name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
            />
          </div>
        </div>

        {deliveryMethod === "courier_guy" ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground">Street address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Monarchy Way"
                className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground">Apartment, suite, unit</label>
                <input
                  type="text"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="Unit 4B (Optional)"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground">Suburb</label>
                <input
                  type="text"
                  value={suburb}
                  onChange={(e) => setSuburb(e.target.value)}
                  placeholder="Sandton"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Johannesburg"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground">Province</label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-3 text-xs focus:border-foreground focus:outline-none"
                >
                  <option value="Gauteng">Gauteng</option>
                  <option value="Western Cape">Western Cape</option>
                  <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                  <option value="Eastern Cape">Eastern Cape</option>
                  <option value="Free State">Free State</option>
                  <option value="Mpumalanga">Mpumalanga</option>
                  <option value="Limpopo">Limpopo</option>
                  <option value="North West">North West</option>
                  <option value="Northern Cape">Northern Cape</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground">Postal code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="2196"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground">PEP store name & location</label>
              <input
                type="text"
                value={paxiStore}
                onChange={(e) => setPaxiStore(e.target.value)}
                placeholder="e.g. PEP Mall of Africa / PEP Rosebank"
                className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground">PAXI collection code (Optional)</label>
                <input
                  type="text"
                  value={paxiCode}
                  onChange={(e) => setPaxiCode(e.target.value)}
                  placeholder="e.g. P1234"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground">Town / City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Midrand"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              You will receive an SMS from PAXI with your collection OTP when the parcel arrives at your chosen PEP store.
            </p>
          </div>
        )}
      </section>

      {/* PayFast Payment Portal Notice & Proceed */}
      <section className="mt-10 rounded-2xl border border-border/80 bg-card/60 p-5 shadow-xs sm:p-6">
        <div className="flex items-center justify-between border-b border-border/60 pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-semibold tracking-tight">PayFast Secure Checkout</span>
          </div>
          <img src={payfastLogo.url} alt="PayFast" className="h-4 w-auto" />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <img src={visaLogo.url} alt="Visa" className="h-3.5 w-auto" />
          <img src={mastercardLogo.url} alt="Mastercard" className="h-3.5 w-auto" />
          <img src={capitecLogo.url} alt="Capitec Pay" className="h-3.5 w-auto" />
          <img src={appleLogo.url} alt="Apple Pay" className="h-3.5 w-auto" />
          <span className="text-xs text-muted-foreground">Instant EFT, Samsung Pay, Zapper, SnapScan</span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          When you click below, you will be securely redirected to PayFast&apos;s encrypted payment gateway to choose your preferred payment method and complete your purchase.
        </p>

        {formError && (
          <div className="mt-4 rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive">
            {formError}
          </div>
        )}

        <button
          type="button"
          onClick={handleCheckout}
          disabled={isProcessing}
          className="press mt-6 flex h-13 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold tracking-wide text-primary-foreground transition-all hover:opacity-95 disabled:opacity-50"
        >
          {isProcessing ? "Connecting to PayFast..." : `Pay with PayFast — ${rand(finalTotal)}`}
        </button>
      </section>
    </div>
  );
}



