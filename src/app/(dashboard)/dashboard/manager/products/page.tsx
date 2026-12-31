"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { getManagerProducts } from "@/lib/services/dashboard";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types";

export default function ManagerProductsPage() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["manager-products"], queryFn: getManagerProducts });
  const products: Product[] = ((data as unknown as { data?: Product[] })?.data || []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Store Manager</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Manage Products</h1>
          <p className="mt-2 text-muted-foreground">View and manage products in your assigned store.</p>
        </div>
        <Link href="/dashboard/manager/products/add"><Button><Plus className="h-4 w-4" />Add product</Button></Link>
      </div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load products."}</p>
        : products.length === 0 ? <p className="text-muted-foreground">No products found. Add your first product.</p>
        : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border/70 text-left text-muted-foreground"><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Category</th><th className="py-3 pr-4">Price</th><th className="py-3 pr-4">Stock</th><th className="py-3">Status</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-border/50 last:border-0">
                    <td className="py-4 pr-4 font-medium text-foreground">{p.name}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{p.category?.name || "—"}</td>
                    <td className="py-4 pr-4">{formatPrice(p.discountPrice ?? p.price)}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{p.stock}</td>
                    <td className="py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${p.stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{p.stock > 0 ? "Available" : "Out of stock"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
