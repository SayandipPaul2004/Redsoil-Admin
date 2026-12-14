"use client";

import { Suspense, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  Download,
  IndianRupee,
  Receipt,
  Repeat,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Sample data: replace with your API
const point = (label: string, revenue: number, orders: number) => ({
  label,
  revenue,
  orders,
});

const RANGES = {
  "7 days": {
    data: [
      point("Mon", 12400, 16),
      point("Tue", 14800, 19),
      point("Wed", 11200, 14),
      point("Thu", 16900, 22),
      point("Fri", 15300, 20),
      point("Sat", 21600, 29),
      point("Sun", 18450, 24),
    ],
    repeat: 58,
    change: { revenue: 12.4, orders: 8.1, average: 4, repeat: 2.5 },
  },
  "30 days": {
    data: [
      point("Week 1", 84200, 112),
      point("Week 2", 91800, 124),
      point("Week 3", 88600, 118),
      point("Week 4", 104300, 139),
    ],
    repeat: 61,
    change: { revenue: 9.3, orders: 6.7, average: 2.4, repeat: -1.2 },
  },
  "12 months": {
    data: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ].map((m, i) =>
      point(
        m,
        240000 + i * 14000 + (i % 3) * 18000,
        320 + i * 17 + (i % 3) * 22,
      ),
    ),
    repeat: 64,
    change: { revenue: 24.8, orders: 19.5, average: 4.4, repeat: 6.3 },
  },
};
type Range = keyof typeof RANGES;

// Shares of total orders, in percent
const CATEGORIES = [
  { name: "Fresh", value: 58, fill: "#10b981" },
  { name: "Dried", value: 18, fill: "#8b5cf6" },
  { name: "Grow kits", value: 15, fill: "#f59e0b" },
  { name: "Spawn", value: 9, fill: "#0ea5e9" },
];
const PRODUCTS = [
  { name: "Oyster", sold: 420 },
  { name: "Button", sold: 310 },
  { name: "Milky", sold: 220 },
  { name: "Dried oyster", sold: 140 },
  { name: "Grow kit", sold: 96 },
];
const SLOTS = [
  { name: "7–9 AM", share: 32 },
  { name: "9–11 AM", share: 34 },
  { name: "4–6 PM", share: 21 },
  { name: "6–8 PM", share: 13 },
];

const CONFIG = {
  revenue: { label: "Revenue (₹)", color: "#10b981" },
  orders: { label: "Orders", color: "#8b5cf6" },
  sold: { label: "Units sold", color: "#f59e0b" },
  share: { label: "Share (%)", color: "#0ea5e9" },
};

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const compact = (n: number) =>
  new Intl.NumberFormat("en-IN", { notation: "compact" }).format(n);

function ChartCard({
  title,
  hint,
  className = "",
  children,
}: {
  title: string;
  hint: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card
      className={`min-w-0 gap-4 rounded-2xl py-4 shadow-none sm:gap-6 sm:py-6 ${className}`}
    >
      <CardHeader className="px-4 sm:px-6">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{hint}</CardDescription>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">{children}</CardContent>
    </Card>
  );
}

function AnalyticsContent() {
  const [range, setRange] = useState<Range>("7 days");
  const { data, repeat, change } = RANGES[range];
  const revenue = data.reduce((s, d) => s + d.revenue, 0);
  const orders = data.reduce((s, d) => s + d.orders, 0);

  const stats = [
    {
      label: "Revenue",
      value: inr(revenue),
      change: change.revenue,
      icon: IndianRupee,
      tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      label: "Orders",
      value: orders.toLocaleString("en-IN"),
      change: change.orders,
      icon: ShoppingCart,
      tone: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
    },
    {
      label: "Average order",
      value: inr(revenue / orders),
      change: change.average,
      icon: Receipt,
      tone: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      label: "Repeat buyers",
      value: `${repeat}%`,
      change: change.repeat,
      icon: Repeat,
      tone: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
    },
  ];

  function exportCsv() {
    const csv = [
      "Period,Revenue,Orders",
      ...data.map((d) => `${d.label},${d.revenue},${d.orders}`),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `redsoil-${range.replace(" ", "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    // No big top padding here: the gap under the header was this padding
    // stacking on top of the layout's own padding.
    <div className="mx-auto w-full min-w-0 max-w-screen-2xl space-y-4 px-4 pb-4 pt-0 sm:space-y-6 sm:px-6 sm:pb-6 lg:px-8">
      {/* Header: title + export on one row, range tabs below (mobile/tablet);
          everything on one row from lg up */}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Analytics
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Sales, products and delivery performance.
          </p>
        </div>

        <Button
          variant="outline"
          aria-label="Export CSV"
          className="order-2 h-10 shrink-0 rounded-full px-3 sm:h-11 sm:px-6 lg:order-3"
          onClick={exportCsv}
        >
          <Download className="size-4" />
          <span className="hidden sm:inline">Export CSV</span>
        </Button>

        <Tabs
          value={range}
          onValueChange={(v) => setRange(v as Range)}
          className="order-3 w-full lg:order-2 lg:w-auto"
        >
          <TabsList className="grid w-full grid-cols-3 lg:inline-flex lg:w-auto">
            {Object.keys(RANGES).map((r) => (
              <TabsTrigger key={r} value={r} className="px-3 sm:px-4">
                {r}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Stats: 2x2 on mobile, 4 across on wide screens */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <Card
            key={s.label}
            className="min-w-0 rounded-2xl py-4 shadow-none sm:py-6"
          >
            <CardContent className="flex min-w-0 flex-col items-start gap-3 px-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
              <div
                className={`grid size-10 shrink-0 place-items-center rounded-xl sm:size-12 sm:rounded-2xl 2xl:size-14 ${s.tone}`}
              >
                <s.icon className="size-5 sm:size-6" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm text-muted-foreground">
                  {s.label}
                </p>
                <p className="truncate text-xl font-bold tabular-nums sm:text-2xl xl:text-xl 2xl:text-2xl">
                  {s.value}
                </p>
                <p
                  className={`flex items-center gap-1 text-xs ${s.change >= 0 ? "text-emerald-600" : "text-red-600"}`}
                >
                  {s.change >= 0 ? (
                    <TrendingUp className="size-3 shrink-0" />
                  ) : (
                    <TrendingDown className="size-3 shrink-0" />
                  )}
                  <span className="truncate">
                    {Math.abs(s.change)}% vs previous
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Revenue trend"
          hint={`Sales over the last ${range}.`}
          className="lg:col-span-2"
        >
          <ChartContainer
            config={CONFIG}
            className="h-56 w-full sm:h-72 lg:h-80"
          >
            <AreaChart data={data} margin={{ left: 0, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={12}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={40}
                tickFormatter={compact}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                dataKey="revenue"
                type="monotone"
                stroke="var(--color-revenue)"
                strokeWidth={2.5}
                fill="var(--color-revenue)"
                fillOpacity={0.15}
              />
            </AreaChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard title="Sales by category" hint="Share of all-time orders.">
          <ChartContainer
            config={CONFIG}
            className="mx-auto aspect-square h-52 w-full sm:h-56"
          >
            <PieChart>
              <ChartTooltip
                content={<ChartTooltipContent nameKey="name" hideLabel />}
              />
              <Pie
                data={CATEGORIES}
                dataKey="value"
                nameKey="name"
                innerRadius="60%"
                outerRadius="90%"
                paddingAngle={3}
              >
                {CATEGORIES.map((c) => (
                  <Cell key={c.name} fill={c.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 px-2 text-sm sm:px-0">
            {CATEGORIES.map((c) => (
              <p key={c.name} className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: c.fill }}
                />
                <span className="truncate">{c.name}</span>
                <span className="ml-auto text-muted-foreground">
                  {c.value}%
                </span>
              </p>
            ))}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <ChartCard title="Orders" hint={`Order count over the last ${range}.`}>
          <ChartContainer config={CONFIG} className="h-56 w-full sm:h-64">
            <BarChart data={data}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={12}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="orders" fill="var(--color-orders)" radius={8} />
            </BarChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard title="Top products" hint="All-time units sold.">
          <ChartContainer config={CONFIG} className="h-56 w-full sm:h-64">
            <BarChart data={PRODUCTS} layout="vertical" margin={{ left: 0 }}>
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={84}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="sold" fill="var(--color-sold)" radius={8} />
            </BarChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="Popular delivery slots"
          hint="Share of all-time orders."
          className="lg:col-span-2 xl:col-span-1"
        >
          <ChartContainer config={CONFIG} className="h-56 w-full sm:h-64">
            <BarChart data={SLOTS}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={8}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="share" fill="var(--color-share)" radius={8} />
            </BarChart>
          </ChartContainer>
        </ChartCard>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<Skeleton className="m-4 h-96 rounded-2xl sm:m-6" />}>
      <AnalyticsContent />
    </Suspense>
  );
}
