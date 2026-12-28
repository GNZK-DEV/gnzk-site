"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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

type SharedContextValue = {
  registerFrame: (page: PageKey, key: ProductKey, el: HTMLElement | null) => void;
  navigate: (href: string, linkEl?: HTMLElement | null, sharedKey?: ProductKey | null) => void;
  activeKey: ProductKey | null;
  isNavigating: boolean;
};

const SharedContext = createContext<SharedContextValue | null>(null);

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

export function TransitionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const reduce = useReducedMotion();

  const frames = useRef<Partial<Record<PageKey, Partial<Record<ProductKey, HTMLElement>>>>>({});
  const snapshots = useRef<Partial<Record<PageKey, Partial<Record<ProductKey, Snapshot>>>>>({});
  const pending = useRef<Pending | null>(null);
  const timer = useRef<number | null>(null);
  const lastHomeScroll = useRef(0);
  const prevPath = useRef(pathname);
  const isFirstPath = useRef(true);

  const [active, setActive] = useState<{ key: ProductKey; from: Snapshot; to: Rect | null } | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const armFallback = () => {
    clearTimer();
    timer.current = window.setTimeout(() => {
      pending.current = null;
      setActive(null);
    }, 1100);
  };

  const tryFinish = useCallback((key: ProductKey, targetPath: string) => {
    const p = pending.current;
    if (!p || p.key !== key || p.targetPath !== targetPath) return;
    const nextPage = pageOf(targetPath);
    const el = frames.current[nextPage]?.[key];
    if (!el) return;

    // Put the window where the target should be visible BEFORE measuring it.
    // "instant" is essential: html has scroll-behavior: smooth, so a plain
    // scrollTo(0, 0) would animate for a few hundred ms while we measure the
    // target far above the viewport. With scroll: false on router.push, this
    // also stays put afterwards.
    const top = nextPage === "home" ? (typeof p.scrollY === "number" ? p.scrollY : 0) : 0;
    window.scrollTo({ top, left: 0, behavior: "instant" as ScrollBehavior });
    const rect = rectOf(el);
    if (!rect) return;
    pending.current = null;
    clearTimer();
    setActive({ key, from: p.from, to: rect });
  }, []);

  const registerFrame = useCallback(
    (page: PageKey, key: ProductKey, el: HTMLElement | null) => {
      if (!el) return;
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
        p.scrollY = lastHomeScroll.current;
      }
      pending.current = p;
      setActive({ key: sharedKey, from, to: null });
      armFallback();
      // tryFinish() positions the window instantly once the target frame exists.
      router.push(href, { scroll: false });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pathname, reduce, router],
  );

  // Remember where the visitor was on the home page so "All work" returns there.
  useEffect(() => {
    if (pathname !== "/") return;
    const onScroll = () => {
      lastHomeScroll.current = window.scrollY;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
  useEffect(() => {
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
      np.scrollY = lastHomeScroll.current;
    }
    pending.current = np;
    setActive({ key, from, to: null });
    armFallback();
    requestAnimationFrame(() => tryFinish(key, pathname));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => () => clearTimer(), []);

  const value = useMemo<SharedContextValue>(
    () => ({
      registerFrame,
      navigate,
      activeKey: active?.key ?? null,
      isNavigating,
    }),
    [registerFrame, navigate, active?.key, isNavigating],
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
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => {
            if (pending.current) return;
            window.setTimeout(() => {
              if (!pending.current) setActive(null);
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
