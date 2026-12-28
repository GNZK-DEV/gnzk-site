"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import type { PageKey, ProductKey } from "@/lib/content";

type Rect = { x: number; y: number; width: number; height: number; borderRadius: string };

type Snapshot = Rect & {
  src: string;
  srcSet: string;
  sizes: string;
  fit: string;
  pos: string;
  accent: string;
};

type Pending = {
  key: ProductKey;
  from: Snapshot;
  targetPath: string;
  scrollY?: number;
};

/** How the real frame that matches the overlay is treated while the overlay is active. */
export type SharePhase = "hidden" | "revealed" | null;

type SharedContextValue = {
  registerFrame: (page: PageKey, key: ProductKey, el: HTMLElement | null) => void;
  navigate: (href: string, linkEl?: HTMLElement | null, sharedKey?: ProductKey | null) => void;
  activeKey: ProductKey | null;
  /** Set only while a shared-element flight is active, for the matching frame. */
  sharePhase: SharePhase;
  isNavigating: boolean;
};

const SharedContext = createContext<SharedContextValue | null>(null);

/** Timing of the shared-element flight (seconds) and of the target reveal (ms). */
const FLIGHT_DURATION = 0.62;
const REVEAL_DELAY = 250;

// useLayoutEffect on the client (restore scroll before the first paint after Back),
// useEffect during SSR to keep React quiet.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useSharedTransition() {
  const ctx = useContext(SharedContext);
  if (!ctx) throw new Error("useSharedTransition must be used inside TransitionProvider");
  return ctx;
}

function pageOf(path: string): PageKey {
  if (path.startsWith("/hydra")) return "hydra";
  if (path.startsWith("/antiphon")) return "antiphon";
  return "home";
}

function rectOf(el: HTMLElement): Rect | null {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  const cs = getComputedStyle(el);
  return {
    x: r.left,
    y: r.top,
    width: r.width,
    height: r.height,
    borderRadius: cs.borderRadius,
  };
}

function snapshotOf(el: HTMLElement): Snapshot | null {
  const rect = rectOf(el);
  if (!rect) return null;
  const img = el.querySelector("img");
  if (!img) return null;
  const ics = getComputedStyle(img);
  return {
    ...rect,
    src: img.currentSrc || img.src,
    srcSet: img.srcset || "",
    sizes: img.sizes || "",
    fit: ics.objectFit,
    pos: ics.objectPosition,
    accent: el.dataset.accent || "#E0B24A",
  };
}

function isOnScreen(rect: Rect, viewportHeight: number): boolean {
  return rect.y + rect.height > 8 && rect.y < viewportHeight - 8;
}

function instantScroll(top: number) {
  // html has scroll-behavior: smooth, so a plain scrollTo() would animate for a
  // few hundred ms while we measure the target. "instant" makes it immediate.
  window.scrollTo({ top, left: 0, behavior: "instant" as ScrollBehavior });
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const reduce = useReducedMotion();

  const frames = useRef<Partial<Record<PageKey, Partial<Record<ProductKey, HTMLElement>>>>>({});
  const snapshots = useRef<Partial<Record<PageKey, Partial<Record<ProductKey, Snapshot>>>>>({});
  const pending = useRef<Pending | null>(null);
  const timer = useRef<number | null>(null);
  const revealTimer = useRef<number | null>(null);
  // Live scroll position while "/" is mounted, and the value frozen at the
  // moment we leave "/". The frozen one is what Back/Forward and "All work" use.
  const homeScroll = useRef(0);
  const savedHomeScroll = useRef(0);
  const prevPath = useRef(pathname);
  const isFirstPath = useRef(true);

  const [active, setActive] = useState<{ key: ProductKey; from: Snapshot; to: Rect | null } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const clearRevealTimer = () => {
    if (revealTimer.current !== null) {
      window.clearTimeout(revealTimer.current);
      revealTimer.current = null;
    }
  };

  const armFallback = () => {
    clearTimer();
    timer.current = window.setTimeout(() => {
      // The destination never registered a frame: drop the overlay quietly.
      pending.current = null;
      setRevealed(false);
      setActive(null);
    }, 1100);
  };

  const tryFinish = useCallback((key: ProductKey, targetPath: string) => {
    const p = pending.current;
    if (!p || p.key !== key || p.targetPath !== targetPath) return;
    const nextPage = pageOf(targetPath);
    const el = frames.current[nextPage]?.[key];
    if (!el) return;

    // Put the window where the target should be BEFORE measuring it. For "/"
    // this is the remembered scroll position (Back/Forward or "All work").
    const top = nextPage === "home" ? (typeof p.scrollY === "number" ? p.scrollY : 0) : 0;
    instantScroll(top);
    const rect = rectOf(el);
    if (!rect) return;
    pending.current = null;
    clearTimer();

    if (!isOnScreen(rect, window.innerHeight)) {
      // The destination frame is outside the viewport (e.g. "All work" after a
      // direct load of a product page). Never fly an overlay to an off-screen
      // target: just drop the overlay and leave the restored page as it is.
      clearRevealTimer();
      setRevealed(false);
      setActive(null);
      return;
    }

    setActive({ key, from: p.from, to: rect });
    // The target is a plain, non-animated box at its final position, so the
    // rect measured above stays valid for the whole flight. Reveal it shortly
    // before the overlay lands: the last frames show the real frame at opacity
    // 1 underneath the overlay, so the hand-off has no jump and no fade-in.
    clearRevealTimer();
    revealTimer.current = window.setTimeout(() => setRevealed(true), REVEAL_DELAY);
  }, []);

  const registerFrame = useCallback(
    (page: PageKey, key: ProductKey, el: HTMLElement | null) => {
      if (!el) {
        const group = frames.current[page];
        if (group && group[key]) {
          delete group[key];
        }
        return;
      }
      frames.current[page] = { ...(frames.current[page] || {}), [key]: el };
      const snap = snapshotOf(el);
      if (snap) snapshots.current[page] = { ...(snapshots.current[page] || {}), [key]: snap };

      const p = pending.current;
      if (p && p.key === key && p.targetPath === window.location.pathname) {
        // Let layout settle for one frame before measuring the target.
        requestAnimationFrame(() => tryFinish(key, p.targetPath));
      }
    },
    [tryFinish],
  );

  const navigate = useCallback(
    (href: string, linkEl?: HTMLElement | null, sharedKey?: ProductKey | null) => {
      setIsNavigating(true);
      const url = new URL(href, window.location.href);
      const path = url.pathname;
      const currentPage = pageOf(pathname);
      const nextPage = pageOf(path);

      if (reduce || !sharedKey || currentPage === nextPage) {
        router.push(href);
        return;
      }

      const fromEl =
        (linkEl?.querySelector(`[data-shared-key="${sharedKey}"]`) as HTMLElement | null) ||
        frames.current[currentPage]?.[sharedKey] ||
        null;
      const from = fromEl ? snapshotOf(fromEl) : null;

      if (!from) {
        router.push(href);
        return;
      }

      const p: Pending = { key: sharedKey, from, targetPath: path };
      if (path === "/" && snapshots.current.home?.[sharedKey]) {
        // Going back to the portfolio: return to where the visitor was on "/".
        p.scrollY = currentPage === "home" ? homeScroll.current : savedHomeScroll.current;
      }
      pending.current = p;
      setRevealed(false);
      setActive({ key: sharedKey, from, to: null });
      armFallback();
      // tryFinish() positions the window instantly once the target frame exists.
      router.push(href, { scroll: false });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pathname, reduce, router],
  );

  // Remember where the visitor was on the home page so "All work" and the
  // browser Back button return there. The live value is only updated by real
  // scroll events while "/" is mounted; it is frozen into savedHomeScroll when
  // "/" unmounts. On a history return we deliberately do NOT read window.scrollY
  // here: the browser may still be at the previous page's position until
  // tryFinish() restores the saved one.
  useEffect(() => {
    if (pathname !== "/") return;
    const onScroll = () => {
      homeScroll.current = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      savedHomeScroll.current = homeScroll.current;
    };
  }, [pathname]);

  // Keep snapshots fresh while scrolling or resizing.
  useEffect(() => {
    const refresh = () => {
      (["home", "hydra", "antiphon"] as PageKey[]).forEach((page) => {
        const group = frames.current[page];
        if (!group) return;
        (Object.keys(group) as ProductKey[]).forEach((key) => {
          const el = group[key];
          if (!el) return;
          const snap = snapshotOf(el);
          if (snap) snapshots.current[page] = { ...(snapshots.current[page] || {}), [key]: snap };
        });
      });
    };
    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("resize", refresh);
    return () => {
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("resize", refresh);
    };
  }, []);

  // Browser back/forward and any client-side route change that bypassed navigate().
  // Runs as a layout effect so the restored scroll position is applied before the
  // destination page is painted (no flash of the top of the page).
  useIsoLayoutEffect(() => {
    const prev = prevPath.current;
    prevPath.current = pathname;

    if (isFirstPath.current) {
      isFirstPath.current = false;
      return;
    }

    if (isNavigating) {
      const t = window.setTimeout(() => setIsNavigating(false), 520);
      return () => window.clearTimeout(t);
    }

    // Not started by a click: e.g. browser back button or router.back().
    if (reduce) return;
    const p = pending.current;
    if (p && p.targetPath === pathname) {
      tryFinish(p.key, pathname);
      return;
    }

    const prevPage = pageOf(prev);
    const nextPage = pageOf(pathname);
    let key: ProductKey | null = null;
    if (prevPage === "home" && nextPage !== "home") key = nextPage;
    else if (prevPage !== "home" && nextPage === "home") key = prevPage;
    if (!key) return;

    const from = snapshots.current[prevPage]?.[key];
    if (!from) return;

    const np: Pending = { key, from, targetPath: pathname };
    if (pathname === "/" && snapshots.current.home?.[key]) {
      np.scrollY = savedHomeScroll.current;
      // Restore the position right away (before paint); tryFinish() re-applies it.
      instantScroll(np.scrollY);
    }
    pending.current = np;
    setRevealed(false);
    setActive({ key, from, to: null });
    armFallback();
    requestAnimationFrame(() => tryFinish(key, pathname));
  }, [pathname, isNavigating, reduce, tryFinish]);

  useEffect(
    () => () => {
      clearTimer();
      clearRevealTimer();
    },
    [],
  );

  const value = useMemo<SharedContextValue>(
    () => ({
      registerFrame,
      navigate,
      activeKey: active?.key ?? null,
      sharePhase: active ? (revealed ? "revealed" : "hidden") : null,
      isNavigating,
    }),
    [registerFrame, navigate, active, revealed, isNavigating],
  );

  return (
    <SharedContext.Provider value={value}>
      {children}
      <div className={`route-progress${isNavigating ? " is-active" : ""}`} aria-hidden="true" />
      {active && (
        <motion.div
          className="shared-overlay"
          data-testid="shared-overlay"
          data-shared-product={active.key}
          aria-hidden="true"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            zIndex: 300,
            overflow: "hidden",
            pointerEvents: "none",
            borderRadius: active.from.borderRadius,
            boxShadow: `0 34px 90px -24px rgba(0,0,0,.9), 0 0 0 1px ${active.from.accent}55, 0 0 100px -18px ${active.from.accent}88`,
            backgroundColor: "#12100C",
            willChange: "transform, width, height",
          }}
          initial={{
            x: active.from.x,
            y: active.from.y,
            width: active.from.width,
            height: active.from.height,
            opacity: 1,
            borderRadius: active.from.borderRadius,
          }}
          animate={
            active.to
              ? {
                  x: active.to.x,
                  y: active.to.y,
                  width: active.to.width,
                  height: active.to.height,
                  borderRadius: active.to.borderRadius,
                  opacity: 1,
                }
              : {}
          }
          transition={{ duration: FLIGHT_DURATION, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => {
            if (pending.current || !active.to) return;
            window.setTimeout(() => {
              if (pending.current) return;
              clearRevealTimer();
              setRevealed(false);
              setActive(null);
            }, 70);
          }}
        >
          <img
            src={active.from.src}
            srcSet={active.from.srcSet || undefined}
            sizes={active.from.sizes || undefined}
            alt=""
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: active.from.fit as CSSProperties["objectFit"],
              objectPosition: active.from.pos,
              display: "block",
            }}
          />
        </motion.div>
      )}
    </SharedContext.Provider>
  );
}
