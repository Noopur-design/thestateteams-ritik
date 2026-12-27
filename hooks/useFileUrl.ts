"use client";

import { useEffect, useState } from "react";

/**
 * The address to load a file from. In the demo, files are kept in this browser ("local:…"): such a file first has to be opened, and is
 * undefined until then. Files in the storage of the site have an address that works as it is.
 */
export function useFileUrl(address: string | undefined) {
  const isLocal = !!address?.startsWith("local:");
  const [opened, setOpened] = useState<{ address: string; url: string | undefined }>();
  useEffect(() => {
    if (!address || !isLocal) return;
    let isGone = false;
    void import("@/lib/cms/workspace").then(({ fileUrl }) => fileUrl(address)).then((url) => !isGone && setOpened({ address, url }));
    return () => {
      isGone = true;
    };
  }, [address, isLocal]);
  if (!isLocal) return address;
  return opened?.address === address ? opened?.url : undefined;
}
