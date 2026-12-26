"use client";

import { Undo2 } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, TextArea, TextInput } from "@/components/admin/ui";
import { defaults } from "@/lib/cms/defaults";
import type { TextField } from "@/lib/cms/texts";
import { pageName } from "./names";
import { showInPreview } from "@/components/admin/SitePreview";
import { TitleField } from "./TitleField";

/** The pages show these titles without a green word */
const withoutGreenWord = ["home.hero.line1", "home.hero.line2", "else.title"];
/** Longer than this, a button does not fit on a phone */
const LONGEST_BUTTON = 26;

/** One text of the website, with a way back to its first version */
export function TextFieldEditor({ field }: { field: TextField }) {
  const { site, change, confirm } = useAdmin();
  const { key, label, kind, page, section } = field;
  const value = site.text[key];
  const first = defaults.text[key];
  const place = `${pageName(page)}, ${section}`;
  const set = (next: string) => change("text", (text) => ({ ...text, [key]: next }), `Changed a text (${place}: ${label})`);
  const goBack = async () => {
    const isSure = await confirm({
      title: "Go back to the first text?",
      text: `Your text is replaced by “${first.replaceAll("*", "")}”`,
      action: "Go back",
    });
    if (isSure) change("text", (text) => ({ ...text, [key]: first }), `Went back to the first text (${place}: ${label})`);
  };
  const shared = { label, value, onChange: set, onFocus: () => showInPreview(value) };
  return (
    <div className="grid gap-2">
      {kind === "title" ? (
        <TitleField {...shared} hasGreenWord={!withoutGreenWord.includes(key)} />
      ) : kind === "button" ? (
        <TextInput
          {...shared}
          error={!value.trim() ? "Without a text, the button is empty." : undefined}
          hint={value.length > LONGEST_BUTTON ? "This is long for a button. On a phone it may not fit." : undefined}
        />
      ) : (
        <TextArea {...shared} rows={value.length > 90 ? 3 : 2} />
      )}
      {value !== first && (
        <Btn size="sm" tone="outline" icon={Undo2} className="min-h-10 justify-self-start" onClick={() => void goBack()}>
          Back to the first text
        </Btn>
      )}
    </div>
  );
}
