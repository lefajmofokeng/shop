export interface Shop {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  createdAt: number;
  subscriptionStatus: "trialing" | "active" | "past_due" | "cancelled";
  trialEndsAt: number;
  payfastToken?: string;
  logoUrl?: string;
  businessType?: string;
  description?: string;
  location?: string;
  shopCategory: string;
  sellerType: "individual" | "business";
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  brand: string;
  category: "phone" | "accessory" | "electronics" | "laptop" | "furniture" | "home" | "beauty" | "other";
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

export interface WishlistItem {
  productId: string;
  shopId: string;
  addedAt: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number; // cents, price at time of purchase
  quantity: number;
}

export interface Order {
  id: string;
  shopId: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number; // cents
  status: "pending" | "paid" | "fulfilled";
  createdAt: number;
  paymentRef?: string; // PayFast's payment ID, once paid
}

export interface AdApplication {
  id: string;
  businessName: string;
  contactEmail: string;
  contactName: string;
  description: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  linkUrl: string;
  status: "pending" | "approved" | "rejected" | "active";
  createdAt: number;
}