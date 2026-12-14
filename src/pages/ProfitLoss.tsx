import { useMemo, useState } from "react";
import { Box, Typography, Grid, Card, CardContent, Divider, Button } from "@mui/material";
import { FileDownload } from "@mui/icons-material";
import { useAppStore } from "../store";
import { exportToExcel } from "../excel";
import DateRangeFilter, { isInDateRange, type DateRange } from "../components/DateRangeFilter";
import { ChartCard, StatusPieChart } from "../components/charts/Charts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";

function MetricRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", py: 1, borderBottom: "1px solid", borderColor: "divider" }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="body2" fontWeight={600} color={color}>{value}</Typography>
    </Box>
  );
}

export default function ProfitLoss() {
  const [dateRange, setDateRange] = useState<DateRange>({ from: "", to: "" });
  const products = useAppStore((s) => s.products);
  const campaigns = useAppStore((s) => s.campaigns);
  const orders = useAppStore((s) => s.orders);
  const dailyMetrics = useAppStore((s) => s.dailyMetrics);

  const filteredOrders = useMemo(() => orders.filter((o) => isInDateRange(o.date, dateRange) && o.status !== "cancelled"), [orders, dateRange]);
  const filteredCampaigns = useMemo(() => campaigns.filter((c) => isInDateRange(c.startDate, dateRange)), [campaigns, dateRange]);

  const totals = useMemo(() => {
    const revenue = filteredOrders.reduce((s, o) => s + o.total, 0);
    const cogs = filteredOrders.reduce((s, o) => {
      const product = products.find((p) => p.id === o.productId);
      return s + (product ? product.cost * o.quantity : 0);
    }, 0);
    const shipping = filteredOrders.reduce((s, o) => s + o.shippingCost, 0);
    const adSpend = filteredCampaigns.reduce((s, c) => s + c.spent, 0);
    const grossProfit = revenue - cogs;
    const grossMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0;
    const netProfit = grossProfit - shipping - adSpend;
    const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
    const avgOrderValue = filteredOrders.length > 0 ? revenue / filteredOrders.length : 0;
    const avgOrderCost = filteredOrders.length > 0 ? cogs / filteredOrders.length : 0;
    return { revenue, cogs, shipping, adSpend, grossProfit, grossMargin, netProfit, netMargin, avgOrderValue, avgOrderCost };
  }, [filteredOrders, filteredCampaigns, products]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, { revenue: number; cost: number; orders: number }> = {};
    filteredOrders.forEach((o) => {
      const product = products.find((p) => p.id === o.productId);
      const cat = product?.category || "Unknown";
      if (!map[cat]) map[cat] = { revenue: 0, cost: 0, orders: 0 };
      map[cat].revenue += o.total;
      map[cat].cost += product ? product.cost * o.quantity : 0;
      map[cat].orders += o.quantity;
    });
    return Object.entries(map).map(([name, d]) => ({
      name, revenue: d.revenue, cost: d.cost, profit: d.revenue - d.cost, margin: d.revenue > 0 ? ((d.revenue - d.cost) / d.revenue * 100) : 0,
    }));
  }, [filteredOrders, products]);

  const marginByProduct = useMemo(() => {
    const map: Record<string, { name: string; margin: number; revenue: number }> = {};
    filteredOrders.forEach((o) => {
      const product = products.find((p) => p.id === o.productId);
      if (!product) return;
      if (!map[o.productId]) {
        map[o.productId] = { name: product.name.slice(0, 20), margin: 0, revenue: 0 };
      }
      map[o.productId].revenue += o.total;
      map[o.productId].margin += (product.price - product.cost) * o.quantity;
    });
    return Object.values(map).map((d) => ({ ...d, marginPct: d.revenue > 0 ? (d.margin / d.revenue * 100) : 0 })).sort((a, b) => b.marginPct - a.marginPct);
  }, [filteredOrders, products]);

  const dailyProfit = useMemo(() => {
    const map: Record<string, { revenue: number; adSpend: number }> = {};
    dailyMetrics.forEach((m) => {
      map[m.date] = { revenue: m.revenue, adSpend: m.adSpend };
    });
    const orderTotals: Record<string, number> = {};
    filteredOrders.forEach((o) => {
      orderTotals[o.date] = (orderTotals[o.date] || 0) + o.total;
    });
    return Object.entries(map).map(([date, d]) => ({
      date,
      revenue: orderTotals[date] || d.revenue,
      adSpend: d.adSpend,
      profit: (orderTotals[date] || d.revenue) - d.adSpend,
    }));
  }, [dailyMetrics, filteredOrders]);

  const spendBreakdown = useMemo(() => [
    { name: "COGS", value: totals.cogs },
    { name: "Ad Spend", value: totals.adSpend },
    { name: "Shipping", value: totals.shipping },
  ].filter((d) => d.value > 0), [totals]);

  const handleExport = () => {
    exportToExcel([
      { Metric: "Revenue", Value: totals.revenue },
      { Metric: "Cost of Goods Sold", Value: totals.cogs },
      { Metric: "Gross Profit", Value: totals.grossProfit },
      { Metric: "Gross Margin", Value: `${totals.grossMargin.toFixed(1)}%` },
      { Metric: "Shipping Costs", Value: totals.shipping },
      { Metric: "Ad Spend", Value: totals.adSpend },
      { Metric: "Net Profit", Value: totals.netProfit },
      { Metric: "Net Margin", Value: `${totals.netMargin.toFixed(1)}%` },
    ], "dreamzhub_profit_loss");
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Profit & Loss</Typography>
          <Typography variant="body2" color="text.secondary">Revenue, costs, and margin analysis</Typography>
        </Box>
        <Button variant="outlined" size="small" startIcon={<FileDownload />} onClick={handleExport}>Export P&L</Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Income Statement</Typography>
              <Divider sx={{ mb: 1 }} />
              <MetricRow label="Revenue" value={`Rs. ${totals.revenue.toLocaleString("en-IN")}`} color="success.main" />
              <MetricRow label="Cost of Goods Sold" value={`Rs. ${totals.cogs.toLocaleString("en-IN")}`} color="error.main" />
              <MetricRow label="Gross Profit" value={`Rs. ${totals.grossProfit.toLocaleString("en-IN")}`} color={totals.grossProfit >= 0 ? "success.main" : "error.main"} />
              <MetricRow label="Gross Margin" value={`${totals.grossMargin.toFixed(1)}%`} color="info.main" />
              <MetricRow label="Shipping Costs" value={`Rs. ${totals.shipping.toLocaleString("en-IN")}`} />
              <MetricRow label="Ad Spend" value={`Rs. ${totals.adSpend.toLocaleString("en-IN")}`} />
              <Divider sx={{ my: 1 }} />
              <MetricRow label="Net Profit" value={`Rs. ${totals.netProfit.toLocaleString("en-IN")}`} color={totals.netProfit >= 0 ? "success.main" : "error.main"} />
              <MetricRow label="Net Margin" value={`${totals.netMargin.toFixed(1)}%`} color={totals.netMargin >= 0 ? "success.main" : "error.main"} />
              <Divider sx={{ my: 1 }} />
              <MetricRow label="Avg Order Value" value={`Rs. ${totals.avgOrderValue.toFixed(0)}`} />
              <MetricRow label="Avg Order Cost" value={`Rs. ${totals.avgOrderCost.toFixed(0)}`} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Daily Profit Trend</Typography>
              <Divider sx={{ mb: 1 }} />
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyProfit}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8 }} />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} dot={false} name="Revenue" />
                  <Line type="monotone" dataKey="profit" stroke="#6366f1" strokeWidth={2} dot={false} name="Profit" />
                  <Line type="monotone" dataKey="adSpend" stroke="#f59e0b" strokeWidth={2} dot={false} name="Ad Spend" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <ChartCard title="Profit by Category" subtitle="Revenue, cost, and profit per category">
            <BarChart data={categoryBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8 }} />
              <Legend />
              <Bar dataKey="revenue" fill="#22c55e" radius={[4, 4, 0, 0]} name="Revenue" />
              <Bar dataKey="cost" fill="#ef4444" radius={[4, 4, 0, 0]} name="Cost" />
              <Bar dataKey="profit" fill="#6366f1" radius={[4, 4, 0, 0]} name="Profit" />
            </BarChart>
          </ChartCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <StatusPieChart data={spendBreakdown} title="Cost Breakdown" />
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Margin by Product</Typography>
              <Divider sx={{ mb: 1 }} />
              {marginByProduct.map((p, i) => (
                <Box key={i} sx={{ display: "flex", justifyContent: "space-between", py: 0.75, borderBottom: "1px solid", borderColor: "divider" }}>
                  <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>{p.name}</Typography>
                  <Typography variant="body2" fontWeight={600} color={p.marginPct >= 60 ? "success.main" : p.marginPct >= 40 ? "warning.main" : "error.main"}>
                    {p.marginPct.toFixed(1)}%
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
