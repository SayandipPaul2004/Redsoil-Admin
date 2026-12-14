"use client";

import {
  Boxes,
  Eye,
  EyeOff,
  MoreHorizontal,
  Package,
  Pencil,
  Sprout,
  Sun,
  Timer,
  Trash2,
  Wheat,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type ProductCardData = {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  stock: number;
  shelfLife: number;
  description: string;
  image: string | null;
  published: boolean;
};

const LOW_STOCK = 10;

const STYLE: Record<
  string,
  { icon: React.ElementType; bg: string; blob: string; fg: string }
> = {
  Fresh: {
    icon: Sprout,
    bg: "from-emerald-50 via-emerald-100 to-teal-100 dark:from-emerald-500/10 dark:to-teal-500/20",
    blob: "bg-emerald-300 dark:bg-emerald-500/40",
    fg: "text-emerald-600 dark:text-emerald-400",
  },
  Dried: {
    icon: Sun,
    bg: "from-amber-50 via-amber-100 to-orange-100 dark:from-amber-500/10 dark:to-orange-500/20",
    blob: "bg-amber-300 dark:bg-amber-500/40",
    fg: "text-amber-600 dark:text-amber-400",
  },
  Powder: {
    icon: Wheat,
    bg: "from-orange-50 via-orange-100 to-rose-100 dark:from-orange-500/10 dark:to-rose-500/20",
    blob: "bg-orange-300 dark:bg-orange-500/40",
    fg: "text-orange-600 dark:text-orange-400",
  },
  "Grow kit": {
    icon: Boxes,
    bg: "from-lime-50 via-lime-100 to-emerald-100 dark:from-lime-500/10 dark:to-emerald-500/20",
    blob: "bg-lime-300 dark:bg-lime-500/40",
    fg: "text-lime-700 dark:text-lime-400",
  },
};
const FALLBACK = {
  icon: Package,
  bg: "from-slate-50 to-slate-100 dark:from-slate-500/10 dark:to-slate-500/20",
  blob: "bg-slate-300 dark:bg-slate-500/40",
  fg: "text-slate-600 dark:text-slate-400",
};

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function ProductCard({
  product: p,
  onEdit,
  onTogglePublish,
  onDelete,
}: {
  product: ProductCardData;
  onEdit: () => void;
  onTogglePublish: () => void;
  onDelete: () => void;
}) {
  const s = STYLE[p.category] ?? FALLBACK;
  const state = p.stock === 0 ? "out" : p.stock <= LOW_STOCK ? "low" : "ok";
  const tone = {
    out: {
      text: "text-rose-600 dark:text-rose-400",
      bar: "bg-rose-500",
      label: "Out of stock",
    },
    low: {
      text: "text-amber-600 dark:text-amber-400",
      bar: "bg-amber-500",
      label: "Running low",
    },
    ok: {
      text: "text-emerald-600 dark:text-emerald-400",
      bar: "bg-emerald-500",
      label: "In stock",
    },
  }[state];

  return (
    <Card className="group flex-row gap-0 overflow-hidden py-0 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5 sm:flex-col">
      {/* media */}
      <div className="relative w-28 shrink-0 self-stretch overflow-hidden sm:aspect-[16/11] sm:w-full sm:self-auto">
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.image}
            alt={p.name}
            className={`absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 ${state === "out" ? "grayscale" : ""}`}
          />
        ) : (
          <div
            className={`absolute inset-0 flex items-center justify-center overflow-hidden bg-gradient-to-br ${s.bg}`}
          >
            <div
              className={`absolute -right-8 -top-8 size-32 rounded-full opacity-60 blur-2xl ${s.blob}`}
            />
            <div
              className={`absolute -bottom-10 -left-6 size-28 rounded-full opacity-50 blur-2xl ${s.blob}`}
            />
            <div className="relative flex size-12 items-center justify-center rounded-2xl bg-background/70 shadow-sm ring-1 ring-black/5 backdrop-blur sm:size-16">
              <s.icon
                className={`size-6 sm:size-8 ${s.fg}`}
                strokeWidth={1.5}
              />
            </div>
          </div>
        )}

        {/* soft shade so badges stay readable on photos */}
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-20 bg-gradient-to-b from-black/25 to-transparent sm:block" />

        <Badge
          className={`absolute left-2 top-2 gap-1.5 border-transparent px-2 text-[11px] shadow-sm sm:left-3 sm:top-3 sm:text-xs ${
            p.published
              ? "bg-emerald-500 text-white"
              : "bg-background/90 text-foreground backdrop-blur"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${p.published ? "bg-white" : "bg-muted-foreground"}`}
          />
          {p.published ? "Live" : "Draft"}
        </Badge>

        <Badge
          variant="outline"
          className="absolute right-3 top-3 hidden border-transparent bg-background/75 shadow-sm backdrop-blur-md sm:inline-flex"
        >
          {p.category}
        </Badge>

        {state === "out" && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-[1px]">
            <span className="rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background">
              Sold out
            </span>
          </div>
        )}
      </div>

      {/* content */}
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3.5 sm:p-5">
        <div className="min-w-0">
          <h3 className="line-clamp-1 text-[15px] font-semibold leading-tight sm:text-base">
            {p.name}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            <span className="sm:hidden">{p.category}, </span>
            {p.sku}
          </p>
        </div>

        {p.description && (
          <p className="hidden line-clamp-2 text-sm leading-relaxed text-muted-foreground sm:block">
            {p.description}
          </p>
        )}

        <div className="flex items-end justify-between gap-2">
          <p className="min-w-0">
            <span className="text-xl font-semibold tracking-tight sm:text-2xl">
              {inr(p.price)}
            </span>
            <span className="ml-1 text-xs text-muted-foreground">
              / {p.unit}
            </span>
          </p>
          {p.shelfLife > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
              <Timer className="size-3.5" />
              {p.shelfLife >= 365 ? "1 year" : `${p.shelfLife}d`}
            </span>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className={`font-medium ${tone.text}`}>{tone.label}</span>
            <span className="text-muted-foreground">{p.stock} units</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
              style={{ width: `${Math.min(100, (p.stock / 60) * 100)}%` }}
            />
          </div>
        </div>

        <Separator className="mt-auto" />

        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <Switch
              checked={p.published}
              onCheckedChange={onTogglePublish}
              aria-label="Show on website"
              className="data-checked:bg-emerald-500"
            />
            <span className="hidden sm:inline">
              {p.published ? "On website" : "Hidden"}
            </span>
          </label>

          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil /> Edit
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label="More actions"
                  />
                }
              >
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onTogglePublish}>
                  {p.published ? <EyeOff /> : <Eye />}
                  {p.published ? "Hide from website" : "Publish to website"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={onDelete}>
                  <Trash2 /> Delete product
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </Card>
  );
}
