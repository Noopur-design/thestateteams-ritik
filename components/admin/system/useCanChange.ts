"use client";

import { useAdmin } from "@/components/admin/AdminProvider";

/** Asked before a question or a file is opened. An account that may only look gets the reason at once. */
export function useCanChange() {
  const { me, toast } = useAdmin();
  return () => {
    if (me.role === "viewer") toast("This account can look, but not change anything.", "bad");
    return me.role !== "viewer";
  };
}
