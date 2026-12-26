"use client";

import clsx from "clsx";
import { ChevronDown, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Tag, TextArea, TextInput } from "@/components/admin/ui";
import { LogoMark } from "@/components/icons/LogoMark";
import { site as company } from "@/content/site";
import { defaults } from "@/lib/cms/defaults";
import type { SiteDoc } from "@/lib/cms/types";

/** About as many characters as a search result shows */
const TITLE = 60;
const DESCRIPTION = 155;
/** Much shorter than this wastes the space */
const SHORT = { title: 25, description: 70 };

/** The site name follows the title where both fit, as in lib/metadata.ts */
const fullTitle = (title: string, siteName: string) => {
  const full = `${title} | ${siteName}`;
  return title.includes(siteName) || full.length > TITLE ? title : full;
};

/** What should be better about the title and the description of a page */
export function problemsOf({ seo, name }: SiteDoc, path: string) {
  const { title, description } = seo[path];
  const others = Object.entries(seo).filter(([other]) => other !== path);
  const has = (key: "title" | "description", text: string) => others.some(([, entry]) => entry[key].trim().toLowerCase() === text.trim().toLowerCase());
  const found: { field: "title" | "description"; text: string }[] = [];
  if (!title.trim()) found.push({ field: "title", text: "The title is missing." });
  else if (fullTitle(title, name).length > TITLE) found.push({ field: "title", text: "The title is long, and its end may be cut off." });
  if (title.trim() && has("title", title))
    found.push({ field: "title", text: "Another page has the same title. Search engines may then show only one of them." });
  if (!description.trim()) found.push({ field: "description", text: "The description is missing. Search engines then pick a text themselves." });
  else if (description.length > DESCRIPTION + 5) found.push({ field: "description", text: "The description is long, and its end may be cut off." });
  if (description.trim() && has("description", description)) found.push({ field: "description", text: "Another page has the same description." });
  return found;
}

const cut = (text: string, length: number) => (text.length > length ? `${text.slice(0, length).trimEnd()} …` : text);

const lengthOf = (now: number, best: number, least: number) => `${now} of about ${best} characters.${now > 0 && now < least ? " There is room for more." : ""}`;

type Props = { path: string; name: string; problems: ReturnType<typeof problemsOf>; isFirstOpen: boolean };

/** The title and the description of one page, with a picture of the search result */
export function SearchEntry({ path, name, problems, isFirstOpen }: Props) {
  const { site, change, confirm } = useAdmin();
  const [isOpen, setOpen] = useState(isFirstOpen);
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (isFirstOpen) row.current?.scrollIntoView({ block: "center" });
  }, [isFirstOpen]);

  const entry = site.seo[path];
  const first = defaults.seo[path];
  const shown = fullTitle(entry.title, site.name);
  const set = (part: Partial<typeof entry>) =>
    change(
      "seo",
      (seo) => ({ ...seo, [path]: { ...seo[path], ...part } }),
      `Changed the ${"title" in part ? "title" : "description"} in search results (${name})`,
    );
  const titleLength = `${lengthOf(shown.length, TITLE, SHORT.title)}${shown === entry.title ? "" : ` “| ${site.name}” is added by itself.`}`;
  const descriptionLength = lengthOf(entry.description.length, DESCRIPTION, SHORT.description);
  const problemOf = (field: "title" | "description", length: string) => {
    const found = problems.filter((problem) => problem.field === field).map(({ text }) => text);
    return found.length ? [...found, length].join(" ") : undefined;
  };
  const isChanged = first && (first.title !== entry.title || first.description !== entry.description);
  const isHiddenService = site.services.some(({ slug, isHidden }) => isHidden && path === `/services/${slug}`);
  const goBack = async () => {
    const isSure = await confirm({
      title: "Go back to the first texts?",
      text: `The title becomes “${first.title}” again, and the description goes back too.`,
      action: "Go back",
    });
    if (isSure) change("seo", (seo) => ({ ...seo, [path]: first }), `Went back to the first texts in search results (${name})`);
  };

  return (
    <li ref={row} className="min-w-0 scroll-mt-24 rounded-[16px] ring-1 ring-ink-500/12 ring-inset">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-[16px] px-4 py-2.5 text-left"
      >
        <ChevronDown
          className={clsx("size-4.5 shrink-0 text-ink-300 transition-transform duration-150", !isOpen && "-rotate-90")}
          strokeWidth={2}
          aria-hidden="true"
        />
        <span className="min-w-0 grow">
          <span className="flex flex-wrap items-center gap-2 text-[0.9375rem] leading-snug font-medium">
            {name}
            {problems.length > 0 && <Tag tone="warn">To check</Tag>}
            {isHiddenService && <Tag>Hidden</Tag>}
          </span>
          {!isOpen && <span className="line-clamp-1 text-[0.8125rem] leading-snug text-ink-300">{entry.title}</span>}
        </span>
      </button>
      {isOpen && (
        <div className="grid items-start gap-5 px-4 pt-1 pb-4 lg:grid-cols-2">
          <div className="grid gap-4">
            <TextInput label="Title" value={entry.title} onChange={(title) => set({ title })} error={problemOf("title", titleLength)} hint={titleLength} />
            <TextArea
              label="Description"
              rows={4}
              value={entry.description}
              onChange={(description) => set({ description })}
              error={problemOf("description", descriptionLength)}
              hint={descriptionLength}
            />
            {isChanged && (
              <Btn size="sm" tone="outline" icon={Undo2} className="min-h-10 justify-self-start" onClick={() => void goBack()}>
                Back to the first texts
              </Btn>
            )}
          </div>
          <Result title={shown} description={entry.description} path={path} siteName={site.name} />
        </div>
      )}
    </li>
  );
}

/** What the page looks like among the results of a search */
const Result = ({ title, description, path, siteName }: { title: string; description: string; path: string; siteName: string }) => {
  const host = company.url ? new URL(company.url).host : "www.example.com";
  return (
    <figure className="rounded-[14px] bg-neutral-300 p-4">
      <figcaption className="mb-3 text-[0.8125rem] leading-snug text-ink-300">
        About how it looks on Google{!company.url && ", with an example address until you have a domain"}
      </figcaption>
      <div className="rounded-[12px] bg-white p-4 text-[0.875rem] leading-normal font-normal">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink-500">
            <LogoMark className="w-4.5 text-accent" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate">{siteName}</span>
            <span className="block truncate text-[0.75rem] text-ink-300">
              {host}
              {path === "/" ? "" : path.replaceAll("/", " › ")}
            </span>
          </span>
        </div>
        <p className="mt-2.5 text-[1.1875rem] leading-snug text-[#1a0dab]">{cut(title, TITLE) || "No title"}</p>
        <p className="mt-1 text-ink-300">{cut(description, DESCRIPTION) || "No description"}</p>
      </div>
    </figure>
  );
};
