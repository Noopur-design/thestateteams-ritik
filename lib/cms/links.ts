import type { LinkData } from "@/lib/page-content";
import { clipsOf, daysOf, rupees } from "./pricing";
import type { SiteDoc } from "./types";

const digits = (number: string) => number.replace(/\D/g, "");

/** The links and buttons that come back on many pages */
export function linksOf({ name, contact, text, pricing }: Pick<SiteDoc, "name" | "contact" | "text" | "pricing">) {
  /** Opens a WhatsApp chat with a first message already typed. Empty while there is no number. */
  const whatsappLink = (message = `Hi ${name}, I would like to discuss a project.`) =>
    contact.whatsapp ? `https://wa.me/${digits(contact.whatsapp)}?text=${encodeURIComponent(message)}` : "";
  const link = (href: string, key: string): LinkData => ({ href, label: text[key] });
  return {
    whatsappLink,
    phoneLink: contact.phone && `tel:${contact.phone.replace(/[^+\d]/g, "")}`,
    /** Leads to WhatsApp, or to the contact page while there is no number */
    getStarted: link(whatsappLink() || "/get-in-touch", "button.start"),
    viewPricing: link("/pricing", "button.pricing"),
    allServices: link("/services", "button.services"),
    /** The portfolio, with a category already chosen */
    viewPortfolio: (category?: string) => link(category ? `/portfolio?category=${category}` : "/portfolio", "button.portfolio"),
    /** A chat that names the plan and the delivery time, or the contact form with both choices made */
    planLink: (clips: number, speed: 0 | 1) => {
      const days = pricing.plans.find((plan) => plan.clips === clips)?.days[speed];
      return (
        whatsappLink(`Hi ${name}, I am interested in ${clips} clips a month, delivered within ${daysOf(days ?? 0)} (${pricing.speeds[speed]}).`) ||
        `/get-in-touch?plan=${clips}&delivery=${speed}`
      );
    },
    trialLink:
      whatsappLink(`Hi ${name}, I would like to try you with ${clipsOf(pricing.trial.clips)} for ${rupees(pricing.trial.price)}.`) ||
      "/get-in-touch?plan=trial",
    customPlanLink: whatsappLink(`Hi ${name}, I need more than ${pricing.plans.at(-1)?.clips} clips a month.`) || "/get-in-touch?plan=custom",
  };
}
