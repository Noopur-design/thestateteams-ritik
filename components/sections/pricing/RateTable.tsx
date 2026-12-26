import { SectionTitle } from "@/components/ui/SectionTitle";
import { clipTiers, deliveryModes, extrasNote, monthlySaving, monthlyTotal, rupees } from "@/content/pricing";

/** Both delivery speeds next to each other */
export const RateTable = () => (
  <section className="container-sm my-section">
    <SectionTitle>Compare both *speeds*.</SectionTitle>
    <table className="w-full table-fixed border-collapse text-left max-sm:block">
      <thead className="max-sm:block">
        <tr className="text-md text-ink-300 max-sm:grid max-sm:grid-cols-4">
          <th scope="col" className="w-[24%] pb-4 font-medium max-sm:hidden">
            Clips a month
          </th>
          {clipTiers.map((clips) => (
            <th key={clips} scope="col" className="pb-4 font-medium">
              {clips}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-sm:block">
        {deliveryModes.map(({ id, name, tiers }) => (
          <tr key={id} className="border-t border-ink-500/15 max-sm:grid max-sm:grid-cols-4">
            <th scope="row" className="py-fluid-sm pr-4 align-top font-normal max-sm:col-span-4 max-sm:pb-3">
              <span className="heading-sm block leading-tight font-semibold">{name}</span>
            </th>
            {tiers.map((tier) => (
              <td key={tier.clips} className="py-fluid-sm align-top max-sm:pt-0">
                <span className="block text-[clamp(0.9375rem,0.55rem+1.5vw,1.875rem)] leading-tight font-semibold tracking-[-0.03em] tabular-nums">
                  {rupees(monthlyTotal(tier))}
                </span>
                <span className="text-sm mt-1 block font-normal text-ink-300">{rupees(tier.pricePerClip)} each</span>
                <span className="text-sm mt-0.5 block font-normal text-ink-300">in {tier.days} days</span>
              </td>
            ))}
          </tr>
        ))}
        <tr className="border-t border-ink-500/15 max-sm:grid max-sm:grid-cols-4">
          <th scope="row" className="py-fluid-sm pr-4 align-top font-normal max-sm:col-span-4 max-sm:pb-3">
            <span className="heading-sm block leading-tight font-semibold max-sm:inline">You save</span>{" "}
            <span className="text-md text-ink-300">against the {clipTiers[0]}-clip price</span>
          </th>
          {deliveryModes[0].tiers.map((tier) => (
            <td key={tier.clips} className="py-fluid-sm align-top max-sm:pt-0">
              {monthlySaving(tier) ? (
                <>
                  <span className="block text-[clamp(0.9375rem,0.55rem+1.5vw,1.875rem)] leading-tight font-semibold tracking-[-0.03em] text-accent-deep tabular-nums">
                    {rupees(monthlySaving(tier))}
                  </span>
                  <span className="text-sm mt-1 block font-normal text-ink-300">a month</span>
                </>
              ) : (
                <span className="text-ink-300">
                  <span aria-hidden="true">–</span>
                  <span className="sr-only">Nothing</span>
                </span>
              )}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
    <p className="text-md border-t border-ink-500/15 pt-fluid-sm leading-[1.4] text-pretty text-ink-300">All prices are per month and in Indian rupees. {extrasNote}</p>
  </section>
);
