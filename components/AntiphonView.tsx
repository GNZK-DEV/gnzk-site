"use client";

import { motion, useReducedMotion } from "motion/react";
import { SmartLink } from "./SmartLink";
import { SharedFrame } from "./SharedFrame";
import { Reveal } from "./Reveal";
import { AntiphonFilm } from "./AntiphonFilm";
import { Gallery } from "./Gallery";
import { ArrowLeft, ArrowRight, ArrowUpRight, CAPABILITY_ICONS } from "./icons";
import { ANTIPHON_CAPABILITIES, LINKS } from "@/lib/content";

export function AntiphonView() {
  const reduce = useReducedMotion();
  return (
    <motion.main
      id="main"
      className="view product-view accent-copper"
      initial={{ opacity: 1, y: reduce ? 0 : 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <section className="product-hero" aria-labelledby="antiphon-title">
        <div className="product-hero-bg" aria-hidden="true" />
        <div className="container">
          <SmartLink href="/" sharedKey="antiphon" className="back-link">
            <ArrowLeft width={16} height={16} />
            <span>All work</span>
          </SmartLink>

          <div className="product-hero-grid">
            <div className="product-hero-copy">
              <motion.p className="eyebrow" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0.01 : 0.55, delay: 0.05 }}>
                <span className="eyebrow-dot" aria-hidden="true" />
                Android test automation
              </motion.p>
              <motion.h1
                id="antiphon-title"
                className="product-h1"
                initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.75, delay: reduce ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                Antiphon
              </motion.h1>
              <motion.p
                className="product-subtitle"
                initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.65, delay: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                Real-device Android test automation.
              </motion.p>
              <motion.p
                className="product-desc"
                initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.65, delay: reduce ? 0 : 0.27, ease: [0.22, 1, 0.36, 1] }}
              >
                Write the scenario in YAML, assign a caller and a receiver, and Antiphon runs the calls, keeps the results
                and shows the evidence.
              </motion.p>
              <motion.ul
                className="chips"
                aria-label="Availability"
                initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.55, delay: reduce ? 0 : 0.34 }}
              >
                <li>Windows x64</li>
                <li>Linux x64 / arm64</li>
                <li className="chip-accent">Free Public Preview</li>
              </motion.ul>
              <motion.div
                className="product-ctas"
                initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.55, delay: reduce ? 0 : 0.4 }}
              >
                <a href={LINKS.antiphonSite} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                  Open Antiphon site
                  <ArrowUpRight width={15} height={15} />
                </a>
                <a href={LINKS.antiphonGithub} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  Source on GitHub
                  <ArrowUpRight width={15} height={15} />
                </a>
              </motion.div>
            </div>

            <motion.div
              className="product-hero-visual"
              initial={{ opacity: 0, y: reduce ? 0 : 26, scale: reduce ? 1 : 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: reduce ? 0.01 : 0.8, delay: reduce ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="product-hero-glow" aria-hidden="true" />
              <SharedFrame page="antiphon" product="antiphon" accent="#E8A05C" className="hero-shot-frame product-hero-frame">
                <img
                  src="/media/antiphon/main-operations-hub-1400.webp"
                  srcSet="/media/antiphon/main-operations-hub-800.webp 800w, /media/antiphon/main-operations-hub-1400.webp 1400w"
                  sizes="(max-width: 980px) 92vw, 720px"
                  alt="Antiphon main operations hub: device readiness, execution queue, activity summary and live event log."
                  width={1400}
                  height={787}
                  fetchPriority="high"
                  draggable={false}
                />
                <span className="frame-label frame-label-tl" aria-hidden="true">Antiphon / MAIN 2.1</span>
              </SharedFrame>
              <div className="floating-pill floating-pill-a" aria-hidden="true"><i className="dot copper" />MO · MT calls</div>
              <div className="floating-pill floating-pill-b" aria-hidden="true"><i className="dot copper" />YAML scenarios</div>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="film" className="section product-section film-section" aria-labelledby="antiphon-film-title">
        <div className="container">
          <Reveal className="section-head">
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              <span className="kicker-rule" />
              <span>Film</span>
            </p>
            <h2 id="antiphon-film-title" className="display section-title">
              See it <em className="accent-italic">in motion.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.05}>
            <AntiphonFilm />
          </Reveal>
        </div>
      </section>

      <section id="capability" className="section product-section" aria-labelledby="antiphon-cap-title">
        <div className="container">
          <Reveal className="section-head">
            <p className="section-kicker">
              <span className="kicker-index">02</span>
              <span className="kicker-rule" />
              <span>Capability</span>
            </p>
            <h2 id="antiphon-cap-title" className="display section-title">
              What it <em className="accent-italic">does.</em>
            </h2>
            <p className="section-lede">From the first scenario to a run you can defend with evidence, without leaving the bench.</p>
          </Reveal>

          <div className="bento-grid">
            {ANTIPHON_CAPABILITIES.map((cap, i) => {
              const Icon = CAPABILITY_ICONS[cap.icon];
              return (
                <Reveal key={cap.title} className={`bento-card${i === 0 ? " bento-wide" : ""}`} delay={i * 0.07}>
                  <span className="bento-icon" aria-hidden="true"><Icon width={24} height={24} /></span>
                  <div>
                    <h3 className="bento-title">{cap.title}</h3>
                    <p className="bento-text">{cap.text}</p>
                  </div>
                  <span className="bento-index" aria-hidden="true">0{i + 1}</span>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section id="gallery" className="section product-section gallery-section" aria-labelledby="antiphon-gallery-title">
        <div className="container">
          <Reveal className="section-head">
            <p className="section-kicker">
              <span className="kicker-index">03</span>
              <span className="kicker-rule" />
              <span>Gallery</span>
            </p>
            <h2 id="antiphon-gallery-title" className="display section-title">
              Inside <em className="accent-italic">Antiphon.</em>
            </h2>
            <p className="section-lede">Real screens from the Public Preview. Select any image to open it larger.</p>
          </Reveal>
          <Reveal delay={0.05}>
            <Gallery />
          </Reveal>
        </div>
      </section>

      <section className="product-closing" aria-label="Try Antiphon">
        <div className="container">
          <Reveal className="closing-cta">
            <div>
              <h2 className="display closing-title">
                Try the <em className="accent-italic">Public Preview.</em>
              </h2>
              <p className="closing-text">Free to download for Windows and Linux. Source and release notes live on GitHub.</p>
            </div>
            <div className="product-ctas">
              <a href={LINKS.antiphonSite} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                Try the Public Preview
                <ArrowUpRight width={15} height={15} />
              </a>
              <a href={LINKS.antiphonGithub} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                View source
                <ArrowUpRight width={15} height={15} />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <SmartLink href="/hydra" className="next-project next-mint">
              <span className="next-kicker">Next project</span>
              <span className="next-name">
                HYDRA
                <ArrowRight width={40} height={40} />
              </span>
              <span className="next-desc">Your own AI hub on hardware you already own.</span>
            </SmartLink>
          </Reveal>
        </div>
      </section>
    </motion.main>
  );
}
