import { api } from "@/lib/api-client";
import { demoCategories, demoProducts, getDemoProductById } from "@/lib/demo-data";
import type { ApiResponse, Category, PaginatedResponse, Product, ProductFilters } from "@/types";

type AnyRecord = Record<string, unknown>;

// Demo fallback is for local development only. Production must never substitute fake data.
const allowDemoFallback = process.env.NODE_ENV !== "production";

function asString(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const v = value as AnyRecord;
    if (typeof v._id === "string") return v._id;
    if (typeof v.id === "string") return v.id;
    if (v._id && typeof (v._id as AnyRecord).toString === "function") {
      const s = String(v._id);
      if (s && s !== "[object Object]") return s;
    }
  }
  return undefined;
}

function normalizeCategory(raw: unknown): Category | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const c = raw as AnyRecord;
  const id = asString(c.id) || asString(c._id);
  const name = typeof c.name === "string" ? c.name : undefined;
  const slug = typeof c.slug === "string" ? c.slug : undefined;
  if (!id || !name) return undefined;
  return {
    id,
    name,
    slug: slug || name.toLowerCase().replace(/\s+/g, "-"),
    description: typeof c.description === "string" ? c.description : undefined,
    image: (typeof c.image === "string" ? c.image : null) ?? null,
  };
}

export function normalizeProduct(raw: unknown): Product {
  const p = (raw && typeof raw === "object" ? (raw as AnyRecord) : {}) as AnyRecord;

  // ID: server uses _id, frontend/demo uses id
  const id = asString(p.id) || asString(p._id) || "";

  // Price mapping: server uses regularPrice/discountedPrice, frontend uses price/discountPrice
  const regularPrice = Number(p.price ?? p.regularPrice ?? 0) || 0;
  const discounted = p.discountPrice ?? p.discountedPrice;
  const discountPrice = discounted === null || discounted === undefined || discounted === ""
    ? null
    : Number(discounted);

  // Images: server uses `image` (string), frontend uses `images` (string[])
  let images: string[] = [];
  if (Array.isArray(p.images)) {
    images = p.images.filter((x): x is string => typeof x === "string" && x.length > 0);
  } else if (typeof p.images === "string" && p.images) {
    images = [p.images];
  }
  if (images.length === 0 && typeof p.image === "string" && p.image) {
    images = [p.image];
  }
  if (images.length === 0) {
    images = ["/placeholder-product.jpg"];
  }

  // Category: server may populate categoryId as an object; frontend expects `category`
  const categoryObj = normalizeCategory(p.category) ||
    (p.categoryId && typeof p.categoryId === "object" ? normalizeCategory(p.categoryId) : undefined);
  const categoryId = asString(p.categoryId) || categoryObj?.id || (typeof p.categoryId === "string" ? p.categoryId : "");

  // Store: server may populate storeId as an object
  const storeObj = p.store && typeof p.store === "object" ? (p.store as AnyRecord) : undefined;
  const storeIdObj = p.storeId && typeof p.storeId === "object" ? (p.storeId as AnyRecord) : undefined;
  const storeId = asString(p.storeId) || asString(storeObj?.id) || asString(storeObj?._id) || (typeof p.storeId === "string" ? p.storeId : undefined);
  const storeAddress = storeObj?.address ?? storeIdObj?.address;
  const store = storeObj || storeIdObj
    ? {
        id: asString(storeObj?.id) || asString(storeObj?._id) || asString(storeIdObj?._id) || asString(storeIdObj?.id) || storeId || "",
        name: String((storeObj?.name ?? storeIdObj?.name) || "Store"),
        address: typeof storeAddress === "string" ? storeAddress : undefined,
      }
    : undefined;

  return {
    ...(p as Partial<Product>),
    id,
    name: String(p.name || ""),
    slug: typeof p.slug === "string" ? p.slug : undefined,
    description: String(p.description || ""),
    price: regularPrice,
    discountPrice: discountPrice && !Number.isNaN(discountPrice) ? discountPrice : null,
    unit: String(p.unit || ""),
    stock: Number(p.stock ?? 0) || 0,
    images,
    categoryId,
    category: categoryObj,
    storeId,
    store,
    isFeatured: Boolean(p.isFeatured),
    isActive: typeof p.isActive === "boolean" ? p.isActive : (typeof p.isAvailable === "boolean" ? p.isAvailable : undefined),
    rating: p.rating ? Number(p.rating) : 0,
    reviewCount: p.reviewCount ? Number(p.reviewCount) : 0,
    tags: Array.isArray(p.tags) ? (p.tags.filter((t): t is string => typeof t === "string")) : undefined,
  };
}

export function extractList<T>(res: unknown): { items: T[]; meta?: PaginatedResponse<T>["meta"] } {
  const anyRes = (res && typeof res === "object" ? (res as AnyRecord) : {}) as AnyRecord;
  // Shape: { success, data: { items: [...], meta: {...} } }
  const data = anyRes?.data as AnyRecord | undefined;
  if (data && !Array.isArray(data) && Array.isArray(data.items)) {
    return {
      items: data.items as T[],
      meta: (data.meta as PaginatedResponse<T>["meta"] | undefined) || (anyRes.meta as PaginatedResponse<T>["meta"] | undefined),
    };
  }
  // Shape: { success, data: [...], meta: {...} }
  if (Array.isArray(anyRes?.data)) {
    return { items: anyRes.data as T[], meta: anyRes.meta as PaginatedResponse<T>["meta"] | undefined };
  }
  // Shape: { data: { data: [...] , meta } }
  if (data && !Array.isArray(data) && Array.isArray(data.data)) {
    return { items: data.data as T[], meta: data.meta as PaginatedResponse<T>["meta"] | undefined };
  }
  // Shape: axios-like / raw array
  if (Array.isArray(res)) {
    return { items: res as T[] };
  }
  return { items: [] };
}

function toPositiveInt(value: unknown, fallback: number) {
  const n = Number(value);
  if (Number.isFinite(n) && n > 0) return Math.floor(n);
  return fallback;
}

function getDemoProductsResponse(filters: ProductFilters = {}): PaginatedResponse<Product> {
  let items = [...demoProducts];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q),
    );
  }
  if (filters.category) {
    items = items.filter(
      (p) =>
        p.category?.slug === filters.category ||
        p.categoryId === filters.category ||
        p.id === filters.category,
    );
  }
  if (filters.featured) {
    items = items.filter((p) => p.isFeatured);
  }
  if (typeof filters.minPrice === "number") {
    items = items.filter((p) => (p.discountPrice ?? p.price) >= filters.minPrice!);
  }
  if (typeof filters.maxPrice === "number") {
    items = items.filter((p) => (p.discountPrice ?? p.price) <= filters.maxPrice!);
  }
  if (filters.inStock) {
    items = items.filter((p) => p.stock > 0);
  }

  switch (filters.sort) {
    case "price-asc":
      items.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
      break;
    case "price-desc":
      items.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
      break;
    case "name-asc":
      items.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "rating":
      items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    default:
      items.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }

  const page = filters.page || 1;
  const limit = filters.limit || 12;
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const paged = items.slice(start, start + limit);

  return {
    data: paged.map((p) => ({ ...normalizeProduct(p), isDemo: true })),
    meta: { total, page, limit, totalPages },
  };
}

export async function getProducts(filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> {
  try {
    const res = await api.get<ApiResponse<Product[]> | PaginatedResponse<Product>>("/products", {
      params: {
        search: filters.search,
        // Send both for compatibility: backend accepts `category` (slug) and/or `categoryId`.
        category: filters.category,
        categoryId: filters.category,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        inStock: filters.inStock,
        sort: filters.sort,
        page: filters.page,
        limit: filters.limit,
        featured: filters.featured,
      },
    });

    const { items, meta } = extractList<unknown>(res);
    const normalized = items.map(normalizeProduct).filter((p) => !!p.id && !!p.name);

    // Use real API products when available.
    if (normalized.length > 0) {
      return {
        data: normalized,
        meta: {
          total: Number(meta?.total ?? normalized.length) || 0,
          page: toPositiveInt(meta?.page ?? filters.page, 1),
          limit: toPositiveInt(meta?.limit ?? filters.limit, normalized.length || 12),
          totalPages: toPositiveInt(meta?.totalPages ?? 1, 1),
        },
      };
    }

    // Backend returned an empty/invalid product list.
    if (allowDemoFallback) {
      console.warn("[catalog] Product API returned no usable products; falling back to demo products (development only).");
      return getDemoProductsResponse(filters);
    }
    console.warn("[catalog] Product API returned no usable products; returning empty result (no demo fallback in production).");
    return {
      data: [],
      meta: {
        total: Number(meta?.total ?? 0) || 0,
        page: toPositiveInt(meta?.page ?? filters.page, 1),
        limit: toPositiveInt(meta?.limit ?? filters.limit, 12),
        totalPages: toPositiveInt(meta?.totalPages ?? 1, 1),
      },
    };
  } catch (error) {
    // In development, fall back to demo data when the real catalog API is unavailable.
    if (allowDemoFallback) {
      console.warn("[catalog] Falling back to demo products (development only):", error);
      return getDemoProductsResponse(filters);
    }
    // In production, surface the error so UI error handling/retry can work.
    console.error("[catalog] Product API request failed (no demo fallback in production):", error);
    throw error;
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const res = await api.get<ApiResponse<Product>>(`/products/${id}`);
    const anyRes = res as unknown as AnyRecord;
    const payload = (anyRes?.data ?? anyRes) as unknown;
    // Guard against API wrappers that return the full list shape by mistake.
    if (payload && typeof payload === "object" && Array.isArray((payload as AnyRecord).items)) {
      const found = ((payload as AnyRecord).items as unknown[]).find((x) => {
        const r = x as AnyRecord;
        return asString(r?.id) === id || asString(r?._id) === id;
      });
      if (found) return normalizeProduct(found);
    } else {
      const normalized = normalizeProduct(payload);
      if (normalized.id && normalized.name) return normalized;
    }

    // API responded but product wasn't usable.
    if (allowDemoFallback) {
      const demo = getDemoProductById(id);
      return demo ? { ...normalizeProduct(demo), isDemo: true } : null;
    }
    return null;
  } catch (error) {
    if (allowDemoFallback) {
      console.warn("[catalog] Falling back to demo product (development only):", error);
      const demo = getDemoProductById(id);
      return demo ? { ...normalizeProduct(demo), isDemo: true } : null;
    }
    console.error("[catalog] Product detail API request failed (no demo fallback in production):", error);
    throw error;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await api.get<ApiResponse<Category[]>>("/categories");
    const { items } = extractList<unknown>(res);
    const normalized = items
      .map(normalizeCategory)
      .filter((c): c is Category => !!c && !!c.id && !!c.name);
    if (normalized.length > 0) return normalized;

    if (allowDemoFallback) {
      console.warn("[catalog] Category API returned no usable categories; falling back to demo categories (development only).");
      return demoCategories;
    }
    console.warn("[catalog] Category API returned no usable categories; returning empty list (no demo fallback in production).");
    return [];
  } catch (error) {
    if (allowDemoFallback) {
      console.warn("[catalog] Falling back to demo categories (development only):", error);
      return demoCategories;
    }
    console.error("[catalog] Category API request failed (no demo fallback in production):", error);
    throw error;
  }
}

export interface UpdateProductPayload {
  name: string;
  description: string;
  categoryId: string;
  regularPrice: number;
  discountedPrice?: number | null;
  unit: string;
  stock: number;
  image?: string | null;
}

export async function updateProduct(productId: string, payload: UpdateProductPayload) {
  return api.patch<ApiResponse<Product>>(`/products/${productId}`, payload);
}

export async function deleteProduct(productId: string) {
  return api.delete<ApiResponse<{ id: string }>>(`/products/${productId}`);
}
