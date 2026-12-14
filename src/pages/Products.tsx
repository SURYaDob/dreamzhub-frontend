import { useMemo, useRef, useState } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, Chip, IconButton, Stack, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Grid,
} from "@mui/material";
import { FileDownload, FileUpload, Add, Delete } from "@mui/icons-material";
import { useAppStore } from "../store";
import { exportToExcel, importFromExcel } from "../excel";
import { ChartCard, StatusPieChart, HorizontalBarChart } from "../components/charts/Charts";
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import type { Product } from "../types";

const emptyProduct: Omit<Product, "id"> = {
  name: "", sku: "", price: 0, cost: 0, stock: 0, status: "active",
  category: "", supplier: "", weight: 0, dailySales: 0,
};

export default function Products() {
  const products = useAppStore((s) => s.products);
  const addProduct = useAppStore((s) => s.addProduct);
  const deleteProduct = useAppStore((s) => s.deleteProduct);
  const setProducts = useAppStore((s) => s.setProducts);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyProduct);
  const fileRef = useRef<HTMLInputElement>(null);

  const update = (p: Product[]) => { setProducts(p); };

  const handleExport = () =>
    exportToExcel(products.map((p) => ({
      Name: p.name, SKU: p.sku, Category: p.category, Supplier: p.supplier,
      Price: p.price, Cost: p.cost, Margin: ((p.price - p.cost) / p.price * 100).toFixed(1) + "%",
      Stock: p.stock, DailySales: p.dailySales, Weight: p.weight, Status: p.status,
    })), "dreamzhub_products");

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await importFromExcel(file);
      const imported: Product[] = rows.map((r, i) => ({
        id: `prod-imp-${Date.now()}-${i}`,
        name: String(r.Name || r.name || ""), sku: String(r.SKU || r.sku || ""),
        price: Number(r.Price || r.price || 0), cost: Number(r.Cost || r.cost || 0),
        stock: Number(r.Stock || r.stock || 0),
        status: (String(r.Status || r.status || "active") as "active" | "inactive"),
        category: String(r.Category || r.category || "Uncategorized"),
        supplier: String(r.Supplier || r.supplier || ""),
        weight: Number(r.Weight || r.weight || 0),
        dailySales: Number(r.DailySales || r.dailySales || 0),
      }));
      update([...products, ...imported]);
    } catch { alert("Failed to import file. Check the format."); }
    e.target.value = "";
  };

  const handleAdd = () => {
    if (!form.name || !form.sku) return;
    addProduct(form);
    setForm(emptyProduct);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => { deleteProduct(id); };

  const marginData = useMemo(() =>
    products.map((p) => ({ name: p.name.slice(0, 15), value: Number(((p.price - p.cost) / p.price * 100).toFixed(1)) })).sort((a, b) => b.value - a.value),
    [products]
  );

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => { map[p.category] = (map[p.category] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [products]);

  const priceVsCost = useMemo(() =>
    products.map((p) => ({ name: p.name.slice(0, 12), price: p.price, cost: p.cost })),
    [products]
  );

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Products</Typography>
          <Typography variant="body2" color="text.secondary">{products.length} products total | {products.filter((p) => p.status === "active").length} active</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={handleImport} />
          <Button variant="outlined" size="small" startIcon={<FileUpload />} onClick={() => fileRef.current?.click()}>Import</Button>
          <Button variant="outlined" size="small" startIcon={<FileDownload />} onClick={handleExport}>Export</Button>
          <Button variant="contained" size="small" startIcon={<Add />} onClick={() => setDialogOpen(true)}>Add</Button>
        </Stack>
      </Box>

      <TableContainer component={Paper} sx={{ border: "1px solid", borderColor: "divider", mb: 3 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Category</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="right">Cost</TableCell>
              <TableCell align="right">Margin</TableCell>
              <TableCell align="right">Stock</TableCell>
              <TableCell align="right">Daily Sales</TableCell>
              <TableCell align="center">Status</TableCell>
              <TableCell align="center"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((p) => {
              const margin = (p.price - p.cost) / p.price * 100;
              return (
                <TableRow key={p.id} hover>
                  <TableCell><Typography variant="body2" fontWeight={500}>{p.name}</Typography></TableCell>
                  <TableCell><Typography variant="body2" color="text.secondary">{p.sku}</Typography></TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell align="right">Rs. {p.price}</TableCell>
                  <TableCell align="right">Rs. {p.cost}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: margin >= 60 ? "success.main" : margin >= 40 ? "warning.main" : "error.main" }}>
                    {margin.toFixed(1)}%
                  </TableCell>
                  <TableCell align="right">{p.stock}</TableCell>
                  <TableCell align="right">{p.dailySales}/day</TableCell>
                  <TableCell align="center">
                    <Chip label={p.status} size="small" color={p.status === "active" ? "success" : "default"} variant="outlined" />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={() => handleDelete(p.id)}><Delete fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <ChartCard title="Price vs Cost by Product">
            <RechartsBarChart data={priceVsCost}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8 }} />
              <Legend />
              <Bar dataKey="price" fill="#22c55e" radius={[4, 4, 0, 0]} name="Price" />
              <Bar dataKey="cost" fill="#ef4444" radius={[4, 4, 0, 0]} name="Cost" />
            </RechartsBarChart>
          </ChartCard>
        </Grid>
        <Grid item xs={12} md={3}>
          <HorizontalBarChart data={marginData} title="Margin by Product (%)" color="#6366f1" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatusPieChart data={categoryData} title="Products by Category" />
        </Grid>
      </Grid>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Product</DialogTitle>
        <DialogContent sx={{ pt: "16px !important" }}>
          <Stack spacing={2}>
            <TextField label="Product Name" fullWidth size="small" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField label="SKU" fullWidth size="small" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              <TextField label="Category" fullWidth size="small" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </Stack>
            <TextField label="Supplier" fullWidth size="small" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField label="Price (Rs.)" type="number" fullWidth size="small" value={form.price || ""} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
              <TextField label="Cost (Rs.)" type="number" fullWidth size="small" value={form.cost || ""} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Stock" type="number" fullWidth size="small" value={form.stock || ""} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
              <TextField label="Daily Sales" type="number" fullWidth size="small" value={form.dailySales || ""} onChange={(e) => setForm({ ...form, dailySales: Number(e.target.value) })} />
            </Stack>
            <TextField label="Weight (g)" type="number" fullWidth size="small" value={form.weight || ""} onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })} />
            <TextField select label="Status" fullWidth size="small" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "active" | "inactive" })}>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>Add Product</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}


