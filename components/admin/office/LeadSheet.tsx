"use client";

import { FileText, MessageCircle, Phone, Trash2, UserPlus, UserRound } from "lucide-react";
import { useId, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, moment, Select, Sheet, Tabs, TextArea, TextInput, today } from "@/components/admin/ui";
import type { Lead } from "@/lib/admin/types";
import { trialChoice } from "@/lib/cms/pricing";
import { callLink, chatLink, clientOfLead, fullNumber } from "./contact";
import { clientFromLead, emptyLead, firstMessage, followUpText, isFollowUpDue, leadStates, sources } from "./leads";
import { Notice } from "./parts";

function LeadFields({ value, onChange, error }: { value: Lead; onChange: (part: Partial<Lead>) => void; error?: string }) {
  const { isLive, site } = useAdmin();
  const { categories, pricing } = site;
  const id = useId();
  const field = (key: "name" | "contact" | "records" | "clips" | "delivery" | "message" | "notes") => ({
    value: value[key],
    onChange: (text: string) => onChange({ [key]: text }),
  });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextInput label="Name" autoComplete="off" error={error} {...field("name")} />
      <TextInput label="Phone or email" autoComplete="off" hint="A number gives you the buttons for WhatsApp and calls." {...field("contact")} />
      <TextInput label="What they record" autoComplete="off" list={`${id}-records`} {...field("records")} />
      <TextInput label="Clips a month" autoComplete="off" list={`${id}-clips`} {...field("clips")} />
      <TextInput label="Delivery" autoComplete="off" {...field("delivery")} />
      <Select
        label="Came from"
        value={value.source}
        onChange={(source) => onChange({ source })}
        options={[...new Set([...sources, value.source])].map((name) => ({ value: name, label: name }))}
      />
      <TextArea label="Their message" className="sm:col-span-2" {...field("message")} />
      <TextArea label="Your notes" className="sm:col-span-2" hint={isLive ? "Only your team sees these." : "Only you see these."} {...field("notes")} />
      <div className="flex flex-wrap items-end gap-2 sm:col-span-2">
        <TextInput
          label="Get back to them on"
          type="date"
          className="grow sm:max-w-56"
          value={value.followUp ?? ""}
          onChange={(followUp) => onChange({ followUp: followUp || undefined })}
        />
        <Btn onClick={() => onChange({ followUp: today(1) })}>Tomorrow</Btn>
        <Btn onClick={() => onChange({ followUp: today(7) })}>In a week</Btn>
        {value.followUp && <Btn onClick={() => onChange({ followUp: undefined })}>No date</Btn>}
      </div>
      <datalist id={`${id}-records`}>
        {categories.map(({ name }) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <datalist id={`${id}-clips`}>
        {pricing.trial.isOn && <option value={trialChoice(pricing.trial)} />}
        {pricing.plans.map(({ clips }) => (
          <option key={clips} value={`${clips} clips`} />
        ))}
      </datalist>
    </div>
  );
}

/** Adds an enquiry by hand, e.g. one that came through WhatsApp */
export function NewLeadSheet({ onClose }: { onClose: () => void }) {
  const { changeOffice, toast, me } = useAdmin();
  const [lead, setLead] = useState(emptyLead);
  const [isTried, setTried] = useState(false);
  const add = () => {
    if (!lead.name.trim()) return setTried(true);
    void changeOffice("leads", (now) => [lead, ...now], "Added an enquiry");
    if (me.role !== "viewer") toast("Enquiry added.");
    onClose();
  };
  return (
    <Sheet
      title="Add an enquiry"
      isOpen
      onClose={onClose}
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn tone="main" onClick={add}>
            Add enquiry
          </Btn>
        </>
      }
    >
      <LeadFields value={lead} onChange={(part) => setLead({ ...lead, ...part })} error={isTried && !lead.name.trim() ? "Fill in a name." : undefined} />
    </Sheet>
  );
}

/** One enquiry. What is typed here is saved at once. */
export function LeadSheet({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const { office, changeOffice, confirm, toast, site, me } = useAdmin();
  const [firstName] = useState(lead.name || "somebody without a name");
  const client = clientOfLead(lead, office.clients);
  const hasNumber = !!fullNumber(lead.contact);
  const isViewer = me.role === "viewer";
  const change = (part: Partial<Lead>, note = "Changed an enquiry") =>
    void changeOffice("leads", (now) => now.map((entry) => (entry.id === lead.id ? { ...entry, ...part } : entry)), note);

  const makeClient = () => {
    const made = clientFromLead(lead);
    const note = "Made a client from an enquiry";
    void changeOffice("clients", (now) => [...now, made], note);
    void changeOffice("leads", (now) => now.map((entry) => (entry.id === lead.id ? { ...entry, clientId: made.id } : entry)), note);
    if (!isViewer) toast(`${lead.name} is now in your clients.`);
  };
  const remove = async () => {
    const yes = await confirm({
      title: "Delete this enquiry?",
      text: `Everything about the enquiry of ${firstName} is deleted, also your notes. This cannot be undone.`,
      action: "Delete",
      isDangerous: true,
    });
    if (!yes) return;
    void changeOffice("leads", (now) => now.filter(({ id }) => id !== lead.id), "Deleted an enquiry");
    if (!isViewer) toast("Enquiry deleted.");
    onClose();
  };

  return (
    <Sheet
      title={lead.name || "No name"}
      isOpen
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Btn tone="warn" icon={Trash2} className="mr-auto" onClick={remove}>
            Delete
          </Btn>
          <Btn tone="main" onClick={onClose}>
            Done
          </Btn>
        </>
      }
    >
      <div className="grid gap-5">
        <p className="text-[0.875rem] text-ink-300">
          {lead.source}, {moment(lead.createdAt)}. What you type here is saved at once.
        </p>
        <Tabs
          label="Status"
          value={lead.status}
          onChange={(status) => change({ status }, `Set an enquiry to "${leadStates.find(({ value }) => value === status)?.label}"`)}
          items={leadStates}
        />
        {isFollowUpDue(lead) && <Notice>{followUpText(lead)}.</Notice>}
        {lead.source === "Website form" && !lead.contact.trim() && (
          <Notice>
            The form opened WhatsApp and did not ask for a number. Look for a message with this name in WhatsApp and copy the number here. If there is none, the
            person did not press send.
          </Notice>
        )}
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            {hasNumber && (
              <>
                <BtnLink href={chatLink(lead.contact, firstMessage(lead, site.name))} target="_blank" tone="accent" icon={MessageCircle}>
                  WhatsApp
                </BtnLink>
                <BtnLink href={callLink(lead.contact)} icon={Phone}>
                  Call
                </BtnLink>
              </>
            )}
            {client ? (
              <BtnLink href={`/admin/clients?open=${client.id}`} icon={UserRound}>
                Open the client
              </BtnLink>
            ) : (
              <Btn icon={UserPlus} onClick={makeClient}>
                Make a client
              </Btn>
            )}
            <BtnLink href={`/admin/quotations/new?lead=${lead.id}`} icon={FileText}>
              Write a quotation
            </BtnLink>
          </div>
          {hasNumber && lead.isExample && (
            <p className="text-[0.8125rem] leading-snug text-ink-300">
              This is an example with an invented number, so WhatsApp and calls will not find anybody.
            </p>
          )}
        </div>
        <LeadFields value={lead} onChange={change} error={lead.name.trim() ? undefined : "Fill in a name."} />
      </div>
    </Sheet>
  );
}
