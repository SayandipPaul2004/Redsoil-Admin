"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Boxes,
  ChartNoAxesCombined,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const FEATURES = [
  { icon: Boxes, text: "Track stock and freshness" },
  { icon: Truck, text: "Plan delivery slots and riders" },
  { icon: ChartNoAxesCombined, text: "See sales and payments" },
];

const FIELD = "h-14 rounded-full bg-muted/40 pl-12 text-base sm:text-sm";
const ICON =
  "pointer-events-none absolute left-5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground";

export default function LoginPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const data = new FormData(e.currentTarget);

    try {
      // Change this URL to match your backend login route
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: data.get("email"),
          password: data.get("password"),
          remember,
        }),
      });
      if (!res.ok) {
        setError(
          res.status === 401
            ? "Wrong email or password."
            : "Could not sign in. Please try again.",
        );
        setLoading(false);
        return;
      }
      router.replace("/");
    } catch {
      setError("Cannot reach the server. Check your connection.");
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-dvh w-full lg:grid-cols-2">
      {/* Brand panel (desktop) */}
      <aside className="relative m-4 hidden flex-col justify-between overflow-hidden rounded-3xl bg-emerald-950 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-emerald-500/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-2xl bg-white/10">
            <Sprout className="size-6" />
          </div>
          <span className="text-lg font-semibold">Redsoil Admin</span>
        </div>
        <div className="relative space-y-8">
          <h2 className="max-w-md text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Run your mushroom store from one place.
          </h2>
          <ul className="space-y-3">
            {FEATURES.map((f) => (
              <li
                key={f.text}
                className="flex items-center gap-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"
              >
                <f.icon className="size-5 text-emerald-300" />
                <span className="text-sm">{f.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative flex items-center gap-2 text-sm text-emerald-100/70">
          <ShieldCheck className="size-4" /> For authorised staff only
        </p>
      </aside>

      {/* Form */}
      <section className="flex items-center justify-center bg-gradient-to-b from-emerald-50 to-background px-5 py-10 lg:bg-none dark:from-emerald-950/40">
        <div className="w-full max-w-md space-y-8 rounded-3xl border bg-background p-6 shadow-sm sm:p-10 lg:border-0 lg:shadow-none">
          <div className="space-y-4 text-center lg:text-left">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground lg:hidden">
              <Sprout className="size-7" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome back
              </h1>
              <p className="text-muted-foreground">
                Sign in to your admin account.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className={ICON} />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={FIELD}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className={ICON} />
                <Input
                  id="password"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`${FIELD} pr-14`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
                >
                  {show ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Switch
                  id="remember"
                  checked={remember}
                  onCheckedChange={setRemember}
                />
                <Label htmlFor="remember">Remember me</Label>
              </div>
              <button
                type="button"
                onClick={() => setHelp((h) => !h)}
                className="font-medium underline underline-offset-4"
              >
                Forgot password?
              </button>
            </div>

            {help && (
              <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
                Ask the store owner or developer to reset your password.
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-2xl bg-red-100 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="group h-14 w-full rounded-full text-base transition-all duration-500 ease-out hover:shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="size-5 animate-spin" /> Signing in
                </>
              ) : (
                <>
                  Sign in{" "}
                  <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1" />
                </>
              )}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}
