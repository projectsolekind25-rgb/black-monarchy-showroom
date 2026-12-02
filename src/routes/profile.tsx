import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/PageHead";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("Profile — Black Monarchy", "Your Black Monarchy profile."),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 md:px-8">
      <h1 className="text-6xl font-extrabold uppercase md:text-8xl">Profile</h1>
      <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground">Sign in to see your saved pieces and orders. Accounts open soon.</p>
    </div>
  );
}
