"use client";

import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Leaf,
} from "lucide-react";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.92 3.78-3.92 1.1 0 2.24.2 2.24.2v2.47H15.2c-1.24 0-1.63.78-1.63 1.58v1.88h2.78l-.44 2.91h-2.34V20A10 10 0 0 0 22 12.06Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7Zm0 2h10c1.66 0 3 1.34 3 3v10c0 1.66-1.34 3-3 3H7c-1.66 0-3-1.34-3-3V7c0-1.66 1.34-3 3-3Zm11 1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
import { Logo } from "@/components/shared/logo";
import { Container } from "@/components/shared/container";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";

const quickLinks = [
  { href: "/shop", label: "Shop All" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/cart", label: "My Cart" },
];

const supportLinks = [
  { href: "/dashboard/customer/orders", label: "My Orders" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Create Account" },
  { href: "/faq", label: "FAQs" },
  { href: "/terms", label: "Terms & Privacy" },
];

const categories = [
  { href: "/shop?category=fruits-vegetables", label: "Fruits & Vegetables" },
  { href: "/shop?category=dairy-eggs", label: "Dairy & Eggs" },
  { href: "/shop?category=snacks-beverages", label: "Snacks & Beverages" },
  { href: "/shop?category=pantry-staples", label: "Pantry Staples" },
  { href: "/shop?category=meat-fish", label: "Meat & Fish" },
];

export function Footer() {
  const { data: session } = useSession();
  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role);
  // "My Orders" is a customer-only destination: hide it from other signed-in roles
  // (guests keep it as a sign-in entry point).
  const links =
    role && role !== "customer"
      ? supportLinks.filter((link) => link.href !== "/dashboard/customer/orders")
      : supportLinks;
  return (
    <footer className="relative bg-[#16281d] text-white overflow-hidden">
      <div className="absolute inset-0 grain-overlay opacity-[0.12] pointer-events-none" />
      <div className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-lime/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />

      <Container className="relative">
        {/* Newsletter strip */}
        <div className="border-b border-white/10 py-10 md:py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-lime mb-3">
                <Leaf className="h-4 w-4" />
                Fresh deals in your inbox
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                Get weekly offers &amp; smart grocery tips.
              </h3>
              <p className="mt-2 text-white/65 text-sm sm:text-base">
                Join the GreenBasket community and never miss a fresh deal.
              </p>
            </div>
            <form
              className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
              onSubmit={(e) => e.preventDefault()}
            >
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                placeholder="Enter your email"
                className="h-12 flex-1 rounded-full border border-white/15 bg-white/10 px-5 text-sm text-white placeholder:text-white/45 outline-none focus:border-lime/60 focus:ring-2 focus:ring-lime/20"
              />
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-[#18331f] hover:bg-[#c9ea6f] transition-colors"
              >
                Subscribe
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Main footer grid */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          <div className="lg:col-span-2">
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/68">
              GreenBasket brings fresh groceries, daily essentials, and trusted local
              products to your doorstep. Smart shopping, better quality, and a greener
              everyday life.
            </p>
            <div className="mt-6 space-y-3 text-sm text-white/75">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-lime shrink-0" />
                <span>Dhaka, Bangladesh</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-lime shrink-0" />
                <a href="tel:+8801700000000" className="hover:text-white">
                  +880 1700-000000
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-lime shrink-0" />
                <a href="mailto:support@greenbasket.com" className="hover:text-white">
                  support@greenbasket.com
                </a>
              </p>
            </div>
            <div className="mt-6 flex items-center gap-3">
              {[
                { icon: FacebookIcon, label: "Facebook", href: "https://facebook.com" },
                { icon: InstagramIcon, label: "Instagram", href: "https://instagram.com" },
                { icon: XIcon, label: "X", href: "https://x.com" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-lime hover:text-[#18331f] hover:border-lime transition-colors"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/90">
              Quick Links
            </h4>
            <ul className="mt-5 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/65 hover:text-lime transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/90">
              Categories
            </h4>
            <ul className="mt-5 space-y-3">
              {categories.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/65 hover:text-lime transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/90">
              Support
            </h4>
            <ul className="mt-5 space-y-3">
              {links.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/65 hover:text-lime transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-lime">
                Delivery Hours
              </p>
              <p className="mt-2 text-sm text-white/75">Everyday: 8:00 AM - 10:00 PM</p>
              <p className="mt-1 text-xs text-white/50">Fast delivery across Dhaka</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-6 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-white/55">
            © {new Date().getFullYear()} GreenBasket. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/55">
            <Link href="/terms" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <span className="inline-flex items-center gap-1.5 text-white/45">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              Made with care for fresh living
            </span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
