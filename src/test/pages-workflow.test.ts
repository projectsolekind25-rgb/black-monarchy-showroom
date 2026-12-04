import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(`${process.cwd()}/.github/workflows/deploy-pages.yml`, "utf8");

describe("GitHub Pages build safeguards", () => {
  it("runs the static Vite build explicitly with Node", () => {
    expect(workflow).toContain("run: node node_modules/vite/bin/vite.js build --mode github-pages");
    expect(workflow).not.toContain("run: bun run build --mode github-pages");
  });

  it("limits the build job to ten minutes", () => {
    expect(workflow).toMatch(/build:\s*\n\s+runs-on: ubuntu-latest\s*\n\s+timeout-minutes: 10\s*\n\s+steps:/);
  });
});