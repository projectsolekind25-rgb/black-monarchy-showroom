import { HERO_IMAGE, CATEGORY_IMAGES } from "./brand-images";
import type { CategorySlug } from "./catalog";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category_id: CategorySlug;
  collection_id: string;
  price: number;
  /** Primary photo; also the fallback when no gallery is set. */
  image: string;
  /** Optional extra photos (other angles, details) shown as thumbnails after the primary photo. */
  images?: readonly string[];
  sizes: readonly string[];
  /** Editorial tag on the product photo, e.g. the model's height and size worn. */
  modelNote?: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "exodus-tee",
    slug: "exodus-tee",
    name: "Exodus Tee",
    category_id: "mens",
    collection_id: "exodus-24-25",
    price: 750,
    image: HERO_IMAGE,
    sizes: ["S", "M", "L", "XL"],
    modelNote: "Lucius is 180cm and wears M",
  },
  {
    id: "monarchy-heavy-tee",
    slug: "monarchy-heavy-tee",
    name: "Monarchy Heavyweight Tee",
    category_id: "mens",
    collection_id: "exodus-24-25",
    price: 850,
    image: CATEGORY_IMAGES.mens,
    sizes: ["S", "M", "L", "XL"],
    modelNote: "Models wear L and XL",
  },
  {
    id: "arch-graphic-tee",
    slug: "arch-graphic-tee",
    name: "Arch Graphic Tee",
    category_id: "womens",
    collection_id: "exodus-24-25",
    price: 750,
    image: CATEGORY_IMAGES.womens,
    sizes: ["XS", "S", "M", "L"],
    modelNote: "Model is 172cm and wears S",
  },
  {
    id: "monarchy-trucker-cap",
    slug: "monarchy-trucker-cap",
    name: "Monarchy Trucker Cap",
    category_id: "accessories",
    collection_id: "exodus-24-25",
    price: 550,
    image: CATEGORY_IMAGES.accessories,
    sizes: ["One Size"],
  },
];

export const getProduct = (slug: string) => PRODUCTS.find((product) => product.slug === slug);

/** Gallery order: the primary photo first, then any extra photos, without repeats. */
export const productImages = (product: Product) => [...new Set([product.image, ...(product.images ?? [])])];

export const productsForCategory = (category: CategorySlug) =>
  PRODUCTS.filter((product) => product.category_id === category);

/** A whole collection, or only one category of it when the shopper picks a filter tab. */
export const productsForCollection = (collection: string, category?: CategorySlug) =>
  PRODUCTS.filter((product) => product.collection_id === collection && (!category || product.category_id === category));

export const formatRand = (amount: number) =>
  `R ${amount.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
