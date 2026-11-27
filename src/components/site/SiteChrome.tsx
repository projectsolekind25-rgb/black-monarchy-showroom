import { Link } from "@tanstack/react-router";
import type React from "react";
import { CATEGORIES, COLLECTIONS, SOCIALS } from "@/lib/catalog";
import { BagIcon, BookIcon, HeartIcon, HomeIcon, InstagramIcon, TikTokIcon, UserIcon, WhatsAppIcon } from "./Icons";

const linkCls = "press text-[13px] tracking-wide text-muted-foreground hover:text-foreground data-[status=active]:text-foreground";

function Dropdown({ label, to, children }: { label: string; to: "/shop" | "/"; children: React.ReactNode }) {
  return (
    <div className="group relative">
      {to === "/shop" ? <Link to="/shop" className={linkCls}>{label}</Link> : <button type="button" className={linkCls}>{label}</button>}
      <div className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 pt-4 opacity-0 transition-opacity duration-200 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
        <div className="glass w-56 rounded-2xl border border-border p-2">{children}</div>
      </div>
    </div>
  );
}

const itemCls = "press block rounded-xl px-3 py-2.5 text-sm hover:bg-secondary";

export function SiteHeader() {
  return (
    <header className="glass fixed inset-x-0 top-0 z-40 hidden border-b border-border md:block">
      <div className="mx-auto grid h-14 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-8">
        <Link to="/" className="press justify-self-start font-display text-[15px] font-extrabold uppercase tracking-[-0.02em]">
          Black Monarchy
        </Link>
        <nav className="flex items-center gap-8" aria-label="Main">
          <Dropdown label="Shop" to="/shop">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }} className={itemCls}>{c.name}</Link>
            ))}
          </Dropdown>
          <Dropdown label="Collections" to="/">
            {COLLECTIONS.map((c) => (
              <Link key={c.slug} to="/collections/$collection" params={{ collection: c.slug }} className={itemCls}>
                {c.label}
                <span className="block text-xs text-muted-foreground">{c.name}</span>
              </Link>
            ))}
          </Dropdown>
          <Link to="/about" className={linkCls}>About</Link>
        </nav>
        <div className="flex items-center gap-5 justify-self-end">
          <Link to="/wishlist" className={linkCls} aria-label="Wishlist"><HeartIcon className="size-5" /></Link>
          <Link to="/profile" className={linkCls} aria-label="Profile"><UserIcon className="size-5" /></Link>
        </div>
      </div>
    </header>
  );
}

const tabs = [
  { to: "/", label: "Home", Icon: HomeIcon, exact: true },
  { to: "/shop", label: "Shop", Icon: BagIcon, exact: false },
  { to: "/about", label: "About", Icon: BookIcon, exact: false },
  { to: "/wishlist", label: "Wishlist", Icon: HeartIcon, exact: false },
  { to: "/profile", label: "Profile", Icon: UserIcon, exact: false },
] as const;

export function TabBar() {
  return (
    <nav aria-label="Tabs" className="glass fixed inset-x-0 bottom-0 z-40 border-t border-border pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5">
        {tabs.map(({ to, label, Icon, exact }) => (
          <li key={to}>
            <Link to={to} activeOptions={{ exact }} className="press flex flex-col items-center gap-1 py-2.5 text-[10px] text-muted-foreground data-[status=active]:text-foreground">
              <Icon className="size-[22px]" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const items = [
    { href: SOCIALS.instagram, label: "Instagram @blackmonarchy_sa", Icon: InstagramIcon },
    { href: SOCIALS.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: SOCIALS.whatsapp, label: "WhatsApp", Icon: WhatsAppIcon },
  ];
  return (
    <footer className="border-t border-border pb-24 md:pb-0">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-10 md:px-8">
        <span className="font-display text-sm font-extrabold uppercase">BM ©</span>
        <ul className="flex gap-6">
          {items.map(({ href, label, Icon }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="press block text-muted-foreground hover:text-foreground">
                <Icon className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
