"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { SmartLink } from "./SmartLink";
import { SharedFrame } from "./SharedFrame";
import { useSharedTransition } from "./TransitionProvider";
import { Reveal } from "./Reveal";
import { ContactSection } from "./ContactSection";
import { ArrowDown, ArrowRight, ArrowUpRight } from "./icons";
import { PRINCIPLES, PRODUCTS } from "@/lib/content";

function FallbackHeroArt() {
  return (
    <svg className="hero-fallback-art" viewBox="0 0 720 720" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="heroGlowGold" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E0B24A" stopOpacity="0.38" />
          <stop offset="45%" stopColor="#E0B24A" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#E0B24A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="heroArc" x1="0" y1="0" x2="720" y2="720" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F1E8D6" stopOpacity="0.7" />
          <stop offset="0.5" stopColor="#E0B24A" stopOpacity="0.55" />
          <stop offset="1" stopColor="#E0B24A" stopOpacity="0" />
        </linearGradient>
        <clipPath id="heroCircleClip">
          <circle cx="360" cy="360" r="250" />
        </clipPath>
      </defs>
      <circle cx="360" cy="360" r="340" fill="url(#heroGlowGold)" />
      <circle cx="360" cy="360" r="300" stroke="#F1E8D6" strokeOpacity="0.12" />
      <circle cx="360" cy="360" r="250" stroke="#F1E8D6" strokeOpacity="0.2" />
      <circle cx="360" cy="360" r="190" stroke="#E0B24A" strokeOpacity="0.28" strokeDasharray="2 7" />
      <circle cx="360" cy="360" r="118" stroke="#F1E8D6" strokeOpacity="0.16" />
      <g clipPath="url(#heroCircleClip)" stroke="url(#heroArc)" strokeWidth="1">
        {Array.from({ length: 18 }).map((_, i) => {
          const x = 80 + i * 34;
          return <path key={i} d={`M${x} 110 V610`} strokeOpacity={i % 3 === 0 ? 0.45 : 0.18} />;
        })}
        {Array.from({ length: 14 }).map((_, i) => {
          const y = 120 + i * 36;
          return <path key={`h${i}`} d={`M110 ${y} H610`} strokeOpacity={i % 4 === 0 ? 0.3 : 0.1} />;
        })}
      </g>
      <g stroke="#E0B24A">
        {Array.from({ length: 72 }).map((_, i) => {
          const a = (i / 72) * Math.PI * 2;
          const long = i % 6 === 0;
          const r1 = long ? 270 : 280;
          const r2 = 292;
          return (
            <line
              key={i}
              x1={360 + Math.cos(a) * r1}
              y1={360 + Math.sin(a) * r1}
              x2={360 + Math.cos(a) * r2}
              y2={360 + Math.sin(a) * r2}
              strokeOpacity={long ? 0.75 : 0.32}
              strokeWidth={long ? 1.5 : 1}
            />
          );
        })}
      </g>
      <path d="M360 110 A250 250 0 0 1 610 360" stroke="#E0B24A" strokeWidth="2" strokeLinecap="round" />
      <circle cx="610" cy="360" r="5" fill="#E0B24A" />
      <circle cx="360" cy="360" r="64" fill="#17140F" stroke="#E0B24A" strokeOpacity="0.55" />
      <circle cx="360" cy="360" r="26" fill="#E0B24A" fillOpacity="0.9" />
      <path d="M110 610 H610" stroke="#F1E8D6" strokeOpacity="0.16" />
      <text x="360" y="668" textAnchor="middle" fill="#A79C86" fontFamily="var(--font-mono)" fontSize="11" letterSpacing="4">
        SIGNAL · INSTRUMENT · CRAFT
      </text>
    </svg>
  );
}

function HeroVisual({ hasKeyart }: { hasKeyart: boolean }) {
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 110, damping: 20, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 110, damping: 20, mass: 0.6 });

  const rotateY = useTransform(sx, (v) => `${v * 7}deg`);
  const rotateX = useTransform(sy, (v) => `${v * -6}deg`);
  const hydraX = useTransform(sx, (v) => v * 18);
  const hydraY = useTransform(sy, (v) => v * 14);
  const antiX = useTransform(sx, (v) => v * -24);
  const antiY = useTransform(sy, (v) => v * -16);
  const artX = useTransform(sx, (v) => v * -26);
  const artY = useTransform(sy, (v) => v * -20);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const apply = () => setFine(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!fine || reduce || !wrapRef.current) return;
    const r = wrapRef.current.getBoundingClientRect();
    px.set(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)));
    py.set(Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)));
  };
  const onPointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      ref={wrapRef}
      className={`hero-visual${fine && !reduce ? " has-parallax" : ""}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      data-testid="hero-visual"
    >
      <motion.div className="hero-art" style={{ x: artX, y: artY }} aria-hidden="true">
        {hasKeyart ? (
          <picture>
            <source media="(max-width: 720px)" srcSet="/hero/hero-keyart-a-mobile.webp" />
            <img src="/hero/hero-keyart-a.webp" alt="" className="hero-keyart" width={1400} height={1400} fetchPriority="high" draggable={false} />
          </picture>
        ) : (
          <FallbackHeroArt />
        )}
      </motion.div>
      <div className="hero-glow hero-glow-mint" aria-hidden="true" />
      <div className="hero-glow hero-glow-copper" aria-hidden="true" />

      <motion.div className="hero-cards" style={{ rotateX, rotateY, transformPerspective: 1200 }}>
        <div className="hero-preview-float hero-preview-float-hydra">
          <motion.div className="hero-preview hero-preview-hydra" style={{ x: hydraX, y: hydraY }}>
            <SmartLink href="/hydra" sharedKey="hydra" className="hero-preview-link" aria-label="Open HYDRA">
              <div className="hero-preview-head">
                <span className="hero-preview-dot mint" />
                <span className="hero-preview-name">HYDRA</span>
                <span className="hero-preview-kind">Command center</span>
              </div>
              <SharedFrame page="home" product="hydra" accent="#25D9B4" className="hero-phone-frame">
                <img src="/media/hydra/hub-540.webp" srcSet="/media/hydra/hub-540.webp 540w, /media/hydra/hub-900.webp 900w" sizes="(max-width: 900px) 150px, 220px" alt="HYDRA hub command center showing services, usage and device status on a phone." width={540} height={1170} fetchPriority="high" draggable={false} />
              </SharedFrame>
            </SmartLink>
          </motion.div>
        </div>

        <div className="hero-preview-float hero-preview-float-antiphon">
          <motion.div className="hero-preview hero-preview-antiphon" style={{ x: antiX, y: antiY }}>
            <SmartLink href="/antiphon" sharedKey="antiphon" className="hero-preview-link" aria-label="Open Antiphon">
              <div className="hero-preview-head">
                <span className="hero-preview-dot copper" />
                <span className="hero-preview-name">Antiphon</span>
                <span className="hero-preview-kind">Operations hub</span>
              </div>
              <SharedFrame page="home" product="antiphon" accent="#E8A05C" className="hero-shot-frame">
                <img src="/media/antiphon/main-operations-hub-800.webp" srcSet="/media/antiphon/main-operations-hub-800.webp 800w, /media/antiphon/main-operations-hub-1400.webp 1400w" sizes="(max-width: 900px) 280px, 420px" alt="Antiphon operations hub with device readiness, execution queue and recent results." width={800} height={449} fetchPriority="high" draggable={false} />
              </SharedFrame>
            </SmartLink>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

function ProductCard({ product, reverse }: { product: "hydra" | "antiphon"; reverse?: boolean }) {
  const p = PRODUCTS[product];
  const reduce = useReducedMotion();
  const { activeKey } = useSharedTransition();
  // Never tilt the card while it is the landing target of a shared-element
  // flight: the overlay is aimed at its measured rectangle and must land on it.
  const isLandingTarget = activeKey === product;
  const cardRef = useRef<HTMLElement>(null);
  const [fine, setFine] = useState(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 140, damping: 20 });
  const sry = useSpring(ry, { stiffness: 140, damping: 20 });
  const rotateX = useTransform(srx, (v) => `${v}deg`);
  const rotateY = useTransform(sry, (v) => `${v}deg`);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const apply = () => setFine(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    if (fine && !reduce && !isLandingTarget) {
      rx.set((0.5 - y) * 3.2);
      ry.set((x - 0.5) * 3.2);
    }
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  useEffect(() => {
    if (isLandingTarget) {
      rx.set(0);
      ry.set(0);
    }
  }, [isLandingTarget, rx, ry]);

  const points =
    product === "hydra"
      ? ["One gateway for every provider", "Free tiers first, local models welcome", "Runs on a Raspberry Pi, laptop or Android"]
      : ["YAML scenarios and MO / MT calls", "Night Run and repeatable collections", "Timeline, logs and exportable evidence"];

  return (
    <motion.article
      ref={cardRef}
      className={`product-card product-card-${product}${reverse ? " is-reverse" : ""}`}
      style={{ rotateX, rotateY, transformPerspective: 1400, ["--accent" as string]: p.accent, ["--accent-soft" as string]: p.accentSoft }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      data-testid={`product-card-${product}`}
    >
      <div className="product-card-glow" aria-hidden="true" />
      <div className="product-card-copy">
        <p className="mono-tag product-tag">
          <span className="tag-dot" />
          {p.tag}
        </p>
        <h3 className="product-card-title">{p.name}</h3>
        <p className="product-card-headline">{p.headline}</p>
        <p className="product-card-sub">{p.sub}</p>
        <ul className="product-points">
          {points.map((pt) => (
            <li key={pt}>
              <span className="point-line" aria-hidden="true" />
              {pt}
            </li>
          ))}
        </ul>
        <span className="product-card-cta">
          Explore {p.name}
          <ArrowRight width={18} height={18} />
        </span>
      </div>

      <div className="product-card-visual">
        <div className="product-visual-glow" aria-hidden="true" />
        <div className={`product-visual-stage product-visual-${product}`}>
          {product === "hydra" ? (
            <SharedFrame page="home" product="hydra" accent={p.accent} className="card-phone-frame">
              <img
                src="/media/hydra/hub-540.webp"
                srcSet="/media/hydra/hub-540.webp 540w, /media/hydra/hub-900.webp 900w"
                sizes="(max-width: 900px) 240px, 300px"
                alt="HYDRA hub command center screenshot on a phone: services, usage, queue and devices."
                width={540}
                height={1170}
                loading="lazy"
                draggable={false}
              />
            </SharedFrame>
          ) : (
            <SharedFrame page="home" product="antiphon" accent={p.accent} className="card-shot-frame">
              <img
                src="/media/antiphon/main-operations-hub-800.webp"
                srcSet="/media/antiphon/main-operations-hub-800.webp 800w, /media/antiphon/main-operations-hub-1400.webp 1400w"
                sizes="(max-width: 900px) 88vw, 620px"
                alt="Antiphon operations hub screenshot with device readiness, execution queue, activity summary and recent results."
                width={800}
                height={449}
                loading="lazy"
                draggable={false}
              />
            </SharedFrame>
          )}
          <span className="visual-tag visual-tag-a" aria-hidden="true">
            {product === "hydra" ? "hub.local" : "MO · MT"}
          </span>
          <span className="visual-tag visual-tag-b" aria-hidden="true">
            {product === "hydra" ? "free tiers first" : "evidence kept"}
          </span>
        </div>
      </div>

      <SmartLink href={p.href} sharedKey={product} className="card-hit" aria-label={`Explore ${p.name} — ${p.headline}`} />
    </motion.article>
  );
}

export function HomeView({ hasKeyart }: { hasKeyart: boolean }) {
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);
  const heroFade = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0.25]);

  const heroContainer = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.09, delayChildren: reduce ? 0 : 0.08 } },
  };
  const heroItem = {
    hidden: { opacity: 0, y: reduce ? 0 : 28 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0.01 : 0.8, ease: [0.22, 1, 0.36, 1] as const } },
  };
  const heroVisualItem = {
    hidden: { opacity: 0, y: reduce ? 0 : 34, scale: reduce ? 1 : 0.97 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: reduce ? 0.01 : 1.0, ease: [0.22, 1, 0.36, 1] as const, delay: reduce ? 0 : 0.12 } },
  };

  return (
    <motion.main id="main" className="view home-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0.01 : 0.35 }}>
      <section ref={heroRef} className="hero" aria-labelledby="home-title">
        <div className="hero-grid-bg" aria-hidden="true" />
        <div className="container hero-inner">
          <motion.div className="hero-copy" style={{ y: heroTextY, opacity: heroFade }} variants={heroContainer} initial="hidden" animate="show">
            <motion.p className="eyebrow hero-eyebrow" variants={heroItem}>
              <span className="eyebrow-dot" aria-hidden="true" />
              Independent software studio
            </motion.p>
            <motion.h1 id="home-title" className="hero-title" variants={heroItem}>
              Small tools that <br className="hero-break" />
              do <em>real work.</em>
            </motion.h1>
            <motion.p className="hero-lede" variants={heroItem}>
              GNZK is an independent software studio. We build focused tools that help people test their systems, automate
              repetitive work and keep control of their data, including running AI locally on hardware they already own.
            </motion.p>
            <motion.div className="hero-ctas" variants={heroItem}>
              <SmartLink href="/#work" className="btn btn-gold">
                Explore the work
                <ArrowDown width={15} height={15} />
              </SmartLink>
              <SmartLink href="/#contact" className="btn btn-ghost">
                Get in touch
                <ArrowUpRight width={15} height={15} />
              </SmartLink>
            </motion.div>
            <motion.div className="hero-meta" variants={heroItem} aria-label="What we make">
              <span className="hero-meta-item"><i className="dot mint" />HYDRA — your own AI hub</span>
              <span className="hero-meta-item"><i className="dot copper" />Antiphon — Android test automation</span>
            </motion.div>
          </motion.div>

          <motion.div className="hero-visual-wrap" variants={heroVisualItem} initial="hidden" animate="show">
            <HeroVisual hasKeyart={hasKeyart} />
          </motion.div>
        </div>
        <div className="container hero-foot">
          <span className="mono-label">Scroll to explore</span>
          <div className="hero-foot-line" aria-hidden="true" />
          <span className="mono-label">Practical · Private · Independent</span>
        </div>
      </section>

      <section className="principles" aria-label="How we work">
        <div className="container">
          <div className="principles-grid">
            {PRINCIPLES.map((pr, i) => (
              <Reveal key={pr.title} className="principle" delay={i * 0.08}>
                <span className="principle-num" aria-hidden="true">0{i + 1}</span>
                <div>
                  <h2 className="principle-title">{pr.title}</h2>
                  <p className="principle-text">{pr.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="work" className="section portfolio-section" aria-labelledby="work-title">
        <div className="container">
          <Reveal className="section-head">
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              <span className="kicker-rule" />
              <span>Portfolio</span>
            </p>
            <h2 id="work-title" className="display portfolio-title">
              Two products. <em className="accent-italic gold">One standard.</em>
            </h2>
            <p className="section-lede">
              Different problems, the same bar: each tool should be focused, understandable and useful from the first
              run. Open a product to see how it works.
            </p>
          </Reveal>

          {/* The cards are intentionally not wrapped in Reveal: a shared-element
              flight lands on the card image, so its geometry must never move
              (no entrance offset). Their hover motion lives in CSS/pointer only. */}
          <div className="product-list">
            <ProductCard product="hydra" />
            <ProductCard product="antiphon" reverse />
          </div>
        </div>
      </section>

      <section id="approach" className="section approach-section" aria-labelledby="approach-title">
        <div className="container">
          <Reveal className="section-head">
            <p className="section-kicker">
              <span className="kicker-index">02</span>
              <span className="kicker-rule" />
              <span>Approach</span>
            </p>
            <h2 id="approach-title" className="display approach-title">
              Built with <em className="accent-italic gold">restraint.</em>
            </h2>
          </Reveal>

          <div className="approach-grid">
            {[
              {
                n: "01",
                title: "Practical",
                text: "We start from a real, repeated problem and build only the part that removes the friction. Tools should solve one problem well and stay out of the way.",
              },
              {
                n: "02",
                title: "Private by design",
                text: "Your data stays on your hardware. We avoid telemetry and accounts you do not need, and we favour software you can run yourself.",
              },
              {
                n: "03",
                title: "Independent",
                text: "Built and maintained by a small studio, not a committee. That keeps decisions quick, scope honest and the result accountable.",
              },
            ].map((v, i) => (
              <Reveal key={v.n} className="approach-card" delay={i * 0.1}>
                <span className="approach-num">{v.n}</span>
                <div className="approach-rule" aria-hidden="true" />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </motion.main>
  );
}
