"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApiResponse, Store } from "@/types";

export default function ManagerStorePage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["my-store"],
    queryFn: () => api.get<ApiResponse<Store>>("/stores/my-store"),
  });
  const store = data?.data;

  return (
    <div className="space-y-6">
      <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Store Manager</p><h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">My Store</h1><p className="mt-2 text-muted-foreground">View your assigned store information.</p></div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <Skeleton className="h-40 rounded-2xl" />
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load store."}</p>
        : !store ? <p className="text-muted-foreground">No store assigned to this account yet.</p>
        : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div><p className="text-sm text-muted-foreground">Store name</p><p className="mt-1 font-semibold text-charcoal">{store.name}</p></div>
            <div><p className="text-sm text-muted-foreground">Status</p><p className="mt-1 font-semibold text-charcoal">{store.isActive === false ? "Inactive" : "Active"}</p></div>
            <div><p className="text-sm text-muted-foreground">Phone</p><p className="mt-1 font-medium text-foreground">{store.phone || "—"}</p></div>
            <div><p className="text-sm text-muted-foreground">Address</p><p className="mt-1 font-medium text-foreground">{store.address || "—"}</p></div>
            <div className="sm:col-span-2"><p className="text-sm text-muted-foreground">Description</p><p className="mt-1 text-foreground">{store.description || "—"}</p></div>
          </div>
        )}
      </div>
    </div>
  );
}
