import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { pageHead } from "@/components/site/PageHead";
import { PRODUCTS, type Product } from "@/lib/products";
import type { CategorySlug } from "@/lib/catalog";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Admin Portal — Black Monarchy", "Black Monarchy store management."),
  component: AdminDashboard,
});

const rand = (n: number) => `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}`;

const INITIAL_ORDERS = [
  {
    id: "BM-948210",
    customer: "Sipho Dlamini",
    email: "sipho@example.co.za",
    items: "Exodus Tee (L) x 1",
    total: 750,
    status: "Paid (PayFast)",
    date: "Today, 11:42",
    fulfillment: "Unfulfilled",
  },
  {
    id: "BM-948192",
    customer: "Zanele Khumalo",
    email: "zanele.k@example.com",
    items: "Monarchy Heavyweight Tee (M) x 2",
    total: 1700,
    status: "Paid (PayFast)",
    date: "Yesterday",
    fulfillment: "Dispatched",
  },
  {
    id: "BM-947980",
    customer: "Lwandle Zulu",
    email: "lwandle@example.co.za",
    items: "Monarchy Trucker Cap x 1",
    total: 550,
    status: "Paid (PayFast)",
    date: "06 Dec 2026",
    fulfillment: "Delivered",
  },
];

function AdminDashboard() {
  const [tab, setTab] = useState<"overview" | "products" | "orders" | "settings">("overview");
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [orders] = useState(INITIAL_ORDERS);

  // New product form state
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newCategory, setNewCategory] = useState<CategorySlug>("mens");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPrice) return;

    const newProd: Product = {
      id: `custom-${Date.now()}`,
      slug: newName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: newName,
      price: parseFloat(newPrice),
      category_id: newCategory,
      collection_id: "exodus-24-25",
      image: "",
      description: "Editorial Black Monarchy piece.",
      sizes: ["S", "M", "L", "XL"],
    };

    setProducts([newProd, ...products]);
    setNewName("");
    setNewPrice("");
    setIsAdding(false);
  };

  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);

  return (
    <div className="mx-auto min-h-screen max-w-[1440px] px-5 pt-28 pb-24 md:px-8">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 md:flex-row md:items-end">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Management Console</span>
          <h1 className="mt-1 font-serif text-4xl font-extrabold uppercase tracking-[0.14em] md:text-6xl">
            Black Monarchy
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 border border-border px-3.5 py-1.5 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            Supabase: Preview Mode
          </span>
          <Link
            to="/"
            className="press border border-border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-secondary"
          >
            View Store
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex gap-2 border-b border-border">
        {(["overview", "products", "orders", "settings"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`press px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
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
              <span className="mt-1 block text-xs text-muted-foreground">Across test orders</span>
            </div>
            <div className="border border-border p-6">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Active Products</p>
              <p className="mt-2 font-serif text-3xl font-bold">{products.length}</p>
              <span className="mt-1 block text-xs text-muted-foreground">In Exodus catalog</span>
            </div>
            <div className="border border-border p-6">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Orders Processed</p>
              <p className="mt-2 font-serif text-3xl font-bold">{orders.length}</p>
              <span className="mt-1 block text-xs text-muted-foreground">Via PayFast sandbox</span>
            </div>
            <div className="border border-border p-6">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Average Order Value</p>
              <p className="mt-2 font-serif text-3xl font-bold">{rand(totalRevenue / orders.length)}</p>
              <span className="mt-1 block text-xs text-muted-foreground">ZAR / checkout</span>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-bold uppercase tracking-wider">Recent Orders</h2>
            <div className="mt-4 overflow-x-auto border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Fulfillment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-secondary/20">
                      <td className="p-4 font-mono font-medium">{o.id}</td>
                      <td className="p-4">
                        <p className="font-medium">{o.customer}</p>
                        <p className="text-[10px] text-muted-foreground">{o.email}</p>
                      </td>
                      <td className="p-4 text-muted-foreground">{o.items}</td>
                      <td className="p-4 font-semibold">{rand(o.total)}</td>
                      <td className="p-4">
                        <span className="border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {o.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="border border-border px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                          {o.fulfillment}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {tab === "products" && (
        <div className="mt-10">
          <div className="flex items-center justify-between pb-4">
            <h2 className="font-serif text-2xl font-bold uppercase tracking-wider">Catalogue Items</h2>
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="press border border-foreground bg-foreground px-4 py-2 text-xs font-semibold uppercase tracking-wider text-background"
            >
              {isAdding ? "Close Form" : "+ Add Product"}
            </button>
          </div>

          {/* Add Product Form */}
          {isAdding && (
            <form onSubmit={handleAddProduct} className="mb-8 border border-border bg-secondary/20 p-6">
              <h3 className="font-serif text-lg font-bold uppercase tracking-wider">New Product</h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Monarchy Wool Coat"
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Price (ZAR)</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="950"
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CategorySlug)}
                    className="mt-1 w-full border border-border bg-background p-2.5 text-xs text-foreground"
                  >
                    <option value="mens">Men's wear</option>
                    <option value="womens">Women's wear</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="press mt-4 border border-foreground bg-foreground px-5 py-2 text-xs font-semibold uppercase tracking-wider text-background"
              >
                Save Product
              </button>
            </form>
          )}

          <div className="overflow-x-auto border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Sizes</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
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
                          <p className="text-[10px] text-muted-foreground font-mono">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 uppercase text-[10px] tracking-wider text-muted-foreground">{p.category_id}</td>
                    <td className="p-4 font-semibold">{rand(p.price)}</td>
                    <td className="p-4 text-muted-foreground">{p.sizes?.join(", ") || "One Size"}</td>
                    <td className="p-4 text-right">
                      <Link to="/products/$slug" params={{ slug: p.slug }} className="press text-xs underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS */}
      {tab === "orders" && (
        <div className="mt-10">
          <h2 className="font-serif text-2xl font-bold uppercase tracking-wider">All Orders</h2>
          <div className="mt-4 overflow-x-auto border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-secondary/20">
                    <td className="p-4 text-muted-foreground">{o.date}</td>
                    <td className="p-4 font-mono font-medium">{o.id}</td>
                    <td className="p-4">
                      <p className="font-medium">{o.customer}</p>
                      <p className="text-[10px] text-muted-foreground">{o.email}</p>
                    </td>
                    <td className="p-4 text-muted-foreground">{o.items}</td>
                    <td className="p-4 font-semibold">{rand(o.total)}</td>
                    <td className="p-4">
                      <span className="border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS & SUPABASE */}
      {tab === "settings" && (
        <div className="mt-10 max-w-2xl space-y-8">
          <div className="border border-border p-6">
            <h3 className="font-serif text-lg font-bold uppercase tracking-wider">Supabase Connection</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              To connect your database, open <strong>Project Settings</strong> in the top toolbar &rarr;{" "}
              <strong>General</strong> &rarr; <strong>External Supabase</strong>, and click <strong>Connect</strong>.
            </p>
            <div className="mt-4 border border-border bg-secondary/30 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider">Current Status: Preview Mode</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Using local preview catalogue and sandbox orders. Once connected, changes sync directly to your PostgreSQL database.
              </p>
            </div>
          </div>

          <div className="border border-border p-6">
            <h3 className="font-serif text-lg font-bold uppercase tracking-wider">PayFast Payment Gateway</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              PayFast is configured in <strong>Sandbox Mode</strong>. Test transactions can be completed without real bank cards.
            </p>
            <div className="mt-4 space-y-2 font-mono text-xs text-muted-foreground">
              <p>Sandbox URL: https://sandbox.payfast.co.za/eng/process</p>
              <p>Test Merchant ID: 10000100</p>
              <p>Test Merchant Key: 46f0cd694581a</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

