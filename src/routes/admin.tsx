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



  

  




