"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Boxes,
  IndianRupee,
  PackagePlus,
  PackageX,
  Plus,
  Search,
} from "lucide-react";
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

type Item = {
  sku: string;
  name: string;
  category: string;
  qty: number;
  unit: string;
  reorder: number;
  price: number;
  daysLeft: number; // shelf life left
};

const CATEGORIES = ["Fresh", "Dried", "Grow kits", "Spawn"];

const INITIAL: Item[] = [
  {
    sku: "RS-001",
    name: "Oyster mushroom",
    category: "Fresh",
    qty: 42,
    unit: "packs",
    reorder: 15,
    price: 80,
    daysLeft: 4,
  },
  {
    sku: "RS-002",
    name: "Button mushroom",
    category: "Fresh",
    qty: 9,
    unit: "packs",
    reorder: 20,
    price: 60,
    daysLeft: 3,
  },
  {
    sku: "RS-003",
    name: "Milky mushroom",
    category: "Fresh",
    qty: 18,
    unit: "packs",
    reorder: 10,
    price: 90,
    daysLeft: 2,
  },
  {
    sku: "RS-004",
    name: "Shiitake",
    category: "Fresh",
    qty: 0,
    unit: "packs",
    reorder: 8,
    price: 220,
    daysLeft: 0,
  },
  {
    sku: "RS-005",
    name: "Dried oyster",
    category: "Dried",
    qty: 26,
    unit: "jars",
    reorder: 10,
    price: 250,
    daysLeft: 160,
  },
  {
    sku: "RS-006",
    name: "Oyster grow kit",
    category: "Grow kits",
    qty: 6,
    unit: "kits",
    reorder: 8,
    price: 349,
    daysLeft: 30,
  },
  {
    sku: "RS-007",
    name: "Oyster spawn",
    category: "Spawn",
    qty: 34,
    unit: "kg",
    reorder: 12,
    price: 140,
    daysLeft: 45,
  },
];

const isOut = (i: Item) => i.qty === 0;
const isLow = (i: Item) => i.qty > 0 && i.qty <= i.reorder;
const isExpiring = (i: Item) => i.qty > 0 && i.daysLeft <= 3;

const TABS: { id: string; label: string; test: (i: Item) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  { id: "low", label: "Low stock", test: isLow },
  { id: "out", label: "Out of stock", test: isOut },
  { id: "expiring", label: "Expiring", test: isExpiring },
];

const PILL =
  "h-12 w-full rounded-full bg-muted/40 px-4 text-base sm:px-5 sm:text-sm";

const HINTS: Record<string, string> = {
  name: "e.g. King oyster mushroom",
  unit: "packs, kg, jars",
  qty: "e.g. 25",
  reorder: "e.g. 10",
  price: "e.g. 120",
  days: "e.g. 4",
  amount: "e.g. 20",
};

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function Status({ item }: { item: Item }) {
  const [text, tone] = isOut(item)
    ? [
        "Out of stock",
        "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
      ]
    : isLow(item)
      ? [
          "Low stock",
          "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
        ]
      : [
          "In stock",
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
        ];
  return <Badge className={`shrink-0 border-0 ${tone}`}>{text}</Badge>;
}

// Full bar = twice the reorder level
function Level({ item }: { item: Item }) {
  const pct = Math.min(100, (item.qty / (item.reorder * 2)) * 100);
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={`h-full rounded-full ${isLow(item) ? "bg-amber-500" : "bg-emerald-500"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

const shelf = (i: Item) => (isOut(i) ? "—" : `${i.daysLeft} days`);

export default function InventoryPage() {
  const [items, setItems] = useState(INITIAL);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [tab, setTab] = useState("all");
  const [restock, setRestock] = useState<Item | null>(null);
  const [adding, setAdding] = useState(false);
  const [newCategory, setNewCategory] = useState("Fresh");

  const activeTest = TABS.find((t) => t.id === tab)!.test;
  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (i) =>
      activeTest(i) &&
      (category === "All categories" || i.category === category) &&
      `${i.name} ${i.sku}`.toLowerCase().includes(q),
  );
  const attention = items.filter((i) => isOut(i) || isLow(i) || isExpiring(i));
  const healthy = items.filter((i) => !isOut(i) && !isLow(i)).length;
  const totalValue = items.reduce((s, i) => s + i.qty * i.price, 0);

  const stats = [
    {
      label: "Total products",
      value: items.length,
      icon: Boxes,
      tone: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
    },
    {
      label: "Low stock",
      value: items.filter(isLow).length,
      icon: AlertTriangle,
      tone: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      label: "Out of stock",
      value: items.filter(isOut).length,
      icon: PackageX,
      tone: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    },
    {
      label: "Stock value",
      value: inr(totalValue),
      icon: IndianRupee,
      tone: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
    },
  ];

  function handleRestock(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const amount = Number(data.get("amount"));
    const days = Number(data.get("days"));
    setItems((list) =>
      list.map((i) =>
        i.sku === restock!.sku
          ? { ...i, qty: i.qty + amount, daysLeft: days }
          : i,
      ),
    );
    setRestock(null);
  }

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const num = (k: string) => Number(d.get(k));
    setItems((list) => [
      ...list,
      {
        sku: `RS-${String(list.length + 1).padStart(3, "0")}`,
        name: String(d.get("name")),
        unit: String(d.get("unit")),
        category: newCategory,
        qty: num("qty"),
        reorder: num("reorder"),
        price: num("price"),
        daysLeft: num("days"),
      },
    ]);
    setAdding(false);
  }

  const field = (
    name: string,
    label: string,
    type = "number",
    value?: string | number,
    min = 0,
  ) => (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        min={type === "number" ? min : undefined}
        defaultValue={value}
        placeholder={HINTS[name]}
        className={PILL}
        required
      />
    </div>
  );

  return (
    // No big top padding here: the gap under the header was this padding
    // stacking on top of the layout's own padding.
    <div className="mx-auto w-full min-w-0 max-w-screen-2xl space-y-4 px-4 pb-4 pt-0 sm:space-y-6 sm:px-6 sm:pb-6 lg:px-8">
      {/* Header
          mobile:  [title ........ Add product]
                   subtitle
                   stock health card
          laptop:  title / subtitle ....... [stock health] [Add product] */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 lg:grid-cols-[1fr_auto_auto] lg:items-end lg:gap-x-4">
        <h1 className="col-start-1 row-start-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Inventory
        </h1>
        <p className="col-span-2 row-start-2 mt-1 text-sm text-muted-foreground sm:text-base lg:col-span-1 lg:col-start-1">
          Stock levels, freshness and restocking in one place.
        </p>

        <Button
          className="col-start-2 row-start-1 h-10 rounded-full px-4 sm:h-12 sm:px-6 lg:col-start-3 lg:row-span-2 lg:h-14 lg:px-8 lg:text-base"
          onClick={() => setAdding(true)}
        >
          <Plus className="size-4 sm:size-5" /> Add product
        </Button>

        <div className="col-span-2 row-start-3 mt-4 rounded-2xl border bg-gradient-to-br from-emerald-50 to-transparent p-4 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:w-72 dark:from-emerald-950/40">
          <div className="mb-3 flex justify-between gap-2 text-sm">
            <span className="font-medium">Stock health</span>
            <span className="text-muted-foreground">
              {healthy} of {items.length} healthy
            </span>
          </div>
          <div className="h-2 rounded-full bg-emerald-100 dark:bg-emerald-950">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${(healthy / items.length) * 100}%` }}
            />
          </div>
        </div>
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
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Category value + alerts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="min-w-0 gap-4 rounded-2xl py-4 shadow-none sm:gap-6 sm:py-6 lg:col-span-2">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle>Stock by category</CardTitle>
            <CardDescription>Share of total stock value.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 px-4 sm:grid-cols-2 sm:px-6">
            {CATEGORIES.map((c) => {
              const value = items
                .filter((i) => i.category === c)
                .reduce((s, i) => s + i.qty * i.price, 0);
              return (
                <div key={c} className="space-y-2 rounded-xl bg-muted/50 p-4">
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="font-medium">{c}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {inr(value)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${totalValue ? (value / totalValue) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="min-w-0 gap-4 rounded-2xl py-4 shadow-none sm:gap-6 sm:py-6">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle>Needs attention</CardTitle>
            <CardDescription>Restock or sell these first.</CardDescription>
          </CardHeader>
          <CardContent className="max-h-56 space-y-3 overflow-y-auto px-4 sm:px-6">
            {attention.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Everything is stocked and fresh.
              </p>
            )}
            {attention.map((i) => (
              <div
                key={i.sku}
                className="flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {isOut(i)
                      ? "Sold out"
                      : `${i.qty} ${i.unit} left, ${i.daysLeft} days fresh`}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => setRestock(i)}
                >
                  Restock
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-11 rounded-xl pl-10"
            placeholder="Search by product or SKU"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select
          value={category}
          onValueChange={(v) => setCategory(v ?? "All categories")}
        >
          <SelectTrigger className="w-full rounded-xl data-[size=default]:h-11 sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["All categories", ...CATEGORIES].map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Status tabs: scroll sideways on small screens instead of overflowing */}
      <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
          <TabsList className="w-max">
            {TABS.map((t) => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="gap-2 px-3 sm:px-4"
              >
                {t.label}
                <span className="text-xs text-muted-foreground">
                  {items.filter(t.test).length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {visible.length === 0 && (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground sm:p-10">
          No products match. Clear the search or pick another filter.
        </p>
      )}

      {/* Table: laptop and up (needs the width) */}
      {visible.length > 0 && (
        <Card className="hidden min-w-0 rounded-2xl py-0 shadow-none lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Product</TableHead>
                <TableHead className="w-48">Stock</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Fresh for</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((i) => (
                <TableRow key={i.sku}>
                  <TableCell className="py-4 pl-6">
                    <p className="font-medium">{i.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {i.sku}, {i.category}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="mb-1.5 text-sm tabular-nums">
                      {i.qty} {i.unit}
                    </p>
                    <Level item={i} />
                  </TableCell>
                  <TableCell className="tabular-nums">{inr(i.price)}</TableCell>
                  <TableCell
                    className={isExpiring(i) ? "font-medium text-red-600" : ""}
                  >
                    {shelf(i)}
                  </TableCell>
                  <TableCell>
                    <Status item={i} />
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRestock(i)}
                    >
                      Restock
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Cards: mobile (1 column) and tablet (2 columns) */}
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:hidden">
        {visible.map((i) => (
          <Card key={i.sku} className="min-w-0 rounded-2xl py-4 shadow-none">
            <CardContent className="space-y-3 px-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {i.sku}, {i.category}
                  </p>
                </div>
                <Status item={i} />
              </div>
              <Level item={i} />
              <div className="grid grid-cols-3 gap-2 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Stock</p>
                  <p className="tabular-nums">
                    {i.qty} {i.unit}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Price</p>
                  <p className="tabular-nums">{inr(i.price)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Fresh for</p>
                  <p className={isExpiring(i) ? "text-red-600" : ""}>
                    {shelf(i)}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setRestock(i)}
              >
                Restock
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Restock dialog */}
      <Dialog
        open={!!restock}
        onOpenChange={(open) => !open && setRestock(null)}
      >
        <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Restock {restock?.name}</DialogTitle>
            <DialogDescription>
              Currently {restock?.qty} {restock?.unit} in stock.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRestock} className="space-y-4">
            {field("amount", "Quantity to add", "number", undefined, 1)}
            {field(
              "days",
              "Days it stays fresh",
              "number",
              restock?.daysLeft || undefined,
              1,
            )}
            <Button type="submit" className="w-full">
              Add stock
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add product dialog */}
      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] gap-5 overflow-y-auto rounded-3xl p-5 sm:max-w-xl sm:gap-6 sm:p-8">
          <DialogHeader className="flex-row items-center gap-4 pr-8 text-left">
            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700 sm:size-14 dark:bg-emerald-950 dark:text-emerald-300">
              <PackagePlus className="size-6" />
            </div>
            <div className="min-w-0 space-y-1">
              <DialogTitle className="text-xl font-bold tracking-tight sm:text-2xl">
                Add a new product
              </DialogTitle>
              <DialogDescription>
                Set its price, opening stock and freshness.
              </DialogDescription>
            </div>
          </DialogHeader>

          {/* Two columns on every screen so the form stays short on mobile */}
          <form
            onSubmit={handleAdd}
            className="grid grid-cols-2 gap-3 sm:gap-4"
          >
            <div className="col-span-2">
              {field("name", "Product name", "text")}
            </div>
            <div className="min-w-0 space-y-2">
              <Label>Category</Label>
              <Select
                value={newCategory}
                onValueChange={(v) => setNewCategory(v ?? "Fresh")}
              >
                <SelectTrigger className="w-full rounded-full bg-muted/40 px-4 data-[size=default]:h-12 sm:px-5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c} className="rounded-xl py-2">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {field("unit", "Unit", "text", "packs")}
            {field("qty", "Opening quantity")}
            {field("reorder", "Reorder level", "number", 10, 1)}
            {field("price", "Price (₹)")}
            {field("days", "Days it stays fresh")}

            <div className="col-span-2 mt-2 flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                className="h-12 rounded-full text-base sm:h-14 sm:flex-1"
                onClick={() => setAdding(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-12 rounded-full text-base sm:h-14 sm:flex-[2]"
              >
                <Plus className="size-5" /> Add product
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
