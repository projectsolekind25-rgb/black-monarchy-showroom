import { Link } from "@tanstack/react-router";
import { CATEGORIES, SOCIALS } from "@/lib/catalog";
import { BagIcon, BookIcon, HeartIcon, HomeIcon, InstagramIcon, TikTokIcon, UserIcon, WhatsAppIcon } from "./Icons";

const linkCls = "press text-[13px] tracking-wide text-muted-foreground hover:text-foreground data-[status=active]:text-foreground";

export function SiteHeader() {
  return (
    <header className="glass fixed inset-x-0 top-0 z-40 border-b border-border">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-5 md:px-8">
        <Link to="/" className="press font-display text-[15px] font-extrabold uppercase tracking-[-0.02em]">
          Black Monarchy
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          <Link to="/" className={linkCls} activeOptions={{ exact: true }}>Home</Link>
          <div className="group relative">
            <Link to="/shop" className={linkCls}>Shop</Link>
            <div className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 pt-4 opacity-0 transition-opacity duration-200 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
              <div className="glass w-56 rounded-2xl border border-border p-2">
                {CATEGORIES.map((c) => (
                  <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }} className="press block rounded-xl px-3 py-2.5 text-sm hover:bg-secondary">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <Link to="/about" className={linkCls}>About</Link>
          <Link to="/wishlist" className={linkCls}>Wishlist</Link>
          <Link to="/profile" className={linkCls}>Profile</Link>
        </nav>
        <Link to="/wishlist" className="press md:hidden" aria-label="Wishlist"><HeartIcon className="size-5" /></Link>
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
