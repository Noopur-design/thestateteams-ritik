import { isConfirmed, privacy, refunds, terms } from "@/content/legal";
import type { Workspace } from "@/lib/admin/types";
import type { SiteDoc } from "@/lib/cms/types";
import type { Area } from "@/components/admin/navigation";
import { countExamples } from "./examples";

export type Point = { title: string; text: string; action: string; href: string; area: Area; isDone: boolean };

const EXAMPLES = "Remove the example entries";
/** What still has to be done before the site can meet its visitors, worked out from the data */
export function checklistOf(site: SiteDoc, { office, team }: Workspace, isLive: boolean): Point[] {
  const { contact, social } = site;
  const { business } = office;
  const missing = [
    !business.address && "address",
    !business.state && "state",
    !(business.accountNumber && business.ifsc) && !business.upiId && "bank account or UPI ID",
    !business.signatory && "name for the signature",
  ].filter(Boolean);
  const withoutText = site.media.filter(({ kind, alt }) => kind !== "image" && !alt?.trim()).length;
  const examples = countExamples({ office, team });
  const points: Point[] = [
    {
      title: "Add your email address",
      text: `The website shows the example ${site.examples.email}.`,
      action: "Add it",
      href: "/admin/settings",
      area: "system",
      isDone: !!contact.email,
    },
    {
      title: "Add the address of your office",
      text: "The footer shows an example address.",
      action: "Add it",
      href: "/admin/settings",
      area: "system",
      isDone: !!contact.address,
    },
    {
      title: "Link your social profiles",
      text: "There is no link to Instagram, YouTube or LinkedIn yet.",
      action: "Add them",
      href: "/admin/settings?tab=social",
      area: "system",
      isDone: Object.values(social).some(Boolean),
    },
    {
      title: "Fill in your details for invoices",
      text: `Missing: ${missing.join(", ")}.`,
      action: "Fill them in",
      href: "/admin/settings?tab=invoices",
      area: "system",
      isDone: !missing.length,
    },
    {
      title: "Describe your videos",
      text: `${withoutText === 1 ? "One video has" : `${withoutText} videos have`} no description. Search engines and people who cannot see them need one.`,
      action: "Open uploads",
      href: "/admin/uploads",
      area: "site",
      isDone: !withoutText,
    },
    {
      title: EXAMPLES,
      text: `${examples} enquiries, clients, papers and team members are only examples.`,
      action: "Remove them",
      href: "/admin/history?tab=backup",
      area: "system",
      isDone: !examples,
    },
    {
      title: "Read the terms, the refund policy and the privacy policy",
      text: "The rules in them are a proposal, for example what a client gets back after cancelling. Say what should be different, and let a lawyer check them.",
      action: "Read them",
      href: "/refund-policy",
      area: "site",
      isDone: isConfirmed && !privacy.isDraft && !terms.isDraft && !refunds.isDraft,
    },
    {
      title: "Let search engines in",
      text: "They are asked to stay away. Do this last, when everything else is ready.",
      action: "Open search results",
      href: "/admin/search",
      area: "site",
      isDone: site.isSearchable,
    },
  ];
  // Only the demo starts with examples
  return isLive ? points.filter(({ title }) => title !== EXAMPLES) : points;
}
