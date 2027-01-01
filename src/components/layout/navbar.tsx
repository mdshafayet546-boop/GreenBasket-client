"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ShoppingBasket,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Package,
  ChevronDown,
  Search,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";
import { useSession, signOut } from "@/lib/auth-client";
import { toast } from "sonner";
import { getDashboardPathForRole, getRoleLabel, normalizeRole } from "@/lib/roles";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function getDashboardHref(role?: unknown) {
  return getDashboardPathForRole(role) || "/dashboard";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount } = useCart();
  const { data: session, isPending } = useSession();
  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; role?: string }
    | undefined;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Close menus on route change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    }
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "bg-[#fbfaf6]/92 backdrop-blur-xl shadow-[0_4px_24px_rgba(31,42,31,0.06)] border-b border-border/70"
          : "bg-[#fbfaf6]/80 backdrop-blur-md border-b border-transparent",
      )}
    >
      <Container>
        <div className="flex h-20 items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-4 py-2 text-sm font-medium rounded-full transition-colors",
                    isActive(link.href)
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/70",
                  )}
                >
                  {link.label}
                  {isActive(link.href) && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/shop"
              className="hidden md:inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Search products"
            >
              <Search className="h-5 w-5" />
            </Link>

            <Link
              href="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Cart"
            >
              <ShoppingBasket className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white ring-2 ring-[#fbfaf6]">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </Link>

            {/* Profile / Auth */}
            <div className="hidden md:block relative">
              {isPending ? (
                <div className="h-10 w-24 rounded-full bg-muted animate-pulse" />
              ) : user ? (
                <div>
                  <button
                    onClick={() => setProfileOpen((v) => !v)}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-white/70 pl-1.5 pr-3 py-1.5 hover:border-primary/30 hover:bg-white"
                    aria-haspopup="menu"
                    aria-expanded={profileOpen}
                  >
                    <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary text-xs font-bold">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={user.image} alt={user.name || "User"} className="h-full w-full object-cover" />
                      ) : (
                        (user.name?.[0] || "U").toUpperCase()
                      )}
                    </span>
                    <span className="max-w-[100px] truncate text-sm font-medium text-foreground">
                      {user.name?.split(" ")[0] || "Account"}
                    </span>
                    <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", profileOpen && "rotate-180")} />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 top-full mt-3 w-60 rounded-2xl border border-border bg-white p-2 shadow-[0_16px_40px_rgba(31,42,31,0.10)]"
                      >
                        <div className="px-3 py-3 border-b border-border/70 mb-1">
                          <p className="text-sm font-semibold text-foreground truncate">{user.name || "User"}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                          <p className="mt-1 inline-flex rounded-full bg-primary/8 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                            {getRoleLabel(user.role)}
                          </p>
                        </div>
                        <Link
                          href={getDashboardHref(user.role)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground hover:bg-secondary"
                        >
                          <LayoutDashboard className="h-4 w-4 text-primary" />
                          Dashboard
                        </Link>
                        {normalizeRole(user.role) === "customer" && (
                          <Link
                            href="/dashboard/customer/orders"
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground hover:bg-secondary"
                          >
                            <Package className="h-4 w-4 text-primary" />
                            My Orders
                          </Link>
                        )}
                        <Link
                          href="/dashboard/profile"
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground hover:bg-secondary"
                        >
                          <User className="h-4 w-4 text-primary" />
                          Profile
                        </Link>
                        <button
                          onClick={handleSignOut}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/login">
                    <Button variant="ghost" size="sm" className="rounded-full">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button size="sm" className="rounded-full">
                      Get Started
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-white/70 text-foreground"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-border/70 bg-[#fbfaf6]/98 backdrop-blur-xl overflow-hidden"
          >
            <Container className="py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center rounded-xl px-4 py-3 text-sm font-medium",
                    isActive(link.href)
                      ? "bg-primary/8 text-primary"
                      : "text-foreground hover:bg-secondary",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-border/70">
                {user ? (
                  <div className="space-y-1">
                    <div className="px-4 py-2">
                      <p className="text-sm font-semibold text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <Link href={getDashboardHref(user.role)} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-foreground hover:bg-secondary">
                      <LayoutDashboard className="h-4 w-4 text-primary" /> Dashboard
                    </Link>
                    <Link href="/dashboard/profile" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-foreground hover:bg-secondary">
                      <User className="h-4 w-4 text-primary" /> Profile
                    </Link>
                    <button onClick={handleSignOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50">
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 px-1 pt-1">
                    <Link href="/login" className="w-full">
                      <Button variant="outline" className="w-full">Log in</Button>
                    </Link>
                    <Link href="/register" className="w-full">
                      <Button className="w-full">Sign up</Button>
                    </Link>
                  </div>
                )}
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
