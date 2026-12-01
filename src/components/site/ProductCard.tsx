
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

      <div className="mt-3 flex flex-col items-center gap-1 text-center">
        <h2 className="text-sm font-medium uppercase tracking-wide">
          {product.name}
        </h2>

        <p className="text-sm font-medium text-muted-foreground">
          {formatRand(product.price)}
        </p>
      </div>
    </Link>
  );
}
