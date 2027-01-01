import { api } from "@/lib/api-client";
import type { ApiResponse } from "@/types";

export interface WishlistProduct {
  _id: string;
  id?: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  images?: string[];
  regularPrice: number;
  discountedPrice?: number | null;
  stock: number;
  unit: string;
  isAvailable: boolean;
  categoryId?: { _id?: string; name?: string; slug?: string } | string;
  storeId?: { _id?: string; name?: string; isActive?: boolean } | string;
}

export interface WishlistItem {
  id: string;
  addedAt: string;
  product: WishlistProduct;
}

export interface WishlistListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getWishlist(params?: { page?: number; limit?: number }) {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  const qs = search.toString();
  return api.get<ApiResponse<WishlistItem[]> & { meta?: WishlistListMeta }>(`/wishlist${qs ? `?${qs}` : ""}`);
}

export async function getWishlistIds() {
  return api.get<ApiResponse<string[]>>("/wishlist/ids");
}

export async function addToWishlist(productId: string) {
  return api.post<ApiResponse<unknown>>("/wishlist", { productId });
}

export async function removeFromWishlist(productId: string) {
  return api.delete<ApiResponse<{ removed: boolean }>>(`/wishlist/${productId}`);
}
