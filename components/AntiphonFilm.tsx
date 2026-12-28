"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Close, Play } from "./icons";
import { LINKS } from "@/lib/content";

type Status = "idle" | "loading" | "playing" | "paused" | "error";

export function AntiphonFilm() {
  const reduce = useReducedMotion();
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const videoRef = useRef<HTMLVideoElement>(null);

  const start = () => {
    setStarted(true);
    setStatus("loading");
  };

  const close = () => {
    // Unmounting the <video> (started -> false) aborts the download on its own.
    // Do not call load() here: with the <source> child still attached the browser
    // would start a brand-new request for the film just as the player closes.
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.removeAttribute("src");
      v.querySelectorAll("source").forEach((s) => s.remove());
    }
    setStarted(false);
    setStatus("idle");
  };

  useEffect(() => {
    if (!started) return;
    const v = videoRef.current;
    if (!v) return;
    const playPromise = v.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Autoplay with sound may be blocked; the native controls remain available.
        setStatus((s) => (s === "loading" ? "paused" : s));
      });
    }
  }, [started]);

  return (
    <div className="film-wrap">
      <div className="film-frame" data-testid="film-frame" data-film-state={status}>
        <div className="film-poster" aria-hidden={started}>
          <img
            src="/media/antiphon/promo-poster.webp"
            alt="Antiphon film poster: dark product frame with the Antiphon test bench."
            width={1280}
            height={720}
            loading="lazy"
            draggable={false}
          />
          <div className="film-vignette" aria-hidden="true" />
        </div>

        <div className="film-topbar" aria-hidden="true">
          <span className="film-chip"><i className="dot copper" />Antiphon — film</span>
          {/* The right-hand chip is only for the poster. While the film plays the
              top-right corner belongs to the "Back to poster" button, so the chip
              is hidden (kept in the DOM for layout stability, not hit-testable). */}
          <span className={`film-chip film-chip-ghost${started ? " is-hidden" : ""}`} data-testid="film-chip-ghost">Public Preview</span>
        </div>

        <AnimatePresence>
          {!started && (
            <motion.div
              className="film-play-layer"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: reduce ? 0.01 : 0.25 } }}
            >
              <div className="film-play">
                <span className="film-ring film-ring-1" aria-hidden="true" />
                <span className="film-ring film-ring-2" aria-hidden="true" />
                <button type="button" className="film-play-btn" onClick={start} aria-label="Play the Antiphon film" data-testid="film-play">
                  <Play width={26} height={26} />
                </button>
              </div>
              <p className="film-hint">Watch the film · loads only when you press play</p>
            </motion.div>
          )}
        </AnimatePresence>

        {started && (
          <motion.div
            className="film-video-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0.01 : 0.45 }}
          >
            <video
              ref={videoRef}
              className="film-video"
              data-testid="film-video"
              controls
              playsInline
              autoPlay
              preload="auto"
              poster="/media/antiphon/promo-poster.webp"
              onCanPlay={() => setStatus((s) => (s === "loading" ? "playing" : s))}
              onPlaying={() => setStatus("playing")}
              onPause={() => setStatus((s) => (s === "playing" ? "paused" : s))}
              onError={() => setStatus("error")}
            >
              <source src={LINKS.film} type="video/mp4" />
              Your browser cannot play this video. <a href={LINKS.film}>Open the film in a new tab</a>.
            </video>

            {status === "loading" && (
              <div className="film-loading" role="status" aria-live="polite">
                <span className="spinner spinner-light" aria-hidden="true" />
                Loading the film…
              </div>
            )}

            {status === "error" && (
              <div className="film-error" role="alert" data-testid="film-error">
                <p>The film could not be loaded. Check your connection or open it in a new tab.</p>
                <a href={LINKS.film} target="_blank" rel="noopener noreferrer" className="btn btn-small btn-gold">
                  Open film in a new tab <ArrowUpRight width={14} height={14} />
                </a>
              </div>
            )}

          </motion.div>
        )}

        {/* Sits directly in .film-frame, above the top bar (z-index), so it is
            never covered by the chips and is easy to hit on touch screens. */}
        {started && (
          <button
            type="button"
            className="film-close"
            onClick={close}
            aria-label="Close the player and return to the poster"
            data-testid="film-close"
          >
            <Close width={16} height={16} />
            <span>Back to poster</span>
          </button>
        )}
      </div>

      <div className="film-foot">
        <p className="film-caption">A short walkthrough of Antiphon running real-device tests, from scenario to evidence.</p>
        <a className="text-link" href={LINKS.film} target="_blank" rel="noopener noreferrer">
          Open film in a new tab
          <ArrowUpRight width={14} height={14} />
        </a>
      </div>
    </div>
  );
}
