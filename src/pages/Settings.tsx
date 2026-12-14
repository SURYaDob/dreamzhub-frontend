import { useState } from "react";
import {
  Box, Typography, Grid, Card, CardContent, Divider, Button, Stack,
  Radio, RadioGroup, FormControlLabel, Alert, Snackbar, Dialog,
  DialogTitle, DialogContent, DialogActions,
} from "@mui/material";
import {
  DarkMode, LightMode, DeleteForever, FileDownload, FileUpload, Info,
} from "@mui/icons-material";
import { useAppTheme, ACCENT_COLORS } from "../theme/ThemeContext";
import { useAppStore, getSnapshot, STORAGE_KEY } from "../store";
import { exportToExcel } from "../excel";
import type { Product, Campaign, Order, Customer, TrafficSource, InventoryMovement, DailyMetric, IntegrationStatus } from "../types";

const ACCENT_NAMES = Object.keys(ACCENT_COLORS);

/** Structural validation for imported JSON backups — reject anything malformed
 * instead of silently corrupting the persisted store. */
function validateImportedData(data: unknown): string | null {
  if (typeof data !== "object" || data === null) return "File is not a JSON object.";
  const d = data as Record<string, unknown>;
  const arrayKeys: [string, (item: unknown) => boolean][] = [
    ["products", (i) => typeof i === "object" && i !== null && "id" in i && "name" in i],
    ["campaigns", (i) => typeof i === "object" && i !== null && "id" in i && "name" in i],
    ["orders", (i) => typeof i === "object" && i !== null && "id" in i && "customerName" in i],
    ["customers", (i) => typeof i === "object" && i !== null && "id" in i && "email" in i],
    ["trafficSources", (i) => typeof i === "object" && i !== null && "id" in i && "channel" in i],
    ["inventoryMovements", (i) => typeof i === "object" && i !== null && "id" in i && "productId" in i],
    ["dailyMetrics", (i) => typeof i === "object" && i !== null && "date" in i],
  ];
  for (const [key, check] of arrayKeys) {
    if (key in d) {
      if (!Array.isArray(d[key])) return `"${key}" must be an array.`;
      if (d[key].length > 0 && !d[key].every(check)) return `"${key}" contains malformed rows.`;
    }
  }
  if ("integrations" in d && (typeof d.integrations !== "object" || d.integrations === null)) {
    return '"integrations" must be an object.';
  }
  return null;
}

export default function Settings() {
  const { settings, setMode, setAccentColor } = useAppTheme();
  const [snackbar, setSnackbar] = useState("");
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const products = useAppStore((s) => s.products);
  const campaigns = useAppStore((s) => s.campaigns);
  const orders = useAppStore((s) => s.orders);
  const customers = useAppStore((s) => s.customers);
  const importAll = useAppStore((s) => s.importAll);
  const reset = useAppStore((s) => s.reset);

  const handleExportAll = async () => {
    await Promise.all([
      exportToExcel(products.map((p) => ({
        Name: p.name, SKU: p.sku, Category: p.category, Supplier: p.supplier,
        Price: p.price, Cost: p.cost, Stock: p.stock, DailySales: p.dailySales,
        Status: p.status,
      })), "dreamzhub_all_products"),

      exportToExcel(campaigns.map((c) => ({
        Name: c.name, Platform: c.platform, Status: c.status,
        Budget: c.budget, Spent: c.spent, Revenue: c.revenue,
        ROAS: c.spent > 0 ? (c.revenue / c.spent).toFixed(2) : "0",
      })), "dreamzhub_all_campaigns"),

      exportToExcel(orders.map((o) => ({
        OrderID: o.id, Customer: o.customerName, Product: o.productName,
        Total: o.total, Status: o.status, Date: o.date, Source: o.source,
      })), "dreamzhub_all_orders"),

      exportToExcel(customers.map((c) => ({
        Name: c.name, Email: c.email, City: c.city, State: c.state,
        Orders: c.totalOrders, TotalSpent: c.totalSpent, Status: c.status,
      })), "dreamzhub_all_customers"),
    ]);

    setSnackbar("All data exported as separate Excel files");
  };

  const handleImportData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          const error = validateImportedData(data);
          if (error) {
            setSnackbar(`Import rejected: ${error}`);
            return;
          }
          importAll(data as Partial<{
            products: Product[];
            campaigns: Campaign[];
            orders: Order[];
            customers: Customer[];
            trafficSources: TrafficSource[];
            inventoryMovements: InventoryMovement[];
            dailyMetrics: DailyMetric[];
            integrations: IntegrationStatus;
          }>);
          setSnackbar("Data imported successfully");
        } catch {
          setSnackbar("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleExportJSON = () => {
    const data = JSON.stringify(getSnapshot(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dreamzhub_backup.json";
    a.click();
    URL.revokeObjectURL(url);
    setSnackbar("Data backup exported");
  };

  const handleReset = () => {
    reset();
    setResetDialogOpen(false);
    setSnackbar("All data reset to defaults");
  };

  const getDataSize = () => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch {
      return "unavailable";
    }
    if (!raw) return "0 KB";
    const bytes = new Blob([raw]).size;
    return bytes > 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Settings</Typography>
        <Typography variant="body2" color="text.secondary">
          Customize appearance and manage application data
        </Typography>
      </Box>

      <Grid container spacing={2}>
        {/* Appearance */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ textTransform: "uppercase", letterSpacing: "0.05em", color: "text.secondary", fontSize: "0.7rem" }}>
                Appearance
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {/* Theme Mode */}
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Theme</Typography>
              <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
                <Card
                  onClick={() => setMode("dark")}
                  sx={{
                    flex: 1, cursor: "pointer", p: 1.5, textAlign: "center",
                    borderColor: settings.mode === "dark" ? "primary.main" : "divider",
                    borderWidth: settings.mode === "dark" ? 2 : 1,
                    "&:hover": { borderColor: "primary.light" },
                  }}
                >
                  <DarkMode sx={{ fontSize: 28, color: settings.mode === "dark" ? "primary.main" : "text.secondary", mb: 0.5 }} />
                  <Typography variant="body2" fontWeight={settings.mode === "dark" ? 600 : 400}>Dark</Typography>
                </Card>
                <Card
                  onClick={() => setMode("light")}
                  sx={{
                    flex: 1, cursor: "pointer", p: 1.5, textAlign: "center",
                    borderColor: settings.mode === "light" ? "primary.main" : "divider",
                    borderWidth: settings.mode === "light" ? 2 : 1,
                    "&:hover": { borderColor: "primary.light" },
                  }}
                >
                  <LightMode sx={{ fontSize: 28, color: settings.mode === "light" ? "primary.main" : "text.secondary", mb: 0.5 }} />
                  <Typography variant="body2" fontWeight={settings.mode === "light" ? 600 : 400}>Light</Typography>
                </Card>
              </Stack>

              {/* Accent Color */}
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Accent Color</Typography>
              <RadioGroup
                value={settings.accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
              >
                <Stack direction="row" flexWrap="wrap" gap={0}>
                  {ACCENT_NAMES.map((name) => {
                    const color = ACCENT_COLORS[name];
                    const isSelected = settings.accentColor === name;
                    return (
                      <FormControlLabel
                        key={name}
                        value={name}
                        control={<Radio size="small" sx={{ display: "none" }} />}
                        label={
                          <Box
                            sx={{
                              width: 36, height: 36, borderRadius: "50%",
                              bgcolor: color.main,
                              border: isSelected ? `3px solid ${color.light}` : "3px solid transparent",
                              outline: isSelected ? `2px solid ${color.main}44` : "none",
                              cursor: "pointer",
                              transition: "all 0.15s ease",
                              "&:hover": { transform: "scale(1.1)" },
                            }}
                          />
                        }
                        sx={{ m: 0, mr: 0.5 }}
                      />
                    );
                  })}
                </Stack>
              </RadioGroup>
            </CardContent>
          </Card>
        </Grid>

        {/* Data Management */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ textTransform: "uppercase", letterSpacing: "0.05em", color: "text.secondary", fontSize: "0.7rem" }}>
                Data Management
              </Typography>

              <Alert severity="info" variant="outlined" sx={{ mb: 2, fontSize: "0.75rem" }}>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Info sx={{ fontSize: 14 }} />
                  <Typography variant="caption">Local storage size: {getDataSize()}</Typography>
                </Stack>
              </Alert>

              <Stack spacing={1.5}>
                <Button variant="outlined" fullWidth startIcon={<FileDownload />} onClick={handleExportJSON} sx={{ justifyContent: "flex-start" }}>
                  Backup Data (JSON)
                </Button>
                <Button variant="outlined" fullWidth startIcon={<FileDownload />} onClick={handleExportAll} sx={{ justifyContent: "flex-start" }}>
                  Export All Data (Excel)
                </Button>
                <Button variant="outlined" fullWidth startIcon={<FileUpload />} onClick={handleImportData} sx={{ justifyContent: "flex-start" }}>
                  Import Data (JSON Backup)
                </Button>
                <Divider sx={{ my: 1 }} />
                <Button variant="outlined" fullWidth color="error" startIcon={<DeleteForever />} onClick={() => setResetDialogOpen(true)} sx={{ justifyContent: "flex-start" }}>
                  Reset All Data
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* About */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ textTransform: "uppercase", letterSpacing: "0.05em", color: "text.secondary", fontSize: "0.7rem" }}>
                About
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">Application</Typography>
                  <Typography variant="body2" fontWeight={600}>DreamzHub Business Intelligence</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">Version</Typography>
                  <Typography variant="body2" fontWeight={600}>0.1.0</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">Platform</Typography>
                  <Typography variant="body2" fontWeight={600}>dreamzhub.in</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Reset Confirmation Dialog */}
      <Dialog open={resetDialogOpen} onClose={() => setResetDialogOpen(false)}>
        <DialogTitle>Reset All Data</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            This will restore all products, campaigns, orders, and customers to the sample data.
            Your changes will be lost. This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleReset}>
            Reset Everything
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snackbar} autoHideDuration={3000} onClose={() => setSnackbar("")} message={snackbar} />
    </Box>
  );
}
