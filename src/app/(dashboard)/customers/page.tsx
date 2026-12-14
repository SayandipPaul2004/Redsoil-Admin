"use client";

import { useState } from "react";
import {
  IndianRupee,
  MessageCircle,
  Phone,
  Plus,
  Repeat,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

type Customer = {
  id: string;
  name: string;
  phone: string;
  area: string;
  orders: number;
  spent: number;
  lastDays: number; // days since last order
};

const AREAS = ["Salt Lake", "New Town", "Gariahat", "Dum Dum"];

const INITIAL: Customer[] = [
  {
    id: "C-001",
    name: "Ananya Sen",
    phone: "9000000001",
    area: "Salt Lake",
    orders: 14,
    spent: 4820,
    lastDays: 2,
  },
  {
    id: "C-002",
    name: "Rahul Ghosh",
    phone: "9000000002",
    area: "New Town",
    orders: 6,
    spent: 1750,
    lastDays: 5,
  },
  {
    id: "C-003",
    name: "Priya Sharma",
    phone: "9000000003",
    area: "Gariahat",
    orders: 1,
    spent: 240,
    lastDays: 1,
  },
  {
    id: "C-004",
    name: "Arjun Mitra",
    phone: "9000000004",
    area: "Dum Dum",
    orders: 11,
    spent: 3960,
    lastDays: 9,
  },
  {
    id: "C-005",
    name: "Sneha Dutta",
    phone: "9000000005",
    area: "Salt Lake",
    orders: 3,
    spent: 690,
    lastDays: 48,
  },
  {
    id: "C-006",
    name: "Kabir Khan",
    phone: "9000000006",
    area: "New Town",
    orders: 5,
    spent: 1480,
    lastDays: 12,
  },
];

const segment = (c: Customer) =>
  c.lastDays > 30
    ? "Inactive"
    : c.orders >= 10
      ? "VIP"
      : c.orders <= 1
        ? "New"
        : "Regular";

const TONES: Record<string, string> = {
  VIP: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  Regular:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  New: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  Inactive: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

const TABS = ["All", "VIP", "Regular", "New", "Inactive"];
const PILL = "h-12 rounded-full bg-muted/40 px-5";
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const initials = (n: string) =>
  n
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const ago = (d: number) =>
  d === 0 ? "Today" : d === 1 ? "Yesterday" : `${d} days ago`;

function Person({ c }: { c: Customer }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-10">
        <AvatarFallback>{initials(c.name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate font-medium">{c.name}</p>
        <p className="text-xs text-muted-foreground">{c.phone}</p>
      </div>
    </div>
  );
}

const Segment = ({ c }: { c: Customer }) => (
  <Badge className={`border-0 ${TONES[segment(c)]}`}>{segment(c)}</Badge>
);

export default function CustomersPage() {
  const [customers, setCustomers] = useState(INITIAL);
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All areas");
  const [tab, setTab] = useState("All");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [adding, setAdding] = useState(false);
  const [newArea, setNewArea] = useState(AREAS[0]);

  const q = query.trim().toLowerCase();
  const visible = customers.filter(
    (c) =>
      (tab === "All" || segment(c) === tab) &&
      (area === "All areas" || c.area === area) &&
      `${c.name} ${c.phone}`.toLowerCase().includes(q),
  );
  const repeat = customers.filter((c) => c.orders > 1).length;
  const revenue = customers.reduce((s, c) => s + c.spent, 0);
  const top = [...customers].sort((a, b) => b.spent - a.spent).slice(0, 4);

  const stats = [
    {
      label: "Total customers",
      value: customers.length,
      icon: Users,
      tone: TONES.VIP,
    },
    {
      label: "New customers",
      value: customers.filter((c) => segment(c) === "New").length,
      icon: UserPlus,
      tone: TONES.New,
    },
    {
      label: "Repeat buyers",
      value: repeat,
      icon: Repeat,
      tone: TONES.Regular,
    },
    {
      label: "Total revenue",
      value: inr(revenue),
      icon: IndianRupee,
      tone: TONES.Inactive,
    },
  ];

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setCustomers((list) => [
      {
        id: `C-${String(list.length + 1).padStart(3, "0")}`,
        name: String(d.get("name")).trim(),
        phone: String(d.get("phone")),
        area: newArea,
        orders: 0,
        spent: 0,
        lastDays: 0,
      },
      ...list,
    ]);
    setAdding(false);
  }

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground">
            Your buyers, their orders and spending in one place.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-2xl border bg-gradient-to-br from-emerald-50 to-transparent p-4 sm:w-72 dark:from-emerald-950/40">
            <div className="mb-3 flex justify-between text-sm">
              <span className="font-medium">Repeat rate</span>
              <span className="text-muted-foreground">
                {repeat} of {customers.length} returned
              </span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100 dark:bg-emerald-950">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${(repeat / customers.length) * 100}%` }}
              />
            </div>
          </div>
          <Button
            className="h-14 rounded-full px-8 text-base"
            onClick={() => setAdding(true)}
          >
            <Plus className="size-5" /> Add customer
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="rounded-2xl shadow-none">
            <CardContent className="flex items-center gap-4">
              <div
                className={`grid size-14 place-items-center rounded-2xl ${s.tone}`}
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

      <Card className="rounded-2xl shadow-none">
        <CardHeader>
          <CardTitle>Top customers</CardTitle>
          <CardDescription>Ranked by total spend.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {top.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelected(c)}
              className="space-y-3 rounded-xl bg-muted/50 p-4 text-left hover:bg-muted"
            >
              <Person c={c} />
              <p className="text-lg font-bold tabular-nums">{inr(c.spent)}</p>
            </button>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-12 rounded-full pl-11"
            placeholder="Search by name or phone"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={area} onValueChange={(v) => setArea(v ?? "All areas")}>
          <SelectTrigger className="w-full rounded-full px-5 data-[size=default]:h-12 sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            {["All areas", ...AREAS].map((a) => (
              <SelectItem key={a} value={a}>
                {a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
          <TabsList>
            {TABS.map((t) => (
              <TabsTrigger key={t} value={t} className="gap-2 px-4">
                {t}
                <span className="text-xs text-muted-foreground">
                  {t === "All"
                    ? customers.length
                    : customers.filter((c) => segment(c) === t).length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {visible.length === 0 && (
        <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          No customers match. Clear the search or pick another filter.
        </p>
      )}

      {visible.length > 0 && (
        <Card className="hidden rounded-2xl py-0 shadow-none md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Customer</TableHead>
                <TableHead>Area</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Spent</TableHead>
                <TableHead>Last order</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="py-4 pl-6">
                    <Person c={c} />
                  </TableCell>
                  <TableCell>{c.area}</TableCell>
                  <TableCell className="tabular-nums">{c.orders}</TableCell>
                  <TableCell className="tabular-nums">{inr(c.spent)}</TableCell>
                  <TableCell>
                    {c.orders ? ago(c.lastDays) : "No orders yet"}
                  </TableCell>
                  <TableCell>
                    <Segment c={c} />
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full px-4"
                      onClick={() => setSelected(c)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <div className="space-y-3 md:hidden">
        {visible.map((c) => (
          <Card key={c.id} className="rounded-2xl shadow-none">
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <Person c={c} />
                <Segment c={c} />
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{c.area}</span>
                <span>{c.orders} orders</span>
                <span>{inr(c.spent)}</span>
              </div>
              <Button
                variant="outline"
                className="h-11 w-full rounded-full"
                onClick={() => setSelected(c)}
              >
                View details
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="w-[calc(100%-1.5rem)] gap-6 rounded-3xl p-6 sm:max-w-md">
          {selected && (
            <>
              <DialogHeader className="text-left">
                <DialogTitle className="text-2xl font-bold">
                  {selected.name}
                </DialogTitle>
                <DialogDescription>
                  {selected.phone}, {selected.area}
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  ["Orders", selected.orders],
                  ["Spent", inr(selected.spent)],
                  [
                    "Average",
                    inr(
                      selected.orders
                        ? Math.round(selected.spent / selected.orders)
                        : 0,
                    ),
                  ],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-muted/50 p-3">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-bold tabular-nums">{value}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={`tel:+91${selected.phone}`}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full border font-medium hover:bg-muted"
                >
                  <Phone className="size-5" /> Call
                </a>
                <a
                  href={`https://wa.me/91${selected.phone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-primary font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <MessageCircle className="size-5" /> WhatsApp
                </a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] gap-6 overflow-y-auto rounded-3xl p-6 sm:max-w-md">
          <DialogHeader className="text-left">
            <DialogTitle className="text-2xl font-bold">
              Add a new customer
            </DialogTitle>
            <DialogDescription>
              Save their contact and delivery area.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g. Riya Banerjee"
                className={PILL}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                title="Enter 10 digits"
                placeholder="10-digit mobile number"
                className={PILL}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Area</Label>
              <Select
                value={newArea}
                onValueChange={(v) => setNewArea(v ?? AREAS[0])}
              >
                <SelectTrigger className="w-full rounded-full bg-muted/40 px-5 data-[size=default]:h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {AREAS.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="submit"
              className="h-14 w-full rounded-full text-base"
            >
              <Plus className="size-5" /> Add customer
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
