"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/roles";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const role = (session?.user as { role?: unknown } | undefined)?.role;
  const destination = getDashboardPathForRole(role);

  useEffect(() => {
    if (isPending) return;
    if (!destination) return;
    router.replace(destination);
  }, [destination, isPending, router]);

  if (isPending) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary mr-2" /> Loading dashboard...
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        <p className="font-medium">Unable to determine your dashboard role.</p>
        <p className="mt-1 text-sm">Please sign out and sign in again. If the issue continues, contact support.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[50vh] flex items-center justify-center text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin text-primary mr-2" /> Redirecting...
    </div>
  );
}
