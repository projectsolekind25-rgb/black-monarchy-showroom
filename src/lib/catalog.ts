export type CategorySlug = "mens" | "womens" | "accessories";

export const CATEGORIES: { slug: CategorySlug; name: string; kicker: string; blurb: string }[] = [
  { slug: "mens", name: "Men's Wear", kicker: "01", blurb: "Structured silhouettes, heavy cottons, quiet authority." },
  { slug: "womens", name: "Women's Wear", kicker: "02", blurb: "Fluid lines and sharp tailoring, cut for presence." },
  { slug: "accessories", name: "Accessories", kicker: "03", blurb: "The finishing marks of the Monarchy." },
];

export const CURRENT_COLLECTION = { slug: "exodus-24-25", name: "Exodus Collection", season: "24/25" };

export const SOCIALS = {
  instagram: "https://instagram.com/blackmonarchy_sa",
  tiktok: "https://tiktok.com/@blackmonarchy_sa", // TODO: confirm handle
  whatsapp: "https://wa.me/27000000000", // TODO: real number
};

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
