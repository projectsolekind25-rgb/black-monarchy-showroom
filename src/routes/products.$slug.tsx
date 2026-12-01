import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/components/site/PageHead";
import { PaymentLogos, PaymentMethods, PayflexNote } from "@/components/site/PaymentBadges";
import { getProduct, formatRand } from "@/lib/products";
import { getCategory, getCollection } from "@/lib/catalog";
import { addToCart } from "@/lib/cart";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => pageHead(
    loaderData ? `${loaderData.name} — Black Monarchy` : "Product not found — Black Monarchy",
    loaderData ? `${loaderData.name} from the Exodus Collection 24/25. ${formatRand(loaderData.price)} at Black Monarchy.` : "This Black Monarchy product could not be found.",
  ),
  component: ProductPage,
  notFoundComponent: () => <div className="px-5 pt-32 pb-24">This product doesn't exist.</div>,
});

function ProductPage() {
  const product = Route.useLoaderData();
  const [added, setAdded] = useState(false);
  const [size, setSize] = useState<string>();
  const category = getCategory(product.category_id);
  const collection = getCollection(product.collection_id);

  return (
    <div data-cat={product.category_id} className="pb-32 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-start">
      <section className="relative h-svh w-full overflow-hidden bg-slot md:sticky md:top-0">
        <img src={product.image} alt="Exodus tee shown in the collection photograph" loading="eager" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        {product.modelNote && (
          <p className="glass absolute bottom-20 left-5 md:bottom-5 rounded-full border border-border px-4 py-2 text-[11px] uppercase tracking-widest text-foreground">{product.modelNote}</p>
        )}
      </section>
      <div className="px-5 pt-8 md:px-10 md:pt-28 lg:px-16">
        <Link to="/shop/$category" params={{ category: product.category_id }} className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <ArrowLeft className="size-4" /> {category?.name}
        </Link>
        <div className="mt-6">
          <Link to="/collections/$collection" params={{ collection: product.collection_id }} className="text-xs uppercase tracking-widest text-accent-cat">{collection?.name} · {collection?.season}</Link>
          <h1 className="mt-5 text-5xl font-extrabold uppercase leading-tight lg:text-7xl">{product.name}</h1>
          <p className="mt-5 text-xl">{formatRand(product.price)}</p>
          <div className="mt-3"><PayflexNote total={product.price} /></div>
          <p className="mt-8 max-w-sm text-sm leading-relaxed text-muted-foreground">The EXODUS tee from Black Monarchy’s 24/25 collection.</p>
          <div className="mt-10 border-t border-border pt-6">
            <fieldset className="mb-8">
              <legend className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Size</legend>
              <div className="flex gap-2">
                {product.sizes.map((option) => <Button key={option} type="button" variant={size === option ? "default" : "outline"} aria-pressed={size === option} aria-label={`Size ${option}`} className="press h-11 w-14 rounded-full shadow-none" onClick={() => { setSize(option); setAdded(false); }}>{option}</Button>)}
              </div>
            </fieldset>
            <PaymentMethods className="mb-6" />
            <Button disabled={!size} className="press h-12 w-full rounded-full shadow-none" onClick={() => {
              if (!size) return;
              addToCart({ id: product.id, name: product.name, price: product.price, size });
              setAdded(true);
            }}>
              {added ? <Check /> : <ShoppingBag />} {added ? "Added to Bag" : size ? "Add to Bag" : "Select a Size"}
            </Button>
            {added && <Button asChild variant="outline" className="press mt-3 h-12 w-full rounded-full shadow-none"><Link to="/cart">View Bag</Link></Button>}
            <p role="status" className="mt-4 min-h-5 text-xs text-muted-foreground">{added ? "Your bag has been updated. Checkout is not available yet." : "Checkout is not available yet."}</p>
            <PaymentLogos className="mt-4" />
          </div>
        </div>
      </div>
    </div>
  );
}