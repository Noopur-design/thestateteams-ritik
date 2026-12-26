"use client";

import { Clapperboard } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { BtnLink, newId, TextArea, TextInput } from "@/components/admin/ui";
import type { IconText, SiteDoc } from "@/lib/cms/types";
import { IconDot, IconField } from "./IconField";
import { ItemList, LineList, type ChangeList } from "./ItemList";
import { videoLink } from "./names";

type ListKey = "heroWords" | "steps" | "styles" | "included" | "helpful" | "nextSteps";

/** A list of the site, and the way to change it */
function useList<K extends ListKey>(key: K, name: string) {
  const { site, change } = useAdmin();
  const onChange: ChangeList<SiteDoc[K][number]> = (next, note) => change(key, (now) => next(now as SiteDoc[K][number][]) as SiteDoc[K], `${note} (${name})`);
  return { items: site[key] as SiteDoc[K][number][], onChange };
}

const Heading = ({ title, text }: { title: string; text?: string }) => (
  <div>
    <h3 className="text-[1rem] leading-tight font-semibold">{title}</h3>
    {text && <p className="mt-1 max-w-[68ch] text-[0.875rem] leading-normal text-pretty text-ink-300">{text}</p>}
  </div>
);

export function HeroWords() {
  return (
    <div className="grid gap-3">
      <Heading
        title="The changing words"
        text="They take turns on the green background, after the first line of the title. Short words work best on a phone."
      />
      <LineList {...useList("heroWords", "Changing words on the home page")} noun="word" least={1} />
    </div>
  );
}

export function Steps() {
  return (
    <div className="grid gap-3">
      <Heading title="The steps" text="They are on the home page with the short text, and on How It Works with the long one." />
      <ItemList
        {...useList("steps", "How we work")}
        noun="step"
        title={(step) => step.title}
        text={(step) => step.text}
        create={() => ({ title: "New step", text: "", full: "" })}
        least={1}
      >
        {(step, set) => (
          <>
            <TextInput label="Title" value={step.title} onChange={(title) => set({ ...step, title })} />
            <TextArea
              label="Short text, for the home page"
              rows={2}
              value={step.text}
              onChange={(text) => set({ ...step, text })}
              error={!step.text.trim() ? "The home page shows this step without a text." : undefined}
            />
            <TextArea
              label="Long text, for How It Works"
              value={step.full}
              onChange={(full) => set({ ...step, full })}
              error={!step.full.trim() ? "How It Works shows this step without a text." : undefined}
            />
          </>
        )}
      </ItemList>
    </div>
  );
}

const IconTexts = ({ listKey, name, noun }: { listKey: "included" | "helpful"; name: string; noun: string }) => {
  const list = useList(listKey, name);
  return (
    <ItemList<IconText>
      {...list}
      noun={noun}
      title={(item) => item.title}
      text={(item) => item.text}
      lead={(item) => <IconDot name={item.icon} />}
      create={() => ({ icon: "Star", title: `New ${noun}`, text: "" })}
      emptyText="The website leaves this section out while the list is empty."
    >
      {(item, set) => (
        <>
          <IconField value={item.icon} onChange={(icon) => set({ ...item, icon })} />
          <TextInput label="Title" value={item.title} onChange={(title) => set({ ...item, title })} />
          <TextArea label="Text" rows={2} value={item.text} onChange={(text) => set({ ...item, text })} />
        </>
      )}
    </ItemList>
  );
};

export const Included = () => (
  <div className="grid gap-3">
    <Heading title="What is in every plan" text="The list is the same on Home and on Pricing." />
    <IconTexts listKey="included" name="In every plan" noun="point" />
  </div>
);

export const Helpful = () => (
  <div className="grid gap-3">
    <Heading title="The list" />
    <IconTexts listKey="helpful" name="What to send" noun="point" />
  </div>
);

export function NextSteps() {
  return (
    <div className="grid gap-3">
      <Heading title="The steps" />
      <ItemList
        {...useList("nextSteps", "What happens next")}
        noun="step"
        title={(step) => step.title}
        text={(step) => step.text}
        create={() => ({ title: "New step", text: "" })}
        emptyText="The website leaves this section out while the list is empty."
      >
        {(step, set) => (
          <>
            <TextInput label="Title" value={step.title} onChange={(title) => set({ ...step, title })} />
            <TextArea label="Text" value={step.text} onChange={(text) => set({ ...step, text })} />
          </>
        )}
      </ItemList>
    </div>
  );
}

export function Styles() {
  return (
    <div className="grid gap-3">
      <Heading title="The styles" text="The list is the same on Home and on Services. Three fit next to each other." />
      <ItemList
        {...useList("styles", "Editing styles")}
        noun="style"
        title={(style) => style.name}
        text={(style) => style.text}
        create={() => ({ id: `style-${newId().slice(0, 8)}`, name: "New style", text: "" })}
        emptyText="The website leaves this section out while the list is empty."
      >
        {(style, set) => (
          <>
            <TextInput label="Name" value={style.name} onChange={(name) => set({ ...style, name })} />
            <TextInput label="Text" value={style.text} onChange={(text) => set({ ...style, text })} />
            <BtnLink href={videoLink("all", `style.${style.id}`)} icon={Clapperboard} className="justify-self-start">
              Choose its video under Website videos
            </BtnLink>
          </>
        )}
      </ItemList>
    </div>
  );
}
