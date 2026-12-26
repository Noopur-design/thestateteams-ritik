"use client";

import clsx from "clsx";
import { Maximize2, X } from "lucide-react";
import { useEffect, useRef, type ReactNode, type Ref, useImperativeHandle } from "react";
import { prefersReducedMotion } from "@/lib/device";
import { getInlineVideos } from "@/lib/inline-video";
import { smoothScroll } from "@/lib/smooth-scroll";
import { IconButton } from "./IconButton";

export type ModalHandle = { open: () => void; close: () => void };

type ModalProps = {
  /** Read out by screen readers, on the button and when the window opens */
  label: string;
  /** Replaces the standard round button. Any button or link inside it opens the window. Pass null for none. */
  trigger?: ReactNode;
  className?: string;
  children: ReactNode;
  onClose?: () => void;
  ref?: Ref<ModalHandle>;
};

/** A window over the page. Closes with the X, the Escape key or a click outside it. */
export function Modal({ label, trigger, className, children, onClose, ref }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const openedFrom = useRef<HTMLElement | null>(null);
  const isClosing = useRef(false);

  const videos = () => (dialog.current ? getInlineVideos(dialog.current) : []);

  const open = () => {
    const box = dialog.current;
    if (!box || box.open) return;
    openedFrom.current = document.activeElement as HTMLElement | null;
    content.current?.scrollTo(0, 0);
    box.showModal();
    smoothScroll.stop();
    const show = () => {
      box.classList.add("is-open");
      for (const video of videos()) video.play();
    };
    if (prefersReducedMotion()) show();
    else requestAnimationFrame(show);
  };

  const close = () => {
    const box = dialog.current;
    if (!box?.open || isClosing.current) return;
    isClosing.current = true;
    for (const video of videos()) video.pause();
    const finish = () => {
      // A second Escape closes the window at once. Then there is nothing left to do here.
      if (!isClosing.current) return;
      box.close();
      openedFrom.current?.focus();
    };
    if (prefersReducedMotion() || !overlay.current) return finish();
    const background = overlay.current;
    const onEnd = (event: TransitionEvent) => {
      if (event.target !== background || event.propertyName !== "opacity") return;
      background.removeEventListener("transitionend", onEnd);
      finish();
    };
    background.addEventListener("transitionend", onEnd);
    box.classList.remove("is-open");
  };

  useImperativeHandle(ref, () => ({ open, close }));

  // Give the page its scrolling back if it changes while the window is open
  useEffect(() => {
    const box = dialog.current;
    return () => {
      if (!box?.open) return;
      box.close();
      smoothScroll.start();
    };
  }, []);

  return (
    <div className={clsx("c-modal", className)}>
      {trigger !== null && (
        <div
          className="c-modal_trigger"
          onClick={(event) => {
            if (!(event.target as Element).closest("button, a")) return;
            event.preventDefault();
            open();
          }}
        >
          {trigger ?? <IconButton icon={Maximize2} label={`More about: ${label}`} size="md" className="mt-fluid-sm" />}
        </div>
      )}
      <dialog
        ref={dialog}
        className="c-modal_dialog"
        aria-label={label}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          dialog.current?.classList.remove("is-open");
          isClosing.current = false;
          smoothScroll.start();
          onClose?.();
        }}
      >
        <div ref={overlay} className="c-modal_overlay" aria-hidden="true" onClick={close} />
        <div className="c-modal_panel">
          <div className="c-modal_close">
            <IconButton icon={X} label="Close dialog" size="md" onClick={close} />
          </div>
          <div ref={content} className="c-modal_content" data-lenis-prevent="">
            {children}
          </div>
        </div>
      </dialog>
    </div>
  );
}
