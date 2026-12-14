"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  Boxes,
  CheckCheck,
  Code2,
  Flame,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TYPES = {
  Orders: {
    icon: ShoppingCart,
    tone: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  },
  Stock: {
    icon: Boxes,
    tone: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  Developer: {
    icon: Code2,
    tone: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
};
const RED = "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";

type Note = {
  id: number;
  type: keyof typeof TYPES;
  title: string;
  body: string;
  time: string;
  important: boolean;
  read: boolean;
  href?: string;
};

// Sample data: replace with your API
const INITIAL: Note[] = [
  {
    id: 1,
    type: "Stock",
    title: "Milky mushroom expires tomorrow",
    body: "18 packs need to be sold today.",
    time: "10 min ago",
    important: true,
    read: false,
    href: "/inventory",
  },
  {
    id: 2,
    type: "Orders",
    title: "Delivery failed: ORD-1003",
    body: "Call Kabir Khan to arrange another slot.",
    time: "35 min ago",
    important: true,
    read: false,
    href: "/orders",
  },
  {
    id: 3,
    type: "Developer",
    title: "Scheduled maintenance",
    body: "The panel may be unavailable on Sunday, 1–2 AM.",
    time: "2 hours ago",
    important: true,
    read: false,
  },
  {
    id: 4,
    type: "Orders",
    title: "New order: ORD-1008",
    body: "Ananya Sen ordered for the 7–9 AM slot.",
    time: "3 hours ago",
    important: false,
    read: false,
    href: "/orders",
  },
  {
    id: 5,
    type: "Developer",
    title: "Panel update",
    body: "Inventory now tracks how long each product stays fresh.",
    time: "Yesterday",
    important: false,
    read: true,
    href: "/inventory",
  },
  {
    id: 6,
    type: "Stock",
    title: "Shiitake is out of stock",
    body: "Restock it to keep taking orders.",
    time: "Yesterday",
    important: false,
    read: true,
    href: "/inventory",
  },
];

const TABS = ["All", "Unread", "Important", "Orders", "Stock", "Developer"];

const matches = (n: Note, tab: string) =>
  tab === "All" ||
  (tab === "Unread"
    ? !n.read
    : tab === "Important"
      ? n.important
      : n.type === tab);

export default function NotificationsPage() {
  const [notes, setNotes] = useState(INITIAL);
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const visible = notes.filter(
    (n) => matches(n, tab) && `${n.title} ${n.body}`.toLowerCase().includes(q),
  );
  const unread = notes.filter((n) => !n.read).length;

  const markRead = (id: number) =>
    setNotes((list) =>
      list.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  const remove = (id: number) =>
    setNotes((list) => list.filter((n) => n.id !== id));

  const stats = [
    { label: "Unread", value: unread, icon: BellRing, tone: TYPES.Orders.tone },
    {
      label: "Important",
      value: notes.filter((n) => n.important && !n.read).length,
      icon: Flame,
      tone: RED,
    },
    {
      label: "Stock alerts",
      value: notes.filter((n) => n.type === "Stock").length,
      icon: Boxes,
      tone: TYPES.Stock.tone,
    },
    {
      label: "Developer updates",
      value: notes.filter((n) => n.type === "Developer").length,
      icon: Code2,
      tone: TYPES.Developer.tone,
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">
            Store alerts and developer updates in one place.
          </p>
        </div>
        <Button
          className="h-12 w-full rounded-full px-8 text-base sm:h-14 sm:w-auto"
          disabled={unread === 0}
          onClick={() =>
            setNotes((list) => list.map((n) => ({ ...n, read: true })))
          }
        >
          <CheckCheck className="size-5" /> Mark all read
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
          placeholder="Search notifications"
          aria-label="Search notifications"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList className="grid !h-auto w-full grid-cols-3 gap-1 lg:inline-flex lg:w-fit">
          {TABS.map((t) => (
            <TabsTrigger
              key={t}
              value={t}
              className="h-10 gap-1.5 px-2 lg:px-4"
            >
              {t}{" "}
              <span className="text-xs text-muted-foreground">
                {notes.filter((n) => matches(n, t)).length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.length === 0 && (
        <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          <Bell className="mx-auto mb-3 size-6" />
          Nothing here. Clear the search or pick another tab.
        </div>
      )}

      <div className="space-y-3">
        {visible.map((n) => {
          const { icon: Icon, tone } = TYPES[n.type];
          return (
            <Card
              key={n.id}
              className={`rounded-2xl shadow-none transition-all duration-500 ease-out hover:shadow-md ${n.read ? "" : "border-emerald-300 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20"}`}
            >
              <CardContent className="flex items-start gap-3 px-4 sm:gap-4 sm:px-6">
                <div
                  className={`grid size-10 shrink-0 place-items-center rounded-2xl sm:size-12 ${tone}`}
                >
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{n.title}</p>
                    {n.important && (
                      <Badge className={`border-0 ${RED}`}>Important</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{n.body}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs">
                    <span className="text-muted-foreground">{n.time}</span>
                    {n.href && (
                      <Link
                        href={n.href}
                        onClick={() => markRead(n.id)}
                        className="font-medium underline underline-offset-4"
                      >
                        Open
                      </Link>
                    )}
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markRead(n.id)}
                        className="font-medium text-emerald-700 dark:text-emerald-400"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="shrink-0 rounded-full"
                  aria-label={`Dismiss ${n.title}`}
                  onClick={() => remove(n.id)}
                >
                  <X className="size-4" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
