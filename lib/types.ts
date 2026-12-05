// lib/types.ts
export type Art =
  | "headphones"
  | "backpack"
  | "keyboard"
  | "bottle"
  | "lamp"
  | "speaker"
  | "watch"
  | "camera";
export interface Category {
  id: string;
  name: string;
  icon: string;
}
export interface Variant {
  id: string;
  name: string;
  color: string;
  stock: number;
}
export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  rating: number;
  reviewCount: number;
  badge: string;
  art: Art;
  tint: string;
  description: string;
  specs: Record<string, string>;
  variants: Variant[];
}
export interface Review {
  product: string;
  name: string;
  stars: number;
  text: string;
}
export interface ShippingMethod {
  id: string;
  name: string;
  eta: string;
  price: number;
}
export interface CartItem {
  product: string;
  variant: string;
  qty: number;
}
export interface OrderItem extends CartItem {
  name: string;
  option: string;
  price: number;
}
export type OrderStatus =
  "Confirmed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
export interface Order {
  id: string;
  date: string;
  status: OrderStatus;
  method: string;
  shipping: number;
  items: OrderItem[];
  demo: boolean;
  customerId?: string;
}
export interface CatalogData {
  categories: Category[];
  products: Product[];
  reviews: Review[];
  shipping: ShippingMethod[];
  sampleOrders: Order[];
}
