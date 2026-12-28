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
 */
export function SharedFrame({ page, product, accent, className, children }: Props) {
  const { registerFrame, activeKey } = useSharedTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerFrame(page, product, el);
  }, [page, product, registerFrame]);

  return (
    <div
      ref={ref}
      className={`shared-frame ${className || ""}${activeKey === product ? " is-sharing" : ""}`.trim()}
      data-shared-page={page}
      data-shared-key={product}
      data-accent={accent}
    >
      {children}
    </div>
  );
}
