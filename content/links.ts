import type { LinkData } from "@/lib/page-content";
import { hasContactDetails } from "./site";

/** Buttons that come back on many pages */
export const getStarted: LinkData = { href: "/get-in-touch", label: "Discuss Your Project" };
export const viewPricing: LinkData = { href: "/pricing", label: "View Pricing" };
export const contactTeam: LinkData = { href: hasContactDetails ? "/get-in-touch#contact-details" : "/get-in-touch", label: "Contact Our Team" };
export const allServices: LinkData = { href: "/services", label: "All Services" };
