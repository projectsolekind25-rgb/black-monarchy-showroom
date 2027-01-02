import { createFileRoute, Link } from "@tanstack/react-router";
import { CATEGORIES, CURRENT_COLLECTION } from "@/lib/catalog";
import { ImageSlot } from "@/components/site/ImageSlot";
import { CATEGORY_IMAGES, HERO_IMAGE } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";
import { SITE_BASE } from "@/lib/site-base";

const ABOUT_VIDEOS = [
  {
    src: `${SITE_BASE}about-video-1.mp4`,
    label: "Black Monarchy brand film clip 1",
  },
  {
    src: `${SITE_BASE}about-video-2.mp4`,
    label: "Black Monarchy brand film clip 2",
  },
];

const ABOUT_STORIES = [
  {
    src: `${SITE_BASE}about-story-1.jpg`,
    alt: "Black Monarchy founder story — part 1",
  },
  {
    src: `${SITE_BASE}about-story-2.jpg`,
    alt: "Black Monarchy founder story — part 2",
  },
  {
    src: `${SITE_BASE}about-story-3.jpg`,
    alt: "Black Monarchy founder story — part 3",
  },
  {
    src: `${SITE_BASE}about-story-4.jpg`,
    alt: "Black Monarchy founder story — part 4",
  },
];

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

        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1440px] flex-col items-center px-5 pb-8 text-center md:px-8 md:pb-12">
          <p className="rise pl-[0.3em] text-[11px] uppercase tracking-[0.3em] text-white/80 drop-shadow-sm">
            {CURRENT_COLLECTION.name} · {CURRENT_COLLECTION.season}
          </p>
          <h1 className="rise mt-2 whitespace-nowrap pl-[0.03em] font-serif text-[7vw] leading-tight font-normal uppercase tracking-[0.03em] text-white drop-shadow-sm sm:mt-3 sm:text-[6vw] md:text-[4.5vw] lg:text-[4rem]">
            Black Monarchy
          </h1>
          <Link
            to="/collections/$collection"
            params={{ collection: CURRENT_COLLECTION.slug }}
            className="press rise mt-5 inline-flex h-11 items-center rounded-full border border-white/80 bg-transparent px-6 text-sm font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/10 sm:mt-6 sm:h-12 sm:px-7"
          >
            Discover Collection
          </Link>
        </div>
      </section>

      {/* 2. Editorial Interlude: Slogan only */}
      <section
        aria-label="Brand manifesto"
        className="relative border-y border-border/60 bg-background py-6 text-center sm:py-7 md:py-8"
      >
        <div className="mx-auto flex max-w-xl flex-col items-center px-5">
          <h2 className="font-serif text-[11px] font-normal uppercase tracking-[0.22em] text-foreground/80 whitespace-nowrap sm:text-xs md:text-sm">
            Now Everything Changes
          </h2>
        </div>
      </section>

      {/* 3. Borderless Editorial Category Grid */}
      <section
        aria-label="Shop by category"
        className="mx-auto max-w-[1440px] px-5 pt-6 pb-12 sm:pt-8 sm:pb-14 md:px-8 md:pt-10 md:pb-16"
      >
        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to="/shop/$category"
              params={{ category: c.slug }}
              data-cat={c.slug}
              className="group relative block overflow-hidden rounded-none bg-slot transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.99]"
            >
              <ImageSlot
                ratio="3/4"
                src={CATEGORY_IMAGES[c.slug]}
                alt={c.name}
                className="[&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:[&_img]:scale-105"
              />

              {/* Dark bottom gradient for legible text over photography */}
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-transparent transition-opacity duration-300 group-hover:from-black/90" />

              <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                <h3 className="relative inline-block pb-1.5 font-serif text-lg font-normal uppercase tracking-[0.16em] text-white transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1.5 group-active:scale-95 sm:text-xl md:text-lg xl:text-xl">
                  {c.name}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-x-100 group-active:scale-x-100 group-focus-visible:scale-x-100"
                  />
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. About Black Monarchy — 2 Portrait Videos + 4 Story Images */}
      <section aria-label="About Black Monarchy" className="border-t border-border bg-background">
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:py-16 md:px-8 md:py-20">
          <div className="mb-8 max-w-2xl md:mb-10">
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
              About · Durban, SA
            </p>
            <h2 className="mt-3 font-serif text-3xl font-normal uppercase tracking-[0.06em] md:text-5xl">
              Now Everything Changes.
            </h2>
          </div>

          {/* 2 Portrait Videos: swipe sideways on phones, 2-up on tablet/desktop */}
          <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
            {ABOUT_VIDEOS.map((video) => (
              <div
                key={video.src}
                className="aspect-[4/5] w-[82vw] max-w-[360px] shrink-0 snap-start overflow-hidden rounded-none bg-slot md:w-full md:max-w-none"
              >
                <video
                  src={video.src}
                  aria-label={video.label}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* 4 Founder Story Images: swipe sideways on phones, 4-across on desktop */}
          <div className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-6 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
            {ABOUT_STORIES.map((story) => (
              <div
                key={story.src}
                className="aspect-[4/5] w-[78vw] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-none bg-slot md:w-full md:max-w-none"
              >
                <img
                  src={story.src}
                  alt={story.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Short brand note + link to full About page with YouTube film */}
          <div className="mt-8 flex flex-col items-start justify-between gap-6 border-t border-border/60 pt-8 md:mt-10 md:flex-row md:items-end">
            <p className="max-w-xl text-[15px] leading-[1.8] text-muted-foreground">
              Black Monarchy is a South African label built in Durban on the idea that what you wear is a declaration. Every piece is designed to carry weight — in fabric, in fit and in meaning.
            </p>
            <Link
              to="/about"
              className="press inline-flex h-12 shrink-0 items-center rounded-full border border-foreground px-7 text-sm font-medium"
            >
              Watch Brand Film
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}













