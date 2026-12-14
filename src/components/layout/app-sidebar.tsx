"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  Users,
  Truck,
  ChartNoAxesCombined,
  History,
  Bell,
  Settings,
  LifeBuoy,
  LogOut,
  Sprout,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const groups = [
  {
    label: "Main",
    items: [
      { title: "Overview", href: "/", icon: LayoutDashboard },
      { title: "Orders", href: "/orders", icon: ShoppingCart },
      { title: "Customers", href: "/customers", icon: Users },
    ],
  },
  {
    label: "Farm & Stock",
    items: [
      { title: "Products", href: "/products", icon: Package },
      { title: "Inventory", href: "/inventory", icon: Boxes },
      { title: "Delivery", href: "/delivery", icon: Truck },
    ],
  },
  {
    label: "Insights",
    items: [
      { title: "Analytics", href: "/analytics", icon: ChartNoAxesCombined },
      { title: "History", href: "/history", icon: History },
    ],
  },
  {
    label: "System",
    items: [
      { title: "Notifications", href: "/notifications", icon: Bell },
      { title: "Settings", href: "/settings", icon: Settings },
      { title: "Help & Support", href: "/help", icon: LifeBuoy },
    ],
  },
];

// Taller touch targets on phones and tablets, compact on desktop
const ITEM = [
  "group/item h-11 rounded-lg lg:h-9",
  "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:translate-x-0.5 active:scale-[0.99]",
  "group-data-[collapsible=icon]:hover:translate-x-0",
  "[&>svg]:transition-transform [&>svg]:duration-500 [&>svg]:ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:[&>svg]:scale-110",
  "motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:[&>svg]:transform-none",
].join(" ");

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const closeMobile = () => setOpenMobile(false);

  function handleLogout() {
    // TODO: call your logout API / clear the session here
    setConfirmLogout(false);
    closeMobile();
    router.replace("/login");
  }

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="pt-[max(0.5rem,env(safe-area-inset-top))]">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                render={<Link href="/" onClick={closeMobile} />}
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground transition-transform duration-500 ease-out group-hover/menu-item:scale-105 motion-reduce:transform-none">
                  <Sprout className="size-4" />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-sm font-semibold">
                    Redsoil Admin
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Mushroom Store
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          {groups.map((group) => (
            <SidebarGroup key={group.label} className="py-1">
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        className={ITEM}
                        isActive={isActive(item.href)}
                        tooltip={item.title}
                        render={<Link href={item.href} onClick={closeMobile} />}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter className="pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <SidebarSeparator className="mx-0" />
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Sayandip Paul">
                <Avatar className="size-8 transition-transform duration-500 ease-out group-hover/menu-item:scale-105 motion-reduce:transform-none">
                  <AvatarFallback>SP</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-sm font-medium">
                    Sayandip Paul
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Admin
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                className={`${ITEM} text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950`}
                tooltip="Log out"
                onClick={() => setConfirmLogout(true)}
              >
                <LogOut />
                <span>Log out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <AlertDialog open={confirmLogout} onOpenChange={setConfirmLogout}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Log out of Redsoil Admin?</AlertDialogTitle>
            <AlertDialogDescription>
              You will need to sign in again to manage the store.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 rounded-full px-6">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-11 rounded-full px-6"
              onClick={handleLogout}
            >
              Log out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
