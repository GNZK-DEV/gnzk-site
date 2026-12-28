"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Close } from "./icons";
import { GALLERY } from "@/lib/content";

export function Gallery() {
  const reduce = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusId = useRef<string | null>(null);

  const open = (id: string, i: number) => {
    returnFocusId.current = id;
    setOpenId(id);
    setIndex(i);
  };

  const close = useCallback(() => {
    setOpenId(null);
    const id = returnFocusId.current;
    window.setTimeout(() => {
      if (id) triggers.current[id]?.focus();
    }, 30);
  }, []);

  const go = useCallback((dir: number) => {
    setIndex((i) => (i + dir + GALLERY.length) % GALLERY.length);
  }, []);

  useEffect(() => {
    if (!openId) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Tab") {
        const nodes = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("button") || []);
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [openId, close, go]);

  const active = openId ? GALLERY[index] : null;
  const layoutKey = openId ? `gallery-${openId}` : null;

  return (
    <>
      <div className="gallery-grid" data-testid="gallery-grid">
        {GALLERY.map((item, i) => (
          <figure key={item.id} className={`gallery-item gallery-${item.span}`}>
            <motion.button
              ref={(el) => {
                triggers.current[item.id] = el;
              }}
              type="button"
              className="gallery-thumb"
              onClick={() => open(item.id, i)}
              aria-label={`Open larger image: ${item.title}`}
              data-testid={`gallery-thumb-${item.id}`}
              whileHover={reduce ? undefined : { y: -4 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
            >
              <motion.span className="gallery-img-motion" layoutId={`gallery-${item.id}`}>
                <img
                  src={`/media/antiphon/${item.name}-800.webp`}
                  srcSet={`/media/antiphon/${item.name}-800.webp 800w, /media/antiphon/${item.name}-1400.webp 1400w`}
                  sizes="(max-width: 900px) 92vw, (max-width: 1240px) 46vw, 560px"
                  alt={item.alt}
                  width={item.w}
                  height={item.h}
                  loading="lazy"
                  draggable={false}
                />
                <span className="gallery-zoom" aria-hidden="true">
                  <ArrowUpRight width={16} height={16} />
                </span>
              </motion.span>
            </motion.button>
            <figcaption>
              <span className="gallery-cap-title">{item.title}</span>
              <span className="gallery-cap-text">{item.caption}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <AnimatePresence>
        {active && layoutKey && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Image viewer: ${active.title}`}
            data-testid="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.25 }}
          >
            <div className="lightbox-backdrop" onClick={close} aria-hidden="true" />
            <div ref={dialogRef} className="lightbox-inner">
              <div className="lightbox-bar">
                <span className="mono-label lightbox-count">
                  {String(index + 1).padStart(2, "0")} / {String(GALLERY.length).padStart(2, "0")}
                </span>
                <button ref={closeRef} type="button" className="lightbox-close" onClick={close} aria-label="Close image viewer" data-testid="lightbox-close">
                  <Close width={20} height={20} />
                </button>
              </div>

              <motion.div className="lightbox-stage" layoutId={layoutKey} transition={{ duration: reduce ? 0.01 : 0.5, ease: [0.22, 1, 0.36, 1] }}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={active.id}
                    src={`/media/antiphon/${active.name}-1400.webp`}
                    srcSet={`/media/antiphon/${active.name}-800.webp 800w, /media/antiphon/${active.name}-1400.webp 1400w`}
                    sizes="(max-width: 1000px) 94vw, 1100px"
                    alt={active.alt}
                    initial={{ opacity: 0, scale: reduce ? 1 : 1.015 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0.01 : 0.22 }}
                    draggable={false}
                  />
                </AnimatePresence>
              </motion.div>

              <div className="lightbox-foot">
                <div className="lightbox-copy">
                  <p className="lightbox-title">{active.title}</p>
                  <p className="lightbox-caption">{active.caption}</p>
                </div>
                <div className="lightbox-nav">
                  <button type="button" className="lightbox-arrow" onClick={() => go(-1)} aria-label="Previous image" data-testid="lightbox-prev">
                    <ArrowLeft width={18} height={18} />
                  </button>
                  <button type="button" className="lightbox-arrow" onClick={() => go(1)} aria-label="Next image" data-testid="lightbox-next">
                    <ArrowRight width={18} height={18} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
