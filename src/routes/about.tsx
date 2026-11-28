import { createFileRoute } from "@tanstack/react-router";
import { ImageSlot } from "@/components/site/ImageSlot";
import { pageHead } from "@/components/site/PageHead";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About — Black Monarchy", "The story behind Black Monarchy, a South African fashion house."),
  component: About,
});

function About() {
  return (
    <article className="pt-28 pb-24">
      <header className="mx-auto max-w-[1440px] px-5 md:px-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">Brand Story</p>
        <h1 className="mt-4 max-w-5xl text-6xl font-extrabold uppercase md:text-8xl lg:text-[9rem]">Born to rule the street.</h1>
      </header>
      <ImageSlot ratio="21/9" label="About" className="mt-16" />
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:grid-cols-12 md:px-8">
        <h2 className="text-3xl font-bold md:col-span-4 md:text-4xl">Exodus is a departure.</h2>
        <div className="space-y-6 text-[15px] leading-[1.8] text-muted-foreground md:col-span-7 md:col-start-6">
          <p>Black Monarchy is a South African label built on the idea that what you wear is a declaration. Every piece is designed to carry weight — in fabric, in fit and in meaning.</p>
          <p>The Exodus Collection 24/25 marks a leaving-behind: of noise, of excess, of the expected. What remains is form, texture and the quiet confidence of those who move first.</p>
          <p>Made for kings and queens who don't wait to be crowned.</p>
          <a href="https://youtu.be/GawdYd7dNb0" target="_blank" rel="noreferrer" className="press mt-2 inline-flex text-sm text-foreground underline-offset-4 hover:underline">
            Watch on YouTube ↗
          </a>
        </div>
      </div>
      <section aria-label="Brand film" className="mx-auto max-w-[1440px] px-5 md:px-8">
        <div className="glass overflow-hidden rounded-[28px] border border-border">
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
