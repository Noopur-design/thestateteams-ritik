"use client";

import { FileText } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { BtnLink, Empty, Page } from "@/components/admin/ui";
import type { Office, Paper } from "@/lib/admin/types";
import type { Pricing } from "@/lib/cms/types";
import { clientOfLead } from "./contact";
import { clientFromLead } from "./leads";
import { PaperEditor } from "./PaperEditor";
import { kinds, newPaper, paperFrom, planOfLead, type Kind } from "./papers";
import { PaperView } from "./PaperView";

type Props = { kind: Kind; id: string };

/** Edits one quotation or invoice. The id "new" starts one. */
export const PaperPage = (props: Props) => (
  <Suspense>
    <Paper {...props} />
  </Suspense>
);

/** The first version of a new paper. The address says for whom it is, or which paper it copies. */
function firstPaper(kind: Kind, params: URLSearchParams, office: Office, pricing: Pricing): Paper {
  const source = office.papers.find(({ id }) => id === params.get("from"));
  if (source) return paperFrom(source, kind, office);
  const first = newPaper(kind, office);
  const lead = office.leads.find(({ id }) => id === params.get("lead"));
  if (lead) {
    const item = planOfLead(lead, pricing);
    return {
      ...first,
      client: clientOfLead(lead, office.clients) ?? clientFromLead(lead),
      ...(item && { items: [item] }),
    };
  }
  return { ...first, client: office.clients.find(({ id }) => id === params.get("client")) ?? first.client };
}

function Paper({ kind, id }: Props) {
  const { isLive, office, me, site } = useAdmin();
  const params = useSearchParams();
  /** A paper that has been sent opens for reading, until somebody decides to change it */
  const [changing, setChanging] = useState("");
  const saved = office.papers.find((paper) => paper.id === id && paper.kind === kind);
  const { name, one, many, path } = kinds[kind];

  if (id === "new" && me.role !== "viewer")
    return (
      <PaperEditor
        key={params.toString()}
        name={`${kind}?${params}`}
        first={() => firstPaper(kind, params, office, site.pricing)}
        leadId={params.get("lead") ?? undefined}
      />
    );
  if (!saved)
    return (
      <Page title={name}>
        <Empty
          icon={FileText}
          title={id === "new" ? "Your account can only look" : `This ${one} does not exist`}
          text={
            id === "new"
              ? `Ask the owner to let you write ${many}.`
              : isLive
                ? "It may have been deleted."
                : "It may have been deleted, or it was made in another browser."
          }
          action={<BtnLink href={path}>All {many}</BtnLink>}
        />
      </Page>
    );
  if (me.role !== "viewer" && (saved.status === "draft" || changing === id))
    return <PaperEditor key={id} name={id} first={() => saved} saved={saved} onDone={() => setChanging("")} />;
  return <PaperView paper={saved} onChange={() => setChanging(id)} />;
}
