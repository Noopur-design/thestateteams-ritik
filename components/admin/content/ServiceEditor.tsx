"use client";

import { ArrowLeft, Clapperboard, Search } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, BtnLink, Page, Panel, Tag, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { answerTo, rupees } from "@/lib/cms/pricing";
import type { Service } from "@/lib/page-content";
import { IconDot, IconField } from "./IconField";
import { ItemList, type ChangeList } from "./ItemList";
import { videoLink } from "./names";
import { showInPreview, WithPreview } from "@/components/admin/SitePreview";
import { TitleField } from "./TitleField";

type ListKey = "points" | "sources" | "questions";

/** Everything on the page and on the cards of one service */
export function ServiceEditor({ service, onClose }: { service: Service; onClose: () => void }) {
  const { site, change } = useAdmin();
  const { slug, name, title, text, icon, headline, intro, recordings, isHidden } = service;
  const update = (next: (now: Service) => Service, note: string) =>
    change("services", (list) => list.map((other) => (other.slug === slug ? next(other) : other)), note);
  const set = (part: Partial<Service>, what: string) => update((now) => ({ ...now, ...part }), `Changed the ${what} of the service ${name}`);
  const list = <K extends ListKey>(key: K) => ({
    items: service[key] as Service[K][number][],
    onChange: ((next, note) => update((now) => ({ ...now, [key]: next(now[key] as Service[K][number][]) }), `${note} (service ${name})`)) as ChangeList<
      Service[K][number]
    >,
  });

  const hasCategory = site.categories.some((category) => category.name === name);
  const isInReel = site.reel.some(({ href }) => href === `/services/${slug}`);
  const cost = { question: "What does it cost?", answer: "", auto: "cost" as const };

  return (
    <Page
      title={name || "Service without a name"}
      text={`This is the page /services/${slug}. The address stays the same when you change the name.`}
      actions={
        <Btn icon={ArrowLeft} tone="outline" onClick={onClose}>
          All services
        </Btn>
      }
    >
      <WithPreview path={`/services/${slug}`}>
        <Panel>
          <Toggle
            label="Show this service"
            hint={
              isHidden && isInReel
                ? "It is hidden, but its clip in the moving row on Home still leads to its page. Change that clip under Website videos."
                : "When it is off, its cards, its place in the menu and its page are gone from the website."
            }
            checked={!isHidden}
            onChange={(isShown) => update((now) => ({ ...now, isHidden: !isShown }), `${isShown ? "Showed" : "Hid"} the service ${name}`)}
          />
        </Panel>

        <Panel title="Name and card" text="For the cards, the menu and the small links to this service.">
          <div className="grid gap-4">
            <TextInput
              label="Name, one or two words"
              value={name}
              onChange={(next) => set({ name: next }, "name")}
              error={!name.trim() ? "The cards need a name." : undefined}
              hint={
                hasCategory
                  ? "The portfolio button on this page opens the category with the same name."
                  : "No portfolio category has this name, so the portfolio button on this page opens all clips."
              }
            />
            <TextInput
              label="Full name"
              value={title}
              onChange={(next) => set({ title: next }, "full name")}
              hint="Search engines read this name, for example: Podcast Clipping."
            />
            <TextInput label="Line for the cards" value={text} onChange={(next) => set({ text: next }, "line for the cards")} />
            <div className="grid gap-1.5">
              <p className="text-[0.875rem] leading-tight font-medium">Icon in the menu</p>
              <IconField value={icon} onChange={(next) => set({ icon: next }, "icon")} />
            </div>
          </div>
        </Panel>

        <Panel title="Top of the page">
          <div className="grid gap-4">
            <TitleField label="Title" value={headline} onChange={(next) => set({ headline: next }, "title")} onFocus={() => showInPreview(headline)} />
            <TextArea
              label="Text under the title"
              value={intro}
              onChange={(next) => set({ intro: next }, "text under the title")}
              onFocus={() => showInPreview(intro)}
            />
            <TextInput
              label="How you call the recordings"
              value={recordings}
              onChange={(next) => set({ recordings: next }, "words for WhatsApp")}
              hint={`The button on this page starts a WhatsApp message with: “Hi ${site.name}, I would like clips from my ${recordings || "…"}.”`}
              error={!recordings.trim() ? "The WhatsApp message needs these words, for example: podcasts" : undefined}
            />
          </div>
        </Panel>

        <Panel title="What we take care of" text="Four points fill one row on a large screen.">
          <ItemList<Service["points"][number]>
            {...list("points")}
            noun="point"
            title={([pointTitle]) => pointTitle}
            text={([, pointText]) => pointText}
            create={() => ["New point", ""]}
          >
            {([pointTitle, pointText], put) => (
              <>
                <TextInput label="Title" value={pointTitle} onChange={(next) => put([next, pointText])} />
                <TextArea label="Text" rows={2} value={pointText} onChange={(next) => put([pointTitle, next])} />
              </>
            )}
          </ItemList>
        </Panel>

        <Panel title="What to send" text="Kinds of recordings that fit, each with an icon.">
          <ItemList<Service["sources"][number]>
            {...list("sources")}
            noun="recording"
            emptyText="Without an entry, this section is not on the page."
            title={([, label]) => label}
            lead={([source]) => <IconDot name={source} />}
            create={() => ["Video", "New recording"]}
          >
            {([source, label], put) => (
              <>
                <IconField value={source} onChange={(next) => put([next, label])} />
                <TextInput label="Words" value={label} onChange={(next) => put([source, next])} />
              </>
            )}
          </ItemList>
        </Panel>

        <Panel title="Questions">
          <ItemList<Service["questions"][number]>
            {...list("questions")}
            noun="question"
            title={([question]) => question}
            text={([, answer]) => answer}
            create={() => ["New question", ""]}
          >
            {([question, answer], put) => (
              <>
                <TextInput label="Question" value={question} onChange={(next) => put([next, answer])} />
                <TextArea
                  label="Answer"
                  value={answer}
                  onChange={(next) => put([question, next])}
                  error={!answer.trim() ? "This question has no answer yet." : undefined}
                />
              </>
            )}
          </ItemList>
          <div className="mt-3 rounded-[14px] bg-neutral-300 p-4 text-[0.875rem] leading-normal">
            <p className="flex flex-wrap items-center gap-2 font-medium">
              {cost.question} <Tag tone="good">From your prices</Tag>
            </p>
            <p className="mt-1 text-pretty text-ink-300">{answerTo(cost, site.pricing)}</p>
            <p className="mt-2 text-pretty text-ink-300">
              This question stands last on every service page. Its answer follows your prices
              {site.pricing.plans[0] && `, now from ${rupees(site.pricing.plans[0].prices[0])} per clip`}.
            </p>
          </div>
        </Panel>

        <Panel title="More about this service">
          <div className="flex flex-wrap gap-2">
            <BtnLink href={videoLink("service", `service.${slug}`)} icon={Clapperboard}>
              Change its videos
            </BtnLink>
            <BtnLink href={`/admin/search?page=${encodeURIComponent(`/services/${slug}`)}`} icon={Search}>
              Title and description in Google
            </BtnLink>
          </div>
        </Panel>
      </WithPreview>
    </Page>
  );
}
