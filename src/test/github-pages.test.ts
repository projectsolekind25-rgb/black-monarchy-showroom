import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import { normalizeSiteBase } from "@/lib/site-base";
import { routeTree } from "@/routeTree.gen";

describe("GitHub Pages navigation", () => {
  it("keeps account sites and the local preview at the origin root", () => {
    expect(normalizeSiteBase()).toBe("/");
    expect(normalizeSiteBase("/")).toBe("/");
  });

  it("uses the repository prefix for project sites", async () => {
    expect(normalizeSiteBase("/black-monarchy/")).toBe("/black-monarchy/");
    const router = createRouter({
      routeTree,
      basepath: normalizeSiteBase("black-monarchy"),
      history: createMemoryHistory({ initialEntries: ["/black-monarchy/products/exodus-tee"] }),
      context: { queryClient: new QueryClient() },
    });
    await router.load();
    expect(router.state.matches.at(-1)?.routeId)
      .toBe("/products/$slug");
    expect(router.buildLocation({ to: "/cart" }).href).toBe("/black-monarchy/cart");
  });
});