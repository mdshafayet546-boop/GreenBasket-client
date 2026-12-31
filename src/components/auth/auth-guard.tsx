"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: Array<"ADMIN" | "STORE_MANAGER" | "CUSTOMER">;
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const user = session?.user as { role?: string } | undefined;
  const role = user?.role as "ADMIN" | "STORE_MANAGER" | "CUSTOMER" | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      const current = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : "");
      router.replace(`/login?callbackUrl=${encodeURIComponent(current)}`);
      return;
    }
    if (allowedRoles && role && !allowedRoles.includes(role)) {
      const fallback = role === "ADMIN" ? "/dashboard/admin" : role === "STORE_MANAGER" ? "/dashboard/manager" : "/dashboard/customer";
      router.replace(fallback);
    }
  }, [isPending, user, role, allowedRoles, router, pathname, searchParams]);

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
  if (allowedRoles && role && !allowedRoles.includes(role)) return null;

  return <>{children}</>;
}
