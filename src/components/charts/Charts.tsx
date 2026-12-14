import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from "recharts";
import { Card, CardContent, Typography } from "@mui/material";

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#22d3ee", "#ef4444", "#ec4899", "#8b5cf6", "#14b8a6"];

const TOOLTIP_STYLE = { background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 8 };

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  height?: number;
}

export function ChartCard({ title, subtitle, children, height = 280 }: ChartCardProps) {
  return (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardContent sx={{ display: "flex", flexDirection: "column", flexGrow: 1, p: 2, "&:last-child": { pb: 2 } }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
            {subtitle}
          </Typography>
        )}
        <ResponsiveContainer width="100%" height={height}>
          {children}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface SparkLineProps {
  data: { date: string; value: number }[];
  color?: string;
}

export function SparkLine({ data, color = "#6366f1" }: SparkLineProps) {
  return (
    <ResponsiveContainer width="100%" height={60}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`spark-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          fill={`url(#spark-${color.replace("#", "")})`}
          strokeWidth={2}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

interface RevenueLineProps {
  data: { date: string; revenue: number; adSpend: number }[];
}

export function RevenueLineChart({ data }: RevenueLineProps) {
  return (
    <ChartCard title="Revenue vs Ad Spend" subtitle="Daily trend over 60 days">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend />
        <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} dot={false} name="Revenue" />
        <Line type="monotone" dataKey="adSpend" stroke="#f59e0b" strokeWidth={2} dot={false} name="Ad Spend" />
      </LineChart>
    </ChartCard>
  );
}

interface VisitorsAreaProps {
  data: { date: string; visitors: number; orders: number }[];
}

export function VisitorsAreaChart({ data }: VisitorsAreaProps) {
  return (
    <ChartCard title="Visitors vs Orders" subtitle="Traffic and conversion trend">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="visitorsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend />
        <Area type="monotone" dataKey="visitors" stroke="#6366f1" fill="url(#visitorsGrad)" strokeWidth={2} name="Visitors" />
        <Area type="monotone" dataKey="orders" stroke="#22c55e" fill="url(#ordersGrad)" strokeWidth={2} name="Orders" />
      </AreaChart>
    </ChartCard>
  );
}

interface PieData {
  name: string;
  value: number;
}

interface StatusPieProps {
  data: PieData[];
  title: string;
}

export function StatusPieChart({ data, title }: StatusPieProps) {
  return (
    <ChartCard title={title} height={250}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={90}
          paddingAngle={2}
          dataKey="value"
          label={({ name, percent }: { name?: string; percent?: number }) =>
            `${name || ""} ${((percent ?? 0) * 100).toFixed(0)}%`
          }
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={TOOLTIP_STYLE} />
      </PieChart>
    </ChartCard>
  );
}

interface HorizontalBarProps {
  data: { name: string; value: number }[];
  title: string;
  color?: string;
}

export function HorizontalBarChart({ data, title, color = "#6366f1" }: HorizontalBarProps) {
  return (
    <ChartCard title={title} height={Math.max(200, data.length * 40 + 40)}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ChartCard>
  );
}

interface ChannelBarProps {
  data: { channel: string; visits: number; orders: number; revenue: number }[];
}

export function ChannelBarChart({ data }: ChannelBarProps) {
  return (
    <ChartCard title="Channel Performance" subtitle="Visits and orders by channel">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
        <XAxis dataKey="channel" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend />
        <Bar dataKey="visits" fill="#6366f1" radius={[4, 4, 0, 0]} name="Visits" />
        <Bar dataKey="orders" fill="#22c55e" radius={[4, 4, 0, 0]} name="Orders" />
      </BarChart>
    </ChartCard>
  );
}

interface ConversionBarProps {
  data: { date: string; conversionRate: number }[];
}

export function ConversionTrendChart({ data }: ConversionBarProps) {
  return (
    <ChartCard title="Conversion Rate Trend" subtitle="Daily conversion rate (%)">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
        <YAxis tick={{ fontSize: 11 }} unit="%" />
        <Tooltip contentStyle={{ ...TOOLTIP_STYLE, border: "1px solid #22d3ee" }} />
        <Line type="monotone" dataKey="conversionRate" stroke="#22d3ee" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartCard>
  );
}
