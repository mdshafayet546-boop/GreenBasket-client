"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { activateManager, deactivateManager, getAdminManagers } from "@/lib/services/dashboard";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/types";

type ManagerStatusAction = "activate" | "deactivate";

// GET /users items are raw Mongo docs: they carry _id, not id (no toJSON transform).
// Status source of truth is the backend's isActive (written by setManagerActivation).
type ManagerRow = User & { _id?: string; isActive?: boolean };
const rowId = (manager: ManagerRow): string => manager._id || manager.id;
// Backend default is isActive: true, so only an explicit false counts as inactive.
const isInactiveManager = (manager: ManagerRow): boolean => manager.isActive === false;

export default function AdminManagersPage() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["admin-managers"], queryFn: getAdminManagers });
  // GET /users returns { data: { items, meta } } — extract the array safely.
  const payload = (data as unknown as { data?: ManagerRow[] | { items?: ManagerRow[] } } | undefined)?.data;
  const users: ManagerRow[] = Array.isArray(payload) ? payload : (payload?.items ?? []);
  const [pendingManagerId, setPendingManagerId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<ManagerStatusAction | null>(null);

  const handleStatusChange = async (manager: ManagerRow) => {
    if (pendingManagerId) return;

    const isInactive = isInactiveManager(manager);
    const action: ManagerStatusAction = isInactive ? "activate" : "deactivate";
    const isSelf = Boolean(currentUserId && currentUserId === rowId(manager));
    if (isSelf) {
      toast.error("You cannot change your own account status.");
      return;
    }

    const confirmed = window.confirm(
      isInactive
        ? `Activate ${manager.name}? They will be able to access their store manager account.`
        : `Deactivate ${manager.name}? They will lose access to store manager actions.`,
    );
    if (!confirmed) return;

    setPendingManagerId(rowId(manager));
    setPendingAction(action);

    try {
      const response = action === "activate"
        ? await activateManager(rowId(manager))
        : await deactivateManager(rowId(manager));

      // Response is the updated user doc (isActive is the backend's source of truth).
      const updatedManager = response.data as ManagerRow;
      queryClient.setQueryData<{ data?: ManagerRow[] | { items?: ManagerRow[] } } | undefined>(["admin-managers"], (previous) => {
        const cached = previous?.data;
        const list = Array.isArray(cached) ? cached : cached?.items;
        if (!list) return previous;
        const updated = list.map((existing) =>
          rowId(existing) === rowId(manager)
            ? { ...existing, isActive: updatedManager.isActive ?? !isInactive }
            : existing,
        );
        return {
          ...previous,
          data: Array.isArray(cached) ? updated : { ...(cached || {}), items: updated },
        };
      });

      toast.success(response.message || (action === "activate" ? "Manager activated successfully." : "Manager deactivated successfully."));
      await queryClient.invalidateQueries({ queryKey: ["admin-managers"] });
    } catch (actionError) {
      toast.error(actionError instanceof Error ? actionError.message : "Failed to update manager status.");
    } finally {
      setPendingManagerId(null);
      setPendingAction(null);
    }
  };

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
              <thead>
                <tr className="border-b border-border/70 text-left text-muted-foreground">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isInactive = isInactiveManager(u);
                  const isPending = pendingManagerId === rowId(u);
                  const isSelf = Boolean(currentUserId && currentUserId === rowId(u));

                  return (
                    <tr key={rowId(u)} className="border-b border-border/50 last:border-0">
                      <td className="py-4 pr-4 font-medium text-foreground">{u.name}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{u.email}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{u.role}</td>
                      <td className="py-4 pr-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${isInactive ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
                          {isInactive ? "Inactive" : "Active"}
                        </span>
                      </td>
                      <td className="py-4">
                        {isSelf ? (
                          <span className="text-xs text-muted-foreground">Current account</span>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className={isInactive ? "" : "border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"}
                            disabled={isPending || pendingManagerId !== null}
                            onClick={() => void handleStatusChange(u)}
                          >
                            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            {isPending
                              ? (pendingAction === "activate" ? "Activating..." : "Deactivating...")
                              : (isInactive ? "Activate" : "Deactivate")}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
