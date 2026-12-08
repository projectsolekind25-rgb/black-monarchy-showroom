import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { pageHead } from "@/components/site/PageHead";
import { PaymentLogos, PayflexNote } from "@/components/site/PaymentBadges";
import { cartTotal, removeFromCart, useCart } from "@/lib/cart";
import { initiatePayfastCheckout } from "@/lib/payfast";

export const Route = createFileRoute("/cart")({
  head: () => pageHead("Cart — Black Monarchy", "Your Black Monarchy cart."),
  component: Cart,
});

const rand = (n: number) => `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}`;

function Cart() {
  const items = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const status = urlParams.get("status");
      if (status) {
        setPaymentStatus(status);
      }
    }
  }, []);

  const handleCheckout = () => {
    if (items.length === 0) return;
    setIsProcessing(true);

    const total = cartTotal(items);
    const orderId = `BM-${Date.now().toString().slice(-6)}`;
    const summary = items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} x${i.qty}`).join(", ");

    initiatePayfastCheckout({
      amount: total,
      itemName: `Black Monarchy: ${summary}`,
      orderId,
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-5 pt-28 pb-24 md:px-8">
      <h1 className="font-serif text-5xl font-extrabold uppercase tracking-[0.12em] md:text-7xl">Cart</h1>

      {paymentStatus === "success" && (
        <div className="mt-8 border border-primary bg-primary/5 p-6 text-foreground">
          <p className="font-serif text-lg font-semibold uppercase tracking-wider">Payment Received</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Your PayFast Sandbox test payment was successful. We have received your order simulation.
          </p>
        </div>
      )}

      {paymentStatus === "cancelled" && (
        <div className="mt-8 border border-border bg-secondary/30 p-6 text-foreground">
          <p className="font-serif text-lg font-semibold uppercase tracking-wider">Payment Cancelled</p>
          <p className="mt-2 text-sm text-muted-foreground">
            The transaction was cancelled. You can review your cart and try again.
          </p>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-14">
          <p className="text-sm text-muted-foreground">Your cart is empty.</p>
          <Link
            to="/shop"
            className="press mt-8 inline-flex h-12 items-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-12 divide-y divide-border border-y border-border">
            {items.map((i) => (
              <li
                key={`${i.id}-${i.size ?? ""}`}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-5"
              >
                {i.image ? (
                  <div className="relative aspect-[3/4] w-16 overflow-hidden bg-slot sm:w-20">
                    <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <div className="aspect-[3/4] w-16 bg-slot sm:w-20" />
                )}
                <div className="min-w-0">
                  <p className="truncate font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {i.size ? `Size ${i.size} · ` : ""}Qty {i.qty}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{rand(i.price * i.qty)}</p>
                  <button
                    type="button"
                    onClick={() => removeFromCart(i.id, i.size)}
                    className="press mt-1 text-xs text-muted-foreground underline"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Subtotal</span>
            <span className="text-lg font-semibold">{rand(cartTotal(items))}</span>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            disabled={isProcessing}
            className="press mt-8 flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
          >
            {isProcessing ? "Connecting to PayFast..." : "Pay with PayFast (Sandbox Test)"}
          </button>

          <div className="mt-6 space-y-3">
            <PayflexNote total={cartTotal(items)} />
            <PaymentLogos />
          </div>
        </>
      )}
    </div>
  );
}

