"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addToWishlist, getWishlistIds, removeFromWishlist } from "@/lib/services/wishlist";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";

export function useWishlistIds() {
  const { data: session } = useSession();
  const user = session?.user as { role?: unknown } | undefined;
  const enabled = !!user && normalizeRole(user.role) === "customer";

  return useQuery({
    queryKey: ["wishlist-ids"],
    queryFn: async () => {
      const res = await getWishlistIds();
      return (res.data || []) as string[];
    },
    enabled,
    staleTime: 30_000,
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const idsQuery = useWishlistIds();

  const add = useMutation({
    mutationFn: (productId: string) => addToWishlist(productId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["wishlist-ids"] });
      await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });

  const remove = useMutation({
    mutationFn: (productId: string) => removeFromWishlist(productId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["wishlist-ids"] });
      await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });

  const toggle = async (productId: string) => {
    const ids = idsQuery.data || [];
    if (ids.includes(productId)) {
      await remove.mutateAsync(productId);
      return { wished: false } as const;
    }
    await add.mutateAsync(productId);
    return { wished: true } as const;
  };

  return {
    ids: idsQuery.data || [],
    isLoading: idsQuery.isLoading,
    isWished: (productId: string) => (idsQuery.data || []).includes(productId),
    toggle,
    isPending: add.isPending || remove.isPending,
  };
}
