import { CarouselHeader } from "@/components/sections/CarouselHeader";
import { Carousel } from "@/components/ui/Carousel";
import { Media } from "@/components/ui/Media";
import { getImage } from "@/lib/images";

const speakers = [
  { name: "Elissa Wardrop", role: "Global Social Media @ Ikea", image: "1789765468-695fa-ea3bb5.webp", alt: "Casey Smith" },
  { name: "Nathan Allebach", role: "Head of Social @ Serval", image: "1789765477-07708-5e6757.webp", alt: "Dakota Rae Lowe" },
  { name: "Tameka Bazile", role: "Associate Director @ Business Insider", image: "1789765485-55d92-6ceea6.webp", alt: "Dave Gerhardt" },
  { name: "Casey Smith", role: "Sr. Social Media Manager @ Slack", image: "1789765495-05025-b7cee8.webp", alt: "Devonta V. White" },
  { name: "Dave Gerdhardt", role: "Founder @ exitfive", image: "1789765450-1c188-9fa967.webp", alt: "Elissa Wardrop" },
  { name: "Devonta White", role: "Sr. Social @ LinkedIn", image: "1789765504-98977-40a6f9.webp", alt: "Hannah Peery" },
  { name: "Zaria Parvez", role: "Head of Social @ Doordash", image: "1789765513-f784e-b44000.webp", alt: "Kaitlin Willow" },
  {
    name: "Michael Cocoran",
    role: "Co Owner @ SLICE",
    image: "1793389952-teal-portrait-with-slice-cap-3304f1.webp",
    alt: "Portrait of a man wearing a dark green Slice baseball cap and white crewneck sweatshirt against a bright teal background.",
  },
  {
    name: "Rachel Karten",
    role: "Founder of LinkinBio",
    image: "1793389740-warm-studio-portrait-with-emerald-ring-9b2131.webp",
    alt: "Smiling woman with long, light brown hair wearing a cream and yellow patterned blouse against a muted gray-green background.",
  },
  {
    name: "Sophie Miller",
    role: "Founder of Pretty Little Marketer",
    image: "1793390137-startup-editorial-portrait-06f5ee.webp",
    alt: "Woman with shoulder-length dark brown hair wearing a black blazer and white collared shirt, holding magazines, notebooks, and a camera against a bright yellow background.",
  },
  {
    name: "Lia Haberman",
    role: "Author @ ICYMI",
    image: "1793390363-professional-lavender-studio-headshot-9c5c98.webp",
    alt: "Woman with long blonde hair and black-framed glasses, wearing a gray sweater and layered gold necklaces against a pastel purple background.",
  },
];

/** People who spoke at earlier events, in a row */
export const SpeakerCarousel = () => (
  <div className="my-fluid-xl">
    <Carousel
      trackClassName="py-3"
      header={
        <CarouselHeader>
          <h2 className="heading-lg text-forest-500">Past speakers</h2>
        </CarouselHeader>
      }
    >
      {speakers.map(({ name, role, image, alt }) => (
        <article
          key={name}
          className="c-speaker relative isolate flex! h-full flex-col gap-fluid-sm rounded-lg p-fluid-md before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-lg before:bg-white before:content-[''] max-md:gap-fluid-md max-md:p-unit-md"
          data-carousel-slide=""
        >
          <div className="c-speaker_media aspect-square origin-center overflow-hidden rounded-md">
            <Media image={getImage(image, { alt })} sizes="(min-width: 1000px) 40vw, 85vw" className="size-full" />
          </div>
          <div className="flex flex-col gap-fluid-xs">
            <h3 className="heading-md text-forest-500">{name}</h3>
            <p className="text-md text-forest-300">{role}</p>
          </div>
        </article>
      ))}
    </Carousel>
  </div>
);
