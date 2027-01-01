"use client";
import { useQuery } from "@tanstack/react-query";
import { getAdminStores } from "@/lib/services/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Store } from "@/types";

type StoreRow = Store & { manager?: { name?: string | null } | null };

export default function AdminStoresPage() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["admin-stores"], queryFn: getAdminStores });
  const stores = (data?.data ?? []) as StoreRow[];
  return (
    <div className="space-y-6">
      <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Admin</p><h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Stores</h1><p className="mt-2 text-muted-foreground">View and manage marketplace stores.</p></div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load stores."}</p>
        : stores.length === 0 ? <p className="text-muted-foreground">No stores found.</p>
        : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-border/70 text-left text-muted-foreground"><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Manager</th><th className="py-3 pr-4">Phone</th><th className="py-3">Status</th></tr></thead><tbody>{stores.map((s)=> <tr key={s.id} className="border-b border-border/50 last:border-0"><td className="py-4 pr-4 font-medium">{s.name}</td><td className="py-4 pr-4 text-muted-foreground">{s.owner?.name || s.manager?.name || "—"}</td><td className="py-4 pr-4 text-muted-foreground">{s.phone || "—"}</td><td className="py-4 text-muted-foreground">{s.isActive === false ? "Inactive" : "Active"}</td></tr>)}</tbody></table></div>}
      </div>
    </div>
  );
}
