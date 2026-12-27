import type { Workspace } from "@/lib/admin/types";
import type { Sending } from "./send-file";

/**
 * Where the demo of the admin panel keeps its data: in this browser. Nothing leaves the device, and nobody else sees the changes.
 * With a database, lib/admin/live-store.ts takes the place of the workspace, and only the files still go through here.
 */
const NAME = "clipbomber-demo";
const FLAG = `${NAME}-is-on`;
const PREVIEW = `${NAME}-preview`;
const RESCUE = `${NAME}-rescue`;

let opened: Promise<IDBDatabase> | undefined;

const open = () =>
  (opened ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("data");
      request.result.createObjectStore("files");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      opened = undefined;
      reject(request.error);
    };
  }));

async function run<T>(store: "data" | "files", mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await open();
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(store, mode);
    const request = action(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = transaction.onabort = () => reject(transaction.error ?? request.error);
  });
}

const channel = typeof BroadcastChannel === "undefined" ? undefined : new BroadcastChannel(NAME);

/** Whether the demo has been opened in this browser. Everybody else never downloads any of this. */
export const isDemoOn = () => localStorage.getItem(FLAG) === "yes";
export const setDemoOn = (isOn: boolean) => {
  if (isOn) localStorage.setItem(FLAG, "yes");
  else localStorage.removeItem(FLAG);
  channel?.postMessage("changed");
};

/** The preview inside the panel shows the draft, every other page what was published. `?preview=draft` starts it. */
export function showsDraft() {
  if (new URLSearchParams(location.search).get("preview") === "draft") sessionStorage.setItem(PREVIEW, "yes");
  return sessionStorage.getItem(PREVIEW) === "yes" && window.self !== window.top;
}

/** The latest state, if the tab was closed before the database had finished with it */
export async function readWorkspace() {
  const rescued = localStorage.getItem(RESCUE);
  if (!rescued) return run<Workspace | undefined>("data", "readonly", (store) => store.get("workspace"));
  const workspace = JSON.parse(rescued) as Workspace;
  // If that fails, the copy stays until it works
  await writeWorkspace(workspace).catch(() => {});
  return workspace;
}
export async function writeWorkspace(workspace: Workspace) {
  await run("data", "readwrite", (store) => store.put(workspace, "workspace"));
  localStorage.removeItem(RESCUE);
  channel?.postMessage("changed");
}
/** The one way to keep something while a tab closes. Without room for it, the last moment is lost. */
export function rescueWorkspace(workspace: Workspace) {
  try {
    localStorage.setItem(RESCUE, JSON.stringify(workspace));
  } catch {}
}

/** Calls back when another tab, or the panel around a preview, has changed something */
export function onWorkspaceChange(listener: () => void) {
  channel?.addEventListener("message", listener);
  return () => channel?.removeEventListener("message", listener);
}

const urls = new Map<string, Promise<string | undefined>>();
const idOf = (address: string) => address.slice("local:".length);
export const isLocal = (address: string | undefined): address is string => !!address?.startsWith("local:");

let isOnServer = false;
/** With a database, files go to the storage of the site instead of this browser. AdminProvider switches it on. */
export const keepFilesOnServer = (isOn: boolean) => {
  isOnServer = isOn;
};
export const areFilesOnServer = () => isOnServer;

/** Keeps a file and returns its address: "local:<id>" in the demo, or the one that every visitor can load it from */
export async function saveFile(file: Blob, sending?: Sending) {
  if (isOnServer) return (await import("./send-file")).sendFile(file, sending);
  const id = crypto.randomUUID();
  await run("files", "readwrite", (store) => store.put(file, id));
  return `local:${id}`;
}
export async function readFile(address: string) {
  if (isLocal(address)) return run<Blob | undefined>("files", "readonly", (store) => store.get(idOf(address)));
  const response = await fetch(address);
  return response.ok ? response.blob() : undefined;
}
export async function deleteFile(address: string) {
  urls.delete(address);
  await run("files", "readwrite", (store) => store.delete(idOf(address)));
}
export const listFiles = () => run<IDBValidKey[]>("files", "readonly", (store) => store.getAllKeys()).then((keys) => keys.map((key) => `local:${key}`));
/** For a backup: puts a file back under the address it had */
export const restoreFile = (address: string, file: Blob) => run("files", "readwrite", (store) => store.put(file, idOf(address)));

/** An address that <video> and <img> can load */
export function fileUrl(address: string) {
  let url = urls.get(address);
  if (!url) {
    url = readFile(address).then((file) => file && URL.createObjectURL(file));
    urls.set(address, url);
  }
  return url;
}

/** Forgets everything: data, files and the preview */
export async function clearWorkspace() {
  localStorage.removeItem(RESCUE);
  await run("data", "readwrite", (store) => store.clear());
  await run("files", "readwrite", (store) => store.clear());
  urls.clear();
  channel?.postMessage("changed");
}
