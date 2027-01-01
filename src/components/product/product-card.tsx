"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShoppingCart, Star, Heart, Eye } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/shared/safe-image";
import { formatPrice, cn } from "@/lib/utils";
import type { Product } from "@/types";
import { useCart } from "@/providers/cart-provider";
import { useSession } from "@/lib/auth-client";
import { useToggleWishlist } from "@/lib/hooks/use-wishlist";
import { normalizeRole } from "@/lib/roles";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { data: session, isPending } = useSession();
  const wishlist = useToggleWishlist();
  const liked = wishlist.isWished(product.id);

  const price = product.discountPrice ?? product.price;
  const hasDiscount = !!product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - (product.discountPrice || 0)) / product.price) * 100)
    : 0;
  const outOfStock = product.stock <= 0;
  const fallbackImage = "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop";
  const image = product.images?.[0] || fallbackImage;
  const detailsHref = `/shop/${product.id}`;

  const handleViewDetails = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPending) {
      e.preventDefault();
      return;
    }
    if (!session?.user) {
      e.preventDefault();
      toast.info("Please sign in to view product details.");
      router.push(`/login?callbackUrl=${encodeURIComponent(detailsHref)}`);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || product.isDemo) {
      if (product.isDemo) toast.info("Demo products are for preview only and can't be ordered.");
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      price,
      originalPrice: product.price,
      image,
      unit: product.unit,
      stock: product.stock,
      storeId: product.storeId,
    });
  };

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border/80 bg-white shadow-[0_4px_20px_rgba(31,42,31,0.04)] hover:shadow-[0_16px_40px_rgba(31,42,31,0.10)]",
        className,
      )}
    >
      <div className="relative aspect-[4/4.2] overflow-hidden bg-[#f6f8f4]">
        <Link href={detailsHref} onClick={handleViewDetails} className="block h-full w-full">
          <SafeImage
            src={image}
            fallbackSrc={fallbackImage}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-3 top-3 z-10 flex flex-col gap-2">
          {product.isDemo && (
            <Badge className="bg-white/95 text-primary border border-primary/20 shadow-sm">
              Demo Product
            </Badge>
          )}
          {hasDiscount && (
            <Badge className="bg-[#e24d4d] text-white border-transparent shadow-sm">
              {discountPercent}% OFF
            </Badge>
          )}
          {product.isFeatured && !hasDiscount && (
            <Badge className="bg-lime text-charcoal border-transparent shadow-sm">
              Featured
            </Badge>
          )}
          {outOfStock && (
            <Badge variant="secondary" className="bg-charcoal/80 text-white border-transparent">
              Out of stock
            </Badge>
          )}
        </div>

        {/* Quick actions */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
          <button
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (isPending) return;
              if (!session?.user) {
                toast.info("Please sign in to save items to your wishlist.");
                router.push(`/login?callbackUrl=${encodeURIComponent(detailsHref)}`);
                return;
              }
              const role = normalizeRole((session.user as { role?: unknown }).role);
              if (role !== "customer") {
                toast.info("Wishlist is available for customer accounts.");
                return;
              }
              try {
                const result = await wishlist.toggle(product.id);
                toast.success(result.wished ? "Saved to wishlist" : "Removed from wishlist");
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to update wishlist");
              }
            }}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-muted-foreground shadow-sm backdrop-blur hover:bg-white hover:text-red-500 transition-all",
              liked && "text-red-500",
            )}
          >
            <Heart className={cn("h-4 w-4", liked && "fill-current")} />
          </button>
          <Link
            href={detailsHref}
            onClick={handleViewDetails}
            aria-label="View details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-muted-foreground shadow-sm backdrop-blur hover:bg-white hover:text-primary transition-all opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>

        {/* Bottom add to cart bar */}
        <div className="absolute inset-x-3 bottom-3 z-10 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <Button
            onClick={handleAddToCart}
            disabled={outOfStock || !!product.isDemo}
            className="w-full rounded-xl shadow-md"
            size="sm"
          >
            <ShoppingCart className="h-4 w-4" />
            {outOfStock ? "Out of stock" : product.isDemo ? "Demo only" : "Add to cart"}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <p className="text-xs font-medium uppercase tracking-wider text-primary/80">
            {product.category?.name || "Grocery"}
          </p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium text-foreground">{product.rating?.toFixed(1) || "4.5"}</span>
            <span className="text-muted-foreground/70">({product.reviewCount || 0})</span>
          </div>
        </div>

        <Link href={detailsHref} onClick={handleViewDetails} className="block">
          <h3 className="font-display text-lg font-semibold leading-snug text-charcoal group-hover:text-primary transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 text-sm text-muted-foreground">
          {product.unit}
          {product.store?.name ? <span className="text-muted-foreground/70"> • {product.store.name}</span> : null}
        </p>

        <div className="mt-auto pt-4 flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-primary">{formatPrice(price)}</span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={outOfStock || !!product.isDemo}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary hover:bg-primary hover:text-white disabled:opacity-50 disabled:hover:bg-secondary disabled:hover:text-primary sm:hidden"
            aria-label={product.isDemo ? "Demo product (not orderable)" : "Add to cart"}
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
