import { readFile } from "node:fs/promises";
import type { Plugin } from "vite";

// Only arm after Vite's post-build phase and a usable SPA shell exists.
// A missing shell must fail CI rather than turning a partial build green.
export async function armGitHubPagesExitWatchdog() {
  const shell = await readFile("dist/client/_shell.html", "utf8");
  if (!shell.includes("<html") || !shell.includes("<script")) {
    throw new Error("GitHub Pages build did not generate a usable application shell.");
  }
  setTimeout(() => {
    const exitCode = Number(process.exitCode ?? 0) || 0;
    console.warn("GitHub Pages output is complete; closing remaining build handles.");
    process.exit(exitCode);
  }, 5000).unref();
}

export function githubPagesExitWatchdog(): Plugin {
  return {
    name: "github-pages-exit-watchdog",
    apply: "build",
    enforce: "post",
    buildApp: {
      order: "post",
      handler: armGitHubPagesExitWatchdog,
    },
  };
}