import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/PageHead";
import { SITE_BASE } from "@/lib/site-base";

const STORY_VIDEO = `${SITE_BASE}about-video-1.mp4`;

const ABOUT_STORIES = [
  {
    src: `${SITE_BASE}about-story-4.jpg`,
    alt: "Halalisani Gumede, Founder and Creative Director of Black Monarchy — Now Everything Changes",
  },
  {
    src: `${SITE_BASE}about-story-1.jpg`,
    alt: "Black Monarchy — The Origin",
  },
  {
    src: `${SITE_BASE}about-story-3.jpg`,
    alt: "Black Monarchy founder journey — building the label in Durban",
  },
  {
    src: `${SITE_BASE}about-story-2.jpg`,
    alt: "Message from Halalisani Gumede to everyone who wears Black Monarchy",
  },
];

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About — Black Monarchy",
      "The story behind Black Monarchy, a South African fashion house.",
    ),
  component: About,
});

function StoryVideoCard() {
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
    <div className="relative aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-none bg-slot">
      <video
        ref={videoRef}
        src={STORY_VIDEO}
        aria-label="Black Monarchy story video"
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

function About() {
  return (
    <article className="pt-28 pb-24">
      <header className="mx-auto max-w-[1440px] px-5 md:px-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Brand Story</p>
        <h1 className="mt-4 max-w-5xl font-serif text-4xl font-normal uppercase tracking-[0.04em] sm:text-6xl md:text-7xl">
          Born to rule the street.
        </h1>
      </header>

      {/* Brand Story Images (ordered 4 → 1 → 3 → 2) */}
      <section aria-label="Founder story" className="mx-auto mt-12 max-w-[1440px] px-5 md:mt-16 md:px-8">
        <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
          {ABOUT_STORIES.map((story) => (
            <div
              key={story.src}
              className="aspect-[4/5] w-[82vw] max-w-[360px] shrink-0 snap-start overflow-hidden rounded-none bg-slot md:w-full md:max-w-none"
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
      </section>

      {/* Brand Story Video + Copy */}
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-16 md:grid-cols-12 md:px-8 md:py-20">
        <div className="md:col-span-5 lg:col-span-4">
          <StoryVideoCard />
        </div>
        <div className="space-y-6 text-[15px] leading-[1.8] text-muted-foreground md:col-span-7 md:col-start-6">
          <h2 className="font-serif text-3xl font-normal uppercase tracking-[0.04em] text-foreground md:text-4xl">
            Exodus is a departure.
          </h2>
          <p>
            Black Monarchy is a South African label built on the idea that what you wear is a declaration. Every piece is designed to carry weight — in fabric, in fit and in meaning.
          </p>
          <p>
            The Exodus Collection 24/25 marks a leaving-behind: of noise, of excess, of the expected. What remains is form, texture and the quiet confidence of those who move first.
          </p>
          <p>Made for kings and queens who don't wait to be crowned.</p>
          <a
            href="https://youtu.be/GawdYd7dNb0"
            target="_blank"
            rel="noreferrer"
            className="press mt-2 inline-flex text-sm text-foreground underline-offset-4 hover:underline"
          >
            Watch on YouTube ↗
          </a>
        </div>
      </div>

      {/* Brand Film (YouTube) */}
      <section aria-label="Brand film" className="mx-auto max-w-[1440px] px-5 md:px-8">
        <div className="glass overflow-hidden rounded-none border border-border">
          <div className="relative aspect-video">
            <iframe
              className="absolute inset-0 size-full"
              src="https://www.youtube-nocookie.com/embed/GawdYd7dNb0?rel=0&modestbranding=1"
              title="Black Monarchy — brand film"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </article>
  );
}

