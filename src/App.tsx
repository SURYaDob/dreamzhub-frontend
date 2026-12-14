import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./layout/Layout";
import PageSkeleton from "./components/PageSkeleton";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Products = lazy(() => import("./pages/Products"));
const Campaigns = lazy(() => import("./pages/Campaigns"));
const Orders = lazy(() => import("./pages/Orders"));
const Customers = lazy(() => import("./pages/Customers"));
const ProfitLoss = lazy(() => import("./pages/ProfitLoss"));
const TrafficSources = lazy(() => import("./pages/TrafficSources"));
const Inventory = lazy(() => import("./pages/Inventory"));
const Integrations = lazy(() => import("./pages/Integrations"));
const Settings = lazy(() => import("./pages/Settings"));

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<SuspenseWrapper><Dashboard /></SuspenseWrapper>} />
          <Route path="/products" element={<SuspenseWrapper><Products /></SuspenseWrapper>} />
          <Route path="/campaigns" element={<SuspenseWrapper><Campaigns /></SuspenseWrapper>} />
          <Route path="/orders" element={<SuspenseWrapper><Orders /></SuspenseWrapper>} />
          <Route path="/customers" element={<SuspenseWrapper><Customers /></SuspenseWrapper>} />
          <Route path="/profit-loss" element={<SuspenseWrapper><ProfitLoss /></SuspenseWrapper>} />
          <Route path="/traffic" element={<SuspenseWrapper><TrafficSources /></SuspenseWrapper>} />
          <Route path="/inventory" element={<SuspenseWrapper><Inventory /></SuspenseWrapper>} />
          <Route path="/integrations" element={<SuspenseWrapper><Integrations /></SuspenseWrapper>} />
          <Route path="/settings" element={<SuspenseWrapper><Settings /></SuspenseWrapper>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
