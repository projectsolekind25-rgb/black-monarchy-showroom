import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CATEGORIES, CURRENT_COLLECTION, getCategory } from "@/lib/catalog";
import { ImageSlot } from "@/components/site/ImageSlot";
import { CATEGORY_IMAGES } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";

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
  return (
    <div data-cat={cat.slug}>
      <section className="relative h-[78svh] min-h-[480px] bg-slot">
        <img src={CATEGORY_IMAGES[cat.slug]} alt={`${cat.name} — Black Monarchy`} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-background/80 via-background/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-12 md:px-8">
          <span className="text-xs font-medium tracking-[0.3em] text-accent-cat">{cat.kicker} / {CATEGORIES.length.toString().padStart(2, "0")}</span>
          <h1 className="rise mt-3 text-[15vw] font-extrabold uppercase md:text-[10vw] lg:text-[8.5rem]">{cat.name}</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{cat.blurb}</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-8">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-accent-cat px-4 py-2 text-xs uppercase tracking-widest text-accent-cat">
            {CURRENT_COLLECTION.name} {CURRENT_COLLECTION.season}
          </span>
          {CATEGORIES.filter((c) => c.slug !== cat.slug).map((c) => (
            <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }} className="press rounded-full border border-border px-4 py-2 text-xs uppercase tracking-widest text-muted-foreground">
              {c.name}
            </Link>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i}>
              <ImageSlot ratio="4/5" />
              <div className="mt-3 h-3 w-2/3 bg-secondary" />
              <div className="mt-2 h-3 w-1/4 bg-secondary" />
            </div>
          ))}
        </div>
        <p className="mt-12 text-center text-xs text-muted-foreground">Products appear here once the catalogue is connected.</p>
      </div>
    </div>
  );
}
