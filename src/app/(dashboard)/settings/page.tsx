"use client";

import { useState } from "react";
import { Bell, CircleCheck, Save, Store, Truck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Field = { key: string; label: string; type?: string };
type Toggle = { key: string; label: string; hint: string };
type Section = {
  id: string;
  title: string;
  hint: string;
  icon: typeof Store;
  fields: Field[];
  toggles: Toggle[];
};

const SECTIONS: Section[] = [
  {
    id: "store",
    title: "Store",
    hint: "Basic details shown to customers.",
    icon: Store,
    fields: [
      { key: "storeName", label: "Store name" },
      { key: "phone", label: "Support phone", type: "tel" },
      { key: "email", label: "Support email", type: "email" },
      { key: "address", label: "Farm address" },
    ],
    toggles: [
      {
        key: "storeOpen",
        label: "Accept new orders",
        hint: "Turn off to pause the store.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    hint: "Charges, slot limits and payment.",
    icon: Truck,
    fields: [
      { key: "fee", label: "Delivery fee (₹)", type: "number" },
      { key: "freeAbove", label: "Free delivery above (₹)", type: "number" },
      { key: "slotLimit", label: "Orders per slot", type: "number" },
      { key: "minOrder", label: "Minimum order (₹)", type: "number" },
    ],
    toggles: [
      {
        key: "cod",
        label: "Cash on delivery",
        hint: "Let customers pay at the door.",
      },
      { key: "online", label: "Online payment", hint: "Accept UPI and cards." },
    ],
  },
  {
    id: "alerts",
    title: "Notifications",
    hint: "Choose what you want to hear about.",
    icon: Bell,
    fields: [],
    toggles: [
      {
        key: "newOrder",
        label: "New orders",
        hint: "Alert me when an order arrives.",
      },
      {
        key: "lowStock",
        label: "Low stock",
        hint: "Alert me at the reorder level.",
      },
      {
        key: "expiry",
        label: "Expiring batches",
        hint: "Alert me before mushrooms spoil.",
      },
    ],
  },
  {
    id: "account",
    title: "Account",
    hint: "Your admin profile.",
    icon: UserRound,
    fields: [
      { key: "adminName", label: "Full name" },
      { key: "adminEmail", label: "Login email", type: "email" },
    ],
    toggles: [],
  },
];

// Sample values: load these from your API
const DEFAULTS: Record<string, string | boolean> = {
  storeName: "Redsoil Mushroom Store",
  phone: "9000000000",
  email: "support@example.com",
  address: "Kolkata, West Bengal",
  fee: "40",
  freeAbove: "499",
  slotLimit: "4",
  minOrder: "100",
  adminName: "Sayandip Paul",
  adminEmail: "admin@example.com",
  storeOpen: true,
  cod: true,
  online: true,
  newOrder: true,
  lowStock: true,
  expiry: true,
};

export default function SettingsPage() {
  const [saved, setSaved] = useState(DEFAULTS);
  const [form, setForm] = useState(DEFAULTS);
  const [tab, setTab] = useState("store");

  const dirty = Object.keys(form).some((k) => form[k] !== saved[k]);
  const set = (key: string, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    // TODO: send `form` to your API, then update `saved` on success
    setSaved(form);
  }

  return (
    <form onSubmit={handleSave} className="w-full min-w-0 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your store, delivery and account.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <p
            className="flex items-center gap-2 text-sm text-muted-foreground"
            aria-live="polite"
          >
            <CircleCheck
              className={`size-4 ${dirty ? "text-amber-500" : "text-emerald-600"}`}
            />
            {dirty ? "Unsaved changes" : "No unsaved changes"}
          </p>
          {dirty && (
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full rounded-full px-8 text-base sm:h-14 sm:w-auto"
              onClick={() => setForm(saved)}
            >
              Discard
            </Button>
          )}
          <Button
            type="submit"
            disabled={!dirty}
            className="h-12 w-full rounded-full px-8 text-base sm:h-14 sm:w-auto"
          >
            <Save className="size-5" /> Save changes
          </Button>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(String(v))}
        className="flex-col gap-4"
      >
        <TabsList className="grid !h-auto w-full grid-cols-2 gap-1 md:inline-flex md:w-fit">
          {SECTIONS.map((s) => (
            <TabsTrigger key={s.id} value={s.id} className="h-10 gap-2 px-4">
              <s.icon className="size-4" /> {s.title}
            </TabsTrigger>
          ))}
        </TabsList>

        {SECTIONS.map((s) => (
          <TabsContent key={s.id} value={s.id}>
            <Card className="rounded-2xl shadow-none">
              <CardHeader>
                <CardTitle>{s.title}</CardTitle>
                <CardDescription>{s.hint}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {s.fields.length > 0 && (
                  <div className="grid gap-4 md:grid-cols-2">
                    {s.fields.map((f) => (
                      <div key={f.key} className="space-y-2">
                        <Label htmlFor={f.key}>{f.label}</Label>
                        <Input
                          id={f.key}
                          type={f.type ?? "text"}
                          min={f.type === "number" ? 0 : undefined}
                          value={String(form[f.key])}
                          onChange={(e) => set(f.key, e.target.value)}
                          className="h-12 rounded-full bg-muted/40 px-5"
                          required
                        />
                      </div>
                    ))}
                  </div>
                )}
                {s.toggles.map((t) => (
                  <div
                    key={t.key}
                    className="flex items-center justify-between gap-4 rounded-xl bg-muted/50 p-4"
                  >
                    <div>
                      <Label htmlFor={t.key}>{t.label}</Label>
                      <p className="text-sm text-muted-foreground">{t.hint}</p>
                    </div>
                    <Switch
                      id={t.key}
                      checked={Boolean(form[t.key])}
                      onCheckedChange={(v) => set(t.key, v)}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </form>
  );
}
