import { HERO_IMAGE } from "./brand-images";
import type { CategorySlug } from "./catalog";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category_id: CategorySlug;
  collection_id: string;
  price: number;
  image: string;
  sizes: readonly string[];
  /** Editorial tag on the product photo, e.g. the model's height and size worn. */
  modelNote?: string;
};

export const PRODUCTS: Product[] = [{
  id: "exodus-tee",
  slug: "exodus-tee",
  name: "Exodus Tee",
  category_id: "mens",
  collection_id: "exodus-24-25",
  price: 750,
  image: HERO_IMAGE,
  sizes: ["S", "M", "L", "XL"],
  modelNote: "Lucius is 180cm and wears M",
}];

export const getProduct = (slug: string) => PRODUCTS.find((product) => product.slug === slug);
export const productsForCategory = (category: CategorySlug) => PRODUCTS.filter((product) => product.category_id === category);
export const productsForCollection = (collection: string) => PRODUCTS.filter((product) => product.collection_id === collection);
export const formatRand = (amount: number) => `R ${amount.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;