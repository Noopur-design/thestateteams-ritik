import { useEffect, useRef, useState } from "react";
import { openLiveStore, type LiveStore, type SaveStatus, type Unsaved } from "@/lib/admin/live-store";
import type { Role, Workspace } from "@/lib/admin/types";
import { keepFilesOnServer } from "@/lib/cms/workspace";

/** The preview inside the panel asks here for the draft, which nobody else knows. See components/cms. */
const DRAFT_CHANNEL = "clipbomber-live-draft";

type Props = { id: string; name: string; role: Role; onLost: (lost: Unsaved[]) => void; onEnd: () => void };

/** The panel with a database: opens the state of the server, and sends every change to it */
export function useLiveStore({ id, name, role, onLost, onEnd }: Props) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [status, setStatus] = useState<SaveStatus>({ state: "saving", refused: [], isPublishing: false, isSwitching: false });
  const [store, setStore] = useState<LiveStore | null>(null);
  const tell = useRef({ onLost, onEnd });
  useEffect(() => {
    tell.current = { onLost, onEnd };
  });

  useEffect(() => {
    keepFilesOnServer(true);
    const opened = openLiveStore(
      { id, name, role },
      { onChange: setWorkspace, onStatus: setStatus, onLost: (lost) => tell.current.onLost(lost), onEnd: () => tell.current.onEnd() },
    );
    setStore(opened);
    void opened.start();
    const refresh = () => document.visibilityState === "visible" && void opened.refresh();
    const onHide = () => document.visibilityState === "hidden" && opened.flush(true);
    const onOnline = () => opened.flush();
    const onUnload = (event: BeforeUnloadEvent) => opened.hasUnsaved() && event.preventDefault();
    window.addEventListener("focus", refresh);
    window.addEventListener("online", onOnline);
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("visibilitychange", refresh);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      opened.close();
      keepFilesOnServer(false);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("visibilitychange", refresh);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [id, name, role]);

  const draft = workspace?.draft;
  useEffect(() => {
    if (!draft) return;
    const channel = new BroadcastChannel(DRAFT_CHANNEL);
    const post = () => channel.postMessage({ type: "draft", draft });
    channel.onmessage = ({ data }) => data?.type === "hello" && post();
    post();
    return () => channel.close();
  }, [draft]);

  return { workspace, status, store };
}
