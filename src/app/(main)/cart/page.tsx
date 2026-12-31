"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/shared/safe-image";
import { useCart } from "@/providers/cart-provider";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const deliveryCharge = subtotal > 0 ? (subtotal >= 1000 ? 0 : 60) : 0;
  const discount = 0;
  const total = subtotal - discount + deliveryCharge;

  return (
    <div className="bg-background min-h-screen">
      <section className="bg-[#f4f8f1] border-b border-border/70">
        <Container className="py-10 md:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary mb-3">Your cart</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">Shopping Cart</h1>
          <p className="mt-3 text-muted-foreground">Review your items before checkout.</p>
        </Container>
      </section>

      <Container className="py-10">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-white p-12 text-center max-w-2xl mx-auto">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-semibold text-charcoal">Your cart is empty</h2>
            <p className="mt-2 text-muted-foreground">Looks like you haven&apos;t added any fresh goodies yet.</p>
            <Link href="/shop" className="inline-block mt-6">
              <Button size="lg">Start shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px] items-start">
            <div className="rounded-3xl border border-border/70 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between gap-4 p-5 border-b border-border/70">
                <h2 className="font-semibold text-charcoal">Cart items ({items.length})</h2>
                <button onClick={clearCart} className="text-sm font-medium text-red-600 hover:underline">Clear cart</button>
              </div>
              <div className="divide-y divide-border/70">
                {items.map((item) => (
                  <div key={item.productId} className="p-5 flex flex-col sm:flex-row gap-4">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#f6f8f4] border border-border/60">
                      <SafeImage
                        src={item.image}
                        fallbackSrc="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=400&auto=format&fit=crop"
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/shop/${item.productId}`} className="font-semibold text-charcoal hover:text-primary line-clamp-1">
                            {item.name}
                          </Link>
                          <p className="text-sm text-muted-foreground mt-1">{item.unit}</p>
                        </div>
                        <button onClick={() => removeItem(item.productId)} className="text-muted-foreground hover:text-red-600 p-1" aria-label="Remove item">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-4">
                        <div className="inline-flex items-center rounded-full border border-border bg-white p-1">
                          <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="h-8 w-8 inline-flex items-center justify-center rounded-full hover:bg-secondary" aria-label="Decrease">
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="h-8 w-8 inline-flex items-center justify-center rounded-full hover:bg-secondary" aria-label="Increase">
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-primary">{formatPrice(item.price * item.quantity)}</p>
                          <p className="text-xs text-muted-foreground">{formatPrice(item.price)} each</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm sticky top-24">
              <h2 className="font-display text-xl font-semibold text-charcoal">Order summary</h2>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium text-foreground">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="font-medium text-foreground">{formatPrice(discount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Delivery charge</span>
                  <span className="font-medium text-foreground">{deliveryCharge === 0 ? <span className="text-emerald-700">Free</span> : formatPrice(deliveryCharge)}</span>
                </div>
                <div className="border-t border-border/70 pt-3 flex items-center justify-between">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="font-display text-2xl font-semibold text-primary">{formatPrice(total)}</span>
                </div>
              </div>
              {subtotal < 1000 && subtotal > 0 && (
                <p className="mt-4 rounded-2xl bg-lime/15 px-4 py-3 text-xs text-forest">
                  Add {formatPrice(1000 - subtotal)} more to get <span className="font-semibold">free delivery</span>.
                </p>
              )}
              <Link href="/checkout" className="block mt-6">
                <Button className="w-full" size="lg">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/shop" className="block mt-3">
                <Button variant="outline" className="w-full">Continue shopping</Button>
              </Link>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
