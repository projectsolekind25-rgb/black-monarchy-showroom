import { Link } from "@tanstack/react-router";
import { ImageSlot } from "./ImageSlot";
import { formatRand, type Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className="group block min-w-0 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <ImageSlot
        ratio="4/5"
        src={product.image}
        alt={product.name}
      />

      {/* Systemic-style left-aligned placement */}
      <div className="mt-2.5 flex flex-col items-start text-left">
        <h2 className="text-[13px] font-normal leading-snug tracking-tight text-foreground sm:text-sm">
          {product.name}
        </h2>

        <p className="mt-0.5 text-[13px] font-normal text-muted-foreground sm:text-sm">
          {formatRand(product.price)}
        </p>
      </div>
    </Link>
  );
}

