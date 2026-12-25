import { LogoRail } from "@/components/sections/LogoRail";

/** A short line above moving customer logos */
export const LogosWithTitle = ({ title, ids }: { title: string; ids: string[] }) => (
  <section className="my-fluid-3xl flex flex-col gap-fluid-lg">
    <h2 className="text-lg container-sm mx-auto text-center text-balance text-forest-500 max-sm:max-w-[28ch] sm:max-w-[48ch]">{title}</h2>
    <LogoRail ids={ids} />
  </section>
);
