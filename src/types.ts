export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  status: "active" | "inactive";
  shopifyId?: string;
  category: string;
  supplier: string;
  weight: number;
  dailySales: number;
}

export interface Campaign {
  id: string;
  name: string;
  platform: "google" | "meta";
  status: "active" | "paused" | "ended";
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  startDate: string;
  endDate?: string;
}

export interface Order {
  id: string;
  shopifyOrderId?: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  quantity: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  date: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  fulfillmentStatus: "unfulfilled" | "partial" | "fulfilled";
  trackingNumber?: string;
  source: "shopify" | "manual";
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  totalOrders: number;
  totalSpent: number;
  firstOrderDate: string;
  lastOrderDate: string;
  status: "new" | "returning" | "vip";
}

export interface TrafficSource {
  id: string;
  date: string;
  channel: "organic" | "paid" | "social" | "direct" | "email" | "referral";
  visits: number;
  orders: number;
  revenue: number;
  bounceRate: number;
  avgSessionDuration: number;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  date: string;
  type: "in" | "out" | "adjustment";
  quantity: number;
  reason: string;
}

export interface DailyMetric {
  date: string;
  revenue: number;
  orders: number;
  adSpend: number;
  visitors: number;
  conversionRate: number;
}

export interface IntegrationStatus {
  connected: boolean;
  lastSync?: string;
  shopify?: { shop: string; apiKey: string };
  googleAds?: { customerId: string; refreshToken: string };
  metaAds?: { adAccountId: string; accessToken: string };
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  adSpend: number;
  roas: number;
  avgOrderValue: number;
  conversionRate: number;
}
