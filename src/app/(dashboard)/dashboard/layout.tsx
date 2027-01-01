"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingCart,
  CreditCard,
  User,
  Bot,
  LogOut,
  Menu,
  X,
  PlusSquare,
  Tags,
  ClipboardList,
  Heart,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { AuthGuard } from "@/components/auth/auth-guard";
import { useSession, signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { getRoleLabel, normalizeRole } from '@/lib/roles';
import { toast } from "sonner";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

const adminNav: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/managers", label: "Store Managers", icon: Users },
  { href: "/dashboard/admin/stores", label: "Stores", icon: Store },
  { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
  { href: "/dashboard/admin/products", label: "Products", icon: Package },
  { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

const managerNav: NavItem[] = [
  { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/manager/store", label: "My Store", icon: Store },
  { href: "/dashboard/manager/products/add", label: "Add Product", icon: PlusSquare },
  { href: "/dashboard/manager/products", label: "Manage Products", icon: Package },
  { href: "/dashboard/manager/orders", label: "Manage Orders", icon: ClipboardList },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

const customerNav: NavItem[] = [
  { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
  { href: "/cart", label: "My Cart", icon: ShoppingCart },
  { href: "/dashboard/customer/orders", label: "My Orders", icon: Package },
  { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/customer/assistant", label: "AI Assistant", icon: Bot },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

function getNav(role: unknown): NavItem[] {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return adminNav;
  if (normalized === "store_manager") return managerNav;
  if (normalized === "customer") return customerNav;
  // Role not resolved yet (or unsupported): never fall back to customer navigation.
  return [];
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user as { name?: string; email?: string; role?: unknown; image?: string | null } | undefined;
  const role = normalizeRole(user?.role);
  const nav = getNav(user?.role);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Basic role-area protection on the client (backend must also enforce).
  useEffect(() => {
    if (!role) {
      // Role missing or unknown: never guess and never mount role-specific pages.
      if (pathname !== "/dashboard") router.replace("/dashboard");
      return;
    }
    const isAdminArea = pathname.startsWith("/dashboard/admin");
    const isManagerArea = pathname.startsWith("/dashboard/manager");
    const isCustomerArea = pathname.startsWith("/dashboard/customer");

    if (role === "admin" && (isManagerArea || isCustomerArea)) {
      router.replace("/dashboard/admin");
    } else if (role === "store_manager" && (isAdminArea || isCustomerArea)) {
      router.replace("/dashboard/manager");
    } else if (role === "customer" && (isAdminArea || isManagerArea)) {
      router.replace("/dashboard/customer");
    }
  }, [pathname, role, router]);

  const roleAreaMismatch =
    (role === "admin" && (pathname.startsWith("/dashboard/manager") || pathname.startsWith("/dashboard/customer"))) ||
    (role === "store_manager" && (pathname.startsWith("/dashboard/admin") || pathname.startsWith("/dashboard/customer"))) ||
    (role === "customer" && (pathname.startsWith("/dashboard/admin") || pathname.startsWith("/dashboard/manager")));
  // No role yet (stale/missing session role): hold children so no role-gated API is fetched.
  const roleUnresolved = !role && pathname !== "/dashboard";

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8f4]">
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-border/70 bg-white/95 px-4 py-3 backdrop-blur">
        <Logo />
        <button onClick={() => setMobileOpen((v) => !v)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div className="flex">
        <aside className={cn("fixed inset-y-0 left-0 z-50 w-72 border-r border-border/70 bg-white px-4 py-5 shadow-sm transition-transform lg:static lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full")}>
          <div className="hidden lg:block px-2 mb-8">
            <Logo />
          </div>
          <div className="lg:hidden flex items-center justify-between mb-6 px-2">
            <span className="font-semibold text-charcoal">Menu</span>
            <button onClick={() => setMobileOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
          </div>

          <div className="mb-6 rounded-2xl bg-[#f4f8f1] p-4 border border-border/60">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{getRoleLabel(user?.role)}</p>
            <p className="mt-2 font-semibold text-charcoal truncate">{user?.name || "User"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>

          <nav className="space-y-1">
            {nav.map((item) => {
              const active = pathname === item.href || (item.href !== "/dashboard/admin" && item.href !== "/dashboard/manager" && item.href !== "/dashboard/customer" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                    active ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 border-t border-border/70 pt-4 space-y-1">
            <Link href="/" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
              <Store className="h-4 w-4" />
              Back to website
            </Link>
            <button onClick={handleSignOut} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50">
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </aside>

        {mobileOpen && <button className="fixed inset-0 z-40 bg-black/20 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {roleUnresolved || roleAreaMismatch ? (
              <div className="min-h-[40vh] flex items-center justify-center text-muted-foreground">Redirecting...</div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
