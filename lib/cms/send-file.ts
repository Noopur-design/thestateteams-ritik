import { api, ApiFailure } from "@/lib/admin/api";
import { examine, type Ticket } from "./upload-rules";

export type Sending = {
  /** From 0 to 1 */
  onProgress?: (part: number) => void;
  /** Stops it */
  signal?: AbortSignal;
};

/** Above this, a file goes in several pieces, and only a lost piece is sent again */
const LARGE = 20e6;

/** fetch() cannot say how much has been sent */
const put = (url: string, file: Blob, { onProgress, signal }: Sending) =>
  new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("Content-Type", "application/octet-stream");
    request.upload.onprogress = ({ loaded, total }) => onProgress?.(loaded / total);
    request.onload = () => {
      if (request.status < 300) return resolve();
      const { error } = readJson(request.responseText);
      reject(new ApiFailure(request.status, error?.code ?? "internal", error?.message ?? "The file could not be sent. Please try again."));
    };
    request.onerror = () => reject(lost());
    request.onabort = () => reject(signal?.reason);
    signal?.addEventListener("abort", () => request.abort(), { once: true });
    request.send(file);
  });
const lost = () => new ApiFailure(0, "offline", "The connection broke off while the file was sent. Please try again.");
const readJson = (text: string): { error?: { code: string; message: string } } => {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
};

/** Sends a file to the storage of the site and returns its address there. Errors of the kind ApiFailure can be shown as they are. */
export async function sendFile(file: Blob, sending: Sending = {}): Promise<string> {
  const { signal, onProgress } = sending;
  const { type, problem } = await examine(file);
  if (!type) throw new ApiFailure(422, "invalid", problem);
  const name = (file instanceof File && file.name.trim().slice(0, 200)) || "Picture";
  const { data: ticket } = await api<Ticket>("uploads", { method: "POST", body: { name, mime: type, size: file.size }, key: crypto.randomUUID(), signal });
  if (ticket.way === "server") await put(`/api/v1/uploads/${ticket.id}/file`, file, sending);
  else {
    const blob = await import("@vercel/blob/client");
    try {
      await blob.put(ticket.path, file, {
        access: "public",
        token: ticket.token,
        contentType: type,
        multipart: file.size > LARGE,
        abortSignal: signal,
        onUploadProgress: ({ percentage }) => onProgress?.(percentage / 100),
      });
    } catch (error) {
      signal?.throwIfAborted();
      if (error instanceof Error && error.message.startsWith("Vercel Blob:"))
        throw new ApiFailure(
          502,
          "storage_refused",
          "The storage did not take the file. Please try again. If that does not help, look at Storage in your Vercel account: it may be full.",
        );
      throw lost();
    }
  }
  // Everything is there. What is left is the check on the server.
  onProgress?.(1);
  const { data } = await api<{ url: string }>(`uploads/${ticket.id}/complete`, { method: "POST", signal });
  return data.url;
}
