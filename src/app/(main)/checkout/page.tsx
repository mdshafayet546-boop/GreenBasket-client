"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, CreditCard, Banknote, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/providers/cart-provider";
import { formatPrice } from "@/lib/utils";
import { AuthGuard } from "@/components/auth/auth-guard";
import { createOrder, initPayment } from "@/lib/services/orders";
import { useSession } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/roles";

// POST /api/v1/orders is authorize("customer") on the backend, so checkout is a
// customer-only surface. Module-level constant keeps AuthGuard's effect stable.
const CHECKOUT_ROLES: Array<"admin" | "customer"> = ["customer"];

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(8, "Valid phone number is required"),
  address: z.string().min(5, "Delivery address is required"),
  city: z.string().min(2, "City is required"),
  area: z.string().optional(),
  postalCode: z.string().optional(),
  note: z.string().optional(),
  paymentMethod: z.enum(["COD", "SSLCOMMERZ"]),
});

type FormValues = z.infer<typeof schema>;

export default function CheckoutPage() {
  return (
    <AuthGuard allowedRoles={CHECKOUT_ROLES}>
      <CheckoutInner />
    </AuthGuard>
  );
}

function CheckoutInner() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { items, subtotal, clearCart, removeInvalidItems } = useCart();
  const { data: session } = useSession();
  const user = session?.user as { name?: string; email?: string; role?: unknown } | undefined;
  const role = normalizeRole(user?.role);
  const [isPlacing, setIsPlacing] = useState(false);

  const deliveryCharge = subtotal > 0 ? (subtotal >= 1000 ? 0 : 60) : 0;
  const total = subtotal + deliveryCharge;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || "",
      phone: "",
      address: "",
      city: "Dhaka",
      area: "",
      postalCode: "",
      note: "",
      paymentMethod: "COD",
    },
  });

  const paymentMethod = useWatch({ control, name: "paymentMethod" }) ?? "COD";

  const onSubmit = async (values: FormValues) => {
    if (isPlacing) return; // Prevent duplicate submissions while a request is in flight.

    // Defense in depth: only customer sessions may create orders. The backend
    // enforces authorize("customer") as well — this avoids a guaranteed 403 for
    // signed-in managers/admins and never lets an unknown role submit.
    if (role !== "customer") {
      toast.error(
        role
          ? "Only customer accounts can place orders. Please sign in with a customer account."
          : "We couldn't verify your account role. Please sign in again.",
      );
      router.replace((role && getDashboardPathForRole(role)) || "/dashboard");
      return;
    }

    if (items.length === 0) {
      toast.error("Your cart is empty.");
      router.push("/shop");
      return;
    }

    // Defensive guard: stale demo/local cart items can carry non-Mongo IDs (e.g. "p-1").
    // Remove only invalid items so valid real products remain checkout-ready.
    const validItems = items.filter((i) => /^[a-fA-F0-9]{24}$/.test(String(i.productId || "")));
    const invalidCount = items.length - validItems.length;
    if (invalidCount > 0) {
      console.warn("[checkout] Invalid cart productId(s) detected; removing stale demo items.", {
        invalidIds: items
          .filter((i) => !/^[a-fA-F0-9]{24}$/.test(String(i.productId || "")))
          .map((i) => i.productId),
      });
      removeInvalidItems();
      if (validItems.length === 0) {
        toast.info("Outdated demo product(s) were removed from your cart. Please add a real product from the shop to continue.");
        router.push("/shop");
        return;
      }
      toast.info("Outdated demo product(s) were removed. Please review your cart and place the order again.");
      return;
    }

    const storeIds = Array.from(new Set(validItems.map((item) => item.storeId).filter((id): id is string => Boolean(id))));
    if (storeIds.length > 1) {
      toast.error("Your cart contains items from different stores. Please place separate orders for each store.");
      return;
    }

    setIsPlacing(true);
    try {
      const deliveryAddress = [values.address, values.area, values.city, values.postalCode]
        .map((part) => (part || "").trim())
        .filter(Boolean)
        .join(", ");

      const payload = {
        deliveryName: values.name.trim(),
        contactNumber: values.phone.trim(),
        deliveryAddress,
        paymentMethod: values.paymentMethod === "SSLCOMMERZ" ? "sslcommerz" as const : "cod" as const,
        notes: values.note?.trim() || undefined,
        // Send product IDs + quantities only; backend validates against DB and computes prices/totals.
        items: validItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      };

      if (process.env.NODE_ENV !== "production") {
        console.info("[checkout] Submitting order payload", {
          ...payload,
          items: payload.items.map((it) => ({ ...it, productId: String(it.productId) })),
        });
      }

      const res = await createOrder(payload);
      const createOrderData = (res as unknown as {
        data?: { order?: { _id?: string; id?: string } };
      }).data;
      const createdOrderId = createOrderData?.order?._id || createOrderData?.order?.id;

      if (values.paymentMethod === "SSLCOMMERZ") {
        if (!createdOrderId) {
          toast.error("Order was created but the order ID was missing. Please check My Orders before retrying payment.");
          return;
        }

        // COD flow remains unchanged above/below; SSLCommerz requires an explicit payment initialization step.
        const paymentRes = await initPayment(createdOrderId);
        const paymentData = (paymentRes as unknown as {
          data?: { gatewayUrl?: string; paymentUrl?: string; url?: string };
        }).data;
        const gatewayUrl = paymentData?.gatewayUrl || paymentData?.paymentUrl || paymentData?.url;

        if (!gatewayUrl) {
          toast.error("Payment session was created, but the SSLCommerz gateway URL was missing. Please try again from your order.");
          return;
        }

        clearCart();
        window.location.assign(gatewayUrl);
        return;
      }

      clearCart();
      // Ensure My Orders / dashboard show the newly placed COD order immediately (global query staleTime is 60s).
      await queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      await queryClient.invalidateQueries({ queryKey: ["customer-stats"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Order placed successfully!");
      router.push("/dashboard/customer/orders");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to place order. Please try again.";
      toast.error(message);
    } finally {
      setIsPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <Container className="py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-charcoal">Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground">Add some products before checking out.</p>
        <Link href="/shop" className="inline-block mt-6"><Button>Go to shop</Button></Link>
      </Container>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <section className="bg-[#f4f8f1] border-b border-border/70">
        <Container className="py-10 md:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary mb-3">Checkout</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">Complete your order</h1>
          <p className="mt-3 text-muted-foreground">Secure checkout with Cash on Delivery or SSLCommerz.</p>
        </Container>
      </section>

      <Container className="py-10">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-[1fr_400px] items-start">
          <div className="space-y-6">
            <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
              <h2 className="font-display text-xl font-semibold text-charcoal mb-5">Delivery information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" {...register("name")} placeholder="Your name" />
                  {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Contact number</Label>
                  <Input id="phone" {...register("phone")} placeholder="01XXXXXXXXX" />
                  {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">Delivery address</Label>
                  <Input id="address" {...register("address")} placeholder="House, road, area" />
                  {errors.address && <p className="text-sm text-red-600">{errors.address.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" {...register("city")} placeholder="Dhaka" />
                  {errors.city && <p className="text-sm text-red-600">{errors.city.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="area">Area (optional)</Label>
                  <Input id="area" {...register("area")} placeholder="e.g. Mirpur" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="note">Order note (optional)</Label>
                  <Textarea id="note" {...register("note")} placeholder="Any delivery instructions..." />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
              <h2 className="font-display text-xl font-semibold text-charcoal mb-5">Payment method</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setValue("paymentMethod", "COD", { shouldValidate: true })}
                  className={`rounded-2xl border p-4 text-left transition-all ${paymentMethod === "COD" ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-primary/30"}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Banknote className="h-5 w-5" /></div>
                    <div>
                      <p className="font-semibold text-charcoal">Cash on Delivery</p>
                      <p className="text-xs text-muted-foreground">Pay when you receive</p>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setValue("paymentMethod", "SSLCOMMERZ", { shouldValidate: true })}
                  className={`rounded-2xl border p-4 text-left transition-all ${paymentMethod === "SSLCOMMERZ" ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-primary/30"}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><CreditCard className="h-5 w-5" /></div>
                    <div>
                      <p className="font-semibold text-charcoal">SSLCommerz</p>
                      <p className="text-xs text-muted-foreground">Pay securely online</p>
                    </div>
                  </div>
                </button>
              </div>
              <input type="hidden" {...register("paymentMethod")} />
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#f6f9f4] p-4 text-sm text-muted-foreground">
                <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p>{paymentMethod === "SSLCOMMERZ" ? "You will be redirected to SSLCommerz secure payment gateway to complete your payment." : "Pay with cash when your order is delivered to your address."}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm sticky top-24">
            <h2 className="font-display text-xl font-semibold text-charcoal">Order summary</h2>
            <div className="mt-5 space-y-3 max-h-72 overflow-auto pr-1">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-muted-foreground">{item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <p className="font-medium text-foreground shrink-0">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 border-t border-border/70 pt-4 space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-medium">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="font-medium">{deliveryCharge === 0 ? <span className="text-emerald-700">Free</span> : formatPrice(deliveryCharge)}</span></div>
              <div className="flex justify-between border-t border-border/70 pt-3">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-display text-2xl font-semibold text-primary">{formatPrice(total)}</span>
              </div>
            </div>
            <Button type="submit" className="w-full mt-6" size="lg" disabled={isPlacing}>
              {isPlacing ? (<><Loader2 className="h-4 w-4 animate-spin" />Placing order...</>) : (paymentMethod === "SSLCOMMERZ" ? "Pay with SSLCommerz" : "Place order (COD)")}
            </Button>
            <p className="mt-3 text-xs text-muted-foreground text-center">By placing your order, you agree to GreenBasket&apos;s terms.</p>
          </div>
        </form>
      </Container>
    </div>
  );
}
