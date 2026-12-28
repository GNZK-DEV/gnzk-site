"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useSharedTransition } from "./TransitionProvider";
import type { PageKey, ProductKey } from "@/lib/content";

type Props = {
  page: PageKey;
  product: ProductKey;
  accent: string;
  className?: string;
  children: ReactNode;
};

/**
 * Registers an image frame as the source/target of the cross-route shared-element
 * animation. The actual visual hand-off is rendered once by TransitionProvider.
 *
 * While a flight for this product is active the frame is hidden (it is either the
 * source being replaced by the overlay or the destination waiting for it) and is
 * then revealed in place shortly before the overlay lands, so the real frame is
 * already at opacity 1 when the overlay disappears.
 */
export function SharedFrame({ page, product, accent, className, children }: Props) {
  const { registerFrame, activeKey, sharePhase } = useSharedTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerFrame(page, product, el);
    return () => registerFrame(page, product, null);
  }, [page, product, registerFrame]);

  const sharing = activeKey === product && sharePhase !== null;
  const shareClass = sharing ? (sharePhase === "revealed" ? " is-revealing" : " is-sharing") : "";

  return (
    <div
      ref={ref}
      className={`shared-frame ${className || ""}${shareClass}`.trim()}
      data-shared-page={page}
      data-shared-key={product}
      data-accent={accent}
    >
      {children}
    </div>
  );
}
