"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Leaf, Truck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";

const slides = [
  {
    id: 1,
    eyebrow: "Fresh from local farms",
    title: "Your daily groceries,",
    highlight: "fresher & smarter.",
    description:
      "Shop farm-fresh vegetables, fruits, and daily essentials with a premium experience. Quality you can taste, delivered to your door.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1600&auto=format&fit=crop",
    accent: "Up to 30% off fresh picks",
    primaryCta: { href: "/shop", label: "Shop Fresh Now" },
    secondaryCta: { href: "/categories", label: "Browse Categories" },
    stat: { value: "10k+", label: "Happy customers" },
  },
  {
    id: 2,
    eyebrow: "Smart grocery marketplace",
    title: "Everything your kitchen needs,",
    highlight: "in one place.",
    description:
      "From pantry staples to premium snacks, GreenBasket brings trusted products together with smart search, easy checkout, and fast delivery.",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=1600&auto=format&fit=crop",
    accent: "Same-day delivery available",
    primaryCta: { href: "/shop", label: "Explore Products" },
    secondaryCta: { href: "/about", label: "Why GreenBasket" },
    stat: { value: "2k+", label: "Quality products" },
  },
  {
    id: 3,
    eyebrow: "Eat better, live greener",
    title: "Healthy choices for",
    highlight: "a greener life.",
    description:
      "Discover organic produce, clean ingredients, and eco-friendly essentials. Make every basket a step toward healthier living.",
    image:
      "https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1600&auto=format&fit=crop",
    accent: "Organic & eco-friendly picks",
    primaryCta: { href: "/shop?category=fruits-vegetables", label: "Shop Organic" },
    secondaryCta: { href: "/register", label: "Join GreenBasket" },
    stat: { value: "100%", label: "Quality checked" },
  },
];

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const goTo = (next: number) => {
    setDirection(next > index ? 1 : -1);
    setIndex((next + slides.length) % slides.length);
  };

  const prev = () => goTo(index - 1);
  const next = () => goTo(index + 1);
  const slide = slides[index];

  return (
    <section className="relative overflow-hidden bg-[#f4f8f1]">
      <div className="absolute inset-0 hero-glow pointer-events-none" />
      <div className="absolute inset-0 grain-overlay opacity-40 pointer-events-none" />
      <Container className="relative pt-8 pb-10 md:pt-12 md:pb-16 lg:pt-16 lg:pb-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-8 min-h-[560px] lg:min-h-[620px]">
          {/* Left content */}
          <div className="relative z-10 order-2 lg:order-1">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={slide.id}
                custom={direction}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-4 py-2 text-sm font-medium text-primary shadow-sm backdrop-blur">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime/40">
                    <Leaf className="h-3.5 w-3.5 text-forest" />
                  </span>
                  {slide.eyebrow}
                </div>

                <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-charcoal sm:text-5xl lg:text-6xl xl:text-7xl text-balance">
                  {slide.title}{" "}
                  <span className="relative inline-block text-primary">
                    {slide.highlight}
                    <span className="absolute -bottom-1 left-0 h-3 w-full rounded-full bg-lime/40 -z-10" />
                  </span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
                  {slide.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link href={slide.primaryCta.href}>
                    <Button size="lg" className="group">
                      {slide.primaryCta.label}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                  <Link href={slide.secondaryCta.href}>
                    <Button size="lg" variant="outline">
                      {slide.secondaryCta.label}
                    </Button>
                  </Link>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-6 sm:gap-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm border border-border/70">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-charcoal">Fast Delivery</p>
                      <p className="text-xs text-muted-foreground">To your doorstep</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm border border-border/70">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-charcoal">Quality Assured</p>
                      <p className="text-xs text-muted-foreground">Fresh & trusted</p>
                    </div>
                  </div>
                  <div className="hidden sm:block h-10 w-px bg-border" />
                  <div className="hidden sm:block">
                    <p className="font-display text-2xl font-semibold text-primary">{slide.stat.value}</p>
                    <p className="text-xs text-muted-foreground">{slide.stat.label}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Controls */}
            <div className="mt-10 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={prev}
                  aria-label="Previous slide"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white/80 text-foreground hover:bg-primary hover:text-white hover:border-primary"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={next}
                  aria-label="Next slide"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white/80 text-foreground hover:bg-primary hover:text-white hover:border-primary"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => goTo(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      i === index ? "w-8 bg-primary" : "w-2.5 bg-primary/25 hover:bg-primary/45"
                    }`}
                  />
                ))}
              </div>
              <span className="ml-2 text-sm font-medium text-muted-foreground">
                <span className="text-primary">0{index + 1}</span> / 0{slides.length}
              </span>
            </div>
          </div>

          {/* Right image */}
          <div className="relative order-1 lg:order-2">
            <div className="relative mx-auto max-w-[680px]">
              <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-lime/30 via-transparent to-primary/10 blur-1xl" />
              <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-[0_20px_70px_rgba(31,42,31,0.14)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.image}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      fill
                      priority={index === 0}
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a2e22]/35 via-transparent to-transparent" />
                  </motion.div>
                </AnimatePresence>

                {/* Floating card */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="absolute left-4 top-4 sm:left-6 sm:top-6 glass-panel rounded-2xl px-4 py-3"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">Today&apos;s highlight</p>
                  <p className="mt-1 text-sm font-medium text-charcoal">{slide.accent}</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 glass-panel rounded-2xl px-5 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {[
                        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop",
                        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop",
                        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop",
                      ].map((avatar, i) => (
                        <div key={i} className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-white">
                          <Image src={avatar} alt="Customer" fill className="object-cover" sizes="32px" />
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-charcoal">Loved by shoppers</p>
                      <p className="text-xs text-muted-foreground">Trusted quality & service</p>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Decorative */}
              <div className="absolute -bottom-5 -left-5 -z-10 h-32 w-32 rounded-full bg-lime/40 blur-2xl" />
              <div className="absolute -right-3 top-16 -z-10 h-24 w-24 rounded-full bg-primary/20 blur-2xl" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
