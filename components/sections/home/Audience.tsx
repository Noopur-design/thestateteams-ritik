import { LinkTiles } from "@/components/sections/LinkTiles";
import { Button } from "@/components/ui/Button";

const solutions = [
  { href: "/solutions/vertical-video", title: "Vertical Video", image: "1791910958-00-vertical-video-879ef8.webp" },
  { href: "/solutions/paid-social-ads", title: "Paid Social Ads", image: "1791904871-00-paid-social-ads-5a37b0.webp" },
  {
    href: "/solutions/podcast-interview-webinar-clips",
    title: "Podcast, Interview & Webinar Clips",
    image: "1791988968-00-podcast-interview-webinar-clips-b79b7b.webp",
  },
  { href: "/solutions/real-time-content", title: "Real-Time Content", image: "1792621973-real-time-vanity-fair-dark-631a06.webp" },
  { href: "/solutions/branded-social-graphics", title: "Branded Social Graphics", image: "1793642226-01-connected-carousel-hero-9f1b44.webp" },
];

/** Links to the solutions for different kinds of teams */
export const Audience = () => (
  <LinkTiles
    title="For every team that makes content: marketing, social, design, and the people who run the events."
    action={
      <Button href="/solutions" variant="white">
        All Solutions
      </Button>
    }
    links={solutions}
  />
);
