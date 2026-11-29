import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CATEGORIES, getCollection } from "@/lib/catalog";
import { ImageSlot } from "@/components/site/ImageSlot";
import { pageHead } from "@/components/site/PageHead";
import { ProductCard } from "@/components/site/ProductCard";
import { productsForCollection } from "@/lib/products";

export const Route = createFileRoute("/collections/$collection")({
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

function CollectionPage() {
  const col = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 md:px-8">
      <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Collection · {col.label}</p>
      <h1 className="mt-3 text-6xl font-extrabold uppercase md:text-8xl">{col.name}</h1>
      <ImageSlot ratio="21/9" label={col.label} className="mt-12" />
      <div className="mt-10 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }} className="press rounded-full border border-border px-4 py-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
            {c.name}
          </Link>
        ))}
      </div>
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
        {productsForCollection(col.slug).map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </div>
  );
}
