import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CATEGORIES, getCollection, type CategorySlug } from "@/lib/catalog";
import { COLLECTION_IMAGES } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";
import { ProductCard } from "@/components/site/ProductCard";
import { productsForCollection } from "@/lib/products";

export const Route = createFileRoute("/collections/$collection")({
  validateSearch: (search: Record<string, unknown>): { cat?: CategorySlug } => {
    const match = CATEGORIES.find((c) => c.slug === search["cat"]);
    return match ? { cat: match.slug } : {};
  },
  loader: ({ params }) => {
    const col = getCollection(params.collection);
    if (!col) throw notFound();
    return col;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(`${loaderData.name} — Black Monarchy`, `Black Monarchy ${loaderData.label} collection.`)
      : { meta: [{ title: "Not found — Black Monarchy" }, { name: "robots", content: "noindex" }] },
  component: CollectionPage,
  notFoundComponent: () => <div className="px-5 pt-32 pb-24 text-center">This collection doesn't exist.</div>,
  errorComponent: () => <div className="px-5 pt-32 pb-24 text-center">This page didn't load.</div>,
});

const tabCls =
  "press shrink-0 border-b pb-2 text-xs uppercase tracking-[0.3em] whitespace-nowrap aria-[current=true]:border-foreground aria-[current=true]:text-foreground border-transparent text-muted-foreground hover:text-foreground";
const viewCls = "press grid size-9 place-items-center text-muted-foreground aria-pressed:text-foreground";

function CollectionPage() {
  const col = Route.useLoaderData();
  const { cat } = Route.useSearch();
  const [columns, setColumns] = useState<1 | 2>(2);
  const products = productsForCollection(col.slug, cat);
  const photo = COLLECTION_IMAGES[col.slug];

  return (
    <div>
      <section className="relative h-[68svh] min-h-[420px] w-full overflow-hidden bg-slot">
        {photo && (
          <img src={photo} alt={`${col.name} — Black Monarchy`} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-background/85 via-background/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-8 md:px-8 md:pb-12">
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Collection · {col.label}</p>
          <h1 className="rise mt-2 text-[13vw] font-extrabold uppercase md:text-8xl">{col.name}</h1>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-3 pt-6 pb-20 md:px-8 md:pt-8">
        <nav aria-label="Filter this collection" className="flex gap-7 overflow-x-auto px-2 md:px-0">
          <Link to="/collections/$collection" params={{ collection: col.slug }} search={{}} replace resetScroll={false} aria-current={!cat} className={tabCls}>
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link key={c.slug} to="/collections/$collection" params={{ collection: col.slug }} search={{ cat: c.slug }} replace resetScroll={false} aria-current={cat === c.slug} className={tabCls}>
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="mt-4 flex justify-end gap-1">
          <button type="button" aria-label="One per row" aria-pressed={columns === 1} onClick={() => setColumns(1)} className={viewCls}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5"><rect x="5" y="5" width="14" height="14" rx="1.5" /></svg>
          </button>
          <button type="button" aria-label="Two per row" aria-pressed={columns === 2} onClick={() => setColumns(2)} className={viewCls}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5"><rect x="4" y="4" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" /></svg>
          </button>
        </div>

        <div className={`mt-4 grid gap-x-2 gap-y-10 ${columns === 1 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"}`}>
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        {products.length === 0 && <p className="mt-10 px-2 text-sm text-muted-foreground md:px-0">No pieces here yet.</p>}
      </div>
    </div>
  );
}
