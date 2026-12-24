import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CATEGORIES, getCollection, getCategory, type CategorySlug } from "@/lib/catalog";
import { COLLECTION_IMAGES } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";
import { ProductCard } from "@/components/site/ProductCard";
import { productsForCollection, useProducts } from "@/lib/products";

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

const viewCls =
  "press grid size-8 place-items-center text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground";

function CollectionPage() {
  const col = Route.useLoaderData();
  const { cat } = Route.useSearch();
  const [columns, setColumns] = useState<1 | 2>(2);
  const [filterOpen, setFilterOpen] = useState(false);

  const allProducts = useProducts();
  const products = productsForCollection(col.slug, cat, allProducts);
  const photo = COLLECTION_IMAGES[col.slug];
  const activeCategory = cat ? getCategory(cat) : undefined;

  return (
    <div className="relative">
      {/* Pinned Still Hero Banner */}
      <section className="sticky top-0 z-0 h-[68svh] min-h-[460px] w-full overflow-hidden bg-slot md:h-[75svh]">
        {photo && (
          <img
            src={photo}
            alt={`${col.name} — Black Monarchy`}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        {/* Crisp dark bottom vignette for legibility */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />

        {/* Lowered Collection Heading with Cinzel serif font */}
        <div className="absolute inset-x-0 bottom-10 mx-auto max-w-[1440px] px-4 md:bottom-12 md:px-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/80 drop-shadow-sm">
            {col.label}
          </p>
          <h1 className="rise mt-1 font-serif text-3xl font-normal uppercase tracking-[0.14em] text-white drop-shadow-sm sm:text-4xl md:text-5xl">
            {col.name}
          </h1>
        </div>
      </section>

      {/* Sliding Product Sheet Overlapping Hero Photo */}
      <div className="relative z-10 -mt-7 min-h-screen rounded-t-[28px] border-t border-border/30 bg-background px-2 pt-4 pb-24 shadow-2xl sm:-mt-8 sm:px-4 md:-mt-9 md:rounded-t-[36px] md:px-8 md:pt-6">
        <div className="mx-auto max-w-[1440px]">
          {/* Minimalist Filter & Grid Bar */}
          <div className="flex items-center justify-between border-b border-border/40 px-2 pb-3 sm:px-0">
            {/* Filter Toggle Button */}
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="press inline-flex items-center gap-2 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-opacity hover:opacity-75"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="size-4"
              >
                <path d="M4 6h16M4 12h11M4 18h7" />
              </svg>
              <span>Filter</span>
              {activeCategory && (
                <span className="ml-1 text-[10px] lowercase text-muted-foreground">
                  ({activeCategory.name})
                </span>
              )}
            </button>

            {/* View Switcher Icons */}
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="One per row"
                aria-pressed={columns === 1}
                onClick={() => setColumns(1)}
                className={viewCls}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-4">
                  <rect x="5" y="4" width="14" height="16" rx="1" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Two per row"
                aria-pressed={columns === 2}
                onClick={() => setColumns(2)}
                className={viewCls}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-4">
                  <rect x="4" y="4" width="6.5" height="6.5" rx="0.75" />
                  <rect x="13.5" y="4" width="6.5" height="6.5" rx="0.75" />
                  <rect x="4" y="13.5" width="6.5" height="6.5" rx="0.75" />
                  <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="0.75" />
                </svg>
              </button>
            </div>
          </div>

          {/* Expanded Product Grid */}
          <div
            className={`mt-4 grid gap-x-2 gap-y-8 sm:gap-x-4 sm:gap-y-10 ${
              columns === 1 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
            }`}
          >
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {products.length === 0 && (
            <p className="py-20 text-center text-xs uppercase tracking-[0.25em] text-muted-foreground">
              No pieces in this category yet.
            </p>
          )}
        </div>
      </div>

      {/* Slide-out Filter Sheet */}
      {filterOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center">
          <div
            className="w-full max-w-md rounded-t-[28px] border border-border/40 bg-background p-6 shadow-2xl sm:rounded-[24px]"
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
          >
            <div className="flex items-center justify-between border-b border-border/40 pb-4">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Filter Collection</h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="press p-1 text-muted-foreground hover:text-foreground"
                aria-label="Close filters"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-5 space-y-2">
              <Link
                to="/collections/$collection"
                params={{ collection: col.slug }}
                search={{}}
                replace
                resetScroll={false}
                onClick={() => setFilterOpen(false)}
                className={`flex w-full items-center justify-between p-3.5 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                  !cat ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
              >
                <span>All Pieces</span>
                {!cat && <span>✓</span>}
              </Link>

              {CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  to="/collections/$collection"
                  params={{ collection: col.slug }}
                  search={{ cat: c.slug }}
                  replace
                  resetScroll={false}
                  onClick={() => setFilterOpen(false)}
                  className={`flex w-full items-center justify-between p-3.5 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                    cat === c.slug ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                >
                  <span>{c.name}</span>
                  {cat === c.slug && <span>✓</span>}
                </Link>
              ))}
            </div>

            <div className="mt-6 pt-2">
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="press w-full bg-foreground py-3.5 text-center text-xs font-bold uppercase tracking-[0.2em] text-background"
              >
                View Products
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}





