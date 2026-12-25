import type { ImageData, Testimonial } from "@/lib/types";

/**
 * TODO: the logos of real clients, with their permission.
 * While this list is empty, the moving row on the home page shows the kinds of video we work with and the platforms they go to.
 *
 *   { name: "Client name", industry: "Podcast network", logo: { src: "/assets/clients/name.png", alt: "", width: 200, height: 200 } }
 */
export const clients: { name: string; industry?: string; logo: ImageData }[] = [];

/**
 * TODO: quotes from real clients, with their permission. While this list is empty, the home page shows empty cards in their place.
 * To hide that section until then, set `showClientQuotes` below to false.
 *
 *   {
 *     quote: "What they said about working with us.",
 *     name: "First and last name",
 *     role: "Job title, Company",
 *     photo: { src: "/assets/clients/name.jpg", alt: "", width: 200, height: 200 },
 *   }
 */
export const testimonials: Testimonial[] = [];

export const showClientQuotes = true;
