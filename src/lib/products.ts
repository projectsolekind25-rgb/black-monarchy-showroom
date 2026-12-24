import { useSyncExternalStore } from "react";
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
  /** Short product story shown beneath the size picker on the detail page. */
  description?: string;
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
    description:
      "The collection's namesake. A heavyweight cotton tee with the arch printed across the chest, cut boxy through the body so it sits straight off the shoulder.",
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
    description:
      "A denser cotton built to hold its shape wash after wash. Minimal branding, a firmer collar, and a fit that reads the same on the hanger as it does on the body.",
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
    description:
      "The arch monogram printed large and soft-washed so it settles into the cotton rather than sitting on top of it. Cut slightly longer through the body with a narrower sleeve.",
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
    description:
      "A six-panel trucker with a structured front, breathable mesh back and an adjustable clip closure. Embroidered arch monogram, pre-curved brim.",
  },
];

const ADMIN_PRODUCTS_KEY = "bm_admin_products";

type StoredAdminProduct = Product & { status?: "active" | "archived" };

let cachedRaw: string | null | undefined;
let cachedProducts: Product[] = PRODUCTS;

function isValidProduct(value: unknown): value is StoredAdminProduct {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<StoredAdminProduct>;
  return (
    typeof p.id === "string" &&
    typeof p.slug === "string" &&
    typeof p.name === "string" &&
    typeof p.category_id === "string" &&
    typeof p.collection_id === "string" &&
    typeof p.price === "number" &&
    typeof p.image === "string" &&
    Array.isArray(p.sizes)
  );
}

/** Reads active products saved by the Admin dashboard in this browser, falling back to built-in PRODUCTS. */
export function getStoredProducts(): Product[] {
  if (typeof window === "undefined") return PRODUCTS;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(ADMIN_PRODUCTS_KEY);
  } catch {
    return PRODUCTS;
  }
  if (raw === cachedRaw) return cachedProducts;
  cachedRaw = raw;
  if (!raw) {
    cachedProducts = PRODUCTS;
    return cachedProducts;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedProducts = PRODUCTS;
      return cachedProducts;
    }
    const active = parsed
      .filter(isValidProduct)
      .filter((p) => p.status !== "archived")
      .map((p): Product => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category_id: p.category_id,
        collection_id: p.collection_id,
        price: p.price,
        image: p.image,
        ...(Array.isArray(p.images) ? { images: p.images.filter((img): img is string => typeof img === "string" && img.length > 0) } : {}),
        sizes: p.sizes,
        ...(p.modelNote ? { modelNote: p.modelNote } : {}),
        ...(p.description ? { description: p.description } : {}),
      }));
    cachedProducts = active;
    return cachedProducts;
  } catch {
    cachedProducts = PRODUCTS;
    return cachedProducts;
  }
}

const storeListeners = new Set<() => void>();

export function notifyProductsChanged() {
  cachedRaw = undefined;
  storeListeners.forEach((l) => l());
}

/** SSR-safe hook that reflects Admin product edits & extra photos stored in this browser. */
export function useProducts(): Product[] {
  return useSyncExternalStore(
    (onChange) => {
      storeListeners.add(onChange);
      const onStorage = (e: StorageEvent) => {
        if (e.key === ADMIN_PRODUCTS_KEY || e.key === null) {
          cachedRaw = undefined;
          onChange();
        }
      };
      if (typeof window !== "undefined") {
        window.addEventListener("storage", onStorage);
      }
      return () => {
        storeListeners.delete(onChange);
        if (typeof window !== "undefined") {
          window.removeEventListener("storage", onStorage);
        }
      };
    },
    () => getStoredProducts(),
    () => PRODUCTS,
  );
}

export const getProduct = (slug: string, list: readonly Product[] = PRODUCTS) =>
  list.find((product) => product.slug === slug);

/** Gallery order: the primary photo first, then any extra photos, without repeats. */
export const productImages = (product: Product) =>
  [...new Set([product.image, ...(product.images ?? [])].filter(Boolean))];

export const productsForCategory = (category: CategorySlug, list: readonly Product[] = PRODUCTS) =>
  list.filter((product) => product.category_id === category);

/** A whole collection, or only one category of it when the shopper picks a filter tab. */
export const productsForCollection = (
  collection: string,
  category?: CategorySlug,
  list: readonly Product[] = PRODUCTS,
) =>
  list.filter(
    (product) =>
      product.collection_id === collection && (!category || product.category_id === category),
  );

export const formatRand = (amount: number) =>
  `R ${amount.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

