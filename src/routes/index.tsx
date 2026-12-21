import { createFileRoute, Link } from "@tanstack/react-router";
import { CATEGORIES, CURRENT_COLLECTION } from "@/lib/catalog";
import { ImageSlot } from "@/components/site/ImageSlot";
import { CATEGORY_IMAGES, HERO_IMAGE } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";
import logoAsset from "@/assets/black-monarchy-logo.png.asset.json";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Black Monarchy — Exodus Collection 24/25",
      "South African fashion house Black Monarchy. Discover the Exodus Collection 24/25.",
    ),
  component: Index,
});

export default function Index() {
  return (
    <>
      {/* 1. Full-bleed hero section */}
      <section className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-slot">
        <img
          src={HERO_IMAGE}
          alt="Exodus Collection — model in the EXODUS tee at an arched church door"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Subtle dark vignette only in dark mode; zero white fog in light mode */}
        <div className="pointer-events-none absolute inset-0 hidden dark:block dark:bg-linear-to-t dark:from-black/70 dark:via-black/20 dark:to-transparent" />

        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-8 md:px-8 md:pb-12">
          <p className="rise text-[11px] uppercase tracking-[0.3em] text-white/80 drop-shadow-sm">
            {CURRENT_COLLECTION.name} · {CURRENT_COLLECTION.season}
          </p>
          <h1 className="rise mt-2 sm:mt-3 font-serif text-[14vw] font-normal uppercase tracking-[0.14em] text-white drop-shadow-sm md:text-[8.5vw] lg:text-[7.5rem]">
            Exodus
          </h1>
          <Link
            to="/collections/$collection"
            params={{ collection: CURRENT_COLLECTION.slug }}
            className="press rise mt-5 sm:mt-6 inline-flex h-11 sm:h-12 items-center rounded-full bg-white px-6 sm:px-7 text-sm font-medium text-black transition-transform hover:opacity-90"
          >
            Shop Current Collection
          </Link>
        </div>
      </section>

      {/* 2. Editorial Interlude: Bolder Logo + Black Monarchy + Single-line Slogan */}
      <section
        aria-label="Brand manifesto"
        className="relative border-y border-border/60 bg-background py-8 text-center sm:py-10 md:py-12"
      >
        <div className="mx-auto flex max-w-xl flex-col items-center px-5">
          <img
            src={logoAsset.url}
            alt="Black Monarchy"
            width={56}
            height={56}
            loading="lazy"
            decoding="async"
            className="size-11 object-contain dark:invert sm:size-13"
          />

          <p className="mt-2.5 font-serif text-xs font-semibold uppercase tracking-[0.2em] text-foreground sm:text-sm">
            Black Monarchy
          </p>

          <h2 className="mt-1.5 font-serif text-[11px] font-normal uppercase tracking-[0.22em] text-foreground/80 whitespace-nowrap sm:text-xs md:text-sm">
            Now Everything Changes
          </h2>

          <div className="mt-2.5 flex items-center gap-3">
            <span className="h-px w-6 bg-border sm:w-8" />
            <span className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground sm:text-[10px]">
              Exodus 24/25
            </span>
            <span className="h-px w-6 bg-border sm:w-8" />
          </div>
        </div>
      </section>

      {/* 3. Framed Category Grid with Outlines (tightened top spacing) */}
      <section
        aria-label="Shop by category"
        className="mx-auto max-w-[1440px] px-5 pt-6 pb-12 sm:pt-8 sm:pb-14 md:px-8 md:pt-10 md:pb-16"
      >
        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
          {CATEGORIES.map((c) => (
            <div
              key={c.slug}
              data-cat={c.slug}
              className="group relative overflow-hidden rounded-none border border-border bg-slot transition-colors hover:border-foreground/40"
            >
              <ImageSlot ratio="3/4" src={CATEGORY_IMAGES[c.slug]} alt={c.name} />

              {/* Dark bottom shadow for legible text over photography */}
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-end gap-3.5 p-5 sm:flex-row sm:items-end sm:justify-between md:flex-col md:items-start md:p-6 xl:flex-row xl:items-end xl:justify-between">
                <div className="min-w-0">
                  <h3 className="font-serif text-2xl font-normal uppercase tracking-[0.14em] text-white sm:text-3xl md:text-2xl xl:text-3xl">
                    {c.name}
                  </h3>
                </div>
                <Link
                  to="/shop/$category"
                  params={{ category: c.slug }}
                  className="press shrink-0 inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-medium text-black transition-transform group-hover:scale-[1.02] md:h-11 md:px-6"
                >
                  Shop Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Brand Story */}
      <section aria-label="About Black Monarchy" className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-20 md:grid-cols-12 md:px-8 md:py-24">
          <ImageSlot ratio="4/5" label="About" className="md:col-span-7" />
          <div className="md:col-span-4 md:col-start-9">
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Brand Story</p>
            <h2 className="mt-4 font-serif text-4xl font-normal uppercase tracking-[0.08em] md:text-5xl">
              Born to rule the street.
            </h2>
            <p className="mt-6 text-[15px] leading-[1.8] text-muted-foreground">
              Black Monarchy is a South African label built on the idea that what you wear is a declaration. Every piece is designed to carry weight — in fabric, in fit and in meaning.
            </p>
            <Link
              to="/about"
              className="press mt-8 inline-flex h-12 items-center rounded-full border border-foreground px-7 text-sm font-medium"
            >
              Read Our Story
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}




