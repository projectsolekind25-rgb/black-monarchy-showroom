import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cartCount, useCart, openCartDrawer } from "@/lib/cart";
import { CATEGORIES, COLLECTIONS, SOCIALS } from "@/lib/catalog";
import logoAsset from "@/assets/black-monarchy-logo.png.asset.json";
import { ThemeToggle } from "./ThemeToggle";
import { PaymentLogos } from "./PaymentBadges";
import { MenuIcon, BagIcon, HeartIcon, InstagramIcon, TikTokIcon, UserIcon, WhatsAppIcon } from "./Icons";

const itemCls = "press block rounded-xl px-3 py-2.5 text-sm hover:bg-secondary";
const groupCls = "mt-6 mb-2 px-3 text-[10px] uppercase tracking-[0.3em] text-muted-foreground";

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

/** Theme-aware emblem for slide-out menu and footer (black in light mode, white in dark mode). */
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

function CartButton({ isHero = false, isProduct = false }: { isHero?: boolean; isProduct?: boolean }) {
  const count = cartCount(useCart());
  const linkCls = `press text-[13px] tracking-wide hover:opacity-80 ${isProduct ? "text-header-photo md:text-foreground" : isHero ? "text-white" : "text-foreground"}`;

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
            isHero ? "bg-white text-black" : "bg-primary text-primary-foreground"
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
  const isHero = isHome || location.pathname.startsWith("/collections");
  const linkCls = `press text-[13px] tracking-wide hover:opacity-80 ${isProduct ? "text-header-photo" : isHero ? "text-white" : "text-foreground"}`;
  const rightCls = isProduct ? "text-header-photo md:text-foreground" : isHero ? "text-white" : "text-foreground";

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-transparent">
      <div className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 md:px-8">
        <div className="flex items-center gap-4 justify-self-start md:gap-7">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className={`${linkCls} flex items-center gap-2`} aria-label="Open menu">
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[86vw] max-w-sm border-border p-5 pt-8">
              <SheetTitle className="sr-only">Menu</SheetTitle>

              {/* Brand logo & text inside the slide-out menu */}
              <Link
                to="/"
                onClick={close}
                className="press mb-6 flex items-center gap-3 px-3 font-serif text-sm font-semibold uppercase tracking-[0.16em] text-foreground"
              >
                <MenuBrandMark className="size-8" />
                <span className="whitespace-nowrap">Black Monarchy</span>
              </Link>

              <nav aria-label="Menu" className="overflow-y-auto">
                <Link to="/" onClick={close} className={itemCls}>Home</Link>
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
                    <span className="ml-2 text-xs text-muted-foreground">{c.name}</span>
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
                <Link to="/about" onClick={close} className={itemCls}>About</Link>
                <Link to="/wishlist" onClick={close} className={itemCls}>Wishlist</Link>
                <Link to="/profile" onClick={close} className={itemCls}>Profile</Link>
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
                <Link to="/admin" onClick={close} className={itemCls}>Admin</Link>
              </nav>
            </SheetContent>
          </Sheet>
          <Link to="/shop" className={`${linkCls} hidden md:inline`}>Shop</Link>
          <Link to="/about" className={`${linkCls} hidden md:inline`}>About</Link>
        </div>

        {/* Center top header: emblem only */}
        <Link to="/" aria-label="Black Monarchy — home" className="press flex items-center justify-center">
          <BrandMark className="size-8" priority forceWhite={isHero || isProduct} />
        </Link>

        <div className="flex items-center gap-5 justify-self-end">
          <ThemeToggle className={rightCls} />
          <Link to="/wishlist" className={`press ${rightCls} hidden md:inline`} aria-label="Wishlist">
            <HeartIcon className="size-5" />
          </Link>
          <Link to="/profile" className={`press ${rightCls} hidden md:inline`} aria-label="Profile">
            <UserIcon className="size-5" />
          </Link>
          <CartButton isHero={isHero} isProduct={isProduct} />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const items = [
    { href: SOCIALS.instagram, label: "Instagram @blackmonarchy_sa", Icon: InstagramIcon },
    { href: SOCIALS.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: SOCIALS.whatsapp, label: "WhatsApp", Icon: WhatsAppIcon },
  ];
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-10 md:px-8">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-2.5 font-serif text-sm font-semibold uppercase tracking-[0.16em]">
            <MenuBrandMark className="size-8" />
            <span className="whitespace-nowrap">Black Monarchy</span>
          </span>
          <PaymentLogos className="hidden sm:flex" />
        </div>
        <ul className="flex gap-6">
          {items.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="press block text-muted-foreground hover:text-foreground"
              >
                <Icon className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}









