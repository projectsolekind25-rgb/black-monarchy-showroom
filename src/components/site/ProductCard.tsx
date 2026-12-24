import { Link } from "@tanstack/react-router";
import { ImageSlot } from "./ImageSlot";
import { HeartIcon } from "./Icons";
import { formatRand, type Product } from "@/lib/products";
import { toggleWishlist, useWishlist } from "@/lib/wishlist";

export function ProductCard({ product }: { product: Product }) {
  const wishlist = useWishlist();
  const saved = wishlist.includes(product.slug);

  return (
    <div className="group relative min-w-0">
      <button
        type="button"
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        aria-pressed={saved}
        onClick={() => toggleWishlist(product.slug)}
        className="press glass absolute top-2.5 right-2.5 z-10 grid size-8 place-items-center rounded-full border border-border/50 text-foreground transition-colors hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <HeartIcon
          filled={saved}
          className={`size-4 transition-transform ${saved ? "scale-105 text-foreground" : "text-foreground/85"}`}
        />
      </button>

      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="block min-w-0 focus-visible:outline-2 focus-visible:outline-ring"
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
    </div>
  );
}


