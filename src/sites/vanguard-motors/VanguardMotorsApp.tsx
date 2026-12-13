import React, { useRef, useState } from 'react';
import { Disc, Eye, Gauge, Layers, Move3d, Sparkles } from 'lucide-react';
import CurvedLoop from '../../components/CurvedLoop';
import SplitText from '../../components/SplitText';
import SpotlightCard from '../../components/SpotlightCard';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import {
  PAINT_VARIANTS,
  type PaintVariantId,
  VanguardCarCanvas,
} from './VanguardCarCanvas';

export const VanguardMotorsApp: React.FC = () => {
  const { progress, smoothProgress, reducedMotion, isAutoTour, toggleAutoTour, scrollToProgress } =
    useSmoothScrollStory(24000);
  const [variantId, setVariantId] = useState<PaintVariantId>('carmine');
  const [xrayForce, setXrayForce] = useState(false);
  const [dragYaw, setDragYaw] = useState(0);
  const [loadPct, setLoadPct] = useState(0);
  const draggingRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });

  const activeVariant = PAINT_VARIANTS.find((p) => p.id === variantId) ?? PAINT_VARIANTS[0];

  const heroOp = Math.max(0, 1 - smoothProgress / 0.22);
  const wheelOp =
    Math.max(0, Math.min(1, (smoothProgress - 0.24) / 0.08)) *
    Math.max(0, 1 - (smoothProgress - 0.48) / 0.08);
  const xrayOp =
    Math.max(0, Math.min(1, (smoothProgress - 0.5) / 0.08)) *
    Math.max(0, 1 - (smoothProgress - 0.74) / 0.08);
  const specOp = Math.max(0, Math.min(1, (smoothProgress - 0.78) / 0.14));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    draggingRef.current = { active: true, lastX: e.clientX };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.lastX;
    draggingRef.current.lastX = e.clientX;
    setDragYaw((y) => y + dx * 0.009);
  };
  const onPointerUp = () => {
    draggingRef.current.active = false;
  };

  return (
    <div
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      className="relative bg-[#08090c] text-neutral-100 cursor-grab active:cursor-grabbing"
    >
      <WebGLErrorBoundary fallbackTitle="Vanguard R9 3D Hypercar Studio by SD">
        <VanguardCarCanvas
          smoothProgress={smoothProgress}
          reducedMotion={reducedMotion}
          variant={activeVariant}
          dragYaw={dragYaw}
          xrayForce={xrayForce}
          onLoadProgress={setLoadPct}
        />
      </WebGLErrorBoundary>

      <div className="h-[520vh]" aria-hidden="true" />

      <div className="fixed inset-0 z-10 pointer-events-none">
        {/* Top Studio Bar */}
        <header className="pointer-events-auto flex items-center justify-between px-4 sm:px-6 md:px-14 h-16 sm:h-20 border-b border-white/10 bg-[#08090c]/65 backdrop-blur-md">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span
              style={{ backgroundColor: activeVariant.hex }}
              className="w-2.5 h-6 rounded-sm transition-colors"
              aria-hidden="true"
            />
            <div>
              <span style={{ fontFamily: "'Syne', 'Inter', sans-serif" }} className="font-bold tracking-tight text-base sm:text-lg">
                VANGUARD R9
              </span>
              <span className="ml-2 text-[10px] uppercase tracking-[0.18em] text-neutral-400">by SD</span>
            </div>
          </div>

          <nav aria-label="Showroom Chapters" className="hidden lg:flex items-center gap-7 text-xs font-semibold uppercase tracking-widest text-neutral-300">
            <button type="button" onClick={() => scrollToProgress(0)} className="hover:text-white cursor-pointer">Showroom</button>
            <button type="button" onClick={() => scrollToProgress(0.36)} className="hover:text-white cursor-pointer">Brake &amp; Rim</button>
            <button type="button" onClick={() => scrollToProgress(0.62)} className="hover:text-white cursor-pointer">Cutaway</button>
            <button type="button" onClick={() => scrollToProgress(0.95)} className="hover:text-white cursor-pointer">Spec Sheet</button>
          </nav>

          {/* Compact Live Swatches + X-Ray Toggle */}
          <div className="flex items-center gap-2 sm:gap-2.5" role="group" aria-label="Body variant selector">
            {PAINT_VARIANTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setVariantId(p.id)}
                title={p.name}
                aria-label={`Select ${p.name} material variant`}
                style={{ backgroundColor: p.hex }}
                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                  p.id === activeVariant.id ? 'border-white scale-115 shadow-lg' : 'border-white/30 hover:scale-105'
                }`}
              />
            ))}
            <button
              type="button"
              onClick={() => setXrayForce((x) => !x)}
              aria-pressed={xrayForce}
              className={`ml-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                xrayForce
                  ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                  : 'border-white/20 bg-white/5 text-neutral-300 hover:border-white/40'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">X-Ray</span>
            </button>
          </div>
        </header>

        {/* Subtle 3D mesh load progress bar while streaming .glb */}
        {loadPct > 0 && loadPct < 100 && (
          <div className="fixed top-16 sm:top-20 left-0 right-0 z-20 h-0.5 bg-white/10">
            <div style={{ width: `${loadPct}%`, backgroundColor: activeVariant.hex }} className="h-full transition-all duration-200" />
          </div>
        )}

        {/* Beat 1: Hero — Top aligned on mobile so car visual sits unobstructed in lower stage */}
        <section
          aria-label="Hypercar Studio Hero"
          style={{
            opacity: heroOp,
            transform: `translate3d(0, ${(1 - heroOp) * -40}px, 0)`,
            pointerEvents: heroOp > 0.25 ? 'auto' : 'none',
          }}
          className="absolute left-5 right-5 md:left-14 md:max-w-lg top-20 sm:top-28"
        >
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#f87171] mb-2">
            3D Automotive Studio · Crafted by SD
          </p>
          <div style={{ fontFamily: "'Syne', 'Inter', sans-serif" }} className="mb-3 sm:mb-4">
            <SplitText
              text="Sculpted Velocity."
              tag="h1"
              effect="rise"
              trigger="load"
              splitType="words"
              delay={45}
              duration={0.9}
              textAlign="left"
              className="text-3xl sm:text-6xl font-bold tracking-tight leading-[1.02] text-white"
            />
          </div>
          <p className="text-xs sm:text-base text-neutral-300 leading-relaxed max-w-md mb-4 sm:mb-6 bg-[#08090c]/45 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none rounded-xl p-2.5 sm:p-0">
            Inspect multi-layer clearcoat paint, iridescent carbon trims, forged brake assemblies, and full chassis X-Ray cutaway—drag anywhere for 360° turntable control.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToProgress(0.36)}
              style={{ backgroundColor: activeVariant.id === 'pearl' ? '#D92B3A' : activeVariant.hex }}
              className="rounded-full text-white px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
            >
              Inspect Brakes
            </button>
            <button
              type="button"
              onClick={toggleAutoTour}
              className="rounded-full border border-white/25 bg-black/50 backdrop-blur-md px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isAutoTour ? 'Pause Tour' : 'Play Cinema Tour'}
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-neutral-400 ml-1">
              <Move3d className="w-3.5 h-3.5" aria-hidden="true" /> Drag 360°
            </span>
          </div>
        </section>

        {/* Beat 2: Rolling Dynamics & Brake Caliper Focus */}
        <section
          aria-label="Forged Wheel Assembly"
          style={{
            opacity: wheelOp,
            transform: `translate3d(0, ${(1 - wheelOp) * 28}px, 0)`,
            pointerEvents: wheelOp > 0.35 ? 'auto' : 'none',
          }}
          className="absolute right-5 left-5 md:left-auto md:right-14 md:w-96 bottom-20"
        >
          <SpotlightCard
            spotlightColor={activeVariant.hex}
            intensity={0.3}
            className="rounded-2xl border border-white/15 bg-black/75 backdrop-blur-xl p-5 sm:p-6 shadow-2xl"
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#f87171] mb-2">
              <Disc className="w-4 h-4" aria-hidden="true" />
              <span>Rolling Dynamics</span>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-white mb-1.5">Concentric Rotor &amp; Caliper Lock</h2>
            <p className="text-xs text-neutral-300 leading-relaxed mb-4">
              Centered wheel-hub pivots spin drilled brake discs inside static monoblock calipers. Switch paint variants below to update trim and cabin accents live.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {PAINT_VARIANTS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition-all cursor-pointer truncate ${
                    v.id === activeVariant.id
                      ? 'border-white bg-white text-black'
                      : 'border-white/15 bg-white/5 text-neutral-200 hover:border-white/35'
                  }`}
                >
                  {v.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </SpotlightCard>
        </section>

        {/* Beat 3: Real Internal Engine & Cage Cutaway */}
        <section
          aria-label="Engine & Chassis X-Ray"
          style={{
            opacity: xrayOp,
            transform: `translate3d(0, ${(1 - xrayOp) * 28}px, 0)`,
            pointerEvents: xrayOp > 0.35 ? 'auto' : 'none',
          }}
          className="absolute left-5 right-5 md:left-14 md:max-w-md bottom-20"
        >
          <SpotlightCard
            spotlightColor="#38bdf8"
            intensity={0.32}
            className="rounded-2xl border border-sky-400/25 bg-[#0a0d16]/82 backdrop-blur-xl p-5 sm:p-6 shadow-2xl"
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-sky-400 mb-2">
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Engine &amp; Rollcage Cutaway</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white mb-2">Exposed Mid-Ship Architecture</h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Wireframe body reveal uncovers the sculpted internal roll-cage, steering column, bucket frames, and axle drivetrain inside the chassis.
            </p>
          </SpotlightCard>
        </section>

        {/* Beat 4: Studio Configurator Spec Sheet */}
        <section
          aria-label="Concept Build Summary"
          style={{
            opacity: specOp,
            transform: `translate3d(-50%, ${(1 - specOp) * 45}px, 0)`,
            pointerEvents: specOp > 0.5 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 bottom-20 w-[92%] max-w-3xl max-h-[68vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0f1118]/90 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#f87171] font-semibold">
                Studio Specification · Concept Demo by SD
              </p>
              <h2 className="text-lg sm:text-xl font-semibold text-white mt-0.5">
                {activeVariant.name} Edition
              </h2>
              <p className="text-xs text-neutral-400">{activeVariant.finish}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PAINT_VARIANTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setVariantId(p.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium border cursor-pointer ${
                    p.id === activeVariant.id ? 'border-white bg-white text-black' : 'border-white/20 text-neutral-300 hover:border-white/40'
                  }`}
                >
                  {p.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <Sparkles className="w-4 h-4 text-[#f87171] mb-1.5" aria-hidden="true" />
              <p className="text-neutral-400">Clearcoat Shader</p>
              <p className="text-sm font-semibold text-white mt-0.5">Metallic + Iridescence</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <Eye className="w-4 h-4 text-sky-400 mb-1.5" aria-hidden="true" />
              <p className="text-neutral-400">Interior Detail</p>
              <p className="text-sm font-semibold text-white mt-0.5">Glass + Rollcage X-Ray</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <Gauge className="w-4 h-4 text-emerald-400 mb-1.5" aria-hidden="true" />
              <p className="text-neutral-400">3D Mesh Attribution</p>
              <p className="text-sm font-semibold text-white mt-0.5">CarConcept (CC BY 4.0)</p>
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-2 overflow-hidden opacity-75">
            <CurvedLoop
              marqueeText="VANGUARD R9 • ROOMENVIRONMENT IBL • KHR VARIANTS • BY SD • "
              speed={1.2}
              shape="line"
              curveAmount={0}
              fontSize={28}
              letterSpacing={3}
              color="#94a3b8"
              edgeFade={0.2}
              containerClassName="py-1 flex items-center justify-center w-full"
            />
          </div>
        </section>
      </div>

      <DemoComplianceBar
        siteName="Vanguard R9 · by SD"
        niche="Automotive 3D Configurator"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
      />
    </div>
  );
};
