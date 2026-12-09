import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/components/site/PageHead";
import { BagIcon } from "@/components/site/Icons";
import { cartTotal, removeFromCart, useCart } from "@/lib/cart";
import { PayflexNote } from "@/components/site/PaymentBadges";

export const Route = createFileRoute("/cart")({
  head: () => pageHead("Cart — Black Monarchy", "Your Black Monarchy bag."),
  component: CartPage,
});

const rand = (n: number) => `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CartPage() {
  const items = useCart();

  // 1. When cart is empty: no text at all, just the bag logo in the center
  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-5">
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

  const subtotal = cartTotal(items);

  return (
    <div className="mx-auto max-w-3xl px-5 pt-28 pb-24 md:px-8">
      <h1 className="font-serif text-4xl font-extrabold uppercase tracking-[0.12em] md:text-6xl">Bag</h1>

      <ul className="mt-10 divide-y divide-border border-y border-border">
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
              <p className="truncate text-sm font-semibold uppercase tracking-wider">{i.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {i.size ? `Size ${i.size} · ` : ""}Qty {i.qty}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold">{rand(i.price * i.qty)}</p>
              <button
                type="button"
                onClick={() => removeFromCart(i.id, i.size)}
                className="press mt-1 text-xs text-muted-foreground underline hover:text-foreground"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-between border-b border-border pb-6">
        <span className="text-sm text-muted-foreground">Subtotal</span>
        <span className="font-serif text-xl font-bold">{rand(subtotal)}</span>
      </div>

      <div className="mt-4">
        <PayflexNote total={subtotal} />
      </div>

      <Link
        to="/checkout"
        className="press mt-8 flex h-13 w-full items-center justify-center rounded-full bg-primary text-xs font-bold uppercase tracking-widest text-primary-foreground sm:text-sm"
      >
        Proceed to Checkout
      </Link>
    </div>
  );
}



