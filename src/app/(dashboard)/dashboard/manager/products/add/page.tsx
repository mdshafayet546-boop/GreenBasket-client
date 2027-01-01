"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";

const schema = z.object({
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
    .refine((value) => /^https?:\/\//i.test(value), "Use an HTTP(S) image URL (e.g. a Cloudinary URL), not a data/base64 image"),
});

type FormValues = z.infer<typeof schema>;

export default function AddProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
  });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      await api.post("/products", {
        name: values.name,
        description: values.description,
        categoryId: values.categoryId,
        regularPrice: values.price,
        ...(values.discountPrice !== undefined ? { discountedPrice: values.discountPrice } : {}),
        unit: values.unit,
        stock: values.stock,
        image: values.image,
      });
      toast.success("Product created successfully.");
      router.push("/dashboard/manager/products");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Store Manager</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-charcoal">Add Product</h1>
        <p className="mt-2 text-muted-foreground">Add a new product to your assigned store.</p>
      </div>
      <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="name">Product name</Label>
            <Input id="name" {...register("name")} />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="categoryId">Category ID</Label>
            <Input id="categoryId" {...register("categoryId")} placeholder="Category ID from backend" />
            {errors.categoryId && <p className="text-sm text-red-600">{errors.categoryId.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            <Input id="unit" {...register("unit")} placeholder="e.g. 1 kg, 500g" />
            {errors.unit && <p className="text-sm text-red-600">{errors.unit.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Regular price (BDT)</Label>
            <Input id="price" type="number" step="0.01" {...register("price")} />
            {errors.price && <p className="text-sm text-red-600">{errors.price.message as string}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="discountPrice">Discounted price (optional)</Label>
            <Input id="discountPrice" type="number" step="0.01" {...register("discountPrice")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock">Stock</Label>
            <Input id="stock" type="number" {...register("stock")} />
            {errors.stock && <p className="text-sm text-red-600">{errors.stock.message as string}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="image">Product image URL</Label>
            <Input id="image" {...register("image")} placeholder="https://..." />
            {errors.image && <p className="text-sm text-red-600">{errors.image.message}</p>}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register("description")} />
            {errors.description && <p className="text-sm text-red-600">{errors.description.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" />Creating...</> : "Create product"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
