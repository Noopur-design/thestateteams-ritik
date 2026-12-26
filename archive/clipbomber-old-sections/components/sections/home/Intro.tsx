import { site } from "@/content/site";

/** What the company is, in one paragraph */
export const Intro = () => (
  <div className="container-sm mt-fluid-2xl mb-fluid-3xl text-center">
    <p className="heading-xl mx-auto max-w-[24ch] text-pretty">
      Not another editor to manage. {site.name} is a production partner that turns your long videos into a steady supply of{" "}
      <span className="whitespace-nowrap">short-form</span> clips, every month.
    </p>
  </div>
);
