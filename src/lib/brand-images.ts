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
