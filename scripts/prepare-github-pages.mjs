import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

// Fail rather than publishing a directory without the generated application shell.
const source = resolve(process.argv[2] ?? "dist/client");
const destination = resolve(process.argv[3] ?? "dist/pages");
const shell = await readFile(resolve(source, "_shell.html"), "utf8");
if (!shell.includes("<html") || !shell.includes("<script")) {
  throw new Error("The static application shell is missing HTML or its entry script.");
}
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true });
await writeFile(resolve(destination, "index.html"), shell);
// Pages serves this at the original URL, letting the router handle deep links.
await writeFile(resolve(destination, "404.html"), shell);
await writeFile(resolve(destination, ".nojekyll"), "");

// Bundle real uploaded media into the artifact: visitors need no Lovable proxy.
const assetOrigin = "https://id-preview--c4b4b774-345d-4d83-a60a-fd6423b2be79.lovable.app";
for (const file of await readdir("src/assets")) {
  if (!file.endsWith(".asset.json")) continue;
  const asset = JSON.parse(await readFile(resolve("src/assets", file), "utf8"));
  if (typeof asset.url !== "string" || !/^\/__l5e\/assets-v1\/[^/]+\/[^/]+$/.test(asset.url)) {
    throw new Error(`Unsupported asset pointer: ${file}`);
  }
  const response = await fetch(new URL(asset.url, assetOrigin));
  if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== asset.content_type) {
    throw new Error(`Could not download ${file}: ${response.status}`);
  }
  const target = resolve(destination, asset.url.slice(1));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, new Uint8Array(await response.arrayBuffer()));
}
console.log("GitHub Pages files prepared in", destination);