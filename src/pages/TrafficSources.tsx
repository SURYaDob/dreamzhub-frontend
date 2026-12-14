import { useMemo, useState } from "react";
import { Box, Typography, Grid, Card, CardContent, Divider, Button, Table, TableBody, TableCell, TableHead, TableRow, TableContainer } from "@mui/material";
import { FileDownload } from "@mui/icons-material";
import { useAppStore } from "../store";
import { exportToExcel } from "../excel";
import DateRangeFilter, { isInDateRange, type DateRange } from "../components/DateRangeFilter";
import { ChartCard, ChannelBarChart, StatusPieChart, SparkLine } from "../components/charts/Charts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

export default function TrafficSources() {
  const [dateRange, setDateRange] = useState<DateRange>({ from: "", to: "" });
  const trafficSources = useAppStore((s) => s.trafficSources);

  const filtered = useMemo(() => trafficSources.filter((t) => isInDateRange(t.date, dateRange)), [trafficSources, dateRange]);

  const channelTotals = useMemo(() => {
    const map: Record<string, { channel: string; visits: number; orders: number; revenue: number; bounceRate: number; sessions: number; count: number }> = {};
    filtered.forEach((t) => {
      if (!map[t.channel]) map[t.channel] = { channel: t.channel, visits: 0, orders: 0, revenue: 0, bounceRate: 0, sessions: 0, count: 0 };
      map[t.channel].visits += t.visits;
      map[t.channel].orders += t.orders;
      map[t.channel].revenue += t.revenue;
      map[t.channel].bounceRate += t.bounceRate;
      map[t.channel].sessions += t.avgSessionDuration;
      map[t.channel].count += 1;
    });
    return Object.values(map).map((d) => ({
      ...d,
      avgBounceRate: d.count > 0 ? (d.bounceRate / d.count) : 0,
      avgSession: d.count > 0 ? Math.round(d.sessions / d.count) : 0,
      convRate: d.visits > 0 ? (d.orders / d.visits * 100) : 0,
      revenuePerVisit: d.visits > 0 ? (d.revenue / d.visits) : 0,
    })).sort((a, b) => b.revenue - a.revenue);
  }, [filtered]);

  const dailyByChannel = useMemo(() => {
    const dateMap: Record<string, Record<string, number>> = {};
    filtered.forEach((t) => {
      if (!dateMap[t.date]) dateMap[t.date] = {};
      dateMap[t.date][t.channel] = (dateMap[t.date][t.channel] || 0) + t.visits;
    });
    return Object.entries(dateMap).map(([date, channels]) => ({ date, ...channels }));
  }, [filtered]);

  const channelPie = useMemo(() => channelTotals.map((c) => ({ name: c.channel, value: c.visits })), [channelTotals]);

  const revenuePie = useMemo(() => channelTotals.map((c) => ({ name: c.channel, value: Math.round(c.revenue) })), [channelTotals]);

  const channelSparkData = useMemo(() => {
    const map: Record<string, { date: string; value: number }[]> = {};
    filtered.forEach((t) => {
      if (!map[t.channel]) map[t.channel] = [];
      const existing = map[t.channel].find((d) => d.date === t.date);
      if (existing) existing.value += t.visits;
      else map[t.channel].push({ date: t.date, value: t.visits });
    });
    return map;
  }, [filtered]);

  const handleExport = () => {
    exportToExcel(channelTotals.map((c) => ({
      Channel: c.channel, Visits: c.visits, Orders: c.orders, Revenue: Math.round(c.revenue),
      ConvRate: c.convRate.toFixed(2) + "%", AvgBounceRate: c.avgBounceRate.toFixed(1) + "%",
      AvgSessionDuration: c.avgSession + "s", RevenuePerVisit: c.revenuePerVisit.toFixed(2),
    })), "dreamzhub_traffic_sources");
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Traffic Sources</Typography>
          <Typography variant="body2" color="text.secondary">{filtered.length} data points | {channelTotals.length} channels</Typography>
        </Box>
        <Button variant="outlined" size="small" startIcon={<FileDownload />} onClick={handleExport}>Export</Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <StatusPieChart data={channelPie} title="Traffic by Channel" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatusPieChart data={revenuePie} title="Revenue by Channel" />
        </Grid>
        <Grid item xs={12} md={4}>
          <ChannelBarChart data={channelTotals.map((c) => ({ channel: c.channel, visits: c.visits, orders: c.orders, revenue: 0 }))} />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <ChartCard title="Daily Traffic by Channel" subtitle="Visitor trends across channels" height={320}>
            <BarChart data={dailyByChannel}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8 }} />
              <Legend />
              <Bar dataKey="paid" fill="#6366f1" stackId="a" name="Paid" />
              <Bar dataKey="organic" fill="#22c55e" stackId="a" name="Organic" />
              <Bar dataKey="social" fill="#22d3ee" stackId="a" name="Social" />
              <Bar dataKey="direct" fill="#f59e0b" stackId="a" name="Direct" />
              <Bar dataKey="email" fill="#ec4899" stackId="a" name="Email" />
              <Bar dataKey="referral" fill="#8b5cf6" stackId="a" name="Referral" />
            </BarChart>
          </ChartCard>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Channel Performance</Typography>
              <Divider sx={{ mb: 1 }} />
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Channel</TableCell>
                      <TableCell align="right">Visits</TableCell>
                      <TableCell align="right">Orders</TableCell>
                      <TableCell align="right">Conv Rate</TableCell>
                      <TableCell align="right">Revenue</TableCell>
                      <TableCell align="right">Rev/Visit</TableCell>
                      <TableCell align="right">Bounce Rate</TableCell>
                      <TableCell align="right">Avg Session</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {channelTotals.map((c) => (
                      <TableRow key={c.channel} hover>
                        <TableCell><Typography variant="body2" fontWeight={500} sx={{ textTransform: "capitalize" }}>{c.channel}</Typography></TableCell>
                        <TableCell align="right">{c.visits.toLocaleString("en-IN")}</TableCell>
                        <TableCell align="right">{c.orders.toLocaleString("en-IN")}</TableCell>
                        <TableCell align="right">{c.convRate.toFixed(2)}%</TableCell>
                        <TableCell align="right">Rs. {Math.round(c.revenue).toLocaleString("en-IN")}</TableCell>
                        <TableCell align="right">Rs. {c.revenuePerVisit.toFixed(2)}</TableCell>
                        <TableCell align="right">{c.avgBounceRate.toFixed(1)}%</TableCell>
                        <TableCell align="right">{Math.floor(c.avgSession / 60)}m {c.avgSession % 60}s</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>Traffic Trends</Typography>
              <Divider sx={{ mb: 1 }} />
              {Object.entries(channelSparkData).map(([channel, data]) => (
                <Box key={channel} sx={{ mb: 1 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: "capitalize" }}>{channel}</Typography>
                  <SparkLine data={data.slice(-14)} color={channel === "paid" ? "#6366f1" : channel === "organic" ? "#22c55e" : channel === "social" ? "#22d3ee" : channel === "direct" ? "#f59e0b" : channel === "email" ? "#ec4899" : "#8b5cf6"} />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
