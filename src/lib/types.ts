export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  createdAt: number;
  subscriptionStatus: "active" | "trialing" | "past_due" | "cancelled";
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  brand: string;
  category: "phone" | "accessory";
  description: string;
  basePrice: number;
  images: string[];
  specs: Record<string, string>;
  inStock: boolean;
  createdAt: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  attributes: Record<string, string>;
  price: number;
  stockCount: number;
}