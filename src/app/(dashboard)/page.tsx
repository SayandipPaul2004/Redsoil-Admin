"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  BellRing,
  IndianRupee,
  PackagePlus,
  ShoppingCart,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";

const TONES = {
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  violet:
    "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  green:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const compact = (n: number) =>
  new Intl.NumberFormat("en-IN", { notation: "compact" }).format(n);

// ---------- Sample data: replace with your API ----------

// Today's orders by stage
const PIPELINE = [
  { label: "Pending", count: 5, tone: TONES.amber, bar: "bg-amber-500" },
  { label: "Packed", count: 4, tone: TONES.sky, bar: "bg-sky-500" },
  {
    label: "Out for delivery",
    count: 6,
    tone: TONES.violet,
    bar: "bg-violet-500",
  },
  { label: "Delivered", count: 9, tone: TONES.green, bar: "bg-emerald-500" },
];
const TODAY_ORDERS = PIPELINE.reduce((s, p) => s + p.count, 0);
const TO_DELIVER = TODAY_ORDERS - PIPELINE[3].count;

const WEEK = [
  { day: "Mon", revenue: 12400 },
  { day: "Tue", revenue: 14800 },
  { day: "Wed", revenue: 11200 },
  { day: "Thu", revenue: 16900 },
  { day: "Fri", revenue: 15300 },
  { day: "Sat", revenue: 21600 },
  { day: "Sun", revenue: 18450 },
];
const WEEK_TOTAL = WEEK.reduce((s, d) => s + d.revenue, 0);

const LIFETIME = { revenue: 1248650, orders: 1842 };

const SLOTS = [
  { name: "7–9 AM", orders: 6, delivered: 6 },
  { name: "9–11 AM", orders: 7, delivered: 3 },
  { name: "4–6 PM", orders: 6, delivered: 0 },
  { name: "6–8 PM", orders: 5, delivered: 0 },
];

const TOP_PRODUCTS = [
  { name: "Oyster mushroom", sold: 142 },
  { name: "Button mushroom", sold: 98 },
  { name: "Milky mushroom", sold: 76 },
  { name: "Dried oyster", sold: 41 },
  { name: "Oyster grow kit", sold: 27 },
];

const ORDERS = [
  {
    id: "ORD-1008",
    name: "Ananya Sen",
    total: 330,
    status: "Pending",
    tone: TONES.amber,
    when: "4 min ago",
    isNew: true,
  },
  {
    id: "ORD-1007",
    name: "Rahul Ghosh",
    total: 270,
    status: "Pending",
    tone: TONES.amber,
    when: "18 min ago",
    isNew: true,
  },
  {
    id: "ORD-1006",
    name: "Priya Sharma",
    total: 349,
    status: "Packed",
    tone: TONES.sky,
    when: "55 min ago",
    isNew: false,
  },
  {
    id: "ORD-1005",
    name: "Arjun Mitra",
    total: 500,
    status: "Out for delivery",
    tone: TONES.violet,
    when: "3 hr ago",
    isNew: false,
  },
  {
    id: "ORD-1004",
    name: "Sneha Dutta",
    total: 250,
    status: "Delivered",
    tone: TONES.green,
    when: "Yesterday",
    isNew: false,
  },
];
const NEW_ORDERS = ORDERS.filter((o) => o.isNew).length;

const STATS = [
  {
    label: "Today's orders",
    value: String(TODAY_ORDERS),
    note: "+8.1% vs yesterday",
    good: true,
    icon: ShoppingCart,
    tone: TONES.violet,
    href: "/orders",
  },
  {
    label: "Today's revenue",
    value: inr(18450),
    note: "+12.4% vs yesterday",
    good: true,
    icon: IndianRupee,
    tone: TONES.green,
    href: "/analytics",
  },
  {
    label: "Pending delivery",
    value: String(TO_DELIVER),
    note: `${PIPELINE[0].count} still to pack`,
    good: false,
    icon: Truck,
    tone: TONES.amber,
    href: "/delivery",
  },
  {
    label: "Lifetime revenue",
    value: inr(LIFETIME.revenue),
    note: `${LIFETIME.orders.toLocaleString("en-IN")} orders so far`,
    good: false,
    icon: Wallet,
    tone: TONES.sky,
    href: "/analytics",
  },
];

const ACTIONS = [
  {
    label: "Manage orders",
    short: "Orders",
    href: "/orders",
    icon: ShoppingCart,
  },
  {
    label: "Restock inventory",
    short: "Restock",
    href: "/inventory",
    icon: PackagePlus,
  },
  {
    label: "Plan deliveries",
    short: "Deliveries",
    href: "/delivery",
    icon: Truck,
  },
];

function Panel({
  title,
  description,
  className = "",
  children,
}: {
  title: string;
  description: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card
      className={`min-w-0 gap-4 rounded-2xl py-4 shadow-none sm:gap-6 sm:py-6 ${className}`}
    >
      <CardHeader className="px-4 sm:px-6">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">{children}</CardContent>
    </Card>
  );
}

function OverviewContent() {
  const maxSold = Math.max(...TOP_PRODUCTS.map((p) => p.sold));

  return (
    // No big top padding here: the gap under the header was this padding
    // stacking on top of the layout's own padding.
    <div className="mx-auto w-full min-w-0 max-w-screen-2xl space-y-4 px-4 pb-4 pt-0 sm:space-y-6 sm:px-6 sm:pb-6 lg:px-8">
      {/* Header: quick actions are 3 compact tiles on mobile, pills on desktop */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Overview
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            How your mushroom store is doing today.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-3">
          {ACTIONS.map((a, i) => (
            <Link
              key={a.href}
              href={a.href}
              className={`flex h-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium sm:h-12 sm:flex-row sm:gap-2 sm:rounded-full sm:px-6 sm:text-sm ${
                i === 0
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border hover:bg-muted"
              }`}
            >
              <a.icon className="size-4" />
              <span className="sm:hidden">{a.short}</span>
              <span className="hidden sm:inline">{a.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* New orders alert */}
      {NEW_ORDERS > 0 && (
        <Link
          href="/orders"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 pl-4 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
        >
          <span className="flex min-w-0 items-center gap-2">
            <BellRing className="size-4 shrink-0" />
            <span className="truncate">
              {NEW_ORDERS} new {NEW_ORDERS === 1 ? "order" : "orders"} from your
              website
            </span>
          </span>
          <span className="shrink-0 underline underline-offset-4">Review</span>
        </Link>
      )}

      {/* Stats: 2x2 on mobile, 4 across on wide screens */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {STATS.map((s) => (
          <Link key={s.label} href={s.href} className="min-w-0 rounded-2xl">
            <Card className="h-full min-w-0 rounded-2xl py-4 shadow-none transition-colors hover:bg-muted/40 sm:py-6">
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
                    className={`truncate text-xs ${s.good ? "text-emerald-600" : "text-muted-foreground"}`}
                  >
                    {s.note}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Revenue + today's pipeline */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Revenue this week"
          description="Daily sales in rupees."
          className="lg:col-span-2"
        >
          <p className="mb-3 flex flex-wrap items-baseline gap-x-2 text-2xl font-bold tabular-nums">
            {inr(WEEK_TOTAL)}
            <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
              <TrendingUp className="size-4" /> 12.4% vs last week
            </span>
          </p>
          <ChartContainer
            config={{ revenue: { label: "Revenue (₹)", color: "#10b981" } }}
            className="-ml-2 h-56 w-full sm:h-72"
          >
            <BarChart data={WEEK} margin={{ left: 0, right: 4 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={40}
                tickFormatter={compact}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={8} />
            </BarChart>
          </ChartContainer>
        </Panel>

        <Panel
          title="Today's orders"
          description={
            <Link href="/orders" className="underline underline-offset-4">
              Open the orders page
            </Link>
          }
        >
          <div className="space-y-4">
            {PIPELINE.map((p) => (
              <div key={p.label} className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{p.label}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {p.count}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${p.bar}`}
                    style={{ width: `${(p.count / TODAY_ORDERS) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Delivery slots + top products */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Delivery slots today"
          description="Delivered so far in each slot."
        >
          <div className="space-y-4">
            {SLOTS.map((s) => (
              <div key={s.name} className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {s.delivered} of {s.orders} delivered
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${(s.delivered / s.orders) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Top products" description="Units sold this week.">
          <div className="space-y-4">
            {TOP_PRODUCTS.map((p) => (
              <div key={p.name} className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium">{p.name}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {p.sold}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${(p.sold / maxSold) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Recent orders */}
      <Panel
        title="Recent orders"
        description={
          <Link href="/orders" className="underline underline-offset-4">
            See all orders
          </Link>
        }
      >
        <div className="divide-y">
          {ORDERS.map((o) => (
            <Link
              key={o.id}
              href="/orders"
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:py-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{o.name}</p>
                  {o.isNew && (
                    <Badge className="shrink-0 border-0 bg-emerald-600 text-white">
                      New
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {o.id}, {o.when}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
                <span className="tabular-nums">{inr(o.total)}</span>
                <Badge className={`border-0 ${o.tone}`}>{o.status}</Badge>
              </div>
            </Link>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<Skeleton className="m-4 h-96 rounded-2xl sm:m-6" />}>
      <OverviewContent />
    </Suspense>
  );
}
