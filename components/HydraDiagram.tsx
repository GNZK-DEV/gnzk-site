"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { GatewayIcon } from "./icons";

type NodeDef = { label: string; sub?: string; tone?: "mint" | "blue" };

const DEVICES: NodeDef[] = [
  { label: "Raspberry Pi", sub: "always-on hub" },
  { label: "Laptop", sub: "desktop or server" },
  { label: "Android phone", sub: "pocket client" },
];

const PROVIDERS: NodeDef[] = [
  { label: "Groq", sub: "free tier" },
  { label: "Gemini", sub: "free tier" },
  { label: "OpenRouter", sub: "free models" },
  { label: "Local model", sub: "on your hardware", tone: "blue" },
];

const DESKTOP_EDGES = [
  "M 238 88 C 322 88 344 250 424 250",
  "M 238 250 L 424 250",
  "M 238 412 C 322 412 344 250 424 250",
  "M 676 250 C 760 250 788 70 862 70",
  "M 676 250 C 760 250 788 190 862 190",
  "M 676 250 C 760 250 788 310 862 310",
  "M 676 250 C 760 250 788 430 862 430",
];

export function HydraDiagram() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.28 });

  return (
    <div ref={ref} className={`diagram${inView ? " is-drawn" : ""}`} data-testid="hydra-diagram" role="group" aria-label="How HYDRA connects devices to AI providers">
      {/* Desktop layout */}
      <div className="diagram-desktop">
        <svg className="diagram-svg" viewBox="0 0 1100 500" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="dg-line" x1="0" y1="0" x2="1100" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#25D9B4" stopOpacity="0.25" />
              <stop offset="0.28" stopColor="#25D9B4" stopOpacity="0.9" />
              <stop offset="0.5" stopColor="#F1E8D6" stopOpacity="0.85" />
              <stop offset="0.72" stopColor="#25D9B4" stopOpacity="0.9" />
              <stop offset="1" stopColor="#7C8CFF" stopOpacity="0.75" />
            </linearGradient>
          </defs>
          {DESKTOP_EDGES.map((d, i) => (
            <g key={d}>
              <path d={d} stroke="rgba(241,232,214,0.08)" strokeWidth="1.2" fill="none" />
              <motion.path
                d={d}
                fill="none"
                stroke="url(#dg-line)"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={inView ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                transition={{ pathLength: { duration: reduce ? 0.01 : 1.15, delay: reduce ? 0 : 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.2 } }}
              />
              {inView && !reduce && (
                <circle r="3.4" fill={i === 6 ? "#7C8CFF" : "#25D9B4"} opacity="0.95">
                  <animateMotion dur={`${2.6 + (i % 3) * 0.5}s`} begin={`${0.9 + i * 0.28}s`} repeatCount="indefinite" path={d} />
                </circle>
              )}
            </g>
          ))}
        </svg>

        <div className="d-col d-col-left" aria-label="Devices that run or reach HYDRA">
          <p className="d-col-label">Runs on</p>
          {DEVICES.map((n) => (
            <div key={n.label} className="d-node">
              <span className="d-node-dot mint" aria-hidden="true" />
              <div>
                <span className="d-node-title">{n.label}</span>
                <span className="d-node-sub">{n.sub}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="d-hub-wrap">
          <div className="d-hub-halo" aria-hidden="true" />
          <div className="d-hub-orbit" aria-hidden="true" />
          <div className="d-hub">
            <span className="d-hub-icon" aria-hidden="true"><GatewayIcon width={26} height={26} /></span>
            <span className="d-hub-name">HYDRA</span>
            <span className="d-hub-sub">one gateway</span>
          </div>
        </div>

        <div className="d-col d-col-right" aria-label="AI providers and models">
          <p className="d-col-label">Routes to</p>
          {PROVIDERS.map((n) => (
            <div key={n.label} className={`d-node${n.tone === "blue" ? " is-blue" : ""}`}>
              <span className={`d-node-dot ${n.tone === "blue" ? "blue" : "mint"}`} aria-hidden="true" />
              <div>
                <span className="d-node-title">{n.label}</span>
                <span className="d-node-sub">{n.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile / narrow layout: vertical, readable flow */}
      <div className="diagram-mobile">
        <p className="d-col-label">Runs on</p>
        <div className="m-devices" aria-label="Devices that run or reach HYDRA">
          {DEVICES.map((n) => (
            <div key={n.label} className="d-node">
              <span className="d-node-dot mint" aria-hidden="true" />
              <div>
                <span className="d-node-title">{n.label}</span>
                <span className="d-node-sub">{n.sub}</span>
              </div>
            </div>
          ))}
        </div>

        <svg className="m-connector" viewBox="0 0 360 78" aria-hidden="true">
          <path d="M 72 2 C 72 40 180 34 180 74" fill="none" stroke="rgba(37,217,180,0.55)" strokeWidth="1.3" strokeDasharray="4 5" className="m-flow" />
          <path d="M 180 2 V 74" fill="none" stroke="rgba(37,217,180,0.8)" strokeWidth="1.3" />
          <path d="M 288 2 C 288 40 180 34 180 74" fill="none" stroke="rgba(37,217,180,0.55)" strokeWidth="1.3" strokeDasharray="4 5" className="m-flow" />
          <circle cx="180" cy="74" r="3.2" fill="#25D9B4" />
        </svg>

        <div className="d-hub-wrap d-hub-wrap-mobile">
          <div className="d-hub-halo" aria-hidden="true" />
          <div className="d-hub-orbit" aria-hidden="true" />
          <div className="d-hub">
            <span className="d-hub-icon" aria-hidden="true"><GatewayIcon width={26} height={26} /></span>
            <span className="d-hub-name">HYDRA</span>
            <span className="d-hub-sub">one gateway</span>
          </div>
        </div>

        <svg className="m-connector" viewBox="0 0 360 78" aria-hidden="true">
          <path d="M 180 2 C 180 42 90 32 90 74" fill="none" stroke="rgba(37,217,180,0.6)" strokeWidth="1.3" />
          <path d="M 180 2 C 180 42 270 32 270 74" fill="none" stroke="rgba(124,140,255,0.65)" strokeWidth="1.3" />
          <path d="M 180 2 V 74" fill="none" stroke="rgba(37,217,180,0.8)" strokeWidth="1.3" strokeDasharray="4 5" className="m-flow" />
        </svg>

        <p className="d-col-label">Routes to</p>
        <div className="m-providers" aria-label="AI providers and models">
          {PROVIDERS.map((n) => (
            <div key={n.label} className={`d-node${n.tone === "blue" ? " is-blue" : ""}`}>
              <span className={`d-node-dot ${n.tone === "blue" ? "blue" : "mint"}`} aria-hidden="true" />
              <div>
                <span className="d-node-title">{n.label}</span>
                <span className="d-node-sub">{n.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
