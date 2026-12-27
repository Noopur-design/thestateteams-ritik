"use client";

import { Search } from "lucide-react";
import { Suspense, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Empty, Page, Panel, SearchInput, Select, Tabs, Tag } from "@/components/admin/ui";
import { answerTo } from "@/lib/cms/pricing";
import type { Question, SiteDoc } from "@/lib/cms/types";
import { ItemList, type ChangeList } from "./ItemList";
import { QuestionFields } from "./QuestionFields";
import { WithPreview } from "@/components/admin/SitePreview";
import { useParam } from "./useParam";

type ListId = keyof SiteDoc["questions"];
/** One list of questions. Those of the services are stored with the service, see lib/page-content.ts. */
type QuestionList = { id: string; name: string; path: string; items: Question[]; onChange: ChangeList<Question>; isOfService: boolean };

const places: { id: ListId; name: string; path: string }[] = [
  { id: "home", name: "Home", path: "/" },
  { id: "sending", name: "How It Works", path: "/how-it-works" },
  { id: "pricing", name: "Pricing", path: "/pricing" },
];

/** All questions and answers of the website */
export const QuestionsPage = () => (
  <Page title="Questions" text="The questions and answers at the bottom of the pages. Good ones save you messages.">
    <Suspense>
      <Lists />
    </Suspense>
  </Page>
);

function useLists(): QuestionList[] {
  const { site, change } = useAdmin();
  return [
    ...places.map(({ id, name, path }) => ({
      id,
      name,
      path,
      items: site.questions[id],
      isOfService: false,
      onChange: ((next, note) =>
        change("questions", (questions) => ({ ...questions, [id]: next(questions[id]) }), `${note} (${name})`)) as QuestionList["onChange"],
    })),
    ...site.services.map(({ slug, name, questions }) => ({
      id: slug,
      name,
      path: `/services/${slug}`,
      items: questions.map(([question, answer]): Question => ({ question, answer })),
      isOfService: true,
      onChange: ((next, note) =>
        change(
          "services",
          (services) =>
            services.map((service) =>
              service.slug === slug
                ? {
                    ...service,
                    questions: next(service.questions.map(([question, answer]) => ({ question, answer }))).map(({ question, answer }): [string, string] => [
                      question,
                      answer,
                    ]),
                  }
                : service,
            ),
          `${note} (service ${name})`,
        )) as QuestionList["onChange"],
    })),
  ];
}

function Lists() {
  const { site } = useAdmin();
  const lists = useLists();
  const [asked, choose] = useParam("list");
  const [search, setSearch] = useState("");
  /** Decided when the words of the search change, so that a list stays while one of its questions is being edited */
  const [matching, setMatching] = useState<string[]>([]);
  const chosen = lists.find(({ id }) => id === asked) ?? lists[0];
  const services = lists.filter(({ isOfService }) => isOfService);
  const wanted = search.trim().toLowerCase();
  const has = (item: Question, words: string) => `${item.question} ${answerTo(item, site.pricing)}`.toLowerCase().includes(words);
  const isFound = (item: Question) => has(item, wanted);
  const found = lists.filter(({ id }) => matching.includes(id));
  const find = (next: string) => {
    setSearch(next);
    setMatching(lists.filter(({ items }) => items.some((item) => has(item, next.trim().toLowerCase()))).map(({ id }) => id));
  };

  return (
    <>
      <Panel>
        <div className="grid gap-3">
          <SearchInput label="Search all questions and answers" value={search} onChange={find} />
          {!wanted && (
            <div className="flex flex-wrap items-end justify-between gap-3">
              <Tabs
                label="Page"
                items={[
                  ...lists.filter(({ isOfService }) => !isOfService).map(({ id, name, items }) => ({ value: id, label: name, count: items.length })),
                  { value: "services", label: "Service pages", count: services.reduce((sum, { items }) => sum + items.length, 0) },
                ]}
                value={chosen.isOfService ? "services" : chosen.id}
                onChange={(id) => choose(id === "services" ? services[0].id : id)}
              />
              {chosen.isOfService && (
                <Select
                  label="Service"
                  value={chosen.id}
                  onChange={choose}
                  options={services.map(({ id, name, items }) => ({ value: id, label: `${name} (${items.length})` }))}
                  className="w-full sm:w-60"
                />
              )}
            </div>
          )}
        </div>
      </Panel>
      {!wanted ? (
        <WithPreview path={chosen.path}>
          <Panel title={chosen.isOfService ? chosen.name : `Questions on ${chosen.name}`} text={noteOn(chosen)}>
            <Items key={chosen.id} list={chosen} />
          </Panel>
        </WithPreview>
      ) : found.length ? (
        found.map((list) => (
          <Panel key={list.id} title={list.name}>
            <Items key={wanted} list={list} isFound={isFound} />
          </Panel>
        ))
      ) : (
        <Empty icon={Search} title="No question with these words" text="Try one word, such as revisions or price." />
      )}
    </>
  );
}

const noteOn = ({ isOfService, items }: QuestionList) =>
  isOfService
    ? "They are only on the page of this service. A question about the costs follows by itself, with the answer from your prices."
    : items.length
      ? undefined
      : "The website leaves this section out while the list is empty.";

function Items({ list, isFound }: { list: QuestionList; isFound?: (item: Question) => boolean }) {
  const { pricing } = useAdmin().site;
  const isGone = ({ auto }: Question) => auto === "trial" && !pricing.trial.isOn;
  return (
    <ItemList<Question>
      items={list.items}
      onChange={list.onChange}
      noun="question"
      title={({ question }) => question}
      text={(item) => answerTo(item, pricing)}
      tags={(item) => (
        <>
          {item.auto && !isGone(item) && <Tag tone="good">From your prices</Tag>}
          {isGone(item) && <Tag tone="warn">Not on the website</Tag>}
          {!item.auto && !item.answer.trim() && <Tag tone="bad">No answer</Tag>}
        </>
      )}
      isFound={isFound}
      emptyText="Think of what people ask you on WhatsApp before they order."
      create={() => ({ question: "New question", answer: "" })}
    >
      {(item, set) => <QuestionFields item={item} set={set} canFollowPrices={!list.isOfService} />}
    </ItemList>
  );
}
