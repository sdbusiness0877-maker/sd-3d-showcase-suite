import React, { useState } from 'react';
import { Activity, ArrowRight, BatteryCharging, Cpu, Sun, Wind, Zap } from 'lucide-react';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import { LuminaGridCanvas } from './LuminaGridCanvas';

interface RegionTelemetry {
  id: string;
  label: string;
  output: string;
  stored: string;
  peak: string;
  credits: string;
  bars: number[];
}

const REGIONS: RegionTelemetry[] = [
  { id: 'nordic', label: 'Nordic Wind', output: '19,270 MWh', stored: '284 MWh', peak: '1,140 MW', credits: '12.45K', bars: [86, 58, 36, 24, 14] },
  { id: 'mojave', label: 'Mojave Solar', output: '24,810 MWh', stored: '412 MWh', peak: '1,580 MW', credits: '16.80K', bars: [92, 74, 52, 31, 18] },
  { id: 'tidal', label: 'Celtic Hydro', output: '14,620 MWh', stored: '198 MWh', peak: '890 MW', credits: '9.10K', bars: [78, 64, 49, 28, 12] },
];

export const LuminaGridApp: React.FC = () => {
  const { progress, smoothProgress, reducedMotion, isAutoTour, toggleAutoTour, scrollToProgress } =
    useSmoothScrollStory(24000);
  const [regionId, setRegionId] = useState<string>('nordic');
  const activeRegion = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];

  const heroOpacity = Math.max(0, 1 - smoothProgress / 0.16);
  const beatBOpacity = Math.max(0, Math.min(1, (smoothProgress - 0.18) / 0.08)) * Math.max(0, 1 - (smoothProgress - 0.42) / 0.08);
  const beatCOpacity = Math.max(0, Math.min(1, (smoothProgress - 0.48) / 0.08)) * Math.max(0, 1 - (smoothProgress - 0.72) / 0.08);
  const dashProgress = Math.max(0, Math.min(1, (smoothProgress - 0.76) / 0.18));
  const dashTilt = (1 - dashProgress) * 44;

  return (
    <div style={{ fontFamily: "'Space Grotesk', 'Inter', system-ui, sans-serif" }} className="relative bg-[#0e0904] text-[#f5f4f7] selection:bg-[#e7bd64] selection:text-[#0e0904]">
      <WebGLErrorBoundary fallbackTitle="Lumina Grid WebGL2 Stage">
        <LuminaGridCanvas smoothProgress={smoothProgress} reducedMotion={reducedMotion} />
      </WebGLErrorBoundary>

      {/* Scroll runway driving the continuous 3D choreography */}
      <div className="h-[540vh]" aria-hidden="true" />

      {/* Fixed Interactive Stage */}
      <div className="fixed inset-0 z-10 pointer-events-none">
        {/* Top Navigation */}
        <header className="pointer-events-auto flex items-center justify-between px-6 md:px-14 h-20 border-b border-white/5 bg-[#0e0904]/35 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <svg width="24" height="20" viewBox="0 0 24 20" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="luminaGold" x1="0" y1="0" x2="24" y2="20">
                  <stop offset="0%" stopColor="#f4d898" />
                  <stop offset="100%" stopColor="#c8913f" />
                </linearGradient>
              </defs>
              <path d="M4 18L10 2H14L8 18H4Z" fill="url(#luminaGold)" />
              <path d="M11 18L17 2H21L15 18H11Z" fill="url(#luminaGold)" opacity="0.7" />
            </svg>
            <span className="font-semibold tracking-tight text-lg">Lumina Grid <span className="text-xs font-normal text-[#e7bd64]/80 ml-1">by SD</span></span>
          </div>

          <nav aria-label="Story Sections" className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.12em] text-[#f5f4f7]/75">
            <button type="button" onClick={() => scrollToProgress(0)} className="hover:text-[#e7bd64] transition-colors cursor-pointer">Overview</button>
            <button type="button" onClick={() => scrollToProgress(0.30)} className="hover:text-[#e7bd64] transition-colors cursor-pointer">Routing</button>
            <button type="button" onClick={() => scrollToProgress(0.60)} className="hover:text-[#e7bd64] transition-colors cursor-pointer">Reactor</button>
            <button type="button" onClick={() => scrollToProgress(0.95)} className="hover:text-[#e7bd64] transition-colors cursor-pointer">Console</button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToProgress(0.96)}
            className="rounded-full bg-[#282420]/90 border border-[#e7bd64]/35 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#f7e6c4] hover:bg-[#e7bd64] hover:text-[#0e0904] transition-colors cursor-pointer"
          >
            Live Console
          </button>
        </header>

        {/* Beat 1: Hero */}
        <section
          aria-label="Hero Overview"
          style={{
            opacity: heroOpacity,
            transform: `translate3d(0, ${(1 - heroOpacity) * -60}px, 0)`,
            pointerEvents: heroOpacity > 0.25 ? 'auto' : 'none',
          }}
          className="absolute left-6 right-6 md:left-14 md:right-auto md:max-w-xl top-1/2 -translate-y-1/2 transition-opacity duration-150"
        >
          <div className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.24em] text-[#e7bd64] font-medium mb-5">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-[#e7bd64]" aria-hidden="true" />
            <span>Grid Intelligence · Concept Demo</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-normal tracking-[-0.025em] leading-[1.06] text-[#f5f4f7] mb-5">
            Next-Generation <br />
            <span className="text-[#f7e6c4]">Energy Networks</span>
          </h1>
          <p className="text-base sm:text-lg text-[#f5f4f7]/70 leading-relaxed mb-8 max-w-md">
            Scroll to weave 240 live WebGL2 light fibres through storage orchestration, load-balancing matrices, and clean power routing in real time.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToProgress(0.32)}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#f5f4f7] text-[#0e0904] pl-5 pr-3 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-[#f7e6c4] transition-colors cursor-pointer"
            >
              <span>Explore Matrix</span>
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#f7e6c4] to-[#c8913f] flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5 text-[#0e0904]" aria-hidden="true" />
              </span>
            </button>
            <button
              type="button"
              onClick={toggleAutoTour}
              className="rounded-full bg-[#282420]/80 border border-white/15 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#f5f4f7] hover:border-[#e7bd64]/60 transition-colors cursor-pointer"
            >
              {isAutoTour ? 'Pause Scroll Film' : 'Play Scroll Story'}
            </button>
          </div>
        </section>

        {/* Beat 2: Routing Platform */}
        <section
          aria-label="Platform Architecture"
          style={{
            opacity: beatBOpacity,
            transform: `translate3d(0, ${(1 - beatBOpacity) * 35}px, 0)`,
            pointerEvents: beatBOpacity > 0.35 ? 'auto' : 'none',
          }}
          className="absolute left-6 right-6 md:left-14 md:max-w-lg bottom-28 md:bottom-auto md:top-1/2 md:-translate-y-1/2"
        >
          <div className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.24em] text-[#e7bd64] font-medium mb-4">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-[#e7bd64]" aria-hidden="true" />
            <span>Dynamic Load Mesh</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.1] mb-4">
            One Platform. <br />
            Endless Clean Dispatch.
          </h2>
          <p className="text-sm sm:text-base text-[#f5f4f7]/70 leading-relaxed">
            Sub-second routing splits surplus generation across regional transmission corridors before curtailment occurs.
          </p>
        </section>

        {/* Beat 3: Hourglass Reactor */}
        <section
          aria-label="Hourglass Synthesis"
          style={{
            opacity: beatCOpacity,
            transform: `translate3d(-50%, ${(1 - beatCOpacity) * 30}px, 0)`,
            pointerEvents: beatCOpacity > 0.35 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 bottom-24 w-[90%] max-w-2xl text-center"
        >
          <div className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.24em] text-[#e7bd64] font-medium mb-3">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-[#e7bd64]" aria-hidden="true" />
            <span>Synchronous Storage</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-normal tracking-[-0.02em]">
            The Future of Grid Stability Starts Here
          </h2>
        </section>

        {/* Beat 4 & 5: Rising 3D-Tilted Telemetry Dashboard */}
        <section
          aria-label="Simulated Energy Command Console"
          style={{
            opacity: dashProgress,
            transform: `translate3d(-50%, ${(1 - dashProgress) * 140}px, 0) perspective(1400px) rotateX(${dashTilt}deg)`,
            pointerEvents: dashProgress > 0.55 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 top-24 bottom-20 w-[94%] max-w-5xl rounded-2xl border border-[#e7bd64]/25 bg-[#151210]/90 backdrop-blur-xl shadow-2xl p-4 sm:p-7 overflow-y-auto origin-top"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#e7bd64] font-semibold">
                Grid Command Surface · Synthetic Demo Data
              </p>
              <h2 className="text-xl sm:text-2xl font-medium mt-1">{activeRegion.label} Sector Telemetry</h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Select regional simulation">
              {REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setRegionId(reg.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    reg.id === activeRegion.id
                      ? 'bg-gradient-to-r from-[#f7e6c4] to-[#c8913f] text-[#0e0904] font-semibold'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  {reg.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-5">
            {[
              { label: 'Total Output', val: activeRegion.output, icon: Zap },
              { label: 'Battery Reserve', val: activeRegion.stored, icon: BatteryCharging },
              { label: 'Peak Load', val: activeRegion.peak, icon: Activity },
              { label: 'Carbon Offset', val: activeRegion.credits, icon: Cpu },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl border border-white/10 bg-black/35 p-4">
                <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
                  <span>{kpi.label}</span>
                  <kpi.icon className="w-4 h-4 text-[#e7bd64]" aria-hidden="true" />
                </div>
                <p className="text-lg sm:text-xl font-semibold text-[#f7e6c4] tabular-nums">{kpi.val}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2 rounded-xl border border-white/10 bg-black/35 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-neutral-200">5-Day Dispatch Curve (Simulated)</h3>
                <span className="text-xs text-[#e7bd64] rounded-full bg-[#e7bd64]/15 px-2.5 py-0.5">Live Demo</span>
              </div>
              <div className="grid grid-cols-5 items-end gap-3 h-36 pt-4">
                {activeRegion.bars.map((pct, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 h-full justify-end">
                    <div
                      style={{ height: `${pct}%` }}
                      className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-b from-[#f7e6c4] via-[#e7bd64] to-[#a56e36] transition-all duration-500 shadow-[0_0_24px_rgba(231,189,100,0.28)]"
                    />
                    <span className="text-[11px] text-neutral-400">D{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/35 p-5 flex flex-col justify-between gap-3">
              <h3 className="text-sm font-medium text-neutral-200">Active Concept Nodes</h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5">
                  <span className="inline-flex items-center gap-2"><Wind className="w-3.5 h-3.5 text-[#e7bd64]" aria-hidden="true" /> Offshore Array</span>
                  <span className="text-[#f7e6c4]">12.5 MW</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5">
                  <span className="inline-flex items-center gap-2"><Sun className="w-3.5 h-3.5 text-[#e7bd64]" aria-hidden="true" /> Solar Concentrator</span>
                  <span className="text-[#f7e6c4]">24.0 MW</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5">
                  <span className="inline-flex items-center gap-2"><BatteryCharging className="w-3.5 h-3.5 text-[#e7bd64]" aria-hidden="true" /> Solid-State Bank</span>
                  <span className="text-[#f7e6c4]">40.0 MWh</span>
                </div>
              </div>
              <p className="text-[11px] text-neutral-500">
                Illustrative concept simulation — Crafted by SD.
              </p>
            </div>
          </div>
        </section>
      </div>

      <DemoComplianceBar
        siteName="Lumina Grid"
        niche="Clean Energy WebGL2 SaaS"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
      />
    </div>
  );
};
