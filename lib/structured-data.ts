import { site as company } from "@/content/site";
import { clipsOf, daysOf, monthlyTotal, type Speed } from "./cms/pricing";
import type { Post, SiteDoc } from "./cms/types";
import type { Service } from "./page-content";

/**
 * Facts about us in the form that search engines read, see https://schema.org. They come from the same place as the pages, so they
 * never say something else. The examples in content/site.ts are left out.
 */
const absolute = (path: string) => new URL(path, company.url).href;
const provider = () => ({ "@id": absolute("/#organization") });

/** On every page: who we are */
export const organization = ({ name, description, contact, social }: SiteDoc) => ({
  "@type": "Organization",
  ...provider(),
  name,
  url: absolute("/"),
  logo: absolute(company.touchIcon),
  image: absolute(company.sharePicture.url),
  description,
  areaServed: "IN",
  ...(contact.phone && { telephone: contact.phone.replaceAll(" ", "") }),
  ...(contact.email && { email: contact.email }),
  ...(contact.address && { address: contact.address }),
  ...(Object.values(social).some(Boolean) && { sameAs: Object.values(social).filter(Boolean) }),
});

export const website = ({ name }: SiteDoc) => ({ "@type": "WebSite", name, url: absolute("/"), publisher: provider() });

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

export const article = ({ name }: SiteDoc, { slug, title, description, date }: Post) => ({
  "@type": "BlogPosting",
  headline: title,
  description,
  datePublished: date,
  url: absolute(`/blog/${slug}`),
  inLanguage: "en-IN",
  author: { "@type": "Organization", name, url: absolute("/") },
  publisher: provider(),
});

/** The trial, and every plan with its price a month */
export const plans = ({ pricing, services }: SiteDoc) => ({
  "@type": "Service",
  name: "Video clipping",
  description: `Monthly plans for ${services
    .filter(({ isHidden }) => !isHidden)
    .map(({ recordings }) => recordings)
    .join(", ")}.`,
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
