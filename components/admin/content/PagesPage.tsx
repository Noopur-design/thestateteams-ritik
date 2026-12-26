"use client";

import { Search } from "lucide-react";
import { Suspense, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { BtnLink, Empty, moved, Page, Panel, SearchInput, Tabs } from "@/components/admin/ui";
import { homeOrder } from "@/lib/cms/sections";
import { pages, textFields, type PageId } from "@/lib/cms/texts";
import { pageName } from "./names";
import { blocksOf } from "./page-blocks";
import { PageBlock } from "./PageBlock";
import { WithPreview } from "@/components/admin/SitePreview";
import { TextFieldEditor } from "./TextFieldEditor";
import { useParam } from "./useParam";

/** Every text of the website, page by page, with the sections that can be hidden or moved */
export function PagesPage() {
  return (
    <Page title="Pages and text" text="Choose a page and open one of its parts. The parts stand in the same order as on the page.">
      <Suspense>
        <PageEditor />
      </Suspense>
    </Page>
  );
}

function PageEditor() {
  const [asked, setPage] = useParam("page");
  const [search, setSearch] = useState("");
  const page = pages.find(({ id }) => id === asked) ?? pages[0];
  return (
    <>
      <Panel>
        <div className="grid gap-3">
          <SearchInput label="Find a text on any page" value={search} onChange={setSearch} />
          {!search.trim() && (
            <Tabs label="Page" items={pages.map(({ id, name }) => ({ value: id, label: name }))} value={page.id} onChange={(next: PageId) => setPage(next)} />
          )}
        </div>
      </Panel>
      {search.trim() ? (
        <Found search={search.trim().toLowerCase()} />
      ) : (
        <WithPreview path={page.path}>
          <Parts key={page.id} page={page.id} />
        </WithPreview>
      )}
    </>
  );
}

function Parts({ page }: { page: PageId }) {
  const { site, change } = useAdmin();
  // Sections that were added to the code later stand at the end
  const order = [...site.homeOrder, ...homeOrder.filter((id) => !site.homeOrder.includes(id))];
  const blocks = blocksOf(page, order);
  const [open, setOpen] = useState<string[]>([blocks[0].name]);
  const toggle = (name: string) => setOpen(open.includes(name) ? open.filter((other) => other !== name) : [...open, name]);
  return (
    <div className="grid gap-3">
      {page === "all" && (
        <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">These texts are on several pages. The preview shows them on the home page.</p>
      )}
      {page === "service" && (
        <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">
          All service pages share these texts. The preview shows one of them as an example.
        </p>
      )}
      {blocks.map((block) => {
        const index = page === "home" && block.id ? order.indexOf(block.id) : -1;
        return (
          <PageBlock
            key={block.name}
            block={block}
            isOpen={open.includes(block.name)}
            onToggle={() => toggle(block.name)}
            move={
              index < 0
                ? undefined
                : {
                    index,
                    count: order.length,
                    onMove: (to) => change("homeOrder", moved(order, index, to), `Moved the section ${block.name} on the home page`),
                  }
            }
          />
        );
      })}
    </div>
  );
}

/** The texts of all pages that contain the words of a search */
function Found({ search }: { search: string }) {
  const { site } = useAdmin();
  // Kept from the moment of the search, so that a field does not disappear while it is being edited
  const [now] = useState(site.text);
  const found = textFields.filter(({ key, label, section, page }) =>
    [now[key].replaceAll("*", ""), site.text[key].replaceAll("*", ""), label, section, pageName(page)].some((text) => text.toLowerCase().includes(search)),
  );
  if (!found.length)
    return (
      <Empty
        icon={Search}
        title="No text with these words"
        text="Services, prices, questions and reviews have screens of their own, so their texts are not in this search."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <BtnLink href="/admin/services" tone="outline">
              Services
            </BtnLink>
            <BtnLink href="/admin/questions" tone="outline">
              Questions
            </BtnLink>
          </div>
        }
      />
    );
  return (
    <>
      {pages
        .filter(({ id }) => found.some((field) => field.page === id))
        .map(({ id, name }) => (
          <Panel key={id} title={name}>
            <div className="grid gap-6">
              {found
                .filter((field) => field.page === id)
                .map((field) => (
                  <div key={field.key} className="grid gap-2">
                    <p className="text-[0.8125rem] leading-none text-ink-300">{field.section}</p>
                    <TextFieldEditor field={field} />
                  </div>
                ))}
            </div>
          </Panel>
        ))}
    </>
  );
}
