"use client";

import clsx from "clsx";
import { Eye, LogOut, Menu, X } from "lucide-react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/icons/LogoMark";
import type { Role } from "@/lib/admin/types";
import type { PanelState } from "@/lib/server/auth/panel-state";
import { OwnServerContext } from "./hosting";
import { LivePanel } from "./account/LivePanel";
import { AdminProvider, useAdmin } from "./AdminProvider";
import { DEMO, Login } from "./Login";
import { SaveState } from "./SaveState";
import { LoginSkeleton, Opening, ScreenSkeleton } from "./skeletons";
import { canOpen, groups, linkFor, startOf } from "./navigation";
import { Btn, Empty, IconBtn, Tag } from "./ui";

const SESSION = "clipbomber-demo-session";

/** The login, and behind it the panel with its menu */
export function AdminShell({ panel, children }: { panel: PanelState; children: ReactNode }) {
  // Whoever opens an invitation has no login yet
  if (usePathname() === "/admin/welcome") return children;
  const frame = <Frame>{children}</Frame>;
  if (panel.mode === "demo") return <DemoPanel>{frame}</DemoPanel>;
  return (
    <OwnServerContext value={panel.isOwnServer}>
      <LivePanel panel={panel}>{frame}</LivePanel>
    </OwnServerContext>
  );
}

/** Without a database: everybody chooses a role, and everything stays in the browser */
function DemoPanel({ children }: { children: ReactNode }) {
  /** Undefined until the browser has been asked */
  const [role, setRole] = useState<Role | null>();
  const router = useRouter();
  const isStart = usePathname() === "/admin";
  useEffect(() => setRole(localStorage.getItem(SESSION) as Role | null), []);
  // Most of those who open the start page have not chosen a role yet
  if (role === undefined) return isStart ? <LoginSkeleton /> : <Opening />;
  if (!role)
    return (
      <Login
        onLogin={(next) => {
          localStorage.setItem(SESSION, next);
          setRole(next);
          if (next === "accounts") router.replace(startOf(next));
        }}
      />
    );
  return (
    <AdminProvider
      account={{ mode: "demo", id: "demo", name: "Demo account", email: DEMO.email, role }}
      onLogout={() => {
        localStorage.removeItem(SESSION);
        setRole(null);
        router.replace("/admin");
      }}
    >
      {children}
    </AdminProvider>
  );
}

const PATIENCE_MS = 200;
/** Whether the screen behind a link takes long to come. Most are there at once, because the menu loads them ahead. */
function useIsScreenSlow(pathname: string) {
  /** The screen that was left behind, or "" */
  const [slowFrom, setSlowFrom] = useState("");
  useEffect(() => {
    let timer = 0;
    const stop = () => {
      window.clearTimeout(timer);
      setSlowFrom("");
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href^='/admin']");
      // An open window stays until the new screen is there
      if (!link || link.closest("dialog") || link.target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      window.clearTimeout(timer);
      if (new URL(link.href).pathname === pathname) stop();
      else timer = window.setTimeout(() => setSlowFrom(pathname), PATIENCE_MS);
    };
    document.addEventListener("click", onClick);
    // Back to the same screen with another ?query cancels what was on its way
    window.addEventListener("popstate", stop);
    return () => {
      stop();
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", stop);
    };
  }, [pathname]);
  return slowFrom === pathname;
}

function Frame({ children }: { children: ReactNode }) {
  const { me, isLive, site, unpublished, publish, discard, confirm, logout, saving } = useAdmin();
  const pathname = usePathname();
  const [isOpen, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }
  const isSlow = useIsScreenSlow(pathname);
  const current = linkFor(pathname);
  // On low screens the menu scrolls, and the current screen may be further down
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    menu.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
  }, [current?.href, isOpen]);
  const isAllowed = !current || canOpen(me.role, current.area);

  // The papers print without the panel around them
  if (isAllowed && pathname.endsWith("/print")) return children;

  return (
    <div className="flex min-h-dvh bg-neutral-300 text-ink-500">
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex w-[17rem] flex-col bg-ink-500 text-white transition-[translate,visibility] duration-200 md:visible md:translate-x-0",
          !isOpen && "invisible -translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4">
          <NextLink href={startOf(me.role)} className="flex items-center gap-2.5">
            <LogoMark className="h-6 w-auto text-accent" />
            <span className="text-[1.1875rem] leading-none font-bold tracking-[-0.03em]">{site.name}</span>
          </NextLink>
          <button
            type="button"
            aria-label="Close the menu"
            onClick={() => setOpen(false)}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 md:hidden"
          >
            <X className="size-4.5" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Panel" ref={menu} className="grid min-h-0 grow content-start gap-4 overflow-y-auto px-3 pb-6">
          {groups.map(({ title, links }) => {
            const allowed = links.filter(({ area }) => canOpen(me.role, area));
            if (!allowed.length) return null;
            return (
              <div key={title}>
                {title && <h2 className="px-3 pb-1.5 text-[0.8125rem] leading-none font-medium text-ink-200">{title}</h2>}
                <ul className="grid list-none gap-0.5 p-0">
                  {allowed.map(({ href, label, icon: Icon }) => (
                    <li key={href}>
                      <NextLink
                        href={href}
                        // With its content, which is small, so that a click shows the screen at once
                        prefetch
                        aria-current={current?.href === href ? "page" : undefined}
                        className="flex min-h-10 items-center gap-3 rounded-[12px] md:min-h-9 px-3 text-[0.9375rem] leading-none font-medium text-white/85 transition-colors hover:bg-white/8 aria-[current]:bg-accent aria-[current]:text-ink-500"
                      >
                        <Icon className="size-4.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                        {label}
                        {href === "/admin/kill-switch" && site.switches.isOffline && !saving?.isSwitching && (
                          <span className="ml-auto rounded-full bg-[#b42318] px-2 py-1 text-[0.6875rem] font-semibold text-white">On</span>
                        )}
                      </NextLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
        <div className="flex items-center justify-between gap-3 border-t border-white/12 px-5 py-4">
          {isLive ? (
            <NextLink
              href="/admin/account"
              aria-current={pathname === "/admin/account" ? "page" : undefined}
              className="-m-2 min-w-0 rounded-[12px] p-2 text-[0.875rem] leading-snug hover:bg-white/8 aria-[current]:bg-white/12"
            >
              <span className="block truncate font-medium">{me.name}</span>
              <span className="text-ink-200">Your account</span>
            </NextLink>
          ) : (
            <p className="min-w-0 text-[0.875rem] leading-snug">
              <span className="block truncate font-medium">{me.name}</span>
              <span className="text-ink-200 capitalize">{me.role}</span>
            </p>
          )}
          <button
            type="button"
            aria-label="Log out"
            title="Log out"
            onClick={logout}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/18"
          >
            <LogOut className="size-4.5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </aside>
      {isOpen && <button type="button" aria-label="Close the menu" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-ink-500/50 md:hidden" />}

      <div className="flex min-w-0 grow flex-col md:pl-[17rem]">
        <div className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center gap-2 bg-neutral-300/95 px-4 py-2.5 shadow-[0_1px_0_rgba(13,46,48,0.1)] sm:px-6 md:px-8">
          <IconBtn icon={Menu} label="Open the menu" tone="outline" className="md:hidden" onClick={() => setOpen(true)} />
          {!isLive && <Tag tone="warn">Demo</Tag>}
          <SaveState />
          <span className="ml-auto" />
          <a
            href="/"
            target="_blank"
            className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[0.875rem] leading-none font-medium ring-1 ring-ink-500/15 ring-inset"
          >
            <Eye className="size-4" strokeWidth={2} aria-hidden="true" />
            View site
          </a>
          {canOpen(me.role, "site") && me.role !== "viewer" && (
            <>
              {unpublished.length > 0 && (
                <Btn
                  size="sm"
                  tone="outline"
                  onClick={async () => {
                    const yes = await confirm({
                      title: "Discard the changes?",
                      text: "Everything since the last time you published goes back to how it was.",
                      action: "Discard",
                      isDangerous: true,
                    });
                    if (yes) discard();
                  }}
                >
                  Discard
                </Btn>
              )}
              <Btn size="sm" tone="accent" disabled={!unpublished.length} onClick={() => publish()}>
                {unpublished.length ? (
                  <>
                    Publish<span className="-ml-1 max-sm:hidden">changes</span>
                  </>
                ) : saving?.isPublishing ? (
                  saving.state === "offline" ? (
                    "Not published yet"
                  ) : (
                    "Publishing …"
                  )
                ) : (
                  "All published"
                )}
              </Btn>
            </>
          )}
        </div>
        {/* The old screen keeps its place while the next one is slow: nothing in it is lost, and Back finds the list where it was */}
        <main className="grid grid-cols-[minmax(0,1fr)]">
          {isSlow && (
            <div className="sticky top-16 col-start-1 row-start-1 h-[calc(100dvh-4rem)] self-start overflow-hidden">
              <ScreenSkeleton />
            </div>
          )}
          <div className={clsx("col-start-1 row-start-1", isSlow && "invisible")}>
            {isAllowed ? (
              children
            ) : (
              <div className="p-6">
                <Empty icon={LogOut} title="Your account cannot open this" text="Ask the owner for access, or go back to a part of the panel that is yours." />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
