"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Mail, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      // Better Auth client method name can vary by version; try the common one.
      const anyClient = authClient as unknown as {
        forgetPassword?: (args: { email: string; redirectTo?: string }) => Promise<{ error?: { message?: string } | null }>;
        requestPasswordReset?: (args: { email: string; redirectTo?: string }) => Promise<{ error?: { message?: string } | null }>;
      };

      const fn = anyClient.forgetPassword || anyClient.requestPasswordReset;
      if (!fn) {
        toast.error("Password reset is not available right now. Please contact support.");
        return;
      }

      const result = await fn({
        email: values.email,
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (result?.error) {
        toast.error(result.error.message || "Could not send reset link.");
        return;
      }

      setSent(true);
      toast.success("Password reset link sent to your email.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      toast.error(message);
    }
  };

  return (
    <div>
      <Link href="/login" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to login
      </Link>

      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary mb-3">Password recovery</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
          Forgot your password?
        </h1>
        <p className="mt-3 text-muted-foreground">
          No worries. Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      {sent ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-charcoal">Check your email</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We sent a password reset link to <span className="font-medium text-foreground">{getValues("email")}</span>.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button onClick={() => setSent(false)} variant="outline" className="w-full">
              Use a different email
            </Button>
            <Link href="/login" className="w-full">
              <Button className="w-full">Back to login</Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="email" type="email" placeholder="you@example.com" className="pl-11" {...register("email")} />
            </div>
            {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting ? (<><Loader2 className="h-4 w-4 animate-spin" />Sending reset link...</>) : "Send reset link"}
          </Button>
        </form>
      )}
    </div>
  );
}
