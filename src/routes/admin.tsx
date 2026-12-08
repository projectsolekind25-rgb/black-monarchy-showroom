import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { pageHead } from "@/components/site/PageHead";
import { PRODUCTS, type Product } from "@/lib/products";
import { CATEGORIES, COLLECTIONS, type CategorySlug } from "@/lib/catalog";
import logoAsset from "@/assets/black-monarchy-logo.png.asset.json";
import {
  PageHeader,
  Panel,
  KpiCard,
  StatusBadge,
  paymentTone,
  shippingTone,
  stockStatus,
  STOCK_LABEL,
  stockTone,
  downloadCsv,
} from "@/components/admin/AdminUI";
import {
  AdminDrawer,
  DrawerSection,
  Field,
  DrawerToggle,
  PrimaryButton,
  GhostButton,
} from "@/components/admin/AdminDrawer";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  Layers,
  Users,
  Mail,
  Ticket,
  CreditCard,
  Truck,
  BarChart3,
  History,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Plus,
  ArrowUpRight,
  Clock,
  Send,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Admin Portal — Black Monarchy", "Black Monarchy editorial brand management."),
  component: AdminDashboard,
});

const formatZAR = (n: number) => `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type NavSection =
  | "dashboard"
  | "orders"
  | "products"
  | "inventory"
  | "collections"
  | "customers"
  | "subscribers"
  | "discounts"
  | "payments"
  | "shipping"
  | "analytics"
  | "activity"
  | "settings";

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "products", label: "Products", icon: Package },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "collections", label: "Collections", icon: Layers },
  { id: "customers", label: "Customers", icon: Users },
  { id: "subscribers", label: "Subscribers", icon: Mail },
  { id: "discounts", label: "Discount Codes", icon: Ticket },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "activity", label: "Activity Log", icon: History },
  { id: "settings", label: "Settings", icon: Settings },
];

export type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  items: Array<{ name: string; size: string; qty: number; price: number }>;
  total: number;
  paymentStatus: "paid" | "pending" | "refunded" | "failed";
  shippingStatus: "unfulfilled" | "dispatched" | "delivered" | "cancelled";
  courier?: string;
  trackingNumber?: string;
  date: string;
};

export type ExtendedProduct = Product & {
  stock: Record<string, number>;
  status: "active" | "archived";
  lowStockThreshold?: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
};

export type Subscriber = {
  id: string;
  email: string;
  source: string;
  date: string;
};

export type DiscountCode = {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSpend?: number;
  usageCount: number;
  maxUsage?: number;
  status: "active" | "expired";
};

export type ActivityEntry = {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
};

const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-1",
    orderNumber: "BM-948210",
    customerName: "Kabelo Sithole",
    email: "kabelo.sithole@gmail.com",
    phone: "+27 82 459 1042",
    address: "14 Rivonia Road, Morningside",
    city: "Sandton, Johannesburg",
    postalCode: "2196",
    items: [{ name: "Exodus Tee", size: "L", qty: 1, price: 750 }],
    total: 750,
    paymentStatus: "paid",
    shippingStatus: "dispatched",
    courier: "The Courier Guy",
    trackingNumber: "TCG-ZA-849102",
    date: "2026-12-07 14:22",
  },
  {
    id: "ord-2",
    orderNumber: "BM-948209",
    customerName: "Zola Ndlovu",
    email: "zola.ndlovu@icloud.com",
    phone: "+27 71 884 9201",
    address: "42 Kloof Street, Gardens",
    city: "Cape Town",
    postalCode: "8001",
    items: [
      { name: "Monarchy Heavyweight Tee", size: "M", qty: 1, price: 850 },
      { name: "Monarchy Trucker Cap", size: "One Size", qty: 1, price: 550 },
    ],
    total: 1400,
    paymentStatus: "paid",
    shippingStatus: "unfulfilled",
    date: "2026-12-07 11:05",
  },
  {
    id: "ord-3",
    orderNumber: "BM-948208",
    customerName: "Sipho Khumalo",
    email: "sipho.k@outlook.com",
    phone: "+27 83 294 8194",
    address: "8 Oxford Road, Parktown",
    city: "Johannesburg",
    postalCode: "2193",
    items: [{ name: "Arch Graphic Tee", size: "XL", qty: 1, price: 750 }],
    total: 750,
    paymentStatus: "paid",
    shippingStatus: "delivered",
    courier: "RAM Hand-to-Hand",
    trackingNumber: "RAM-994820",
    date: "2026-12-05 09:14",
  },
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    name: "Kabelo Sithole",
    email: "kabelo.sithole@gmail.com",
    phone: "+27 82 459 1042",
    city: "Sandton, Gauteng",
    ordersCount: 3,
    totalSpent: 2650,
    lastOrderDate: "2026-12-07",
  },
  {
    id: "cust-2",
    name: "Zola Ndlovu",
    email: "zola.ndlovu@icloud.com",
    phone: "+27 71 884 9201",
    city: "Cape Town, Western Cape",
    ordersCount: 2,
    totalSpent: 2150,
    lastOrderDate: "2026-12-07",
  },
  {
    id: "cust-3",
    name: "Sipho Khumalo",
    email: "sipho.k@outlook.com",
    phone: "+27 83 294 8194",
    city: "Johannesburg, Gauteng",
    ordersCount: 1,
    totalSpent: 750,
    lastOrderDate: "2026-12-05",
  },
];

const INITIAL_SUBSCRIBERS: Subscriber[] = [
  { id: "sub-1", email: "kabelo.sithole@gmail.com", source: "Exodus Drop Popup", date: "2026-11-20" },
  { id: "sub-2", email: "thabo.cele@gmail.com", source: "Footer Form", date: "2026-11-28" },
  { id: "sub-3", email: "amara.k@gmail.com", source: "Early Access RSVP", date: "2026-12-01" },
  { id: "sub-4", email: "lerato.m@icloud.com", source: "Footer Form", date: "2026-12-04" },
];

const INITIAL_DISCOUNTS: DiscountCode[] = [
  { id: "disc-1", code: "EXODUS10", type: "percent", value: 10, minSpend: 750, usageCount: 14, maxUsage: 100, status: "active" },
  { id: "disc-2", code: "VIPMONARCHY", type: "fixed", value: 150, minSpend: 1000, usageCount: 6, maxUsage: 50, status: "active" },
  { id: "disc-3", code: "LAUNCHDAY", type: "percent", value: 15, usageCount: 50, maxUsage: 50, status: "expired" },
];

const INITIAL_ACTIVITIES: ActivityEntry[] = [
  { id: "act-1", actor: "Staff", action: "Dispatched order", target: "BM-948210 (TCG-ZA-849102)", timestamp: "Today at 14:35" },
  { id: "act-2", actor: "System", action: "Payment captured via PayFast", target: "BM-948210 (R 750.00)", timestamp: "Today at 14:22" },
  { id: "act-3", actor: "Staff", action: "Updated stock", target: "Exodus Tee (Size M +10)", timestamp: "Yesterday at 17:10" },
  { id: "act-4", actor: "Staff", action: "Created discount code", target: "EXODUS10 (10% off)", timestamp: "3 days ago" },
];

function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);

  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [products, setProducts] = useState<ExtendedProduct[]>(() => {
    return PRODUCTS.map((p) => ({
      ...p,
      stock: { S: 8, M: 14, L: 10, XL: 4 },
      status: "active" as const,
      lowStockThreshold: 5,
    }));
  });

  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [customers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [subscribers] = useState<Subscriber[]>(INITIAL_SUBSCRIBERS);
  const [discounts, setDiscounts] = useState<DiscountCode[]>(INITIAL_DISCOUNTS);
  const [activities, setActivities] = useState<ActivityEntry[]>(INITIAL_ACTIVITIES);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingProduct, setEditingProduct] = useState<ExtendedProduct | null>(null);
  const [isNewProductOpen, setIsNewProductOpen] = useState(false);
  const [isNewDiscountOpen, setIsNewDiscountOpen] = useState(false);

  useEffect(() => {
    const authed = sessionStorage.getItem("bm_admin_authenticated");
    if (authed === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "2026" || pin === "1234") {
      setIsAuthenticated(true);
      sessionStorage.setItem("bm_admin_authenticated", "true");
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("bm_admin_authenticated");
    setIsAuthenticated(false);
    setPin("");
  };

  const logActivity = (action: string, target: string) => {
    const entry: ActivityEntry = {
      id: `act-${Date.now()}`,
      actor: "Staff",
      action,
      target,
      timestamp: "Just now",
    };
    setActivities((prev) => [entry, ...prev]);
  };

  const totalRevenue = useMemo(
    () => orders.filter((o) => o.paymentStatus === "paid").reduce((acc, o) => acc + o.total, 0),
    [orders]
  );
  const totalOrdersCount = orders.length;
  const unfulfilledCount = orders.filter((o) => o.shippingStatus === "unfulfilled").length;
  const totalStockUnits = useMemo(() => {
    return products.reduce((acc, p) => acc + Object.values(p.stock).reduce((s, q) => s + q, 0), 0);
  }, [products]);

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (q.length < 2) return null;
    return {
      orders: orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q)
      ),
      products: products.filter(
        (p) => p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
      ),
      customers: customers.filter(
        (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      ),
    };
  }, [searchTerm, orders, products, customers]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[85vh] flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm border border-border bg-card p-8 text-center shadow-2xl">
          <img
            src={logoAsset.url}
            alt="Black Monarchy"
            className="mx-auto size-16 object-contain invert dark:invert-0"
          />
          <h1 className="mt-6 font-serif text-xl font-bold uppercase tracking-[0.14em]">
            Admin Portal
          </h1>
          <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Black Monarchy Staff Access
          </p>

          <form onSubmit={handlePinSubmit} className="mt-8 space-y-4">
            <div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setPinError(false);
                }}
                placeholder="Enter Staff PIN"
                autoFocus
                className="w-full border border-border bg-background px-4 py-3 text-center text-lg tracking-[0.3em] outline-none focus:border-foreground"
              />
              {pinError && (
                <p className="mt-2 text-xs text-destructive">
                  Incorrect PIN. (Default test PIN is 2026)
                </p>
              )}
            </div>

            <button
              type="submit"
              className="press w-full border border-foreground bg-foreground px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-background hover:text-foreground"
            >
              Unlock Console
            </button>
          </form>

          <p className="mt-6 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Test Access PIN: 2026
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-6 border-b border-border">
              <div className="flex items-center gap-3">
                <img
                  src={logoAsset.url}
                  alt="Black Monarchy"
                  className="size-8 object-contain invert dark:invert-0"
                />
                <div>
                  <p className="font-serif text-sm font-bold uppercase tracking-wider">Black Monarchy</p>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Admin Portal</p>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="press p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav className="mt-6 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 border px-3 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-colors ${
                      active
                        ? "border-foreground bg-foreground text-background font-semibold"
                        : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                    }`}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:flex lg:flex-col">
        <div className="flex items-center gap-3 p-6 border-b border-border">
          <img
            src={logoAsset.url}
            alt="Black Monarchy"
            className="size-8 object-contain invert dark:invert-0"
          />
          <div>
            <p className="font-serif text-sm font-bold uppercase tracking-wider">Black Monarchy</p>
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Admin Portal</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`flex w-full items-center gap-3 border px-3 py-2.5 text-[11px] uppercase tracking-[0.15em] font-medium transition-colors ${
                  active
                    ? "border-foreground bg-foreground text-background font-semibold"
                    : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                {item.label}
                {item.id === "orders" && unfulfilledCount > 0 && (
                  <span className="ml-auto bg-amber-500/20 text-amber-500 border border-amber-500/30 px-1.5 py-0.5 text-[9px] font-bold">
                    {unfulfilledCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border p-4 space-y-2">
          <div className="px-2 py-1">
            <p className="text-xs font-semibold truncate">admin@blackmonarchy.com</p>
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Owner Access</p>
          </div>
          <button
            onClick={handleLogout}
            className="press flex w-full items-center gap-2 border border-border px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground hover:text-destructive hover:border-destructive transition-colors"
          >
            <LogOut className="size-3.5" />
            Lock Portal
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-64">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 md:px-8 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="press border border-border p-2 text-muted-foreground hover:text-foreground lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <p className="font-serif text-sm font-bold uppercase tracking-[0.12em] md:text-base">
              {NAV_ITEMS.find((n) => n.id === activeSection)?.label}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="press flex items-center gap-2 border border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-foreground/40 hover:text-foreground transition-colors"
            >
              <Search className="size-3.5" />
              <span className="hidden sm:inline">Search store...</span>
            </button>

            <Link
              to="/"
              target="_blank"
              className="press flex items-center gap-1.5 border border-border px-3 py-1.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
            >
              <span className="hidden sm:inline">View Store</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </header>

        {/* View Content */}
        <main className="p-4 md:p-8">
          {/* DASHBOARD VIEW */}
          {activeSection === "dashboard" && (
            <div className="space-y-8">
              <PageHeader
                title="Store Overview"
                subtitle="EXODUS 24/25 Season Performance"
                actions={
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsNewProductOpen(true)}
                      className="press flex items-center gap-2 border border-foreground bg-foreground px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"
                    >
                      <Plus className="size-3.5" />
                      Add Product
                    </button>
                    <button
                      onClick={() => downloadCsv("black-monarchy-orders.csv", orders)}
                      className="press flex items-center gap-2 border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                    >
                      Export Orders
                    </button>
                  </div>
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                  label="Total Revenue"
                  value={formatZAR(totalRevenue)}
                  hint="Settled via PayFast"
                  icon={<CreditCard className="size-4" />}
                />
                <KpiCard
                  label="Total Orders"
                  value={totalOrdersCount}
                  hint="All time customer checkouts"
                  icon={<ShoppingBag className="size-4" />}
                />
                <KpiCard
                  label="Unfulfilled"
                  value={unfulfilledCount}
                  hint="Pending courier dispatch"
                  icon={<Truck className="size-4 text-amber-500" />}
                />
                <KpiCard
                  label="Units in Stock"
                  value={totalStockUnits}
                  hint="Across all sizes (S/M/L/XL)"
                  icon={<Boxes className="size-4" />}
                />
              </div>

              {/* Recent Orders Panel */}
              <Panel>
                <div className="flex items-center justify-between border-b border-border p-5">
                  <div>
                    <h2 className="font-serif text-base font-bold uppercase tracking-wider">Recent Orders</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Customer purchases waiting for fulfillment</p>
                  </div>
                  <button
                    onClick={() => setActiveSection("orders")}
                    className="press text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"
                  >
                    View All Orders →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/20 text-[10px] uppercase tracking-wider text-muted-foreground">
                        <th className="p-4">Order</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Payment</th>
                        <th className="p-4">Shipping</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o.id} className="hover:bg-muted/10 transition-colors">
                          <td className="p-4 font-mono font-semibold">{o.orderNumber}</td>
                          <td className="p-4">
                            <p className="font-medium">{o.customerName}</p>
                            <p className="text-[11px] text-muted-foreground">{o.city}</p>
                          </td>
                          <td className="p-4 font-semibold tabular-nums">{formatZAR(o.total)}</td>
                          <td className="p-4">
                            <StatusBadge label={o.paymentStatus} tone={paymentTone(o.paymentStatus)} />
                          </td>
                          <td className="p-4">
                            <StatusBadge label={o.shippingStatus} tone={shippingTone(o.shippingStatus)} />
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(o)}
                              className="press border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* ORDERS VIEW */}
          {activeSection === "orders" && (
            <div className="space-y-6">
              <PageHeader
                title="Orders & Fulfillment"
                subtitle="Customer orders and shipping statuses"
                actions={
                  <button
                    onClick={() => downloadCsv("orders.csv", orders)}
                    className="press flex items-center gap-2 border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                  >
                    Download CSV
                  </button>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/20 text-[10px] uppercase tracking-wider text-muted-foreground">
                        <th className="p-4">Order #</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Items</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Payment</th>
                        <th className="p-4">Fulfillment</th>
                        <th className="p-4">Courier / Waybill</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {orders.map((o) => (
                        <tr key={o.id} className="hover:bg-muted/10 transition-colors">
                          <td className="p-4 font-mono font-semibold">{o.orderNumber}</td>
                          <td className="p-4">
                            <p className="font-medium">{o.customerName}</p>
                            <p className="text-[11px] text-muted-foreground">{o.email}</p>
                          </td>
                          <td className="p-4">
                            {o.items.map((it, idx) => (
                              <p key={idx} className="text-[11px]">
                                {it.qty}x {it.name} ({it.size})
                              </p>
                            ))}
                          </td>
                          <td className="p-4 font-semibold tabular-nums">{formatZAR(o.total)}</td>
                          <td className="p-4">
                            <StatusBadge label={o.paymentStatus} tone={paymentTone(o.paymentStatus)} />
                          </td>
                          <td className="p-4">
                            <StatusBadge label={o.shippingStatus} tone={shippingTone(o.shippingStatus)} />
                          </td>
                          <td className="p-4 text-[11px] text-muted-foreground font-mono">
                            {o.trackingNumber ? (
                              <span className="text-foreground">{o.courier}: {o.trackingNumber}</span>
                            ) : (
                              "None assigned"
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(o)}
                              className="press border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                            >
                              Manage
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* PRODUCTS VIEW */}
          {activeSection === "products" && (
            <div className="space-y-6">
              <PageHeader
                title="Product Catalog"
                subtitle="Editorial collection items, prices, and statuses"
                actions={
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsNewProductOpen(true)}
                      className="press flex items-center gap-2 border border-foreground bg-foreground px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"
                    >
                      <Plus className="size-3.5" />
                      Add Product
                    </button>
                    <button
                      onClick={() => downloadCsv("products.csv", products)}
                      className="press flex items-center gap-2 border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                    >
                      Export
                    </button>
                  </div>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/20 text-[10px] uppercase tracking-wider text-muted-foreground">
                        <th className="p-4">Product</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price (ZAR)</th>
                        <th className="p-4">Sizes Stock</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {products.map((p) => {
                        const totalUnits = Object.values(p.stock).reduce((a, b) => a + b, 0);
                        return (
                          <tr key={p.id} className="hover:bg-muted/10 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="size-12 object-cover border border-border"
                                />
                                <div>
                                  <p className="font-serif font-bold uppercase tracking-wider text-sm">{p.name}</p>
                                  <p className="text-[11px] text-muted-foreground font-mono">{p.slug}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 uppercase tracking-wider text-[11px]">
                              {CATEGORIES.find((c) => c.slug === p.category_id)?.name ?? p.category_id}
                            </td>
                            <td className="p-4 font-semibold tabular-nums">{formatZAR(p.price)}</td>
                            <td className="p-4 font-mono text-[11px]">
                              {Object.entries(p.stock).map(([sz, qty]) => `${sz}:${qty}`).join(" · ")} ({totalUnits} total)
                            </td>
                            <td className="p-4">
                              <StatusBadge
                                label={p.status}
                                tone={p.status === "active" ? "positive" : "neutral"}
                              />
                            </td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => setEditingProduct(p)}
                                className="press border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* INVENTORY VIEW */}
          {activeSection === "inventory" && (
            <div className="space-y-6">
              <PageHeader
                title="Inventory & Stock Matrix"
                subtitle="Stock counts per size (S, M, L, XL)"
                actions={
                  <button
                    onClick={() => downloadCsv("inventory.csv", products.map(p => ({ name: p.name, ...p.stock })))}
                    className="press flex items-center gap-2 border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                  >
                    Export Stock
                  </button>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/20 text-[10px] uppercase tracking-wider text-muted-foreground">
                        <th className="p-4">Product</th>
                        <th className="p-4 text-center">S</th>
                        <th className="p-4 text-center">M</th>
                        <th className="p-4 text-center">L</th>
                        <th className="p-4 text-center">XL</th>
                        <th className="p-4 text-center">Total</th>
                        <th className="p-4">Stock Health</th>
                        <th className="p-4 text-right">Adjust</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {products.map((p) => {
                        const totalUnits = Object.values(p.stock).reduce((a, b) => a + b, 0);
                        const status = stockStatus({ stock_quantity: totalUnits, low_stock_threshold: p.lowStockThreshold });
                        return (
                          <tr key={p.id} className="hover:bg-muted/10 transition-colors">
                            <td className="p-4 font-serif font-bold uppercase tracking-wider">
                              {p.name}
                            </td>
                            <td className="p-4 text-center font-mono font-medium">{p.stock.S ?? 0}</td>
                            <td className="p-4 text-center font-mono font-medium">{p.stock.M ?? 0}</td>
                            <td className="p-4 text-center font-mono font-medium">{p.stock.L ?? 0}</td>
                            <td className="p-4 text-center font-mono font-medium">{p.stock.XL ?? 0}</td>
                            <td className="p-4 text-center font-mono font-bold">{totalUnits}</td>
                            <td className="p-4">
                              <StatusBadge label={STOCK_LABEL[status]} tone={stockTone(status)} />
                            </td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => setEditingProduct(p)}
                                className="press border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                              >
                                Edit Stock
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* COLLECTIONS VIEW */}
          {activeSection === "collections" && (
            <div className="space-y-6">
              <PageHeader
                title="Curated Collections"
                subtitle="Editorial drops & campaigns"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {COLLECTIONS.map((c) => (
                  <Panel key={c.slug} className="p-6">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">{c.season}</p>
                    <h3 className="font-serif text-xl font-bold uppercase tracking-wider mt-1">{c.name}</h3>
                    <p className="text-xs text-muted-foreground mt-2">
                      Official drop collection linked to category pages and showroom grids.
                    </p>
                    <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs">
                      <span className="font-mono text-muted-foreground">
                        {products.filter(p => p.collection_id === c.slug).length} Products Listed
                      </span>
                      <Link
                        to="/collections/$collection"
                        params={{ collection: c.slug }}
                        target="_blank"
                        className="press border border-border px-3 py-1.5 uppercase tracking-wider text-[10px] hover:border-foreground"
                      >
                        View Showroom →
                      </Link>
                    </div>
                  </Panel>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS VIEW */}
          {activeSection === "customers" && (
            <div className="space-y-6">
              <PageHeader
                title="Customer Directory"
                subtitle="Profiles, lifetime value, and order history"
                actions={
                  <button
                    onClick={() => downloadCsv("customers.csv", customers)}
                    className="press flex items-center gap-2 border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                  >
                    Export Customers
                  </button>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/20 text-[10px] uppercase tracking-wider text-muted-foreground">
                        <th className="p-4">Customer</th>
                        <th className="p-4">Contact</th>
                        <th className="p-4">City</th>
                        <th className="p-4">Orders</th>
                        <th className="p-4">Total Spent</th>
                        <th className="p-4">Last Order</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-muted/10 transition-colors">
                          <td className="p-4 font-semibold">{c.name}</td>
                          <td className="p-4 text-[11px] text-muted-foreground font-mono">
                            <p>{c.email}</p>
                            <p>{c.phone}</p>
                          </td>
                          <td className="p-4">{c.city}</td>
                          <td className="p-4 font-mono font-medium">{c.ordersCount}</td>
                          <td className="p-4 font-semibold tabular-nums">{formatZAR(c.totalSpent)}</td>
                          <td className="p-4 text-muted-foreground">{c.lastOrderDate}</td>
                          <td className="p-4 text-right">
                            <a
                              href={`https://wa.me/${c.phone.replace(/[^0-9]/g, "")}`}
                              target="_blank"
                              rel="noreferrer"
                              className="press border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                            >
                              WhatsApp
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* SUBSCRIBERS VIEW */}
          {activeSection === "subscribers" && (
            <div className="space-y-6">
              <PageHeader
                title="Newsletter & Early Access"
                subtitle="Mailing list subscribers"
                actions={
                  <button
                    onClick={() => downloadCsv("subscribers.csv", subscribers)}
                    className="press flex items-center gap-2 border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                  >
                    Export CSV
                  </button>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/20 text-[10px] uppercase tracking-wider text-muted-foreground">
                        <th className="p-4">Subscriber Email</th>
                        <th className="p-4">Acquisition Source</th>
                        <th className="p-4">Joined Date</th>
                        <th className="p-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {subscribers.map((s) => (
                        <tr key={s.id} className="hover:bg-muted/10 transition-colors">
                          <td className="p-4 font-mono font-medium">{s.email}</td>
                          <td className="p-4 text-muted-foreground">{s.source}</td>
                          <td className="p-4 text-muted-foreground">{s.date}</td>
                          <td className="p-4 text-right">
                            <StatusBadge label="Subscribed" tone="positive" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* DISCOUNT CODES VIEW */}
          {activeSection === "discounts" && (
            <div className="space-y-6">
              <PageHeader
                title="Discount & Promo Codes"
                subtitle="Checkout promotional campaigns"
                actions={
                  <button
                    onClick={() => setIsNewDiscountOpen(true)}
                    className="press flex items-center gap-2 border border-foreground bg-foreground px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"
                  >
                    <Plus className="size-3.5" />
                    Create Code
                  </button>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/20 text-[10px] uppercase tracking-wider text-muted-foreground">
                        <th className="p-4">Promo Code</th>
                        <th className="p-4">Discount Value</th>
                        <th className="p-4">Min. Spend</th>
                        <th className="p-4">Usage</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {discounts.map((d) => (
                        <tr key={d.id} className="hover:bg-muted/10 transition-colors">
                          <td className="p-4 font-mono font-bold">{d.code}</td>
                          <td className="p-4 font-semibold">
                            {d.type === "percent" ? `${d.value}% OFF` : `R ${d.value} OFF`}
                          </td>
                          <td className="p-4 font-mono text-muted-foreground">
                            {d.minSpend ? formatZAR(d.minSpend) : "None"}
                          </td>
                          <td className="p-4 font-mono text-muted-foreground">
                            {d.usageCount} / {d.maxUsage ?? "∞"}
                          </td>
                          <td className="p-4">
                            <StatusBadge label={d.status} tone={d.status === "active" ? "positive" : "neutral"} />
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => {
                                setDiscounts((prev) =>
                                  prev.map((item) =>
                                    item.id === d.id
                                      ? { ...item, status: item.status === "active" ? "expired" : "active" }
                                      : item
                                  )
                                );
                                logActivity("Toggled promo code status", d.code);
                              }}
                              className="press border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                            >
                              Toggle
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* PAYMENTS VIEW */}
          {activeSection === "payments" && (
            <div className="space-y-6">
              <PageHeader
                title="PayFast Payment Gateway"
                subtitle="Transaction settlement & fee estimates"
                actions={
                  <button
                    onClick={() => downloadCsv("payments.csv", orders.map(o => ({ order: o.orderNumber, total: o.total, status: o.paymentStatus, date: o.date })))}
                    className="press flex items-center gap-2 border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                  >
                    Export Ledger
                  </button>
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <KpiCard label="Gross Volume" value={formatZAR(totalRevenue)} hint="Gross PayFast captures" />
                <KpiCard label="Estimated Fees (3.5%)" value={formatZAR(totalRevenue * 0.035)} hint="PayFast merchant transaction fee" />
                <KpiCard label="Net Payout Volume" value={formatZAR(totalRevenue * 0.965)} hint="Bank transfer eligible" />
              </div>

              <Panel className="p-6">
                <h3 className="font-serif text-base font-bold uppercase tracking-wider">Gateway Configuration</h3>
                <p className="text-xs text-muted-foreground mt-1">Live payments are powered through PayFast (South Africa).</p>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                  <div className="border border-border p-3">
                    <span className="text-[10px] uppercase text-muted-foreground block">Merchant ID</span>
                    <span className="font-bold">10000100 (Sandbox)</span>
                  </div>
                  <div className="border border-border p-3">
                    <span className="text-[10px] uppercase text-muted-foreground block">Status</span>
                    <span className="text-emerald-500 font-bold">READY FOR TEST CHECKOUTS</span>
                  </div>
                </div>
              </Panel>
            </div>
          )}

          {/* SHIPPING VIEW */}
          {activeSection === "shipping" && (
            <div className="space-y-6">
              <PageHeader
                title="Courier & Shipping Dispatch"
                subtitle="The Courier Guy / RAM South Africa integrations"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Panel className="p-6 space-y-4">
                  <h3 className="font-serif text-base font-bold uppercase tracking-wider">Default Delivery Zones</h3>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between border-b border-border pb-2">
                      <span>Gauteng Overnight Express</span>
                      <span className="font-mono font-semibold">R 120.00 (1-2 Days)</span>
                    </div>
                    <div className="flex justify-between border-b border-border pb-2">
                      <span>Main Regional Hubs (CT, DBN, PE)</span>
                      <span className="font-mono font-semibold">R 150.00 (2-3 Days)</span>
                    </div>
                    <div className="flex justify-between border-b border-border pb-2">
                      <span>Outlying South Africa</span>
                      <span className="font-mono font-semibold">R 200.00 (3-5 Days)</span>
                    </div>
                  </div>
                </Panel>

                <Panel className="p-6 space-y-4">
                  <h3 className="font-serif text-base font-bold uppercase tracking-wider">Courier Dispatch Note</h3>
                  <div className="space-y-3 text-xs">
                    <p className="text-muted-foreground">
                      Waybill numbers entered in order drawers generate direct tracking links for customers.
                    </p>
                    <div className="border border-border p-3 font-mono text-[11px]">
                      The Courier Guy: <span className="text-foreground">https://thecourierguy.co.za/tracking</span>
                    </div>
                  </div>
                </Panel>
              </div>
            </div>
          )}

          {/* ANALYTICS VIEW */}
          {activeSection === "analytics" && (
            <div className="space-y-6">
              <PageHeader
                title="Store Analytics"
                subtitle="Customer traffic, conversion, and performance"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard label="Store Conversion" value="3.4%" hint="+0.4% from last week" />
                <KpiCard label="Average Order Value" value={formatZAR(totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0)} hint="Per completed cart" />
                <KpiCard label="Return Customer Rate" value="38%" hint="Strong brand retention" />
                <KpiCard label="Mobile Checkout %" value="84%" hint="Optimized for phone screens" />
              </div>
            </div>
          )}

          {/* ACTIVITY LOG VIEW */}
          {activeSection === "activity" && (
            <div className="space-y-6">
              <PageHeader
                title="Activity Audit Log"
                subtitle="Recent admin operations and status changes"
              />

              <Panel>
                <div className="divide-y divide-border">
                  {activities.map((a) => (
                    <div key={a.id} className="p-4 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <Clock className="size-4 text-muted-foreground" />
                        <div>
                          <p className="font-semibold">
                            <span className="text-muted-foreground">{a.actor}:</span> {a.action}
                          </p>
                          <p className="font-mono text-[11px] text-muted-foreground">{a.target}</p>
                        </div>
                      </div>
                      <span className="text-[11px] text-muted-foreground">{a.timestamp}</span>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {/* SETTINGS VIEW */}
          {activeSection === "settings" && (
            <div className="space-y-6 max-w-3xl">
              <PageHeader
                title="Store Settings"
                subtitle="Supabase database, credentials, and brand configuration"
              />

              <Panel className="p-6 space-y-6">
                <div>
                  <h3 className="font-serif text-base font-bold uppercase tracking-wider">Database Connection</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Connect your own external Supabase database in Project Settings to sync products and orders live.
                  </p>
                  <div className="mt-4 border border-border p-4 text-xs font-mono">
                    Status: <span className="text-amber-500 font-semibold">PREVIEW DATA MODE (Local Storage Enabled)</span>
                  </div>
                </div>

                <div className="border-t border-border pt-6">
                  <h3 className="font-serif text-base font-bold uppercase tracking-wider">Staff Access PIN</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    The current default passkey protecting this admin screen is <span className="font-mono font-bold text-foreground">2026</span>.
                  </p>
                </div>
              </Panel>
            </div>
          )}
        </main>
      </div>

      {/* GLOBAL SPOTLIGHT SEARCH MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center bg-background/90 backdrop-blur-sm p-4 pt-20">
          <div className="w-full max-w-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <Search className="size-5 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search orders, products, customers..."
                autoFocus
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setSearchTerm("");
                }}
                className="press p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4 max-h-[60vh] overflow-y-auto divide-y divide-border text-xs">
              {searchTerm.length < 2 && (
                <p className="py-8 text-center text-muted-foreground">
                  Type at least 2 characters to search across the entire store.
                </p>
              )}

              {searchResults && (
                <>
                  {searchResults.orders.length > 0 && (
                    <div className="py-3">
                      <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">Orders</p>
                      {searchResults.orders.map((o) => (
                        <div
                          key={o.id}
                          onClick={() => {
                            setSelectedOrder(o);
                            setSearchOpen(false);
                          }}
                          className="press flex justify-between py-2 px-2 hover:bg-muted/20 cursor-pointer"
                        >
                          <span className="font-mono font-semibold">{o.orderNumber} · {o.customerName}</span>
                          <span className="tabular-nums font-semibold">{formatZAR(o.total)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.products.length > 0 && (
                    <div className="py-3">
                      <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">Products</p>
                      {searchResults.products.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            setEditingProduct(p);
                            setSearchOpen(false);
                          }}
                          className="press flex justify-between py-2 px-2 hover:bg-muted/20 cursor-pointer"
                        >
                          <span className="font-serif font-bold uppercase">{p.name}</span>
                          <span className="tabular-nums font-semibold">{formatZAR(p.price)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.customers.length > 0 && (
                    <div className="py-3">
                      <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">Customers</p>
                      {searchResults.customers.map((c) => (
                        <div
                          key={c.id}
                          onClick={() => {
                            setActiveSection("customers");
                            setSearchOpen(false);
                          }}
                          className="press flex justify-between py-2 px-2 hover:bg-muted/20 cursor-pointer"
                        >
                          <span>{c.name} ({c.email})</span>
                          <span className="tabular-nums">{c.ordersCount} orders</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ORDER FULFILLMENT DRAWER */}
      {selectedOrder && (
        <AdminDrawer
          title={`Order ${selectedOrder.orderNumber}`}
          subtitle={`Placed on ${selectedOrder.date}`}
          onClose={() => setSelectedOrder(null)}
          footer={
            <div className="flex w-full justify-between items-center">
              <a
                href={`https://wa.me/${selectedOrder.phone.replace(/[^0-9]/g, "")}?text=Hi%20${encodeURIComponent(selectedOrder.customerName)},%20regarding%20your%20Black%20Monarchy%20order%20${selectedOrder.orderNumber}...`}
                target="_blank"
                rel="noreferrer"
                className="press flex items-center gap-1.5 border border-border px-3 py-2 text-[10px] uppercase tracking-wider hover:border-foreground"
              >
                <Send className="size-3" />
                WhatsApp Customer
              </a>
              <PrimaryButton
                onClick={() => {
                  setOrders((prev) =>
                    prev.map((o) => (o.id === selectedOrder.id ? selectedOrder : o))
                  );
                  logActivity("Updated order status", `${selectedOrder.orderNumber} (${selectedOrder.shippingStatus})`);
                  setSelectedOrder(null);
                }}
              >
                Save Changes
              </PrimaryButton>
            </div>
          }
        >
          <DrawerSection title="Customer Details">
            <div className="border border-border p-4 space-y-1.5 text-xs">
              <p className="font-semibold text-sm">{selectedOrder.customerName}</p>
              <p className="text-muted-foreground">{selectedOrder.email}</p>
              <p className="font-mono text-muted-foreground">{selectedOrder.phone}</p>
              <p className="text-muted-foreground pt-2 border-t border-border mt-2">
                {selectedOrder.address}, {selectedOrder.city} ({selectedOrder.postalCode})
              </p>
            </div>
          </DrawerSection>

          <DrawerSection title="Purchased Items">
            <div className="border border-border divide-y divide-border text-xs">
              {selectedOrder.items.map((it, idx) => (
                <div key={idx} className="p-3 flex justify-between items-center">
                  <div>
                    <p className="font-serif font-bold uppercase">{it.name}</p>
                    <p className="text-[11px] text-muted-foreground">Size: {it.size} · Qty: {it.qty}</p>
                  </div>
                  <span className="font-mono font-semibold">{formatZAR(it.price * it.qty)}</span>
                </div>
              ))}
              <div className="p-3 flex justify-between font-bold text-sm bg-muted/20">
                <span>Total</span>
                <span>{formatZAR(selectedOrder.total)}</span>
              </div>
            </div>
          </DrawerSection>

          <DrawerSection title="Fulfillment Status">
            <div className="space-y-3">
              <label className="block text-xs">
                <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">Shipping State</span>
                <select
                  value={selectedOrder.shippingStatus}
                  onChange={(e) =>
                    setSelectedOrder({
                      ...selectedOrder,
                      shippingStatus: e.target.value as Order["shippingStatus"],
                    })
                  }
                  className="w-full border border-border bg-background p-2.5 text-xs uppercase tracking-wider outline-none focus:border-foreground"
                >
                  <option value="unfulfilled">Unfulfilled (Processing)</option>
                  <option value="dispatched">Dispatched (With Courier)</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>

              <Field
                label="Assigned Courier"
                placeholder="e.g. The Courier Guy / RAM"
                value={selectedOrder.courier ?? ""}
                onChange={(v) => setSelectedOrder({ ...selectedOrder, courier: v })}
              />

              <Field
                label="Tracking Number / Waybill"
                placeholder="e.g. TCG-ZA-849102"
                value={selectedOrder.trackingNumber ?? ""}
                onChange={(v) => setSelectedOrder({ ...selectedOrder, trackingNumber: v })}
              />
            </div>
          </DrawerSection>
        </AdminDrawer>
      )}

      {/* EDIT PRODUCT DRAWER */}
      {editingProduct && (
        <AdminDrawer
          title={`Edit ${editingProduct.name}`}
          subtitle={editingProduct.slug}
          onClose={() => setEditingProduct(null)}
          footer={
            <div className="flex w-full justify-between">
              <GhostButton
                danger
                onClick={() => {
                  if (confirm("Are you sure you want to delete this product?")) {
                    setProducts((prev) => prev.filter((p) => p.id !== editingProduct.id));
                    logActivity("Deleted product", editingProduct.name);
                    setEditingProduct(null);
                  }
                }}
              >
                Delete
              </GhostButton>
              <PrimaryButton
                onClick={() => {
                  setProducts((prev) =>
                    prev.map((p) => (p.id === editingProduct.id ? editingProduct : p))
                  );
                  logActivity("Saved product edits", editingProduct.name);
                  setEditingProduct(null);
                }}
              >
                Save Product
              </PrimaryButton>
            </div>
          }
        >
          <div className="space-y-4">
            <Field
              label="Product Title"
              value={editingProduct.name}
              onChange={(v) => setEditingProduct({ ...editingProduct, name: v })}
            />

            <Field
              label="Price (ZAR)"
              type="number"
              value={editingProduct.price}
              onChange={(v) => setEditingProduct({ ...editingProduct, price: parseFloat(v) || 0 })}
            />

            <label className="block text-xs">
              <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">Category</span>
              <select
                value={editingProduct.category_id}
                onChange={(e) => setEditingProduct({ ...editingProduct, category_id: e.target.value as CategorySlug })}
                className="w-full border border-border bg-background p-2.5 text-xs outline-none focus:border-foreground"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </label>

            <DrawerSection title="Stock Quantity Per Size">
              <div className="grid grid-cols-4 gap-2">
                {(["S", "M", "L", "XL"] as const).map((sz) => (
                  <div key={sz}>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">{sz}</span>
                    <input
                      type="number"
                      min={0}
                      value={editingProduct.stock[sz] ?? 0}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stock: {
                            ...editingProduct.stock,
                            [sz]: parseInt(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-full border border-border bg-background p-2 text-center text-xs font-mono outline-none focus:border-foreground"
                    />
                  </div>
                ))}
              </div>
            </DrawerSection>

            <DrawerToggle
              label="Product Active"
              description="Visible to customers in the catalog"
              checked={editingProduct.status === "active"}
              onChange={(chk) =>
                setEditingProduct({
                  ...editingProduct,
                  status: chk ? "active" : "archived",
                })
              }
            />
          </div>
        </AdminDrawer>
      )}

      {/* CREATE NEW PRODUCT DRAWER */}
      {isNewProductOpen && (
        <AdminDrawer
          title="Add New Product"
          subtitle="EXODUS Collection Piece"
          onClose={() => setIsNewProductOpen(false)}
          footer={
            <div className="flex w-full justify-end gap-2">
              <GhostButton onClick={() => setIsNewProductOpen(false)}>Cancel</GhostButton>
              <PrimaryButton
                onClick={() => {
                  const newP: ExtendedProduct = {
                    id: `prod-${Date.now()}`,
                    slug: `exodus-piece-${Date.now()}`,
                    name: "New Editorial Piece",
                    category_id: "mens",
                    collection_id: "exodus-24-25",
                    price: 850,
                    image: PRODUCTS[0].image,
                    sizes: ["S", "M", "L", "XL"],
                    stock: { S: 5, M: 10, L: 8, XL: 4 },
                    status: "active",
                    description: "Brand new Black Monarchy garment cut from premium heavyweight cotton.",
                  };
                  setProducts((prev) => [newP, ...prev]);
                  logActivity("Created new product", newP.name);
                  setIsNewProductOpen(false);
                }}
              >
                Create Product
              </PrimaryButton>
            </div>
          }
        >
          <p className="text-xs text-muted-foreground leading-relaxed">
            Clicking create will generate a new product slot with starter inventory (S: 5, M: 10, L: 8, XL: 4). You can immediately customize the name, photos, and pricing.
          </p>
        </AdminDrawer>
      )}

      {/* CREATE DISCOUNT CODE DRAWER */}
      {isNewDiscountOpen && (
        <AdminDrawer
          title="New Discount Code"
          subtitle="Promotional campaign code"
          onClose={() => setIsNewDiscountOpen(false)}
          footer={
            <div className="flex w-full justify-end gap-2">
              <GhostButton onClick={() => setIsNewDiscountOpen(false)}>Cancel</GhostButton>
              <PrimaryButton
                onClick={() => {
                  const newDisc: DiscountCode = {
                    id: `disc-${Date.now()}`,
                    code: "BM15",
                    type: "percent",
                    value: 15,
                    minSpend: 500,
                    usageCount: 0,
                    maxUsage: 100,
                    status: "active",
                  };
                  setDiscounts((prev) => [newDisc, ...prev]);
                  logActivity("Created discount code", newDisc.code);
                  setIsNewDiscountOpen(false);
                }}
              >
                Create Code
              </PrimaryButton>
            </div>
          }
        >
          <p className="text-xs text-muted-foreground leading-relaxed">
            Generate promotional code <span className="font-mono font-bold text-foreground">BM15</span> (15% off cart on orders over R 500.00).
          </p>
        </AdminDrawer>
      )}
    </div>
  );
}



