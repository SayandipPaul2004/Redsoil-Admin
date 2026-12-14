"use client";

import { usePathname } from "next/navigation";
import { Menu, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";

const TITLES: Record<string, string> = {
  "": "Overview",
  orders: "Orders",
  customers: "Customers",
  products: "Products",
  inventory: "Inventory",
  delivery: "Delivery",
  analytics: "Analytics",
  history: "History",
  notifications: "Notifications",
  settings: "Settings",
  help: "Help & Support",
};

export function AppHeader() {
  const pathname = usePathname();
  const { toggleSidebar } = useSidebar();
  const title = TITLES[pathname.split("/")[1] ?? ""] ?? "Dashboard";

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background/80 px-3 backdrop-blur md:px-4">
      <Button
        variant="ghost"
        size="icon"
        className="size-10 rounded-full"
        onClick={toggleSidebar}
        aria-label="Toggle menu"
      >
        {/* Hamburger on phones, panel icon from tablet up */}
        <Menu className="size-5 md:hidden" />
        <PanelLeft className="hidden size-5 md:block" />
      </Button>

      <div className="h-5 w-px bg-border" />

      <nav
        aria-label="Breadcrumb"
        className="flex min-w-0 items-center gap-2 text-sm"
      >
        <span className="hidden text-muted-foreground sm:inline">
          Redsoil Admin
        </span>
        <span className="hidden text-muted-foreground sm:inline">/</span>
        <span className="truncate font-medium">{title}</span>
      </nav>
    </header>
  );
}
