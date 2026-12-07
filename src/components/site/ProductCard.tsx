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

      <div className="mt-2.5 flex flex-col items-start text-left">
        <h2 className="font-serif text-xs font-normal uppercase leading-snug tracking-[0.08em] text-foreground sm:text-[13px]">
          {product.name}
        </h2>

        <p className="mt-0.5 text-[13px] font-normal text-muted-foreground sm:text-sm">
          {formatRand(product.price)}
        </p>
      </div>
    </Link>
  );
}

