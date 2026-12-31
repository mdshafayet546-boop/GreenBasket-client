import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";

export default function AboutPage() {
  return (
    <div className="bg-background">
      <section className="bg-[#f4f8f1] border-b border-border/70">
        <Container className="py-10 md:py-14">
          <SectionHeading eyebrow="About us" title="A smarter way to shop fresh groceries" description="GreenBasket is built to make everyday grocery shopping fresh, simple, and trustworthy." />
        </Container>
      </section>
      <Container className="py-12 md:py-16">
        <div className="max-w-3xl space-y-5 text-muted-foreground leading-8">
          <p>GreenBasket is a smart grocery marketplace that connects customers with quality products and reliable store managers. Our goal is to make grocery shopping easier, faster, and more enjoyable.</p>
          <p>We focus on freshness, transparency, and convenience — from browsing products to secure checkout and order tracking. Whether you are a customer, store manager, or admin, GreenBasket provides a clean and modern experience.</p>
          <p>This project is built as part of Assignment 10 (Category 07) using Next.js, TypeScript, Tailwind CSS, Better Auth, TanStack Query, and a real backend API.</p>
        </div>
      </Container>
    </div>
  );
}
