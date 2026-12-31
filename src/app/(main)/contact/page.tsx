import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="bg-background">
      <section className="bg-[#f4f8f1] border-b border-border/70">
        <Container className="py-10 md:py-14">
          <SectionHeading eyebrow="Contact" title="We'd love to hear from you" description="Have a question or need help? Reach out to the GreenBasket team." />
        </Container>
      </section>
      <Container className="py-12 md:py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: Phone, title: "Phone", value: "+880 1700-000000" },
            { icon: Mail, title: "Email", value: "support@greenbasket.com" },
            { icon: MapPin, title: "Location", value: "Dhaka, Bangladesh" },
          ].map((item) => (
            <div key={item.title} className="rounded-3xl border border-border/70 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><item.icon className="h-5 w-5" /></div>
              <h3 className="mt-4 font-semibold text-charcoal">{item.title}</h3>
              <p className="mt-2 text-muted-foreground">{item.value}</p>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
