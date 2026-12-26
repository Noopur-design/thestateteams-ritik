"use client";

/** Edits one quotation or invoice. The id "new" starts one. */
export function PaperPage({ kind, id }: { kind: "quote" | "invoice"; id: string }) {
  return <p>{kind + id}</p>;
}
