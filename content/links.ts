import type { LinkData } from "@/lib/page-content";
import { site } from "./site";

const digits = (number: string) => number.replace(/\D/g, "");

/** Opens a WhatsApp chat with a first message already typed. Empty while content/site.ts has no number. */
export const whatsappLink = (message = `Hi ${site.name}, I would like to discuss a project.`) =>
  site.contact.whatsapp ? `https://wa.me/${digits(site.contact.whatsapp)}?text=${encodeURIComponent(message)}` : "";

export const phoneLink = site.contact.phone && `tel:${site.contact.phone.replace(/[^+\d]/g, "")}`;

/** Buttons that come back on many pages. The first one leads to WhatsApp, or to the contact page while there is no number. */
export const getStarted: LinkData = { href: whatsappLink() || "/get-in-touch", label: "Discuss Your Project" };
/** The portfolio, with a category from content/portfolio.ts already chosen */
export const viewPortfolio = (category?: string): LinkData => ({ href: category ? `/portfolio?category=${category}` : "/portfolio", label: "See Portfolio" });
export const viewPricing: LinkData = { href: "/pricing", label: "See Pricing" };
export const allServices: LinkData = { href: "/services", label: "All Services" };
