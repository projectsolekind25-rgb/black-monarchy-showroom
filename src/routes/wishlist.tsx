import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/PageHead";

export const Route = createFileRoute("/wishlist")({
  head: () => pageHead("Wishlist — Black Monarchy", "Your Black Monarchy wishlist."),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 md:px-8">
      <h1 className="text-6xl font-extrabold uppercase md:text-8xl">Wishlist</h1>
      <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground">Sign in to see your saved pieces and orders. Accounts open soon.</p>
    </div>
  );
}
