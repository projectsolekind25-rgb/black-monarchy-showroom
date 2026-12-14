import { Link } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  useCart,
  cartCount,
  cartTotal,
  removeFromCart,
  updateQty,
  useCartDrawer,
  setCartDrawerOpen,
  closeCartDrawer,
} from "@/lib/cart";
import { formatRand } from "@/lib/products";
import { PayflexNote } from "@/components/site/PaymentBadges";
import { BagIcon } from "@/components/site/Icons";
import { Plus, Minus, Trash2, ArrowRight } from "lucide-react";

export function CartDrawer() {
  const open = useCartDrawer();
  const items = useCart();
  const count = cartCount(items);
  const subtotal = cartTotal(items);

  return (
    <Sheet open={open} onOpenChange={setCartDrawerOpen}>
      <SheetContent
        side="right"
        className="flex h-full w-[92vw] max-w-md flex-col border-l border-border bg-background p-0 sm:max-w-lg"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-baseline gap-2.5">
            <SheetTitle className="font-sans text-base font-semibold tracking-wide text-foreground">
              Shopping Bag
            </SheetTitle>
            <span className="text-xs font-medium text-muted-foreground">
              ({count} {count === 1 ? "item" : "items"})
            </span>
          </div>
        </div>

        {/* Content */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="grid size-16 place-items-center rounded-2xl bg-secondary text-foreground/40 sm:size-20">
              <BagIcon className="size-8 stroke-[1.4] sm:size-10" />
            </div>
            <p className="mt-5 font-sans text-base font-medium text-foreground">Your bag is empty</p>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Items you add from the Exodus Collection will appear here.
            </p>
            <Link
              to="/shop"
              onClick={closeCartDrawer}
              className="press mt-6 inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-secondary"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <>
            {/* Scrollable Items List */}
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6 py-2">
              {items.map((i) => (
                <li
                  key={`${i.id}-${i.size ?? ""}`}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-4"
                >
                  {/* Thumbnail */}
                  {i.image ? (
                    <div className="relative aspect-[3/4] w-16 overflow-hidden rounded-lg bg-slot sm:w-20">
                      <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div className="aspect-[3/4] w-16 rounded-lg bg-slot sm:w-20" />
                  )}

                  {/* Details */}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium uppercase tracking-wider text-foreground sm:text-sm">
                      {i.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {i.size ? `Size ${i.size}` : "One Size"}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-foreground">
                      {formatRand(i.price)}
                    </p>

                    {/* Quantity Selector */}
                    <div className="mt-2.5 inline-flex items-center rounded-lg border border-border bg-background">
                      <button
                        type="button"
                        onClick={() => updateQty(i.id, i.size, -1)}
                        className="press grid size-7 place-items-center text-muted-foreground hover:text-foreground"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium text-foreground">
                        {i.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(i.id, i.size, 1)}
                        className="press grid size-7 place-items-center text-muted-foreground hover:text-foreground"
                        aria-label="Increase quantity"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                  </div>

                  {/* Price & Remove */}
                  <div className="flex flex-col items-end justify-between self-stretch py-1">
                    <p className="text-xs font-semibold text-foreground sm:text-sm">
                      {formatRand(i.price * i.qty)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeFromCart(i.id, i.size)}
                      className="press p-1 text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${i.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {/* Footer / Checkout */}
            <div className="border-t border-border bg-background px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Subtotal</span>
                <span className="font-sans text-base font-bold text-foreground">
                  {formatRand(subtotal)}
                </span>
              </div>

              <div className="mt-3">
                <PayflexNote total={subtotal} />
              </div>

              <Link
                to="/checkout"
                onClick={closeCartDrawer}
                className="press mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-semibold uppercase tracking-wider text-primary-foreground hover:opacity-90 sm:text-sm"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="size-4" />
              </Link>

              <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                <Link
                  to="/cart"
                  onClick={closeCartDrawer}
                  className="underline hover:text-foreground"
                >
                  View full bag page
                </Link>
                <span>Courier Guy · PEP PAXI</span>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
