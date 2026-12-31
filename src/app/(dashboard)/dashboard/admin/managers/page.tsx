"use client";

import { useQuery } from "@tanstack/react-query";
import { getAdminManagers } from "@/lib/services/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/types";

export default function AdminManagersPage() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["admin-managers"], queryFn: getAdminManagers });
  const users: User[] = ((data as unknown as { data?: User[] })?.data || []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Admin</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Store Managers</h1>
        <p className="mt-2 text-muted-foreground">View and manage store manager accounts.</p>
      </div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load managers."}</p>
        : users.length === 0 ? <p className="text-muted-foreground">No store managers found.</p>
        : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border/70 text-left text-muted-foreground"><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Email</th><th className="py-3 pr-4">Role</th><th className="py-3">Status</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border/50 last:border-0">
                    <td className="py-4 pr-4 font-medium text-foreground">{u.name}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{u.email}</td>
                    <td className="py-4 pr-4 text-muted-foreground">{u.role}</td>
                    <td className="py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${u.isBanned ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>{u.isBanned ? "Inactive" : "Active"}</span></td>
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
