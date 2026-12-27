"use client";

import { Download, FolderOpen, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { Btn, Panel, today } from "@/components/admin/ui";
import type { Workspace } from "@/lib/admin/types";
import { withChanges } from "@/lib/cms/defaults";
import type { SiteDoc } from "@/lib/cms/types";
import { BackupError, packBackup, putFilesBack, readBackup, removeFilesExcept, sizeOfFiles, type Backup } from "./backup";
import { countExamples, isOwn, numbersWithoutExamples } from "./examples";
import { RestoreSheet, type Scope } from "./RestoreSheet";
import { useCanChange } from "./useCanChange";

export function BackupTab() {
  if (useAdmin().isLive) return <SaveCopy />;
  return (
    <>
      <SaveBackup />
      <OpenBackup />
      <RemoveExamples />
      <StartAgain />
    </>
  );
}

/** Gives a file to the browser to save */
function download(content: Blob, name: string) {
  const url = URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** With a database, putting back is the work of the hosting: one file must not replace what several people work on */
function SaveCopy() {
  const { loadVersions, toast } = useAdmin();
  const [isBusy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const { draft, live, versions, office, log } = await loadVersions();
      const copy = { savedAt: new Date().toISOString(), draft, live, versions, office, log };
      download(new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" }), `clipbomber-copy-${today()}.json`);
      toast("The copy is being downloaded.");
    } catch {
      toast("The copy could not be made. Please check your internet connection and try again.", "bad");
    }
    setBusy(false);
  };
  return (
    <Panel
      title="Download a copy"
      text="One file with the website, enquiries, clients, quotations, invoices, settings and the latest changes. It holds client data, so keep it in a safe place."
    >
      <Btn tone="main" icon={Download} disabled={isBusy} onClick={() => void save()}>
        {isBusy ? "Making the file" : "Download the copy"}
      </Btn>
      <p className="mt-4 max-w-[68ch] text-[0.875rem] leading-normal text-pretty text-ink-300">
        The file is for your records and for another program. Videos and pictures are in it as links, not as files. It cannot be put back here: an older version
        of the website is under “Published versions”, and if data is ever lost, your developer gets it back from the backup of the database.
      </p>
    </Panel>
  );
}

const megabytes = (bytes: number) => (bytes < 1e5 ? "less than 0.1 MB" : `${(bytes / 1e6).toLocaleString("en-IN", { maximumFractionDigits: 1 })} MB`);

function SaveBackup() {
  const { workspace, toast } = useAdmin();
  const [files, setFiles] = useState<{ count: number; bytes: number }>();
  const [isBusy, setBusy] = useState(false);
  useEffect(() => {
    let isGone = false;
    sizeOfFiles().then(
      (size) => !isGone && setFiles(size),
      () => {},
    );
    return () => {
      isGone = true;
    };
  }, []);

  const save = async () => {
    setBusy(true);
    try {
      download(await packBackup(workspace), `clipbomber-backup-${today()}.backup`);
      toast("The backup is being downloaded.");
    } catch {
      toast("The backup could not be made. The uploads may be too big for this device.", "bad");
    }
    setBusy(false);
  };

  return (
    <Panel
      title="Download a backup"
      text="One file with everything in this panel: the website, your uploads, enquiries, clients, quotations, invoices, settings and history. It holds client data, so keep it in a safe place."
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Btn tone="main" icon={Download} disabled={isBusy} onClick={() => void save()}>
          {isBusy ? "Making the file" : "Download the backup"}
        </Btn>
        {files && (
          <p className="text-[0.875rem] text-ink-300">
            {files.count
              ? `With ${files.count} uploaded ${files.count === 1 ? "file" : "files"}, about ${megabytes(files.bytes)}.`
              : "You have no uploaded files yet."}
          </p>
        )}
      </div>
      <p className="mt-4 max-w-[68ch] text-[0.875rem] leading-normal text-pretty text-ink-300">
        Everything here is stored in this browser only. Some browsers, such as Safari, delete it when a website has not been opened for a while, so save a
        backup from time to time.
      </p>
    </Panel>
  );
}

/** Replaces everything, or only the website or the office part of it */
/** The website of the backup, with everything in the library that was uploaded after it */
const withNewer = (old: Partial<SiteDoc>, now: Partial<SiteDoc>): Partial<SiteDoc> => {
  const known = withChanges(old).media;
  const newer = withChanges(now).media.filter(({ id }) => !known.some((item) => item.id === id));
  return newer.length ? { ...old, media: [...newer, ...known] } : old;
};
const mixed = (now: Workspace, { workspace: old }: Backup, scope: Scope): Workspace => {
  if (scope === "site") return { ...now, draft: withNewer(old.draft, now.draft), live: withNewer(old.live, now.live), versions: old.versions };
  if (scope === "office") return { ...now, office: old.office };
  return old;
};
const notes: Record<Scope, string> = {
  all: "Put a backup back",
  site: "Put the website back from a backup",
  office: "Put enquiries, clients and papers back from a backup",
};

function OpenBackup() {
  const { workspace, replaceWorkspace, toast } = useAdmin();
  const canChange = useCanChange();
  const input = useRef<HTMLInputElement>(null);
  const [backup, setBackup] = useState<Backup>();
  const [problem, setProblem] = useState("");
  const [isBusy, setBusy] = useState(false);

  const read = async (file: File | undefined) => {
    if (!file) return;
    setProblem("");
    try {
      setBackup(await readBackup(file));
    } catch (error) {
      setProblem(error instanceof BackupError ? error.message : "This file could not be read. Please try again.");
    }
  };
  const putBack = async (scope: Scope) => {
    if (!backup) return;
    setBusy(true);
    try {
      if (scope !== "office") await putFilesBack(backup);
      replaceWorkspace(mixed(workspace, backup, scope), notes[scope]);
      if (scope === "all") await removeFilesExcept(backup);
      toast("The backup is back.");
    } catch (error) {
      toast(error instanceof BackupError ? error.message : "The backup could not be put back.", "bad");
    }
    setBusy(false);
    setBackup(undefined);
  };

  return (
    <Panel title="Put a backup back" text="Choose a file that was downloaded here. You see what is in it before anything changes.">
      <input
        ref={input}
        type="file"
        hidden
        aria-label="Backup file"
        onChange={(event) => {
          void read(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <Btn icon={FolderOpen} onClick={() => canChange() && input.current?.click()}>
        Choose a backup
      </Btn>
      {problem && (
        <p role="alert" className="mt-3 max-w-[60ch] text-[0.9375rem] leading-normal text-pretty text-[#b42318]">
          {problem}
        </p>
      )}
      {backup && <RestoreSheet backup={backup} isBusy={isBusy} onRestore={(scope) => void putBack(scope)} onClose={() => !isBusy && setBackup(undefined)} />}
    </Panel>
  );
}

function RemoveExamples() {
  const { office, team, changeOffice, changeTeam, confirm, toast } = useAdmin();
  const canChange = useCanChange();
  const count = countExamples({ office, team });

  const remove = async () => {
    if (!canChange()) return;
    const yes = await confirm({
      title: "Remove the examples?",
      text: `${count} example enquiries, clients, quotations, invoices and team members go away. Your own entries stay.`,
      action: "Remove them",
      isDangerous: true,
    });
    if (!yes) return;
    const note = "Removed the examples";
    void changeOffice("business", (now) => numbersWithoutExamples(now, office.papers), note);
    void changeOffice("clients", (now) => now.filter(isOwn), note);
    void changeOffice("leads", (now) => now.filter(isOwn), note);
    void changeOffice("papers", (now) => now.filter(isOwn), note);
    changeTeam((now) => now.filter(isOwn), note);
    toast("The examples are gone.");
  };

  return (
    <Panel
      title="Remove the examples"
      text={
        count
          ? `There are ${count} example entries, so that you can try everything. Remove them before you start with real clients.`
          : "There are no example entries left."
      }
    >
      {count > 0 && (
        <Btn tone="warn" icon={Trash2} onClick={() => void remove()}>
          Remove the examples
        </Btn>
      )}
    </Panel>
  );
}

function StartAgain() {
  const { confirm, reset, toast } = useAdmin();
  const canChange = useCanChange();
  const start = async () => {
    if (!canChange()) return;
    const yes = await confirm({
      title: "Start again?",
      text: "All changes, uploads, clients, quotations and invoices in this browser are deleted. Only a backup can bring them back.",
      action: "Delete everything",
      isDangerous: true,
      word: "RESET",
    });
    if (yes) await reset().catch(() => toast("That did not work. Please close other tabs with this website and try again.", "bad"));
  };
  return (
    <Panel title="Start again" text="Deletes everything in this browser and opens the demo as it was on the first day. The public website is not affected.">
      <Btn tone="danger" icon={RotateCcw} onClick={() => void start()}>
        Delete everything and start again
      </Btn>
    </Panel>
  );
}
