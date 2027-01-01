import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CATEGORIES, CURRENT_COLLECTION, getCategory } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ProductCard";
import { productsForCategory, useProducts } from "@/lib/products";
import { CATEGORY_IMAGES } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";

const shortCategoryName = (name: string) => name.replace(/\s+wear$/i, "");

export const Route = createFileRoute("/shop/$category")({
  loader: ({ params }) => {
    const cat = getCategory(params.category);
    if (!cat) throw notFound();
    return cat;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(`${loaderData.name} — Black Monarchy`, loaderData.blurb)
      : { meta: [{ title: "Not found — Black Monarchy" }, { name: "robots", content: "noindex" }] },
  component: CategoryPage,
  notFoundComponent: () => <div className="px-5 pt-32 pb-24 text-center">This category doesn't exist.</div>,
  errorComponent: () => <div className="px-5 pt-32 pb-24 text-center">This page didn't load.</div>,
});

function CategoryPage() {
  const cat = Route.useLoaderData();
  const allProducts = useProducts();
  const products = productsForCategory(cat.slug, allProducts);

  return (
    <div data-cat={cat.slug}>
      <section className="relative h-[78svh] min-h-[480px] bg-slot">
        <img
          src={CATEGORY_IMAGES[cat.slug]}
          alt={`${cat.name} — Black Monarchy`}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-12 md:px-8">
          <h1 className="rise font-sans text-lg font-semibold uppercase tracking-[0.22em] text-white drop-shadow-sm sm:text-xl md:text-lg xl:text-xl">
            {shortCategoryName(cat.name)}
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/85 drop-shadow-sm">
            {cat.blurb}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-3 py-12 md:px-8 md:py-16">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-accent-cat px-4 py-2 text-xs uppercase tracking-widest text-accent-cat">
            {CURRENT_COLLECTION.name} {CURRENT_COLLECTION.season}
          </span>
          {CATEGORIES.filter((c) => c.slug !== cat.slug).map((c) => (
            <Link
              key={c.slug}
              to="/shop/$category"
              params={{ category: c.slug }}
              className="press rounded-full border border-border px-4 py-2 text-xs uppercase tracking-widest text-muted-foreground"
            >
              {shortCategoryName(c.name)}
            </Link>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-2 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {products.length === 0 && (
          <p className="mt-12 text-sm text-muted-foreground">No products available in this category yet.</p>
        )}
      </div>
    </div>
  );
}




