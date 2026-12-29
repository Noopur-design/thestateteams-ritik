import { monthlyTotal, rupees } from "@/lib/cms/pricing";
import { pricing } from "./pricing";
import { services } from "./services";
import { site } from "./site";

const smallest = pricing.plans[0];
const largest = pricing.plans[pricing.plans.length - 1];

/** Titles and descriptions in search results and link previews, by address */
export const seo: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Video Clipping Service in India",
    description: `We find the best moments in your podcasts, interviews and streams and cut them into vertical clips. Plans start at ${smallest.clips} clips a month, at ${rupees(smallest.prices[0])} each.`,
  },
  "/services": {
    title: "Video Clipping Services in India",
    description:
      "We clip podcasts, talking-head videos, interviews, gaming, lessons, business videos and livestreams into vertical videos for Reels and Shorts.",
  },
  ...Object.fromEntries(services.map(({ slug, searchTitle, description }) => [`/services/${slug}`, { title: searchTitle, description }])),
  "/portfolio": {
    title: "Video Clipping Portfolio by Category",
    description: "Watch vertical clips by category: podcasts, talking-head videos, interviews, gaming, lessons, business videos, livestreams and real estate.",
  },
  "/how-it-works": {
    title: "How Our Video Clipping Works",
    description: "You send a long recording, we find the moments and cut the clips, and you get them in batches. See the four steps and what to send us first.",
  },
  "/pricing": {
    title: `Video Clipping Prices: ${rupees(largest.prices[0])} to ${rupees(smallest.prices[1])} per Clip`,
    description: `Monthly plans for ${smallest.clips} to ${largest.clips} clips. ${smallest.clips} clips cost ${rupees(monthlyTotal(smallest, 0))} within ${smallest.days[0]} days, or ${rupees(monthlyTotal(smallest, 1))} within ${smallest.days[1]}. Try ${pricing.trial.clips} clips for ${rupees(pricing.trial.price)} first.`,
  },
  "/about": {
    title: `About ${site.name}, a Clipping Agency in India`,
    description: "Who we are and how we work: people pick the moments, you pay per clip, and your channel, your voice and your files stay yours.",
  },
  "/blog": {
    title: "Video Clipping Blog: Tips for Short Videos",
    description: "Which moments work as clips, how to record and send your footage, how captions stay readable, and how many clips you need in a month.",
  },
  "/faq": {
    title: "Video Clipping Questions and Answers",
    description: "Answers about how we start, what to send us, who picks the moments, delivery times, revisions, and the prices of our video clipping plans.",
  },
  "/get-in-touch": {
    title: `Contact ${site.name}: WhatsApp, Phone, Email`,
    description: `Message ${site.name} on WhatsApp, call us or write an email. Tell us what you record, and we reply with the plan that fits.`,
  },
};
