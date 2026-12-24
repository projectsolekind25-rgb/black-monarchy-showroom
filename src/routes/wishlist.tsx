import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/components/site/PageHead";
import { ProductCard } from "@/components/site/ProductCard";
import { HeartIcon } from "@/components/site/Icons";
import { CURRENT_COLLECTION } from "@/lib/catalog";
import { useProducts } from "@/lib/products";
import { clearWishlist, useWishlist } from "@/lib/wishlist";

export const Route = createFileRoute("/wishlist")({
  head: () => pageHead("Wishlist — Black Monarchy", "Your saved Black Monarchy pieces."),
  component: WishlistPage,
});

function WishlistPage() {
  const savedSlugs = useWishlist();
  const products = useProducts();

  const savedProducts = savedSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-24 pb-24 md:px-8 md:pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/50 pb-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Saved Pieces
          </p>
          <h1 className="mt-1 font-serif text-3xl font-normal uppercase tracking-[0.12em] md:text-5xl">
            Wishlist
          </h1>
        </div>

        {savedProducts.length > 0 && (
          <div className="flex items-center gap-4">
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {savedProducts.length} {savedProducts.length === 1 ? "piece" : "pieces"}
            </span>
            <button
              type="button"
              onClick={clearWishlist}
              className="press text-xs uppercase tracking-[0.18em] text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {savedProducts.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-2 gap-y-8 sm:gap-x-4 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="grid size-14 place-items-center rounded-full border border-border text-muted-foreground">
            <HeartIcon className="size-6" />
          </div>
          <p className="mt-5 font-serif text-lg uppercase tracking-[0.12em] text-foreground">
            Nothing saved yet
          </p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Tap the heart on any piece to keep it here for later.
          </p>
          <Link
            to="/collections/$collection"
            params={{ collection: CURRENT_COLLECTION.slug }}
            className="press mt-7 inline-flex h-11 items-center justify-center rounded-full bg-foreground px-7 text-xs font-medium uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90"
          >
            Explore {CURRENT_COLLECTION.name}
          </Link>
        </div>
      )}
    </div>
  );
}

