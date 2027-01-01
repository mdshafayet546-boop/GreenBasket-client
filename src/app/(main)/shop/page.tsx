"use client";

import { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProductCard } from "@/components/product/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCategories, getProducts } from "@/lib/services/catalog";
import type { ProductFilters } from "@/types";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "name-asc", label: "Name: A to Z" },
];

function ShopPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters: ProductFilters = useMemo(() => {
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const page = searchParams.get("page");
    return {
      search: searchParams.get("search") || undefined,
      category: searchParams.get("category") || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      inStock: searchParams.get("inStock") === "true" ? true : undefined,
      sort: searchParams.get("sort") || "featured",
      page: page ? Number(page) : 1,
      limit: 12,
    };
  }, [searchParams]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["products", filters],
    queryFn: () => getProducts(filters),
  });

  const updateParams = (updates: Record<string, string | undefined | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "" || value === "false") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    if (!("page" in updates)) params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() || undefined });
  };

  const clearFilters = () => {
    setSearchInput("");
    router.push(pathname);
  };

  const products = data?.data || [];
  const meta = data?.meta;
  const hasActiveFilters = !!(
    filters.search ||
    filters.category ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.inStock ||
    (filters.sort && filters.sort !== "featured")
  );

  return (
    <div className="bg-background min-h-screen">
      <section className="bg-[#f4f8f1] border-b border-border/70">
        <Container className="py-10 md:py-14">
          <SectionHeading
            eyebrow="Shop"
            title="Fresh groceries for every day"
            description="Search, filter, and discover quality products picked for your kitchen."
          />
        </Container>
      </section>

      <Container className="py-8 md:py-10">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Filters sidebar */}
          <aside className={`lg:w-72 shrink-0 ${mobileFiltersOpen ? "block" : "hidden lg:block"}`}>
            <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-sm sticky top-24">
              <div className="flex items-center justify-between gap-3 mb-5">
                <h2 className="font-display text-lg font-semibold text-charcoal">Filters</h2>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-sm font-medium text-primary hover:underline">
                    Clear all
                  </button>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Category</label>
                  <select
                    value={filters.category || ""}
                    onChange={(e) => updateParams({ category: e.target.value || undefined })}
                    className="h-11 w-full rounded-2xl border border-input bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
                  >
                    <option value="">All categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Price range (৳)</label>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="number"
                      min={0}
                      placeholder="Min"
                      value={filters.minPrice ?? ""}
                      onChange={(e) => updateParams({ minPrice: e.target.value || undefined })}
                    />
                    <Input
                      type="number"
                      min={0}
                      placeholder="Max"
                      value={filters.maxPrice ?? ""}
                      onChange={(e) => updateParams({ maxPrice: e.target.value || undefined })}
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-3 text-sm text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!filters.inStock}
                      onChange={(e) => updateParams({ inStock: e.target.checked ? "true" : undefined })}
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary/30"
                    />
                    In stock only
                  </label>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Sort by</label>
                  <select
                    value={filters.sort || "featured"}
                    onChange={(e) => updateParams({ sort: e.target.value })}
                    className="h-11 w-full rounded-2xl border border-input bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary"
                  >
                    {sortOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
              <form onSubmit={onSearchSubmit} className="flex w-full sm:max-w-md gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search groceries..."
                    className="pl-11"
                  />
                </div>
                <Button type="submit">Search</Button>
              </form>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                  className="inline-flex lg:hidden items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-medium"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                </button>
                <p className="text-sm text-muted-foreground whitespace-nowrap">
                  {meta?.total ?? 0} products
                </p>
              </div>
            </div>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {filters.search && (
                  <FilterChip label={`Search: ${filters.search}`} onRemove={() => { setSearchInput(""); updateParams({ search: undefined }); }} />
                )}
                {filters.category && (
                  <FilterChip label={`Category: ${categories.find(c => c.slug === filters.category)?.name || filters.category}`} onRemove={() => updateParams({ category: undefined })} />
                )}
                {filters.inStock && <FilterChip label="In stock" onRemove={() => updateParams({ inStock: undefined })} />}
                {(filters.minPrice !== undefined || filters.maxPrice !== undefined) && (
                  <FilterChip
                    label={`Price: ${filters.minPrice ?? 0} - ${filters.maxPrice ?? "∞"}`}
                    onRemove={() => updateParams({ minPrice: undefined, maxPrice: undefined })}
                  />
                )}
              </div>
            )}

            {isError ? (
              <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
                <p className="font-semibold text-red-700">Failed to load products</p>
                <p className="mt-2 text-sm text-red-600">{error instanceof Error ? error.message : "Please try again."}</p>
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-[1.5rem] border border-border/70 bg-white p-4">
                    <Skeleton className="aspect-[4/4.2] w-full rounded-2xl" />
                    <Skeleton className="mt-4 h-4 w-24" />
                    <Skeleton className="mt-3 h-6 w-3/4" />
                    <Skeleton className="mt-2 h-4 w-20" />
                    <Skeleton className="mt-5 h-8 w-28" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-white p-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Search className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-charcoal">No products found</h3>
                <p className="mt-2 text-muted-foreground">Try adjusting your search or filters to find what you need.</p>
                <Button onClick={clearFilters} variant="outline" className="mt-6">Clear filters</Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {meta && meta.totalPages > 1 && (
                  <div className="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <p className="text-sm text-muted-foreground">
                      Page {meta.page} of {meta.totalPages} ({meta.total} items)
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={meta.page <= 1}
                        onClick={() => updateParams({ page: String(meta.page - 1) })}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Prev
                      </Button>
                      {Array.from({ length: meta.totalPages }).slice(0, 5).map((_, idx) => {
                        const pageNum = idx + 1;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => updateParams({ page: String(pageNum) })}
                            className={`h-9 w-9 rounded-full text-sm font-medium ${
                              pageNum === meta.page ? "bg-primary text-white" : "border border-border bg-white hover:bg-secondary"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={meta.page >= meta.totalPages}
                        onClick={() => updateParams({ page: String(meta.page + 1) })}
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-primary/8 px-3 py-1.5 text-xs font-medium text-primary">
      {label}
      <button onClick={onRemove} className="hover:text-red-600" aria-label={`Remove ${label}`}>
        <X className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<Container className="py-20 text-muted-foreground">Loading shop...</Container>}>
      <ShopPageInner />
    </Suspense>
  );
}
