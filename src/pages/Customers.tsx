import { useMemo } from "react";
import { Box, Typography, Grid, Card, CardContent, Divider, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from "@mui/material";
import { FileDownload } from "@mui/icons-material";
import { useAppStore, deriveCustomers, deriveCustomerStats } from "../store";
import { exportToExcel } from "../excel";
import { StatusPieChart, HorizontalBarChart } from "../components/charts/Charts";

export default function Customers() {
  const baseCustomers = useAppStore((s) => s.customers);
  const orders = useAppStore((s) => s.orders);
  const customers = useMemo(() => deriveCustomers(baseCustomers, orders), [baseCustomers, orders]);

  const stats = useMemo(() => {
    const totalSpent = customers.reduce((s, c) => s + c.totalSpent, 0);
    const avgLTV = customers.length > 0 ? totalSpent / customers.length : 0;
    const returningCount = customers.filter((c) => c.status === "returning").length;
    const repeatRate = customers.length > 0 ? (returningCount / customers.length) * 100 : 0;
    const vipCount = customers.filter((c) => c.status === "vip").length;
    return { totalSpent, avgLTV, returningCount, repeatRate, vipCount, totalCustomers: customers.length };
  }, [customers]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    customers.forEach((c) => { counts[c.status] = (counts[c.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [customers]);

  const cityData = useMemo(() => {
    const counts: Record<string, number> = {};
    customers.forEach((c) => { if (c.city) counts[c.city] = (counts[c.city] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [customers]);

  const stateData = useMemo(() => {
    const counts: Record<string, number> = {};
    customers.forEach((c) => { if (c.state) counts[c.state] = (counts[c.state] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [customers]);

  const topSpenders = useMemo(() =>
    [...customers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 5),
    [customers]
  );

  const orderFrequency = useMemo(() => {
    const stats = deriveCustomerStats(orders);
    const freq: Record<number, number> = {};
    for (const s of stats.values()) {
      freq[s.totalOrders] = (freq[s.totalOrders] || 0) + 1;
    }
    return Object.entries(freq).map(([orders_, count]) => ({ name: `${orders_} orders`, value: count }));
  }, [orders]);

  const handleExport = () => {
    exportToExcel(customers.map((c) => ({
      Name: c.name, Email: c.email, Phone: c.phone, City: c.city, State: c.state,
      Orders: c.totalOrders, TotalSpent: c.totalSpent, FirstOrder: c.firstOrderDate, LastOrder: c.lastOrderDate, Status: c.status,
    })), "dreamzhub_customers");
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Customers</Typography>
          <Typography variant="body2" color="text.secondary">{customers.length} total customers | {stats.repeatRate.toFixed(0)}% repeat rate</Typography>
        </Box>
        <Button variant="outlined" size="small" startIcon={<FileDownload />} onClick={handleExport}>Export</Button>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="body2" color="text.secondary">Total Customers</Typography>
              <Typography variant="h5" fontWeight={700}>{stats.totalCustomers}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="body2" color="text.secondary">Avg Customer LTV</Typography>
              <Typography variant="h5" fontWeight={700}>Rs. {stats.avgLTV.toFixed(0)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="body2" color="text.secondary">Repeat Rate</Typography>
              <Typography variant="h5" fontWeight={700}>{stats.repeatRate.toFixed(1)}%</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="body2" color="text.secondary">VIP Customers</Typography>
              <Typography variant="h5" fontWeight={700}>{stats.vipCount}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <StatusPieChart data={statusData} title="Customer Segments" />
        </Grid>
        <Grid item xs={12} md={4}>
          <HorizontalBarChart data={cityData} title="Customers by City" color="#6366f1" />
        </Grid>
        <Grid item xs={12} md={4}>
          <HorizontalBarChart data={stateData} title="Customers by State" color="#22c55e" />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>All Customers</Typography>
              <Divider sx={{ mb: 1 }} />
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Customer</TableCell>
                      <TableCell>City</TableCell>
                      <TableCell>State</TableCell>
                      <TableCell align="right">Orders</TableCell>
                      <TableCell align="right">Total Spent</TableCell>
                      <TableCell align="center">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {customers.map((c) => (
                      <TableRow key={c.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>{c.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{c.email}</Typography>
                        </TableCell>
                        <TableCell>{c.city || "-"}</TableCell>
                        <TableCell>{c.state || "-"}</TableCell>
                        <TableCell align="right">{c.totalOrders}</TableCell>
                        <TableCell align="right">Rs. {c.totalSpent.toLocaleString("en-IN")}</TableCell>
                        <TableCell align="center">
                          <Chip label={c.status} size="small" variant="outlined" color={c.status === "vip" ? "warning" : c.status === "returning" ? "success" : "default"} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 2 }}>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Top Spenders</Typography>
              <Divider sx={{ mb: 1 }} />
              {topSpenders.map((c, i, arr) => (
                <Box key={c.id} sx={{ display: "flex", justifyContent: "space-between", py: 1, borderBottom: i < arr.length - 1 ? "1px solid" : "none", borderColor: "divider" }}>
                  <Box>
                    <Typography variant="body2" fontWeight={500}>{i + 1}. {c.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{c.city || "—"}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>Rs. {c.totalSpent.toLocaleString("en-IN")}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, display: "flex", flexDirection: "column", flexGrow: 1 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Order Frequency</Typography>
              <Divider sx={{ mb: 1 }} />
              {orderFrequency.map((f, i, arr) => (
                <Box key={i} sx={{ display: "flex", justifyContent: "space-between", py: 1, borderBottom: i < arr.length - 1 ? "1px solid" : "none", borderColor: "divider" }}>
                  <Typography variant="body2">{f.name}</Typography>
                  <Typography variant="body2" fontWeight={600}>{f.value} customers</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
