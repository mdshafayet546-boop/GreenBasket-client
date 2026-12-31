import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export default function PaymentSuccessPage() {
  return (
    <Container className="py-20">
      <div className="mx-auto max-w-lg rounded-3xl border border-emerald-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold text-charcoal">Payment successful</h1>
        <p className="mt-3 text-muted-foreground">Thank you! Your payment was received and your order is being processed.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/dashboard/customer/orders"><Button>View my orders</Button></Link>
          <Link href="/shop"><Button variant="outline">Continue shopping</Button></Link>
        </div>
      </div>
    </Container>
  );
}
