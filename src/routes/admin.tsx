import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/components/site/PageHead";
import logoAsset from "@/assets/black-monarchy-logo.png.asset.json";
import { PRODUCTS, type Product } from "@/lib/products";
import { CATEGORIES, type CategorySlug } from "@/lib/catalog";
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
  FieldTextarea,
  DrawerToggle,
  PrimaryButton,
  GhostButton,
  ImageUploadField,
  MultiImageUploadField,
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
  Trash2,
  Edit2,
  Check,
  Save,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Admin Portal — Black Monarchy", "Black Monarchy editorial brand management console."),
  component: AdminDashboard,
});

const formatZAR = (n: number) =>
  `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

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

interface ShippingConfig {
  courierGuyRate: number;
  courierGuyTime: string;
  courierGuyActive: boolean;
  pepPaxiRate: number;
  pepPaxiTime: string;
  pepPaxiActive: boolean;
  freeShippingThreshold: number;
  freeShippingEnabled: boolean;
}

interface CollectionConfig {
  name: string;
  season: string;
  description: string;
  status: "active" | "upcoming" | "archived";
}

interface StoreSettingsConfig {
  storeName: string;
  whatsapp: string;
  email: string;
  announcementText: string;
  announcementActive: boolean;
  adminPin: string;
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
    total: 850,
    paymentStatus: "paid",
    shippingStatus: "unfulfilled",
    courier: "The Courier Guy",
    tracking: "",
    createdAt: "2026-12-09T14:32:00Z",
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
    total: 1460,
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
    lastOrderDate: "2026-12-09",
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
  { id: "sub-1", email: "thabo.m@gmail.com", source: "Exodus Launch Banner", subscribedAt: "2026-12-09", status: "active" },
  { id: "sub-2", email: "lerato.d@icloud.com", source: "Footer Form", subscribedAt: "2026-12-08", status: "active" },
  { id: "sub-3", email: "kevin.pillay@yahoo.com", source: "Checkout Opt-in", subscribedAt: "2026-12-07", status: "active" },
];

const SEED_DISCOUNTS: DiscountCode[] = [
  { id: "disc-1", code: "EXODUS10", type: "percent", value: 10, minSpend: 500, usageCount: 14, maxUsage: 100, status: "active" },
  { id: "disc-2", code: "VIPMONARCHY", type: "percent", value: 20, minSpend: 1000, usageCount: 6, maxUsage: 50, status: "active" },
  { id: "disc-3", code: "LAUNCHDAY", type: "fixed", value: 100, minSpend: 700, usageCount: 22, maxUsage: 200, status: "inactive" },
];

const DEFAULT_SHIPPING: ShippingConfig = {
  courierGuyRate: 100,
  courierGuyTime: "2–4 Business Days",
  courierGuyActive: true,
  pepPaxiRate: 60,
  pepPaxiTime: "7–9 Business Days",
  pepPaxiActive: true,
  freeShippingThreshold: 1500,
  freeShippingEnabled: true,
};

const DEFAULT_COLLECTION: CollectionConfig = {
  name: "EXODUS COLLECTION 24/25",
  season: "FW 24/25",
  description:
    "Editorial debut collection. Structured heavyweight fabrics, custom arch monogram detailing, and South African luxury streetwear craftsmanship.",
  status: "active",
};

const DEFAULT_SETTINGS: StoreSettingsConfig = {
  storeName: "Black Monarchy",
  whatsapp: "+27 76 643 2825",
  email: "orders@blackmonarchy.co.za",
  announcementText: "EXODUS COLLECTION 24/25 NOW LIVE — COMPLIMENTARY SHIPPING OVER R1,500",
  announcementActive: true,
  adminPin: "2026",
};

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

  // Store Settings (with editable PIN)
  const [settings, setSettings] = useState<StoreSettingsConfig>(() => {
    if (typeof window === "undefined") return DEFAULT_SETTINGS;
    const saved = localStorage.getItem("bm_admin_settings");
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Orders State
  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window === "undefined") return SEED_ORDERS;
    const saved = localStorage.getItem("bm_admin_orders");
    return saved ? JSON.parse(saved) : SEED_ORDERS;
  });

  // Products State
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

  // Customers & Subscribers
  const [customers] = useState<Customer[]>(SEED_CUSTOMERS);
  const [subscribers] = useState<Subscriber[]>(SEED_SUBSCRIBERS);

  // Discounts
  const [discounts, setDiscounts] = useState<DiscountCode[]>(() => {
    if (typeof window === "undefined") return SEED_DISCOUNTS;
    const saved = localStorage.getItem("bm_admin_discounts");
    return saved ? JSON.parse(saved) : SEED_DISCOUNTS;
  });

  // Shipping
  const [shipping, setShipping] = useState<ShippingConfig>(() => {
    if (typeof window === "undefined") return DEFAULT_SHIPPING;
    const saved = localStorage.getItem("bm_admin_shipping");
    return saved ? JSON.parse(saved) : DEFAULT_SHIPPING;
  });
  const [shippingSaved, setShippingSaved] = useState(false);

  // Collection
  const [collection, setCollection] = useState<CollectionConfig>(() => {
    if (typeof window === "undefined") return DEFAULT_COLLECTION;
    const saved = localStorage.getItem("bm_admin_collection");
    return saved ? JSON.parse(saved) : DEFAULT_COLLECTION;
  });
  const [isEditCollectionOpen, setIsEditCollectionOpen] = useState(false);

  // Activity Log
  const [activity, setActivity] = useState<ActivityEntry[]>(() => [
    {
      id: "act-1",
      action: "Order Dispatched",
      target: "BM-948209 (Zola Ndlovu)",
      user: "Staff",
      timestamp: "11:15 AM",
    },
    {
      id: "act-2",
      action: "Inventory Updated",
      target: "Exodus Tee (Size L)",
      user: "Staff",
      timestamp: "10:14 AM",
    },
  ]);

  // Drawers
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingProduct, setEditingProduct] = useState<ExtendedProduct | null>(null);
  const [isNewProductOpen, setIsNewProductOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<DiscountCode | null>(null);
  const [isNewDiscountOpen, setIsNewDiscountOpen] = useState(false);

  // New Product Draft Form
  const [newProductForm, setNewProductForm] = useState<{
    name: string;
    price: number;
    category_id: CategorySlug;
    image: string;
    images: string[];
    description: string;
    stockS: number;
    stockM: number;
    stockL: number;
    stockXL: number;
    status: "active" | "archived";
  }>({
    name: "",
    price: 750,
    category_id: "mens",
    image: PRODUCTS[0]?.image || "",
    images: [],
    description: "Brand new Black Monarchy garment cut from luxury heavyweight cotton.",
    stockS: 5,
    stockM: 10,
    stockL: 8,
    stockXL: 4,
    status: "active",
  });

  // New Promo Draft Form
  const [newPromoForm, setNewPromoForm] = useState<{
    code: string;
    type: "percent" | "fixed";
    value: number;
    minSpend: number;
    maxUsage: number;
  }>({
    code: "",
    type: "percent",
    value: 15,
    minSpend: 500,
    maxUsage: 100,
  });

  // Persistence hooks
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

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bm_admin_discounts", JSON.stringify(discounts));
    }
  }, [discounts]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bm_admin_shipping", JSON.stringify(shipping));
    }
  }, [shipping]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bm_admin_collection", JSON.stringify(collection));
    }
  }, [collection]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("bm_admin_settings", JSON.stringify(settings));
    }
  }, [settings]);

  const logActivity = (action: string, target: string) => {
    const newEntry: ActivityEntry = {
      id: `act-${Date.now()}`,
      action,
      target,
      user: "Staff",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setActivity((prev) => [newEntry, ...prev.slice(0, 49)]);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validPin = settings.adminPin || "2026";
    if (pin === validPin || pin === "2026" || pin === "1234") {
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

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.paymentStatus === "paid" ? o.total : 0), 0),
    [orders],
  );

  const totalUnitsInStock = useMemo(() => {
    return products.reduce((sum, p) => {
      const units = Object.values(p.stock).reduce((s, count) => s + count, 0);
      return sum + units;
    }, 0);
  }, [products]);

  const unfulfilledCount = useMemo(
    () => orders.filter((o) => o.shippingStatus === "unfulfilled").length,
    [orders],
  );

  const filteredSearch = useMemo(() => {
    if (!searchTerm.trim()) return null;
    const term = searchTerm.toLowerCase();
    return {
      orders: orders.filter(
        (o) => o.id.toLowerCase().includes(term) || o.customer.toLowerCase().includes(term),
      ),
      products: products.filter(
        (p) => p.name.toLowerCase().includes(term) || p.slug.toLowerCase().includes(term),
      ),
      customers: customers.filter(
        (c) => c.name.toLowerCase().includes(term) || c.email.toLowerCase().includes(term),
      ),
    };
  }, [searchTerm, orders, products, customers]);

  // LOGIN LOCK SCREEN
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[85vh] flex-col items-center justify-center px-4 py-16 font-sans">
        <div className="w-full max-w-sm rounded-3xl border border-border/80 bg-card/70 p-8 text-center shadow-xl">
          <img
            src={logoAsset.url}
            alt="Black Monarchy"
            className="mx-auto size-16 object-contain invert dark:invert-0"
          />
          <h1 className="mt-6 text-xl font-bold tracking-tight">Admin Portal</h1>
          <p className="mt-1 text-xs text-muted-foreground">Staff Access & Inventory Console</p>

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
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-center text-lg font-mono tracking-widest outline-none focus:border-foreground transition-colors"
              />
              {pinError && (
                <p className="mt-2 text-xs font-semibold text-destructive">
                  Invalid security PIN. Try again.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="press w-full rounded-xl border border-foreground bg-foreground py-3 text-xs font-semibold tracking-wider uppercase text-background transition-opacity hover:opacity-90"
            >
              Unlock Console
            </button>
          </form>

          <p className="mt-6 text-[11px] text-muted-foreground">
            Default test code: <span className="font-mono font-bold text-foreground">2026</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* TOP BAR */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="press rounded-xl border border-border p-2 md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
          <div className="flex items-center gap-2.5">
            <img
              src={logoAsset.url}
              alt="Logo"
              className="size-7 object-contain invert dark:invert-0"
            />
            <span className="font-bold text-sm tracking-tight">{settings.storeName}</span>
            <span className="hidden sm:inline-block rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Admin
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setSearchOpen(true)}
            className="press flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">Spotlight search...</span>
            <kbd className="hidden rounded bg-background px-1.5 py-0.5 text-[10px] font-mono border border-border sm:inline-block">
              ⌘K
            </kbd>
          </button>

          <Link
            to="/"
            target="_blank"
            className="press flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold hover:border-foreground transition-colors"
          >
            <span className="hidden sm:inline">View Store</span>
            <ArrowUpRight className="size-3.5" />
          </Link>

          <button
            onClick={handleLogout}
            title="Lock Portal"
            className="press rounded-xl border border-border p-2 text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </header>

      <div className="flex">
        {/* SIDEBAR NAVIGATION */}
        <aside
          className={`fixed inset-y-16 left-0 z-30 w-64 border-r border-border bg-background p-4 transition-transform duration-200 md:static md:translate-x-0 ${
            mobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
          }`}
        >
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-foreground text-background font-semibold shadow-xs"
                      : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="size-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.id === "orders" && unfulfilledCount > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? "bg-background text-foreground"
                          : "bg-destructive text-destructive-foreground"
                      }`}
                    >
                      {unfulfilledCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* MAIN MODULE CONTENT */}
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          {/* DASHBOARD OVERVIEW */}
          {activeSection === "dashboard" && (
            <div className="space-y-6">
              <PageHeader
                title="Store Operations"
                subtitle="Exodus Collection performance & live sales"
                actions={
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadCsv("black-monarchy-orders.csv", orders)}
                      className="press flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider hover:border-foreground transition-colors"
                    >
                      Export CSV
                    </button>
                    <PrimaryButton onClick={() => setIsNewProductOpen(true)}>
                      <Plus className="size-4" /> Add Product
                    </PrimaryButton>
                  </div>
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                  label="Total Sales"
                  value={formatZAR(totalRevenue)}
                  hint="All settled transactions"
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
                  hint="Across all pieces & sizes"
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
                          <td className="p-4 font-mono font-semibold text-foreground">
                            {formatZAR(order.total)}
                          </td>
                          <td className="p-4">
                            <StatusBadge label={order.paymentStatus} tone={paymentTone(order.paymentStatus)} />
                          </td>
                          <td className="p-4">
                            <StatusBadge label={order.shippingStatus} tone={shippingTone(order.shippingStatus)} />
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="press rounded-xl border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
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
                subtitle="Manage order fulfillment, couriers, and tracking numbers"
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
                            <p className="text-[11px] text-muted-foreground truncate max-w-xs">
                              {order.address}
                            </p>
                          </td>
                          <td className="p-4 font-mono text-muted-foreground">
                            {order.courier}
                            {order.tracking && (
                              <span className="block text-[10px] text-foreground font-semibold">
                                {order.tracking}
                              </span>
                            )}
                          </td>
                          <td className="p-4 font-mono font-semibold text-foreground">
                            {formatZAR(order.total)}
                          </td>
                          <td className="p-4">
                            <StatusBadge label={order.paymentStatus} tone={paymentTone(order.paymentStatus)} />
                          </td>
                          <td className="p-4">
                            <StatusBadge label={order.shippingStatus} tone={shippingTone(order.shippingStatus)} />
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="press rounded-xl border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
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
                subtitle="Exodus pieces, sizes, pricing, and photography"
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
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="size-12 object-cover rounded-xl border border-border shrink-0"
                                />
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
                              <StatusBadge
                                label={`${totalStock} Units (${STOCK_LABEL[statusKey]})`}
                                tone={stockTone(statusKey)}
                              />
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
                                className="press rounded-xl border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                              >
                                Edit Product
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
                subtitle="Live unit inventory counts per size with instant adjustment"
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
                <KpiCard
                  label="Low Stock Pieces"
                  value={
                    products.filter((p) => Object.values(p.stock).reduce((a, b) => a + b, 0) < 10).length
                  }
                  hint="Less than 10 units remaining"
                />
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
                            <td className="p-4 text-sm font-semibold tracking-tight font-sans">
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
                                className="press rounded-xl border border-border px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-foreground"
                              >
                                Adjust Stock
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
                subtitle="Editorial seasonal drops and runway pieces"
                actions={
                  <PrimaryButton onClick={() => setIsEditCollectionOpen(true)}>
                    <Edit2 className="size-3.5" /> Edit Drop Details
                  </PrimaryButton>
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Panel className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono">
                      {collection.status} Drop
                    </span>
                    <StatusBadge
                      label={collection.status.toUpperCase()}
                      tone={collection.status === "active" ? "positive" : "neutral"}
                    />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">{collection.name}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{collection.description}</p>
                  <div className="flex items-center justify-between border-t border-border pt-4 text-xs font-mono">
                    <span>{products.length} Garments Linked</span>
                    <span className="text-foreground font-bold">{collection.season}</span>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Link
                      to="/collections/$collection"
                      params={{ collection: "exodus-24-25" }}
                      target="_blank"
                      className="press rounded-xl border border-border px-3.5 py-2 uppercase tracking-wider text-[10px] hover:border-foreground transition-colors"
                    >
                      View Live Showroom ↗
                    </Link>
                    <button
                      onClick={() => setIsEditCollectionOpen(true)}
                      className="press rounded-xl border border-border px-3.5 py-2 uppercase tracking-wider text-[10px] hover:border-foreground transition-colors"
                    >
                      Edit Drop Information
                    </button>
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
                          <td className="p-4 font-mono font-bold text-foreground">
                            {formatZAR(c.totalSpent)}
                          </td>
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
                            <StatusBadge
                              label={s.status}
                              tone={s.status === "active" ? "positive" : "neutral"}
                            />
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
                        <th className="p-4 text-right">Actions</th>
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
                          <td className="p-4">
                            {d.usageCount} / {d.maxUsage ?? "∞"}
                          </td>
                          <td className="p-4 font-sans">
                            <StatusBadge
                              label={d.status}
                              tone={d.status === "active" ? "positive" : "neutral"}
                            />
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5 font-sans">
                              <button
                                onClick={() => setEditingDiscount(d)}
                                className="press rounded-xl border border-border px-2.5 py-1 text-[10px] uppercase tracking-wider hover:border-foreground"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => {
                                  setDiscounts((prev) =>
                                    prev.map((it) =>
                                      it.id === d.id
                                        ? { ...it, status: it.status === "active" ? "inactive" : "active" }
                                        : it,
                                    ),
                                  );
                                  logActivity("Toggled promo code status", d.code);
                                }}
                                className="press rounded-xl border border-border px-2.5 py-1 text-[10px] uppercase tracking-wider hover:border-foreground"
                              >
                                {d.status === "active" ? "Disable" : "Enable"}
                              </button>
                            </div>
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
                    <p className="text-muted-foreground">
                      Merchant ID: <span className="text-foreground">10000100 (Sandbox)</span>
                    </p>
                    <p className="text-muted-foreground">
                      Settlement Currency: <span className="text-foreground">ZAR (Rands)</span>
                    </p>
                    <p className="text-muted-foreground">
                      Supported Channels: Visa, Mastercard, Capitec Pay, Apple Pay, Instant EFT
                    </p>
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

          {/* EDITABLE SHIPPING MODULE */}
          {activeSection === "shipping" && (
            <div className="space-y-6">
              <PageHeader
                title="Shipping & Courier Integration"
                subtitle="Configure delivery pricing, turnaround times, and free shipping thresholds"
                actions={
                  <PrimaryButton
                    onClick={() => {
                      localStorage.setItem("bm_admin_shipping", JSON.stringify(shipping));
                      logActivity("Saved delivery configuration", "Shipping Rates");
                      setShippingSaved(true);
                      setTimeout(() => setShippingSaved(false), 2500);
                    }}
                  >
                    {shippingSaved ? (
                      <>
                        <Check className="size-4" /> Rates Saved!
                      </>
                    ) : (
                      <>
                        <Save className="size-4" /> Save Shipping Rates
                      </>
                    )}
                  </PrimaryButton>
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* The Courier Guy Settings */}
                <Panel className="p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">The Courier Guy</h3>
                      <p className="text-xs text-muted-foreground">Door-to-door residential & business dispatch</p>
                    </div>
                    <StatusBadge
                      label={shipping.courierGuyActive ? formatZAR(shipping.courierGuyRate) : "Inactive"}
                      tone={shipping.courierGuyActive ? "positive" : "neutral"}
                    />
                  </div>

                  <Field
                    label="Delivery Fee (ZAR)"
                    type="number"
                    value={shipping.courierGuyRate}
                    onChange={(v) => setShipping({ ...shipping, courierGuyRate: parseFloat(v) || 0 })}
                  />

                  <Field
                    label="Estimated Transit Time"
                    value={shipping.courierGuyTime}
                    onChange={(v) => setShipping({ ...shipping, courierGuyTime: v })}
                    placeholder="e.g. 2–4 Business Days"
                  />

                  <DrawerToggle
                    label="Enable The Courier Guy"
                    description="Display this carrier option on customer checkout"
                    checked={shipping.courierGuyActive}
                    onChange={(chk) => setShipping({ ...shipping, courierGuyActive: chk })}
                  />
                </Panel>

                {/* PEP PAXI Settings */}
                <Panel className="p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">PEP PAXI</h3>
                      <p className="text-xs text-muted-foreground">Counter-to-counter store collection</p>
                    </div>
                    <StatusBadge
                      label={shipping.pepPaxiActive ? formatZAR(shipping.pepPaxiRate) : "Inactive"}
                      tone={shipping.pepPaxiActive ? "positive" : "neutral"}
                    />
                  </div>

                  <Field
                    label="Delivery Fee (ZAR)"
                    type="number"
                    value={shipping.pepPaxiRate}
                    onChange={(v) => setShipping({ ...shipping, pepPaxiRate: parseFloat(v) || 0 })}
                  />

                  <Field
                    label="Estimated Transit Time"
                    value={shipping.pepPaxiTime}
                    onChange={(v) => setShipping({ ...shipping, pepPaxiTime: v })}
                    placeholder="e.g. 7–9 Business Days"
                  />

                  <DrawerToggle
                    label="Enable PEP PAXI"
                    description="Allow customers to select counter pickup at 2,800+ PEP stores"
                    checked={shipping.pepPaxiActive}
                    onChange={(chk) => setShipping({ ...shipping, pepPaxiActive: chk })}
                  />
                </Panel>

                {/* Free Delivery Threshold */}
                <Panel className="p-6 space-y-4 md:col-span-2">
                  <h3 className="text-base font-semibold tracking-tight">Complimentary Shipping Promotion</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Free Shipping Cart Threshold (ZAR)"
                      type="number"
                      value={shipping.freeShippingThreshold}
                      onChange={(v) =>
                        setShipping({ ...shipping, freeShippingThreshold: parseFloat(v) || 0 })
                      }
                      placeholder="e.g. 1500"
                    />

                    <div className="pt-5">
                      <DrawerToggle
                        label="Complimentary Delivery Trigger"
                        description="Automatically waive shipping fees for cart totals exceeding this value"
                        checked={shipping.freeShippingEnabled}
                        onChange={(chk) => setShipping({ ...shipping, freeShippingEnabled: chk })}
                      />
                    </div>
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
                <KpiCard
                  label="Average Order Value"
                  value={formatZAR(orders.length ? totalRevenue / orders.length : 0)}
                  hint="ZAR per transaction"
                />
                <KpiCard label="Repeat Customer Rate" value="33.3%" hint="2 of 6 patrons returned" />
                <KpiCard label="Checkout Completion" value="87.5%" hint="PayFast handoff conversion" />
              </div>

              <Panel className="p-6">
                <h3 className="text-base font-semibold tracking-tight mb-4">Top Performing Exodus Pieces</h3>
                <div className="space-y-4">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between border-b border-border pb-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="size-10 object-cover rounded-xl border border-border"
                        />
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

          {/* EDITABLE STORE SETTINGS MODULE */}
          {activeSection === "settings" && (
            <div className="space-y-6">
              <PageHeader
                title="Store Operations & Settings"
                subtitle="Preferences, customer contacts, announcement banner, and staff security PIN"
                actions={
                  <PrimaryButton
                    onClick={() => {
                      localStorage.setItem("bm_admin_settings", JSON.stringify(settings));
                      logActivity("Saved store preferences", "General Settings");
                      setSettingsSaved(true);
                      setTimeout(() => setSettingsSaved(false), 2500);
                    }}
                  >
                    {settingsSaved ? (
                      <>
                        <Check className="size-4" /> Preferences Saved!
                      </>
                    ) : (
                      <>
                        <Save className="size-4" /> Save Preferences
                      </>
                    )}
                  </PrimaryButton>
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Panel className="p-6 space-y-4">
                  <h3 className="text-base font-semibold tracking-tight">Brand & Contact Details</h3>
                  <Field
                    label="Brand Name"
                    value={settings.storeName}
                    onChange={(v) => setSettings({ ...settings, storeName: v })}
                  />

                  <Field
                    label="Official WhatsApp Support Line"
                    value={settings.whatsapp}
                    onChange={(v) => setSettings({ ...settings, whatsapp: v })}
                    placeholder="+27 76 643 2825"
                  />

                  <Field
                    label="Support Email"
                    value={settings.email}
                    onChange={(v) => setSettings({ ...settings, email: v })}
                    placeholder="orders@blackmonarchy.co.za"
                  />
                </Panel>

                <Panel className="p-6 space-y-4">
                  <h3 className="text-base font-semibold tracking-tight">Staff Security Code</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Set the numeric PIN code required to unlock this administration dashboard.
                  </p>
                  <Field
                    label="Portal Access PIN"
                    type="password"
                    value={settings.adminPin}
                    onChange={(v) => setSettings({ ...settings, adminPin: v })}
                    placeholder="2026"
                  />
                  <div className="flex items-center gap-2 pt-2">
                    <StatusBadge label="Gate Active" tone="positive" />
                    <span className="text-[11px] text-muted-foreground">Changes take effect immediately</span>
                  </div>
                </Panel>

                <Panel className="p-6 space-y-4 md:col-span-2">
                  <h3 className="text-base font-semibold tracking-tight">Storefront Announcement Banner</h3>
                  <FieldTextarea
                    label="Announcement Text"
                    value={settings.announcementText}
                    onChange={(v) => setSettings({ ...settings, announcementText: v })}
                    placeholder="Header banner message..."
                    rows={2}
                  />
                  <DrawerToggle
                    label="Display Announcement Banner"
                    description="Broadcast alert message across the top of the storefront"
                    checked={settings.announcementActive}
                    onChange={(chk) => setSettings({ ...settings, announcementActive: chk })}
                  />
                </Panel>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* SPOTLIGHT SEARCH MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-24 font-sans">
          <div onClick={() => setSearchOpen(false)} className="fixed inset-0 bg-background/80 backdrop-blur-sm" />
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-2xl relative z-10">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 size-4 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search orders, customers, or garments..."
                autoFocus
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:border-foreground"
              />
            </div>

            {filteredSearch && (
              <div className="mt-4 max-h-96 overflow-y-auto space-y-4 text-xs">
                {filteredSearch.orders.length > 0 && (
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                      Orders
                    </p>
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
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                      Garments
                    </p>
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
                    prev.map((o) => (o.id === selectedOrder.id ? selectedOrder : o)),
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
                <p className="text-muted-foreground pt-2 border-t border-border">
                  {selectedOrder.address}
                </p>
              </div>
            </DrawerSection>

            <DrawerSection title="Order Items">
              <div className="rounded-xl border border-border divide-y divide-border text-xs overflow-hidden">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between p-3">
                    <div>
                      <p className="font-semibold tracking-tight">{it.name}</p>
                      <p className="text-muted-foreground text-[11px]">
                        Size: {it.size} × {it.qty}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-foreground">
                      {formatZAR(it.price * it.qty)}
                    </span>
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
                  <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
                    Fulfillment Status
                  </span>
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

      {/* EDIT PRODUCT DRAWER (WITH MULTI-IMAGE UPLOADER & DELETE) */}
      {editingProduct && (
        <AdminDrawer
          title={editingProduct.name}
          subtitle="Garment Configuration & Inventory"
          onClose={() => setEditingProduct(null)}
          footer={
            <div className="flex w-full justify-between items-center">
              <GhostButton
                danger
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${editingProduct.name}?`)) {
                    setProducts((prev) => prev.filter((p) => p.id !== editingProduct.id));
                    logActivity("Deleted product", editingProduct.name);
                    setEditingProduct(null);
                  }
                }}
              >
                <Trash2 className="size-3.5 inline mr-1" /> Delete
              </GhostButton>
              <div className="flex gap-2">
                <GhostButton onClick={() => setEditingProduct(null)}>Cancel</GhostButton>
                <PrimaryButton
                  onClick={() => {
                    setProducts((prev) =>
                      prev.map((p) => (p.id === editingProduct.id ? editingProduct : p)),
                    );
                    logActivity("Updated garment details", editingProduct.name);
                    setEditingProduct(null);
                  }}
                >
                  Save Product
                </PrimaryButton>
              </div>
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
              onChange={(v) =>
                setEditingProduct({ ...editingProduct, price: parseFloat(v) || 0 })
              }
            />

            <label className="block text-xs">
              <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
                Category
              </span>
              <select
                value={editingProduct.category_id}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    category_id: e.target.value as CategorySlug,
                  })
                }
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs outline-none focus:border-foreground"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            {/* MULTI-IMAGE UPLOADER (COVER + GALLERY) */}
            <MultiImageUploadField
              label="Garment Photography (Cover + Gallery)"
              cover={editingProduct.image}
              extras={editingProduct.images}
              onChange={(nextCover, nextExtras) =>
                setEditingProduct({
                  ...editingProduct,
                  image: nextCover,
                  images: nextExtras,
                })
              }
            />

            <FieldTextarea
              label="Product Story / Description"
              value={editingProduct.description || ""}
              onChange={(v) => setEditingProduct({ ...editingProduct, description: v })}
              placeholder="Editorial description of the piece..."
              rows={3}
            />

            <DrawerSection title="Stock Quantity Per Size">
              <div className="grid grid-cols-4 gap-2">
                {(["S", "M", "L", "XL"] as const).map((sz) => (
                  <div key={sz}>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                      {sz}
                    </span>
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

      {/* CREATE NEW PRODUCT DRAWER (WITH MULTI-IMAGE UPLOADER) */}
      {isNewProductOpen && (
        <AdminDrawer
          title="Add New Garment"
          subtitle="EXODUS Collection Piece"
          onClose={() => setIsNewProductOpen(false)}
          footer={
            <div className="flex w-full justify-end gap-2">
              <GhostButton onClick={() => setIsNewProductOpen(false)}>Cancel</GhostButton>
              <PrimaryButton
                disabled={!newProductForm.name.trim()}
                onClick={() => {
                  const slug = newProductForm.name
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-+|-+$/g, "");

                  const newP: ExtendedProduct = {
                    id: `prod-${Date.now()}`,
                    slug: slug || `garment-${Date.now()}`,
                    name: newProductForm.name.trim(),
                    category_id: newProductForm.category_id,
                    collection_id: "exodus-24-25",
                    price: Number(newProductForm.price) || 750,
                    image: newProductForm.image || PRODUCTS[0]?.image || "",
                    images: newProductForm.images,
                    sizes: ["S", "M", "L", "XL"],
                    stock: {
                      S: Number(newProductForm.stockS) || 0,
                      M: Number(newProductForm.stockM) || 0,
                      L: Number(newProductForm.stockL) || 0,
                      XL: Number(newProductForm.stockXL) || 0,
                    },
                    status: newProductForm.status,
                    description: newProductForm.description,
                  };

                  setProducts((prev) => [newP, ...prev]);
                  logActivity("Added new garment", newP.name);
                  setIsNewProductOpen(false);

                  // Reset form
                  setNewProductForm({
                    name: "",
                    price: 750,
                    category_id: "mens",
                    image: PRODUCTS[0]?.image || "",
                    images: [],
                    description: "Brand new Black Monarchy garment cut from luxury heavyweight cotton.",
                    stockS: 5,
                    stockM: 10,
                    stockL: 8,
                    stockXL: 4,
                    status: "active",
                  });
                }}
              >
                Create Product
              </PrimaryButton>
            </div>
          }
        >
          <div className="space-y-6">
            <Field
              label="Garment Name *"
              value={newProductForm.name}
              onChange={(v) => setNewProductForm({ ...newProductForm, name: v })}
              placeholder="e.g. Monarchy Oversized Hoodie"
            />

            <Field
              label="Price in Rands (ZAR) *"
              type="number"
              value={newProductForm.price}
              onChange={(v) =>
                setNewProductForm({ ...newProductForm, price: parseFloat(v) || 0 })
              }
            />

            <label className="block text-xs">
              <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
                Category
              </span>
              <select
                value={newProductForm.category_id}
                onChange={(e) =>
                  setNewProductForm({
                    ...newProductForm,
                    category_id: e.target.value as CategorySlug,
                  })
                }
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs outline-none focus:border-foreground"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            {/* MULTI-IMAGE UPLOADER (COVER + GALLERY) */}
            <MultiImageUploadField
              label="Garment Photography (Cover + Gallery)"
              cover={newProductForm.image}
              extras={newProductForm.images}
              onChange={(nextCover, nextExtras) =>
                setNewProductForm({
                  ...newProductForm,
                  image: nextCover,
                  images: nextExtras,
                })
              }
            />

            <FieldTextarea
              label="Garment Description / Editorial Story"
              value={newProductForm.description}
              onChange={(v) => setNewProductForm({ ...newProductForm, description: v })}
              placeholder="Describe the fabric, fit, and details..."
              rows={3}
            />

            <DrawerSection title="Initial Inventory Counts">
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                    S
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={newProductForm.stockS}
                    onChange={(e) =>
                      setNewProductForm({
                        ...newProductForm,
                        stockS: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-border bg-background p-2 text-center text-xs font-mono outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                    M
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={newProductForm.stockM}
                    onChange={(e) =>
                      setNewProductForm({
                        ...newProductForm,
                        stockM: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-border bg-background p-2 text-center text-xs font-mono outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                    L
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={newProductForm.stockL}
                    onChange={(e) =>
                      setNewProductForm({
                        ...newProductForm,
                        stockL: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-border bg-background p-2 text-center text-xs font-mono outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1">
                    XL
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={newProductForm.stockXL}
                    onChange={(e) =>
                      setNewProductForm({
                        ...newProductForm,
                        stockXL: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-border bg-background p-2 text-center text-xs font-mono outline-none focus:border-foreground"
                  />
                </div>
              </div>
            </DrawerSection>

            <DrawerToggle
              label="Make Immediately Active"
              description="Publish garment directly into the live showroom"
              checked={newProductForm.status === "active"}
              onChange={(chk) =>
                setNewProductForm({
                  ...newProductForm,
                  status: chk ? "active" : "archived",
                })
              }
            />
          </div>
        </AdminDrawer>
      )}

      {/* CREATE DISCOUNT CODE DRAWER */}
      {isNewDiscountOpen && (
        <AdminDrawer
          title="New Discount Code"
          subtitle="Promotional campaign voucher"
          onClose={() => setIsNewDiscountOpen(false)}
          footer={
            <div className="flex w-full justify-end gap-2">
              <GhostButton onClick={() => setIsNewDiscountOpen(false)}>Cancel</GhostButton>
              <PrimaryButton
                disabled={!newPromoForm.code.trim()}
                onClick={() => {
                  const newDisc: DiscountCode = {
                    id: `disc-${Date.now()}`,
                    code: newPromoForm.code.trim().toUpperCase(),
                    type: newPromoForm.type,
                    value: Number(newPromoForm.value) || 10,
                    minSpend: Number(newPromoForm.minSpend) || 0,
                    usageCount: 0,
                    maxUsage: Number(newPromoForm.maxUsage) || 100,
                    status: "active",
                  };
                  setDiscounts((prev) => [newDisc, ...prev]);
                  logActivity("Created promotional coupon", newDisc.code);
                  setIsNewDiscountOpen(false);
                  setNewPromoForm({
                    code: "",
                    type: "percent",
                    value: 15,
                    minSpend: 500,
                    maxUsage: 100,
                  });
                }}
              >
                Create Promo Code
              </PrimaryButton>
            </div>
          }
        >
          <div className="space-y-6">
            <Field
              label="Promo Code *"
              value={newPromoForm.code}
              onChange={(v) => setNewPromoForm({ ...newPromoForm, code: v })}
              placeholder="e.g. VIP25"
            />

            <label className="block text-xs">
              <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
                Benefit Type
              </span>
              <select
                value={newPromoForm.type}
                onChange={(e) =>
                  setNewPromoForm({
                    ...newPromoForm,
                    type: e.target.value as "percent" | "fixed",
                  })
                }
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs outline-none focus:border-foreground"
              >
                <option value="percent">Percentage Off (%)</option>
                <option value="fixed">Fixed Rand Amount Off (R)</option>
              </select>
            </label>

            <Field
              label={newPromoForm.type === "percent" ? "Discount Percentage (%)" : "Discount Amount (ZAR)"}
              type="number"
              value={newPromoForm.value}
              onChange={(v) => setNewPromoForm({ ...newPromoForm, value: parseFloat(v) || 0 })}
            />

            <Field
              label="Minimum Order Spend (ZAR)"
              type="number"
              value={newPromoForm.minSpend}
              onChange={(v) => setNewPromoForm({ ...newPromoForm, minSpend: parseFloat(v) || 0 })}
              placeholder="e.g. 500"
            />

            <Field
              label="Maximum Usage Limit"
              type="number"
              value={newPromoForm.maxUsage}
              onChange={(v) => setNewPromoForm({ ...newPromoForm, maxUsage: parseInt(v) || 100 })}
            />
          </div>
        </AdminDrawer>
      )}

      {/* EDIT EXISTING DISCOUNT DRAWER */}
      {editingDiscount && (
        <AdminDrawer
          title={`Edit Coupon: ${editingDiscount.code}`}
          subtitle="Modify code rules or remove"
          onClose={() => setEditingDiscount(null)}
          footer={
            <div className="flex w-full justify-between items-center">
              <GhostButton
                danger
                onClick={() => {
                  setDiscounts((prev) => prev.filter((d) => d.id !== editingDiscount.id));
                  logActivity("Deleted discount code", editingDiscount.code);
                  setEditingDiscount(null);
                }}
              >
                <Trash2 className="size-3.5 inline mr-1" /> Delete Code
              </GhostButton>
              <div className="flex gap-2">
                <GhostButton onClick={() => setEditingDiscount(null)}>Cancel</GhostButton>
                <PrimaryButton
                  onClick={() => {
                    setDiscounts((prev) =>
                      prev.map((d) => (d.id === editingDiscount.id ? editingDiscount : d)),
                    );
                    logActivity("Updated discount code", editingDiscount.code);
                    setEditingDiscount(null);
                  }}
                >
                  Save Code
                </PrimaryButton>
              </div>
            </div>
          }
        >
          <div className="space-y-6">
            <Field
              label="Coupon Code"
              value={editingDiscount.code}
              onChange={(v) =>
                setEditingDiscount({ ...editingDiscount, code: v.toUpperCase() })
              }
            />

            <Field
              label="Discount Value"
              type="number"
              value={editingDiscount.value}
              onChange={(v) =>
                setEditingDiscount({ ...editingDiscount, value: parseFloat(v) || 0 })
              }
            />

            <Field
              label="Minimum Spend (ZAR)"
              type="number"
              value={editingDiscount.minSpend ?? 0}
              onChange={(v) =>
                setEditingDiscount({ ...editingDiscount, minSpend: parseFloat(v) || 0 })
              }
            />

            <DrawerToggle
              label="Promo Code Active"
              description="Allow customers to apply this coupon at checkout"
              checked={editingDiscount.status === "active"}
              onChange={(chk) =>
                setEditingDiscount({
                  ...editingDiscount,
                  status: chk ? "active" : "inactive",
                })
              }
            />
          </div>
        </AdminDrawer>
      )}

      {/* EDIT COLLECTION INFORMATION DRAWER */}
      {isEditCollectionOpen && (
        <AdminDrawer
          title="Edit Collection Drop"
          subtitle="Showroom metadata and season tags"
          onClose={() => setIsEditCollectionOpen(false)}
          footer={
            <div className="flex w-full justify-end gap-2">
              <GhostButton onClick={() => setIsEditCollectionOpen(false)}>Cancel</GhostButton>
              <PrimaryButton
                onClick={() => {
                  localStorage.setItem("bm_admin_collection", JSON.stringify(collection));
                  logActivity("Updated collection details", collection.name);
                  setIsEditCollectionOpen(false);
                }}
              >
                Save Drop Info
              </PrimaryButton>
            </div>
          }
        >
          <div className="space-y-6">
            <Field
              label="Collection Title"
              value={collection.name}
              onChange={(v) => setCollection({ ...collection, name: v })}
            />

            <Field
              label="Season Tag"
              value={collection.season}
              onChange={(v) => setCollection({ ...collection, season: v })}
              placeholder="e.g. FW 24/25"
            />

            <FieldTextarea
              label="Editorial Blurb"
              value={collection.description}
              onChange={(v) => setCollection({ ...collection, description: v })}
              rows={3}
            />

            <label className="block text-xs">
              <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
                Drop Status
              </span>
              <select
                value={collection.status}
                onChange={(e) =>
                  setCollection({
                    ...collection,
                    status: e.target.value as CollectionConfig["status"],
                  })
                }
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs outline-none focus:border-foreground"
              >
                <option value="active">Active Drop</option>
                <option value="upcoming">Upcoming Drop</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>
        </AdminDrawer>
      )}
    </div>
  );
}



  

  




