import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { pageHead } from "@/components/site/PageHead";
import { PRODUCTS, type Product } from "@/lib/products";
import type { CategorySlug } from "@/lib/catalog";
import logoAsset from "@/assets/black-monarchy-logo.png.asset.json";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Admin Portal — Black Monarchy", "Black Monarchy store management."),
  component: AdminDashboard,
});

const rand = (n: number) => `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}`;

type StockMap = Record<string, number>;

type ExtendedProduct = Product & {
  stock: StockMap;
  status: "active" | "archived";
};

type Order = {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  items: Array<{ name: string; size: string; qty: number; price: number }>;
  total: number;
  status: "Paid (PayFast)" | "Pending" | "Refunded";
  date: string;
  fulfillment: "Unfulfilled" | "Dispatched" | "Delivered";
  trackingNumber?: string;
  notes?: string;
};

type Coupon = {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  amount: number;
  active: boolean;
  uses: number;
};

// Initial realistic preview orders
const INITIAL_ORDERS: Order[] = [
  {
    id: "BM-948210",
    customer: "Sipho Dlamini",
    email: "sipho@example.co.za",
    phone: "+27761234567",
    address: "14 West Street, Sandton",
    city: "Johannesburg, 2196",
    items: [{ name: "Exodus Tee", size: "L", qty: 1, price: 750 }],
    total: 750,
    status: "Paid (PayFast)",
    date: "Today, 11:42",
    fulfillment: "Unfulfilled",
    trackingNumber: "",
    notes: "Please leave at reception if unavailable.",
  },
  {
    id: "BM-948192",
    customer: "Zanele Khumalo",
    email: "zanele.k@example.com",
    phone: "+27829876543",
    address: "88 Kloof Street, Gardens",
    city: "Cape Town, 8001",
    items: [{ name: "Monarchy Heavyweight Tee", size: "M", qty: 2, price: 850 }],
    total: 1700,
    status: "Paid (PayFast)",
    date: "Yesterday",
    fulfillment: "Dispatched",
    trackingNumber: "TCG-ZA-891024",
  },
  {
    id: "BM-947980",
    customer: "Lwandle Zulu",
    email: "lwandle@example.co.za",
    phone: "+27725559812",
    address: "21 Umhlanga Rocks Drive",
    city: "Durban, 4319",
    items: [{ name: "Monarchy Trucker Cap", size: "One Size", qty: 1, price: 550 }],
    total: 550,
    status: "Paid (PayFast)",
    date: "06 Dec 2026",
    fulfillment: "Delivered",
    trackingNumber: "RAM-904128",
  },
];

const INITIAL_COUPONS: Coupon[] = [
  { id: "c1", code: "EXODUS10", discountType: "percentage", amount: 10, active: true, uses: 14 },
  { id: "c2", code: "VIP150", discountType: "fixed", amount: 150, active: true, uses: 6 },
  { id: "c3", code: "ARCHIVE20", discountType: "percentage", amount: 20, active: false, uses: 32 },
];

function AdminDashboard() {
  // Passcode gate (PIN: 2026)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("bm_admin_auth") === "true";
  });
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  // Main tabs
  const [tab, setTab] = useState<"overview" | "products" | "orders" | "discounts" | "settings">("overview");

  // Persistent products with stock by size
  const [products, setProducts] = useState<ExtendedProduct[]>(() => {
    if (typeof window === "undefined") return [];
    const saved = localStorage.getItem("bm_admin_products");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return PRODUCTS.map((p) => ({
      ...p,
      stock: p.sizes.reduce<StockMap>((acc, size) => {
        acc[size] = size === "M" ? 14 : size === "L" ? 8 : size === "XL" ? 2 : 5;
        return acc;
      }, {}),
      status: "active",
    }));
  });

  // Persistent orders
  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window === "undefined") return INITIAL_ORDERS;
    const saved = localStorage.getItem("bm_admin_orders");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_ORDERS;
  });

  // Persistent coupons
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    if (typeof window === "undefined") return INITIAL_COUPONS;
    const saved = localStorage.getItem("bm_admin_coupons");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_COUPONS;
  });

  // Store announcement banner
  const [announcement, setAnnouncement] = useState(() => {
    if (typeof window === "undefined") return "Complimentary courier delivery across South Africa on orders over R1,500";
    return localStorage.getItem("bm_admin_announcement") || "Complimentary courier delivery across South Africa on orders over R1,500";
  });
  const [bannerActive, setBannerActive] = useState(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("bm_admin_banner_active") !== "false";
  });

  // Modal / Drawer states
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingProduct, setEditingProduct] = useState<ExtendedProduct | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  // New product form
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdCat, setNewProdCat] = useState<CategorySlug>("mens");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdImg, setNewProdImg] = useState("");

  // New coupon form
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponType, setNewCouponType] = useState<"percentage" | "fixed">("percentage");
  const [newCouponAmount, setNewCouponAmount] = useState("");

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("bm_admin_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("bm_admin_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("bm_admin_coupons", JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem("bm_admin_announcement", announcement);
    localStorage.setItem("bm_admin_banner_active", bannerActive ? "true" : "false");
  }, [announcement, bannerActive]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === "2026") {
      setIsAuthenticated(true);
      sessionStorage.setItem("bm_admin_auth", "true");
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("bm_admin_auth");
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;

    const sizes = ["S", "M", "L", "XL"];
    const created: ExtendedProduct = {
      id: `prod-${Date.now()}`,
      slug: newProdName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: newProdName,
      price: parseFloat(newProdPrice),
      category_id: newProdCat,
      collection_id: "exodus-24-25",
      image: newProdImg || PRODUCTS[0]?.image || "",
      description: newProdDesc || "Black Monarchy editorial piece.",
      sizes,
      stock: { S: 5, M: 10, L: 8, XL: 4 },
      status: "active",
    };

    setProducts([created, ...products]);
    setNewProdName("");
    setNewProdPrice("");
    setNewProdDesc("");
    setNewProdImg("");
    setIsAddingProduct(false);
  };

  const handleSaveProductEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setProducts(products.map((p) => (p.id === editingProduct.id ? editingProduct : p)));
    setEditingProduct(null);
  };

  const updateOrderStatus = (orderId: string, fulfillment: Order["fulfillment"], tracking?: string) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, fulfillment, trackingNumber: tracking ?? o.trackingNumber } : o));
    setOrders(updated);
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, fulfillment, trackingNumber: tracking ?? selectedOrder.trackingNumber });
    }
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode || !newCouponAmount) return;
    const c: Coupon = {
      id: `coup-${Date.now()}`,
      code: newCouponCode.trim().toUpperCase(),
      discountType: newCouponType,
      amount: parseFloat(newCouponAmount),
      active: true,
      uses: 0,
    };
    setCoupons([c, ...coupons]);
    setNewCouponCode("");
    setNewCouponAmount("");
  };

  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);

  // SECURITY PASSCODE LOCK SCREEN
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-20">
        <div className="w-full max-w-sm border border-border bg-card p-8 text-center shadow-2xl">
          <img
            src={logoAsset.url}
            alt="Black Monarchy"
            width={80}
            height={80}
            className="mx-auto size-14 dark:invert"
          />
          <h1 className="mt-5 font-serif text-xl font-bold uppercase tracking-[0.2em] text-foreground">
            Management Console
          </h1>
          <p className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
            Authorized Personnel Only
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <div>
              <input
                type="password"
                maxLength={8}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="Enter PIN"
                autoFocus
                className="w-full border border-border bg-background p-3 text-center text-sm font-mono tracking-[0.3em] text-foreground focus:border-foreground focus:outline-none"
              />
              {pinError && (
                <p className="mt-2 text-[11px] text-red-500 font-medium">
                  Incorrect PIN. Please try again.
                </p>
              )}
            </div>
            <button
              type="submit"
              className="press w-full border border-foreground bg-foreground p-3 text-xs font-semibold uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90"
            >
              Unlock Console
            </button>
            <p className="text-[10px] text-muted-foreground pt-2">
              Default Sandbox PIN: <code className="font-mono font-bold text-foreground">2026</code>
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-[1440px] px-5 pt-28 pb-24 md:px-8">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 md:flex-row md:items-end">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Black Monarchy Store Operations</span>
          <h1 className="mt-1 font-serif text-3xl font-extrabold uppercase tracking-[0.14em] md:text-5xl">
            Admin Console
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-2 border border-border px-3.5 py-1.5 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            Supabase: Preview Store
          </span>
          <Link
            to="/"
            className="press border border-border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-secondary"
          >
            Storefront
          </Link>
          <button
            onClick={handleLogout}
            className="press border border-border px-3.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary"
          >
            Lock
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex overflow-x-auto border-b border-border">
        {(["overview", "products", "orders", "discounts", "settings"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`press whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
              tab === t
                ? "border-b-2 border-foreground text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === "overview" && (
        <div className="mt-10 space-y-10">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-border p-6">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Total Revenue</p>
              <p className="mt-2 font-serif text-3xl font-bold">{rand(totalRevenue)}</p>
              <span className="mt-1 block text-xs text-muted-foreground">Across {orders.length} orders</span>
            </div>
            <div className="border border-border p-6">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Active Catalog</p>
              <p className="mt-2 font-serif text-3xl font-bold">{products.filter((p) => p.status === "active").length}</p>
              <span className="mt-1 block text-xs text-muted-foreground">Exodus Collection items</span>
            </div>
            <div className="border border-border p-6">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Unfulfilled Orders</p>
              <p className="mt-2 font-serif text-3xl font-bold text-amber-500">
                {orders.filter((o) => o.fulfillment === "Unfulfilled").length}
              </p>
              <span className="mt-1 block text-xs text-muted-foreground">Awaiting courier dispatch</span>
            </div>
            <div className="border border-border p-6">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Average Order Value</p>
              <p className="mt-2 font-serif text-3xl font-bold">{rand(totalRevenue / (orders.length || 1))}</p>
              <span className="mt-1 block text-xs text-muted-foreground">PayFast gross AOV</span>
            </div>
          </div>

          {/* Quick Actions & Low Stock alerts */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="border border-border p-6 lg:col-span-2">
              <div className="flex items-center justify-between pb-4">
                <h2 className="font-serif text-xl font-bold uppercase tracking-wider">Orders Requiring Action</h2>
                <button onClick={() => setTab("orders")} className="press text-xs underline text-muted-foreground">
                  View all
                </button>
              </div>
              <div className="divide-y divide-border">
                {orders
                  .filter((o) => o.fulfillment === "Unfulfilled")
                  .map((o) => (
                    <div key={o.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-mono text-xs font-semibold">{o.id}</p>
                        <p className="text-[11px] text-muted-foreground">{o.customer} &bull; {o.items.length} item(s)</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold">{rand(o.total)}</span>
                        <button
                          onClick={() => setSelectedOrder(o)}
                          className="press border border-foreground px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                        >
                          Fulfill
                        </button>
                      </div>
                    </div>
                  ))}
                {orders.filter((o) => o.fulfillment === "Unfulfilled").length === 0 && (
                  <p className="py-4 text-xs text-muted-foreground">All orders have been dispatched.</p>
                )}
              </div>
            </div>

            <div className="border border-border p-6">
              <h2 className="font-serif text-xl font-bold uppercase tracking-wider">Low Stock Warning</h2>
              <p className="mt-1 text-[11px] text-muted-foreground">Units with &le; 3 in inventory</p>
              <div className="mt-4 space-y-3">
                {products.flatMap((p) =>
                  Object.entries(p.stock || {})
                    .filter(([_, count]) => count <= 3)
                    .map(([size, count]) => (
                      <div key={`${p.id}-${size}`} className="flex items-center justify-between border-b border-border/50 pb-2 text-xs">
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <span className="text-[10px] text-muted-foreground">Size {size}</span>
                        </div>
                        <span className="border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-500">
                          {count} left
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS & INVENTORY */}
      {tab === "products" && (
        <div className="mt-10">
          <div className="flex items-center justify-between pb-6">
            <div>
              <h2 className="font-serif text-2xl font-bold uppercase tracking-wider">Inventory & Products</h2>
              <p className="text-xs text-muted-foreground">Stock levels tracked individually per size</p>
            </div>
            <button
              onClick={() => setIsAddingProduct(!isAddingProduct)}
              className="press border border-foreground bg-foreground px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"
            >
              {isAddingProduct ? "Close Form" : "+ New Product"}
            </button>
          </div>

          {/* Add product form */}
          {isAddingProduct && (
            <form onSubmit={handleAddProduct} className="mb-8 border border-border bg-secondary/20 p-6">
              <h3 className="font-serif text-lg font-bold uppercase tracking-wider">Add New Product</h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Product Name</label>
                  <input
                    type="text"
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="e.g. Monarchy Wool Trench"
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Price (ZAR)</label>
                  <input
                    type="number"
                    required
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="1250"
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Category</label>
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value as CategorySlug)}
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                  >
                    <option value="mens">Men's wear</option>
                    <option value="womens">Women's wear</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Description</label>
                  <input
                    type="text"
                    value={newProdDesc}
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    placeholder="Heavyweight cotton construction with signature embroidery."
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Image URL</label>
                  <input
                    type="text"
                    value={newProdImg}
                    onChange={(e) => setNewProdImg(e.target.value)}
                    placeholder="Optional image asset link"
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="press mt-4 border border-foreground bg-foreground px-5 py-2 text-xs font-semibold uppercase tracking-wider text-background"
              >
                Save To Catalog
              </button>
            </form>
          )}

          {/* Products table */}
          <div className="overflow-x-auto border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="p-4">Item</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock Breakdown (by Size)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => {
                  const totalStock = Object.values(p.stock || {}).reduce((a, b) => a + b, 0);
                  return (
                    <tr key={p.id} className="hover:bg-secondary/20">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {p.image ? (
                            <div className="aspect-[3/4] w-12 overflow-hidden bg-slot">
                              <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                            </div>
                          ) : (
                            <div className="aspect-[3/4] w-12 bg-slot" />
                          )}
                          <div>
                            <p className="font-semibold">{p.name}</p>
                            <p className="font-mono text-[10px] text-muted-foreground">/{p.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 uppercase text-[10px] tracking-wider text-muted-foreground">{p.category_id}</td>
                      <td className="p-4 font-semibold">{rand(p.price)}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1.5">
                          {Object.entries(p.stock || {}).map(([size, count]) => (
                            <span
                              key={size}
                              className={`border px-1.5 py-0.5 text-[10px] font-mono ${
                                count <= 2
                                  ? "border-red-500/40 bg-red-500/10 text-red-500 font-bold"
                                  : "border-border bg-secondary/30 text-foreground"
                              }`}
                            >
                              {size}: {count}
                            </span>
                          ))}
                        </div>
                        <span className="mt-1 block text-[10px] text-muted-foreground">Total: {totalStock} units</span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => {
                            const newStatus = p.status === "active" ? "archived" : "active";
                            setProducts(products.map((item) => (item.id === p.id ? { ...item, status: newStatus } : item)));
                          }}
                          className={`press px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            p.status === "active"
                              ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "border border-muted-foreground/30 text-muted-foreground"
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="press text-xs font-semibold underline"
                          >
                            Edit
                          </button>
                          <Link to="/products/$slug" params={{ slug: p.slug }} className="press text-xs text-muted-foreground hover:text-foreground">
                            View
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS & FULFILLMENT */}
      {tab === "orders" && (
        <div className="mt-10">
          <div className="flex items-center justify-between pb-6">
            <div>
              <h2 className="font-serif text-2xl font-bold uppercase tracking-wider">Customer Orders</h2>
              <p className="text-xs text-muted-foreground">Click any order to view shipping details and update courier status</p>
            </div>
          </div>

          <div className="overflow-x-auto border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">WhatsApp Contact</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Fulfillment</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => {
                  const cleanPhone = o.phone.replace(/[^0-9]/g, "");
                  const waUrl = `https://wa.me/${cleanPhone}?text=Hi%20${encodeURIComponent(o.customer)},%20regarding%20your%20Black%20Monarchy%20order%20${o.id}...`;
                  return (
                    <tr key={o.id} className="hover:bg-secondary/20">
                      <td className="p-4 font-mono font-medium">{o.id}</td>
                      <td className="p-4">
                        <p className="font-medium">{o.customer}</p>
                        <p className="text-[10px] text-muted-foreground">{o.email}</p>
                      </td>
                      <td className="p-4">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="press inline-flex items-center gap-1.5 border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400"
                        >
                          <span>WA: {o.phone}</span>
                        </a>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {o.items.map((i) => `${i.name} (${i.size}) x${i.qty}`).join(", ")}
                      </td>
                      <td className="p-4 font-semibold">{rand(o.total)}</td>
                      <td className="p-4">
                        <span className="border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {o.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`border px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold ${
                            o.fulfillment === "Unfulfilled"
                              ? "border-amber-500/40 text-amber-500 bg-amber-500/10"
                              : o.fulfillment === "Dispatched"
                              ? "border-blue-500/40 text-blue-500 bg-blue-500/10"
                              : "border-border text-muted-foreground"
                          }`}
                        >
                          {o.fulfillment}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedOrder(o)}
                          className="press border border-foreground bg-foreground px-3 py-1 text-xs font-semibold uppercase tracking-wider text-background"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: DISCOUNTS & PROMOTIONS */}
      {tab === "discounts" && (
        <div className="mt-10 space-y-10 max-w-4xl">
          {/* Announcement Bar Settings */}
          <div className="border border-border p-6">
            <h3 className="font-serif text-lg font-bold uppercase tracking-wider">Store Announcement Bar</h3>
            <p className="mt-1 text-xs text-muted-foreground">Broadcast promotional or shipping messages across the site</p>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <input
                type="text"
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                className="flex-1 border border-border bg-background p-2.5 text-xs text-foreground"
              />
              <button
                onClick={() => setBannerActive(!bannerActive)}
                className={`press px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border ${
                  bannerActive
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-border text-muted-foreground"
                }`}
              >
                {bannerActive ? "Banner Active" : "Banner Hidden"}
              </button>
            </div>
          </div>

          {/* Coupon Codes */}
          <div className="border border-border p-6">
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="font-serif text-lg font-bold uppercase tracking-wider">Promo / Discount Codes</h3>
                <p className="text-xs text-muted-foreground">Coupons applicable during cart checkout</p>
              </div>
            </div>

            <form onSubmit={handleAddCoupon} className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-4 border-b border-border pb-6">
              <input
                type="text"
                required
                placeholder="Code (e.g. EXODUS10)"
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value)}
                className="border border-border bg-background p-2.5 text-xs font-mono uppercase text-foreground"
              />
              <select
                value={newCouponType}
                onChange={(e) => setNewCouponType(e.target.value as any)}
                className="border border-border bg-background p-2.5 text-xs text-foreground"
              >
                <option value="percentage">Percentage Off (%)</option>
                <option value="fixed">Fixed ZAR Amount (R)</option>
              </select>
              <input
                type="number"
                required
                placeholder={newCouponType === "percentage" ? "10 (%)" : "150 (ZAR)"}
                value={newCouponAmount}
                onChange={(e) => setNewCouponAmount(e.target.value)}
                className="border border-border bg-background p-2.5 text-xs text-foreground"
              />
              <button
                type="submit"
                className="press border border-foreground bg-foreground p-2.5 text-xs font-semibold uppercase tracking-wider text-background"
              >
                Create Coupon
              </button>
            </form>

            <div className="divide-y divide-border">
              {coupons.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-3">
                  <div>
                    <span className="font-mono text-sm font-bold tracking-wider">{c.code}</span>
                    <p className="text-[11px] text-muted-foreground">
                      {c.discountType === "percentage" ? `${c.amount}% off` : `R ${c.amount} off`} &bull; {c.uses} redeemed
                    </p>
                  </div>
                  <button
                    onClick={() => setCoupons(coupons.map((item) => (item.id === c.id ? { ...item, active: !item.active } : item)))}
                    className={`press px-3 py-1 text-[11px] font-semibold uppercase tracking-wider border ${
                      c.active
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {c.active ? "Active" : "Disabled"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SETTINGS & SUPABASE */}
      {tab === "settings" && (
        <div className="mt-10 max-w-2xl space-y-8">
          <div className="border border-border p-6">
            <h3 className="font-serif text-lg font-bold uppercase tracking-wider">Supabase Live Connection</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              When ready to link your own database, open <strong>Project Settings</strong> in the top toolbar &rarr;{" "}
              <strong>General</strong> &rarr; <strong>External Supabase</strong>, and click <strong>Connect</strong>.
            </p>
            <div className="mt-4 border border-border bg-secondary/30 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider">Current State: Local Sandbox</p>
              <p className="mt-1 text-xs text-muted-foreground">
                All inventory edits, coupons, and orders are safely stored in browser storage. Connecting your Supabase project will migrate these to persistent cloud tables.
              </p>
            </div>
          </div>

          <div className="border border-border p-6">
            <h3 className="font-serif text-lg font-bold uppercase tracking-wider">PayFast Payment Gateway</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Configured with PayFast South Africa sandbox keys.
            </p>
            <div className="mt-4 space-y-2 font-mono text-xs text-muted-foreground">
              <p>Sandbox Host: https://sandbox.payfast.co.za</p>
              <p>Merchant ID: 10000100</p>
              <p>Merchant Key: 46f0cd694581a</p>
            </div>
          </div>
        </div>
      )}

      {/* ORDER DETAIL DRAWER MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm">
          <div className="h-full w-full max-w-lg overflow-y-auto border-l border-border bg-background p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Fulfillment</span>
                <h2 className="font-serif text-xl font-bold uppercase">{selectedOrder.id}</h2>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="press border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>

            <div className="mt-6 space-y-6 text-xs">
              {/* Customer info */}
              <div className="border border-border p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Customer & Delivery Address</p>
                <p className="mt-2 text-sm font-semibold">{selectedOrder.customer}</p>
                <p className="text-muted-foreground">{selectedOrder.email}</p>
                <p className="mt-2 text-foreground">{selectedOrder.address}</p>
                <p className="text-muted-foreground">{selectedOrder.city}</p>

                {/* WhatsApp button */}
                <div className="mt-4 pt-4 border-t border-border">
                  <a
                    href={`https://wa.me/${selectedOrder.phone.replace(/[^0-9]/g, "")}?text=Hi%20${encodeURIComponent(selectedOrder.customer)},%20this%20is%20Black%20Monarchy%20regarding%20order%20${selectedOrder.id}...`}
                    target="_blank"
                    rel="noreferrer"
                    className="press inline-flex w-full items-center justify-center gap-2 border border-emerald-500/50 bg-emerald-500/10 py-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                  >
                    Direct WhatsApp to {selectedOrder.phone}
                  </a>
                </div>
              </div>

              {/* Items ordered */}
              <div className="border border-border p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Order Items</p>
                <div className="mt-3 divide-y divide-border">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-[10px] text-muted-foreground">Size: {item.size} &bull; Qty: {item.qty}</p>
                      </div>
                      <p className="font-semibold">{rand(item.price * item.qty)}</p>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-3 font-semibold text-sm">
                    <span>Total Paid</span>
                    <span>{rand(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* Fulfillment Status & Tracking */}
              <div className="border border-border p-4 space-y-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Fulfillment Actions</p>

                <div>
                  <label className="block text-[10px] text-muted-foreground uppercase tracking-wider">Status</label>
                  <div className="mt-2 flex gap-2">
                    {(["Unfulfilled", "Dispatched", "Delivered"] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => updateOrderStatus(selectedOrder.id, st)}
                        className={`press flex-1 py-2 text-xs font-semibold uppercase tracking-wider border ${
                          selectedOrder.fulfillment === st
                            ? "border-foreground bg-foreground text-background"
                            : "border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-muted-foreground uppercase tracking-wider">Courier Tracking Number</label>
                  <input
                    type="text"
                    value={selectedOrder.trackingNumber || ""}
                    onChange={(e) => updateOrderStatus(selectedOrder.id, selectedOrder.fulfillment, e.target.value)}
                    placeholder="e.g. TCG-ZA-891024 (Courier Guy / DHL)"
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg border border-border bg-background p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-serif text-lg font-bold uppercase">Edit {editingProduct.name}</h2>
              <button
                onClick={() => setEditingProduct(null)}
                className="press border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="mt-6 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] text-muted-foreground uppercase tracking-wider">Price (ZAR)</label>
                <input
                  type="number"
                  value={editingProduct.price}
                  onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                />
              </div>

              <div>
                <label className="block text-[10px] text-muted-foreground uppercase tracking-wider">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                />
              </div>

              <div>
                <label className="block text-[10px] text-muted-foreground uppercase tracking-wider mb-2">
                  Inventory Units per Size
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {["S", "M", "L", "XL"].map((sz) => (
                    <div key={sz} className="border border-border p-2 text-center">
                      <span className="font-bold text-[10px] uppercase text-muted-foreground">{sz}</span>
                      <input
                        type="number"
                        min={0}
                        value={editingProduct.stock[sz] ?? 0}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10) || 0;
                          setEditingProduct({
                            ...editingProduct,
                            stock: { ...editingProduct.stock, [sz]: val },
                          });
                        }}
                        className="mt-1 w-full text-center border border-border bg-background p-1 text-xs font-mono"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="press border border-border px-4 py-2 text-xs uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="press border border-foreground bg-foreground px-5 py-2 text-xs font-semibold uppercase tracking-wider text-background"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


