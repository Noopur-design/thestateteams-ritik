import { newId, today } from "@/components/admin/ui";
import type { Client, Lead, LeadStatus } from "@/lib/admin/types";
import { isTrialChoice } from "@/lib/cms/pricing";
import { emailIn, phoneIn } from "./contact";
import { emptyClient, shortDate } from "./papers";

export const leadStates: { value: LeadStatus; label: string; tone: "plain" | "good" | "warn" | "bad" | "dark" }[] = [
  { value: "new", label: "New", tone: "dark" },
  { value: "talking", label: "Talking", tone: "warn" },
  { value: "quoted", label: "Quoted", tone: "warn" },
  { value: "won", label: "Won", tone: "good" },
  { value: "lost", label: "Lost", tone: "plain" },
];
export const sources = ["Website form", "WhatsApp", "Phone call", "Instagram", "Email", "Recommendation", "Other"];

export const emptyLead = (): Lead => ({
  id: newId(),
  name: "",
  contact: "",
  records: "",
  clips: "",
  delivery: "",
  message: "",
  status: "new",
  source: "WhatsApp",
  notes: "",
  createdAt: new Date().toISOString(),
});

/** Won and lost ones need no reminder */
export const isWaiting = ({ status }: Lead) => status !== "won" && status !== "lost";
/** Somebody to get back to today, or already before */
export const isFollowUpDue = (lead: Lead) => !!lead.followUp && isWaiting(lead) && lead.followUp <= today();
export const followUpText = ({ followUp = "" }: Lead) =>
  followUp === today() ? "Follow up today" : followUp < today() ? `Follow-up was due ${shortDate(followUp)}` : `Follow up ${shortDate(followUp)}`;

/** A client with everything that the enquiry says about them */
export const clientFromLead = (lead: Lead): Client => ({
  ...emptyClient(),
  id: newId(),
  name: lead.name,
  phone: phoneIn(lead.contact),
  email: emailIn(lead.contact),
  notes: [
    lead.records && `Records: ${lead.records}`,
    lead.clips && (isTrialChoice(lead.clips) ? lead.clips : `Clips a month: ${lead.clips}`),
    lead.delivery && `Delivery: ${lead.delivery}`,
    lead.message,
    lead.notes,
  ]
    .filter(Boolean)
    .join("\n"),
  createdAt: new Date().toISOString(),
  ...(lead.isExample && { isExample: true }),
});

/** The first message to somebody who asked us something */
export const firstMessage = ({ name, records, clips }: Lead, us: string) =>
  [
    `Hi${name ? ` ${name}` : ""}, this is ${us}. Thank you for your enquiry${isTrialChoice(clips) ? " about the trial" : /\d/.test(clips) ? ` about ${clips} a month` : ""}.`,
    // Not the answer "A mix, or something else" of the form
    records && !records.startsWith("A mix") && `You record: ${records}.`,
    `Can you send us a link to one of your videos? Then we can ${isTrialChoice(clips) ? "start" : "tell you which plan fits"}.`,
  ]
    .filter(Boolean)
    .join(" ");
