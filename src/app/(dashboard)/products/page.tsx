"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Package,
  PackageX,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/* ---------- types & config ---------- */

const CATEGORIES = ["Fresh", "Dried", "Powder", "Grow kit"] as const;
type Category = (typeof CATEGORIES)[number];
const UNITS = ["100 g", "200 g", "250 g", "500 g", "1 kg", "1 kit"];
const TAGS = ["Organic", "Bestseller", "New arrival", "Limited stock"];
const DEFAULT_LOW = 10;

type DiscountType = "none" | "percent" | "flat";

type Product = {
  id: string;
  sku: string;
  name: string;
  category: Category;
  unit: string;
  price: number; // MRP
  discountType: DiscountType;
  discountValue: number;
  saleEnds: string; // yyyy-mm-dd, optional
  stock: number;
  lowStockAt: number;
  shelfLife: number;
  description: string;
  origin: string;
  storage: string;
  usage: string;
  tags: string[];
  featured: boolean;
  image: string | null;
  published: boolean;
};

const INITIAL: Product[] = [
  {
    id: "p1",
    sku: "MSH-001",
    name: "White button mushroom",
    category: "Fresh",
    unit: "200 g",
    price: 120,
    discountType: "percent",
    discountValue: 10,
    saleEnds: "",
    stock: 64,
    lowStockAt: 10,
    shelfLife: 5,
    description:
      "Mild, firm and freshly harvested. Great for soups, stir fries and pasta.",
    origin: "Grown near Kolkata",
    storage: "Keep refrigerated at 2 to 4 °C",
    usage: "Wipe clean, slice and sauté for 4 to 5 minutes.",
    tags: ["Organic", "Bestseller"],
    featured: true,
    image: null,
    published: true,
  },
  {
    id: "p2",
    sku: "MSH-002",
    name: "Oyster mushroom",
    category: "Fresh",
    unit: "250 g",
    price: 180,
    discountType: "flat",
    discountValue: 20,
    saleEnds: "",
    stock: 8,
    lowStockAt: 10,
    shelfLife: 4,
    description: "Silky texture with a delicate flavour. Cooks in minutes.",
    origin: "Grown near Kolkata",
    storage: "Keep refrigerated at 2 to 4 °C",
    usage: "Tear by hand and pan-fry on high heat.",
    tags: ["Organic", "Limited stock"],
    featured: false,
    image: null,
    published: true,
  },
  {
    id: "p3",
    sku: "MSH-003",
    name: "Shiitake mushroom",
    category: "Fresh",
    unit: "200 g",
    price: 260,
    discountType: "none",
    discountValue: 0,
    saleEnds: "",
    stock: 22,
    lowStockAt: 10,
    shelfLife: 6,
    description: "Deep, savoury and meaty. A favourite for broths and noodles.",
    origin: "",
    storage: "",
    usage: "",
    tags: ["New arrival"],
    featured: false,
    image: null,
    published: true,
  },
  {
    id: "p4",
    sku: "MSH-004",
    name: "Dried porcini",
    category: "Dried",
    unit: "100 g",
    price: 450,
    discountType: "none",
    discountValue: 0,
    saleEnds: "",
    stock: 31,
    lowStockAt: 10,
    shelfLife: 365,
    description: "Intense aroma. Soak for 20 minutes and use the stock too.",
    origin: "",
    storage: "Store in a cool, dry place",
    usage: "",
    tags: [],
    featured: false,
    image: null,
    published: true,
  },
  {
    id: "p5",
    sku: "MSH-005",
    name: "Mushroom powder",
    category: "Powder",
    unit: "100 g",
    price: 320,
    discountType: "none",
    discountValue: 0,
    saleEnds: "",
    stock: 0,
    lowStockAt: 10,
    shelfLife: 270,
    description: "A spoon of umami for gravies, rubs and soups.",
    origin: "",
    storage: "",
    usage: "",
    tags: [],
    featured: false,
    image: null,
    published: true,
  },
  {
    id: "p6",
    sku: "MSH-006",
    name: "Oyster grow kit",
    category: "Grow kit",
    unit: "1 kit",
    price: 599,
    discountType: "percent",
    discountValue: 15,
    saleEnds: "",
    stock: 14,
    lowStockAt: 10,
    shelfLife: 60,
    description: "Grow your own oyster mushrooms at home in about 10 days.",
    origin: "",
    storage: "",
    usage: "",
    tags: ["New arrival"],
    featured: false,
    image: null,
    published: false,
  },
];

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// Price the customer pays. Use the same formula on the website.
const salePrice = (p: {
  price: number;
  discountType: DiscountType;
  discountValue: number;
}) => {
  if (p.discountType === "percent")
    return Math.max(0, Math.round(p.price * (1 - p.discountValue / 100)));
  if (p.discountType === "flat") return Math.max(0, p.price - p.discountValue);
  return p.price;
};
const offPercent = (price: number, sale: number) =>
  price > 0 ? Math.round((1 - sale / price) * 100) : 0;

const stockState = (p: Product) =>
  p.stock === 0 ? "out" : p.stock <= p.lowStockAt ? "low" : "ok";

const CAT_TONE: Record<Category, string> = {
  Fresh:
    "from-emerald-100 to-teal-50 text-emerald-700 dark:from-emerald-950 dark:to-teal-950 dark:text-emerald-300",
  Dried:
    "from-amber-100 to-orange-50 text-amber-700 dark:from-amber-950 dark:to-orange-950 dark:text-amber-300",
  Powder:
    "from-orange-100 to-rose-50 text-orange-700 dark:from-orange-950 dark:to-rose-950 dark:text-orange-300",
  "Grow kit":
    "from-lime-100 to-emerald-50 text-lime-700 dark:from-lime-950 dark:to-emerald-950 dark:text-lime-300",
};

const SORTS = [
  { value: "new", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "stock-asc", label: "Stock: low to high" },
  { value: "name", label: "Name A to Z" },
];

type FormState = {
  name: string;
  category: Category;
  unit: string;
  price: string;
  discountType: DiscountType;
  discountValue: string;
  saleEnds: string;
  stock: string;
  lowStockAt: string;
  shelfLife: string;
  description: string;
  origin: string;
  storage: string;
  usage: string;
  tags: string[];
  featured: boolean;
  image: string | null;
  published: boolean;
};
const EMPTY: FormState = {
  name: "",
  category: "Fresh",
  unit: "200 g",
  price: "",
  discountType: "none",
  discountValue: "",
  saleEnds: "",
  stock: "",
  lowStockAt: String(DEFAULT_LOW),
  shelfLife: "",
  description: "",
  origin: "",
  storage: "",
  usage: "",
  tags: [],
  featured: false,
  image: null,
  published: true,
};

/* ---------- small pieces ---------- */

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <Card className="min-w-0 rounded-2xl py-4 shadow-none sm:py-5">
      <CardContent className="flex min-w-0 flex-col items-start gap-3 px-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12 sm:rounded-2xl ${tone}`}
        >
          <Icon className="size-5 sm:size-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-xl font-bold tabular-nums tracking-tight sm:text-2xl">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function Pick({
  value,
  onChange,
  options,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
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
        <SelectValue />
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

function F({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
      {children}
      {error ? (
        <FieldError>{error}</FieldError>
      ) : hint ? (
        <FieldDescription>{hint}</FieldDescription>
      ) : null}
    </Field>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div
      role="radiogroup"
      className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-9 rounded-lg text-sm font-medium transition-colors ${
            value === o.value
              ? "bg-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const STOCK_STYLE = {
  ok: { dot: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-300" },
  low: { dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-300" },
  out: { dot: "bg-red-500", text: "text-red-700 dark:text-red-300" },
};

function ProductTile({
  p,
  onEdit,
  onTogglePublish,
  onDelete,
}: {
  p: Product;
  onEdit: () => void;
  onTogglePublish: () => void;
  onDelete: () => void;
}) {
  const sale = salePrice(p);
  const hasOff = sale < p.price;
  const state = stockState(p);
  const st = STOCK_STYLE[state];
  const label =
    state === "out"
      ? "Out of stock"
      : state === "low"
        ? `Only ${p.stock} left`
        : `${p.stock} in stock`;

  return (
    <Card className="group min-w-0 gap-0 overflow-hidden rounded-2xl py-0 shadow-none transition-shadow hover:shadow-lg hover:shadow-black/5">
      <div className="flex gap-3 p-3 sm:flex-col sm:gap-0 sm:p-0">
        {/* image */}
        <div
          className={`relative size-28 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br sm:aspect-[4/3] sm:size-auto sm:rounded-none ${CAT_TONE[p.category]}`}
        >
          {p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.image}
              alt={p.name}
              className={`size-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                p.published ? "" : "opacity-60"
              }`}
            />
          ) : (
            <div className="grid size-full place-items-center">
              <Package className="size-9 opacity-60 sm:size-12" />
            </div>
          )}
          {hasOff && (
            <span className="absolute left-2 top-2 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              {offPercent(p.price, sale)}% off
            </span>
          )}
          {p.featured && (
            <span
              className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-white/90 text-amber-500 shadow-sm"
              title="Featured on homepage"
            >
              <Star className="size-3.5 fill-current" />
            </span>
          )}
          {!p.published && (
            <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">
              Draft
            </span>
          )}
        </div>

        {/* details */}
        <div className="min-w-0 flex-1 space-y-2 sm:p-4">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{p.category}</span>
            <span className="tabular-nums">{p.sku}</span>
          </div>
          <h3
            className="line-clamp-1 font-semibold leading-tight"
            title={p.name}
          >
            {p.name}
          </h3>
          <p className="line-clamp-2 hidden min-h-10 text-sm text-muted-foreground sm:block">
            {p.description || "No description yet."}
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-lg font-bold tabular-nums">{inr(sale)}</span>
            {hasOff && (
              <span className="text-sm tabular-nums text-muted-foreground line-through">
                {inr(p.price)}
              </span>
            )}
            <span className="text-xs text-muted-foreground">/ {p.unit}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span
              className={`flex items-center gap-1.5 font-medium ${st.text}`}
            >
              <span className={`size-2 rounded-full ${st.dot}`} />
              {label}
            </span>
            {p.shelfLife > 0 && (
              <span className="text-muted-foreground">
                {p.shelfLife} day shelf life
              </span>
            )}
          </div>
          {p.tags.length > 0 && (
            <div className="hidden flex-wrap gap-1.5 sm:flex">
              {p.tags.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* actions */}
      <div className="flex items-center gap-2 border-t p-3 sm:p-4">
        <Button
          variant="outline"
          className="h-9 flex-1 rounded-full"
          onClick={onEdit}
        >
          <Pencil /> Edit
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={p.published ? "Hide from website" : "Show on website"}
          title={p.published ? "Hide from website" : "Show on website"}
          className="size-9 rounded-full"
          onClick={onTogglePublish}
        >
          {p.published ? <Eye /> : <EyeOff />}
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Delete product"
          title="Delete product"
          className="size-9 rounded-full text-rose-600 hover:text-rose-700"
          onClick={onDelete}
        >
          <Trash2 />
        </Button>
      </div>
    </Card>
  );
}

/* ---------- page ---------- */

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("new");
  const [tab, setTab] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const count = {
    all: products.length,
    published: products.filter((p) => p.published).length,
    draft: products.filter((p) => !p.published).length,
    low: products.filter((p) => stockState(p) !== "ok").length,
  };

  const shown = useMemo(() => {
    const list = products.filter((p) => {
      const matchTab =
        tab === "all" ||
        (tab === "published" && p.published) ||
        (tab === "draft" && !p.published) ||
        (tab === "low" && stockState(p) !== "ok");
      return (
        matchTab &&
        (cat === "all" || p.category === cat) &&
        `${p.name} ${p.sku}`.toLowerCase().includes(q.toLowerCase().trim())
      );
    });
    if (sort === "price-asc") list.sort((a, b) => salePrice(a) - salePrice(b));
    if (sort === "price-desc") list.sort((a, b) => salePrice(b) - salePrice(a));
    if (sort === "stock-asc") list.sort((a, b) => a.stock - b.stock);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, tab, cat, sort, q]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));
  const toggleTag = (t: string) =>
    set(
      "tags",
      form.tags.includes(t)
        ? form.tags.filter((x) => x !== t)
        : [...form.tags, t],
    );

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setFormOpen(true);
  };
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      unit: p.unit,
      price: String(p.price),
      discountType: p.discountType,
      discountValue: p.discountType === "none" ? "" : String(p.discountValue),
      saleEnds: p.saleEnds,
      stock: String(p.stock),
      lowStockAt: String(p.lowStockAt),
      shelfLife: String(p.shelfLife || ""),
      description: p.description,
      origin: p.origin,
      storage: p.storage,
      usage: p.usage,
      tags: p.tags,
      featured: p.featured,
      image: p.image,
      published: p.published,
    });
    setErrors({});
    setFormOpen(true);
  };

  const onFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return toast.error("Please choose an image file");
    if (file.size > 2 * 1024 * 1024)
      return toast.error("Image must be under 2 MB");
    const reader = new FileReader();
    reader.onload = () => set("image", reader.result as string);
    reader.readAsDataURL(file);
  };

  // live price preview inside the form
  const priceNum = Number(form.price) || 0;
  const discNum = Number(form.discountValue) || 0;
  const previewSale = salePrice({
    price: priceNum,
    discountType: form.discountType,
    discountValue: discNum,
  });
  const previewSave = priceNum - previewSale;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (!form.name.trim()) err.name = "Enter a product name";
    if (!(priceNum > 0)) err.price = "Enter a price above 0";
    if (form.stock === "" || Number(form.stock) < 0)
      err.stock = "Enter the stock quantity";
    if (form.discountType !== "none") {
      if (!(discNum > 0)) err.discountValue = "Enter the discount";
      else if (form.discountType === "percent" && discNum > 90)
        err.discountValue = "Keep it at 90% or less";
      else if (form.discountType === "flat" && discNum >= priceNum)
        err.discountValue = "Must be less than the price";
    }
    setErrors(err);
    if (Object.keys(err).length) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    const base = {
      name: form.name.trim(),
      category: form.category,
      unit: form.unit,
      price: priceNum,
      discountType: form.discountType,
      discountValue: form.discountType === "none" ? 0 : discNum,
      saleEnds: form.discountType === "none" ? "" : form.saleEnds,
      stock: Math.floor(Number(form.stock)),
      lowStockAt: Math.floor(Number(form.lowStockAt)) || DEFAULT_LOW,
      shelfLife: Math.floor(Number(form.shelfLife) || 0),
      description: form.description.trim(),
      origin: form.origin.trim(),
      storage: form.storage.trim(),
      usage: form.usage.trim(),
      tags: form.tags,
      featured: form.featured,
      image: form.image,
      published: form.published,
    };
    if (editing) {
      setProducts((ps) =>
        ps.map((p) => (p.id === editing.id ? { ...p, ...base } : p)),
      );
      toast.success(`${base.name} updated`);
    } else {
      const next =
        Math.max(0, ...products.map((p) => Number(p.sku.slice(4)))) + 1;
      setProducts((ps) => [
        {
          id: `p${Date.now()}`,
          sku: `MSH-${String(next).padStart(3, "0")}`,
          ...base,
        },
        ...ps,
      ]);
      toast.success(
        `${base.name} added${base.published ? " and live on the website" : " as a draft"}`,
      );
    }
    setFormOpen(false);
  };

  const togglePublish = (p: Product) => {
    setProducts((ps) =>
      ps.map((x) => (x.id === p.id ? { ...x, published: !x.published } : x)),
    );
    toast(
      p.published
        ? `${p.name} hidden from the website`
        : `${p.name} is now live`,
    );
  };

  const remove = () => {
    if (!toDelete) return;
    setProducts((ps) => ps.filter((p) => p.id !== toDelete.id));
    toast.success(`${toDelete.name} deleted`);
    setToDelete(null);
  };

  const catOptions = [
    { value: "all", label: "All categories" },
    ...CATEGORIES.map((c) => ({ value: c, label: c })),
  ];

  return (
    // No padding here: the admin layout already pads the page.
    <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 sm:space-y-6">
      {/* header: title + button on one row, subtitle below */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-3">
        <h1 className="col-start-1 row-start-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Products
        </h1>
        <p className="col-span-2 row-start-2 mt-1 text-sm text-muted-foreground sm:col-span-1 sm:text-base">
          Add and manage what customers see in your online store.
        </p>
        <Button
          onClick={openNew}
          className="col-start-2 row-start-1 h-10 rounded-full bg-emerald-600 px-4 text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-700 sm:row-span-2 sm:h-12 sm:px-6 sm:text-base"
        >
          <span className="grid size-5 place-items-center rounded-full bg-white/20">
            <Plus className="size-3.5" />
          </span>
          Add product
        </Button>
      </div>

      {/* stats: 2x2 on mobile */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat
          icon={Package}
          label="Total products"
          value={count.all}
          tone="bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
        />
        <Stat
          icon={CheckCircle2}
          label="Live on website"
          value={count.published}
          tone="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
        />
        <Stat
          icon={AlertTriangle}
          label="Low or out of stock"
          value={count.low}
          tone="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
        />
        <Stat
          icon={EyeOff}
          label="Drafts"
          value={count.draft}
          tone="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        />
      </div>

      {/* filters */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_12rem_13rem]">
          <InputGroup className="col-span-2 h-11 rounded-full lg:col-span-1">
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name or SKU"
            />
          </InputGroup>
          <Pick
            value={cat}
            onChange={(v) => setCat(v || "all")}
            options={catOptions}
            className="h-11 w-full rounded-full px-4"
          />
          <Pick
            value={sort}
            onChange={(v) => setSort(v || "new")}
            options={SORTS}
            className="h-11 w-full rounded-full px-4"
          />
        </div>
        <Tabs value={tab} onValueChange={(v) => setTab(v as string)}>
          <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <TabsList className="h-auto w-max">
              {(
                [
                  ["all", "All"],
                  ["published", "Live"],
                  ["draft", "Drafts"],
                  ["low", "Needs restock"],
                ] as const
              ).map(([k, l]) => (
                <TabsTrigger key={k} value={k} className="gap-2 px-3 py-1.5">
                  {l}
                  <span className="text-xs opacity-60">{count[k]}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
      </div>

      {/* product grid */}
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
        {shown.map((p) => (
          <ProductTile
            key={p.id}
            p={p}
            onEdit={() => openEdit(p)}
            onTogglePublish={() => togglePublish(p)}
            onDelete={() => setToDelete(p)}
          />
        ))}
      </div>

      {shown.length === 0 && (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageX />
            </EmptyMedia>
            <EmptyTitle>
              {products.length === 0
                ? "No products yet"
                : "No products match these filters"}
            </EmptyTitle>
            <EmptyDescription>
              {products.length === 0
                ? "Add your first product to show it on the website."
                : "Clear the search or pick another category."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {products.length === 0 ? (
              <Button
                onClick={openNew}
                className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Plus /> Add product
              </Button>
            ) : (
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  setQ("");
                  setCat("all");
                  setTab("all");
                }}
              >
                Clear filters
              </Button>
            )}
          </EmptyContent>
        </Empty>
      )}

      {/* add / edit sheet */}
      <Sheet open={formOpen} onOpenChange={setFormOpen}>
        <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-xl">
          <SheetHeader className="border-b p-4 pr-14 sm:p-5 sm:pr-14">
            <SheetTitle className="text-lg">
              {editing ? "Edit product" : "Add a new product"}
            </SheetTitle>
            <SheetDescription>
              {editing
                ? `${editing.sku}. Changes show on the website once saved.`
                : "Fill in what customers will see on the website."}
            </SheetDescription>
          </SheetHeader>

          <form
            id="product-form"
            onSubmit={save}
            className="flex-1 space-y-4 overflow-y-auto bg-muted/30 p-4 [scrollbar-width:none] sm:p-5 [&::-webkit-scrollbar]:hidden"
          >
            {/* 1. photo and basics */}
            <Section title="Photo and basics">
              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel>Product image</FieldLabel>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onFile(e.target.files?.[0])}
                  />
                  {form.image ? (
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.image}
                        alt="Preview"
                        className="size-full object-cover"
                      />
                      <div className="absolute right-2 top-2 flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="rounded-full"
                          onClick={() => fileRef.current?.click()}
                        >
                          Change
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="secondary"
                          aria-label="Remove image"
                          className="rounded-full"
                          onClick={() => {
                            set("image", null);
                            if (fileRef.current) fileRef.current.value = "";
                          }}
                        >
                          <X />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        onFile(e.dataTransfer.files?.[0]);
                      }}
                      className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/40 text-sm text-muted-foreground transition-colors hover:bg-muted"
                    >
                      <span className="grid size-12 place-items-center rounded-full bg-background shadow-sm">
                        <ImagePlus className="size-6" />
                      </span>
                      <span className="font-medium text-foreground">
                        Click or drop an image
                      </span>
                      <span className="text-xs">
                        Square or landscape works best. PNG or JPG, up to 2 MB
                      </span>
                    </button>
                  )}
                </Field>

                <F label="Product name" htmlFor="name" error={errors.name}>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="e.g. Pink oyster mushroom"
                    className="h-11"
                  />
                </F>

                <div className="grid gap-4 sm:grid-cols-2">
                  <F label="Category">
                    <Pick
                      value={form.category}
                      onChange={(v) =>
                        set("category", (v || "Fresh") as Category)
                      }
                      options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                      className="h-11 w-full"
                    />
                  </F>
                  <F label="Pack size">
                    <Pick
                      value={form.unit}
                      onChange={(v) => set("unit", v || "200 g")}
                      options={UNITS.map((u) => ({ value: u, label: u }))}
                      className="h-11 w-full"
                    />
                  </F>
                </div>

                <Field>
                  <FieldLabel>Badges</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {TAGS.map((t) => {
                      const on = form.tags.includes(t);
                      return (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleTag(t)}
                          className={`h-8 rounded-full border px-3 text-sm transition-colors ${
                            on
                              ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                  <FieldDescription>
                    Shown as small labels on the product card.
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </Section>

            {/* 2. pricing and discount */}
            <Section
              title="Pricing and discount"
              description="Set the price and, if you like, run an offer."
            >
              <FieldGroup className="gap-4">
                <F label="Price (MRP)" htmlFor="price" error={errors.price}>
                  <InputGroup className="h-11">
                    <InputGroupAddon>
                      <InputGroupText>₹</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="price"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      value={form.price}
                      onChange={(e) => set("price", e.target.value)}
                      placeholder="0"
                    />
                  </InputGroup>
                </F>

                <Field>
                  <FieldLabel>Discount</FieldLabel>
                  <Segmented<DiscountType>
                    value={form.discountType}
                    onChange={(v) => set("discountType", v)}
                    options={[
                      { value: "none", label: "No discount" },
                      { value: "percent", label: "% off" },
                      { value: "flat", label: "₹ off" },
                    ]}
                  />
                </Field>

                {form.discountType !== "none" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <F
                      label={
                        form.discountType === "percent"
                          ? "Discount percent"
                          : "Discount amount"
                      }
                      htmlFor="discount"
                      error={errors.discountValue}
                    >
                      <InputGroup className="h-11">
                        <InputGroupInput
                          id="discount"
                          type="number"
                          inputMode="decimal"
                          min="0"
                          value={form.discountValue}
                          onChange={(e) => set("discountValue", e.target.value)}
                          placeholder={
                            form.discountType === "percent" ? "10" : "20"
                          }
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupText>
                            {form.discountType === "percent" ? "%" : "₹"}
                          </InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>
                    </F>
                    <F label="Sale ends on" htmlFor="saleEnds" hint="Optional.">
                      <Input
                        id="saleEnds"
                        type="date"
                        value={form.saleEnds}
                        onChange={(e) => set("saleEnds", e.target.value)}
                        className="h-11"
                      />
                    </F>
                  </div>
                )}

                {priceNum > 0 && (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Customers pay
                      </p>
                      <p className="text-2xl font-bold tabular-nums">
                        {inr(previewSale)}
                      </p>
                    </div>
                    {previewSave > 0 && (
                      <div className="text-right text-sm">
                        <p className="tabular-nums text-muted-foreground line-through">
                          {inr(priceNum)}
                        </p>
                        <p className="font-medium text-emerald-700 dark:text-emerald-300">
                          Save {inr(previewSave)} (
                          {offPercent(priceNum, previewSale)}% off)
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </FieldGroup>
            </Section>

            {/* 3. stock */}
            <Section title="Stock and freshness">
              <FieldGroup className="gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <F
                    label="Stock quantity"
                    htmlFor="stock"
                    error={errors.stock}
                  >
                    <Input
                      id="stock"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      value={form.stock}
                      onChange={(e) => set("stock", e.target.value)}
                      placeholder="0"
                      className="h-11"
                    />
                  </F>
                  <F
                    label="Low stock alert at"
                    htmlFor="low"
                    hint="Flag it when stock drops to this."
                  >
                    <Input
                      id="low"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      value={form.lowStockAt}
                      onChange={(e) => set("lowStockAt", e.target.value)}
                      placeholder="10"
                      className="h-11"
                    />
                  </F>
                </div>
                <F
                  label="Shelf life (days)"
                  htmlFor="shelf"
                  hint="Shown on the product page, for example 5 for fresh mushrooms."
                >
                  <Input
                    id="shelf"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={form.shelfLife}
                    onChange={(e) => set("shelfLife", e.target.value)}
                    placeholder="5"
                    className="h-11"
                  />
                </F>
              </FieldGroup>
            </Section>

            {/* 4. more info */}
            <Section
              title="Product details"
              description="Helps customers decide and cook with confidence."
            >
              <FieldGroup className="gap-4">
                <F
                  label="Description"
                  htmlFor="desc"
                  hint={`${form.description.length} of 300 characters`}
                >
                  <Textarea
                    id="desc"
                    rows={3}
                    maxLength={300}
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="Taste, texture and what it goes well with"
                    className="resize-none"
                  />
                </F>
                <F label="Origin" htmlFor="origin">
                  <Input
                    id="origin"
                    value={form.origin}
                    onChange={(e) => set("origin", e.target.value)}
                    placeholder="e.g. Grown near Kolkata"
                    className="h-11"
                  />
                </F>
                <F label="Storage" htmlFor="storage">
                  <Input
                    id="storage"
                    value={form.storage}
                    onChange={(e) => set("storage", e.target.value)}
                    placeholder="e.g. Keep refrigerated at 2 to 4 °C"
                    className="h-11"
                  />
                </F>
                <F label="How to use" htmlFor="usage">
                  <Textarea
                    id="usage"
                    rows={2}
                    value={form.usage}
                    onChange={(e) => set("usage", e.target.value)}
                    placeholder="Cooking tips or preparation steps"
                    className="resize-none"
                  />
                </F>
              </FieldGroup>
            </Section>

            {/* 5. visibility */}
            <Section title="Visibility">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4 rounded-xl border bg-muted/40 p-4">
                  <div>
                    <p className="text-sm font-medium">Show on website</p>
                    <p className="text-xs text-muted-foreground">
                      Turn off to save it as a draft.
                    </p>
                  </div>
                  <Switch
                    checked={form.published}
                    onCheckedChange={(v) => set("published", v)}
                    aria-label="Show on website"
                    className="data-checked:bg-emerald-500"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 rounded-xl border bg-muted/40 p-4">
                  <div>
                    <p className="text-sm font-medium">Feature on homepage</p>
                    <p className="text-xs text-muted-foreground">
                      Highlight it in your best picks.
                    </p>
                  </div>
                  <Switch
                    checked={form.featured}
                    onCheckedChange={(v) => set("featured", v)}
                    aria-label="Feature on homepage"
                    className="data-checked:bg-emerald-500"
                  />
                </div>
              </div>
            </Section>
          </form>

          <div className="flex gap-3 border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5">
            <Button
              type="button"
              variant="outline"
              className="h-12 flex-1 rounded-full"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="product-form"
              className="h-12 flex-[2] rounded-full bg-emerald-600 text-base text-white hover:bg-emerald-700"
            >
              {editing ? "Save changes" : "Add product"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* delete confirm */}
      <AlertDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
      >
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              It will be removed from the website and your product list. This
              can’t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">
              Keep product
            </AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-rose-600 text-white hover:bg-rose-700"
              onClick={remove}
            >
              Delete product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
