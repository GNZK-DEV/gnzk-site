"use client";

import { SmartLink } from "./SmartLink";
import { ArrowUpRight } from "./icons";

export function SiteFooter() {
  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="container footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <SmartLink href="/" className="wordmark footer-wordmark" aria-label="GNZK — home">
              GNZ<span className="wordmark-k">K</span>
            </SmartLink>
            <p className="footer-line">Independent software studio. Small tools that do real work.</p>
          </div>
          <div className="footer-cols">
            <div className="footer-col">
              <p className="footer-label">Products</p>
              <SmartLink href="/antiphon" className="footer-link">Antiphon</SmartLink>
              <SmartLink href="/hydra" className="footer-link">HYDRA</SmartLink>
            </div>
            <div className="footer-col">
              <p className="footer-label">Elsewhere</p>
              <a href="https://github.com/GNZK-DEV" target="_blank" rel="noopener noreferrer" className="footer-link">
                GitHub <ArrowUpRight width={13} height={13} />
              </a>
              <a href="mailto:contact@gnzk.dev" className="footer-link">
                contact@gnzk.dev
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 GNZK</p>
          <p className="footer-note">Built in-house, on hardware we own.</p>
        </div>
      </div>
      <div className="footer-giant" aria-hidden="true">
        GNZ<span>K</span>
      </div>
    </footer>
  );
}
