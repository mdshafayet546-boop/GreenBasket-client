"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/roles";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: Array<"ADMIN" | "STORE_MANAGER" | "CUSTOMER" | "admin" | "store_manager" | "customer">;
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const user = session?.user as { role?: unknown } | undefined;
  const role = normalizeRole(user?.role);
  const allowedKey = (allowedRoles || []).join(",");

  useEffect(() => {
    const allowed = (allowedRoles || [])
      .map((r) => normalizeRole(r))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));

    if (isPending) return;
    if (!user) {
      const current = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : "");
      router.replace(`/login?callbackUrl=${encodeURIComponent(current)}`);
      return;
    }
    if (allowed.length > 0) {
      if (!role) {
        // Never guess role; send to resolver/error page.
        router.replace("/dashboard");
        return;
      }
      if (!allowed.includes(role)) {
        const fallback = getDashboardPathForRole(role) || "/dashboard";
        router.replace(fallback);
      }
    }
  }, [isPending, user, role, allowedKey, allowedRoles, router, pathname, searchParams]);

  if (isPending) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span>Checking your session...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;
  if (allowedRoles && allowedRoles.length > 0) {
    const allowed = allowedRoles
      .map((r) => normalizeRole(r))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
    if (!role) return null;
    if (!allowed.includes(role)) return null;
  }

  return <>{children}</>;
}
