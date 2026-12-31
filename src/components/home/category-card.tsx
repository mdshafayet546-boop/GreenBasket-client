"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SafeImage } from "@/components/shared/safe-image";
import type { Category } from "@/types";

export function CategoryCard({ category, index = 0 }: { category: Category; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Link
        href={`/shop?category=${encodeURIComponent(category.slug)}`}
        className="group relative block overflow-hidden rounded-[1.5rem] bg-[#eef4ea] border border-border/60 shadow-sm hover:shadow-[0_16px_40px_rgba(31,42,31,0.10)] transition-all duration-300"
      >
        <div className="relative aspect-[4/4.8] sm:aspect-[4/5]">
          <SafeImage
            src={category.image}
            fallbackSrc="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop"
            alt={category.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16281d]/80 via-[#16281d]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <p className="text-xs font-medium text-white/75 mb-1">
              {category.productCount ? `${category.productCount}+ items` : "Explore"}
            </p>
            <div className="flex items-end justify-between gap-2">
              <h3 className="font-display text-lg sm:text-xl font-semibold leading-tight text-white text-balance">
                {category.name}
              </h3>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur border border-white/20 group-hover:bg-lime group-hover:text-[#18331f] group-hover:border-lime transition-colors">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
