import { useSyncExternalStore } from "react";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  size?: string;
  qty: number;
  image?: string;
  slug?: string;
};

const KEY = "bm-cart";
let items: CartItem[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    items = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartItem[];
  } catch {
    items = [];
  }
}
function save(next: CartItem[]) {
  items = next;
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

export const cartCount = (list: CartItem[]) => list.reduce((n, i) => n + i.qty, 0);
export const cartTotal = (list: CartItem[]) => list.reduce((n, i) => n + i.qty * i.price, 0);

export function addToCart(item: Omit<CartItem, "qty">) {
  load();
  const found = items.find((i) => i.id === item.id && i.size === item.size);
  save(
    found
      ? items.map((i) => (i === found ? { ...i, qty: i.qty + 1 } : i))
      : [...items, { ...item, qty: 1 }],
  );
}
export function removeFromCart(id: string, size?: string) {
  load();
  save(items.filter((i) => !(i.id === id && i.size === size)));
}

const EMPTY: CartItem[] = [];
export function useCart() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      load();
      return items;
    },
    () => EMPTY,
  );
}

