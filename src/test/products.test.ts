import { describe, expect, it } from "vitest";
import { getProduct, productImages, productsForCategory, productsForCollection } from "@/lib/products";
import { HERO_IMAGE } from "@/lib/brand-images";
import { cartTotal } from "@/lib/cart";
import { payflexInstalment } from "@/lib/payments";

describe("Exodus catalogue", () => {
  it("prices Exodus at R750 including in the cart", () => {
    const product = getProduct("exodus-tee");
    expect(product?.price).toBe(750);
    if (!product) throw new Error("Missing Exodus product");
    expect(cartTotal([{ id: product.id, name: product.name, price: product.price, qty: 2 }])).toBe(1500);
  });
  it("uses the homepage cover photo", () => {
    expect(getProduct("exodus-tee")?.image).toBe(HERO_IMAGE);
  });
  it("offers exactly the confirmed S, M, L and XL sizes", () => {
    expect(getProduct("exodus-tee")?.sizes).toEqual(["S", "M", "L", "XL"]);
  });
  it("keeps men's products out of other categories", () => {
    expect(productsForCategory("mens").map((product) => product.id)).toContain("exodus-tee");
    expect(productsForCategory("womens").map((product) => product.id)).not.toContain("exodus-tee");
    expect(productsForCategory("accessories").map((product) => product.id)).not.toContain("exodus-tee");
  });
  it("keeps Exodus out of the other collection", () => {
    expect(productsForCollection("exodus-24-25").map((product) => product.id)).toContain("exodus-tee");
    expect(productsForCollection("fw-25-26")).toEqual([]);
  });
  it("shows the whole collection, and only the picked category when filtered", () => {
    expect(productsForCollection("exodus-24-25").map((product) => product.id)).toEqual([
      "exodus-tee", "monarchy-heavy-tee", "arch-graphic-tee", "monarchy-trucker-cap",
    ]);
    expect(productsForCollection("exodus-24-25", "mens").map((product) => product.id)).toEqual(["exodus-tee", "monarchy-heavy-tee"]);
    expect(productsForCollection("exodus-24-25", "womens").map((product) => product.id)).toEqual(["arch-graphic-tee"]);
    expect(productsForCollection("exodus-24-25", "accessories").map((product) => product.id)).toEqual(["monarchy-trucker-cap"]);
  });
  it("splits the R750 Exodus price into four Payflex payments of R187.50", () => {
    expect(payflexInstalment(750)).toBe(187.5);
  });
  it("shows the primary photo first and falls back to it when there is no gallery", () => {
    const product = getProduct("exodus-tee");
    if (!product) throw new Error("Missing Exodus product");
    expect(productImages(product)).toEqual([product.image]);
    expect(productImages({ ...product, images: [product.image, "back.jpg"] })).toEqual([product.image, "back.jpg"]);
  });
});
