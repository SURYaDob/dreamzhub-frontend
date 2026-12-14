<div align="center">

# DreamzHub — Dropshipping Analytics Dashboard

**A business intelligence dashboard for a dropshipping store.**<br>
Track revenue, ad spend, orders, stock and profit in one place.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![MUI](https://img.shields.io/badge/MUI-6-007FFF?style=flat-square&logo=mui&logoColor=white)](https://mui.com)
[![Recharts](https://img.shields.io/badge/Recharts-3-FF6B6B?style=flat-square&logo=chartdotjs&logoColor=white)](https://recharts.org)
[![Zustand](https://img.shields.io/badge/Zustand-5-764ABC?style=flat-square&logo=redux&logoColor=white)](https://zustand-demo.pmnd.rs)

[![Version](https://img.shields.io/badge/version-0.1.0-6366F1?style=flat-square)](#)
[![Status](https://img.shields.io/badge/status-active-10B981?style=flat-square)](#)
[![License](https://img.shields.io/badge/license-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white)](#license)
[![PRs](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square&logo=git&logoColor=white)](#)

</div>

---

<div align="center">
  <img src="docs/dashboard.png" alt="DreamzHub dashboard: KPI cards, revenue vs ad spend chart, order status donut and conversion trend" width="100%" />
</div>

---

## 📌 Overview

DreamzHub is a single-page dashboard for a small e-commerce (dropshipping)
business. It joins the numbers that usually live in different tools: store
orders, ad campaigns, traffic channels, stock and costs. All figures come from
one central store, so a change in an order updates the dashboard, the stock
count and the profit report.

The app runs fully in the browser. It is a **frontend demo**: data is stored in
`localStorage` with seeded sample data, and the ad/store integrations are
placeholder screens, not live API connections.

---

## 💡 Features

### 📊 Dashboard
- Four KPI cards with sparklines: revenue, ad spend, ad clicks, customers
- Revenue vs. ad spend line chart, visitors vs. orders area chart
- Order status pie chart and conversion-rate trend
- Top products, recent orders and active campaigns with ROAS
- Low-stock warning list
- Date-range filter and Excel export

### 🛍️ Commerce
- **Products** — add, delete, search, import and export (`.xlsx`, `.xls`, `.csv`)
- **Orders** — order list with payment/fulfillment status, tracking numbers,
  add order, Excel import and export
- **Customers** — order-derived totals, spend and segments (new, returning, VIP)

### 📣 Marketing
- **Campaigns** — Google and Meta campaigns with budget, spend, impressions,
  clicks, conversions, revenue and ROAS
- **Traffic Sources** — six channels (organic, paid, social, direct, email,
  referral) with visits, orders, bounce rate and session duration

### 🧮 Operations
- **Profit & Loss** — revenue, COGS, shipping, ad spend, gross and net margin,
  margin by product, Excel export
- **Inventory** — stock on hand, inbound/outbound/adjustment movements,
  low-stock alerts and movement history

### ⚙️ Settings & Data
- Dark and light theme with selectable accent colors
- Full data backup and restore as JSON (validated on import)
- Export all tables as separate Excel files
- Reset demo data to the seed set
- **Integrations** screen for Shopify, Google Ads and Meta Ads (UI placeholder)

### ⚡ Engineering
- Lazy-loaded routes with a skeleton fallback
- On-demand `xlsx` loading, so the spreadsheet library is not in the first load
- Manual vendor chunks (React, MUI, charts, xlsx) for better caching
- Gzip and Brotli compression, terser minification, console output dropped
- Responsive layout with a collapsible drawer on small screens

---

## 🧰 Tech Stack

| Layer | Tool |
| --- | --- |
| ![React](https://img.shields.io/badge/-React_19-61DAFB?style=flat-square&logo=react&logoColor=black) | UI library |
| ![TypeScript](https://img.shields.io/badge/-TypeScript_5.7-3178C6?style=flat-square&logo=typescript&logoColor=white) | Type safety |
| ![Vite](https://img.shields.io/badge/-Vite_6-646CFF?style=flat-square&logo=vite&logoColor=white) | Dev server and build |
| ![MUI](https://img.shields.io/badge/-MUI_6-007FFF?style=flat-square&logo=mui&logoColor=white) | Components, theme, icons |
| ![Recharts](https://img.shields.io/badge/-Recharts_3-FF6B6B?style=flat-square&logo=chartdotjs&logoColor=white) | Charts |
| ![Zustand](https://img.shields.io/badge/-Zustand_5-764ABC?style=flat-square&logo=redux&logoColor=white) | State, persisted to `localStorage` |
| ![React Router](https://img.shields.io/badge/-React_Router_7-CA4245?style=flat-square&logo=reactrouter&logoColor=white) | Routing |
| ![SheetJS](https://img.shields.io/badge/-SheetJS-1D6F42?style=flat-square&logo=microsoftexcel&logoColor=white) | Excel import and export |

---

## 🚀 Getting Started

**Requirements:** Node.js 18 or newer and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open the URL that Vite prints (by default `http://localhost:5173`).

### 📦 Build for production

```bash
npm run build     # type-check and bundle into dist/
npm run preview   # serve the production build locally
```

---

## 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run start` | Start the dev server and open the browser |
| `npm run build` | Type-check with `tsc -b` and build with Vite |
| `npm run preview` | Serve the built `dist/` folder |

---

## 🔧 Configuration

Copy `.env.example` to `.env` only when the frontend calls an API from a
different origin:

```env
VITE_API_BASE_URL=https://api.dreamzhub.in/api
```

For local development you can leave it unset. The Vite dev server proxies
`/api` to `http://localhost:8080` (see `vite.config.ts`).

---

## 🗂️ Project Structure

```
dreamzhub-frontend/
├── src/
│   ├── components/          # DateRangeFilter, PageSkeleton, charts
│   ├── layout/              # App shell: sidebar, top bar, theme toggle
│   ├── pages/               # One file per route (10 pages)
│   ├── theme/               # Theme context, accent colors
│   ├── App.tsx              # Routes, lazy loading
│   ├── store.ts             # Zustand store, seed data, derived helpers
│   ├── excel.ts             # Lazy Excel import and export
│   └── types.ts             # Shared TypeScript types
├── index.html
├── vite.config.ts           # Proxy, compression, manual chunks
└── package.json
```

---

## 🗃️ Data Model

The store keeps eight collections: **products, campaigns, orders, customers,
traffic sources, inventory movements, daily metrics and integration status**.

Some values are calculated, not stored, so the data stays consistent:

- **Customer stats** — order count, spend, first/last order date and segment
  are derived from orders (cancelled orders excluded).
- **Stock on hand** — product opening stock plus inbound and adjustment
  movements, minus quantities sold through orders.
- **Profit** — COGS is derived from each product's cost and the sold quantity.

Seeded demo data covers 60 days of metrics and traffic, eight products, six
campaigns and fourteen orders. Dates are relative to today.

---

## ⚠️ Notes and Limits

- Data lives in the browser. Clearing site data resets the dashboard.
- The Integrations page stores keys locally and shows a connected state. It
  does not call the Shopify, Google Ads or Meta Ads APIs.
- Currency is Indian rupees (INR) and numbers use the `en-IN` format.

---

## 🗺️ Roadmap

- [ ] Real Shopify and ad-platform sync through a backend
- [ ] Saved date-range presets
- [ ] CSV column mapping on import
- [ ] Authentication and multi-store support

---

## 🤝 Contributing

Issues and pull requests are welcome. Fork the repo, create a branch, make your
change and open a PR.

---

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center">

Made with ❤️ for small e-commerce teams.

</div>
