"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { SmartLink } from "./SmartLink";
import { ArrowUpRight, Github } from "./icons";
import { LINKS } from "@/lib/content";

const NAV = [
  { href: "/#work", label: "Work", accent: "#E0B24A", match: "home" },
  { href: "/antiphon", label: "Antiphon", accent: "#E8A05C", match: "antiphon" },
  { href: "/hydra", label: "HYDRA", accent: "#25D9B4", match: "hydra" },
] as const;

function activeMatch(pathname: string) {
  if (pathname.startsWith("/antiphon")) return "antiphon";
  if (pathname.startsWith("/hydra")) return "hydra";
  return "home";
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const active = activeMatch(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = useCallback(
    (value: boolean | ((v: boolean) => boolean)) => {
      setOpenPath((prev) => {
        const currentlyOpen = prev === pathname;
        const next = typeof value === "function" ? value(currentlyOpen) : value;
        return next ? pathname : null;
      });
    },
    [pathname],
  );
  const reduce = useReducedMotion();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback(() => {
    setOpenPath(null);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFirst = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>("a, button");
      first?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const nodes = [
        toggleRef.current,
        ...(panelRef.current ? Array.from(panelRef.current.querySelectorAll<HTMLElement>("a, button")) : []),
      ].filter((el): el is HTMLElement => el != null && !el.hasAttribute("disabled"));
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const current = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (current === first || !current || !nodes.includes(current)) {
          e.preventDefault();
          last.focus();
        }
      } else if (current === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusFirst);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, setOpen]);

  const menuVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { duration: reduce ? 0 : 0.32, staggerChildren: reduce ? 0 : 0.06, delayChildren: reduce ? 0 : 0.08 } },
    exit: { opacity: 0, transition: { duration: reduce ? 0 : 0.2 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: reduce ? 0 : 26 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] as const } },
    exit: { opacity: 0, y: reduce ? 0 : 12, transition: { duration: reduce ? 0 : 0.15 } },
  };

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`} data-testid="site-header">
      <div className="header-inner">
        <SmartLink href="/" className="wordmark" aria-label="GNZK — home" onBeforeNavigate={close}>
          GNZ<span className="wordmark-k">K</span>
        </SmartLink>

        <nav className="desktop-nav" aria-label="Primary">
          {NAV.map((item) => {
            const isActive = active === item.match;
            return (
              <SmartLink
                key={item.href}
                href={item.href}
                className={`nav-link${isActive ? " is-active" : ""}`}
                style={{ ["--nav-accent" as string]: item.accent }}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
                {isActive && (
                  <motion.span layoutId="nav-underline" className="nav-underline" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
                )}
              </SmartLink>
            );
          })}
        </nav>

        <div className="header-actions">
          <a className="header-github" href={LINKS.github} target="_blank" rel="noopener noreferrer">
            <Github width={16} height={16} />
            <span>GitHub</span>
          </a>
          <SmartLink href="/#contact" className="btn btn-small btn-gold header-talk" onBeforeNavigate={close}>
            Let&apos;s talk
            <ArrowUpRight width={14} height={14} />
          </SmartLink>
          <button
            ref={toggleRef}
            type="button"
            className={`menu-toggle${open ? " is-open" : ""}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            variants={menuVariants}
            initial="hidden"
            animate="show"
            exit="exit"
          >
            <div className="mobile-menu-inner">
              <p className="eyebrow mobile-menu-eyebrow">Navigate</p>
              <nav className="mobile-nav" aria-label="Mobile">
                {NAV.map((item, i) => (
                  <motion.div key={item.href} variants={itemVariants}>
                    <SmartLink href={item.href} className="mobile-nav-link" onBeforeNavigate={close} style={{ ["--nav-accent" as string]: item.accent }}>
                      <span className="mobile-nav-index">0{i + 1}</span>
                      <span className="mobile-nav-label">{item.label}</span>
                      <ArrowUpRight width={22} height={22} />
                    </SmartLink>
                  </motion.div>
                ))}
              </nav>
              <motion.div className="mobile-menu-foot" variants={itemVariants}>
                <SmartLink href="/#contact" className="btn btn-gold mobile-menu-cta" onBeforeNavigate={close}>
                  Let&apos;s talk
                  <ArrowUpRight width={15} height={15} />
                </SmartLink>
                <a className="mobile-menu-mail" href="mailto:contact@gnzk.dev">
                  contact@gnzk.dev
                </a>
                <a className="mobile-menu-github" href={LINKS.github} target="_blank" rel="noopener noreferrer">
                  <Github width={16} height={16} />
                  GitHub
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
