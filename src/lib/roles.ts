export type CanonicalRole = "admin" | "store_manager" | "customer";

export function normalizeRole(role: unknown): CanonicalRole | null {
  if (typeof role !== "string") return null;
  const value = role.trim().toLowerCase().replace(/[\s-]+/g, "_");

  // Only the three supported roles are recognized. Anything else (including legacy
  // values such as "user") stays null so callers never fall back to "customer".
  if (value === "admin") return "admin";
  if (value === "store_manager" || value === "storemanager" || value === "manager") return "store_manager";
  if (value === "customer") return "customer";
  return null;
}

export function getDashboardPathForRole(role: unknown): string | null {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "store_manager") return "/dashboard/manager";
  if (normalized === "customer") return "/dashboard/customer";
  return null;
}

export function getRoleLabel(role: unknown): string {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "Admin";
  if (normalized === "store_manager") return "Store Manager";
  if (normalized === "customer") return "Customer";
  return "Unknown";
}
