"use client";

import clsx from "clsx";
import { Clapperboard, FileText, Power, ReceiptIndianRupee, Tags, Upload, type LucideIcon } from "lucide-react";
import NextLink from "next/link";
import { useMemo } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { canOpen, type Area } from "@/components/admin/navigation";
import { Btn, BtnLink, moment, Page, Panel, Stat } from "@/components/admin/ui";
import { money } from "@/lib/admin/money";
import { withChanges } from "@/lib/cms/defaults";
import { ChangeList } from "./ChangeList";
import { BeforeLive } from "./BeforeLive";
import { openInvoices, openQuotations } from "./invoices";
import { changesBetween } from "./parts";

export function DashboardPage() {
  return (
    <Page title="Dashboard">
      <div className="grid gap-5 md:grid-cols-2">
        <SiteState />
        <Unpublished />
      </div>
      <QuickActions />
      <Numbers />
      <BeforeLive />
      <Latest />
      <p className="max-w-[68ch] px-1 text-[0.875rem] leading-normal text-pretty text-ink-300">
        This panel does not count visitors. For that, the website has to be connected to an analytics service.
      </p>
    </Page>
  );
}

/** Parts of the panel that this account may not open are left out */
const useMayOpen = () => {
  const { me } = useAdmin();
  return (area: Area) => canOpen(me.role, area);
};

function SiteState() {
  const { isLive, workspace, saving } = useAdmin();
  const mayOpen = useMayOpen();
  const isOff = withChanges(workspace.live).switches.isOffline;
  return (
    <section
      aria-label="State of the website"
      className={clsx("flex flex-col justify-between gap-5 rounded-[20px] p-5 sm:p-6", isOff ? "bg-[#b42318] text-white" : "bg-ink-500 text-white")}
    >
      <div className="flex items-center gap-4">
        <span className={clsx("flex size-12 shrink-0 items-center justify-center rounded-full", isOff ? "bg-white text-[#b42318]" : "bg-accent text-ink-500")}>
          <Power className="size-6" strokeWidth={2.25} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-[1.375rem] leading-tight font-bold tracking-[-0.03em]">
            {saving?.isSwitching ? "A switch is on its way …" : isOff ? "The website is off" : "The website is on"}
          </h2>
          <p className="mt-0.5 text-[0.9375rem] leading-snug text-white/80">
            {!isOff ? "Visitors see all pages." : isLive ? "Visitors see only your message." : "In this browser, visitors see only your message."}
          </p>
        </div>
      </div>
      {mayOpen("system") && (
        <BtnLink href="/admin/kill-switch" tone={isOff ? "accent" : "outline"} className="self-start">
          {isOff ? "Switch it on again" : "Open the kill switch"}
        </BtnLink>
      )}
    </section>
  );
}

function Unpublished() {
  const { workspace, publish, me, saving } = useAdmin();
  const changes = useMemo(() => changesBetween(workspace.live, workspace.draft), [workspace.live, workspace.draft]);
  return (
    <Panel
      title={changes.length || saving?.isPublishing ? "Not published yet" : "Everything is published"}
      text={
        changes.length ? "These changes are saved, but not on the website." : "What you change is saved at once. It shows on the website after you publish it."
      }
      actions={
        changes.length > 0 && me.role !== "viewer" ? (
          <Btn tone="accent" size="sm" className="min-h-10" onClick={() => publish()}>
            Publish changes
          </Btn>
        ) : undefined
      }
    >
      {changes.length > 0 ? (
        <ChangeList changes={changes} hasLinks />
      ) : (
        <BtnLink href="/admin/videos" size="sm" className="min-h-10">
          Change a video
        </BtnLink>
      )}
    </Panel>
  );
}

const actions: { href: string; label: string; icon: LucideIcon; area: Area }[] = [
  { href: "/admin/uploads", label: "Upload a video", icon: Upload, area: "site" },
  { href: "/admin/videos", label: "Change a video", icon: Clapperboard, area: "site" },
  { href: "/admin/quotations/new", label: "Write a quotation", icon: FileText, area: "office" },
  { href: "/admin/invoices/new", label: "Write an invoice", icon: ReceiptIndianRupee, area: "office" },
  { href: "/admin/prices", label: "Change prices", icon: Tags, area: "site" },
];

function QuickActions() {
  const mayOpen = useMayOpen();
  return (
    <nav aria-label="Quick actions" className="flex flex-wrap gap-3">
      {actions
        .filter(({ area }) => mayOpen(area))
        .map(({ href, label, icon: Icon }) => (
          <NextLink
            key={href}
            href={href}
            className="flex min-h-14 grow basis-36 items-center gap-3 rounded-[16px] bg-white px-4 text-[0.9375rem] leading-tight font-medium transition-shadow hover:shadow-[0_6px_24px_rgba(6,25,26,0.1)]"
          >
            <Icon className="size-5 shrink-0 text-accent-deep" strokeWidth={2} aria-hidden="true" />
            {label}
          </NextLink>
        ))}
    </nav>
  );
}

const papers = (count: number) => (count === 1 ? "1 invoice" : `${count} invoices`);

function Numbers() {
  const { site, office } = useAdmin();
  const mayOpen = useMayOpen();
  const { open, overdue } = useMemo(() => openInvoices(office), [office]);
  const newLeads = office.leads.filter(({ status }) => status === "new").length;
  const videos = site.media.filter(({ kind }) => kind !== "image");
  const uploads = videos.filter(({ origin }) => origin === "upload").length;
  const hidden = site.portfolio.filter(({ isHidden }) => isHidden).length;
  const hasExamples = [...office.leads, ...office.papers].some(({ isExample }) => isExample);
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {mayOpen("office") && (
          <>
            <Stat label="New enquiries" value={newLeads} hint="Waiting for a reply" href="/admin/enquiries" />
            <Stat label="Open quotations" value={openQuotations(office)} hint="Sent and still valid" href="/admin/quotations" />
            <Stat label="Open invoices" value={money(open.amount)} hint={papers(open.count)} href="/admin/invoices" />
            <Stat label="Of these overdue" value={money(overdue.amount)} hint={papers(overdue.count)} href="/admin/invoices" />
          </>
        )}
        <Stat label="Videos" value={videos.length} hint={`${uploads} added by you`} href="/admin/uploads" />
        <Stat
          label="Portfolio"
          value={site.portfolio.length - hidden}
          hint={hidden ? `${hidden} more hidden` : "Clips in the portfolio"}
          href="/admin/portfolio"
        />
      </div>
      {mayOpen("office") && hasExamples && (
        <p className="px-1 text-[0.8125rem] leading-snug text-ink-300">Enquiries, quotations and invoices still count the example entries.</p>
      )}
    </div>
  );
}

function Latest() {
  const { log } = useAdmin();
  const mayOpen = useMayOpen();
  return (
    <Panel
      title="Latest changes"
      actions={
        mayOpen("system") && (
          <BtnLink href="/admin/history" size="sm" className="min-h-10">
            Whole history
          </BtnLink>
        )
      }
    >
      <ul className="grid list-none divide-y divide-ink-500/10 p-0">
        {log
          .filter(({ area }) => mayOpen(area ?? "system"))
          .slice(0, 6)
          .map(({ id, at, by, text }) => (
            <li key={id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 py-2.5 first:pt-0 last:pb-0">
              <span className="min-w-0 text-[0.9375rem] leading-snug break-words">{text}</span>
              <span className="text-[0.8125rem] text-ink-300 tabular-nums">
                {moment(at)}, {by}
              </span>
            </li>
          ))}
      </ul>
    </Panel>
  );
}
