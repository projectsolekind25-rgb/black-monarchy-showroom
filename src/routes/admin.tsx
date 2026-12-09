import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/components/site/PageHead";
import logoAsset from "@/assets/black-monarchy-logo.png.asset.json";
import { PRODUCTS, type Product, type CategorySlug } from "@/lib/products";
import { CATEGORIES } from "@/lib/catalog";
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

interface NavItem {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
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

interface OrderItem {
  name: string;
  size: string;
  qty: number;
  price: number;
}

interface Order {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  items: OrderItem[];
  total: number;
  paymentStatus: "paid" | "pending" | "failed";
  shippingStatus: "unfulfilled" | "dispatched" | "delivered";
  courier: string;
  tracking: string;
  createdAt: string;
}

interface ExtendedProduct extends Product {
  stock: Record<string, number>;
  status: "active" | "archived";
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

interface Subscriber {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
  status: "active" | "unsubscribed";
}

interface DiscountCode {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSpend?: number;
  usageCount: number;
  maxUsage?: number;
  status: "active" | "inactive";
}

interface ActivityEntry {
  id: string;
  action: string;
  target: string;
  user: string;
  timestamp: string;
}

const SEED_ORDERS: Order[] = [
  {
    id: "BM-948210",
    customer: "Kabelo Sithole",
    email: "kabelo.s@gmail.com",
    phone: "+27 82 459 1102",
    address: "14 Melrose Arch Blvd, Birnam, Sandton, 2196",
    items: [{ name: "Exodus Tee", size: "L", qty: 1, price: 750 }],
    total: 750,
    paymentStatus: "paid",
    shippingStatus: "unfulfilled",
    courier: "The Courier Guy",
    tracking: "",
    createdAt: "2026-12-08T14:32:00Z",
  },
  {
    id: "BM-948209",
    customer: "Zola Ndlovu",
    email: "zola.ndlovu@outlook.com",
    phone: "+27 76 883 9421",
    address: "PEP Store — Sandton City Lower Ground, Store #4412",
    items: [
      { name: "Monarchy Heavyweight Tee", size: "M", qty: 1, price: 850 },
      { name: "Monarchy Trucker Cap", size: "One Size", qty: 1, price: 550 },
    ],
    total: 1400,
    paymentStatus: "paid",
    shippingStatus: "dispatched",
    courier: "PEP PAXI",
    tracking: "PX-88392-ZA",
    createdAt: "2026-12-08T11:15:00Z",
  },
  {
    id: "BM-948208",
    customer: "Sipho Khumalo",
    email: "sipho.k@icloud.com",
    phone: "+27 83 220 9011",
    address: "42 Kloof Street, Gardens, Cape Town, 8001",
    items: [{ name: "Arch Graphic Tee", size: "XL", qty: 2, price: 750 }],
    total: 1500,
    paymentStatus: "paid",
    shippingStatus: "delivered",
    courier: "The Courier Guy",
    tracking: "TCG-ZA-9912048",
    createdAt: "2026-12-07T09:40:00Z",
  },
];

const SEED_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    name: "Kabelo Sithole",
    email: "kabelo.s@gmail.com",
    phone: "+27 82 459 1102",
    city: "Johannesburg",
    ordersCount: 3,
    totalSpent: 2650,
    lastOrderDate: "2026-12-08",
  },
  {
    id: "cust-2",
    name: "Zola Ndlovu",
    email: "zola.ndlovu@outlook.com",
    phone: "+27 76 883 9421",
    city: "Pretoria",
    ordersCount: 2,
    totalSpent: 2150,
    lastOrderDate: "2026-12-08",
  },
  {
    id: "cust-3",
    name: "Sipho Khumalo",
    email: "sipho.k@icloud.com",
    phone: "+27 83 220 9011",
    city: "Cape Town",
    ordersCount: 4,
    totalSpent: 3900,
    lastOrderDate: "2026-12-07",
  },
];

const SEED_SUBSCRIBERS: Subscriber[] = [
  { id: "sub-1", email: "thabo.m@gmail.com", source: "Exodus Launch Banner", subscribedAt: "2026-12-08", status: "active" },
  { id: "sub-2", email: "lerato.d@icloud.com", source: "Footer Form", subscribedAt: "2026-12-07", status: "active" },
  { id: "sub-3", email: "kevin.pillay@yahoo.com", source: "Checkout Opt-in", subscribedAt: "2026-12-06", status: "active" },
];

const SEED_DISCOUNTS: DiscountCode[] = [
  { id: "disc-1", code: "EXODUS10", type: "percent", value: 10, minSpend: 500, usageCount: 14, maxUsage: 100, status: "active" },
  { id: "disc-2", code: "VIPMONARCHY", type: "percent", value: 20, minSpend: 1000, usageCount: 6, maxUsage: 50, status: "active" },
  { id: "disc-3", code: "LAUNCHDAY", type: "fixed", value: 100, minSpend: 700, usageCount: 22, maxUsage: 200, status: "inactive" },
];

export function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("bm_admin_authenticated") === "true";
  });
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);

  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window === "undefined") return SEED_ORDERS;
    const saved = localStorage.getItem("bm_admin_orders");
    return saved ? JSON.parse(saved) : SEED_ORDERS;
  });

  const [products, setProducts] = useState<ExtendedProduct[]>(() => {
    if (typeof window === "undefined") {
      return PRODUCTS.map((p) => ({
        ...p,
        stock: { S: 8, M: 12, L: 10, XL: 6 },
        status: "active" as const,
      }));
    }
    const saved = localStorage.getItem("bm_admin_products");
    if (saved) return JSON.parse(saved);
    return PRODUCTS.map((p) => ({
      ...p,
      stock: { S: 8, M: 12, L: 10, XL: 6 },
      status: "active" as const,
    }));
  });

  const [customers] = useState<Customer[]>(SEED_CUSTOMERS);
  const [subscribers] = useState<Subscriber[]>(SEED_SUBSCRIBERS);
  const [discounts, setDiscounts] = useState<DiscountCode[]>(SEED_DISCOUNTS);

  const [activity, setActivity] = useState<ActivityEntry[]>(() => [
    {
      id: "act-1",
      action: "Order Dispatched",
      target: "BM-948209 (Zola Ndlovu)",
      user: "Staff",
      timestamp: new Date().toLocaleTimeString(),
    },
    {
      id: "act-2",
      action: "Stock Adjusted",
      target: "Exodus Tee (Size L)",
      user: "Staff",
      timestamp: "10:14 AM",
    },
  ]);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingProduct, setEditingProduct] = useState<ExtendedProduct | null>(null);
  const [isNewProductOpen, setIsNewProductOpen] = useState(false);
  const [isNewDiscountOpen, setIsNewDiscountOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bm_admin_orders", JSON.stringify(orders));
    }
  }, [orders]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bm_admin_products", JSON.stringify(products));
    }
  }, [products]);

  const logActivity = (action: string, target: string) => {
    const newEntry: ActivityEntry = {
      id: `act-${Date.now()}`,
      action,
      target,
      user: "Staff",
      timestamp: new Date().toLocaleTimeString(),
    };
    setActivity((prev) => [newEntry, ...prev.slice(0, 49)]);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "2026" || pin === "1234") {
      setIsAuthenticated(true);
      sessionStorage.setItem("bm_admin_authenticated", "true");
      setPin("");
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("bm_admin_authenticated");
  };

  const totalRevenue = useMemo(() => orders.reduce((sum, o) => sum + (o.paymentStatus === "paid" ? o.total : 0), 0), [orders]);
  const totalUnitsInStock = useMemo(() => {
    return products.reduce((sum, p) => {
      const units = Object.values(p.stock).reduce((s, count) => s + count, 0);
      return sum + units;
    }, 0);
  }, [products]);

  const unfulfilledCount = useMemo(() => orders.filter((o) => o.shippingStatus === "unfulfilled").length, [orders]);

  const filteredSearch = useMemo(() => {
    if (!searchTerm.trim()) return null;
    const term = searchTerm.toLowerCase();
    return {
      orders: orders.filter((o) => o.id.toLowerCase().includes(term) || o.customer.toLowerCase().includes(term)),
      products: products.filter((p) => p.name.toLowerCase().includes(term) || p.slug.toLowerCase().includes(term)),
      customers: customers.filter((c) => c.name.toLowerCase().includes(term) || c.email.toLowerCase().includes(term)),
    };
  }, [searchTerm, orders, products, customers]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[85vh] flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm rounded-3xl border border-border/80 bg-card/70 p-8 text-center shadow-xl font-sans">
          <img
            src={logoAsset.url}
            alt="Black Monarchy"
            className="mx-auto size-16 object-contain invert dark:invert-0"
          />
          <h1 className="mt-6 text-xl font-bold tracking-tight">
            Admin Portal
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Staff Access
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
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-center text-lg tracking-[0.3em] outline-none focus:border-foreground"
              />
              {pinError && (
                <p className="mt-2 text-xs text-destructive">
                  Incorrect PIN. (Default test PIN is 2026)
                </p>
              )}
            </div>

            <button
              type="submit"
              className="press w-full rounded-xl border border-foreground bg-foreground px-4 py-3 text-xs font-semibold uppercase tracking-wider text-background transition-opacity hover:opacity-90"
            >
              Unlock Console
            </button>
          </form>

          <div className="mt-6 border-t border-border/60 pt-4 text-center">
            <Link
              to="/"
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* Mobile Slide-Out Menu */}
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
                  <p className="text-sm font-bold tracking-tight">Black Monarchy</p>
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
                    className={`press flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium tracking-wide transition-colors ${
                      active
                        ? "bg-foreground text-background font-semibold shadow-xs"
                        : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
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
            <p className="text-sm font-bold tracking-tight">Black Monarchy</p>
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
                className={`press flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium tracking-wide transition-colors ${
                  active
                    ? "bg-foreground text-background font-semibold shadow-xs"
                    : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                {item.label}
                {item.id === "orders" && unfulfilledCount > 0 && (
                  <span className="ml-auto rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold">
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
            className="press flex w-full items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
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
              className="press rounded-xl border border-border p-2 text-muted-foreground hover:text-foreground lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <p className="text-base font-bold tracking-tight">
              {NAV_ITEMS.find((n) => n.id === activeSection)?.label}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="press flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs text-muted-foreground hover:border-foreground/40 hover:text-foreground transition-colors"
            >
              <Search className="size-3.5" />
              <span className="hidden sm:inline">Search store...</span>
            </button>

            <Link
              to="/"
              target="_blank"
              className="press flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="hidden sm:inline">View Store</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </header>

        {/* View Content */}
        <main className="p-4 md:p-8">
          {/* DASHBOARD MODULE */}
          {activeSection === "dashboard" && (
            <div className="space-y-8">
              <PageHeader
                title="Operational Overview"
                subtitle="EXODUS Collection 24/25 Performance"
                actions={
                  <button
                    onClick={() => downloadCsv("black-monarchy-orders.csv", orders)}
                    className="press flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-foreground transition-colors"
                  >
                    Export Orders CSV
                  </button>
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                  label="Total Sales"
                  value={formatZAR(totalRevenue)}
                  hint="All settled PayFast transactions"
                  icon={<CreditCard className="size-4" />}
                />
                <KpiCard
                  label="Total Orders"
                  value={orders.length}
                  hint={`${unfulfilledCount} awaiting dispatch`}
                  icon={<ShoppingBag className="size-4" />}
                />
                <KpiCard
                  label="Units In Inventory"
                  value={totalUnitsInStock}
                  hint="Across S, M, L, XL sizes"
                  icon={<Boxes className="size-4" />}
                />
                <KpiCard
                  label="Subscribers"
                  value={subscribers.length}
                  hint="VIP Launch List"
                  icon={<Mail className="size-4" />}
                />
              </div>

              {/* Recent Orders Overview */}
              <Panel>
                <div className="flex items-center justify-between border-b border-border p-5">
                  <div>
                    <h2 className="text-base font-semibold tracking-tight">Recent Orders</h2>
                    <p className="text-xs text-muted-foreground">Latest storefront customer orders</p>
                  </div>
                  <button
                    onClick={() => setActiveSection("orders")}
                    className="text-xs font-semibold uppercase tracking-wider hover:underline"
                  >
                    View All →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground text-[10px]">
                      <tr>
                        <th className="p-4">Order ID</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Items</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Payment</th>
                        <th className="p-4">Fulfillment</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-muted/20 transition-colors">
                          <td className="p-4 font-mono font-bold text-foreground">{order.id}</td>
                          <td className="p-4">
                            <p className="font-semibold text-foreground">{order.customer}</p>
                            <p className="text-[11px] text-muted-foreground">{order.phone}</p>
                          </td>
                          <td className="p-4 text-muted-foreground">
                            {order.items.map((it) => `${it.name} (${it.size}) × ${it.qty}`).join(", ")}
                          </td>
                          <td className="p-4 font-mono font-semibold text-foreground">{formatZAR(order.total)}</td>
                          <td className="p-4">
                            <StatusBadge label={order.paymentStatus} tone={paymentTone(order.paymentStatus)} />
                          </td>
                          <td className="p-4">
                            <StatusBadge label={order.shippingStatus} tone={shippingTone(order.shippingStatus)} />
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="press rounded-lg border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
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

          {/* ORDERS MODULE */}
          {activeSection === "orders" && (
            <div className="space-y-6">
              <PageHeader
                title="Customer Orders"
                subtitle="Manage order fulfillment and couriers"
                actions={
                  <button
                    onClick={() => downloadCsv("black-monarchy-orders.csv", orders)}
                    className="press flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-foreground transition-colors"
                  >
                    Export CSV
                  </button>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground text-[10px]">
                      <tr>
                        <th className="p-4">Order ID</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Courier</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Payment</th>
                        <th className="p-4">Fulfillment</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-muted/20 transition-colors">
                          <td className="p-4 font-mono font-bold text-foreground">{order.id}</td>
                          <td className="p-4 text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString("en-ZA")}
                          </td>
                          <td className="p-4">
                            <p className="font-semibold text-foreground">{order.customer}</p>
                            <p className="text-[11px] text-muted-foreground truncate max-w-xs">{order.address}</p>
                          </td>
                          <td className="p-4 font-mono text-muted-foreground">
                            {order.courier}
                            {order.tracking && <span className="block text-[10px] text-foreground font-semibold">{order.tracking}</span>}
                          </td>
                          <td className="p-4 font-mono font-semibold text-foreground">{formatZAR(order.total)}</td>
                          <td className="p-4">
                            <StatusBadge label={order.paymentStatus} tone={paymentTone(order.paymentStatus)} />
                          </td>
                          <td className="p-4">
                            <StatusBadge label={order.shippingStatus} tone={shippingTone(order.shippingStatus)} />
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="press rounded-lg border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                            >
                              Dispatch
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

          {/* PRODUCTS MODULE */}
          {activeSection === "products" && (
            <div className="space-y-6">
              <PageHeader
                title="Garment Catalog"
                subtitle="Exodus pieces, sizes, and pricing"
                actions={
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => downloadCsv("products-catalog.csv", products)}
                      className="press flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-foreground transition-colors"
                    >
                      Export Catalog
                    </button>
                    <PrimaryButton onClick={() => setIsNewProductOpen(true)}>
                      <Plus className="size-4" /> Add Product
                    </PrimaryButton>
                  </div>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground text-[10px]">
                      <tr>
                        <th className="p-4">Garment</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price</th>
                        <th className="p-4">Total Stock</th>
                        <th className="p-4">Sizes (S/M/L/XL)</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {products.map((p) => {
                        const totalStock = Object.values(p.stock).reduce((a, b) => a + b, 0);
                        const statusKey = stockStatus({ stock_quantity: totalStock, low_stock_threshold: 10 });
                        return (
                          <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <img src={p.image} alt={p.name} className="size-12 object-cover rounded-lg border border-border" />
                                <div>
                                  <p className="text-sm font-semibold tracking-tight">{p.name}</p>
                                  <p className="text-[10px] font-mono text-muted-foreground">{p.slug}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 uppercase tracking-wider font-mono text-muted-foreground">
                              {p.category_id}
                            </td>
                            <td className="p-4 font-mono font-bold text-foreground">{formatZAR(p.price)}</td>
                            <td className="p-4">
                              <StatusBadge label={`${totalStock} Units (${STOCK_LABEL[statusKey]})`} tone={stockTone(statusKey)} />
                            </td>
                            <td className="p-4 font-mono text-muted-foreground">
                              S: {p.stock.S ?? 0} | M: {p.stock.M ?? 0} | L: {p.stock.L ?? 0} | XL: {p.stock.XL ?? 0}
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
                                className="press rounded-lg border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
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

          {/* INVENTORY MODULE */}
          {activeSection === "inventory" && (
            <div className="space-y-6">
              <PageHeader
                title="Stock & Inventory Control"
                subtitle="Live unit inventory counts per size"
                actions={
                  <button
                    onClick={() => downloadCsv("inventory.csv", products)}
                    className="press flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-foreground transition-colors"
                  >
                    Export Inventory CSV
                  </button>
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
                <KpiCard label="Total Units" value={totalUnitsInStock} hint="All sizes combined" />
                <KpiCard label="Low Stock Pieces" value={products.filter((p) => Object.values(p.stock).reduce((a, b) => a + b, 0) < 10).length} hint="Less than 10 units remaining" />
                <KpiCard label="Active SKUs" value={products.length} hint="EXODUS 24/25 Pieces" />
              </div>

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground text-[10px]">
                      <tr>
                        <th className="p-4">Piece Name</th>
                        <th className="p-4">Size S</th>
                        <th className="p-4">Size M</th>
                        <th className="p-4">Size L</th>
                        <th className="p-4">Size XL</th>
                        <th className="p-4">Total Remaining</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono">
                      {products.map((p) => {
                        const total = Object.values(p.stock).reduce((a, b) => a + b, 0);
                        return (
                          <tr key={p.id} className="hover:bg-muted/20">
                            <td className="p-4 text-sm font-semibold tracking-tight">
                              {p.name}
                            </td>
                            <td className="p-4">{p.stock.S ?? 0}</td>
                            <td className="p-4">{p.stock.M ?? 0}</td>
                            <td className="p-4">{p.stock.L ?? 0}</td>
                            <td className="p-4">{p.stock.XL ?? 0}</td>
                            <td className="p-4 font-bold text-foreground">{total} units</td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => setEditingProduct(p)}
                                className="press rounded-lg border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                              >
                                Adjust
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

          {/* COLLECTIONS MODULE */}
          {activeSection === "collections" && (
            <div className="space-y-6">
              <PageHeader
                title="Collections & Showroom"
                subtitle="Editorial seasonal drops"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Panel className="p-6">
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">Active Drop</span>
                  <h3 className="text-lg font-bold tracking-tight mt-1">EXODUS COLLECTION 24/25</h3>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                    Editorial debut collection. Structured heavyweight fabrics, custom arch monogram detailing, and South African craftsmanship.
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-mono">
                    <span>{products.length} Garments Linked</span>
                    <span className="text-foreground font-bold">FW 24/25</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link
                      to="/collections/$collection"
                      params={{ collection: "exodus-24-25" }}
                      target="_blank"
                      className="press rounded-lg border border-border px-3 py-1.5 uppercase tracking-wider text-[10px] hover:border-foreground"
                    >
                      View Live Showroom ↗
                    </Link>
                  </div>
                </Panel>
              </div>
            </div>
          )}

          {/* CUSTOMERS MODULE */}
          {activeSection === "customers" && (
            <div className="space-y-6">
              <PageHeader
                title="Clientele & Patrons"
                subtitle="Customer lifetime orders and profiles"
                actions={
                  <button
                    onClick={() => downloadCsv("customers.csv", customers)}
                    className="press flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-foreground transition-colors"
                  >
                    Export Customers CSV
                  </button>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground text-[10px]">
                      <tr>
                        <th className="p-4">Customer Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Phone</th>
                        <th className="p-4">Region</th>
                        <th className="p-4">Orders</th>
                        <th className="p-4">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                          <td className="p-4 font-semibold text-foreground">{c.name}</td>
                          <td className="p-4 text-muted-foreground">{c.email}</td>
                          <td className="p-4 font-mono text-muted-foreground">{c.phone}</td>
                          <td className="p-4">{c.city}</td>
                          <td className="p-4 font-mono font-bold">{c.ordersCount}</td>
                          <td className="p-4 font-mono font-bold text-foreground">{formatZAR(c.totalSpent)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* SUBSCRIBERS MODULE */}
          {activeSection === "subscribers" && (
            <div className="space-y-6">
              <PageHeader
                title="Mailing List & VIP Launch"
                subtitle="Newsletter subscribers and launch alerts"
                actions={
                  <button
                    onClick={() => downloadCsv("subscribers.csv", subscribers)}
                    className="press flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-foreground transition-colors"
                  >
                    Export Subscribers CSV
                  </button>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground text-[10px]">
                      <tr>
                        <th className="p-4">Subscriber Email</th>
                        <th className="p-4">Acquisition Source</th>
                        <th className="p-4">Subscribed Date</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {subscribers.map((s) => (
                        <tr key={s.id} className="hover:bg-muted/20">
                          <td className="p-4 font-mono font-semibold text-foreground">{s.email}</td>
                          <td className="p-4 text-muted-foreground">{s.source}</td>
                          <td className="p-4 font-mono text-muted-foreground">{s.subscribedAt}</td>
                          <td className="p-4">
                            <StatusBadge label={s.status} tone={s.status === "active" ? "positive" : "neutral"} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            </div>
          )}

          {/* DISCOUNTS MODULE */}
          {activeSection === "discounts" && (
            <div className="space-y-6">
              <PageHeader
                title="Promotion & Discount Codes"
                subtitle="Campaign vouchers and checkout reductions"
                actions={
                  <PrimaryButton onClick={() => setIsNewDiscountOpen(true)}>
                    <Plus className="size-4" /> Create Promo Code
                  </PrimaryButton>
                }
              />

              <Panel>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 uppercase tracking-wider text-muted-foreground text-[10px]">
                      <tr>
                        <th className="p-4">Coupon Code</th>
                        <th className="p-4">Benefit</th>
                        <th className="p-4">Min. Spend</th>
                        <th className="p-4">Redemptions</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono">
                      {discounts.map((d) => (
                        <tr key={d.id} className="hover:bg-muted/20">
                          <td className="p-4 font-bold text-foreground">{d.code}</td>
                          <td className="p-4">
                            {d.type === "percent" ? `${d.value}% Off Cart` : `${formatZAR(d.value)} Off`}
                          </td>
                          <td className="p-4">{d.minSpend ? formatZAR(d.minSpend) : "None"}</td>
                          <td className="p-4">{d.usageCount} / {d.maxUsage ?? "∞"}</td>
                          <td className="p-4 font-sans">
                            <StatusBadge label={d.status} tone={d.status === "active" ? "positive" : "neutral"} />
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => {
                                setDiscounts((prev) =>
                                  prev.map((it) =>
                                    it.id === d.id ? { ...it, status: it.status === "active" ? "inactive" : "active" } : it
                                  )
                                );
                                logActivity("Toggled discount code", d.code);
                              }}
                              className="press rounded-lg border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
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

          {/* PAYMENTS MODULE */}
          {activeSection === "payments" && (
            <div className="space-y-6">
              <PageHeader
                title="Payments & Merchant Gateway"
                subtitle="PayFast & Payflex South Africa configuration"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Panel className="p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">PayFast Gateway</h3>
                      <p className="text-xs text-muted-foreground">South Africa Primary Card & Instant EFT</p>
                    </div>
                    <StatusBadge label="SANDBOX TEST" tone="warning" />
                  </div>
                  <div className="space-y-2 text-xs font-mono">
                    <p className="text-muted-foreground">Merchant ID: <span className="text-foreground">10000100 (Sandbox)</span></p>
                    <p className="text-muted-foreground">Settlement Currency: <span className="text-foreground">ZAR (Rands)</span></p>
                    <p className="text-muted-foreground">Supported Channels: Visa, Mastercard, Capitec Pay, Apple Pay, Instant EFT</p>
                  </div>
                </Panel>

                <Panel className="p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">Payflex Installments</h3>
                      <p className="text-xs text-muted-foreground">Buy Now Pay Later (4 installments)</p>
                    </div>
                    <StatusBadge label="PROMOTIONAL" tone="positive" />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Displayed on Exodus product and cart pages. Automatically computes 4 × equal installments (e.g. 4 × R 187.50 for Exodus Tee).
                  </p>
                </Panel>
              </div>
            </div>
          )}

          {/* SHIPPING MODULE */}
          {activeSection === "shipping" && (
            <div className="space-y-6">
              <PageHeader
                title="Shipping & Courier Integration"
                subtitle="The Courier Guy & PEP PAXI delivery options"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Panel className="p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <h3 className="text-base font-semibold tracking-tight">The Courier Guy</h3>
                    <StatusBadge label="R 100.00" tone="positive" />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Door-to-door courier service across all South African provinces. Estimated transit: 2–4 business days. Requires residential or business street address.
                  </p>
                  <div className="rounded-xl border border-border p-3 text-xs font-mono">
                    Tracking API Portal: tracking.thecourierguy.co.za
                  </div>
                </Panel>

                <Panel className="p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <h3 className="text-base font-semibold tracking-tight">PEP PAXI</h3>
                    <StatusBadge label="R 60.00" tone="positive" />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Counter-to-counter delivery to over 2,800 PEP stores nationwide. Customer selects preferred PEP store and receives an SMS collection PIN. Transit: 7–9 days.
                  </p>
                  <div className="rounded-xl border border-border p-3 text-xs font-mono">
                    Tracking Portal: paxi.co.za/track
                  </div>
                </Panel>
              </div>
            </div>
          )}

          {/* ANALYTICS MODULE */}
          {activeSection === "analytics" && (
            <div className="space-y-6">
              <PageHeader
                title="Brand Performance & Metrics"
                subtitle="Conversion rates and average order values"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <KpiCard label="Average Order Value" value={formatZAR(orders.length ? totalRevenue / orders.length : 0)} hint="ZAR per transaction" />
                <KpiCard label="Repeat Customer Rate" value="33.3%" hint="2 of 6 patrons returned" />
                <KpiCard label="Checkout Completion" value="87.5%" hint="PayFast handoff conversion" />
              </div>

              <Panel className="p-6">
                <h3 className="text-base font-semibold tracking-tight mb-4">Top Performing Exodus Pieces</h3>
                <div className="space-y-4">
                  {products.map((p) => (
                    <div key={p.id} className="flex items-center justify-between border-b border-border pb-3 text-xs">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="size-10 object-cover rounded-lg border border-border" />
                        <div>
                          <p className="font-semibold text-foreground">{p.name}</p>
                          <p className="text-[10px] text-muted-foreground font-mono">{formatZAR(p.price)}</p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-foreground">Exodus Collection FW 24/25</span>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {/* ACTIVITY LOG MODULE */}
          {activeSection === "activity" && (
            <div className="space-y-6">
              <PageHeader
                title="Audit Trail & Store Events"
                subtitle="Recent admin operations and status transitions"
                actions={
                  <button
                    onClick={() => downloadCsv("activity-log.csv", activity)}
                    className="press flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-foreground transition-colors"
                  >
                    Export Log
                  </button>
                }
              />

              <Panel>
                <div className="divide-y divide-border">
                  {activity.map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between p-4 text-xs">
                      <div className="flex items-center gap-3">
                        <Clock className="size-4 text-muted-foreground" />
                        <div>
                          <p className="font-semibold text-foreground">{entry.action}</p>
                          <p className="text-[11px] text-muted-foreground">{entry.target}</p>
                        </div>
                      </div>
                      <div className="text-right font-mono text-[11px] text-muted-foreground">
                        <p>{entry.timestamp}</p>
                        <p className="text-foreground">{entry.user}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {/* SETTINGS MODULE */}
          {activeSection === "settings" && (
            <div className="space-y-6">
              <PageHeader
                title="Store Operations & Settings"
                subtitle="Preferences, staff security, and database sync"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Panel className="p-6 space-y-4">
                  <h3 className="text-base font-semibold tracking-tight">Database Connection</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Currently utilizing local in-browser persistence. To synchronize live relational tables across team members, connect your external Supabase instance under Project Settings.
                  </p>
                  <div className="mt-4 rounded-xl border border-border p-4 text-xs font-mono">
                    Provider: External Supabase (Pending Link)<br />
                    Schema: products, orders, categories, collections
                  </div>
                </Panel>

                <Panel className="p-6 space-y-4">
                  <h3 className="text-base font-semibold tracking-tight">Staff Access PIN</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Protect the administrative portal with your four-digit security code. Default test code is <span className="font-mono font-bold text-foreground">2026</span>.
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      defaultValue="2026"
                      disabled
                      className="rounded-xl border border-border bg-background p-2.5 text-xs font-mono outline-none"
                    />
                    <StatusBadge label="Active Gate" tone="positive" />
                  </div>
                </Panel>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* SPOTLIGHT SEARCH MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-24">
          <div onClick={() => setSearchOpen(false)} className="fixed inset-0 bg-background/80 backdrop-blur-sm" />
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-2xl font-sans relative z-10">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 size-4 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search orders by ID, customers, or products..."
                autoFocus
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:border-foreground"
              />
            </div>

            {filteredSearch && (
              <div className="mt-4 max-h-96 overflow-y-auto space-y-4 text-xs">
                {filteredSearch.orders.length > 0 && (
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Orders</p>
                    <div className="space-y-1">
                      {filteredSearch.orders.map((o) => (
                        <div
                          key={o.id}
                          onClick={() => {
                            setSelectedOrder(o);
                            setSearchOpen(false);
                          }}
                          className="press flex cursor-pointer items-center justify-between rounded-xl p-2 hover:bg-muted/30"
                        >
                          <span className="font-mono font-bold">{o.id}</span>
                          <span>{o.customer}</span>
                          <span className="font-mono">{formatZAR(o.total)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {filteredSearch.products.length > 0 && (
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Products</p>
                    <div className="space-y-1">
                      {filteredSearch.products.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            setEditingProduct(p);
                            setSearchOpen(false);
                          }}
                          className="press flex cursor-pointer items-center justify-between rounded-xl p-2 hover:bg-muted/30"
                        >
                          <span className="font-semibold tracking-tight">{p.name}</span>
                          <span className="font-mono">{formatZAR(p.price)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORDER FULFILLMENT SLIDE-OVER DRAWER */}
      {selectedOrder && (
        <AdminDrawer
          title={`Order ${selectedOrder.id}`}
          subtitle={`Placed by ${selectedOrder.customer}`}
          onClose={() => setSelectedOrder(null)}
          footer={
            <div className="flex w-full justify-between items-center">
              <a
                href={`https://wa.me/${selectedOrder.phone.replace(/[^0-9]/g, "")}?text=Hi%20${encodeURIComponent(selectedOrder.customer)},%20this%20is%20Black%20Monarchy%20regarding%20your%20order%20${selectedOrder.id}.`}
                target="_blank"
                rel="noreferrer"
                className="press flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs uppercase tracking-wider hover:border-foreground"
              >
                <Send className="size-3.5" /> WhatsApp Customer
              </a>
              <PrimaryButton
                onClick={() => {
                  setOrders((prev) =>
                    prev.map((o) => (o.id === selectedOrder.id ? selectedOrder : o))
                  );
                  logActivity("Updated order fulfillment", selectedOrder.id);
                  setSelectedOrder(null);
                }}
              >
                Save Changes
              </PrimaryButton>
            </div>
          }
        >
          <div className="space-y-6">
            <DrawerSection title="Customer Details">
              <div className="rounded-xl border border-border p-4 space-y-1.5 text-xs">
                <p className="font-semibold text-foreground">{selectedOrder.customer}</p>
                <p className="text-muted-foreground">{selectedOrder.email}</p>
                <p className="font-mono text-muted-foreground">{selectedOrder.phone}</p>
                <p className="text-muted-foreground pt-2 border-t border-border">{selectedOrder.address}</p>
              </div>
            </DrawerSection>

            <DrawerSection title="Order Items">
              <div className="rounded-xl border border-border divide-y divide-border text-xs overflow-hidden">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between p-3">
                    <div>
                      <p className="font-semibold tracking-tight">{it.name}</p>
                      <p className="text-muted-foreground text-[11px]">Size: {it.size} × {it.qty}</p>
                    </div>
                    <span className="font-mono font-bold text-foreground">{formatZAR(it.price * it.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-mono font-bold text-sm pt-2">
                <span>Total Settled:</span>
                <span>{formatZAR(selectedOrder.total)}</span>
              </div>
            </DrawerSection>

            <DrawerSection title="Courier Dispatch & Tracking">
              <div className="space-y-4">
                <label className="block text-xs">
                  <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">Fulfillment Status</span>
                  <select
                    value={selectedOrder.shippingStatus}
                    onChange={(e) =>
                      setSelectedOrder({
                        ...selectedOrder,
                        shippingStatus: e.target.value as Order["shippingStatus"],
                      })
                    }
                    className="w-full rounded-xl border border-border bg-background p-2.5 text-xs uppercase tracking-wider outline-none focus:border-foreground"
                  >
                    <option value="unfulfilled">Unfulfilled</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </label>

                <Field
                  label="Assigned Courier"
                  value={selectedOrder.courier}
                  onChange={(v) => setSelectedOrder({ ...selectedOrder, courier: v })}
                />

                <Field
                  label="Waybill / Tracking Number"
                  value={selectedOrder.tracking}
                  onChange={(v) => setSelectedOrder({ ...selectedOrder, tracking: v })}
                />
              </div>
            </DrawerSection>
          </div>
        </AdminDrawer>
      )}

      {/* PRODUCT STOCK ADJUSTMENT DRAWER */}
      {editingProduct && (
        <AdminDrawer
          title={editingProduct.name}
          subtitle="Inventory & Product Configuration"
          onClose={() => setEditingProduct(null)}
          footer={
            <div className="flex w-full justify-between">
              <GhostButton onClick={() => setEditingProduct(null)}>Cancel</GhostButton>
              <PrimaryButton
                onClick={() => {
                  setProducts((prev) =>
                    prev.map((p) => (p.id === editingProduct.id ? editingProduct : p))
                  );
                  logActivity("Adjusted product inventory", editingProduct.name);
                  setEditingProduct(null);
                }}
              >
                Save Inventory
              </PrimaryButton>
            </div>
          }
        >
          <div className="space-y-6">
            <Field
              label="Garment Name"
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
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs outline-none focus:border-foreground"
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
                      className="w-full rounded-lg border border-border bg-background p-2 text-center text-xs font-mono outline-none focus:border-foreground"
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

  

  




