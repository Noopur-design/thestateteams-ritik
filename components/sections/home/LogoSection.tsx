import { LogoRail } from "@/components/sections/LogoRail";

const customers = [
  "new-york-knicks",
  "mlb",
  "amazon",
  "chime",
  "dallas-cowboys",
  "golden-state-warriors",
  "kroger",
  "mls",
  "usaa",
  "western-digital",
  "arsenal",
  "nascar",
  "fanatics",
  "wilson",
  "university-of-michigan",
  "morningstar",
  "the-athletic",
  "nbc-sports",
  "ea",
  "burton",
  "sinclair-inc",
  "coreweave",
  "atlassian",
  "sphere-entertainment",
];

/** The logos of customers */
export const LogoSection = () => (
  <section className="mt-fluid-3xl flex flex-col gap-fluid-lg">
    <h2 className="text-lg container-sm mx-auto text-center text-balance text-forest-500 max-sm:max-w-[28ch] sm:max-w-[48ch]">
      Trusted by marketing teams at 400+ brands, publishers, agencies, and sports organizations.
    </h2>
    <LogoRail ids={customers} />
  </section>
);
