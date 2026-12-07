import { createFileRoute, Link } from "@tanstack/react-router";
import { CATEGORIES, CURRENT_COLLECTION } from "@/lib/catalog";
import { ImageSlot } from "@/components/site/ImageSlot";
import { CATEGORY_IMAGES } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";

export const Route = createFileRoute("/shop/")({
  head: () => pageHead("Shop — Black Monarchy", "Shop Men's Wear, Women's Wear and Accessories from Black Monarchy."),
  component: Shop,
});

function Shop() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 md:px-8">
      <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">{CURRENT_COLLECTION.name} {CURRENT_COLLECTION.season}</p>
      <h1 className="mt-3 font-serif text-5xl font-normal uppercase tracking-[0.14em] md:text-7xl">Shop</h1>
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c, i) => (
          <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }} data-cat={c.slug} className={`press group block ${i === 0 ? "md:col-span-2 lg:col-span-1" : ""}`}>
            <ImageSlot ratio="3/4" label={c.name} src={CATEGORY_IMAGES[c.slug]} alt={c.name} />
            <div className="mt-4 flex items-baseline justify-between">
              <h2 className="font-serif text-2xl font-normal uppercase tracking-[0.12em]">{c.name}</h2>
              <span className="text-xs text-accent-cat">{c.kicker}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

