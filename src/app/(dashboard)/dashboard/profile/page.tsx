"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { getRoleLabel } from "@/lib/roles";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional(),
  address: z.string().optional(),
  image: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user as { name?: string; email?: string; role?: string; image?: string | null; phone?: string | null; address?: string | null } | undefined;
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", address: "", image: "" },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || "",
        image: user.image || "",
      });
    }
  }, [user, reset]);

  const onSubmit = async (values: FormValues) => {
    setSaving(true);
    try {
      await api.patch("/users/me", {
        name: values.name,
        phone: values.phone || null,
        address: values.address || null,
        image: values.image || null,
      });
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Account</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal">My Profile</h1>
        <p className="mt-2 text-muted-foreground">View and update your personal information.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-primary/10 text-primary text-xl font-bold">
              {user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt={user.name || "User"} className="h-full w-full object-cover" />
              ) : (
                (user?.name?.[0] || "U").toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-charcoal truncate">{user?.name || "User"}</p>
              <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Role</span><span className="font-medium text-foreground">{getRoleLabel(user?.role)}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Email</span><span className="font-medium text-foreground truncate">{user?.email || "—"}</span></div>
          </div>
        </div>

        <div className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-charcoal mb-5">Update profile</h2>
          {isPending ? (
            <div className="text-muted-foreground">Loading profile...</div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" {...register("name")} />
                  {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" {...register("phone")} placeholder="01XXXXXXXXX" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="image">Photo URL</Label>
                  <Input id="image" {...register("image")} placeholder="https://..." />
                  {errors.image && <p className="text-sm text-red-600">{errors.image.message}</p>}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea id="address" {...register("address")} placeholder="Your address" />
                </div>
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" />Saving...</> : <><Save className="h-4 w-4" />Save changes</>}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
