import React, { useState } from 'react';
import { Battery, Disc, Gauge, Layers, Zap } from 'lucide-react';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import { PAINTS, type PaintId, type RimStyle, VanguardCarCanvas } from './VanguardCarCanvas';

export const VanguardMotorsApp: React.FC = () => {
  const { progress, smoothProgress, reducedMotion, isAutoTour, toggleAutoTour, scrollToProgress } =
    useSmoothScrollStory(24000);
  const [paintId, setPaintId] = useState<PaintId>('crimson');
  const [rimStyle, setRimStyle] = useState<RimStyle>('aero');

  const activePaint = PAINTS.find((p) => p.id === paintId) ?? PAINTS[0];

  const heroOp = Math.max(0, 1 - smoothProgress / 0.22);
  const wheelOp = Math.max(0, Math.min(1, (smoothProgress - 0.24) / 0.08)) * Math.max(0, 1 - (smoothProgress - 0.48) / 0.08);
  const xrayOp = Math.max(0, Math.min(1, (smoothProgress - 0.5) / 0.08)) * Math.max(0, 1 - (smoothProgress - 0.74) / 0.08);
  const specOp = Math.max(0, Math.min(1, (smoothProgress - 0.78) / 0.14));

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif" }} className="relative bg-[#08090c] text-neutral-100">
      <WebGLErrorBoundary fallbackTitle="Vanguard R9 3D Hypercar Stage">
        <VanguardCarCanvas
          smoothProgress={smoothProgress}
          reducedMotion={reducedMotion}
          paint={activePaint}
          rimStyle={rimStyle}
        />
      </WebGLErrorBoundary>

      <div className="h-[520vh]" aria-hidden="true" />

      <div className="fixed inset-0 z-10 pointer-events-none">
        {/* Top Header */}
        <header className="pointer-events-auto flex items-center justify-between px-6 md:px-14 h-20 border-b border-white/10 bg-[#08090c]/60 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-7 rounded-sm bg-[#D92B3A]" aria-hidden="true" />
            <span style={{ fontFamily: "'Syne', 'Inter', sans-serif" }} className="font-bold tracking-tight text-lg">
              VANGUARD R9
            </span>
          </div>

          <nav aria-label="Showroom Chapters" className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-widest text-neutral-300">
            <button type="button" onClick={() => scrollToProgress(0)} className="hover:text-white cursor-pointer">Showroom</button>
            <button type="button" onClick={() => scrollToProgress(0.36)} className="hover:text-white cursor-pointer">Wheels</button>
            <button type="button" onClick={() => scrollToProgress(0.62)} className="hover:text-white cursor-pointer">X-Ray Core</button>
            <button type="button" onClick={() => scrollToProgress(0.95)} className="hover:text-white cursor-pointer">Blueprint</button>
          </nav>

          {/* Compact Live Swatches in Header */}
          <div className="flex items-center gap-2" role="group" aria-label="Body finish selector">
            {PAINTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPaintId(p.id)}
                title={p.name}
                aria-label={`Select ${p.name} paint`}
                style={{ backgroundColor: p.hex }}
                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                  p.id === activePaint.id ? 'border-white scale-115 shadow-lg' : 'border-white/25 hover:scale-105'
                }`}
              />
            ))}
          </div>
        </header>

        {/* Beat 1: Hero */}
        <section
          aria-label="Hypercar Hero"
          style={{
            opacity: heroOp,
            transform: `translate3d(0, ${(1 - heroOp) * -45}px, 0)`,
            pointerEvents: heroOp > 0.25 ? 'auto' : 'none',
          }}
          className="absolute left-6 right-6 md:left-14 md:max-w-xl top-28"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D92B3A] mb-3">
            Electric Track Coupe · Concept Demo
          </p>
          <h1
            style={{ fontFamily: "'Syne', 'Inter', sans-serif" }}
            className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.03] text-white mb-4"
          >
            Sculpted Velocity.
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-md mb-6">
            Scroll through studio orbit, forged-wheel brake focus, X-Ray dual-motor cutaway, and overhead elevation—switching paint coats and rim blades live.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollToProgress(0.36)}
              className="rounded-full bg-[#D92B3A] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
            >
              Inspect Wheels
            </button>
            <button
              type="button"
              onClick={toggleAutoTour}
              className="rounded-full border border-white/25 bg-black/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isAutoTour ? 'Pause Tour' : 'Play Cinema Tour'}
            </button>
          </div>
        </section>

        {/* Beat 2: Wheel & Rim Focus */}
        <section
          aria-label="Forged Wheel Configurator"
          style={{
            opacity: wheelOp,
            transform: `translate3d(0, ${(1 - wheelOp) * 28}px, 0)`,
            pointerEvents: wheelOp > 0.35 ? 'auto' : 'none',
          }}
          className="absolute right-6 left-6 md:left-auto md:right-14 md:w-96 bottom-24 rounded-2xl border border-white/15 bg-black/75 backdrop-blur-xl p-6"
        >
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D92B3A] mb-2">
            <Disc className="w-4 h-4" aria-hidden="true" />
            <span>Rolling Dynamics</span>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Select Forged Wheel Blade</h2>
          <p className="text-xs text-neutral-400 mb-4">
            Carbon-ceramic rotor assembly with static crimson monoblock caliper.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {(['aero', 'turbine'] as RimStyle[]).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setRimStyle(style)}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  rimStyle === style
                    ? 'border-[#D92B3A] bg-[#D92B3A]/20 text-white'
                    : 'border-white/15 bg-white/5 text-neutral-300 hover:border-white/30'
                }`}
              >
                {style === 'aero' ? 'Aero 5-Spoke' : 'Turbine Blade'}
              </button>
            ))}
          </div>
        </section>

        {/* Beat 3: X-Ray Dual Motor Reveal */}
        <section
          aria-label="X-Ray Drivetrain"
          style={{
            opacity: xrayOp,
            transform: `translate3d(0, ${(1 - xrayOp) * 28}px, 0)`,
            pointerEvents: xrayOp > 0.35 ? 'auto' : 'none',
          }}
          className="absolute left-6 right-6 md:left-14 md:max-w-md bottom-24 rounded-2xl border border-sky-400/25 bg-[#0a0d16]/80 backdrop-blur-xl p-6"
        >
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-sky-400 mb-2">
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>Chassis X-Ray Cutaway</span>
          </div>
          <h2 className="text-2xl font-semibold text-white mb-2">Twin Axial Motors &amp; Floor Pack</h2>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            Wireframe transition unveils front and rear torque-vectoring drive units flanking a low-slung structural floor battery cell (illustrative 3D engineering study).
          </p>
        </section>

        {/* Beat 4: Top-Down Blueprint Summary */}
        <section
          aria-label="Blueprint Summary"
          style={{
            opacity: specOp,
            transform: `translate3d(-50%, ${(1 - specOp) * 50}px, 0)`,
            pointerEvents: specOp > 0.5 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 bottom-20 w-[92%] max-w-3xl rounded-3xl border border-white/15 bg-[#0f1118]/88 backdrop-blur-2xl p-6 sm:p-7 shadow-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D92B3A] font-semibold">
                Build Summary · Concept Spec Only
              </p>
              <h2 className="text-xl font-semibold text-white mt-0.5">
                {activePaint.name} · {rimStyle === 'aero' ? 'Aero 5-Spoke' : 'Turbine Blade'}
              </h2>
            </div>
            <div className="flex gap-2">
              {PAINTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPaintId(p.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium border cursor-pointer ${
                    p.id === activePaint.id ? 'border-white bg-white text-black' : 'border-white/20 text-neutral-300 hover:border-white/40'
                  }`}
                >
                  {p.name.split(' ')[1]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-5 text-xs">
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <Zap className="w-4 h-4 text-[#D92B3A] mb-2" aria-hidden="true" />
              <p className="text-neutral-400">Architecture</p>
              <p className="text-sm font-semibold text-white mt-0.5">Dual-Motor AWD</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <Battery className="w-4 h-4 text-sky-400 mb-2" aria-hidden="true" />
              <p className="text-neutral-400">Body Finish</p>
              <p className="text-sm font-semibold text-white mt-0.5">{activePaint.name}</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <Gauge className="w-4 h-4 text-emerald-400 mb-2" aria-hidden="true" />
              <p className="text-neutral-400">Demo Scope</p>
              <p className="text-sm font-semibold text-white mt-0.5">3D Showcase</p>
            </div>
          </div>
        </section>
      </div>

      <DemoComplianceBar
        siteName="Vanguard R9"
        niche="Automotive 3D Configurator"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
      />
    </div>
  );
};
