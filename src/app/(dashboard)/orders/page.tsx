"use client";

import { useEffect, useState } from "react";
import {
  BellRing,
  Check,
  Clock,
  Copy,
  Download,
  IndianRupee,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Line = { name: string; qty: number; price: number };

// Orders are placed by customers on the website; the admin only manages them.
type Order = {
  id: string;
  name: string;
  phone: string;
  address: string;
  note?: string;
  items: Line[];
  fee: number; // delivery fee
  payment: string;
  slot: string;
  status: string;
  placedAt: number; // ms timestamp
  seen: boolean; // false = new order the admin has not opened yet
};

const FLOW = ["Pending", "Packed", "Out for delivery", "Delivered"];
const TABS = ["All", ...FLOW, "Cancelled"];
const PAYMENTS = ["COD", "Paid online"];
const SLOTS = ["7–9 AM", "9–11 AM", "4–6 PM", "6–8 PM"];
const NEXT_LABEL: Record<string, string> = {
  Pending: "Mark packed",
  Packed: "Out for delivery",
  "Out for delivery": "Mark delivered",
};

// Sample data: replace with your API
// Takes the current time as an argument: Next.js does not allow Date.now()
// while a client component renders, so the real time is only read in an effect.
const seed = (base: number): Order[] => {
  const minsAgo = (m: number) => base - m * 60000;
  return [
    {
      id: "ORD-1008",
      name: "Ananya Sen",
      phone: "9000000001",
      address: "24/3 Gariahat Road, Ballygunge, Kolkata 700019",
      note: "Please call at the gate.",
      items: [
        { name: "Oyster mushroom", qty: 3, price: 80 },
        { name: "Milky mushroom", qty: 1, price: 90 },
      ],
      fee: 0,
      payment: "COD",
      slot: "7–9 AM",
      status: "Pending",
      placedAt: minsAgo(4),
      seen: false,
    },
    {
      id: "ORD-1007",
      name: "Rahul Ghosh",
      phone: "9000000002",
      address:
        "Flat 5B, Sunrise Apartments, Salt Lake Sector 5, Kolkata 700091",
      items: [{ name: "Button mushroom", qty: 4, price: 60 }],
      fee: 30,
      payment: "Paid online",
      slot: "9–11 AM",
      status: "Pending",
      placedAt: minsAgo(18),
      seen: false,
    },
    {
      id: "ORD-1006",
      name: "Priya Sharma",
      phone: "9000000003",
      address: "9 Lake Gardens, Kolkata 700045",
      items: [{ name: "Oyster grow kit", qty: 1, price: 349 }],
      fee: 0,
      payment: "COD",
      slot: "9–11 AM",
      status: "Packed",
      placedAt: minsAgo(55),
      seen: true,
    },
    {
      id: "ORD-1005",
      name: "Arjun Mitra",
      phone: "9000000004",
      address: "Block C, Action Area 1, Rajarhat New Town, Kolkata 700156",
      items: [{ name: "Dried oyster", qty: 2, price: 250 }],
      fee: 0,
      payment: "COD",
      slot: "4–6 PM",
      status: "Out for delivery",
      placedAt: minsAgo(190),
      seen: true,
    },
    {
      id: "ORD-1004",
      name: "Sneha Dutta",
      phone: "9000000005",
      address: "17 Jadavpur Station Road, Kolkata 700032",
      items: [{ name: "Shiitake", qty: 1, price: 220 }],
      fee: 30,
      payment: "Paid online",
      slot: "4–6 PM",
      status: "Delivered",
      placedAt: minsAgo(1500),
      seen: true,
    },
    {
      id: "ORD-1003",
      name: "Kabir Khan",
      phone: "9000000006",
      address: "88 Park Circus, Kolkata 700017",
      items: [{ name: "Oyster spawn", qty: 2, price: 140 }],
      fee: 30,
      payment: "COD",
      slot: "6–8 PM",
      status: "Cancelled",
      placedAt: minsAgo(3000),
      seen: true,
    },
  ];
};

const TONES: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  Packed: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  "Out for delivery":
    "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  Delivered:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  Cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const subtotal = (o: Order) => o.items.reduce((s, i) => s + i.qty * i.price, 0);
const total = (o: Order) => subtotal(o) + o.fee;
const itemsText = (o: Order) =>
  o.items.map((i) => `${i.name} × ${i.qty}`).join(", ");
const isActive = (o: Order) =>
  ["Pending", "Packed", "Out for delivery"].includes(o.status);
const count = (o: Order[]) => o.length;

const ago = (t: number | null, now: number | null) => {
  if (t === null || now === null) return "Just now";
  const m = Math.max(0, Math.round((now - t) / 60000));
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.floor(h / 24)} d ago`;
};

const Status = ({ s }: { s: string }) => (
  <Badge className={`shrink-0 border-0 ${TONES[s]}`}>{s}</Badge>
);
const NewBadge = () => (
  <Badge className="shrink-0 border-0 bg-emerald-600 text-white">New</Badge>
);
const Pay = ({ p }: { p: string }) => (
  <Badge
    className={`shrink-0 border-0 ${
      p === "COD"
        ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
    }`}
  >
    {p}
  </Badge>
);

function Picker({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? options[0])}>
      <SelectTrigger className="w-full rounded-full px-4 data-[size=default]:h-12 sm:px-5">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-2xl">
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(() => seed(0));
  const [now, setNow] = useState<number | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Runs only in the browser after the first render. With a real API, load
  // the orders here instead of using the sample data.
  useEffect(() => {
    const t = Date.now();
    setNow(t);
    setUpdatedAt(t);
    setOrders(seed(t));
  }, []);
  const [query, setQuery] = useState("");
  const [payment, setPayment] = useState("All payments");
  const [slot, setSlot] = useState("All slots");
  const [tab, setTab] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  // Pull new website orders. Replace the TODO with your API call; any order
  // that is not already in the list comes in as unseen (seen: false).
  async function refresh() {
    setRefreshing(true);
    try {
      // const res = await fetch("/api/orders");
      // const fresh: Order[] = await res.json();
      // setOrders((prev) => {
      //   const known = new Set(prev.map((o) => o.id));
      //   const added = fresh.filter((o) => !known.has(o.id)).map((o) => ({ ...o, seen: false }));
      //   return [...added, ...prev];
      // });
      await new Promise((r) => setTimeout(r, 600));
    } finally {
      setUpdatedAt(Date.now());
      setNow(Date.now());
      setRefreshing(false);
    }
  }

  // Auto-refresh every 30 seconds (also keeps the "x min ago" labels fresh)
  useEffect(() => {
    const id = setInterval(refresh, 30_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = orders.find((o) => o.id === selectedId);
  const q = query.trim().toLowerCase();
  const visible = orders
    .filter(
      (o) =>
        (tab === "All" || o.status === tab) &&
        (payment === "All payments" || o.payment === payment) &&
        (slot === "All slots" || o.slot === slot) &&
        `${o.id} ${o.name} ${o.phone}`.toLowerCase().includes(q),
    )
    .sort((a, b) => b.placedAt - a.placedAt); // newest first

  const tabCount = (s: string) =>
    s === "All" ? orders.length : orders.filter((o) => o.status === s).length;
  const newOrders = orders.filter((o) => !o.seen);
  const notCancelled = orders.filter((o) => o.status !== "Cancelled");
  const delivered = tabCount("Delivered");

  const stats = [
    {
      label: "New orders",
      value: newOrders.length,
      icon: BellRing,
      tone: TONES.Delivered,
    },
    {
      label: "Pending",
      value: tabCount("Pending"),
      icon: Clock,
      tone: TONES.Pending,
    },
    {
      label: "Order value",
      value: inr(notCancelled.reduce((s, o) => s + total(o), 0)),
      icon: IndianRupee,
      tone: TONES.Packed,
    },
    {
      label: "COD to collect",
      value: inr(
        orders
          .filter((o) => o.payment === "COD" && isActive(o))
          .reduce((s, o) => s + total(o), 0),
      ),
      icon: Wallet,
      tone: TONES["Out for delivery"],
    },
  ];

  const patch = (id: string, change: Partial<Order>) =>
    setOrders((list) =>
      list.map((o) => (o.id === id ? { ...o, ...change } : o)),
    );
  const setStatus = (id: string, status: string) =>
    patch(id, { status, seen: true });
  const advance = (o: Order) =>
    setStatus(o.id, FLOW[FLOW.indexOf(o.status) + 1]);
  const markAllSeen = () =>
    setOrders((list) => list.map((o) => ({ ...o, seen: true })));

  function openOrder(id: string) {
    patch(id, { seen: true });
    setConfirming(false);
    setCopied(false);
    setSelectedId(id);
  }

  function exportCsv() {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = visible.map((o) =>
      [
        o.id,
        new Date(o.placedAt).toLocaleString("en-IN"),
        o.name,
        o.phone,
        o.address,
        itemsText(o),
        o.slot,
        subtotal(o),
        o.fee,
        total(o),
        o.payment,
        o.status,
      ]
        .map(esc)
        .join(","),
    );
    const csv = [
      "Order,Placed,Customer,Phone,Address,Items,Slot,Subtotal,Delivery fee,Total,Payment,Status",
      ...rows,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "redsoil-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyDetails(o: Order) {
    const text = [
      `${o.id}, slot ${o.slot}`,
      `${o.name}, ${o.phone}`,
      o.address,
      itemsText(o),
      o.payment === "COD"
        ? `Collect ${inr(total(o))} cash`
        : `Paid online (${inr(total(o))})`,
      o.note ? `Note: ${o.note}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available */
    }
  }

  const actionBtn = (o: Order, className = "") =>
    isActive(o) && (
      <Button
        size="sm"
        className={`whitespace-nowrap rounded-full px-4 ${className}`}
        onClick={() => advance(o)}
      >
        {NEXT_LABEL[o.status]}
      </Button>
    );

  const pill = `${buttonVariants({ variant: "outline", size: "sm" })} h-10 rounded-full border bg-background`;

  return (
    // No padding here: the admin layout already pads the page, so adding
    // more would double the side margins and the gap under the header.
    <div className="mx-auto w-full min-w-0 max-w-screen-2xl space-y-4 sm:space-y-6">
      {/* Header
          mobile:  [title ......... refresh]
                   subtitle + live status
                   fulfilment card
          laptop:  title / subtitle ...... [fulfilment] [refresh] */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 lg:grid-cols-[1fr_auto_auto] lg:items-end lg:gap-x-4">
        <h1 className="col-start-1 row-start-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Orders
        </h1>
        <div className="col-span-2 row-start-2 mt-1 lg:col-span-1 lg:col-start-1">
          <p className="text-sm text-muted-foreground sm:text-base">
            Orders placed on your website show up here.
          </p>
          <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span suppressHydrationWarning>
              Live, updated {ago(updatedAt, now).toLowerCase()}
            </span>
          </p>
        </div>

        <Button
          variant="outline"
          aria-label="Refresh orders"
          disabled={refreshing}
          className="col-start-2 row-start-1 h-10 shrink-0 rounded-full px-3 sm:h-12 sm:px-6 lg:col-start-3 lg:row-span-2 lg:h-14 lg:px-8 lg:text-base"
          onClick={refresh}
        >
          <RefreshCw
            className={`size-4 sm:size-5 ${refreshing ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">Refresh</span>
        </Button>

        <div className="col-span-2 row-start-3 mt-4 rounded-2xl border bg-gradient-to-br from-emerald-50 to-transparent p-4 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:w-72 dark:from-emerald-950/40">
          <div className="mb-3 flex justify-between gap-2 text-sm">
            <span className="font-medium">Fulfilment</span>
            <span className="text-muted-foreground">
              {delivered} of {count(notCancelled)} delivered
            </span>
          </div>
          <div className="h-2 rounded-full bg-emerald-100 dark:bg-emerald-950">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{
                width: `${notCancelled.length ? (delivered / notCancelled.length) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* New-order alert */}
      {newOrders.length > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 pl-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-emerald-800 dark:text-emerald-300">
            <BellRing className="size-4 shrink-0" />
            <span className="truncate">
              {newOrders.length} new{" "}
              {newOrders.length === 1 ? "order" : "orders"} waiting
            </span>
          </p>
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 rounded-full bg-transparent"
            onClick={markAllSeen}
          >
            Mark all seen
          </Button>
        </div>
      )}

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
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters: search on its own row, payment + slot side by side on mobile */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_12rem_12rem]">
        <div className="relative col-span-2 min-w-0 lg:col-span-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-12 rounded-full pl-11"
            placeholder="Search by order, name or phone"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Picker
          value={payment}
          options={["All payments", ...PAYMENTS]}
          onChange={setPayment}
        />
        <Picker
          value={slot}
          options={["All slots", ...SLOTS]}
          onChange={setSlot}
        />
      </div>

      {/* Status tabs (scroll sideways on small screens) + export */}
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
            <TabsList className="w-max">
              {TABS.map((t) => (
                <TabsTrigger key={t} value={t} className="gap-2 px-3 sm:px-4">
                  {t}
                  <span className="text-xs text-muted-foreground">
                    {tabCount(t)}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <Button
          variant="outline"
          aria-label="Export CSV"
          className="h-10 shrink-0 rounded-full px-3 sm:px-4"
          onClick={exportCsv}
          disabled={visible.length === 0}
        >
          <Download className="size-4" />
          <span className="hidden sm:inline">Export CSV</span>
        </Button>
      </div>

      {visible.length === 0 && (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground sm:p-10">
          {orders.length === 0
            ? "No orders yet. Orders placed on your website will appear here."
            : "No orders match. Clear the search or pick another filter."}
        </p>
      )}

      {/* Table: laptop and up */}
      {visible.length > 0 && (
        <Card className="hidden min-w-0 rounded-2xl py-0 shadow-none lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Slot</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((o) => (
                <TableRow
                  key={o.id}
                  className={
                    !o.seen ? "bg-emerald-50/60 dark:bg-emerald-950/20" : ""
                  }
                >
                  <TableCell className="py-4 pl-6">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{o.id}</p>
                      {!o.seen && <NewBadge />}
                    </div>
                    <p
                      className="text-xs text-muted-foreground"
                      suppressHydrationWarning
                    >
                      {ago(o.placedAt, now)}, {o.items.length}{" "}
                      {o.items.length === 1 ? "item" : "items"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p>{o.name}</p>
                    <p className="text-xs text-muted-foreground">{o.phone}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{o.slot}</TableCell>
                  <TableCell>
                    <p className="tabular-nums">{inr(total(o))}</p>
                    <p className="text-xs text-muted-foreground">{o.payment}</p>
                  </TableCell>
                  <TableCell>
                    <Status s={o.status} />
                  </TableCell>
                  <TableCell className="pr-6">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full px-4"
                        onClick={() => openOrder(o.id)}
                      >
                        View
                      </Button>
                      {actionBtn(o)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Cards: mobile (1 column) and tablet (2 columns) */}
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:hidden">
        {visible.map((o) => (
          <Card
            key={o.id}
            className={`min-w-0 rounded-2xl py-4 shadow-none ${
              !o.seen ? "border-emerald-300 dark:border-emerald-800" : ""
            }`}
          >
            <CardContent className="space-y-3 px-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">{o.name}</p>
                    {!o.seen && <NewBadge />}
                  </div>
                  <p
                    className="text-xs text-muted-foreground"
                    suppressHydrationWarning
                  >
                    {o.id}, {ago(o.placedAt, now)}
                  </p>
                </div>
                <Status s={o.status} />
              </div>
              <p className="text-sm text-muted-foreground">{itemsText(o)}</p>
              <div className="flex items-center justify-between gap-3">
                <p className="font-bold tabular-nums">{inr(total(o))}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Pay p={o.payment} />
                  <span className="whitespace-nowrap">{o.slot}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="h-11 flex-1 rounded-full"
                  onClick={() => openOrder(o.id)}
                >
                  View details
                </Button>
                {actionBtn(o, "h-11 flex-1 px-3")}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Order details */}
      <Dialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        {/* The shell clips the rounded corners; the inner div scrolls with a
            hidden scrollbar so it never cuts into the corners. */}
        <DialogContent className="w-[calc(100%-1.5rem)] gap-0 overflow-hidden rounded-[28px] p-0 sm:max-w-lg">
          {selected && (
            <div className="max-h-[88dvh] space-y-5 overflow-y-auto overscroll-contain p-5 [scrollbar-width:none] sm:p-6 [&::-webkit-scrollbar]:hidden">
              <DialogHeader className="pr-8 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-xl font-bold sm:text-2xl">
                    {selected.id}
                  </DialogTitle>
                  <Status s={selected.status} />
                </div>
                <DialogDescription>
                  Placed {ago(selected.placedAt, now).toLowerCase()}, delivery
                  slot {selected.slot}
                </DialogDescription>
              </DialogHeader>

              {/* Progress */}
              {selected.status === "Cancelled" ? (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  This order was cancelled.
                </p>
              ) : (
                <ol className="grid grid-cols-4 gap-1.5">
                  {FLOW.map((s, i) => {
                    const reached = i <= FLOW.indexOf(selected.status);
                    return (
                      <li key={s} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full ${reached ? "bg-emerald-500" : "bg-muted"}`}
                        />
                        <p
                          className={`text-[11px] leading-tight ${reached ? "font-medium" : "text-muted-foreground"}`}
                        >
                          {s}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}

              {/* Customer */}
              <div className="space-y-3 rounded-2xl bg-muted/50 p-4 text-sm">
                <div>
                  <p className="font-medium">{selected.name}</p>
                  <p className="text-muted-foreground">{selected.phone}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-2 text-muted-foreground underline-offset-4 hover:underline"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0" />
                  <span>{selected.address}</span>
                </a>
                {selected.note && (
                  <p className="rounded-xl bg-amber-50 px-3 py-2 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    Note: {selected.note}
                  </p>
                )}
                <div className="grid grid-cols-3 gap-2">
                  <a href={`tel:${selected.phone}`} className={pill}>
                    <Phone className="size-4" /> Call
                  </a>
                  <a
                    href={`https://wa.me/91${selected.phone}`}
                    target="_blank"
                    rel="noreferrer"
                    className={pill}
                  >
                    <MessageCircle className="size-4" /> Chat
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-10 rounded-full border bg-background"
                    onClick={() => copyDetails(selected)}
                  >
                    {copied ? (
                      <Check className="size-4" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </div>

              {/* Items and bill */}
              <div className="text-sm">
                <ul className="space-y-2">
                  {selected.items.map((i) => (
                    <li key={i.name} className="flex justify-between gap-3">
                      <span>
                        {i.name}{" "}
                        <span className="text-muted-foreground">× {i.qty}</span>
                      </span>
                      <span className="tabular-nums">
                        {inr(i.qty * i.price)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1 border-t pt-3">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {inr(subtotal(selected))}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery</span>
                    <span className="tabular-nums">
                      {selected.fee ? inr(selected.fee) : "Free"}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold">
                    <span>Total</span>
                    <span className="tabular-nums">{inr(total(selected))}</span>
                  </div>
                </div>
                <p
                  className={`mt-3 rounded-xl px-3 py-2 ${
                    selected.payment === "COD"
                      ? "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
                      : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                  }`}
                >
                  {selected.payment === "COD"
                    ? `Collect ${inr(total(selected))} in cash on delivery`
                    : "Paid online, nothing to collect"}
                </p>
              </div>

              {/* Actions */}
              {isActive(selected) &&
                (confirming ? (
                  <div className="space-y-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm dark:border-red-900 dark:bg-red-950/30">
                    <p className="font-medium text-red-700 dark:text-red-300">
                      Cancel this order?
                    </p>
                    <p className="text-muted-foreground">
                      This can&rsquo;t be undone from here.
                    </p>
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="h-11 flex-1 rounded-full"
                        onClick={() => setConfirming(false)}
                      >
                        Keep order
                      </Button>
                      <Button
                        variant="destructive"
                        className="h-11 flex-1 rounded-full"
                        onClick={() => {
                          setStatus(selected.id, "Cancelled");
                          setConfirming(false);
                        }}
                      >
                        Yes, cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <Button
                      variant="outline"
                      className="h-12 rounded-full sm:flex-1"
                      onClick={() => setConfirming(true)}
                    >
                      Cancel order
                    </Button>
                    <Button
                      className="h-12 rounded-full text-base sm:flex-[2]"
                      onClick={() => advance(selected)}
                    >
                      {NEXT_LABEL[selected.status]}
                    </Button>
                  </div>
                ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
