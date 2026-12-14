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
} from "@mui/material";
import { FileDownload, FileUpload, Add, Delete } from "@mui/icons-material";
import { useAppStore } from "../store";
import { Grid } from "@mui/material";
import { ChartCard, StatusPieChart } from "../components/charts/Charts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { exportToExcel, importFromExcel } from "../excel";
import DateRangeFilter, {
  isInDateRange,
  type DateRange,
} from "../components/DateRangeFilter";
import type { Campaign } from "../types";

const emptyCampaign: Omit<Campaign, "id"> = {
  name: "",
  platform: "google",
  status: "active",
  budget: 0,
  spent: 0,
  impressions: 0,
  clicks: 0,
  conversions: 0,
  revenue: 0,
  startDate: new Date().toISOString().split("T")[0],
};

export default function Campaigns() {
  const campaigns = useAppStore((s) => s.campaigns);
  const addCampaign = useAppStore((s) => s.addCampaign);
  const deleteCampaign = useAppStore((s) => s.deleteCampaign);
  const setCampaigns = useAppStore((s) => s.setCampaigns);
  const [tab, setTab] = useState(0);
  const [dateRange, setDateRange] = useState<DateRange>({ from: "", to: "" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyCampaign);
  const fileRef = useRef<HTMLInputElement>(null);

  const update = (c: Campaign[]) => {
    setCampaigns(c);
  };

  const filtered = useMemo(() => {
    let result = campaigns;
    if (tab === 1) result = result.filter((c) => c.platform === "google");
    else if (tab === 2) result = result.filter((c) => c.platform === "meta");
    result = result.filter((c) => isInDateRange(c.startDate, dateRange));
    return result;
  }, [campaigns, tab, dateRange]);

  const handleExport = () =>
    exportToExcel(
      filtered.map((c) => ({
        Name: c.name,
        Platform: c.platform,
        Status: c.status,
        Budget: c.budget,
        Spent: c.spent,
        Impressions: c.impressions,
        Clicks: c.clicks,
        Conversions: c.conversions,
        Revenue: c.revenue,
        ROAS: c.spent > 0 ? (c.revenue / c.spent).toFixed(2) : "0",
        CPC: c.clicks > 0 ? (c.spent / c.clicks).toFixed(2) : "0",
        CTR: c.impressions > 0 ? ((c.clicks / c.impressions) * 100).toFixed(2) + "%" : "0%",
        StartDate: c.startDate,
        EndDate: c.endDate || "",
      })),
      `dreamzhub_campaigns_${tab === 0 ? "all" : tab === 1 ? "google" : "meta"}`
    );

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await importFromExcel(file);
      const imported: Campaign[] = rows.map((r, i) => ({
        id: `cmp-imp-${Date.now()}-${i}`,
        name: String(r.Name || r.name || ""),
        platform: (String(r.Platform || r.platform || "google") as "google" | "meta"),
        status: (String(r.Status || r.status || "active") as "active" | "paused" | "ended"),
        budget: Number(r.Budget || r.budget || 0),
        spent: Number(r.Spent || r.spent || 0),
        impressions: Number(r.Impressions || r.impressions || 0),
        clicks: Number(r.Clicks || r.clicks || 0),
        conversions: Number(r.Conversions || r.conversions || 0),
        revenue: Number(r.Revenue || r.revenue || 0),
        startDate: String(r.StartDate || r.startDate || new Date().toISOString().split("T")[0]),
        endDate: r.EndDate ? String(r.EndDate) : undefined,
      }));
      update([...campaigns, ...imported]);
    } catch {
      alert("Failed to import file. Check the format.");
    }
    e.target.value = "";
  };

  const handleAdd = () => {
    if (!form.name) return;
    addCampaign(form);
    setForm(emptyCampaign);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    deleteCampaign(id);
  };

  const totalSpent = filtered.reduce((s, c) => s + c.spent, 0);
  const totalRevenue = filtered.reduce((s, c) => s + c.revenue, 0);
  const roas = totalSpent > 0 ? (totalRevenue / totalSpent).toFixed(2) : "0";

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Campaigns
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {filtered.length} campaigns | ROAS: {roas}x | Spend: Rs.{" "}
            {totalSpent.toLocaleString("en-IN")}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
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

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Tab label="All" />
          <Tab label="Google Ads" />
          <Tab label="Meta Ads" />
        </Tabs>
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </Box>

      <TableContainer component={Paper} sx={{ border: "1px solid", borderColor: "divider" }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Campaign</TableCell>
              <TableCell>Platform</TableCell>
              <TableCell align="right">Budget</TableCell>
              <TableCell align="right">Spent</TableCell>
              <TableCell align="right">Clicks</TableCell>
              <TableCell align="right">Conversions</TableCell>
              <TableCell align="right">Revenue</TableCell>
              <TableCell align="right">ROAS</TableCell>
              <TableCell align="center">Status</TableCell>
              <TableCell align="center"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>
                    {c.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={c.platform === "google" ? "Google" : "Meta"}
                    size="small"
                    color={c.platform === "google" ? "primary" : "secondary"}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell align="right">
                  Rs. {c.budget.toLocaleString("en-IN")}
                </TableCell>
                <TableCell align="right">
                  Rs. {c.spent.toLocaleString("en-IN")}
                </TableCell>
                <TableCell align="right">{c.clicks.toLocaleString("en-IN")}</TableCell>
                <TableCell align="right">{c.conversions}</TableCell>
                <TableCell align="right">
                  Rs. {c.revenue.toLocaleString("en-IN")}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, color: c.spent > 0 && c.revenue / c.spent >= 3 ? "success.main" : c.spent > 0 && c.revenue / c.spent >= 1 ? "warning.main" : "error.main" }}>
                  {c.spent > 0 ? (c.revenue / c.spent).toFixed(2) : "0"}x
                </TableCell>
                <TableCell align="center">
                  <Chip
                    label={c.status}
                    size="small"
                    color={
                      c.status === "active"
                        ? "success"
                        : c.status === "paused"
                        ? "warning"
                        : "default"
                    }
                    variant="outlined"
                  />
                </TableCell>
                <TableCell align="center">
                  <IconButton size="small" onClick={() => handleDelete(c.id)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">No campaigns found</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Grid container spacing={2} sx={{ mt: 3 }}>
        <Grid item xs={12} md={6}>
          <ChartCard title="Revenue vs Spend by Campaign">
            <BarChart data={filtered.map((c) => ({ name: c.name.split(" - ")[0].slice(0, 15), revenue: c.revenue, spent: c.spent }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8 }} />
              <Legend />
              <Bar dataKey="revenue" fill="#22c55e" radius={[4, 4, 0, 0]} name="Revenue" />
              <Bar dataKey="spent" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Spent" />
            </BarChart>
          </ChartCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <StatusPieChart
            data={filtered.map((c) => ({ name: c.name.split(" - ")[0].slice(0, 15), value: c.revenue }))}
            title="Revenue Share by Campaign"
          />
        </Grid>
      </Grid>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Campaign</DialogTitle>
        <DialogContent sx={{ pt: "16px !important" }}>
          <Stack spacing={2}>
            <TextField
              label="Campaign Name"
              fullWidth
              size="small"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Platform"
                fullWidth
                size="small"
                value={form.platform}
                onChange={(e) =>
                  setForm({ ...form, platform: e.target.value as "google" | "meta" })
                }
              >
                <MenuItem value="google">Google Ads</MenuItem>
                <MenuItem value="meta">Meta Ads</MenuItem>
              </TextField>
              <TextField
                select
                label="Status"
                fullWidth
                size="small"
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as "active" | "paused" | "ended",
                  })
                }
              >
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="paused">Paused</MenuItem>
                <MenuItem value="ended">Ended</MenuItem>
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Budget (Rs.)"
                type="number"
                fullWidth
                size="small"
                value={form.budget || ""}
                onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })}
              />
              <TextField
                label="Spent (Rs.)"
                type="number"
                fullWidth
                size="small"
                value={form.spent || ""}
                onChange={(e) => setForm({ ...form, spent: Number(e.target.value) })}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Clicks"
                type="number"
                fullWidth
                size="small"
                value={form.clicks || ""}
                onChange={(e) => setForm({ ...form, clicks: Number(e.target.value) })}
              />
              <TextField
                label="Conversions"
                type="number"
                fullWidth
                size="small"
                value={form.conversions || ""}
                onChange={(e) =>
                  setForm({ ...form, conversions: Number(e.target.value) })
                }
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Revenue (Rs.)"
                type="number"
                fullWidth
                size="small"
                value={form.revenue || ""}
                onChange={(e) => setForm({ ...form, revenue: Number(e.target.value) })}
              />
              <TextField
                label="Impressions"
                type="number"
                fullWidth
                size="small"
                value={form.impressions || ""}
                onChange={(e) =>
                  setForm({ ...form, impressions: Number(e.target.value) })
                }
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Start Date"
                type="date"
                fullWidth
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
              <TextField
                label="End Date"
                type="date"
                fullWidth
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
                value={form.endDate || ""}
                onChange={(e) => setForm({ ...form, endDate: e.target.value || undefined })}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>
            Add Campaign
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
