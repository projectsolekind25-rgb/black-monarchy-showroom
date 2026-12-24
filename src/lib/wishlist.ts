import { useSyncExternalStore } from "react";

const KEY = "bm-wishlist";
let slugs: string[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    slugs = Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string") : [];
  } catch {
    slugs = [];
  }
}

function save(next: string[]) {
  slugs = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {
    // ignore storage quota errors
  }
  listeners.forEach((l) => l());
}

export function isWishlisted(slug: string): boolean {
  load();
  return slugs.includes(slug);
}

export function toggleWishlist(slug: string): boolean {
  load();
  const exists = slugs.includes(slug);
  save(exists ? slugs.filter((s) => s !== slug) : [slug, ...slugs]);
  return !exists;
}

export function removeFromWishlist(slug: string) {
  load();
  if (!slugs.includes(slug)) return;
  save(slugs.filter((s) => s !== slug));
}

export function clearWishlist() {
  load();
  save([]);
}

const EMPTY: string[] = [];
export function useWishlist(): string[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      load();
      return slugs;
    },
    () => EMPTY,
  );
}
