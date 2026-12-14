import { useMemo } from "react";
import { Box, Typography, Grid, Card, CardContent, Divider, Button, Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Chip } from "@mui/material";
import { FileDownload, Warning } from "@mui/icons-material";
import { useAppStore, deriveStock } from "../store";
import { exportToExcel } from "../excel";
import { HorizontalBarChart } from "../components/charts/Charts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";

const TOOLTIP_STYLE = { background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8 };

export default function Inventory() {
  const rawProducts = useAppStore((s) => s.products);
  const orders = useAppStore((s) => s.orders);
  const movements = useAppStore((s) => s.inventoryMovements);
  const products = useMemo(() => deriveStock(rawProducts, orders, movements), [rawProducts, orders, movements]);

  const lowStock = useMemo(() => products.filter((p) => p.status === "active" && p.stock < 100).sort((a, b) => a.stock - b.stock), [products]);

  const stockByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => { map[p.category] = (map[p.category] || 0) + p.stock; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [products]);

  const stockValue = useMemo(() => products.reduce((s, p) => s + p.stock * p.cost, 0), [products]);
  const activeProducts = useMemo(() => products.filter((p) => p.status === "active"), [products]);
  const outOfStock = useMemo(() => products.filter((p) => p.stock === 0), [products]);

  const movementByType = useMemo(() => {
    const map: Record<string, { inbound: number; outbound: number; adjustment: number }> = {};
    movements.forEach((m) => {
      if (!map[m.productId]) map[m.productId] = { inbound: 0, outbound: 0, adjustment: 0 };
      if (m.type === "in") map[m.productId].inbound += m.quantity;
      else if (m.type === "out") map[m.productId].outbound += m.quantity;
      else map[m.productId].adjustment += Math.abs(m.quantity);
    });
    return products.filter((p) => map[p.id]).map((p) => {
      const d = map[p.id];
      return { name: p.name.slice(0, 15), inbound: d.inbound, outbound: d.outbound, adjustment: d.adjustment };
    });
  }, [movements, products]);

  const daysOfStock = useMemo(() =>
    products.filter((p) => p.status === "active" && p.dailySales > 0).map((p) => ({
      name: p.name.slice(0, 15),
      days: Math.round(p.stock / p.dailySales),
      stock: p.stock,
      dailySales: p.dailySales,
    })).sort((a, b) => a.days - b.days),
    [products]
  );

  const handleExport = () => {
    exportToExcel(products.map((p) => ({
      Product: p.name, SKU: p.sku, Category: p.category, Supplier: p.supplier,
      Price: p.price, Cost: p.cost, Stock: p.stock, DailySales: p.dailySales,
      StockValue: p.stock * p.cost,
      DaysOfStock: p.dailySales > 0 ? Math.round(p.stock / p.dailySales) : "N/A",
      Status: p.stock === 0 ? "Out of Stock" : p.stock < 50 ? "Critical" : p.stock < 100 ? "Low" : "In Stock",
    })), "dreamzhub_inventory");
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Inventory</Typography>
          <Typography variant="body2" color="text.secondary">{activeProducts.length} active | {lowStock.length} low stock | {outOfStock.length} out of stock</Typography>
        </Box>
        <Button variant="outlined" size="small" startIcon={<FileDownload />} onClick={handleExport}>Export</Button>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Total Stock</Typography>
              <Typography variant="h5" fontWeight={700}>{products.reduce((s, p) => s + p.stock, 0).toLocaleString("en-IN")}</Typography>
              <Typography variant="caption" color="text.secondary">units across {products.length} products</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Stock Value (at cost)</Typography>
              <Typography variant="h5" fontWeight={700}>Rs. {stockValue.toLocaleString("en-IN")}</Typography>
              <Typography variant="caption" color="text.secondary">inventory investment</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderColor: lowStock.length > 0 ? "warning.main" : "divider" }}>
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                <Warning sx={{ fontSize: 14, mr: 0.5, verticalAlign: "text-bottom", color: "warning.main" }} />
                Low Stock Alerts
              </Typography>
              <Typography variant="h5" fontWeight={700} color={lowStock.length > 0 ? "warning.main" : "inherit"}>{lowStock.length}</Typography>
              <Typography variant="caption" color="text.secondary">products below 100 units</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Out of Stock</Typography>
              <Typography variant="h5" fontWeight={700} color={outOfStock.length > 0 ? "error.main" : "inherit"}>{outOfStock.length}</Typography>
              <Typography variant="caption" color="text.secondary">products need restocking</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <HorizontalBarChart data={stockByCategory} title="Stock by Category" color="#6366f1" />
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Inbound vs Outbound</Typography>
              <Divider sx={{ mb: 1 }} />
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={movementByType}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                  <Bar dataKey="inbound" fill="#22c55e" radius={[4, 4, 0, 0]} name="Inbound" />
                  <Bar dataKey="outbound" fill="#ef4444" radius={[4, 4, 0, 0]} name="Outbound" />
                  <Bar dataKey="adjustment" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Adjustment" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Stock Levels</Typography>
              <Divider sx={{ mb: 1 }} />
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell>SKU</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell align="right">Stock</TableCell>
                      <TableCell align="right">Daily Sales</TableCell>
                      <TableCell align="right">Days Left</TableCell>
                      <TableCell align="center">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((p) => {
                      const daysLeft = p.dailySales > 0 ? Math.round(p.stock / p.dailySales) : null;
                      const status = p.stock === 0 ? "out" : p.stock < 50 ? "critical" : p.stock < 100 ? "low" : "ok";
                      return (
                        <TableRow key={p.id} hover>
                          <TableCell><Typography variant="body2" fontWeight={500}>{p.name}</Typography></TableCell>
                          <TableCell><Typography variant="caption" color="text.secondary">{p.sku}</Typography></TableCell>
                          <TableCell>{p.category}</TableCell>
                          <TableCell align="right">{p.stock}</TableCell>
                          <TableCell align="right">{p.dailySales}/day</TableCell>
                          <TableCell align="right">{daysLeft !== null ? `${daysLeft} days` : "-"}</TableCell>
                          <TableCell align="center">
                            <Chip
                              label={status === "out" ? "Out of Stock" : status === "critical" ? "Critical" : status === "low" ? "Low" : "In Stock"}
                              size="small"
                              color={status === "ok" ? "success" : status === "low" ? "warning" : "error"}
                              variant="outlined"
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Days of Stock Remaining</Typography>
              <Divider sx={{ mb: 1 }} />
              <ResponsiveContainer width="100%" height={Math.max(200, daysOfStock.length * 35 + 40)}>
                <BarChart data={daysOfStock} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="days" radius={[0, 4, 4, 0]}>
                    {daysOfStock.map((entry, i) => (
                      <Cell key={i} fill={entry.days < 10 ? "#ef4444" : entry.days < 30 ? "#f59e0b" : "#22c55e"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Recent Movements</Typography>
              <Divider sx={{ mb: 1 }} />
              {movements.slice(-8).reverse().map((m) => {
                const product = rawProducts.find((p) => p.id === m.productId);
                return (
                  <Box key={m.id} sx={{ display: "flex", justifyContent: "space-between", py: 0.75, borderBottom: "1px solid", borderColor: "divider" }}>
                    <Box>
                      <Typography variant="body2" fontWeight={500}>{product?.name?.slice(0, 20) || "Unknown"}</Typography>
                      <Typography variant="caption" color="text.secondary">{m.reason}</Typography>
                    </Box>
                    <Box textAlign="right">
                      <Chip label={m.type} size="small" color={m.type === "in" ? "success" : m.type === "out" ? "error" : "warning"} variant="outlined" sx={{ fontSize: 10 }} />
                      <Typography variant="caption" display="block" color="text.secondary">{m.date}</Typography>
                    </Box>
                  </Box>
                );
              })}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
