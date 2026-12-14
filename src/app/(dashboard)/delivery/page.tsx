"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Search,
  Phone,
  MapPin,
  Snowflake,
  MessageCircle,
  Truck,
  PackageCheck,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Check,
  Bike,
  IndianRupee,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

/* ---------- types & config ---------- */

const STATUS = {
  pending: {
    label: "Pending",
    pill: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  packed: {
    label: "Packed",
    pill: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
    dot: "bg-sky-500",
  },
  out: {
    label: "Out for delivery",
    pill: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  delivered: {
    label: "Delivered",
    pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  failed: {
    label: "Failed",
    pill: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
    dot: "bg-rose-500",
  },
} as const;

type Status = keyof typeof STATUS;
const FLOW: Status[] = ["pending", "packed", "out", "delivered"];
const NEXT_LABEL: Partial<Record<Status, string>> = {
  pending: "Mark as packed",
  packed: "Dispatch order",
  out: "Mark as delivered",
};

type Delivery = {
  id: string;
  customer: string;
  phone: string;
  address: string;
  zone: string;
  slot: string;
  items: string;
  amount: number;
  payment: "COD" | "Paid";
  status: Status;
  rider: string | null;
  cold: boolean;
};

const RIDERS = ["Rakesh Das", "Imran Sheikh", "Suman Roy"];
const SLOTS = ["7–9 AM", "9–11 AM", "4–6 PM", "6–8 PM"];
const SLOT_CAPACITY = 4;

const INITIAL: Delivery[] = [
  {
    id: "RS-1048",
    customer: "Ananya Ghosh",
    phone: "9830012345",
    address: "BD 112, Sector 1, Salt Lake, Kolkata 700064",
    zone: "Salt Lake",
    slot: "7–9 AM",
    items: "Button mushroom 500g x2, Oyster 200g",
    amount: 640,
    payment: "Paid",
    status: "out",
    rider: "Rakesh Das",
    cold: true,
  },
  {
    id: "RS-1049",
    customer: "Rahul Banerjee",
    phone: "9831098765",
    address: "Flat 4B, Action Area II, New Town, Kolkata 700156",
    zone: "New Town",
    slot: "7–9 AM",
    items: "Shiitake 250g, Button 500g",
    amount: 520,
    payment: "COD",
    status: "packed",
    rider: null,
    cold: true,
  },
  {
    id: "RS-1050",
    customer: "Priya Sen",
    phone: "9874011223",
    address: "27 Lake Gardens, Kolkata 700045",
    zone: "Garia",
    slot: "9–11 AM",
    items: "Oyster mushroom 500g",
    amount: 280,
    payment: "Paid",
    status: "delivered",
    rider: "Imran Sheikh",
    cold: true,
  },
  {
    id: "RS-1051",
    customer: "Sourav Mondal",
    phone: "9051234567",
    address: "12 Behala Chowrasta, Kolkata 700034",
    zone: "Behala",
    slot: "9–11 AM",
    items: "Dried mushroom 100g x3",
    amount: 450,
    payment: "COD",
    status: "pending",
    rider: null,
    cold: false,
  },
  {
    id: "RS-1052",
    customer: "Meera Kapoor",
    phone: "9007788990",
    address: "Block C, Rajarhat Main Rd, New Town 700135",
    zone: "New Town",
    slot: "9–11 AM",
    items: "Grow kit x1, Button 200g",
    amount: 890,
    payment: "Paid",
    status: "out",
    rider: "Suman Roy",
    cold: true,
  },
  {
    id: "RS-1053",
    customer: "Debasish Roy",
    phone: "9433123456",
    address: "45 Salt Lake Sector 5, Kolkata 700091",
    zone: "Salt Lake",
    slot: "4–6 PM",
    items: "Button 500g x3",
    amount: 720,
    payment: "COD",
    status: "pending",
    rider: null,
    cold: true,
  },
  {
    id: "RS-1054",
    customer: "Nandini Das",
    phone: "9123456780",
    address: "8 Garia Station Rd, Kolkata 700084",
    zone: "Garia",
    slot: "4–6 PM",
    items: "Oyster 500g, Shiitake 250g",
    amount: 610,
    payment: "Paid",
    status: "failed",
    rider: "Imran Sheikh",
    cold: true,
  },
  {
    id: "RS-1055",
    customer: "Arijit Saha",
    phone: "9830987654",
    address: "22 GT Road, Howrah 711101",
    zone: "Howrah",
    slot: "6–8 PM",
    items: "Mushroom powder 100g x2",
    amount: 380,
    payment: "Paid",
    status: "packed",
    rider: "Rakesh Das",
    cold: false,
  },
];

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

/* ---------- small pieces ---------- */

function StatusBadge({ status }: { status: Status }) {
  const s = STATUS[status];
  return (
    <Badge
      variant="outline"
      className={`gap-1.5 border-transparent px-2.5 py-1 ${s.pill}`}
    >
      <span className={`size-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </Badge>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  tone: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3">
        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function Pick({
  value,
  onChange,
  options,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  options: { value: string; label: string }[];
}) {
  return (
    <Select
      value={value}
      onValueChange={(v) => onChange((v as string | null) ?? "")}
      items={options}
    >
      <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/* ---------- page ---------- */

export default function DeliveryPage() {
  const [data, setData] = useState<Delivery[]>(INITIAL);
  const [tab, setTab] = useState<Status | "all">("all");
  const [zone, setZone] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const zones = useMemo(() => [...new Set(data.map((d) => d.zone))], [data]);
  const selected = data.find((d) => d.id === openId) ?? null;
  const count = (s: Status) => data.filter((d) => d.status === s).length;
  const delivered = count("delivered");
  const pct = Math.round((delivered / data.length) * 100);
  const codToCollect = data
    .filter(
      (d) =>
        d.payment === "COD" &&
        d.status !== "delivered" &&
        d.status !== "failed",
    )
    .reduce((sum, d) => sum + d.amount, 0);

  const filtered = useMemo(
    () =>
      data.filter(
        (d) =>
          (tab === "all" || d.status === tab) &&
          (zone === "all" || d.zone === zone) &&
          `${d.id} ${d.customer} ${d.phone}`
            .toLowerCase()
            .includes(q.toLowerCase().trim()),
      ),
    [data, tab, zone, q],
  );

  const update = (id: string, patch: Partial<Delivery>) =>
    setData((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  const advance = (d: Delivery) => {
    const next = FLOW[FLOW.indexOf(d.status) + 1];
    if (!next) return;
    update(d.id, { status: next });
    toast.success(`${d.id} is now ${STATUS[next].label.toLowerCase()}`);
  };

  const tabs: { key: Status | "all"; label: string; n: number }[] = [
    { key: "all", label: "All", n: data.length },
    ...(["pending", "packed", "out", "delivered", "failed"] as Status[]).map(
      (s) => ({
        key: s,
        label: STATUS[s].label,
        n: count(s),
      }),
    ),
  ];

  const zoneOptions = [
    { value: "all", label: "All zones" },
    ...zones.map((z) => ({ value: z, label: z })),
  ];
  const riderOptions = [
    { value: "none", label: "Not assigned" },
    ...RIDERS.map((r) => ({ value: r, label: r })),
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Deliveries</h1>
          <p className="text-sm text-muted-foreground">
            Today’s orders, delivery slots and riders in one place.
          </p>
        </div>
        <div className="w-full rounded-2xl border bg-gradient-to-br from-emerald-50 to-card p-4 dark:from-emerald-500/10 sm:w-80">
          <div className="flex items-baseline justify-between">
            <p className="text-sm font-medium">Today’s progress</p>
            <p className="text-sm text-muted-foreground">
              {delivered} of {data.length} delivered
            </p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-500/15">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          icon={PackageCheck}
          label="To pack"
          value={count("pending")}
          tone="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
        />
        <Stat
          icon={Truck}
          label="On the road"
          value={count("out")}
          tone="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        />
        <Stat
          icon={CheckCircle2}
          label="Delivered"
          value={delivered}
          tone="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
        />
        <Stat
          icon={IndianRupee}
          label="COD to collect"
          value={inr(codToCollect)}
          tone="bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
        />
      </div>

      {/* slots + riders */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Slot capacity</CardTitle>
            <CardDescription>
              Each slot takes up to {SLOT_CAPACITY} orders. Full slots turn red.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SLOTS.map((s) => {
              const n = data.filter((d) => d.slot === s).length;
              const full = n >= SLOT_CAPACITY;
              return (
                <div key={s} className="rounded-xl bg-muted/60 p-3">
                  <p className="flex items-center gap-1.5 text-sm font-medium">
                    <Clock className="size-3.5 text-muted-foreground" /> {s}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {n} of {SLOT_CAPACITY} booked
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
                    <div
                      className={`h-full rounded-full transition-all ${full ? "bg-rose-500" : "bg-emerald-500"}`}
                      style={{
                        width: `${Math.min(100, (n / SLOT_CAPACITY) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Riders</CardTitle>
            <CardDescription>Assigned orders today.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {RIDERS.map((r) => {
              const mine = data.filter((d) => d.rider === r);
              const live = mine.filter((d) => d.status === "out").length;
              return (
                <div key={r} className="flex items-center gap-3">
                  <Avatar className="size-9">
                    <AvatarFallback className="text-xs font-semibold">
                      {initials(r)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{r}</p>
                    <p className="text-xs text-muted-foreground">
                      {mine.length} assigned, {live} on the road
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      live
                        ? "border-transparent bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300"
                        : "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                    }
                  >
                    {live ? "Busy" : "Free"}
                  </Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* filters */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by order, name or phone"
              className="h-10 pl-9"
            />
          </div>
          <Pick
            value={zone}
            onChange={(v) => setZone(v || "all")}
            options={zoneOptions}
            className="h-10 w-full sm:w-48"
          />
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as Status | "all")}>
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0 [scrollbar-width:none]">
            <TabsList className="h-auto w-max">
              {tabs.map((t) => (
                <TabsTrigger
                  key={t.key}
                  value={t.key}
                  className="gap-2 px-3 py-1.5"
                >
                  {t.label}
                  <span className="text-xs opacity-60">{t.n}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
      </div>

      {/* mobile: cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((d) => (
          <button
            key={d.id}
            onClick={() => setOpenId(d.id)}
            className="block w-full text-left"
          >
            <Card className="transition-colors active:bg-muted/60">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="size-10">
                      <AvatarFallback className="text-xs font-semibold">
                        {initials(d.customer)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{d.customer}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        {d.id}
                        {d.cold && (
                          <Snowflake className="size-3 text-sky-500" />
                        )}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="size-3.5" /> {d.zone}, {d.slot}
                  </span>
                  <span className="font-semibold">{inr(d.amount)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{d.rider ?? "No rider yet"}</span>
                  <span>{d.payment}</span>
                </div>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {/* desktop: table */}
      <Card className="hidden overflow-hidden py-0 md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="pl-5">Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Zone and slot</TableHead>
              <TableHead>Rider</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((d) => (
              <TableRow
                key={d.id}
                onClick={() => setOpenId(d.id)}
                className="cursor-pointer"
              >
                <TableCell className="py-3.5 pl-5 font-medium">
                  <span className="flex items-center gap-1.5">
                    {d.id}
                    {d.cold && (
                      <Snowflake
                        className="size-3.5 text-sky-500"
                        aria-label="Keep cold"
                      />
                    )}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarFallback className="text-xs font-semibold">
                        {initials(d.customer)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{d.customer}</p>
                      <p className="text-xs text-muted-foreground">{d.phone}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <p>{d.zone}</p>
                  <p className="text-xs text-muted-foreground">{d.slot}</p>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {d.rider ?? "Not assigned"}
                </TableCell>
                <TableCell>
                  <p className="font-medium">{inr(d.amount)}</p>
                  <p className="text-xs text-muted-foreground">{d.payment}</p>
                </TableCell>
                <TableCell>
                  <StatusBadge status={d.status} />
                </TableCell>
                <TableCell className="pr-4 text-muted-foreground">
                  <ChevronRight className="size-4" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-medium">No deliveries match these filters</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Clear the search or pick another status or zone.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setQ("");
              setZone("all");
              setTab("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}

      {/* detail drawer */}
      <Sheet open={!!selected} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
          {selected && (
            <>
              <SheetHeader className="border-b p-5">
                <div className="flex items-center gap-3 pr-8">
                  <Avatar className="size-11">
                    <AvatarFallback className="font-semibold">
                      {initials(selected.customer)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <SheetTitle className="truncate">
                      {selected.customer}
                    </SheetTitle>
                    <SheetDescription>
                      {selected.id}, {selected.zone}
                    </SheetDescription>
                  </div>
                </div>
                <div className="pt-2">
                  <StatusBadge status={selected.status} />
                </div>
              </SheetHeader>

              <div className="space-y-6 p-5">
                <ol>
                  {FLOW.map((s, i) => {
                    const reached = FLOW.indexOf(selected.status) >= i;
                    return (
                      <li key={s} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <span
                            className={`flex size-6 items-center justify-center rounded-full border text-xs ${reached ? "border-emerald-500 bg-emerald-500 text-white" : "text-muted-foreground"}`}
                          >
                            {reached ? <Check className="size-3.5" /> : i + 1}
                          </span>
                          {i < FLOW.length - 1 && (
                            <span
                              className={`my-1 h-5 w-px ${reached ? "bg-emerald-500" : "bg-border"}`}
                            />
                          )}
                        </div>
                        <p
                          className={`pt-0.5 text-sm ${reached ? "font-medium" : "text-muted-foreground"}`}
                        >
                          {STATUS[s].label}
                        </p>
                      </li>
                    );
                  })}
                </ol>

                {selected.status === "failed" && (
                  <div className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-300">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    Delivery failed. Call the customer, then reschedule.
                  </div>
                )}

                <Card className="bg-muted/40 ring-0">
                  <CardContent className="space-y-3 text-sm">
                    <p className="flex gap-2">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      {selected.address}
                    </p>
                    <p className="flex gap-2">
                      <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      {selected.slot}
                    </p>
                    {selected.cold && (
                      <p className="flex gap-2 text-sky-700 dark:text-sky-300">
                        <Snowflake className="mt-0.5 size-4 shrink-0" /> Keep
                        cold, use an insulated bag.
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        variant="outline"
                        nativeButton={false}
                        render={<a href={`tel:+91${selected.phone}`} />}
                      >
                        <Phone /> Call
                      </Button>
                      <Button
                        variant="outline"
                        nativeButton={false}
                        render={
                          <a
                            href={`https://wa.me/91${selected.phone}`}
                            target="_blank"
                            rel="noreferrer"
                          />
                        }
                      >
                        <MessageCircle /> WhatsApp
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <div className="text-sm">
                  <p className="mb-1 font-medium">Items</p>
                  <p className="text-muted-foreground">{selected.items}</p>
                  <Separator className="my-3" />
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {selected.payment === "COD"
                        ? "Collect cash on delivery"
                        : "Paid online"}
                    </span>
                    <span className="text-base font-semibold">
                      {inr(selected.amount)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  <p className="flex items-center gap-1.5 font-medium">
                    <Bike className="size-4" /> Rider
                  </p>
                  <Pick
                    value={selected.rider ?? "none"}
                    options={riderOptions}
                    className="h-10 w-full"
                    onChange={(v) => {
                      const rider = !v || v === "none" ? null : v;
                      update(selected.id, { rider });
                      if (rider)
                        toast.success(`${rider} assigned to ${selected.id}`);
                    }}
                  />
                </div>
              </div>

              <div className="mt-auto space-y-2 border-t p-5">
                {NEXT_LABEL[selected.status] && (
                  <>
                    <Button
                      className="h-11 w-full"
                      disabled={selected.status === "packed" && !selected.rider}
                      onClick={() => advance(selected)}
                    >
                      {NEXT_LABEL[selected.status]}
                    </Button>
                    {selected.status === "packed" && !selected.rider && (
                      <p className="text-center text-xs text-muted-foreground">
                        Assign a rider to dispatch.
                      </p>
                    )}
                  </>
                )}
                {selected.status === "out" && (
                  <Button
                    variant="outline"
                    className="h-11 w-full"
                    onClick={() => {
                      update(selected.id, { status: "failed" });
                      toast.error(`${selected.id} marked as failed`);
                    }}
                  >
                    Mark as failed
                  </Button>
                )}
                {selected.status === "failed" && (
                  <Button
                    className="h-11 w-full"
                    onClick={() => {
                      update(selected.id, { status: "pending", rider: null });
                      toast(`${selected.id} rescheduled`);
                    }}
                  >
                    Reschedule delivery
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
