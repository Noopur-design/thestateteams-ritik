"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { firstWorkspace } from "@/lib/admin/first-workspace";
import type { LogEntry, Office, Role, TeamMember, Workspace } from "@/lib/admin/types";
import { withChanges } from "@/lib/cms/defaults";
import type { SiteDoc } from "@/lib/cms/types";
import { clearWorkspace, onWorkspaceChange, readWorkspace, setDemoOn, writeWorkspace } from "@/lib/cms/workspace";
import { Btn, newId, Sheet, TextInput } from "./ui";

const MOST_LOGS = 300;
const MOST_VERSIONS = 30;
const SAVE_DELAY = 250;

type Next<T> = T | ((now: T) => T);
const resolve = <T,>(next: Next<T>, now: T) => (typeof next === "function" ? (next as (now: T) => T)(now) : next);

type Question = { title: string; text: string; action: string; isDangerous?: boolean; /** A word that has to be typed first */ word?: string };

type Admin = {
  /** The site with all changes that are not published yet */
  site: SiteDoc;
  /**
   * Changes one part of the site. It is saved right away as a draft and shows on the site after "Publish".
   * The note goes into the history, e.g. "Changed the prices".
   */
  change: <K extends keyof SiteDoc>(key: K, next: Next<SiteDoc[K]>, note: string) => void;
  /** The parts of the site that differ from what is published */
  unpublished: (keyof SiteDoc)[];
  /** `parts`: only these, e.g. the kill switch, which does not wait for the rest */
  publish: (note?: string, parts?: (keyof SiteDoc)[]) => void;
  discard: () => void;
  versions: Workspace["versions"];
  /** Puts an older version into the draft */
  restore: (id: string) => void;
  office: Office;
  changeOffice: <K extends keyof Office>(key: K, next: Next<Office[K]>, note: string) => void;
  team: TeamMember[];
  changeTeam: (next: Next<TeamMember[]>, note: string) => void;
  log: LogEntry[];
  me: { name: string; role: Role };
  /** For a backup */
  workspace: Workspace;
  replaceWorkspace: (workspace: Workspace, note: string) => void;
  /** Forgets everything in this browser and starts the demo again */
  reset: () => Promise<void>;
  /** A short message at the bottom of the screen */
  toast: (text: string, tone?: "good" | "bad") => void;
  /** Asks before something that cannot be undone */
  confirm: (question: Question) => Promise<boolean>;
  logout: () => void;
};

const AdminContext = createContext<Admin | null>(null);
export const useAdmin = () => use(AdminContext)!;

export function AdminProvider({ role, onLogout, children }: { role: Role; onLogout: () => void; children: ReactNode }) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: "good" | "bad"; id: number } | null>(null);
  const [question, setQuestion] = useState<(Question & { answer: (yes: boolean) => void }) | null>(null);
  const [typed, setTyped] = useState("");
  const isUnsaved = useRef(false);
  const latest = useRef<Workspace | null>(null);
  const me = useMemo(() => ({ name: "Demo account", role }), [role]);

  const toast = useCallback((text: string, tone: "good" | "bad" = "good") => setMessage({ text, tone, id: Date.now() }), []);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), message.tone === "bad" ? 7000 : 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    let isGone = false;
    const read = async () => {
      const found = await readWorkspace().catch(() => undefined);
      if (isGone || isUnsaved.current) return;
      const next = found ?? firstWorkspace();
      latest.current = next;
      setWorkspace(next);
      if (!found) await writeWorkspace(next).catch(() => toast("This browser does not let us save anything. Private windows often do that.", "bad"));
    };
    setDemoOn(true);
    void read();
    // The panel may be open in two tabs
    const stop = onWorkspaceChange(() => void read());
    return () => {
      isGone = true;
      stop();
    };
  }, [toast]);

  // Saves a moment after the last change, and at once when the tab goes away
  useEffect(() => {
    if (!workspace || !isUnsaved.current) return;
    const save = () => {
      if (!isUnsaved.current || !latest.current) return;
      isUnsaved.current = false;
      writeWorkspace(latest.current).catch(() => toast("That could not be saved. The storage of this browser may be full.", "bad"));
    };
    const timer = window.setTimeout(save, SAVE_DELAY);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", save);
    };
  }, [workspace, toast]);

  const update = useCallback(
    (note: string, next: (now: Workspace) => Partial<Workspace>) => {
      if (role === "viewer") return toast("This account can look, but not change anything.", "bad");
      const now = latest.current;
      if (!now) return;
      const [last, ...older] = now.log;
      const entry = { id: newId(), at: new Date().toISOString(), by: me.name, text: note };
      // Typing in one field is one change, not one for every letter
      const isSame = last?.text === note && last.by === me.name && Date.now() - Date.parse(last.at) < 5 * 60_000;
      const changed = { ...now, ...next(now), log: (isSame ? [{ ...entry, id: last.id }, ...older] : [entry, ...now.log]).slice(0, MOST_LOGS) };
      latest.current = changed;
      isUnsaved.current = true;
      setWorkspace(changed);
    },
    [me, role, toast],
  );

  const site = useMemo(() => withChanges(workspace?.draft), [workspace?.draft]);
  const unpublished = useMemo(() => {
    if (!workspace) return [];
    const { draft, live } = workspace;
    const keys = [...new Set([...Object.keys(draft), ...Object.keys(live)])] as (keyof SiteDoc)[];
    const [before, after] = [withChanges(live), withChanges(draft)];
    return keys.filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]));
  }, [workspace]);

  if (!workspace) return <p className="p-10 text-center text-[0.9375rem] text-ink-300">Opening the panel …</p>;

  const admin: Admin = {
    site,
    change: (key, next, note) => update(note, (now) => ({ draft: { ...now.draft, [key]: resolve(next, withChanges(now.draft)[key]) } })),
    unpublished,
    publish: (note = "", parts) => {
      update(note ? `Published: ${note}` : "Published the changes", (now) => {
        const live = parts ? { ...now.live, ...Object.fromEntries(parts.map((key) => [key, withChanges(now.draft)[key]])) } : now.draft;
        return {
          live,
          versions: [{ id: newId(), at: new Date().toISOString(), by: me.name, note, changes: live }, ...now.versions].slice(0, MOST_VERSIONS),
        };
      });
      if (role !== "viewer") toast("Published. In the demo, only this browser shows it.");
    },
    discard: () => update("Discarded the changes that were not published", (now) => ({ draft: now.live })),
    versions: workspace.versions,
    restore: (id) =>
      update("Put an older version back into the draft", (now) => ({ draft: now.versions.find((version) => version.id === id)?.changes ?? now.draft })),
    office: workspace.office,
    changeOffice: (key, next, note) => update(note, (now) => ({ office: { ...now.office, [key]: resolve(next, now.office[key]) } })),
    team: workspace.team,
    changeTeam: (next, note) => update(note, (now) => ({ team: resolve(next, now.team) })),
    log: workspace.log,
    me,
    workspace,
    replaceWorkspace: (next, note) => update(note, () => next),
    reset: async () => {
      isUnsaved.current = false;
      await clearWorkspace();
      location.assign("/admin");
    },
    toast,
    confirm: (next) =>
      new Promise((answer) => {
        setTyped("");
        setQuestion({ ...next, answer });
      }),
    logout: onLogout,
  };
  const answer = (yes: boolean) => {
    question?.answer(yes);
    setQuestion(null);
  };

  return (
    <AdminContext value={admin}>
      {children}
      <Sheet
        title={question?.title ?? ""}
        isOpen={!!question}
        onClose={() => answer(false)}
        size="sm"
        footer={
          <>
            <Btn onClick={() => answer(false)}>Cancel</Btn>
            <Btn
              tone={question?.isDangerous ? "danger" : "main"}
              disabled={!!question?.word && typed.trim().toLowerCase() !== question.word.toLowerCase()}
              onClick={() => answer(true)}
            >
              {question?.action}
            </Btn>
          </>
        }
      >
        <p className="text-[0.9375rem] leading-normal text-pretty text-ink-300">{question?.text}</p>
        {question?.word && <TextInput className="mt-4" label={`Type "${question.word}" to go on`} value={typed} onChange={setTyped} autoComplete="off" />}
      </Sheet>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-80 flex justify-center px-4">
        {message && (
          <p
            key={message.id}
            className={`max-w-md rounded-[16px] px-5 py-3.5 text-[0.9375rem] leading-snug text-white shadow-[0_10px_40px_rgba(6,25,26,0.35)] ${message.tone === "bad" ? "bg-[#b42318]" : "bg-ink-500"}`}
          >
            {message.text}
          </p>
        )}
      </div>
    </AdminContext>
  );
}
