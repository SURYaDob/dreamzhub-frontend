import { useMemo, useState } from "react";
import { Grid, Card, CardContent, Typography, Box, Button, Divider, Chip, Stack } from "@mui/material";
import { TrendingUp, AdsClick, AttachMoney, FileDownload, People, LocalShipping } from "@mui/icons-material";
import { useAppStore, deriveStock, countableOrders } from "../store";
import { exportToExcel } from "../excel";
import DateRangeFilter, { isInDateRange, type DateRange } from "../components/DateRangeFilter";
import {
  RevenueLineChart,
  VisitorsAreaChart,
  StatusPieChart,
  SparkLine,
  ConversionTrendChart,
} from "../components/charts/Charts";

function KPICard({ title, value, subtitle, icon, color, trend, sparkData }: {
  title: string; value: string; subtitle: string; icon: React.ReactNode; color: string;
  trend?: string; sparkData?: { date: string; value: number }[];
}) {
  return (
    <Card sx={{ position: "relative", overflow: "hidden" }}>
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${color}, ${color}88)`,
        }}
      />
      <CardContent sx={{ pt: 2.5, "&:last-child": { pb: 2.5 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {title}
            </Typography>
            <Typography variant="h5" fontWeight={700} sx={{ lineHeight: 1.2 }}>
              {value}
            </Typography>
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.5, minHeight: 20 }}>
              <Typography variant="caption" color="text.secondary" noWrap>
                {subtitle}
              </Typography>
              {trend && (
                <Chip label={trend} size="small" color="success" variant="outlined"
                  sx={{ height: 18, fontSize: "0.6rem", fontWeight: 600, flexShrink: 0 }} />
              )}
            </Stack>
          </Box>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: `${color}15`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color,
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        </Box>
        {sparkData && <Box sx={{ mt: "auto", mx: -1, mb: -1 }}><SparkLine data={sparkData} color={color} /></Box>}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [dateRange, setDateRange] = useState<DateRange>({ from: "", to: "" });
  const products = useAppStore((s) => s.products);
  const campaigns = useAppStore((s) => s.campaigns);
  const orders = useAppStore((s) => s.orders);
  const customers = useAppStore((s) => s.customers);
  const dailyMetrics = useAppStore((s) => s.dailyMetrics);
  const movements = useAppStore((s) => s.inventoryMovements);

  const stockProducts = useMemo(
    () => deriveStock(products, orders, movements),
    [products, orders, movements]
  );

  const filteredCampaigns = useMemo(() => campaigns.filter((c) => isInDateRange(c.startDate, dateRange)), [campaigns, dateRange]);
  const filteredOrders = useMemo(() => orders.filter((o) => isInDateRange(o.date, dateRange)), [orders, dateRange]);

  const metrics = useMemo(() => {
    const totalRevenue = filteredCampaigns.reduce((s, c) => s + c.revenue, 0);
    const totalOrders = filteredCampaigns.reduce((s, c) => s + c.conversions, 0);
    const adSpend = filteredCampaigns.reduce((s, c) => s + c.spent, 0);
    const roas = adSpend > 0 ? totalRevenue / adSpend : 0;
    const totalClicks = filteredCampaigns.reduce((s, c) => s + c.clicks, 0);
    const totalImpressions = filteredCampaigns.reduce((s, c) => s + c.impressions, 0);
    const conversionRate = totalClicks > 0 ? (totalOrders / totalClicks) * 100 : 0;
    return { totalRevenue, totalOrders, adSpend, roas, conversionRate, totalClicks, totalImpressions };
  }, [filteredCampaigns]);

  const revenueSparkData = useMemo(() => dailyMetrics.slice(-14).map((m) => ({ date: m.date, value: m.revenue })), [dailyMetrics]);
  const visitorsSparkData = useMemo(() => dailyMetrics.slice(-14).map((m) => ({ date: m.date, value: m.visitors })), [dailyMetrics]);
  const adSpendSparkData = useMemo(() => dailyMetrics.slice(-14).map((m) => ({ date: m.date, value: m.adSpend })), [dailyMetrics]);
  const conversionSparkData = useMemo(() => dailyMetrics.slice(-14).map((m) => ({ date: m.date, value: m.conversionRate })), [dailyMetrics]);

  const revenueVsSpend = useMemo(() => dailyMetrics.map((m) => ({ date: m.date, revenue: m.revenue, adSpend: m.adSpend })), [dailyMetrics]);
  const visitorsVsOrders = useMemo(() => dailyMetrics.map((m) => ({ date: m.date, visitors: m.visitors, orders: m.orders })), [dailyMetrics]);

  const orderStatusData = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const topProducts = useMemo(() => {
    const productRevenue: Record<string, { name: string; revenue: number; qty: number }> = {};
    countableOrders(orders).forEach((o) => {
      const key = o.productId || o.productName;
      const existing = productRevenue[key] || { name: o.productName || "Unknown", revenue: 0, qty: 0 };
      existing.revenue += o.total;
      existing.qty += o.quantity;
      productRevenue[key] = existing;
    });
    return Object.values(productRevenue).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [orders]);

  const lowStockProducts = useMemo(
    () => stockProducts.filter((p) => p.status === "active" && p.stock < 100),
    [stockProducts]
  );

  const handleExport = () => {
    exportToExcel(dailyMetrics.map((m) => ({
      Date: m.date, Revenue: m.revenue, Orders: m.orders, AdSpend: m.adSpend, Visitors: m.visitors, ConversionRate: m.conversionRate,
    })), "dreamzhub_dashboard");
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} sx={{ mb: 0.25 }}>Dashboard</Typography>
          <Typography variant="body2" color="text.secondary">
            Business performance overview
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <DateRangeFilter value={dateRange} onChange={setDateRange} />
          <Button variant="outlined" size="small" startIcon={<FileDownload />} onClick={handleExport} sx={{ whiteSpace: "nowrap" }}>
            Export
          </Button>
        </Stack>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard title="Revenue (campaign)" value={`Rs. ${metrics.totalRevenue.toLocaleString("en-IN")}`} subtitle={`${metrics.totalOrders} conversions`} icon={<TrendingUp />} color="#10b981" sparkData={revenueSparkData} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard title="Ad Spend" value={`Rs. ${metrics.adSpend.toLocaleString("en-IN")}`} subtitle={`ROAS ${metrics.roas.toFixed(2)}x`} icon={<AttachMoney />} color="#f59e0b" sparkData={adSpendSparkData} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard title="Ad Clicks" value={metrics.totalClicks.toLocaleString("en-IN")} subtitle={`${metrics.conversionRate.toFixed(2)}% conv. rate`} icon={<AdsClick />} color="#6366f1" sparkData={visitorsSparkData} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard title="Customers" value={String(customers.length)} subtitle={`${customers.filter((c) => c.status === "returning").length} returning`} icon={<People />} color="#06b6d4" sparkData={conversionSparkData} />
        </Grid>
      </Grid>

      {/* Charts Row 1 */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <RevenueLineChart data={revenueVsSpend} />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatusPieChart data={orderStatusData} title="Order Status" />
        </Grid>
      </Grid>

      {/* Charts Row 2 */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <VisitorsAreaChart data={visitorsVsOrders} />
        </Grid>
        <Grid item xs={12} md={4}>
          <ConversionTrendChart data={dailyMetrics.map((m) => ({ date: m.date, conversionRate: m.conversionRate }))} />
        </Grid>
      </Grid>

      {/* Data Cards */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ textTransform: "uppercase", letterSpacing: "0.05em", color: "text.secondary", fontSize: "0.7rem" }}>
                Top Products
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              {topProducts.map((p, i) => (
                <Box key={i} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 1, borderBottom: i < topProducts.length - 1 ? "1px solid" : "none", borderColor: "divider" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box sx={{ width: 24, height: 24, borderRadius: 1, bgcolor: "primary.main", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "0.65rem", fontWeight: 700 }}>
                      {i + 1}
                    </Box>
                    <Box>
                      <Typography variant="body2" fontWeight={500} sx={{ lineHeight: 1.3 }}>{p.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{p.qty} units</Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>Rs. {p.revenue.toLocaleString("en-IN")}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ textTransform: "uppercase", letterSpacing: "0.05em", color: "text.secondary", fontSize: "0.7rem" }}>
                Recent Orders
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              {filteredOrders.slice(0, 5).map((o, i, arr) => (
                <Box key={o.id} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 1, borderBottom: i < arr.length - 1 ? "1px solid" : "none", borderColor: "divider" }}>
                  <Box>
                    <Typography variant="body2" fontWeight={500} sx={{ lineHeight: 1.3 }}>{o.customerName}</Typography>
                    <Typography variant="caption" color="text.secondary">{o.productName.slice(0, 20)}</Typography>
                  </Box>
                  <Box textAlign="right">
                    <Typography variant="body2" fontWeight={600}>Rs. {o.total.toLocaleString("en-IN")}</Typography>
                    <Chip label={o.status} size="small" variant="outlined"
                      color={o.status === "delivered" ? "success" : o.status === "cancelled" ? "error" : "default"}
                      sx={{ height: 18, fontSize: "0.6rem" }} />
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ textTransform: "uppercase", letterSpacing: "0.05em", color: "text.secondary", fontSize: "0.7rem" }}>
                Active Campaigns
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              {campaigns.filter((c) => c.status === "active").map((c, i, arr) => (
                <Box key={c.id} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 1, borderBottom: i < arr.length - 1 ? "1px solid" : "none", borderColor: "divider" }}>
                  <Box>
                    <Typography variant="body2" fontWeight={500} sx={{ lineHeight: 1.3 }}>{c.name.split(" - ")[0]}</Typography>
                    <Typography variant="caption" color="text.secondary">{c.platform.toUpperCase()}</Typography>
                  </Box>
                  <Box textAlign="right">
                    <Typography variant="body2" fontWeight={600}
                      color={c.revenue / c.spent >= 3 ? "success.main" : c.revenue / c.spent >= 1 ? "warning.main" : "error.main"}>
                      {(c.revenue / c.spent).toFixed(2)}x
                    </Typography>
                    <Typography variant="caption" color="text.secondary">ROAS</Typography>
                  </Box>
                </Box>
              ))}
              {lowStockProducts.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1 }}>
                    <LocalShipping sx={{ fontSize: 14, color: "warning.main" }} />
                    <Typography variant="subtitle2" fontWeight={600} color="warning.main" sx={{ fontSize: "0.7rem" }}>
                      Low Stock
                    </Typography>
                  </Stack>
                  {lowStockProducts.map((p) => (
                    <Box key={p.id} sx={{ display: "flex", justifyContent: "space-between", py: 0.5 }}>
                      <Typography variant="body2" sx={{ fontSize: "0.75rem" }}>{p.name.slice(0, 20)}</Typography>
                      <Chip label={`${p.stock} left`} size="small" color="warning" variant="outlined"
                        sx={{ height: 18, fontSize: "0.6rem" }} />
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
