import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { env } from "@/config/env";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toFrontendUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const base = env.appUrl.replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

/**
 * Prevent open redirects: allow only same-origin relative paths.
 * Returns fallback for empty, absolute, protocol-relative, or malformed values.
 */
export function getSafeCallbackUrl(
  value: string | null | undefined,
  fallback: string,
) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  // Must be a single leading slash path (e.g. /shop/123?x=1#y)
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("\\")) return fallback;
  // Block embedded schemes like /%2F... tricks are handled by browser as path; this is conservative.
  if (/^[\s]*https?:/i.test(trimmed)) return fallback;
  return trimmed;
}

export function formatPrice(amount: number, _currency = "BDT") {
  if (Number.isNaN(amount)) return "৳0";
  return `৳${amount.toLocaleString("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getInitials(name?: string | null) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function truncate(text: string, length = 100) {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trim()}…`;
}

export function safeNumber(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
