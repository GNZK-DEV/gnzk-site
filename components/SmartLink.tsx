"use client";

import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { useSharedTransition } from "./TransitionProvider";
import type { ProductKey } from "@/lib/content";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  /** When set, clicking animates the matching shared frame into the next route. */
  sharedKey?: ProductKey;
  /** Optional callback fired before navigation (e.g. closing a menu). */
  onBeforeNavigate?: () => void;
};

export const SmartLink = forwardRef<HTMLAnchorElement, Props>(function SmartLink(
  { href, sharedKey, onBeforeNavigate, onClick, children, ...rest },
  ref,
) {
  const { navigate } = useSharedTransition();
  const external = /^https?:\/\//.test(href) || href.startsWith("mailto:");

  if (external) {
    const externalProps = href.startsWith("http")
      ? { target: "_blank", rel: "noopener noreferrer" }
      : {};
    return (
      <a ref={ref} href={href} {...externalProps} {...rest} onClick={onClick}>
        {children}
      </a>
    );
  }

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const url = new URL(href, window.location.href);
    // Same-page hash links scroll without touching the router.
    if (url.pathname === window.location.pathname && url.hash) {
      e.preventDefault();
      onBeforeNavigate?.();
      const el = document.getElementById(url.hash.slice(1));
      if (el) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        window.history.replaceState(null, "", url.hash);
      }
      return;
    }

    if (url.pathname === window.location.pathname && !url.hash) {
      e.preventDefault();
      onBeforeNavigate?.();
      return;
    }

    e.preventDefault();
    onBeforeNavigate?.();
    navigate(url.pathname + url.hash, e.currentTarget, sharedKey ?? null);
  };

  return (
    <a ref={ref} href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
});
