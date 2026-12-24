import { useRef, useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/components/site/PageHead";
import { HeartIcon } from "@/components/site/Icons";
import { PaymentLogos, PaymentMethods, PayflexNote } from "@/components/site/PaymentBadges";
import { formatRand, getProduct, getStoredProducts, productImages, useProducts } from "@/lib/products";
import { addToCart, openCartDrawer } from "@/lib/cart";
import { toggleWishlist, useWishlist } from "@/lib/wishlist";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product =
      getProduct(params.slug) ??
      (typeof window !== "undefined" ? getProduct(params.slug, getStoredProducts()) : undefined);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData ? `${loaderData.name} — Black Monarchy` : "Product not found — Black Monarchy",
      loaderData
        ? `${loaderData.name} from the Exodus Collection 24/25. ${formatRand(loaderData.price)} at Black Monarchy.`
        : "This Black Monarchy product could not be found.",
    ),
  component: ProductPage,
  notFoundComponent: () => <div className="px-5 pt-32 pb-24">This product doesn't exist.</div>,
});

function ProductPage() {
  const loaderProduct = Route.useLoaderData();
  const liveProducts = useProducts();
  const product = liveProducts.find((p) => p.slug === loaderProduct.slug) ?? loaderProduct;

  const wishlist = useWishlist();
  const saved = wishlist.includes(product.slug);

  const [added, setAdded] = useState(false);
  const [size, setSize] = useState<string>();
  const [active, setActive] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);

  const images = productImages(product);
  const hasMultiple = images.length > 1;

  const scrollToSlide = (index: number) => {
    const el = galleryRef.current;
    if (!el) return;
    setActive(index);
    el.scrollTo({
      left: index * el.clientWidth,
      behavior: "smooth",
    });
  };

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== active && next >= 0 && next < images.length) {
      setActive(next);
    }
  };

  return (
    <div
      data-cat={product.category_id}
      className="pb-12 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-start md:pb-16"
    >
      <section aria-label="Product photos" className="md:sticky md:top-0">
        <div
          className={`relative w-full overflow-hidden bg-slot ${
            hasMultiple ? "md:h-[calc(100svh-11rem)]" : "md:h-[calc(100svh-3.5rem)]"
          }`}
        >
          {/* Sideways swipe/scroll gallery */}
          <div
            ref={galleryRef}
            onScroll={handleGalleryScroll}
            className="flex h-full w-full snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((src, index) => (
              <div
                key={`${src}-${index}`}
                className="relative w-full shrink-0 snap-center snap-always md:h-full"
              >
                <img
                  src={src}
                  alt={`${product.name} — photo ${index + 1} of ${images.length}`}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  decoding="async"
                  className={
                    hasMultiple
                      ? "block aspect-[4/5] w-full object-cover md:aspect-auto md:h-full"
                      : "block h-auto w-full md:h-full md:object-cover"
                  }
                />
                {product.modelNote && index === 0 && (
                  <p className="glass absolute bottom-3 left-3 rounded-full border border-border px-3 py-1.5 text-[10px] uppercase tracking-widest text-foreground md:bottom-5 md:left-5">
                    {product.modelNote}
                  </p>
                )}
              </div>
            ))}
          </div>

          {hasMultiple && (
            <span className="glass pointer-events-none absolute right-3 bottom-3 rounded-full border border-border px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-foreground md:right-5 md:bottom-5">
              {active + 1} / {images.length}
            </span>
          )}
        </div>

        {/* Scrollable thumbnail strip when multiple photos exist */}
        {hasMultiple && (
          <ul className="flex gap-2 overflow-x-auto px-5 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:px-8">
            {images.map((src, index) => (
              <li key={`${src}-thumb-${index}`} className="w-16 shrink-0 sm:w-20">
                <button
                  type="button"
                  aria-label={`Show photo ${index + 1}`}
                  aria-pressed={index === active}
                  onClick={() => scrollToSlide(index)}
                  className={`press relative block aspect-square w-full overflow-hidden rounded-none border bg-slot transition-opacity ${
                    index === active ? "border-foreground opacity-100" : "border-border opacity-60 hover:opacity-90"
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="px-5 pt-4 md:px-10 md:pt-24 lg:px-16">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-serif text-xl font-normal uppercase leading-tight tracking-[0.1em] md:text-2xl lg:text-3xl">
            {product.name}
          </h1>
          <button
            type="button"
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={saved}
            onClick={() => toggleWishlist(product.slug)}
            className="press grid size-10 shrink-0 place-items-center rounded-full border border-border text-foreground transition-colors hover:border-foreground"
          >
            <HeartIcon filled={saved} className="size-4" />
          </button>
        </div>

        <p className="mt-1 text-lg font-semibold">{formatRand(product.price)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <PaymentLogos />
          <span className="text-sm font-medium text-payflex dark:text-muted-foreground">
            Buy now. Pay later.
          </span>
        </div>
        <div className="mt-2">
          <PayflexNote total={product.price} />
        </div>

        {/* Size Selection */}
        <fieldset className="mt-5">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]">Size</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <Button
                key={option}
                type="button"
                variant={size === option ? "default" : "outline"}
                aria-pressed={size === option}
                aria-label={`Size ${option}`}
                onClick={() => setSize(option)}
                className="h-10 min-w-12 px-3 text-xs uppercase"
              >
                {option}
              </Button>
            ))}
          </div>
        </fieldset>

        {/* Payment Badges */}
        <div className="mt-5">
          <PaymentMethods />
        </div>

        {/* Actions: Add to Bag & View Bag */}
        <div className="mt-6 flex items-center gap-3">
          <Button
            size="lg"
            className="press h-12 flex-1 truncate rounded-full px-4 text-xs font-medium uppercase tracking-wider sm:text-sm"
            disabled={!size}
            onClick={() => {
              if (!size) return;
              addToCart({
                id: product.id,
                name: product.name,
                price: product.price,
                size,
                image: product.image,
                slug: product.slug,
              });
              setAdded(true);
              setTimeout(() => setAdded(false), 2400);
              openCartDrawer();
            }}
          >
            {added ? (
              <span className="inline-flex items-center gap-2">
                <Check className="size-4" /> Added to bag
              </span>
            ) : size ? (
              `Add to Bag — Size ${size}`
            ) : (
              "Select a Size"
            )}
          </Button>
          <button
            type="button"
            onClick={openCartDrawer}
            className="press inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-border px-5 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground sm:text-sm"
          >
            View Bag
          </button>
        </div>

        {/* Product Description */}
        {product.description && (
          <div className="mt-6 border-t border-border pt-6">
            <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
          </div>
        )}

        <div className="mt-8 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>Exodus Collection 24/25 · Limited production run</p>
          <p className="mt-1">Free standard courier within South Africa on orders over R1,500.</p>
        </div>
      </div>
    </div>
  );
}




