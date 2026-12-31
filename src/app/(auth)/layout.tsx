import Link from "next/link";
import { Leaf, ShoppingBasket, ShieldCheck, Truck } from "lucide-react";
import { Logo } from "@/components/shared/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f8f1] grid lg:grid-cols-2">
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#163d2a] p-10 xl:p-14 text-white">
        <div className="absolute inset-0 hero-glow opacity-70 pointer-events-none" />
        <div className="absolute inset-0 grain-overlay opacity-10 pointer-events-none" />
        <div className="relative">
          <Logo light />
        </div>
        <div className="relative max-w-lg">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-4 py-2 text-sm font-medium text-lime mb-6">
            <Leaf className="h-4 w-4" />
            Smart grocery marketplace
          </p>
          <h1 className="font-display text-4xl xl:text-5xl font-semibold leading-tight text-balance">
            Fresh groceries, smarter shopping, better living.
          </h1>
          <p className="mt-5 text-white/72 leading-8 text-lg">
            Join GreenBasket to discover fresh products, manage orders, and enjoy a premium grocery experience built for everyday life.
          </p>
          <div className="mt-10 space-y-4">
            {[
              { icon: ShoppingBasket, text: "Shop fresh products with smart filters" },
              { icon: Truck, text: "Track orders and get fast delivery" },
              { icon: ShieldCheck, text: "Secure login and safe checkout" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 border border-white/10 text-lime">
                  <item.icon className="h-5 w-5" />
                </div>
                <p className="text-white/85">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex items-center justify-between gap-4 text-sm text-white/55">
          <p>© {new Date().getFullYear()} GreenBasket</p>
          <Link href="/" className="hover:text-white transition-colors">
            Back to home
          </Link>
        </div>
      </div>

      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between p-5 lg:p-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link href="/" className="ml-auto text-sm font-medium text-muted-foreground hover:text-primary">
            ← Back to home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-10 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
