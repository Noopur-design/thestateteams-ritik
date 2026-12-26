import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";

/** Asks before a link, or closing the tab, throws away something that is not saved */
export function useLeaveGuard(isUnsaved: boolean, onLeave: () => void) {
  const { confirm } = useAdmin();
  const router = useRouter();
  const latest = useRef({ confirm, onLeave });
  useEffect(() => {
    latest.current = { confirm, onLeave };
  });
  useEffect(() => {
    if (!isUnsaved) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = async (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.origin !== location.origin || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      event.stopPropagation();
      const yes = await latest.current.confirm({
        title: "Leave without saving?",
        text: "What you typed since the last time you saved is lost.",
        action: "Leave",
        isDangerous: true,
      });
      if (!yes) return;
      latest.current.onLeave();
      router.push(link.pathname + link.search);
    };
    window.addEventListener("beforeunload", onUnload);
    // Before React and the router see the click
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      window.removeEventListener("click", onClick, true);
    };
  }, [isUnsaved, router]);
}
