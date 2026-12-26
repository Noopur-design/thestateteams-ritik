import { readWorkspace, writeWorkspace } from "@/lib/cms/workspace";
import type { Lead } from "./types";

const REPEAT = 10 * 60_000;

/** Puts a sent contact form into the enquiries of the demo. A database would do this on the server, for every visitor. */
export async function addLead(values: Record<string, string>) {
  const workspace = await readWorkspace();
  if (!workspace) return;
  const { office, log } = workspace;
  const now = new Date();
  const answers = {
    name: values.name ?? "",
    contact: [values.phone, values.email].filter(Boolean).join(", "),
    records: values.contentType ?? "",
    clips: values.clipsPerMonth ?? "",
    delivery: values.delivery ?? "",
    message: values.message ?? "",
  };
  // Somebody who presses the button twice asks only once
  const isRepeat = office.leads.some(
    (lead) => now.getTime() - Date.parse(lead.createdAt) < REPEAT && Object.entries(answers).every(([key, value]) => lead[key as keyof Lead] === value),
  );
  if (isRepeat) return;
  const lead: Lead = { ...answers, id: crypto.randomUUID(), status: "new", source: "Website form", notes: "", createdAt: now.toISOString() };
  await writeWorkspace({
    ...workspace,
    office: { ...office, leads: [lead, ...office.leads] },
    log: [{ id: crypto.randomUUID(), at: lead.createdAt, by: "Website", text: `Enquiry of ${lead.name} through the contact form` }, ...log],
  });
}
