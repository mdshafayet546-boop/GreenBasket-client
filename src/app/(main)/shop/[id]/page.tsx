"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Minus, Plus, ShoppingCart, Star, Truck, ShieldCheck, Store, BadgeCheck, Heart } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { useToggleWishlist } from "@/lib/hooks/use-wishlist";
import { normalizeRole } from "@/lib/roles";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthGuard } from "@/components/auth/auth-guard";
import { SafeImage } from "@/components/shared/safe-image";
import { getProductById } from "@/lib/services/catalog";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/providers/cart-provider";

export default function ProductDetailsPage() {
  return (
    <AuthGuard>
      <ProductDetailsInner />
    </AuthGuard>
  );
}

function ProductDetailsInner() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const { data: session } = useSession();
  const wishlist = useToggleWishlist();

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProductById(id as string),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <Container className="py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-[2rem]" />
          <div>
            <Skeleton className="h-5 w-28" />
            <Skeleton className="mt-4 h-10 w-3/4" />
            <Skeleton className="mt-4 h-5 w-40" />
            <Skeleton className="mt-6 h-24 w-full" />
            <Skeleton className="mt-8 h-12 w-48" />
          </div>
        </div>
      </Container>
    );
  }

  if (isError || !product) {
    return (
      <Container className="py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-charcoal">Product not found</h1>
        <p className="mt-3 text-muted-foreground">The product you&apos;re looking for may be unavailable.</p>
        <Link href="/shop" className="inline-block mt-6">
          <Button>Back to shop</Button>
        </Link>
      </Container>
    );
  }

  const price = product.discountPrice ?? product.price;
  const hasDiscount = !!product.discountPrice && product.discountPrice < product.price;
  const outOfStock = product.stock <= 0;
  const fallbackImage = "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1200&auto=format&fit=crop";
  const image = product.images?.[0] || fallbackImage;

  const handleAdd = () => {
    if (product.isDemo) {
      toast.info("Demo products are for preview only and can't be ordered.");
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
    }, quantity);
  };

  return (
    <div className="bg-background">
      <Container className="py-8 md:py-12">
        <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary mb-8">
          <ArrowLeft className="h-4 w-4" />
          Back to shop
        </Link>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14 items-start">
          <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-[#f7f9f5] aspect-square">
            <SafeImage src={image} fallbackSrc={fallbackImage} alt={product.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
            {hasDiscount && (
              <Badge className="absolute left-4 top-4 bg-[#e24d4d] text-white border-transparent">
                Save {formatPrice(product.price - (product.discountPrice || 0))}
              </Badge>
            )}
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              {product.category?.name || "Grocery"}
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-charcoal text-balance">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-foreground">{product.rating?.toFixed(1) || "4.5"}</span>
                <span className="text-sm text-muted-foreground">({product.reviewCount || 0} reviews)</span>
              </div>
              <span className="h-4 w-px bg-border" />
              <span className={`text-sm font-medium ${outOfStock ? "text-red-600" : "text-emerald-700"}`}>
                {outOfStock ? "Out of stock" : `In stock (${product.stock} available)`}
              </span>
            </div>

            <div className="mt-6 flex items-end gap-3">
              <span className="font-display text-4xl font-semibold text-primary">{formatPrice(price)}</span>
              {hasDiscount && (
                <span className="text-lg text-muted-foreground line-through mb-1">{formatPrice(product.price)}</span>
              )}
              <span className="text-sm text-muted-foreground mb-2">/ {product.unit}</span>
            </div>

            <p className="mt-6 text-muted-foreground leading-8">{product.description}</p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border/70 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Unit</p>
                <p className="mt-1 font-medium text-foreground">{product.unit}</p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Store</p>
                <p className="mt-1 font-medium text-foreground flex items-center gap-2">
                  <Store className="h-4 w-4 text-primary" />
                  {product.store?.name || "GreenBasket Store"}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="inline-flex items-center rounded-full border border-border bg-white p-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-semibold text-foreground">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button size="lg" onClick={handleAdd} disabled={outOfStock} className="sm:min-w-[220px]">
                <ShoppingCart className="h-4 w-4" />
                {outOfStock ? "Out of stock" : "Add to cart"}
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={async () => {
                  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role);
                  if (!session?.user) {
                    toast.info("Please sign in to save items to your wishlist.");
                    return;
                  }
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
                className={wishlist.isWished(product.id) ? "border-red-200 text-red-600 hover:bg-red-50" : ""}
                aria-label={wishlist.isWished(product.id) ? "Remove from wishlist" : "Save to wishlist"}
              >
                <Heart className={`h-4 w-4 ${wishlist.isWished(product.id) ? "fill-current" : ""}`} />
                {wishlist.isWished(product.id) ? "Saved" : "Wishlist"}
              </Button>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3 border-t border-border/70 pt-8">
              {[
                { icon: Truck, title: "Fast delivery", desc: "Delivered to your door" },
                { icon: ShieldCheck, title: "Secure checkout", desc: "Safe payment options" },
                { icon: BadgeCheck, title: "Quality assured", desc: "Fresh & trusted items" },
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
