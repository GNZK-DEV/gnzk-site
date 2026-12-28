"use client";

import { motion, useReducedMotion } from "motion/react";
import { SmartLink } from "./SmartLink";
import { SharedFrame } from "./SharedFrame";
import { Reveal } from "./Reveal";
import { HydraDiagram } from "./HydraDiagram";
import { ArrowLeft, ArrowRight, ArrowUpRight, CAPABILITY_ICONS } from "./icons";
import { HYDRA_CAPABILITIES, LINKS } from "@/lib/content";

export function HydraView() {
  const reduce = useReducedMotion();
  return (
    <motion.main
      id="main"
      className="view product-view accent-mint"
      initial={{ opacity: 1, y: reduce ? 0 : 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <section className="product-hero" aria-labelledby="hydra-title">
        <div className="product-hero-bg product-hero-bg-mint" aria-hidden="true" />
        <div className="container">
          <SmartLink href="/" sharedKey="hydra" className="back-link">
            <ArrowLeft width={16} height={16} />
            <span>All work</span>
          </SmartLink>

          <div className="product-hero-grid product-hero-grid-mint">
            <div className="product-hero-copy">
              <motion.p className="eyebrow" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0.01 : 0.55, delay: 0.05 }}>
                <span className="eyebrow-dot" aria-hidden="true" />
                AI infrastructure
              </motion.p>
              <motion.h1
                id="hydra-title"
                className="product-h1"
                initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.75, delay: reduce ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                HYDRA
              </motion.h1>
              <motion.p
                className="product-subtitle"
                initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.65, delay: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                Your own AI hub on hardware you already own.
              </motion.p>
              <motion.p
                className="product-desc"
                initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.65, delay: reduce ? 0 : 0.27, ease: [0.22, 1, 0.36, 1] }}
              >
                One gateway in front of free tiers such as Groq, Gemini and OpenRouter, or a local model. Run it on a
                Raspberry Pi, a laptop or an Android phone.
              </motion.p>
              <motion.ul
                className="chips"
                aria-label="Highlights"
                initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.55, delay: reduce ? 0 : 0.34 }}
              >
                <li>Open source</li>
                <li>Raspberry Pi · Laptop · Android</li>
                <li className="chip-accent">Free tiers first</li>
              </motion.ul>
              <motion.div
                className="product-ctas"
                initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0.01 : 0.55, delay: reduce ? 0 : 0.4 }}
              >
                <a href={LINKS.hydraSite} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                  Open HYDRA site
                  <ArrowUpRight width={15} height={15} />
                </a>
                <a href={LINKS.hydraGithub} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  Source on GitHub
                  <ArrowUpRight width={15} height={15} />
                </a>
              </motion.div>
            </div>

            <motion.div
              className="product-hero-visual product-hero-visual-phone"
              initial={{ opacity: 0, y: reduce ? 0 : 26, scale: reduce ? 1 : 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: reduce ? 0.01 : 0.8, delay: reduce ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="product-hero-glow product-hero-glow-mint" aria-hidden="true" />
              <div className="hero-phone-ripple hero-phone-ripple-1" aria-hidden="true" />
              <div className="hero-phone-ripple hero-phone-ripple-2" aria-hidden="true" />
              <SharedFrame page="hydra" product="hydra" accent="#25D9B4" className="hero-phone-frame product-hero-phone">
                <img
                  src="/media/hydra/hub-900.webp"
                  srcSet="/media/hydra/hub-540.webp 540w, /media/hydra/hub-900.webp 900w"
                  sizes="(max-width: 980px) 260px, 300px"
                  alt="HYDRA hub command center on a phone: services PostgreSQL and API responding, models ready for routing, usage and queue counters."
                  width={900}
                  height={1950}
                  fetchPriority="high"
                  draggable={false}
                />
              </SharedFrame>
              <div className="floating-pill floating-pill-a floating-pill-mint-a" aria-hidden="true"><i className="dot mint" />One gateway</div>
              <div className="floating-pill floating-pill-b floating-pill-mint-b" aria-hidden="true"><i className="dot blue" />Local models welcome</div>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="architecture" className="section product-section architecture-section" aria-labelledby="hydra-arch-title">
        <div className="container">
          <Reveal className="section-head">
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              <span className="kicker-rule" />
              <span>Architecture</span>
            </p>
            <h2 id="hydra-arch-title" className="display section-title">
              One hub between your devices <em className="accent-italic">and the models.</em>
            </h2>
            <p className="section-lede">
              Your devices talk to a single HYDRA gateway. HYDRA routes each request to a free tier or a local model,
              so the rest of your setup does not need to know which provider answered.
            </p>
          </Reveal>
          <Reveal delay={0.06}>
            <div className="diagram-panel">
              <HydraDiagram />
              <div className="diagram-legend">
                <span><i className="dot mint" />Devices and hosted models</span>
                <span><i className="dot blue" />Local model on your hardware</span>
                <span className="diagram-legend-note">Decorative lines; all labels are real text.</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="capability" className="section product-section" aria-labelledby="hydra-cap-title">
        <div className="container">
          <Reveal className="section-head">
            <p className="section-kicker">
              <span className="kicker-index">02</span>
              <span className="kicker-rule" />
              <span>Capability</span>
            </p>
            <h2 id="hydra-cap-title" className="display section-title">
              What it <em className="accent-italic">does.</em>
            </h2>
          </Reveal>

          <div className="bento-grid">
            {HYDRA_CAPABILITIES.map((cap, i) => {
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

      <section id="deployment" className="section product-section deployment-section" aria-labelledby="hydra-deploy-title">
        <div className="container">
          <div className="deployment-grid">
            <Reveal className="deployment-copy">
              <p className="section-kicker">
                <span className="kicker-index">03</span>
                <span className="kicker-rule" />
                <span>Deployment</span>
              </p>
              <h2 id="hydra-deploy-title" className="display section-title">
                Runs where you <em className="accent-italic">already are.</em>
              </h2>
              <p className="section-lede">
                Put the hub on a Raspberry Pi, a laptop or an Android phone. Open the command center from the same
                device or from another screen on your network.
              </p>
              <ul className="deployment-list">
                <li><span className="deployment-num">01</span><div><b>Raspberry Pi</b><span>An always-on hub for the whole home network.</span></div></li>
                <li><span className="deployment-num">02</span><div><b>Laptop</b><span>A desktop or server you already use every day.</span></div></li>
                <li><span className="deployment-num">03</span><div><b>Android phone</b><span>HYDRA in your pocket, with the same hub interface.</span></div></li>
              </ul>
            </Reveal>

            <Reveal className="deployment-visual" delay={0.08}>
              <div className="deployment-glow" aria-hidden="true" />
              <div className="deployment-phone">
                <div className="deployment-phone-notch" aria-hidden="true" />
                <img
                  src="/media/hydra/hub-900.webp"
                  srcSet="/media/hydra/hub-540.webp 540w, /media/hydra/hub-900.webp 900w"
                  sizes="280px"
                  alt="HYDRA hub command center showing services, models ready for routing and usage counters."
                  width={900}
                  height={1950}
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <div className="deployment-card">
                <img
                  src="/media/hydra/social-preview.webp"
                  alt="HYDRA banner: free AI for everyday tasks. Free tiers first, a local model, paid only if you choose."
                  width={1200}
                  height={600}
                  loading="lazy"
                  draggable={false}
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="product-closing" aria-label="Open HYDRA">
        <div className="container">
          <Reveal className="closing-cta">
            <div>
              <h2 className="display closing-title">
                Put AI to work <em className="accent-italic">on your hardware.</em>
              </h2>
              <p className="closing-text">Open the HYDRA site for install notes, or read the source and releases on GitHub.</p>
            </div>
            <div className="product-ctas">
              <a href={LINKS.hydraSite} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                Open HYDRA site
                <ArrowUpRight width={15} height={15} />
              </a>
              <a href={LINKS.hydraGithub} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                View source
                <ArrowUpRight width={15} height={15} />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <SmartLink href="/antiphon" className="next-project next-copper">
              <span className="next-kicker">Next project</span>
              <span className="next-name">
                Antiphon
                <ArrowRight width={40} height={40} />
              </span>
              <span className="next-desc">Real-device Android test automation.</span>
            </SmartLink>
          </Reveal>
        </div>
      </section>
    </motion.main>
  );
}
