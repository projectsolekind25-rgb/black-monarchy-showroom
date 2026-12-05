import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(`${process.cwd()}/.github/workflows/deploy-pages.yml`, "utf8");
const config = readFileSync(`${process.cwd()}/vite.config.ts`, "utf8");

describe("GitHub Pages build safeguards", () => {
  it("runs the static Vite build explicitly with Node", () => {
    expect(workflow).toContain("run: node node_modules/vite/bin/vite.js build --mode github-pages");
    expect(workflow).not.toContain("run: bun run build --mode github-pages");
  });

  it("limits the build job to ten minutes", () => {
    expect(workflow).toMatch(/build:\s*\n\s+runs-on: ubuntu-latest\s*\n\s+timeout-minutes: 10\s*\n\s+steps:/);
  });

  it("adds the completion watchdog only to the static showcase configuration", () => {
    expect(config).toMatch(/githubPages \? \{[\s\S]*?plugins: \[[\s\S]*?githubPagesExitWatchdog\(\)/);
    // Pretending CI is a Lovable sandbox overrides the Node target and shell output paths.
    expect(workflow).not.toContain("LOVABLE_SANDBOX:");
  });

  it("keeps the Worker target and writes the static shell to dist/client in CI", () => {
    // The node-server target cannot answer the prerender pass, so no shell was generated.
    expect(config).not.toContain('preset: "node-server"');
    expect(config).toMatch(/githubPages \? \{\s*nitro: \{ output: \{[^}]*publicDir: "dist\/client"/);
  });
});