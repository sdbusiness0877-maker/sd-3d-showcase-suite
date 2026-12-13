import React, { useState } from 'react';
import { ArrowLeft, Info, Pause, Play, ShieldCheck, X } from 'lucide-react';

interface DemoComplianceBarProps {
  siteName: string;
  niche: string;
  progress: number;
  isAutoTour: boolean;
  onToggleAutoTour: () => void;
  hubHref?: string;
  theme?: 'dark' | 'light';
}

/**
 * Unobtrusive Demo Showcase HUD bar complying with Protocol v3.0 Section 0 (DEMO MODE).
 */
export const DemoComplianceBar: React.FC<DemoComplianceBarProps> = ({
  siteName,
  niche,
  progress,
  isAutoTour,
  onToggleAutoTour,
  hubHref = '../index.html',
  theme = 'dark',
}) => {
  const [showNotice, setShowNotice] = useState(false);

  const barClass =
    theme === 'light'
      ? 'bg-stone-950/85 text-stone-100 border-stone-800/60'
      : 'bg-black/75 text-neutral-100 border-white/15';

  return (
    <>
      <aside
        aria-label="Demo Showcase Controls"
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 sm:gap-3 rounded-full border backdrop-blur-xl px-3 py-1.5 shadow-2xl text-xs ${barClass}`}
      >
        <a
          href={hubHref}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 hover:bg-white/10 transition-colors font-medium whitespace-nowrap"
          aria-label="Back to SD WEB CREATION Showcase Hub"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Suite Hub</span>
        </a>

        <span className="h-4 w-px bg-white/15" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleAutoTour}
          className="inline-flex items-center gap-1.5 rounded-full bg-white text-black px-3 py-1.5 font-semibold hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap"
          aria-pressed={isAutoTour}
        >
          {isAutoTour ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{isAutoTour ? 'Pause Tour' : 'Cinema Tour'}</span>
        </button>

        <span className="hidden md:inline-block tabular-nums opacity-80 min-w-[3.2rem] text-center" aria-label="Scroll progress">
          {Math.round(progress * 100)}%
        </span>

        <button
          type="button"
          onClick={() => setShowNotice(true)}
          className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1.5 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          aria-label="Open Demo Showcase and Asset License Notice"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          <span className="font-medium tracking-wide uppercase text-[10px]">Concept Demo · by SD</span>
          <Info className="w-3 h-3 opacity-70" aria-hidden="true" />
        </button>
      </aside>

      {showNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-protocol-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-neutral-950 text-neutral-100 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-400 font-semibold">
                  SD WEB CREATION · Concept Showcase Notice
                </p>
                <h2 id="demo-protocol-title" className="text-lg font-semibold mt-1">
                  {siteName} ({niche})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNotice(false)}
                className="rounded-lg p-1.5 hover:bg-white/10 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Close notice"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="space-y-2.5 text-sm text-neutral-300 leading-relaxed">
              <li>
                <strong className="text-white">Demo Classification:</strong> Built strictly as an interactive portfolio{' '}
                <em>Concept / Demo Showcase</em>. It does not collect personal customer data, accept real payments, or represent an active commercial entity.
              </li>
              <li>
                <strong className="text-white">Content &amp; IP Integrity:</strong> Original WebGL/GLSL scenes by SD alongside CC BY 4.0 glTF showcase models (CarConcept by Darmstadt Graphics Group GmbH; MaterialsVariantsShoe by Shopify, via KhronosGroup glTF-Sample-Assets) and MIT/ISC packages (Three.js, React, GSAP, Lenis, Lucide, shadcn / React Bits). Figures displayed are synthetic concept data.
              </li>
              <li>
                <strong className="text-white">Custom Client Delivery:</strong> Production client builds include tailored privacy/cookie compliance, security headers, ownership transfer, and formal testing tailored to target jurisdictions.
              </li>
            </ul>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowNotice(false)}
                className="rounded-full bg-white text-black px-4 py-2 text-xs font-semibold hover:bg-neutral-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
