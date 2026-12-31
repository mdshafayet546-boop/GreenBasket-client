import Link from "next/link";
import { ShoppingBasket } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f4f8f1] flex items-center justify-center px-6">
      <div className="text-center max-w-lg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
          <ShoppingBasket className="h-10 w-10" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary mb-3">404 Error</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-charcoal">Page not found</h1>
        <p className="mt-4 text-muted-foreground leading-7">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back to fresh groceries.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-forest">
            Go home
          </Link>
          <Link href="/shop" className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-white px-6 text-sm font-semibold text-foreground hover:bg-secondary">
            Browse shop
          </Link>
        </div>
      </div>
    </div>
  );
}
