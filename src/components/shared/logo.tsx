import Link from "next/link";
import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconClassName?: string;
  light?: boolean;
}

export function Logo({ className, iconClassName, light = false }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 group", className)}
      aria-label="GreenBasket home"
    >
      <span
        className={cn(
          "relative flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105",
          light ? "bg-white/15 text-lime" : "bg-primary text-white",
        )}
      >
        <Leaf className={cn("h-5 w-5", iconClassName)} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-lime ring-2 ring-white/80" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-xl font-semibold tracking-tight",
            light ? "text-white" : "text-forest",
          )}
        >
          Green<span className={light ? "text-lime" : "text-primary"}>Basket</span>
        </span>
        <span
          className={cn(
            "mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em]",
            light ? "text-white/65" : "text-muted-foreground",
          )}
        >
          Fresh & Smart
        </span>
      </span>
    </Link>
  );
}
