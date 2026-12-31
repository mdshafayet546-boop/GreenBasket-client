import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  title,
  value,
  icon: Icon,
  subtitle,
  tone = "green",
}: {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string;
  tone?: "green" | "lime" | "amber" | "blue";
}) {
  const tones = {
    green: "bg-primary/10 text-primary",
    lime: "bg-lime/25 text-forest",
    amber: "bg-amber-100 text-amber-700",
    blue: "bg-sky-100 text-sky-700",
  } as const;

  return (
    <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal">{value}</p>
          {subtitle && <p className="mt-2 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", tones[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
