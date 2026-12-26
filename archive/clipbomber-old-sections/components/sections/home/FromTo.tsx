import { Music2, ThumbsUp } from "lucide-react";
import { InstagramIcon, YouTubeIcon } from "@/components/icons/social";
import { LogoRail, type RailItem } from "@/components/sections/LogoRail";
import { Media } from "@/components/ui/Media";
import { clients } from "@/content/clients";
import { services } from "@/content/services";
import type { Icon } from "@/lib/page-content";

const platforms: { name: string; Icon: Icon; color: string }[] = [
  { name: "Instagram Reels", Icon: InstagramIcon, color: "bg-lavender" },
  { name: "YouTube Shorts", Icon: YouTubeIcon, color: "bg-orange" },
  { name: "TikTok", Icon: Music2, color: "bg-aqua" },
  { name: "Facebook Reels", Icon: ThumbsUp, color: "bg-bolt" },
];

const picture = (Icon: Icon, className: string) => (
  <div className={`flex size-full items-center justify-center ${className}`}>
    <Icon className="size-7" strokeWidth={1.75} aria-hidden="true" />
  </div>
);

/** What goes in and what comes out: after every two kinds of recordings comes a platform */
const items: RailItem[] = services.flatMap(({ title, icon }, i) => {
  const source = { name: title.replace(/ (Content )?Clipping$/, ""), text: "Long-form in", picture: picture(icon, "bg-neutral-500 text-forest-500") };
  const platform = i % 2 === 1 || i === services.length - 1 ? platforms[Math.floor(i / 2)] : undefined;
  return platform ? [source, { name: platform.name, text: "Short-form out", picture: picture(platform.Icon, `${platform.color} text-forest-500`) }] : [source];
});

const logos: RailItem[] = clients.map(({ name, industry, logo }) => ({
  name,
  text: industry,
  picture: <Media image={logo} sizes="64px" className="size-full" imageClassName="object-contain!" />,
}));

/** A moving row with the logos of clients or, until content/clients.ts has any, with what we clip and where it goes */
export const FromTo = () => (
  <section className="mt-fluid-3xl flex flex-col gap-fluid-lg">
    <h2 className="text-lg container-sm mx-auto text-center text-balance text-forest-500 max-sm:max-w-[28ch] sm:max-w-[48ch]">
      {logos.length ? "Some of the teams we produce clips for." : "From long recordings to Reels, Shorts, TikTok and every other vertical feed."}
    </h2>
    <LogoRail items={logos.length ? logos : items} />
  </section>
);
