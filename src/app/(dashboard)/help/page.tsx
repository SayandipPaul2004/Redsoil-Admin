"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Boxes,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Flame,
  Mail,
  Phone,
  Plus,
  Search,
  ShoppingCart,
  Truck,
  Users,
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
import { Textarea } from "@/components/ui/textarea";

const TONES = {
  violet:
    "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  green:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

const GUIDES = [
  {
    title: "Orders",
    href: "/orders",
    icon: ShoppingCart,
    tone: TONES.violet,
    steps: [
      "Select View on an order",
      "Move it to the next status",
      "Mark failed if not delivered",
    ],
  },
  {
    title: "Inventory",
    href: "/inventory",
    icon: Boxes,
    tone: TONES.amber,
    steps: [
      "Check Needs attention",
      "Restock low products",
      "Sell expiring batches first",
    ],
  },
  {
    title: "Delivery",
    href: "/delivery",
    icon: Truck,
    tone: TONES.green,
    steps: [
      "Check slot capacity",
      "See which riders are free",
      "Track COD to collect",
    ],
  },
  {
    title: "Customers",
    href: "/customers",
    icon: Users,
    tone: TONES.red,
    steps: [
      "Search by name or phone",
      "View spend and orders",
      "Call or WhatsApp them",
    ],
  },
];

const FIXES = [
  {
    q: "An order status is not changing",
    a: "Delivered and Failed orders are final. For other orders, reload the page and try again, then report it if it continues.",
  },
  {
    q: "My changes disappeared after refresh",
    a: "Pages that still use sample data do not save. Connect them to the backend API.",
  },
  {
    q: "A page shows 404",
    a: "Its page.tsx is missing or is in the wrong folder inside app/(dashboard).",
  },
  {
    q: "A delivery slot looks full",
    a: "Each slot takes up to 4 orders. Move the order to another slot.",
  },
];

// Replace with your developer's real contact
const DEV = { phone: "+919000000000", email: "dev@example.com" };
const PRIORITIES = ["Low", "Medium", "High"];
const PILL = "h-12 rounded-full bg-muted/40 px-5";

type Issue = { id: string; title: string; priority: string; done: boolean };

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [open, setOpen] = useState(false);
  const [priority, setPriority] = useState("Medium");

  const q = query.trim().toLowerCase();
  const guides = GUIDES.filter((g) =>
    `${g.title} ${g.steps.join(" ")}`.toLowerCase().includes(q),
  );
  const fixes = FIXES.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q));
  const pending = issues.filter((i) => !i.done);

  const stats = [
    {
      label: "Open issues",
      value: pending.length,
      icon: CircleAlert,
      tone: TONES.amber,
    },
    {
      label: "High priority",
      value: pending.filter((i) => i.priority === "High").length,
      icon: Flame,
      tone: TONES.red,
    },
    {
      label: "Resolved",
      value: issues.length - pending.length,
      icon: CircleCheck,
      tone: TONES.green,
    },
    {
      label: "Admin guides",
      value: GUIDES.length,
      icon: BookOpen,
      tone: TONES.violet,
    },
  ];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = String(new FormData(e.currentTarget).get("title"));
    // TODO: send to your API
    setIssues((list) => [
      { id: `ISS-${101 + list.length}`, title, priority, done: false },
      ...list,
    ]);
    setOpen(false);
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Help & Support</h1>
          <p className="text-muted-foreground">
            Admin guides, fixes and issue reporting in one place.
          </p>
        </div>
        <Button
          className="h-12 w-full rounded-full px-8 text-base sm:h-14 lg:w-auto"
          onClick={() => setOpen(true)}
        >
          <Plus className="size-5" /> Report issue
        </Button>
      </div>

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

      <div className="relative">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-12 rounded-full pl-11"
          placeholder="Search guides and fixes"
          aria-label="Search guides and fixes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {guides.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {guides.map((g) => (
            <Link key={g.title} href={g.href} className="rounded-2xl">
              <Card className="h-full rounded-2xl shadow-none transition-all duration-500 ease-out hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none">
                <CardHeader className="flex items-center gap-3">
                  <div
                    className={`grid size-11 place-items-center rounded-xl ${g.tone}`}
                  >
                    <g.icon className="size-5" />
                  </div>
                  <CardTitle>{g.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="list-inside list-decimal space-y-2 text-sm text-muted-foreground">
                    {g.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl shadow-none lg:col-span-2">
          <CardHeader>
            <CardTitle>Troubleshooting</CardTitle>
            <CardDescription>Common admin panel problems.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {fixes.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No fix found. Report it as an issue.
              </p>
            )}
            {fixes.map((f) => (
              <details key={f.q} className="group rounded-xl bg-muted/50">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown className="size-4 shrink-0 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="px-4 pb-4 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-none">
          <CardHeader>
            <CardTitle>Developer support</CardTitle>
            <CardDescription>For bugs that block store work.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <a
              href={`tel:${DEV.phone}`}
              className="flex h-12 items-center justify-center gap-2 rounded-full border text-sm font-medium hover:bg-muted"
            >
              <Phone className="size-4" /> Call developer
            </a>
            <a
              href={`mailto:${DEV.email}`}
              className="flex h-12 items-center justify-center gap-2 rounded-full border text-sm font-medium hover:bg-muted"
            >
              <Mail className="size-4" /> Email developer
            </a>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl shadow-none">
        <CardHeader>
          <CardTitle>Reported issues</CardTitle>
          <CardDescription>Track what still needs fixing.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {issues.length === 0 && (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              No issues reported yet.
            </p>
          )}
          {issues.map((i) => (
            <div
              key={i.id}
              className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{i.title}</p>
                <p className="text-xs text-muted-foreground">{i.id}</p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Badge
                  className={`border-0 ${i.done ? TONES.green : i.priority === "High" ? TONES.red : TONES.amber}`}
                >
                  {i.done ? "Resolved" : `${i.priority} priority`}
                </Badge>
                {!i.done && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full px-4"
                    onClick={() =>
                      setIssues((list) =>
                        list.map((x) =>
                          x.id === i.id ? { ...x, done: true } : x,
                        ),
                      )
                    }
                  >
                    Mark resolved
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] gap-6 overflow-y-auto rounded-3xl p-6 sm:max-w-md">
          <DialogHeader className="text-left">
            <DialogTitle className="text-2xl font-bold">
              Report an issue
            </DialogTitle>
            <DialogDescription>
              Describe what broke in the admin panel.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g. Restock button not working"
                className={PILL}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v ?? "Medium")}
              >
                <SelectTrigger className="w-full rounded-full bg-muted/40 px-5 data-[size=default]:h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="details">Details</Label>
              <Textarea
                id="details"
                name="details"
                placeholder="Steps that caused the problem"
                className="min-h-28 rounded-2xl bg-muted/40 p-4"
                required
              />
            </div>
            <Button
              type="submit"
              className="h-14 w-full rounded-full text-base"
            >
              Submit issue
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
