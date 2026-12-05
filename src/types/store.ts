export type Category = "gpu" | "keyboard" | "mouse" | "monitor";
export type CategoryFilter = Category | "all";
export type SortKey = "featured" | "price-asc" | "price-desc" | "newest";
export type Accent = "volt" | "deep" | "ultra";
export type ProductBadge = "new" | "low-stock" | "flagship";

export interface Product {
  id: string;
  category: Category;
  brand: string;
  name: string;
  price: number;
  accent: Accent;
  specs: readonly string[];
  badge?: ProductBadge;
  featured: boolean;
  /** ISO date */
  releasedAt: string;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface CartTotals {
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
}
