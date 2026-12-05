// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { defineConfig as defineViteConfig } from "vite";
import { readFile } from "node:fs/promises";
import { githubPagesExitWatchdog } from "./scripts/github-pages-exit";

export default defineViteConfig((env) => {
  const { mode } = env;
  const githubPages = mode === "github-pages";
  const prefix = (process.env["VITE_SITE_BASE_PATH"] ?? "").replace(/^\/+|\/+$/g, "");
  const base = prefix ? `/${prefix}/` : "/";

  return defineConfig({
    vite: {
      base,
      ...(githubPages ? {
        environments: { client: { build: { outDir: "dist/client" } } },
        plugins: [{
          name: "github-pages-asset-prefix",
          enforce: "pre" as const,
          async load(id: string) {
            if (!id.endsWith(".asset.json")) return;
            const asset = JSON.parse(await readFile(id, "utf8"));
            if (typeof asset.url === "string" && asset.url.startsWith("/__l5e/")) {
              asset.url = `${base}${asset.url.slice(1)}`;
            }
            return JSON.stringify(asset);
          },
        }, githubPagesExitWatchdog()],
      } : {}),
    },
    // Keep the default Worker target (its fetch handler serves the prerender pass) but pin the
    // output folders so CI writes the shell where the watchdog and packaging script read it.
    ...(githubPages ? {
      nitro: { output: { dir: "dist", publicDir: "dist/client", serverDir: "dist/server" } },
    } : {}),
    tanstackStart: {
      server: { entry: "server" },
      ...(githubPages ? {
        router: { basepath: base },
        spa: { enabled: true, prerender: { outputPath: "/_shell" } },
        prerender: { autoStaticPathsDiscovery: false },
      } : {}),
    },
  })(env);
});
