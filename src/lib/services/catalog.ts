import { api } from "@/lib/api-client";
import { demoCategories, demoProducts, getDemoProductById } from "@/lib/demo-data";
import type { ApiResponse, Category, PaginatedResponse, Product, ProductFilters } from "@/types";

function normalizeProduct(p: Product): Product {
  return {
    ...p,
    images: Array.isArray(p.images) && p.images.length > 0 ? p.images : ["/placeholder-product.jpg"],
    price: Number(p.price) || 0,
    discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    stock: Number(p.stock) || 0,
    rating: p.rating ? Number(p.rating) : 0,
    reviewCount: p.reviewCount ? Number(p.reviewCount) : 0,
  };
}

export async function getProducts(filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> {
  try {
    const res = await api.get<ApiResponse<Product[]> | PaginatedResponse<Product>>("/products", {
      params: {
        search: filters.search,
        category: filters.category,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        inStock: filters.inStock,
        sort: filters.sort,
        page: filters.page,
        limit: filters.limit,
        featured: filters.featured,
      },
    });

    // Support both {data, meta} and {data:{...}} shapes
    const anyRes = res as unknown as {
      data?: Product[] | { data?: Product[]; meta?: PaginatedResponse<Product>["meta"] };
      meta?: PaginatedResponse<Product>["meta"];
    };

    if (Array.isArray(anyRes.data)) {
      return {
        data: anyRes.data.map(normalizeProduct),
        meta: anyRes.meta || {
          total: anyRes.data.length,
          page: filters.page || 1,
          limit: filters.limit || anyRes.data.length || 12,
          totalPages: 1,
        },
      };
    }

    if (anyRes.data && !Array.isArray(anyRes.data) && Array.isArray(anyRes.data.data)) {
      return {
        data: anyRes.data.data.map(normalizeProduct),
        meta: anyRes.data.meta || { total: anyRes.data.data.length, page: 1, limit: 12, totalPages: 1 },
      };
    }

    throw new Error("Unexpected products response");
  } catch {
    // Fallback to demo data for catalog browsing when backend is unavailable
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
        (p) => p.category?.slug === filters.category || p.categoryId === filters.category,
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
      data: paged.map(normalizeProduct),
      meta: { total, page, limit, totalPages },
    };
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const res = await api.get<ApiResponse<Product>>(`/products/${id}`);
    const anyRes = res as unknown as { data?: Product };
    if (anyRes?.data) return normalizeProduct(anyRes.data);
    return null;
  } catch {
    return getDemoProductById(id) ? normalizeProduct(getDemoProductById(id)!) : null;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await api.get<ApiResponse<Category[]>>("/categories");
    const anyRes = res as unknown as { data?: Category[] };
    if (Array.isArray(anyRes?.data)) return anyRes.data;
    throw new Error("Unexpected categories response");
  } catch {
    return demoCategories;
  }
}
