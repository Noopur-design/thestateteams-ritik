"use client";

import { Check, Circle, Search } from "lucide-react";
import NextLink from "next/link";
import { Suspense, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Empty, Page, Panel, SearchInput, Tabs, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { isConfirmed, privacy, refunds, terms } from "@/content/legal";
import { site as company } from "@/content/site";
import { pathName } from "./names";
import { problemsOf, SearchEntry } from "./SearchEntry";
import { useParam } from "./useParam";

/** What people read about the website before they are on it */
export const SearchPage = () => (
  <Page title="Search results" text="The titles and descriptions that Google shows, and that WhatsApp shows when somebody shares a link.">
    <DemoNote />
    <Suspense>
      <Entries />
    </Suspense>
    <Names />
    <LetIn />
  </Page>
);

const DemoNote = () =>
  !useAdmin().isLive && (
    <p className="rounded-[20px] bg-[#fff1d6] px-4 py-3.5 text-[0.9375rem] leading-normal text-pretty text-[#7a4b00] sm:px-6">
      In the demo, your changes reach only the browser tab in this browser. Search engines and WhatsApp get them once the database is connected.
    </p>
  );

/** One entry for every address of the site */
function Entries() {
  const { site } = useAdmin();
  const [asked] = useParam("page");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "check">("all");
  // Kept from the moment of the choice, so that a page does not disappear from the list while it is being edited
  const [before, setBefore] = useState(site);
  const entries = Object.keys(site.seo).map((path) => ({ path, name: pathName(site, path), problems: problemsOf(site, path) }));
  const toCheck = entries.filter(({ problems }) => problems.length);
  const wanted = search.trim().toLowerCase();
  const found = entries.filter(
    ({ path, name }) =>
      (filter === "all" || problemsOf(before, path).length > 0) &&
      `${name} ${path} ${before.seo[path].title} ${before.seo[path].description}`.toLowerCase().includes(wanted),
  );
  return (
    <Panel title="Pages" text="Open a page to change its title and description.">
      <div className="mb-4 grid gap-3">
        <SearchInput
          label="Search a page"
          value={search}
          onChange={(next) => {
            setSearch(next);
            setBefore(site);
          }}
        />
        <Tabs
          label="Show"
          items={[
            { value: "all", label: "All pages", count: entries.length },
            { value: "check", label: "To check", count: toCheck.length },
          ]}
          value={filter}
          onChange={(next) => {
            setFilter(next);
            setBefore(site);
          }}
        />
      </div>
      {found.length ? (
        <ul className="grid list-none gap-2 p-0">
          {found.map((entry) => (
            <SearchEntry key={entry.path} {...entry} isFirstOpen={entry.path === asked} />
          ))}
        </ul>
      ) : filter === "check" && !wanted ? (
        <Empty icon={Check} title="Nothing to check" text="Every page has a title and a description of its own, in a length that fits." />
      ) : (
        <Empty icon={Search} title="No page with these words" />
      )}
    </Panel>
  );
}

function Names() {
  const { site, change } = useAdmin();
  return (
    <Panel title="Name and description of the website">
      <div className="grid gap-4">
        <TextInput
          label="Name"
          value={site.name}
          onChange={(name) => change("name", name, "Changed the name of the website")}
          error={!site.name.trim() ? "The menu and the WhatsApp messages need a name." : undefined}
          hint="It stands in the menu, in the WhatsApp messages and after the titles above."
          className="max-w-md"
        />
        <TextArea
          label="Description"
          rows={2}
          value={site.description}
          onChange={(description) => change("description", description, "Changed the description of the website")}
          hint="One sentence about the company. It stands above the footer, and search engines read it."
        />
      </div>
    </Panel>
  );
}

type Task = { label: string; isDone: boolean; hint: string; href?: string };

/** The switch that asks search engines to show the site or to stay away, and what should be ready before */
function LetIn() {
  const { site, change, confirm } = useAdmin();
  const { contact, seo, isSearchable } = site;
  const tasks: Task[] = [
    { label: "Address of the office", isDone: !!contact.address.trim(), hint: "The website still shows an example address.", href: "/admin/settings" },
    { label: "Email address", isDone: !!contact.email.trim(), hint: "The website still shows an example.", href: "/admin/settings" },
    { label: "A domain of your own", isDone: !!company.url, hint: "Your developer connects it and enters it in the code." },
    {
      label: "Privacy policy, terms and refund policy",
      isDone: isConfirmed && !privacy.isDraft && !terms.isDraft && !refunds.isDraft,
      hint: "The rules in them are a proposal. Read them, and let a lawyer check them. Your developer enters what should be different.",
      href: "/refund-policy",
    },
    {
      label: "Titles and descriptions",
      isDone: Object.keys(seo).every((path) => !problemsOf(site, path).length),
      hint: "Some pages above still need a look.",
    },
  ];
  const open = tasks.filter(({ isDone }) => !isDone);
  const toggle = async (isOn: boolean) => {
    if (isOn && open.length) {
      const isSure = await confirm({
        title: "Let search engines in already?",
        text: `Still open: ${open.map(({ label }) => label.toLowerCase()).join(", ")}. What a search engine has seen once can stay in its results for weeks.`,
        action: "Let them in",
      });
      if (!isSure) return;
    }
    change("isSearchable", isOn, isOn ? "Let search engines in" : "Asked search engines to stay away");
  };
  return (
    <Panel title="Search engines">
      <Toggle
        label="Let search engines show the website"
        hint={isSearchable ? "Search engines may show every page." : "Search engines are asked to stay away."}
        checked={isSearchable}
        onChange={(isOn) => void toggle(isOn)}
      />
      <h3 className="mt-6 text-[1rem] leading-tight font-semibold">What should be ready first</h3>
      <ul className="mt-3 grid list-none gap-3 p-0">
        {tasks.map(({ label, isDone, hint, href }) => (
          <li key={label} className="flex gap-3">
            {isDone ? (
              <Check className="mt-0.5 size-5 shrink-0 text-accent-deep" strokeWidth={2.25} aria-label="Ready" />
            ) : (
              <Circle className="mt-0.5 size-5 shrink-0 text-ink-200" strokeWidth={2} aria-label="Still open" />
            )}
            <div className="min-w-0">
              <p className="text-[0.9375rem] leading-normal font-medium">{label}</p>
              {!isDone && (
                <p className="text-[0.875rem] leading-normal text-pretty text-ink-300">
                  {hint}{" "}
                  {href && (
                    <NextLink href={href} className="font-medium text-accent-deep underline">
                      Go to Settings
                    </NextLink>
                  )}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
