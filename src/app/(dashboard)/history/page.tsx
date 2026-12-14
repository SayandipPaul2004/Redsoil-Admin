"use client";

import { useState } from "react";
import {
  Boxes,
  CircleCheck,
  CircleX,
  Clock,
  Download,
  History,
  RotateCcw,
  Search,
  Settings,
  ShoppingCart,
  Truck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TYPES = {
  Orders: {
    icon: ShoppingCart,
    tone: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  },
  Inventory: {
    icon: Boxes,
    tone: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  Delivery: {
    icon: Truck,
    tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  Customers: {
    icon: Users,
    tone: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
  Settings: {
    icon: Settings,
    tone: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
};
type Type = keyof typeof TYPES;

type Log = {
  id: number;
  type: Type;
  title: string;
  detail: string;
  by: string;
  daysAgo: number;
  time: string;
};

const log = (
  id: number,
  type: Type,
  title: string,
  detail: string,
  by: string,
  daysAgo: number,
  time: string,
): Log => ({ id, type, title, detail, by, daysAgo, time });

// Sample data: replace with your API (newest first)
const LOGS = [
  log(
    1,
    "Orders",
    "New order ORD-1008",
    "Ananya Sen, ₹330, cash on delivery",
    "System",
    0,
    "10:42 AM",
  ),
  log(
    2,
    "Delivery",
    "ORD-1005 out for delivery",
    "Assigned to Rakesh Das",
    "Sayandip Paul",
    0,
    "9:15 AM",
  ),
  log(
    3,
    "Inventory",
    "Oyster mushroom restocked",
    "Added 30 packs",
    "Sayandip Paul",
    0,
    "7:05 AM",
  ),
  log(
    4,
    "Orders",
    "ORD-1004 delivered",
    "₹220, paid online",
    "Imran Sheikh",
    1,
    "5:30 PM",
  ),
  log(
    5,
    "Customers",
    "Customer added",
    "Priya Sharma, Gariahat",
    "Sayandip Paul",
    1,
    "11:20 AM",
  ),
  log(
    6,
    "Settings",
    "Delivery fee changed",
    "From ₹30 to ₹40",
    "Sayandip Paul",
    3,
    "4:00 PM",
  ),
  log(
    7,
    "Delivery",
    "Delivery failed: ORD-1003",
    "Customer not reachable",
    "Suman Roy",
    5,
    "6:45 PM",
  ),
  log(
    8,
    "Inventory",
    "Shiitake sold out",
    "Stock reached 0 packs",
    "System",
    12,
    "2:10 PM",
  ),
  log(
    9,
    "Customers",
    "Customer details updated",
    "Kabir Khan changed his address",
    "Sayandip Paul",
    24,
    "12:00 PM",
  ),
];

type Payment = {
  id: string;
  order: string;
  name: string;
  method: "UPI" | "Card" | "Cash";
  amount: number;
  status: "Paid" | "Pending" | "Failed" | "Refunded";
  daysAgo: number;
  time: string;
};

const pay = (
  n: number,
  order: string,
  name: string,
  method: Payment["method"],
  amount: number,
  status: Payment["status"],
  daysAgo: number,
  time: string,
): Payment => ({
  id: `TXN-${n}`,
  order,
  name,
  method,
  amount,
  status,
  daysAgo,
  time,
});

// Sample data: replace with your API (newest first)
const PAYMENTS = [
  pay(5008, "ORD-1008", "Ananya Sen", "Cash", 330, "Pending", 0, "10:42 AM"),
  pay(5007, "ORD-1007", "Rahul Ghosh", "UPI", 240, "Paid", 0, "9:58 AM"),
  pay(5004, "ORD-1004", "Sneha Dutta", "Card", 220, "Paid", 1, "1:12 PM"),
  pay(5003, "ORD-1003", "Kabir Khan", "Cash", 280, "Failed", 5, "6:45 PM"),
  pay(5002, "ORD-1002", "Arjun Mitra", "UPI", 500, "Refunded", 9, "3:20 PM"),
  pay(5001, "ORD-1001", "Priya Sharma", "Cash", 349, "Paid", 16, "5:05 PM"),
];

const STATUS_TONES = {
  Paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  Failed: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  Refunded: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
};
const METHODS = ["All methods", "UPI", "Card", "Cash"];
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const PERIODS: Record<string, number> = {
  "All time": Infinity,
  Today: 0,
  "Last 7 days": 6,
  "Last 30 days": 29,
};
const TABS = ["All", ...Object.keys(TYPES)];
const dayLabel = (d: number) =>
  d === 0 ? "Today" : d === 1 ? "Yesterday" : `${d} days ago`;

export default function HistoryPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("All");
  const [period, setPeriod] = useState("All time");
  const [limit, setLimit] = useState(6);

  const [view, setView] = useState("activity");
  const [status, setStatus] = useState("All");
  const [method, setMethod] = useState("All methods");
  const [selected, setSelected] = useState<Payment | null>(null);
  const isPayments = view === "payments";

  const q = query.trim().toLowerCase();
  const periodPayments = PAYMENTS.filter((x) => x.daysAgo <= PERIODS[period]);
  const payments = periodPayments.filter(
    (x) =>
      (status === "All" || x.status === status) &&
      (method === "All methods" || x.method === method) &&
      `${x.id} ${x.order} ${x.name}`.toLowerCase().includes(q),
  );
  const total = (st: Payment["status"]) =>
    inr(
      periodPayments
        .filter((x) => x.status === st)
        .reduce((t, x) => t + x.amount, 0),
    );
  const inPeriod = LOGS.filter((l) => l.daysAgo <= PERIODS[period]);
  const results = inPeriod.filter(
    (l) =>
      (tab === "All" || l.type === tab) &&
      `${l.title} ${l.detail} ${l.by}`.toLowerCase().includes(q),
  );
  const shown = results.slice(0, limit);
  const days = [...new Set(shown.map((l) => l.daysAgo))];

  const activityStats = [
    {
      label: "All activity",
      value: inPeriod.length,
      icon: History,
      tone: TYPES.Settings.tone,
    },
    ...(["Orders", "Inventory", "Delivery"] as const).map((t) => ({
      label: t,
      value: inPeriod.filter((l) => l.type === t).length,
      icon: TYPES[t].icon,
      tone: TYPES[t].tone,
    })),
  ];

  const stats = isPayments
    ? [
        {
          label: "Collected",
          value: total("Paid"),
          icon: CircleCheck,
          tone: STATUS_TONES.Paid,
        },
        {
          label: "Pending",
          value: total("Pending"),
          icon: Clock,
          tone: STATUS_TONES.Pending,
        },
        {
          label: "Failed",
          value: total("Failed"),
          icon: CircleX,
          tone: STATUS_TONES.Failed,
        },
        {
          label: "Refunded",
          value: total("Refunded"),
          icon: RotateCcw,
          tone: STATUS_TONES.Refunded,
        },
      ]
    : activityStats;

  function exportCsv() {
    if (isPayments) {
      downloadCsv("redsoil-payments.csv", [
        [
          "Transaction",
          "Order",
          "Customer",
          "Method",
          "Amount",
          "Status",
          "When",
          "Time",
        ],
        ...payments.map((x) => [
          x.id,
          x.order,
          x.name,
          x.method,
          x.amount,
          x.status,
          dayLabel(x.daysAgo),
          x.time,
        ]),
      ]);
      return;
    }
    downloadCsv("redsoil-history.csv", [
      ["Type", "Title", "Detail", "By", "When", "Time"],
      ...results.map((l) => [
        l.type,
        l.title,
        l.detail,
        l.by,
        dayLabel(l.daysAgo),
        l.time,
      ]),
    ]);
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">History</h1>
          <p className="text-muted-foreground">
            Every change in your store, newest first.
          </p>
        </div>
        <Button
          className="h-12 w-full rounded-full px-8 text-base sm:h-14 sm:w-auto"
          onClick={exportCsv}
          disabled={(isPayments ? payments : results).length === 0}
        >
          <Download className="size-5" /> Export CSV
        </Button>
      </div>

      <Tabs
        value={view}
        onValueChange={(v) => {
          setView(String(v));
          setQuery("");
        }}
      >
        <TabsList className="!h-auto w-full sm:w-fit">
          <TabsTrigger value="activity" className="h-10 px-6">
            Activity
          </TabsTrigger>
          <TabsTrigger value="payments" className="h-10 px-6">
            Payments
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="rounded-2xl shadow-none">
            <CardContent className="flex flex-col items-start gap-3 px-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
              <div
                className={`grid size-12 shrink-0 place-items-center rounded-2xl sm:size-14 ${s.tone}`}
              >
                <s.icon className="size-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold tabular-nums">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-12 rounded-full pl-11"
            placeholder={
              isPayments
                ? "Search by transaction, order or name"
                : "Search history"
            }
            aria-label="Search history"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select
          value={period}
          onValueChange={(v) => setPeriod(v ?? "All time")}
        >
          <SelectTrigger className="w-full rounded-full px-5 data-[size=default]:h-12 sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            {Object.keys(PERIODS).map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isPayments && (
        <>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs value={status} onValueChange={(v) => setStatus(String(v))}>
              <TabsList className="grid !h-auto w-full grid-cols-3 gap-1 lg:inline-flex lg:w-fit">
                {["All", ...Object.keys(STATUS_TONES)].map((t) => (
                  <TabsTrigger key={t} value={t} className="h-10 px-2 lg:px-4">
                    {t}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Select
              value={method}
              onValueChange={(v) => setMethod(v ?? "All methods")}
            >
              <SelectTrigger className="w-full rounded-full px-5 data-[size=default]:h-12 lg:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                {METHODS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {payments.length === 0 && (
            <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
              No payments found. Clear the search or pick another filter.
            </p>
          )}

          <div className="space-y-3">
            {payments.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setSelected(x)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all duration-500 ease-out hover:shadow-md"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{x.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {x.id}, {x.method}, {dayLabel(x.daysAgo)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
                  <span className="font-bold tabular-nums">
                    {inr(x.amount)}
                  </span>
                  <Badge className={`border-0 ${STATUS_TONES[x.status]}`}>
                    {x.status}
                  </Badge>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <Dialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="w-[calc(100%-1.5rem)] gap-5 rounded-3xl p-6 sm:max-w-md">
          {selected && (
            <>
              <DialogHeader className="text-left">
                <DialogTitle className="text-2xl font-bold">
                  {inr(selected.amount)}
                </DialogTitle>
                <DialogDescription>{selected.id}</DialogDescription>
              </DialogHeader>
              <dl className="space-y-3 rounded-2xl bg-muted/50 p-4 text-sm">
                {[
                  ["Customer", selected.name],
                  ["Order", selected.order],
                  ["Method", selected.method],
                  ["Status", selected.status],
                  ["When", `${dayLabel(selected.daysAgo)}, ${selected.time}`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>

      {!isPayments && (
        <>
          <Tabs
            value={tab}
            onValueChange={(v) => {
              setTab(String(v));
              setLimit(6);
            }}
          >
            <TabsList className="grid !h-auto w-full grid-cols-3 gap-1 lg:inline-flex lg:w-fit">
              {TABS.map((t) => (
                <TabsTrigger key={t} value={t} className="h-10 px-2 lg:px-4">
                  {t}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {results.length === 0 && (
            <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
              No history found. Clear the search or pick another filter.
            </p>
          )}

          {days.map((day) => (
            <Card key={day} className="rounded-2xl shadow-none">
              <CardHeader>
                <CardTitle>{dayLabel(day)}</CardTitle>
              </CardHeader>
              <CardContent>
                <ol>
                  {shown
                    .filter((l) => l.daysAgo === day)
                    .map((l) => {
                      const { icon: Icon, tone } = TYPES[l.type];
                      return (
                        <li
                          key={l.id}
                          className="group relative flex gap-4 pb-6 last:pb-0"
                        >
                          <span className="absolute left-5 top-10 h-full w-px bg-border group-last:hidden" />
                          <div
                            className={`grid size-10 shrink-0 place-items-center rounded-full ${tone}`}
                          >
                            <Icon className="size-4" />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                            <div className="min-w-0">
                              <p className="font-medium">{l.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {l.detail}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground sm:flex-col sm:items-end sm:gap-1">
                              <span>{l.time}</span>
                              <Badge variant="outline">{l.by}</Badge>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                </ol>
              </CardContent>
            </Card>
          ))}

          {results.length > limit && (
            <Button
              variant="outline"
              className="h-12 w-full rounded-full"
              onClick={() => setLimit((n) => n + 6)}
            >
              Load more
            </Button>
          )}
        </>
      )}
    </div>
  );
}
