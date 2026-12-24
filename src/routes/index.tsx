import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CATEGORIES, CURRENT_COLLECTION } from "@/lib/catalog";
import { ImageSlot } from "@/components/site/ImageSlot";
import { CATEGORY_IMAGES, HERO_IMAGE } from "@/lib/brand-images";
import { pageHead } from "@/components/site/PageHead";
import { SITE_BASE } from "@/lib/site-base";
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
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setShowOriginal((prev) => !prev);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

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
          <h1 className="rise mt-2 pl-[0.14em] font-serif text-[14vw] font-normal uppercase tracking-[0.14em] text-white drop-shadow-sm sm:mt-3 md:text-[8.5vw] lg:text-[7.5rem]">
            Exodus
          </h1>
          <Link
            to="/collections/$collection"
            params={{ collection: CURRENT_COLLECTION.slug }}
            className="press rise mt-5 inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-medium text-black transition-transform hover:opacity-90 sm:mt-6 sm:h-12 sm:px-7"
          >
            Shop Collection
          </Link>
        </div>
      </section>

      {/* 2. Editorial Interlude: Alternating Buffering Logo + Slogan */}
      <section
        aria-label="Brand manifesto"
        className="relative border-y border-border/60 bg-background py-8 text-center sm:py-10 md:py-12"
      >
        <div className="mx-auto flex max-w-xl flex-col items-center px-5">
          <div className="relative flex size-24 items-center justify-center sm:size-28 md:size-32">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 animate-spin rounded-full border border-foreground/15 border-t-foreground/80 [animation-duration:2.4s]"
            />

            {/* Uploaded stacked wordmark (shows first) */}
            <img
              src={`${SITE_BASE}black-monarchy-wordmark.png`}
              alt="Black Monarchy"
              width={1232}
              height={1277}
              loading="lazy"
              decoding="async"
              className={`absolute h-auto w-14 object-contain invert dark:invert-0 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] sm:w-16 md:w-18 ${
                showOriginal ? "scale-95 opacity-0" : "scale-100 opacity-100"
              }`}
            />

            {/* Original circular emblem (shows after 1.8s) */}
            <img
              src={logoAsset.url}
              alt="Black Monarchy emblem"
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
              className={`absolute size-12 object-contain dark:invert transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] sm:size-14 md:size-16 ${
                showOriginal ? "scale-100 opacity-100" : "scale-95 opacity-0"
              }`}
            />
          </div>

          <h2 className="mt-4 font-serif text-[11px] font-normal uppercase tracking-[0.22em] text-foreground/80 whitespace-nowrap sm:text-xs md:text-sm">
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










