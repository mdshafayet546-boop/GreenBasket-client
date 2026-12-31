import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <Container className="py-20">
      <div className="mx-auto max-w-lg rounded-3xl border border-amber-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold text-charcoal">Payment cancelled</h1>
        <p className="mt-3 text-muted-foreground">You cancelled the payment. Your cart/order is still safe — you can complete payment later.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/cart"><Button>Back to cart</Button></Link>
          <Link href="/shop"><Button variant="outline">Continue shopping</Button></Link>
        </div>
      </div>
    </Container>
  );
}
