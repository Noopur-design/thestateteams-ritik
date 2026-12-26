"use client";

import { Library, Upload } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, newId, Page, Panel, Select, Tabs } from "@/components/admin/ui";
import { CategoriesPanel } from "./CategoriesPanel";
import { count } from "./media";
import { PortfolioEntries } from "./PortfolioEntries";
import { UploadSheet } from "./UploadSheet";
import { VideoPicker } from "./VideoPicker";

/** The portfolio page: which videos it shows, in which category and order */
export const PortfolioAdminPage = () => (
  <Suspense>
    <Portfolio />
  </Suspense>
);

const replaceParams = (next: Record<string, string>) => {
  const url = new URL(location.href);
  for (const [name, value] of Object.entries(next)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  window.history.replaceState(null, "", url);
};

function Portfolio() {
  const { site, me, change, toast } = useAdmin();
  const { portfolio, categories } = site;
  const params = useSearchParams();
  const view = params.get("view") === "categories" ? "categories" : "videos";
  const category = categories.find(({ id }) => id === params.get("category"))?.id ?? "";
  const [dialog, setDialog] = useState<"" | "upload" | "library">("");
  const [target, setTarget] = useState("");
  const canEdit = me.role !== "viewer" && categories.length > 0;

  const open = (next: "upload" | "library") => {
    setTarget(category || categories[0].id);
    setDialog(next);
  };
  const add = (picked: string[]) => {
    const name = categories.find(({ id }) => id === target)?.name ?? "";
    // Every video once in each category
    const ids = picked.filter((id) => !portfolio.some(({ mediaId, category }) => mediaId === id && category === target));
    if (!ids.length) return toast(`${name} already has ${picked.length === 1 ? "this video" : "these videos"}.`);
    change(
      "portfolio",
      (now) => [...ids.map((mediaId) => ({ id: newId(), mediaId, category: target })), ...now],
      `Added ${count(ids.length, "video")} to ${name} in the portfolio`,
    );
    toast(`${count(ids.length, "video")} added to ${name}. Publish to show ${ids.length === 1 ? "it" : "them"} on the site.`);
    replaceParams({ category: target });
  };

  return (
    <Page
      title="Portfolio"
      text="The videos on the portfolio page. Visitors choose a category there and see the videos in it, in this order."
      actions={
        <>
          <Btn icon={Library} tone="outline" disabled={!canEdit} onClick={() => open("library")}>
            Choose from uploads
          </Btn>
          <Btn icon={Upload} tone="main" disabled={!canEdit} onClick={() => open("upload")}>
            Upload videos
          </Btn>
        </>
      }
    >
      <div className="[&_button:not([aria-pressed=true])]:bg-white">
        <Tabs
          label="Part of the portfolio"
          value={view}
          onChange={(next) => replaceParams({ view: next === "videos" ? "" : next })}
          items={[
            { value: "videos", label: "Videos", count: portfolio.length },
            { value: "categories", label: "Categories", count: categories.length },
          ]}
        />
      </div>
      <Panel>
        {view === "videos" ? (
          <PortfolioEntries category={category} onCategory={(next) => replaceParams({ category: next })} onAdd={canEdit ? () => open("upload") : undefined} />
        ) : (
          <CategoriesPanel onShow={(next) => replaceParams({ view: "", category: next })} />
        )}
      </Panel>
      <UploadSheet isOpen={dialog === "upload"} onClose={() => setDialog("")} onlyVideos category={target} />
      <VideoPicker
        isMultiple
        title="Add videos to the portfolio"
        isOpen={dialog === "library"}
        onClose={() => setDialog("")}
        taken={portfolio.filter((item) => item.category === target).map(({ mediaId }) => mediaId)}
        onPick={add}
      >
        <Select
          label="Category"
          className="max-w-xs"
          value={target}
          onChange={setTarget}
          options={categories.map(({ id, name }) => ({ value: id, label: name }))}
        />
      </VideoPicker>
    </Page>
  );
}
