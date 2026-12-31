import Link from "next/link";
import { XCircle } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export default function PaymentFailPage() {
  return (
    <Container className="py-20">
      <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold text-charcoal">Payment failed</h1>
        <p className="mt-3 text-muted-foreground">Your payment could not be completed. No worries — you can try again from your orders or checkout.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/checkout"><Button>Try again</Button></Link>
          <Link href="/dashboard/customer/orders"><Button variant="outline">My orders</Button></Link>
        </div>
      </div>
    </Container>
  );
}
