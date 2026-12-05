import { createFileRoute, Link } from "@tanstack/react-router";
import { CATEGORIES, CURRENT_COLLECTION } from "@/lib/catalog";
import { ImageSlot } from "@/components/site/ImageSlot";
import { CATEGORY_IMAGES, HERO_IMAGE } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";

export const Route = createFileRoute("/")({
  head: () => pageHead("Black Monarchy — Exodus Collection 24/25", "South African fashion house Black Monarchy. Discover the Exodus Collection 24/25."),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-slot">
        {/* Hero image/video slot — brand photography goes here */}
        <img src={HERO_IMAGE} alt="Exodus Collection — model in the EXODUS tee at an arched church door" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-background/80 via-background/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-12 md:px-8 md:pb-16">
          <p className="rise text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            {CURRENT_COLLECTION.name} · {CURRENT_COLLECTION.season}
          </p>
          <h1 className="rise mt-4 text-[18vw] font-extrabold uppercase md:text-[11vw] lg:text-[9.5rem]">Exodus</h1>
          <Link to="/collections/$collection" params={{ collection: CURRENT_COLLECTION.slug }} className="press rise mt-8 inline-flex h-12 items-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground">
            Shop Current Collection
          </Link>
        </div>
      </section>

      <section aria-label="Shop by category" className="grid gap-px bg-border md:grid-cols-3">
        {CATEGORIES.map((c) => (
          <div key={c.slug} data-cat={c.slug} className="relative">
            <ImageSlot ratio="3/4" src={CATEGORY_IMAGES[c.slug]} alt={c.name} />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/90 via-background/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-end gap-3.5 p-5 sm:flex-row sm:items-end sm:justify-between md:flex-col md:items-start md:p-6 xl:flex-row xl:items-end xl:justify-between">
              <div className="min-w-0">
                <span className="text-xs tracking-[0.3em] text-accent-cat">{c.kicker}</span>
                <h2 className="mt-1 text-2xl font-bold uppercase sm:text-3xl md:text-2xl xl:text-3xl">{c.name}</h2>
              </div>
              <Link to="/shop/$category" params={{ category: c.slug }} className="press shrink-0 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground md:h-11 md:px-6">
                Shop Now
              </Link>
            </div>
          </div>
        ))}
      </section>

      <section aria-label="About Black Monarchy" className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-24 md:grid-cols-12 md:px-8">
        <ImageSlot ratio="4/5" label="About" className="md:col-span-7" />
        <div className="md:col-span-4 md:col-start-9">
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Brand Story</p>
          <h2 className="mt-4 text-5xl font-extrabold uppercase md:text-6xl">Born to rule the street.</h2>
          <p className="mt-6 text-[15px] leading-[1.8] text-muted-foreground">
            Black Monarchy is a South African label built on the idea that what you wear is a declaration. Every piece is designed to carry weight — in fabric, in fit and in meaning.
          </p>
          <Link to="/about" className="press mt-8 inline-flex h-12 items-center rounded-full border border-foreground px-7 text-sm font-medium">
            Read Our Story
          </Link>
        </div>
      </section>
    </>
  );
}

