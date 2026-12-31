import { getCategories } from "@/lib/services/catalog";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { CategoryCard } from "@/components/home/category-card";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="bg-background min-h-screen">
      <section className="bg-[#f4f8f1] border-b border-border/70">
        <Container className="py-10 md:py-14">
          <SectionHeading eyebrow="Categories" title="Browse grocery categories" description="Find fresh products by category and shop what you need faster." />
        </Container>
      </section>
      <Container className="py-10">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <CategoryCard key={category.id} category={category} index={index} />
          ))}
        </div>
      </Container>
    </div>
  );
}
