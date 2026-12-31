"use client";

import { QueryProvider } from "./query-provider";
import { CartProvider } from "./cart-provider";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <CartProvider>
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: { borderRadius: "14px" },
          }}
        />
      </CartProvider>
    </QueryProvider>
  );
}
