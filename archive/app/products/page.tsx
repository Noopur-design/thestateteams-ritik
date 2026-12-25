import { BrandsHeader } from "@/components/sections/BrandsHeader";
import { ListingCard } from "@/components/sections/pages/ListingCard";
import { ListingHero, Underlined } from "@/components/sections/pages/ListingHero";
import { ListingStack } from "@/components/sections/pages/ListingStack";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { Button } from "@/components/ui/Button";
import { products } from "@/content/products";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Products | Slate", "The AI Content Creation Platform for Social Teams.");

export default function Products() {
  return (
    <main>
      <ListingStack>
        <ListingHero name="Products">
          Everything your team needs to define, create, and collaborate together at the <Underlined>speed of social.</Underlined>
        </ListingHero>
        {products.map(({ slug, title, text, icon, image, isNew }) => (
          <ListingCard key={slug} href={`/products/${slug}`} title={title} text={text} icon={icon} image={image} isNew={isNew} ratio="6 / 5" />
        ))}
      </ListingStack>
      <TestimonialsCarousel
        ids={["angela-leaf", "sarah-morse", "chas-truslow", "adena-jones"]}
        header={
          <BrandsHeader
            action={
              <Button href="/customers" variant="white">
                <span>See all</span>
              </Button>
            }
          />
        }
      />
    </main>
  );
}
