import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Leaf,
  Clock,
  BadgeCheck,
  ShoppingBasket,
  Quote,
  Star,
  Tag,
} from "lucide-react";
import { HeroSlider } from "@/components/home/hero-slider";
import { CategoryCard } from "@/components/home/category-card";
import { ProductCard } from "@/components/product/product-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { getCategories, getProducts } from "@/lib/services/catalog";

export const dynamic = "force-dynamic";

const whyChooseUs = [
  {
    icon: Leaf,
    title: "Farm-Fresh Quality",
    description: "We source directly from trusted farms and suppliers so every item feels fresh and natural.",
  },
  {
    icon: Truck,
    title: "Fast & Reliable Delivery",
    description: "Get your groceries delivered on time with careful handling and real-time order updates.",
  },
  {
    icon: ShieldCheck,
    title: "Safe & Secure Shopping",
    description: "From browsing to payment, your experience is protected with secure and transparent processes.",
  },
  {
    icon: Clock,
    title: "Smart Everyday Convenience",
    description: "Save time with easy search, smart categories, and a smooth checkout built for busy lives.",
  },
];

const steps = [
  {
    step: "01",
    title: "Browse & Discover",
    description: "Explore fresh groceries, daily essentials, and special offers curated for you.",
  },
  {
    step: "02",
    title: "Add to Cart",
    description: "Pick your favorite products, choose quantities, and review your basket with ease.",
  },
  {
    step: "03",
    title: "Checkout Securely",
    description: "Place your order with secure payment options and a smooth delivery experience.",
  },
];

const testimonials = [
  {
    name: "Nusrat Jahan",
    role: "Regular Customer",
    quote:
      "GreenBasket makes my weekly grocery shopping so easy. The products are fresh, and the delivery is always on time.",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
    rating: 5,
  },
  {
    name: "Arif Rahman",
    role: "Busy Professional",
    quote:
      "I love the clean interface and fast checkout. The quality of fruits and pantry items has been consistently great.",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
    rating: 5,
  },
  {
    name: "Maliha Akter",
    role: "Home Chef",
    quote:
      "The organic selection is excellent. GreenBasket feels premium and trustworthy — exactly what I wanted.",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
    rating: 5,
  },
];

export default async function HomePage() {
  const [featuredRes, allProductsRes, categories] = await Promise.all([
    getProducts({ featured: true, limit: 8 }),
    getProducts({ limit: 12, sort: "featured" }),
    getCategories(),
  ]);
  const featuredProducts = featuredRes.data;
  const specialOfferProducts = allProductsRes.data
    .filter((p) => typeof p.discountPrice === "number" && p.discountPrice !== null && p.discountPrice < p.price)
    .slice(0, 4);
  const displayCategories = categories.slice(0, 6);

  return (
    <div className="bg-background">
      <HeroSlider />

      {/* Trust bar */}
      <section className="border-y border-border/70 bg-white">
        <Container>
          <div className="grid grid-cols-2 gap-4 py-6 md:grid-cols-4 md:gap-6">
            {[
              { icon: Truck, label: "Free delivery", sub: "On orders over ৳1000" },
              { icon: Leaf, label: "Fresh & organic", sub: "Handpicked quality" },
              { icon: ShieldCheck, label: "Secure payment", sub: "SSLCommerz protected" },
              { icon: BadgeCheck, label: "Quality guarantee", sub: "Trusted products" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-charcoal">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section className="section-padding bg-background">
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
            <SectionHeading
              eyebrow="Shop by category"
              title="Fresh picks for every need"
              description="Browse our most loved grocery categories and find exactly what your kitchen is craving."
            />
            <Link href="/categories" className="shrink-0">
              <Button variant="outline" className="group">
                View all categories
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {displayCategories.map((category, index) => (
              <CategoryCard key={category.id} category={category} index={index} />
            ))}
          </div>
        </Container>
      </section>

      {/* Featured Products */}
      <section className="section-padding bg-[#f6f9f4]">
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
            <SectionHeading
              eyebrow="Featured products"
              title="Popular groceries, picked for you"
              description="Discover our best-selling and freshest items — quality products your family will love."
            />
            <Link href="/shop" className="shrink-0">
              <Button variant="outline" className="group">
                Shop all products
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-white p-12 text-center">
              <ShoppingBasket className="mx-auto h-10 w-10 text-primary/50" />
              <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">No products available yet</h3>
              <p className="mt-2 text-muted-foreground">Check back soon for fresh products and exciting offers.</p>
            </div>
          )}
        </Container>
      </section>

      {/* Special Offers (separate section: discounted products only) */}
      <section className="section-padding bg-background">
        <Container>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
            <SectionHeading
              eyebrow="Special offers"
              title="Save more on fresh deals"
              description="Discounted grocery picks with real savings — only products with active offers appear here."
            />
            <Link href="/shop" className="shrink-0">
              <Button variant="outline" className="group">
                Shop now
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          {specialOfferProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {specialOfferProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-[#f8faf7] p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime/20 text-primary">
                <Tag className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-charcoal">No special offers right now</h3>
              <p className="mt-2 text-muted-foreground max-w-md mx-auto">
                Fresh deals will appear here when discounted products are available. Check back soon.
              </p>
              <Link href="/shop" className="inline-block mt-6">
                <Button>Browse all products</Button>
              </Link>
            </div>
          )}
        </Container>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding bg-[#f6f9f4]">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <SectionHeading
                eyebrow="Why choose us"
                title="A better way to shop groceries"
                description="GreenBasket combines freshness, convenience, and smart technology to make everyday shopping simple and delightful."
              />
              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {whyChooseUs.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-semibold text-charcoal">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-border/70 shadow-[0_20px_60px_rgba(31,42,31,0.10)]">
                <Image
                  src="https://images.unsplash.com/photo-1543168256-418811576931?q=80&w=1200&auto=format&fit=crop"
                  alt="Fresh groceries"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              <div className="absolute -bottom-6 -left-4 sm:-left-8 rounded-2xl bg-white p-5 shadow-xl border border-border/70 max-w-[260px]">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime/30 text-forest">
                    <Leaf className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-semibold text-primary">100%</p>
                    <p className="text-sm text-muted-foreground">Freshness commitment</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section className="section-padding bg-background">
        <Container>
          <SectionHeading
            eyebrow="How it works"
            title="Grocery shopping made simple"
            description="Three easy steps to get fresh groceries delivered to your home."
            align="center"
            className="mb-12"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((item, index) => (
              <div
                key={item.step}
                className="relative rounded-3xl border border-border/70 bg-white p-7 shadow-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white font-display text-lg font-semibold shadow-md">
                    {item.step}
                  </span>
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-12 left-[calc(100%_-_12px)] w-6 border-t-2 border-dashed border-primary/25 z-10" />
                  )}
                </div>
                <h3 className="mt-6 font-display text-2xl font-semibold text-charcoal">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Testimonials */}
      <section className="section-padding bg-[#183d2a] text-white overflow-hidden relative">
        <div className="absolute inset-0 grain-overlay opacity-10 pointer-events-none" />
        <Container className="relative">
          <SectionHeading
            eyebrow="Testimonials"
            title="Loved by everyday shoppers"
            description="See what our customers say about the GreenBasket experience."
            align="center"
            className="mb-12 [&_h2]:text-white [&_p]:text-white/70 [&_span]:bg-lime/60"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="rounded-3xl border border-white/10 bg-white/6 backdrop-blur-sm p-6 sm:p-7"
              >
                <Quote className="h-8 w-8 text-lime/80" />
                <div className="mt-4 flex items-center gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-7 text-white/80">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-white/20">
                    <Image src={t.avatar} alt={t.name} fill className="object-cover" sizes="44px" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-white/55">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Final CTA */}
      <section className="py-16 md:py-20 bg-background">
        <Container>
          <div className="rounded-[2rem] border border-border/70 bg-gradient-to-r from-[#eef6ea] via-[#f8fbf5] to-[#f3f8ee] px-6 py-10 sm:px-10 md:px-14 md:py-14 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary mb-3">Ready to shop smarter?</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal text-balance">
                Make your everyday grocery shopping fresh, easy, and delightful.
              </h2>
              <p className="mt-4 text-muted-foreground leading-7">
                Join GreenBasket today and discover quality products, smart deals, and a better way to fill your basket.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 shrink-0">
              <Link href="/shop">
                <Button size="lg" className="group">
                  Start Shopping
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline">
                  Create Account
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
