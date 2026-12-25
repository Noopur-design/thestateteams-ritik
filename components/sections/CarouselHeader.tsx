import type { ReactNode } from "react";

/** Title above a carousel, with room for a button on the right */
export function CarouselHeader({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <>
      <div className="heading-xl max-w-[20ch] self-start sm:col-start-1 sm:col-end-9">{children}</div>
      {action && <div className="flex sm:col-start-10 sm:col-end-15 sm:justify-end sm:self-end">{action}</div>}
    </>
  );
}
