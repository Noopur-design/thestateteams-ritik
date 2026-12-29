"use client";

import { usePathname } from "next/navigation";
import { PostPage } from "@/components/pages/PostPage";

/** The server does not know this article. In the demo and in the preview of the panel it may be one that only this browser has. */
export default function NotFound() {
  return <PostPage slug={usePathname().split("/")[2] ?? ""} body="" isUnknown />;
}
