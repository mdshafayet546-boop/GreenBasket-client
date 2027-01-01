"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { assignManagerToStore, getAdminManagers, getAdminStores } from "@/lib/services/dashboard";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Store, User } from "@/types";

type ManagerRef = {
  _id?: string;
  name?: string;
  email?: string;
  role?: string;
  phone?: string | null;
};

// Local shape only: the API returns _id/status/ownerManagerId (populated manager).
// Shared types stay untouched.
type AdminStore = Store & {
  _id?: string;
  status?: "active" | "inactive" | "suspended";
  ownerManagerId?: ManagerRef | string | null;
};

type ManagerOption = User & { _id?: string; storeId?: string | null };

// GET /stores and GET /users both return { items, meta } rather than a bare array.
function toItems<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  const holder = data as { items?: T[] } | undefined | null;
  return Array.isArray(holder?.items) ? holder.items : [];
}

const storeKeyOf = (store: AdminStore): string | null =>
  store._id || (typeof store.id === "string" && store.id ? store.id : null);

const managerKeyOf = (manager: ManagerOption): string | null =>
  manager._id || (typeof manager.id === "string" && manager.id ? manager.id : null);

const currentManagerLabel = (store: AdminStore, managers: ManagerOption[]): string => {
  const owner = store.ownerManagerId;
  if (!owner) return "Unassigned";
  if (typeof owner === "string") {
    const match = managers.find((m) => managerKeyOf(m) === owner);
    return match?.name || "Assigned manager";
  }
  return owner.name || owner.email || "Assigned manager";
};

export default function AdminStoresPage() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role);

  // Backend enforces authorize("admin"): never request these as another role.
  const storesQuery = useQuery({
    queryKey: ["admin-stores"],
    queryFn: getAdminStores,
    enabled: role === "admin",
  });
  const managersQuery = useQuery({
    queryKey: ["admin-managers"],
    queryFn: getAdminManagers,
    enabled: role === "admin",
  });

  const stores = useMemo(() => toItems<AdminStore>(storesQuery.data?.data), [storesQuery.data]);
  const managers = useMemo(() => toItems<ManagerOption>(managersQuery.data?.data), [managersQuery.data]);

  // Managers that do not already own a store are the only assignable candidates.
  const eligibleManagers = useMemo(() => managers.filter((m) => !m.storeId), [managers]);

  const [pendingStoreId, setPendingStoreId] = useState<string | null>(null);
  const [selectedManagers, setSelectedManagers] = useState<Record<string, string>>({});

  const handleAssign = async (store: AdminStore) => {
    const storeId = storeKeyOf(store);
    const managerId = storeId ? selectedManagers[storeId] : undefined;
    if (!storeId || !managerId || pendingStoreId) return;

    const manager = eligibleManagers.find((m) => managerKeyOf(m) === managerId);
    if (!manager) {
      toast.error("Select an available store manager.");
      return;
    }
    // Never assign a manager who already owns another store (server also answers 409).
    if (manager.storeId) {
      toast.error("This manager already owns another store.");
      return;
    }

    const confirmed = window.confirm(
      `Assign ${manager.name || manager.email} to ${store.name}? They will get access to this store's manager dashboard.`,
    );
    if (!confirmed) return;

    setPendingStoreId(storeId);
    try {
      const response = await assignManagerToStore(storeId, managerId);
      toast.success(response.message || "Manager assigned successfully.");
      // Refresh both lists: the store now shows its owner and the manager leaves the eligible pool.
      await queryClient.invalidateQueries({ queryKey: ["admin-stores"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-managers"] });
    } catch (assignError) {
      toast.error(assignError instanceof Error ? assignError.message : "Failed to assign manager.");
    } finally {
      setPendingStoreId(null);
    }
  };

  if (role && role !== "admin") {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Admin</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-charcoal">Stores</h1>
        </div>
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8">
          <p className="font-semibold text-red-700">You don&apos;t have access to this page.</p>
          <p className="mt-1 text-sm text-red-600">Store management is available to admin accounts only.</p>
        </div>
      </div>
    );
  }

  const pageLoading = !role || storesQuery.isLoading || managersQuery.isLoading;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Admin</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-charcoal">Stores</h1>
        <p className="mt-2 text-muted-foreground">View marketplace stores and assign a store manager.</p>
      </div>

      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {pageLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-2xl" />)}
          </div>
        ) : storesQuery.isError ? (
          <p className="text-red-600">
            {storesQuery.error instanceof Error ? storesQuery.error.message : "Failed to load stores."}
          </p>
        ) : stores.length === 0 ? (
          <p className="text-muted-foreground">No stores found.</p>
        ) : (
          <>
            {managersQuery.isError && (
              <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                Failed to load store managers. Assigning is unavailable until managers load.
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/70 text-left text-muted-foreground">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Current manager</th>
                    <th className="py-3 pr-4">Assign manager</th>
                    <th className="py-3 pr-4">Phone</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map((s) => {
                    const storeId = storeKeyOf(s);
                    const selected = (storeId && selectedManagers[storeId]) || "";
                    const isPending = Boolean(storeId) && pendingStoreId === storeId;
                    const isAssigned = Boolean(s.ownerManagerId);

                    return (
                      <tr key={storeId || s.name} className="border-b border-border/50 last:border-0">
                        <td className="py-4 pr-4 font-medium text-foreground">{s.name}</td>
                        <td className="py-4 pr-4 text-muted-foreground">
                          <span className="flex flex-col">
                            <span className={isAssigned ? "text-foreground" : ""}>
                              {currentManagerLabel(s, managers)}
                            </span>
                            {isAssigned && typeof s.ownerManagerId === "object" && s.ownerManagerId?.email && (
                              <span className="text-xs">{s.ownerManagerId.email}</span>
                            )}
                          </span>
                        </td>
                        <td className="py-4 pr-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Select manager for ${s.name}`}
                              value={selected}
                              disabled={!storeId || isPending || pendingStoreId !== null || managersQuery.isError || eligibleManagers.length === 0}
                              onChange={(event) =>
                                setSelectedManagers((previous) =>
                                  storeId ? { ...previous, [storeId]: event.target.value } : previous,
                                )
                              }
                              className="h-10 w-full min-w-48 rounded-2xl border border-input bg-white/80 px-3 py-2 text-sm text-foreground shadow-sm transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <option value="">
                                {eligibleManagers.length === 0 ? "No available managers" : "Select manager..."}
                              </option>
                              {eligibleManagers.map((m) => {
                                const key = managerKeyOf(m);
                                return key ? (
                                  <option key={key} value={key}>
                                    {m.name || m.email}
                                    {m.email && m.name ? ` (${m.email})` : ""}
                                  </option>
                                ) : null;
                              })}
                            </select>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={!selected || isPending || pendingStoreId !== null || managersQuery.isError}
                              onClick={() => void handleAssign(s)}
                            >
                              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                              {isPending ? "Assigning..." : "Assign"}
                            </Button>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-muted-foreground">{s.phone || "—"}</td>
                        <td className="py-4 text-muted-foreground">
                          {s.status === "inactive" || s.status === "suspended" || s.isActive === false
                            ? "Inactive"
                            : "Active"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
