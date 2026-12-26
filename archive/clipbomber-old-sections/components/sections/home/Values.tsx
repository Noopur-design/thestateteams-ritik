import clsx from "clsx";
import { Blocks, Handshake, PackageCheck, ScanSearch, TrendingUp } from "lucide-react";
import type { Icon } from "@/lib/page-content";

const values: { title: string; text: string; icon: Icon; color: string }[] = [
  {
    title: "Scale Content Production",
    text: "Go from a few clips to hundreds a month, without hiring or managing more editors.",
    icon: TrendingUp,
    color: "bg-lavender",
  },
  {
    title: "Consistent Editing Quality",
    text: "The same care for cuts, captions and framing in every batch, whichever recording it comes from.",
    icon: Blocks,
    color: "bg-gold",
  },
  {
    title: "AI-Assisted Clip Discovery",
    text: "Transcripts show us where the strong moments may be, so good material does not stay buried.",
    icon: ScanSearch,
    color: "bg-aqua",
  },
  {
    title: "One Production Partner",
    text: "Discovery, editing, captions, audio and delivery, all from one team.",
    icon: Handshake,
    color: "bg-pink",
  },
  {
    title: "Built for High-Volume Delivery",
    text: "Monthly plans from 100 clips, delivered in scheduled batches.",
    icon: PackageCheck,
    color: "bg-slate",
  },
];

/** Why teams work with us: two wide cards and three smaller ones */
export const Values = () => (
  <section className="container-sm">
    <h2 className="heading-xl mb-fluid-xl max-w-[22ch] text-pretty text-forest-500">One partner instead of a list of freelancers.</h2>
    <ul className="grid list-none grid-cols-1 gap-gutter p-0 sm:grid-cols-6">
      {values.map(({ title, text, icon: Icon, color }, i) => (
        <li
          key={title}
          className={clsx(
            "flex flex-col justify-between gap-fluid-2xl rounded-lg bg-white p-fluid-md max-md:gap-fluid-lg",
            i < 2 ? "sm:col-span-3" : "sm:max-md:col-span-3 md:col-span-2",
            i === 4 && "sm:max-md:col-span-6",
          )}
        >
          <div className={clsx("flex size-15 items-center justify-center rounded-md text-forest-500", color)}>
            <Icon className="size-[1.4875rem]" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-fluid-xs">
            <h3 className="heading-md text-pretty text-forest-500">{title}</h3>
            <p className="heading-xs max-w-[40ch] text-pretty text-forest-300">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);
