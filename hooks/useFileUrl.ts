"use client";

import { useEffect, useState } from "react";

/** The address to load a file from. A file that is kept in this browser ("local:…") first has to be opened, and is undefined until then. */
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
