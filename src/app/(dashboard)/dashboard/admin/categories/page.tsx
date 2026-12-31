"use client";
import { useQuery } from "@tanstack/react-query";
import { getAdminCategories } from "@/lib/services/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@/types";

export default function AdminCategoriesPage() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["admin-categories"], queryFn: getAdminCategories });
  const categories: Category[] = ((data as any)?.data || []);
  return (
    <div className="space-y-6">
      <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Admin</p><h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Categories</h1><p className="mt-2 text-muted-foreground">Manage product categories.</p></div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load categories."}</p>
        : categories.length === 0 ? <p className="text-muted-foreground">No categories found.</p>
        : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border/70 text-left text-muted-foreground"><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Slug</th><th className="py-3">Products</th></tr></thead><tbody>{categories.map((c)=> <tr key={c.id} className="border-b border-border/50 last:border-0"><td className="py-4 pr-4 font-medium">{c.name}</td><td className="py-4 pr-4 text-muted-foreground">{c.slug}</td><td className="py-4 text-muted-foreground">{c.productCount ?? "—"}</td></tr>)}</tbody></table></div>}
      </div>
    </div>
  );
}
