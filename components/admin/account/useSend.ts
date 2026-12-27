import { use, useState } from "react";
import { ApiFailure } from "@/lib/admin/api";
import { SessionContext } from "./session";

/** For a form that talks to the server: whether it is busy, and what went wrong at which field */
export function useSend() {
  const end = use(SessionContext);
  const [isBusy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ApiFailure | null>(null);
  /** Runs the work, and returns whether it went well */
  const send = async (work: () => Promise<unknown>) => {
    if (isBusy) return false;
    setBusy(true);
    setFailure(null);
    try {
      await work();
      return true;
    } catch (error) {
      if (error instanceof ApiFailure && error.status === 401) end("expired");
      setFailure(error instanceof ApiFailure ? error : new ApiFailure(0, "internal", "Something went wrong. Please try again."));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const fields = failure?.fields ?? {};
  return {
    isBusy,
    send,
    fields,
    /** What belongs to no field of the form */
    problem: failure && !Object.keys(fields).length ? failure.message : undefined,
    clear: () => setFailure(null),
  };
}
