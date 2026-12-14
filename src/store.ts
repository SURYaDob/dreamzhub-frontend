import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Product,
  Campaign,
  Order,
  Customer,
  TrafficSource,
  InventoryMovement,
  DailyMetric,
  IntegrationStatus,
} from "./types";

export const STORAGE_KEY = "dreamzhub_data";

interface StoreData {
  products: Product[];
  campaigns: Campaign[];
  orders: Order[];
  customers: Customer[];
  trafficSources: TrafficSource[];
  inventoryMovements: InventoryMovement[];
  dailyMetrics: DailyMetric[];
  integrations: IntegrationStatus;
}

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

function generateDailyMetrics(): DailyMetric[] {
  const metrics: DailyMetric[] = [];
  for (let i = 59; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayOfWeek = d.getDay();
    const weekendFactor = dayOfWeek === 0 || dayOfWeek === 6 ? 0.7 : 1;
    const trendFactor = 1 + (60 - i) * 0.008;
    const baseRevenue = (8000 + Math.random() * 12000) * weekendFactor * trendFactor;
    const baseVisitors = Math.floor((300 + Math.random() * 400) * weekendFactor);
    const baseOrders = Math.floor(baseVisitors * (0.015 + Math.random() * 0.02));
    metrics.push({
      date: dateStr,
      revenue: Math.round(baseRevenue),
      orders: baseOrders,
      adSpend: Math.round(1500 + Math.random() * 2000),
      visitors: baseVisitors,
      conversionRate: baseOrders > 0 ? Number(((baseOrders / baseVisitors) * 100).toFixed(2)) : 0,
    });
  }
  return metrics;
}

function generateTrafficSources(): TrafficSource[] {
  const channels: TrafficSource["channel"][] = ["organic", "paid", "social", "direct", "email", "referral"];
  const sources: TrafficSource[] = [];
  for (let i = 59; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    for (const channel of channels) {
      const base = channel === "paid" ? 150 : channel === "organic" ? 120 : channel === "social" ? 80 : channel === "direct" ? 60 : channel === "email" ? 30 : 20;
      const visits = Math.floor(base + Math.random() * base * 0.5);
      const convRate = channel === "paid" ? 0.025 : channel === "email" ? 0.035 : 0.018;
      const orders = Math.floor(visits * convRate);
      sources.push({
        id: `ts-${dateStr}-${channel}`,
        date: dateStr,
        channel,
        visits,
        orders,
        revenue: orders * (500 + Math.random() * 700),
        bounceRate: 30 + Math.random() * 40,
        avgSessionDuration: 60 + Math.random() * 180,
      });
    }
  }
  return sources;
}

// Orders are seeded relative to *today* so they line up with dailyMetrics and
// the default date filters, instead of being hardcoded to a past month.
function recentDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
}

const seedOrders: Order[] = [
  { id: "ORD-001", shopifyOrderId: "SH-18401", customerName: "Priya Sharma", customerEmail: "priya@example.com", productId: "1", productName: "Adivasi Herbal Hair Oil", quantity: 2, subtotal: 1398, shippingCost: 40, total: 1438, date: recentDate(28), status: "delivered", fulfillmentStatus: "fulfilled", trackingNumber: "TRK-9283741", source: "shopify" },
  { id: "ORD-002", shopifyOrderId: "SH-18402", customerName: "Rahul Verma", customerEmail: "rahul@example.com", productId: "3", productName: "Wireless Earbuds Pro", quantity: 1, subtotal: 1299, shippingCost: 0, total: 1299, date: recentDate(26), status: "delivered", fulfillmentStatus: "fulfilled", trackingNumber: "TRK-7462819", source: "shopify" },
  { id: "ORD-003", shopifyOrderId: "SH-18403", customerName: "Ananya Patel", customerEmail: "ananya@example.com", productId: "2", productName: "Smart LED Strip Lights", quantity: 3, subtotal: 1497, shippingCost: 0, total: 1497, date: recentDate(24), status: "shipped", fulfillmentStatus: "fulfilled", trackingNumber: "TRK-3847562", source: "shopify" },
  { id: "ORD-004", customerName: "Vikram Singh", customerEmail: "vikram@example.com", productId: "1", productName: "Adivasi Herbal Hair Oil", quantity: 1, subtotal: 699, shippingCost: 40, total: 739, date: recentDate(22), status: "processing", fulfillmentStatus: "partial", source: "manual" },
  { id: "ORD-005", shopifyOrderId: "SH-18405", customerName: "Neha Gupta", customerEmail: "neha@example.com", productId: "3", productName: "Wireless Earbuds Pro", quantity: 1, subtotal: 1299, shippingCost: 0, total: 1299, date: recentDate(19), status: "pending", fulfillmentStatus: "unfulfilled", source: "shopify" },
  { id: "ORD-006", shopifyOrderId: "SH-18406", customerName: "Arjun Reddy", customerEmail: "arjun@example.com", productId: "5", productName: "USB-C Fast Charging Cable", quantity: 4, subtotal: 1196, shippingCost: 0, total: 1196, date: recentDate(17), status: "delivered", fulfillmentStatus: "fulfilled", trackingNumber: "TRK-1928374", source: "shopify" },
  { id: "ORD-007", shopifyOrderId: "SH-18407", customerName: "Sneha Iyer", customerEmail: "sneha@example.com", productId: "2", productName: "Smart LED Strip Lights", quantity: 1, subtotal: 499, shippingCost: 40, total: 539, date: recentDate(15), status: "cancelled", fulfillmentStatus: "unfulfilled", source: "shopify" },
  { id: "ORD-008", customerName: "Karthik Menon", customerEmail: "karthik@example.com", productId: "1", productName: "Adivasi Herbal Hair Oil", quantity: 3, subtotal: 2097, shippingCost: 0, total: 2097, date: recentDate(14), status: "shipped", fulfillmentStatus: "fulfilled", trackingNumber: "TRK-5738291", source: "manual" },
  { id: "ORD-009", shopifyOrderId: "SH-18409", customerName: "Deepa Nair", customerEmail: "deepa@example.com", productId: "3", productName: "Wireless Earbuds Pro", quantity: 2, subtotal: 2598, shippingCost: 0, total: 2598, date: recentDate(12), status: "processing", fulfillmentStatus: "partial", source: "shopify" },
  { id: "ORD-010", shopifyOrderId: "SH-18410", customerName: "Rohan Joshi", customerEmail: "rohan@example.com", productId: "5", productName: "USB-C Fast Charging Cable", quantity: 10, subtotal: 2990, shippingCost: 0, total: 2990, date: recentDate(9), status: "pending", fulfillmentStatus: "unfulfilled", source: "shopify" },
  { id: "ORD-011", shopifyOrderId: "SH-18411", customerName: "Meera Krishnan", customerEmail: "meera@example.com", productId: "6", productName: "Portable Phone Stand", quantity: 2, subtotal: 798, shippingCost: 0, total: 798, date: recentDate(7), status: "delivered", fulfillmentStatus: "fulfilled", trackingNumber: "TRK-4829103", source: "shopify" },
  { id: "ORD-012", shopifyOrderId: "SH-18412", customerName: "Aditya Bose", customerEmail: "aditya@example.com", productId: "8", productName: "Yoga Mat Premium", quantity: 1, subtotal: 799, shippingCost: 50, total: 849, date: recentDate(5), status: "shipped", fulfillmentStatus: "fulfilled", trackingNumber: "TRK-7361820", source: "shopify" },
  { id: "ORD-013", customerName: "Kavitha Rao", customerEmail: "kavitha@example.com", productId: "7", productName: "Aroma Diffuser Lamp", quantity: 1, subtotal: 1199, shippingCost: 0, total: 1199, date: recentDate(3), status: "processing", fulfillmentStatus: "partial", source: "manual" },
  { id: "ORD-014", shopifyOrderId: "SH-18414", customerName: "Priya Sharma", customerEmail: "priya@example.com", productId: "5", productName: "USB-C Fast Charging Cable", quantity: 6, subtotal: 1794, shippingCost: 0, total: 1794, date: recentDate(1), status: "pending", fulfillmentStatus: "unfulfilled", source: "shopify" },
];

const seedCustomers: Customer[] = [
  { id: "CUST-001", name: "Priya Sharma", email: "priya@example.com", phone: "+91-9876543210", city: "Mumbai", state: "Maharashtra", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-002", name: "Rahul Verma", email: "rahul@example.com", phone: "+91-9876543211", city: "Delhi", state: "Delhi", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-003", name: "Ananya Patel", email: "ananya@example.com", phone: "+91-9876543212", city: "Ahmedabad", state: "Gujarat", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-004", name: "Vikram Singh", email: "vikram@example.com", phone: "+91-9876543213", city: "Jaipur", state: "Rajasthan", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-005", name: "Neha Gupta", email: "neha@example.com", phone: "+91-9876543214", city: "Bangalore", state: "Karnataka", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-006", name: "Arjun Reddy", email: "arjun@example.com", phone: "+91-9876543215", city: "Hyderabad", state: "Telangana", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-007", name: "Sneha Iyer", email: "sneha@example.com", phone: "+91-9876543216", city: "Chennai", state: "Tamil Nadu", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-008", name: "Karthik Menon", email: "karthik@example.com", phone: "+91-9876543217", city: "Kochi", state: "Kerala", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-009", name: "Deepa Nair", email: "deepa@example.com", phone: "+91-9876543218", city: "Pune", state: "Maharashtra", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-010", name: "Rohan Joshi", email: "rohan@example.com", phone: "+91-9876543219", city: "Mumbai", state: "Maharashtra", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-011", name: "Meera Krishnan", email: "meera@example.com", phone: "+91-9876543220", city: "Bangalore", state: "Karnataka", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-012", name: "Aditya Bose", email: "aditya@example.com", phone: "+91-9876543221", city: "Kolkata", state: "West Bengal", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
  { id: "CUST-013", name: "Kavitha Rao", email: "kavitha@example.com", phone: "+91-9876543222", city: "Mumbai", state: "Maharashtra", totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" },
];

const defaults: StoreData = {
  products: [
    { id: "1", name: "Adivasi Herbal Hair Oil", sku: "DH-HO-001", price: 699, cost: 210, stock: 150, status: "active", shopifyId: "SH-101", category: "Beauty", supplier: "Adivasi Wellness", weight: 200, dailySales: 8 },
    { id: "2", name: "Smart LED Strip Lights", sku: "DH-LS-002", price: 499, cost: 145, stock: 320, status: "active", shopifyId: "SH-102", category: "Electronics", supplier: "Shenzhen TechCo", weight: 150, dailySales: 5 },
    { id: "3", name: "Wireless Earbuds Pro", sku: "DH-WE-003", price: 1299, cost: 380, stock: 85, status: "active", shopifyId: "SH-103", category: "Electronics", supplier: "AudioMax Ltd", weight: 80, dailySales: 3 },
    { id: "4", name: "Minimalist Wall Clock", sku: "DH-WC-004", price: 899, cost: 260, stock: 0, status: "inactive", shopifyId: "SH-104", category: "Home Decor", supplier: "CraftHouse India", weight: 500, dailySales: 0 },
    { id: "5", name: "USB-C Fast Charging Cable", sku: "DH-UC-005", price: 299, cost: 65, stock: 500, status: "active", category: "Accessories", supplier: "CableTech Shenzhen", weight: 30, dailySales: 12 },
    { id: "6", name: "Portable Phone Stand", sku: "DH-PS-006", price: 399, cost: 95, stock: 180, status: "active", category: "Accessories", supplier: "CableTech Shenzhen", weight: 120, dailySales: 4 },
    { id: "7", name: "Aroma Diffuser Lamp", sku: "DH-AD-007", price: 1199, cost: 340, stock: 45, status: "active", category: "Home Decor", supplier: "CraftHouse India", weight: 350, dailySales: 2 },
    { id: "8", name: "Yoga Mat Premium", sku: "DH-YM-008", price: 799, cost: 220, stock: 200, status: "active", category: "Fitness", supplier: "FitGear India", weight: 1200, dailySales: 3 },
  ],
  campaigns: [
    { id: "1", name: "Hair Oil - Google Search", platform: "google", status: "active", budget: 5000, spent: 3200, impressions: 45000, clicks: 1800, conversions: 72, revenue: 50328, startDate: "2026-08-01" },
    { id: "2", name: "Earbuds - Meta Carousel", platform: "meta", status: "active", budget: 8000, spent: 5100, impressions: 120000, clicks: 4200, conversions: 95, revenue: 123405, startDate: "2026-08-05" },
    { id: "3", name: "LED Lights - Google Shopping", platform: "google", status: "paused", budget: 3000, spent: 1800, impressions: 30000, clicks: 900, conversions: 30, revenue: 14970, startDate: "2026-07-20", endDate: "2026-08-15" },
    { id: "4", name: "Summer Sale - Meta Retargeting", platform: "meta", status: "ended", budget: 6000, spent: 6000, impressions: 200000, clicks: 7500, conversions: 180, revenue: 161820, startDate: "2026-06-01", endDate: "2026-07-31" },
    { id: "5", name: "Cable Bundle - Google Search", platform: "google", status: "active", budget: 2500, spent: 1600, impressions: 25000, clicks: 1100, conversions: 55, revenue: 16445, startDate: "2026-08-10" },
    { id: "6", name: "Yoga Mat - Meta Video", platform: "meta", status: "active", budget: 4000, spent: 2800, impressions: 90000, clicks: 3100, conversions: 42, revenue: 33558, startDate: "2026-08-12" },
  ],
  orders: seedOrders,
  customers: seedCustomers,
  trafficSources: generateTrafficSources(),
  inventoryMovements: [
    { id: "INV-001", productId: "1", date: "2026-08-01", type: "in", quantity: 200, reason: "Supplier restock" },
    { id: "INV-002", productId: "1", date: "2026-08-01", type: "out", quantity: 8, reason: "Orders fulfilled" },
    { id: "INV-003", productId: "2", date: "2026-08-02", type: "in", quantity: 100, reason: "Supplier restock" },
    { id: "INV-004", productId: "3", date: "2026-08-03", type: "out", quantity: 3, reason: "Orders fulfilled" },
    { id: "INV-005", productId: "5", date: "2026-08-04", type: "in", quantity: 500, reason: "Bulk order from supplier" },
    { id: "INV-006", productId: "1", date: "2026-08-05", type: "out", quantity: 12, reason: "Orders fulfilled" },
    { id: "INV-007", productId: "2", date: "2026-08-06", type: "out", quantity: 5, reason: "Orders fulfilled" },
    { id: "INV-008", productId: "6", date: "2026-08-07", type: "in", quantity: 200, reason: "Supplier restock" },
    { id: "INV-009", productId: "3", date: "2026-08-08", type: "out", quantity: 4, reason: "Orders fulfilled" },
    { id: "INV-010", productId: "8", date: "2026-08-10", type: "in", quantity: 100, reason: "Supplier restock" },
    { id: "INV-011", productId: "5", date: "2026-08-12", type: "out", quantity: 15, reason: "Orders fulfilled" },
    { id: "INV-012", productId: "7", date: "2026-08-15", type: "in", quantity: 50, reason: "Supplier restock" },
    { id: "INV-013", productId: "1", date: "2026-08-18", type: "adjustment", quantity: -5, reason: "Damaged in transit" },
    { id: "INV-014", productId: "4", date: "2026-08-20", type: "adjustment", quantity: -10, reason: "Expired stock removed" },
  ],
  dailyMetrics: generateDailyMetrics(),
  integrations: {
    connected: false,
    shopify: undefined,
    googleAds: undefined,
    metaAds: undefined,
  },
};

// ---------------------------------------------------------------------------
// Derived data (pure helpers)
// ---------------------------------------------------------------------------

export function genId(prefix: string): string {
  const cryptoObj = typeof crypto !== "undefined" ? crypto : undefined;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return `${prefix}-${cryptoObj.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Orders that count towards revenue/stock/customer stats (cancelled excluded). */
export function countableOrders(orders: Order[]): Order[] {
  return orders.filter((o) => o.status !== "cancelled");
}

/**
 * Derive per-customer stats from orders, keyed by email.
 * The stored Customer fields (totalOrders, totalSpent, dates, status) are
 * treated as seeds only — orders are the source of truth.
 */
export function deriveCustomerStats(orders: Order[]): Map<string, {
  totalOrders: number;
  totalSpent: number;
  firstOrderDate: string;
  lastOrderDate: string;
  status: Customer["status"];
}> {
  const stats = new Map<string, {
    totalOrders: number;
    totalSpent: number;
    firstOrderDate: string;
    lastOrderDate: string;
    status: Customer["status"];
  }>();
  for (const o of countableOrders(orders)) {
    const key = o.customerEmail.toLowerCase();
    const s = stats.get(key) || { totalOrders: 0, totalSpent: 0, firstOrderDate: o.date, lastOrderDate: o.date, status: "new" as const };
    s.totalOrders += 1;
    s.totalSpent += o.total;
    if (o.date < s.firstOrderDate) s.firstOrderDate = o.date;
    if (o.date > s.lastOrderDate) s.lastOrderDate = o.date;
    stats.set(key, s);
  }
  for (const s of stats.values()) {
    s.status = s.totalOrders >= 5 ? "vip" : s.totalOrders >= 2 ? "returning" : "new";
  }
  return stats;
}

/** Customers enriched with order-derived stats. */
export function deriveCustomers(customers: Customer[], orders: Order[]): Customer[] {
  const stats = deriveCustomerStats(orders);
  return customers.map((c) => {
    const s = stats.get(c.email.toLowerCase());
    return s ? { ...c, ...s } : { ...c, totalOrders: 0, totalSpent: 0, firstOrderDate: "", lastOrderDate: "", status: "new" as const };
  });
}

/**
 * On-hand stock derived from data: opening stock (product.stock) plus inbound
 * and adjustment movements minus the quantity sold via non-cancelled orders.
 * Legacy "out" movements are intentionally ignored — order outflow is derived
 * from the orders table itself, so counting both would double-subtract.
 */
export function deriveStock(
  products: Product[],
  orders: Order[],
  movements: InventoryMovement[]
): Product[] {
  const sold = new Map<string, number>();
  for (const o of countableOrders(orders)) {
    if (!o.productId) continue;
    sold.set(o.productId, (sold.get(o.productId) || 0) + o.quantity);
  }
  const flow = new Map<string, number>();
  for (const m of movements) {
    if (m.type === "out") continue; // derived from orders instead
    flow.set(m.productId, (flow.get(m.productId) || 0) + m.quantity);
  }
  return products.map((p) => ({
    ...p,
    stock: Math.max(0, p.stock + (flow.get(p.id) || 0) - (sold.get(p.id) || 0)),
  }));
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface StoreActions {
  setProducts: (products: Product[]) => void;
  addProduct: (product: Omit<Product, "id">) => void;
  deleteProduct: (id: string) => void;
  setCampaigns: (campaigns: Campaign[]) => void;
  addCampaign: (campaign: Omit<Campaign, "id">) => void;
  deleteCampaign: (id: string) => void;
  setOrders: (orders: Order[]) => void;
  addOrder: (order: Omit<Order, "id">) => void;
  deleteOrder: (id: string) => void;
  importOrders: (orders: Order[]) => void;
  setCustomers: (customers: Customer[]) => void;
  setTrafficSources: (sources: TrafficSource[]) => void;
  setInventoryMovements: (movements: InventoryMovement[]) => void;
  setIntegrations: (integrations: IntegrationStatus) => void;
  importAll: (data: Partial<StoreData>) => void;
  reset: () => void;
}

export type AppStore = StoreData & StoreActions;

// localStorage can throw (quota exceeded, privacy mode); don't let that crash
// the app or swallow the user's action.
const safeStorage = {
  getItem: (name: string): string | null => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Storage full or unavailable — keep running from memory.
    }
  },
  removeItem: (name: string): void => {
    try {
      localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...defaults,

      setProducts: (products) => set({ products }),
      addProduct: (product) => set((s) => ({ products: [...s.products, { ...product, id: genId("prod") }] })),
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),

      setCampaigns: (campaigns) => set({ campaigns }),
      addCampaign: (campaign) => set((s) => ({ campaigns: [...s.campaigns, { ...campaign, id: genId("cmp") }] })),
      deleteCampaign: (id) => set((s) => ({ campaigns: s.campaigns.filter((c) => c.id !== id) })),

      setOrders: (orders) => set({ orders }),

      // Adding an order also upserts the customer record so the master list
      // stays in sync; stock stays untouched because it is derived from orders.
      addOrder: (order) => {
        const id = genId("ORD");
        set((s) => ({
          orders: [...s.orders, { ...order, id }],
          customers: upsertCustomer(s.customers, order),
        }));
      },

      deleteOrder: (id) => set((s) => ({ orders: s.orders.filter((o) => o.id !== id) })),

      importOrders: (orders) =>
        set((s) => {
          let customers = s.customers;
          for (const o of orders) {
            customers = upsertCustomer(customers, o);
          }
          return { orders: [...s.orders, ...orders], customers };
        }),

      setCustomers: (customers) => set({ customers }),
      setTrafficSources: (trafficSources) => set({ trafficSources }),
      setInventoryMovements: (inventoryMovements) => set({ inventoryMovements }),
      setIntegrations: (integrations) => set({ integrations }),

      importAll: (data) =>
        set(() => ({
          products: data.products ?? get().products,
          campaigns: data.campaigns ?? get().campaigns,
          orders: data.orders ?? get().orders,
          customers: data.customers ?? get().customers,
          trafficSources: data.trafficSources ?? get().trafficSources,
          inventoryMovements: data.inventoryMovements ?? get().inventoryMovements,
          dailyMetrics: data.dailyMetrics ?? get().dailyMetrics,
          integrations: data.integrations ?? get().integrations,
        })),

      reset: () => set(() => ({ ...defaults })),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      version: 1,
    }
  )
);

/** Merge an order's customer into the master list (match by email, create if new). */
function upsertCustomer(customers: Customer[], order: Omit<Order, "id">): Customer[] {
  const key = order.customerEmail.trim().toLowerCase();
  if (!key) return customers;
  const idx = customers.findIndex((c) => c.email.toLowerCase() === key);
  if (idx >= 0) return customers; // stats are derived from orders; nothing to change
  const customer: Customer = {
    id: genId("CUST"),
    name: order.customerName || key,
    email: order.customerEmail,
    phone: "",
    city: "",
    state: "",
    totalOrders: 0,
    totalSpent: 0,
    firstOrderDate: order.date,
    lastOrderDate: order.date,
    status: "new",
  };
  return [...customers, customer];
}

/** Convenience for non-React access (e.g. export handlers). */
export const getSnapshot = (): StoreData => {
  const s = useAppStore.getState();
  return {
    products: s.products,
    campaigns: s.campaigns,
    orders: s.orders,
    customers: s.customers,
    trafficSources: s.trafficSources,
    inventoryMovements: s.inventoryMovements,
    dailyMetrics: s.dailyMetrics,
    integrations: s.integrations,
  };
};
