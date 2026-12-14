import { useMemo, useRef, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Stack,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Snackbar,
} from "@mui/material";
import {
  FileDownload,
  FileUpload,
  Add,
  Delete,
  Sync,
} from "@mui/icons-material";
import { useAppStore } from "../store";
import { exportToExcel, importFromExcel } from "../excel";
import DateRangeFilter, {
  isInDateRange,
  type DateRange,
} from "../components/DateRangeFilter";
import type { Order } from "../types";
import { Grid } from "@mui/material";
import { ChartCard, StatusPieChart } from "../components/charts/Charts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const STATUS_COLORS: Record<string, "default" | "success" | "warning" | "error" | "info"> = {
  pending: "warning",
  processing: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "error",
};

const FULFILLMENT_COLORS: Record<string, "default" | "warning" | "success"> = {
  unfulfilled: "warning",
  partial: "warning",
  fulfilled: "success",
};

const emptyOrder: Omit<Order, "id"> = {
  customerName: "",
  customerEmail: "",
  productId: "",
  productName: "",
  quantity: 1,
  subtotal: 0,
  shippingCost: 0,
  total: 0,
  date: new Date().toISOString().split("T")[0],
  status: "pending",
  fulfillmentStatus: "unfulfilled",
  source: "manual",
};

export default function Orders() {
  const orders = useAppStore((s) => s.orders);
  const products = useAppStore((s) => s.products);
  const addOrder = useAppStore((s) => s.addOrder);
  const importOrders = useAppStore((s) => s.importOrders);
  const deleteOrder = useAppStore((s) => s.deleteOrder);

  const [tab, setTab] = useState(0);
  const [dateRange, setDateRange] = useState<DateRange>({ from: "", to: "" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyOrder);
  const [syncing, setSyncing] = useState(false);
  const [snackbar, setSnackbar] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    let result = orders;
    // Tab filter
    if (tab === 1) result = result.filter((o) => o.source === "shopify");
    else if (tab === 2) result = result.filter((o) => o.source === "manual");
    else if (tab === 3) result = result.filter((o) => o.status === "pending" || o.status === "processing");
    // Date filter
    result = result.filter((o) => isInDateRange(o.date, dateRange));
    return result;
  }, [orders, tab, dateRange]);

  const handleExport = () =>
    exportToExcel(
      filtered.map((o) => ({
        OrderID: o.id,
        ShopifyOrderID: o.shopifyOrderId || "",
        Customer: o.customerName,
        Email: o.customerEmail,
        ProductID: o.productId,
        Product: o.productName,
        Quantity: o.quantity,
        Subtotal: o.subtotal,
        Shipping: o.shippingCost,
        Total: o.total,
        Status: o.status,
        Fulfillment: o.fulfillmentStatus,
        Tracking: o.trackingNumber || "",
        Date: o.date,
        Source: o.source,
      })),
      `dreamzhub_orders`
    );

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await importFromExcel(file);
      const imported: Order[] = rows
        .filter((r) => String(r.Customer || r.customerName || "").trim())
        .map((r, i) => {
          const qty = Number(r.Quantity || r.quantity || 1);
          const subtotal = Number(r.Subtotal || r.subtotal || 0);
          const shippingCost = Number(r.Shipping || r.shippingCost || 0);
          return {
            id: `ORD-imp-${Date.now()}-${i}`,
            shopifyOrderId: r.ShopifyOrderID ? String(r.ShopifyOrderID) : undefined,
            customerName: String(r.Customer || r.customerName || ""),
            customerEmail: String(r.Email || r.customerEmail || ""),
            productId: String(r.ProductID || r.productId || ""),
            productName: String(r.Product || r.productName || ""),
            quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
            subtotal,
            shippingCost,
            total: Number.isFinite(Number(r.Total || r.total))
              ? Number(r.Total || r.total)
              : subtotal + shippingCost,
            date: String(r.Date || r.date || new Date().toISOString().split("T")[0]),
            status: (["pending", "processing", "shipped", "delivered", "cancelled"].includes(String(r.Status || r.status))
              ? String(r.Status || r.status)
              : "pending") as Order["status"],
            fulfillmentStatus: (["unfulfilled", "partial", "fulfilled"].includes(String(r.Fulfillment || r.fulfillmentStatus))
              ? String(r.Fulfillment || r.fulfillmentStatus)
              : "unfulfilled") as Order["fulfillmentStatus"],
            trackingNumber: r.Tracking ? String(r.Tracking) : undefined,
            source: "manual" as const,
          };
        });
      importOrders(imported);
      setSnackbar(`Imported ${imported.length} orders`);
    } catch {
      alert("Failed to import file. Check the format.");
    }
    e.target.value = "";
  };

  const handleAdd = () => {
    if (!form.customerName || !form.customerEmail || !form.productId) return;
    const product = products.find((p) => p.id === form.productId);
    const subtotal = form.quantity * (product?.price ?? 0);
    addOrder({
      ...form,
      productName: product?.name ?? form.productName,
      subtotal,
      total: subtotal + form.shippingCost,
    });
    setForm(emptyOrder);
    setDialogOpen(false);
    setSnackbar("Order added");
  };

  const handleDelete = (id: string) => {
    deleteOrder(id);
  };

  const handleShopifySync = () => {
    setSyncing(true);
    // Simulate Shopify sync — in production this would call the Shopify API
    setTimeout(() => {
      setSyncing(false);
      setSnackbar("Shopify sync complete. In production, this fetches orders from the Shopify Admin API.");
    }, 2000);
  };

  const totalRevenue = filtered.reduce((s, o) => s + (o.status !== "cancelled" ? o.total : 0), 0);
  const pendingCount = filtered.filter((o) => o.status === "pending" || o.status === "processing").length;

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Orders
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {filtered.length} orders | Rs. {totalRevenue.toLocaleString("en-IN")} revenue | {pendingCount} pending
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Sync />}
            onClick={handleShopifySync}
            disabled={syncing}
          >
            {syncing ? "Syncing..." : "Sync Shopify"}
          </Button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={handleImport} />
          <Button variant="outlined" size="small" startIcon={<FileUpload />} onClick={() => fileRef.current?.click()}>
            Import
          </Button>
          <Button variant="outlined" size="small" startIcon={<FileDownload />} onClick={handleExport}>
            Export
          </Button>
          <Button variant="contained" size="small" startIcon={<Add />} onClick={() => setDialogOpen(true)}>
            Add
          </Button>
        </Stack>
      </Box>

      <DateRangeFilter value={dateRange} onChange={setDateRange} />

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ mt: 2, mb: 2, borderBottom: "1px solid", borderColor: "divider" }}
      >
        <Tab label="All" />
        <Tab label="Shopify" />
        <Tab label="Manual" />
        <Tab label="Pending" />
      </Tabs>

      <Alert severity="info" sx={{ mb: 2 }} variant="outlined">
        Shopify sync uses the Admin API (orders.json endpoint). Connect your store in Integrations first.
      </Alert>

      <TableContainer component={Paper} sx={{ border: "1px solid", borderColor: "divider" }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Order</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Product</TableCell>
              <TableCell align="right">Qty</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell align="center">Status</TableCell>
              <TableCell align="center">Fulfillment</TableCell>
              <TableCell>Tracking</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="center"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((o) => (
              <TableRow key={o.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>{o.id}</Typography>
                  {o.shopifyOrderId && (
                    <Typography variant="caption" color="text.secondary">
                      {o.shopifyOrderId}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{o.customerName}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {o.customerEmail}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{o.productName}</Typography>
                </TableCell>
                <TableCell align="right">{o.quantity}</TableCell>
                <TableCell align="right">Rs. {o.total.toLocaleString("en-IN")}</TableCell>
                <TableCell align="center">
                  <Chip label={o.status} size="small" color={STATUS_COLORS[o.status]} variant="outlined" />
                </TableCell>
                <TableCell align="center">
                  <Chip label={o.fulfillmentStatus} size="small" color={FULFILLMENT_COLORS[o.fulfillmentStatus]} variant="outlined" />
                </TableCell>
                <TableCell>
                  <Typography variant="caption" color="text.secondary">
                    {o.trackingNumber || "-"}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="caption" color="text.secondary">
                    {o.date}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <IconButton size="small" onClick={() => handleDelete(o.id)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">No orders found</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Order</DialogTitle>
        <DialogContent sx={{ pt: "16px !important" }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Customer Name"
                fullWidth
                size="small"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
              <TextField
                label="Email"
                fullWidth
                size="small"
                value={form.customerEmail}
                onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
              />
            </Stack>
            <TextField
              select
              label="Product"
              fullWidth
              size="small"
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              {products.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name} (Rs. {p.price})
                </MenuItem>
              ))}
            </TextField>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Quantity"
                type="number"
                fullWidth
                size="small"
                value={form.quantity || ""}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
              />
              <TextField
                label="Shipping (Rs.)"
                type="number"
                fullWidth
                size="small"
                value={form.shippingCost || ""}
                onChange={(e) => setForm({ ...form, shippingCost: Number(e.target.value) })}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Status"
                fullWidth
                size="small"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Order["status"] })}
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="processing">Processing</MenuItem>
                <MenuItem value="shipped">Shipped</MenuItem>
                <MenuItem value="delivered">Delivered</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </TextField>
              <TextField
                select
                label="Fulfillment"
                fullWidth
                size="small"
                value={form.fulfillmentStatus}
                onChange={(e) => setForm({ ...form, fulfillmentStatus: e.target.value as Order["fulfillmentStatus"] })}
              >
                <MenuItem value="unfulfilled">Unfulfilled</MenuItem>
                <MenuItem value="partial">Partial</MenuItem>
                <MenuItem value="fulfilled">Fulfilled</MenuItem>
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Date"
                type="date"
                fullWidth
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              <TextField
                label="Tracking Number"
                fullWidth
                size="small"
                value={form.trackingNumber || ""}
                onChange={(e) => setForm({ ...form, trackingNumber: e.target.value || undefined })}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>
            Add Order
          </Button>
        </DialogActions>
      </Dialog>

      <Grid container spacing={2} sx={{ mt: 3 }}>
        <Grid item xs={12} md={6}>
          <ChartCard title="Daily Order Volume" subtitle="Orders per day">
            <BarChart data={(() => {
              const map: Record<string, number> = {};
              filtered.forEach((o) => { map[o.date] = (map[o.date] || 0) + o.quantity; });
              return Object.entries(map).map(([date, qty]) => ({ date, qty })).sort((a, b) => a.date.localeCompare(b.date));
            })()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8 }} />
              <Bar dataKey="qty" fill="#6366f1" radius={[4, 4, 0, 0]} name="Quantity" />
            </BarChart>
          </ChartCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <StatusPieChart
            data={(() => {
              const counts: Record<string, number> = {};
              filtered.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
              return Object.entries(counts).map(([name, value]) => ({ name, value }));
            })()}
            title="Order Status"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatusPieChart
            data={(() => {
              const counts: Record<string, number> = {};
              filtered.forEach((o) => { counts[o.source] = (counts[o.source] || 0) + 1; });
              return Object.entries(counts).map(([name, value]) => ({ name, value }));
            })()}
            title="Order Source"
          />
        </Grid>
      </Grid>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={3000}
        onClose={() => setSnackbar("")}
        message={snackbar}
      />
    </Box>
  );
}
