"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SaveStatus, Unsaved } from "@/lib/admin/live-store";
import { draftOperations, officeOperations, unpublishedIn, withEntry, type Operation, type SiteChanges } from "@/lib/admin/site-state";
import type { Account, LogEntry, Office, Role, TeamMember, Workspace } from "@/lib/admin/types";
import { withChanges } from "@/lib/cms/defaults";
import type { SiteDoc } from "@/lib/cms/types";
import { Btn, Sheet, TextInput } from "./ui";
import { useDemoStore } from "./useDemoStore";
import { useLiveStore } from "./useLiveStore";

type Next<T> = T | ((now: T) => T);
const resolve = <T,>(next: Next<T>, now: T) => (typeof next === "function" ? (next as (now: T) => T)(now) : next);

type Question = { title: string; text: string; action: string; isDangerous?: boolean; /** A word that has to be typed first */ word?: string };

type Admin = {
  /** With a database, changes hold for everybody. Without one this is the demo, and everything stays in this browser. */
  isLive: boolean;
  /** The site with all changes that are not published yet */
  site: SiteDoc;
  /**
   * Changes one part of the site. It is saved right away as a draft and shows on the site after "Publish".
   * The note goes into the history, e.g. "Changed the prices".
   */
  change: <K extends keyof SiteDoc>(key: K, next: Next<SiteDoc[K]>, note: string) => void;
  /** Puts another state into the draft, e.g. an older version */
  replaceDraft: (draft: SiteChanges, note: string) => void;
  /** The parts of the site that differ from what is published */
  unpublished: (keyof SiteDoc)[];
  /**
   * `parts`: only these, e.g. the kill switch, which does not wait for the rest.
   * Says whether visitors see it now, which takes a moment with a database.
   */
  publish: (note?: string, parts?: (keyof SiteDoc)[]) => Promise<boolean>;
  discard: () => void;
  versions: Workspace["versions"];
  /** The published versions are large, so with a database they are loaded only when a screen needs them */
  loadVersions: () => Promise<Workspace>;
  office: Office;
  /** Says later whether it was kept. The screen shows it at once. */
  changeOffice: <K extends keyof Office>(key: K, next: Next<Office[K]>, note: string) => Promise<boolean>;
  log: LogEntry[];
  me: { id: string; name: string; email: string; role: Role };
  /** For a backup */
  workspace: Workspace;
  /** Whether everything has arrived on the server. Null in the demo. */
  saving: SaveStatus | null;
  /** Sends once more what the server did not take */
  tryAgain: () => void;
  /** Forgets what the server does not take */
  dropRefused: () => void;
  /** These are only there in the demo */
  team: TeamMember[];
  changeTeam: (next: Next<TeamMember[]>, note: string) => void;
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

type Props = { account: Account; onLogout: (reason?: "expired") => void; children: ReactNode };
export const AdminProvider = (props: Props) => (props.account.mode === "live" ? <LiveAdmin {...props} /> : <DemoAdmin {...props} />);

function DemoAdmin({ account, onLogout, children }: Props) {
  const messages = useMessages();
  const { workspace, isUnreadable, replace, ...store } = useDemoStore(account.name, messages.toast);
  if (isUnreadable)
    return (
      <Problem>
        This browser did not open its storage, so the panel cannot show your work. Nothing was deleted. Close other tabs of this site and try again. Private
        windows often do not allow it at all.
      </Problem>
    );
  if (!workspace) return <Opening />;
  return (
    <Panel
      account={account}
      messages={messages}
      store={{ ...store, workspace, saving: null, tryAgain: () => {}, dropRefused: () => {}, loadVersions: async () => workspace, replace }}
      logout={() => onLogout()}
    >
      {children}
    </Panel>
  );
}

const onlyInDemo = () => {
  throw new Error("This is only there in the demo");
};

function LiveAdmin({ account, onLogout, children }: Props) {
  const messages = useMessages();
  const { workspace, status, store } = useLiveStore({ ...account, onLost: messages.showLost, onEnd: () => onLogout("expired") });
  if (!workspace || !store)
    return status.state === "offline" ? <Problem>The server cannot be reached. Please check your internet connection.</Problem> : <Opening />;

  const logout = async () => {
    store.flush();
    // What was typed in the last second is still on its way
    for (let i = 0; store.hasUnsaved() && i < 20; i++) await new Promise((next) => window.setTimeout(next, 150));
    const isSure =
      !store.hasUnsaved() ||
      (await messages.confirm({
        title: "Log out without saving?",
        text: "Some changes have not arrived on the server yet. They are lost if you log out now.",
        action: "Log out",
        isDangerous: true,
      }));
    if (isSure) onLogout();
  };
  return (
    <Panel
      account={account}
      messages={messages}
      store={{ ...store, workspace, saving: status, loadVersions: store.loadAll, replace: onlyInDemo, reset: onlyInDemo }}
      logout={() => void logout()}
    >
      {children}
    </Panel>
  );
}

const Opening = () => <p className="p-10 text-center text-[0.9375rem] text-ink-300">Opening the panel …</p>;
const Problem = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto grid max-w-md justify-items-center gap-5 px-6 py-24 text-center">
    <p className="text-[0.9375rem] leading-normal text-pretty text-ink-500">{children}</p>
    <Btn tone="main" onClick={() => location.reload()}>
      Try again
    </Btn>
  </div>
);

/** Where the data is, in this browser or on the server. Both work with the same operations. */
type Store = Pick<Admin, "workspace" | "saving" | "tryAgain" | "dropRefused" | "loadVersions" | "reset"> & {
  latest: () => Workspace | null | undefined;
  /** Shows the changes at once, and says later whether they were kept */
  run: (operations: Operation[]) => Promise<boolean>;
  replace: (workspace: Workspace) => void;
};
type PanelProps = { account: Account; messages: ReturnType<typeof useMessages>; store: Store; logout: () => void; children: ReactNode };

function Panel({ account: { mode, id, name, email, role }, messages, store, logout, children }: PanelProps) {
  const { toast, confirm } = messages;
  const { workspace } = store;
  const { draft, live } = workspace;
  const isLive = mode === "live";
  const site = useMemo(() => withChanges(draft), [draft]);
  const unpublished = useMemo(() => unpublishedIn({ draft, live }), [draft, live]);
  const me = useMemo(() => ({ id, name, email, role }), [id, name, email, role]);

  /** `operations` works with the latest state, because a screen may change several things before React shows the first one */
  const run = async (operations: (now: Workspace) => Operation[]) => {
    const now = store.latest();
    if (role === "viewer") toast("This account can look, but not change anything.", "bad");
    return !!now && role !== "viewer" && store.run(operations(now));
  };
  const replace = (note: string, next: (now: Workspace) => Workspace) => {
    if (role === "viewer") return toast("This account can look, but not change anything.", "bad");
    const now = store.latest();
    if (now) store.replace(withEntry({ ...next(now), log: now.log }, { text: note, area: "system" }, name));
  };

  const admin: Admin = {
    isLive,
    site,
    change: (key, next, note) => void run((now) => [{ type: "site.set", key, value: resolve(next, withChanges(now.draft)[key]), note }]),
    replaceDraft: (next, note) => void run((now) => draftOperations(now.draft, next, note)),
    unpublished,
    publish: async (note = "", parts) => {
      const isDone = await run(() => [{ type: "site.publish", parts, note }]);
      if (isDone) toast(isLive ? "Published for every visitor." : "Published. In the demo, only this browser shows it.");
      return isDone;
    },
    discard: () => void run(() => [{ type: "site.discard", note: "Discarded the changes that were not published" }]),
    versions: workspace.versions,
    loadVersions: store.loadVersions,
    office: workspace.office,
    changeOffice: (key, next, note) => run(({ office }) => officeOperations(key, office[key], resolve(next, office[key]), note)),
    log: workspace.log,
    me,
    workspace,
    saving: store.saving,
    tryAgain: store.tryAgain,
    dropRefused: store.dropRefused,
    team: workspace.team,
    changeTeam: (next, note) => replace(note, (now) => ({ ...now, team: resolve(next, now.team) })),
    replaceWorkspace: (next, note) => replace(note, () => next),
    reset: store.reset,
    toast,
    confirm,
    logout,
  };
  return (
    <AdminContext value={admin}>
      {children}
      {messages.windows}
    </AdminContext>
  );
}

/** The short messages at the bottom, and the windows that ask or tell something */
function useMessages() {
  const [message, setMessage] = useState<{ text: string; tone: "good" | "bad"; id: number } | null>(null);
  const toastBox = useRef<HTMLDivElement>(null);
  const [question, setQuestion] = useState<(Question & { answer: (yes: boolean) => void }) | null>(null);
  const [typed, setTyped] = useState("");
  const [lost, setLost] = useState<Unsaved[]>([]);

  const toast = useCallback((text: string, tone: "good" | "bad" = "good") => setMessage({ text, tone, id: Date.now() }), []);
  useEffect(() => {
    if (!message) return;
    // Opened again for every message, so that it lies above a window that was opened since
    toastBox.current?.hidePopover?.();
    toastBox.current?.showPopover?.();
    const timer = window.setTimeout(() => setMessage(null), message.tone === "bad" ? 7000 : 3500);
    return () => window.clearTimeout(timer);
  }, [message]);
  const confirm = useCallback(
    (next: Question) =>
      new Promise<boolean>((answer) => {
        setTyped("");
        setQuestion({ ...next, answer });
      }),
    [],
  );
  const showLost = useCallback((next: Unsaved[]) => setLost((now) => [...now, ...next]), []);
  const answer = (yes: boolean) => {
    question?.answer(yes);
    setQuestion(null);
  };

  const windows = (
    <>
      <Sheet
        title="This was not saved"
        isOpen={lost.length > 0}
        onClose={() => setLost([])}
        size="sm"
        footer={
          <Btn tone="main" onClick={() => setLost([])}>
            OK
          </Btn>
        }
      >
        <UnsavedList items={lost} />
        <p className="mt-4 text-[0.9375rem] leading-normal text-pretty text-ink-300">Please check it and try again.</p>
      </Sheet>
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
      <div
        ref={toastBox}
        popover="manual"
        role="status"
        className="pointer-events-none fixed inset-x-0 top-auto bottom-5 m-0 w-full max-w-none justify-center overflow-visible border-0 bg-transparent px-4 open:flex print:hidden"
      >
        {message && (
          <p
            key={message.id}
            className={`max-w-md rounded-[16px] px-5 py-3.5 text-[0.9375rem] leading-snug text-white shadow-[0_10px_40px_rgba(6,25,26,0.35)] ${message.tone === "bad" ? "bg-[#b42318]" : "bg-ink-500"}`}
          >
            {message.text}
          </p>
        )}
      </div>
    </>
  );
  return { toast, confirm, showLost, windows };
}

/** Changes that are not on the server, each with the reason */
export const UnsavedList = ({ items }: { items: Unsaved[] }) => (
  <ul className="grid list-none gap-3 p-0">
    {items.map(({ text, reason, typed }, i) => (
      <li key={i} className="rounded-[16px] bg-neutral-300 px-4 py-3 text-[0.9375rem] leading-snug">
        <span className="block font-medium wrap-anywhere">{text}</span>
        <span className="mt-1 block text-pretty text-ink-300">{reason}</span>
        {typed && <span className="mt-2 block rounded-[10px] bg-white px-3 py-2 wrap-anywhere select-text">{typed}</span>}
      </li>
    ))}
  </ul>
);
