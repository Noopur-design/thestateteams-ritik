import { pricing } from "@/content/pricing";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { clipsOf, daysOf, monthlyTotal, type Speed } from "./cms/pricing";
import type { Service } from "./page-content";

/**
 * Facts about us in the form that search engines read, see https://schema.org. They come from content/, so they never say
 * something else than the pages do. The examples in content/site.ts are left out.
 */
const absolute = (path: string) => new URL(path, site.url).href;
const provider = () => ({ "@id": absolute("/#organization") });

/** On every page: who we are */
export const organization = () => ({
  "@type": "Organization",
  ...provider(),
  name: site.name,
  url: absolute("/"),
  logo: absolute(site.touchIcon),
  image: absolute(site.sharePicture.url),
  description: site.description,
  areaServed: "IN",
  ...(site.contact.phone && { telephone: site.contact.phone.replaceAll(" ", "") }),
  ...(site.contact.email && { email: site.contact.email }),
  ...(site.contact.address && { address: site.contact.address }),
  ...(Object.values(site.social).some(Boolean) && { sameAs: Object.values(site.social).filter(Boolean) }),
});

export const website = () => ({ "@type": "WebSite", name: site.name, url: absolute("/"), publisher: provider() });

export const serviceFacts = ({ slug, title, text }: Service) => ({
  "@type": "Service",
  name: title,
  description: text,
  url: absolute(`/services/${slug}`),
  areaServed: "IN",
  provider: provider(),
});

export const breadcrumbs = (...pages: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: pages.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
});

/** The trial, and every plan with its price a month */
export const plans = () => ({
  "@type": "Service",
  name: "Video clipping",
  description: `Monthly plans for ${services.map(({ recordings }) => recordings).join(", ")}.`,
  url: absolute("/pricing"),
  areaServed: "IN",
  provider: provider(),
  offers: [
    ...(pricing.trial.isOn
      ? [{ "@type": "Offer", name: `Trial for new clients, ${clipsOf(pricing.trial.clips)}, paid once`, price: pricing.trial.price, priceCurrency: "INR" }]
      : []),
    ...pricing.speeds.flatMap((name, i) =>
      pricing.plans.map((plan) => ({
        "@type": "Offer",
        name: `${plan.clips} clips a month, ${name} delivery within ${daysOf(plan.days[i])}`,
        priceSpecification: { "@type": "UnitPriceSpecification", price: monthlyTotal(plan, i as Speed), priceCurrency: "INR", unitText: "month" },
      })),
    ),
  ],
});
