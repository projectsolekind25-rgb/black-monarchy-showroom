export type CategorySlug = "mens" | "womens" | "accessories";

export const CATEGORIES: { slug: CategorySlug; name: string; kicker: string; blurb: string }[] = [
  { slug: "mens", name: "Men's Wear", kicker: "01", blurb: "Structured silhouettes, heavy cottons, quiet authority." },
  { slug: "womens", name: "Women's Wear", kicker: "02", blurb: "Fluid lines and sharp tailoring, cut for presence." },
  { slug: "accessories", name: "Accessories", kicker: "03", blurb: "The finishing marks of the Monarchy." },
];

export const CURRENT_COLLECTION = { slug: "exodus-24-25", name: "Exodus Collection", season: "24/25" };

export const SOCIALS = {
  instagram: "https://instagram.com/blackmonarchy_sa",
  tiktok: "https://tiktok.com/@blackmonarchy_sa",
  whatsapp: "https://wa.me/27766432825",
};

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export const COLLECTIONS: { slug: string; name: string; season: string; label: string }[] = [
  { slug: "exodus-24-25", name: "Exodus Collection", season: "24/25", label: "FW 24/25" },
  { slug: "fw-25-26", name: "FW 25/26", season: "25/26", label: "FW 25/26" },
];

export const getCollection = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);
