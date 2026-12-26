import type { Workspace } from "@/lib/admin/types";
import { deleteFile, listFiles, readFile, restoreFile } from "@/lib/cms/workspace";

/**
 * A backup is one file: a first line with "clipbomber-backup <length>", then that many bytes of JSON with the workspace and a list of
 * the uploaded files, then those files one after the other. Videos stay as they are, so the file is no bigger than they are together,
 * and nothing has to fit into the memory of a phone at once.
 */
const MARK = "clipbomber-backup";
const LONGEST_FIRST_LINE = 64;

type FileInfo = { address: string; type: string; size: number };
type Contents = { format: 1; savedAt: string; workspace: Workspace; files: FileInfo[] };
export type Backup = { savedAt: string; workspace: Workspace; files: { address: string; file: Blob }[] };

/** Its message is written for the person who chose the file */
export class BackupError extends Error {}

const readFiles = async () => {
  const files: Backup["files"] = [];
  for (const address of await listFiles()) {
    const file = await readFile(address);
    if (file) files.push({ address, file });
  }
  return files;
};

export async function packBackup(workspace: Workspace) {
  const files = await readFiles();
  const contents: Contents = {
    format: 1,
    savedAt: new Date().toISOString(),
    workspace,
    files: files.map(({ address, file }) => ({ address, type: file.type, size: file.size })),
  };
  const json = new Blob([JSON.stringify(contents)]);
  return new Blob([`${MARK} ${json.size}\n`, json, ...files.map(({ file }) => file)], { type: "application/octet-stream" });
}

/** How many files were uploaded in this browser, and how big they are together */
export async function sizeOfFiles() {
  const files = await readFiles();
  return { count: files.length, bytes: files.reduce((sum, { file }) => sum + file.size, 0) };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isWorkspace = (value: unknown): value is Workspace => {
  if (!isObject(value) || value.format !== 1 || !isObject(value.draft) || !isObject(value.live)) return false;
  const { office, versions, team, log } = value;
  if (![versions, team, log].every(Array.isArray) || !isObject(office) || !isObject(office.business)) return false;
  return [office.clients, office.leads, office.papers].every(Array.isArray);
};
const isFileList = (value: unknown): value is FileInfo[] =>
  Array.isArray(value) && value.every((entry) => isObject(entry) && String(entry.address).startsWith("local:") && Number.isSafeInteger(entry.size));

const NOT_OURS = "This is not a backup from this panel. Please choose a file whose name starts with “clipbomber-backup”.";

/** Reads a backup and checks it, without changing anything */
export async function readBackup(source: Blob): Promise<Backup> {
  const start = await source.slice(0, LONGEST_FIRST_LINE).text();
  const [firstLine, length] = start.match(new RegExp(`^${MARK} (\\d+)\\n`)) ?? [];
  if (!firstLine) throw new BackupError(NOT_OURS);

  let position = firstLine.length + Number(length);
  const cutOff = new BackupError("This backup is not complete. The download may have been interrupted. Please choose another one.");
  if (source.size < position) throw cutOff;
  let contents: Partial<Contents>;
  try {
    contents = JSON.parse(await source.slice(firstLine.length, position).text());
  } catch {
    throw new BackupError("This backup is damaged and cannot be read. Please choose another one.");
  }
  const { format, savedAt, workspace, files } = contents;
  if (format !== 1) throw new BackupError("This backup comes from another version of the panel and cannot be read here.");
  if (!savedAt || !isWorkspace(workspace) || !isFileList(files)) throw new BackupError(NOT_OURS);

  const parts = files.map(({ address, type, size }) => ({ address, file: source.slice(position, (position += size), type) }));
  if (source.size !== position) throw cutOff;
  return { savedAt, workspace, files: parts };
}

/** Puts the uploaded files of a backup into this browser */
export async function putFilesBack({ files }: Backup) {
  const needed = files.reduce((sum, { file }) => sum + file.size, 0);
  const { quota, usage } = (await navigator.storage?.estimate?.()) ?? {};
  const noSpace = new BackupError("There is not enough space in this browser for the uploaded files. Nothing was changed.");
  if (quota && quota - (usage ?? 0) < needed) throw noSpace;

  const before = new Set(await listFiles());
  try {
    for (const { address, file } of files) {
      if (before.has(address)) continue;
      // A copy, because the backup on the device may be moved or deleted. Deleting first forgets that the file was missing until now.
      const copy = new Blob([await file.arrayBuffer()], { type: file.type });
      await deleteFile(address);
      await restoreFile(address, copy);
    }
  } catch {
    for (const { address } of files) if (!before.has(address)) await deleteFile(address);
    throw noSpace;
  }
}

/** After a whole backup: files that belong to nothing any more only take up space */
export async function removeFilesExcept({ files }: Backup) {
  const kept = new Set(files.map(({ address }) => address));
  for (const address of await listFiles()) if (!kept.has(address)) await deleteFile(address);
}
