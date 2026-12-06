import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/components/site/PageHead";
import { PaymentLogos, PayflexNote } from "@/components/site/PaymentBadges";
import { cartTotal, removeFromCart, useCart } from "@/lib/cart";

export const Route = createFileRoute("/cart")({
  head: () => pageHead("Cart — Black Monarchy", "Your Black Monarchy cart."),
  component: Cart,
});

const rand = (n: number) => `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}`;

function Cart() {
  const items = useCart();
  return (
    <div className="mx-auto max-w-3xl px-5 pt-28 pb-24 md:px-8">
      <h1 className="text-6xl font-extrabold uppercase md:text-8xl">Cart</h1>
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
                {/* Square-cornered editorial product image thumbnail */}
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
            disabled
            className="mt-8 h-12 w-full rounded-full bg-primary text-sm font-medium text-primary-foreground opacity-50"
          >
            Checkout — coming soon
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
