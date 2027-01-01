"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { deleteProduct, updateProduct } from "@/lib/services/catalog";
import { getManagerProducts } from "@/lib/services/dashboard";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { Product } from "@/types";

const editProductSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  categoryId: z.string().min(1, "Category ID is required"),
  description: z.string().min(10, "Description is required"),
  price: z.coerce.number().positive("Price must be positive"),
  discountPrice: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? undefined : value),
    z.coerce.number().min(0).optional(),
  ),
  unit: z.string().min(1, "Unit is required"),
  stock: z.coerce.number().int().min(0, "Stock must be 0 or more"),
  image: z
    .string()
    .trim()
    .url("Provide a valid image URL")
    .refine((value) => /^https?:\/\//i.test(value), "Use an HTTP(S) image URL"),
});

type EditProductFormValues = z.infer<typeof editProductSchema>;

export default function ManagerProductsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["manager-products"], queryFn: getManagerProducts });
  const products: Product[] = ((data as unknown as { data?: Product[] })?.data || []);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<EditProductFormValues>({
    resolver: zodResolver(editProductSchema) as never,
    defaultValues: {
      name: "",
      categoryId: "",
      description: "",
      price: 0,
      discountPrice: undefined,
      unit: "",
      stock: 0,
      image: "",
    },
  });

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    form.reset({
      name: product.name,
      categoryId: product.categoryId || product.category?.id || "",
      description: product.description,
      price: product.price,
      discountPrice: product.discountPrice ?? undefined,
      unit: product.unit,
      stock: product.stock,
      image: product.images?.[0] || "",
    });
  };

  const closeEditModal = () => {
    if (isSaving) return;
    setEditingProduct(null);
    form.reset();
  };

  const onEditSubmit = async (values: EditProductFormValues) => {
    if (!editingProduct) return;
    setIsSaving(true);
    try {
      await updateProduct(editingProduct.id, {
        name: values.name,
        description: values.description,
        categoryId: values.categoryId,
        regularPrice: values.price,
        discountedPrice: values.discountPrice ?? null,
        unit: values.unit,
        stock: values.stock,
        image: values.image,
      });
      toast.success("Product updated successfully.");
      setEditingProduct(null);
      await queryClient.invalidateQueries({ queryKey: ["manager-products"] });
    } catch (updateError) {
      toast.error(updateError instanceof Error ? updateError.message : "Failed to update product.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (deletingProductId) return;
    const confirmed = window.confirm(`Delete "${product.name}"? This action cannot be undone.`);
    if (!confirmed) return;

    setDeletingProductId(product.id);
    try {
      await deleteProduct(product.id);
      toast.success("Product deleted successfully.");
      if (editingProduct?.id === product.id) {
        setEditingProduct(null);
      }
      await queryClient.invalidateQueries({ queryKey: ["manager-products"] });
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "Failed to delete product.");
    } finally {
      setDeletingProductId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Store Manager</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Manage Products</h1>
          <p className="mt-2 text-muted-foreground">View and manage products in your assigned store.</p>
        </div>
        <Link href="/dashboard/manager/products/add"><Button><Plus className="h-4 w-4" />Add product</Button></Link>
      </div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
        {isLoading ? <div className="space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
        : isError ? <p className="text-red-600">{error instanceof Error ? error.message : "Failed to load products."}</p>
        : products.length === 0 ? <p className="text-muted-foreground">No products found. Add your first product.</p>
        : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border/70 text-left text-muted-foreground"><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Category</th><th className="py-3 pr-4">Price</th><th className="py-3 pr-4">Stock</th><th className="py-3 pr-4">Status</th><th className="py-3">Actions</th></tr></thead>
              <tbody>
                {products.map((p) => {
                  const isDeleting = deletingProductId === p.id;
                  return (
                    <tr key={p.id} className="border-b border-border/50 last:border-0">
                      <td className="py-4 pr-4 font-medium text-foreground">{p.name}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{p.category?.name || "—"}</td>
                      <td className="py-4 pr-4">{formatPrice(p.discountPrice ?? p.price)}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{p.stock}</td>
                      <td className="py-4 pr-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${p.stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{p.stock > 0 ? "Available" : "Out of stock"}</span></td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <Button type="button" variant="outline" size="sm" onClick={() => openEditModal(p)} disabled={isDeleting}>
                            <Pencil className="h-4 w-4" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                            onClick={() => void handleDelete(p)}
                            disabled={isDeleting || deletingProductId !== null}
                          >
                            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                            {isDeleting ? "Deleting..." : "Delete"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border/70 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Store Manager</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-charcoal">Edit Product</h2>
                <p className="mt-2 text-muted-foreground">Update the selected product details.</p>
              </div>
              <Button type="button" variant="ghost" onClick={closeEditModal} disabled={isSaving}>Close</Button>
            </div>

            <form onSubmit={form.handleSubmit(onEditSubmit)} className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="edit-name">Product name</Label>
                <Input id="edit-name" {...form.register("name")} />
                {form.formState.errors.name && <p className="text-sm text-red-600">{form.formState.errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-categoryId">Category ID</Label>
                <Input id="edit-categoryId" {...form.register("categoryId")} placeholder="Category ID from backend" />
                {form.formState.errors.categoryId && <p className="text-sm text-red-600">{form.formState.errors.categoryId.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-unit">Unit</Label>
                <Input id="edit-unit" {...form.register("unit")} placeholder="e.g. 1 kg, 500g" />
                {form.formState.errors.unit && <p className="text-sm text-red-600">{form.formState.errors.unit.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-price">Regular price (BDT)</Label>
                <Input id="edit-price" type="number" step="0.01" {...form.register("price")} />
                {form.formState.errors.price && <p className="text-sm text-red-600">{form.formState.errors.price.message as string}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-discountPrice">Discounted price (optional)</Label>
                <Input id="edit-discountPrice" type="number" step="0.01" {...form.register("discountPrice")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-stock">Stock</Label>
                <Input id="edit-stock" type="number" {...form.register("stock")} />
                {form.formState.errors.stock && <p className="text-sm text-red-600">{form.formState.errors.stock.message as string}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-image">Product image URL</Label>
                <Input id="edit-image" {...form.register("image")} placeholder="https://..." />
                {form.formState.errors.image && <p className="text-sm text-red-600">{form.formState.errors.image.message}</p>}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea id="edit-description" {...form.register("description")} />
                {form.formState.errors.description && <p className="text-sm text-red-600">{form.formState.errors.description.message}</p>}
              </div>
              <div className="sm:col-span-2 flex items-center justify-end gap-3">
                <Button type="button" variant="outline" onClick={closeEditModal} disabled={isSaving}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? <><Loader2 className="h-4 w-4 animate-spin" />Saving...</> : "Save changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
