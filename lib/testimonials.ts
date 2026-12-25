import "server-only";
import testimonials from "@/content/testimonials.json";
import { getImage } from "./images";
import type { Testimonial } from "./types";

type Entry = Omit<Testimonial, "photo" | "logo"> & Partial<Record<"photo" | "logo", { file: string; alt?: string }>>;

/** Customer quotes from content/testimonials.json, in the order of the given names */
export const getTestimonials = (ids: string[]): Testimonial[] =>
  ids.map((id) => {
    const entry = (testimonials as Record<string, Entry>)[id];
    if (!entry) throw new Error(`"${id}" is not in content/testimonials.json`);
    const { photo, logo, ...rest } = entry;
    return {
      ...rest,
      photo: photo && getImage(photo.file, photo),
      logo: logo && getImage(logo.file, { alt: logo.alt, blur: false }), // logos are see-through
    };
  });

/** The quotes shown on most product and solution pages */
export const defaultTestimonials = [
  "gemma-donahoe",
  "angela-leaf",
  "sarah-morse",
  "chas-truslow",
  "adena-jones",
  "julia-stern",
  "daniel-venn",
  "jason-miller",
  "christine-thuruthiyil",
  "jacqui-morgan",
];
