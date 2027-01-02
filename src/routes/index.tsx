import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CATEGORIES, CURRENT_COLLECTION } from "@/lib/catalog";
import { ImageSlot } from "@/components/site/ImageSlot";
import { CATEGORY_IMAGES, HERO_IMAGE } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";
import { SITE_BASE } from "@/lib/site-base";

const ABOUT_COVER_VIDEO = `${SITE_BASE}about-video-2.mp4`;

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Black Monarchy — Exodus Collection 24/25",
      "South African fashion house Black Monarchy. Discover the Exodus Collection 24/25.",
    ),
  component: Index,
});

function AboutCoverVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [paused, setPaused] = useState(false);

  function togglePlay() {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  }

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-none bg-slot">
      <video
        ref={videoRef}
        src={ABOUT_COVER_VIDEO}
        aria-label="About Black Monarchy"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={paused ? "Play video" : "Pause video"}
        className="press absolute right-3 bottom-3 inline-flex size-10 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/75"
      >
        {paused ? (
          <svg viewBox="0 0 24 24" className="size-4 translate-x-[1px]" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
            <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
          </svg>
        )}
      </button>
    </div>
  );
}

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
          <p className="rise pl-[0.26em] text-[9.5px] uppercase tracking-[0.26em] text-white/80 drop-shadow-sm sm:text-[10.5px]">
            {CURRENT_COLLECTION.name} · {CURRENT_COLLECTION.season}
          </p>
          <h1 className="rise mt-1.5 whitespace-nowrap pl-[0.03em] font-serif text-[5.8vw] leading-tight font-normal uppercase tracking-[0.03em] text-white drop-shadow-sm sm:mt-2 sm:text-[5vw] md:text-[4vw] lg:text-[3.5rem]">
            Black Monarchy
          </h1>
          <Link
            to="/collections/$collection"
            params={{ collection: CURRENT_COLLECTION.slug }}
            className="press rise mt-4 inline-flex h-9 items-center justify-center rounded-full border border-white/75 bg-transparent px-4 text-xs font-medium tracking-[0.02em] text-white backdrop-blur-xs transition-colors hover:bg-white/10 sm:mt-5 sm:h-10 sm:px-5 sm:text-[13px]"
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

      {/* 4. About Cover Card */}
      <section aria-label="About Black Monarchy" className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-14 sm:py-16 md:grid-cols-12 md:gap-12 md:px-8 md:py-20">
          <div className="md:col-span-5 lg:col-span-4">
            <AboutCoverVideo />
          </div>

          <div className="md:col-span-7 lg:col-span-6 lg:col-start-6">
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
              About · Durban, SA
            </p>
            <h2 className="mt-3 font-serif text-3xl font-normal uppercase tracking-[0.06em] md:text-5xl">
              Now Everything Changes.
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-[1.8] text-muted-foreground">
              Black Monarchy is a South African label built in Durban on the idea that what you wear is a declaration. Every piece is designed to carry weight — in fabric, in fit and in meaning.
            </p>
            <Link
              to="/about"
              className="press mt-7 inline-flex h-12 items-center rounded-full border border-foreground px-7 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
            >
              Read Story &amp; Brand Film
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}















