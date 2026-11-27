import { createFileRoute, Link } from "@tanstack/react-router";
import { CURRENT_COLLECTION } from "@/lib/catalog";
import { pageHead } from "@/components/site/PageHead";

export const Route = createFileRoute("/")({
  head: () => pageHead("Black Monarchy — Exodus Collection 24/25", "South African fashion house Black Monarchy. Discover the Exodus Collection 24/25."),
  component: Index,
});

function Index() {
  return (
    <section className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-slot">
      {/* Hero image/video slot — brand photography goes here */}
      <div className="absolute inset-0" role="img" aria-label="Homepage hero image" />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-28 md:px-8 md:pb-16">
        <p className="rise text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
          {CURRENT_COLLECTION.name} · {CURRENT_COLLECTION.season}
        </p>
        <h1 className="rise mt-4 text-[18vw] font-extrabold uppercase md:text-[11vw] lg:text-[9.5rem]">Exodus</h1>
        <Link to="/shop" className="press rise mt-8 inline-flex h-12 items-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground">
          Shop Current Collection
        </Link>
      </div>
    </section>
  );
}
