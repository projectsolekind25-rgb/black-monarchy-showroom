import exodusHero from "@/assets/exodus_hero.jpg.asset.json";
import mens from "@/assets/mens_wear.jpg.asset.json";
import womens from "@/assets/womens_wear.jpg.asset.json";
import accessories from "@/assets/accessories.jpg.asset.json";
import type { CategorySlug } from "./catalog";

export const HERO_IMAGE = exodusHero.url;
export const CATEGORY_IMAGES: Record<CategorySlug, string> = {
  mens: mens.url,
  womens: womens.url,
  accessories: accessories.url,
};
/** Banner photo per collection slug; collections without one keep an empty slot. */
export const COLLECTION_IMAGES: Partial<Record<string, string>> = {
  "exodus-24-25": exodusHero.url,
};
