import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cartCount, useCart, openCartDrawer } from "@/lib/cart";
import { CATEGORIES, COLLECTIONS, SOCIALS } from "@/lib/catalog";
import logoAsset from "@/assets/black-monarchy-logo.png.asset.json";
import { ThemeToggle } from "./ThemeToggle";
import { PaymentLogos, PaymentMethods } from "./PaymentBadges";
import {
  MenuIcon,
  BagIcon,
  HeartIcon,
  InstagramIcon,
  TikTokIcon,
  UserIcon,
  WhatsAppIcon,
} from "./Icons";

const itemCls =
  "press block rounded-xl px-3 py-2.5 text-sm hover:bg-secondary";

const groupCls =
  "mt-6 mb-2 px-3 text-[10px] uppercase tracking-[0.3em] text-muted-foreground";

type PolicyKey = "terms" | "privacy" | "shipping";

const POLICIES: Record<PolicyKey, { title: string; body: string[] }> = {
  terms: {
    title: "Terms & Conditions",
    body: [
      "All orders placed with Black Monarchy are subject to availability and confirmation of payment once live checkout launches.",
      "Prices are listed in South African Rand (ZAR). We reserve the right to update product details, pricing, and collection availability at any time.",
      "Items shown in preview mode are for catalog viewing only until online payments are activated.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "We respect your privacy and only collect details needed to process your inquiries and future orders.",
      "Your personal information is never sold or shared with third parties except trusted delivery and payment partners needed to fulfil your order.",
      "For any data or privacy requests, reach out via WhatsApp at +27 76 643 2825.",
    ],
  },
  shipping: {
    title: "Shipping & Returns",
    body: [
      "The Courier Guy — R100 door-to-door delivery (2–4 business days).",
      "PEP PAXI — R60 store collection (7–9 business days).",
      "Unworn items with original tags may be returned or exchanged within 7 days of delivery. Contact us on WhatsApp to arrange a return.",
    ],
  },
};

/** Header emblem: pure white over hero photos; theme-adaptive elsewhere. */
function BrandMark({
  className = "",
  priority = false,
  forceWhite = false,
}: {
  className?: string;
  priority?: boolean;
  forceWhite?: boolean;
}) {
  return (
    <img
      src={logoAsset.url}
      alt="Black Monarchy"
      width={160}
      height={160}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={`shrink-0 ${forceWhite ? "invert" : "dark:invert"} ${className}`}
    />
  );
}

/** Theme-aware emblem for menu and footer. */
function MenuBrandMark({ className = "" }: { className?: string }) {
  return (
    <img
      src={logoAsset.url}
      alt=""
      width={160}
      height={160}
      loading="lazy"
      decoding="async"
      className={`shrink-0 dark:invert ${className}`}
    />
  );
}

function CartButton({
  isHero = false,
  isProduct = false,
}: {
  isHero?: boolean;
  isProduct?: boolean;
}) {
  const count = cartCount(useCart());

  const linkCls = `press text-[13px] tracking-wide hover:opacity-80 ${
    isProduct
      ? "text-header-photo md:text-foreground"
      : isHero
        ? "text-white"
        : "text-foreground"
  }`;

  return (
    <button
      type="button"
      onClick={openCartDrawer}
      className={`${linkCls} relative`}
      aria-label={`Open shopping bag, ${count} items`}
    >
      <BagIcon className="size-5" />

      {count > 0 && (
        <span
          className={`absolute -right-2 -top-1.5 grid size-4 place-items-center rounded-full text-[9px] font-bold ${
            isHero
              ? "bg-white text-black"
              : "bg-primary text-primary-foreground"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const location = useLocation();

  const isHome = location.pathname === "/";
  const isProduct = location.pathname.startsWith("/products/");
  const isHero =
    isHome || location.pathname.startsWith("/collections");

  const linkCls = `press text-[13px] tracking-wide hover:opacity-80 ${
    isProduct
      ? "text-header-photo"
      : isHero
        ? "text-white"
        : "text-foreground"
  }`;

  const rightCls = isProduct
    ? "text-header-photo md:text-foreground"
    : isHero
      ? "text-white"
      : "text-foreground";

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-transparent">
      <div className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 md:px-8">

        <div className="flex items-center gap-4 justify-self-start md:gap-7">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className={`${linkCls} flex items-center gap-2`}
              aria-label="Open menu"
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-[86vw] max-w-sm border-border p-5 pt-8"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>

              <Link
                to="/"
                onClick={close}
                className="press mb-6 flex items-center gap-2.5 px-3 font-serif text-sm font-semibold uppercase tracking-[0.06em] text-foreground"
              >
                <MenuBrandMark className="size-8" />
                <span className="whitespace-nowrap">
                  Black Monarchy
                </span>
              </Link>

              <nav aria-label="Menu" className="overflow-y-auto">
                <Link to="/" onClick={close} className={itemCls}>
                  Home
                </Link>

                <p className={groupCls}>Collections</p>

                {COLLECTIONS.map((c) => (
                  <Link
                    key={c.slug}
                    to="/collections/$collection"
                    params={{ collection: c.slug }}
                    onClick={close}
                    className={itemCls}
                  >
                    {c.label}
                    <span className="ml-2 text-xs text-muted-foreground">
                      {c.name}
                    </span>
                  </Link>
                ))}

                <p className={groupCls}>Shop</p>

                {CATEGORIES.map((c) => (
                  <Link
                    key={c.slug}
                    to="/shop/$category"
                    params={{ category: c.slug }}
                    onClick={close}
                    className={itemCls}
                  >
                    {c.name}
                  </Link>
                ))}

                <p className={groupCls}>More</p>

                <Link to="/about" onClick={close} className={itemCls}>
                  About
                </Link>

                <Link to="/wishlist" onClick={close} className={itemCls}>
                  Wishlist
                </Link>

                <Link to="/profile" onClick={close} className={itemCls}>
                  Profile
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    close();
                    openCartDrawer();
                  }}
                  className={`w-full text-left ${itemCls}`}
                >
                  Bag
                </button>

                <Link to="/admin" onClick={close} className={itemCls}>
                  Admin
                </Link>
              </nav>
            </SheetContent>
          </Sheet>

          <Link to="/shop" className={`${linkCls} hidden md:inline`}>
            Shop
          </Link>

          <Link to="/about" className={`${linkCls} hidden md:inline`}>
            About
          </Link>
        </div>

        <Link
          to="/"
          aria-label="Black Monarchy — home"
          className="press flex items-center justify-center"
        >
          <BrandMark
            className="size-8"
            priority
            forceWhite={isHero || isProduct}
          />
        </Link>

        <div className="flex items-center gap-5 justify-self-end">
          <ThemeToggle className={rightCls} />

          <Link
            to="/wishlist"
            className={`press ${rightCls} hidden md:inline`}
            aria-label="Wishlist"
          >
            <HeartIcon className="size-5" />
          </Link>

          <Link
            to="/profile"
            className={`press ${rightCls} hidden md:inline`}
            aria-label="Profile"
          >
            <UserIcon className="size-5" />
          </Link>

          <CartButton isHero={isHero} isProduct={isProduct} />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const [policy, setPolicy] = useState<PolicyKey | null>(null);
  const activePolicy = policy ? POLICIES[policy] : null;

  const socials = [
    {
      href: SOCIALS.instagram,
      label: "Instagram @blackmonarchy_sa",
      Icon: InstagramIcon,
    },
    {
      href: SOCIALS.tiktok,
      label: "TikTok @blackmonarchy_sa",
      Icon: TikTokIcon,
    },
    {
      href: SOCIALS.whatsapp,
      label: "WhatsApp",
      Icon: WhatsAppIcon,
    },
  ];

  const policyLinks: { key: PolicyKey; label: string }[] = [
    { key: "terms", label: "Terms & Conditions" },
    { key: "privacy", label: "Privacy Policy" },
    { key: "shipping", label: "Shipping & Returns" },
  ];

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-[1440px] px-5 py-8 md:px-8 md:py-12">

        {/* Brand and social links */}
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:items-center">

          <Link
            to="/"
            className="press inline-flex items-center gap-2.5 font-serif text-sm font-semibold uppercase tracking-[0.06em] text-foreground"
          >
            <MenuBrandMark className="size-9" />
            <span className="whitespace-nowrap">
              Black Monarchy
            </span>
          </Link>

          <ul className="flex items-center justify-center gap-6">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="press block text-foreground/80 transition-opacity hover:opacity-60"
                >
                  <Icon className="size-[22px]" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Payment methods */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <PaymentMethods size="sm" />
          <PaymentLogos size="sm" />
        </div>

        {/* Legal links and regional information */}
        <div className="mt-7 flex flex-col items-center gap-4 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">

          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-center sm:justify-start">
            {policyLinks.map(({ key, label }) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => setPolicy(key)}
                  className="press text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>

          <p className="text-center text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
            South Africa · ZAR (R)
          </p>
        </div>
      </div>

      {/* Policy sheet */}
      <Sheet
        open={policy !== null}
        onOpenChange={(next) => !next && setPolicy(null)}
      >
        <SheetContent
          side="bottom"
          className="mx-auto max-w-2xl rounded-t-3xl border-border p-6 pb-10"
        >
          {activePolicy && (
            <>
              <SheetTitle className="font-serif text-lg font-normal uppercase tracking-[0.12em]">
                {activePolicy.title}
              </SheetTitle>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {activePolicy.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </footer>
  );
}










