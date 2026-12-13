import React, { useRef, useState } from 'react';
import { Layers, Move3d, Palette, Sparkles } from 'lucide-react';
import CurvedLoop from '../../components/CurvedLoop';
import SplitText from '../../components/SplitText';
import SpotlightCard from '../../components/SpotlightCard';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import {
  KinetixSneakerCanvas,
  SHOE_VARIANTS,
  type ShoeVariantSpec,
} from './KinetixSneakerCanvas';

export const KinetixFootwearApp: React.FC = () => {
  const { progress, smoothProgress, reducedMotion, isAutoTour, toggleAutoTour, scrollToProgress } =
    useSmoothScrollStory(24000);
  const [variantId, setVariantId] = useState<ShoeVariantSpec['id']>('midnight');
  const [dragYaw, setDragYaw] = useState(0);
  const [loadPct, setLoadPct] = useState(0);
  const draggingRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });

  const activeVariant = SHOE_VARIANTS.find((p) => p.id === variantId) ?? SHOE_VARIANTS[0];
  const isDarkLab = smoothProgress > 0.36;

  const heroOp = Math.max(0, 1 - smoothProgress / 0.22);
  const craftOp =
    Math.max(0, Math.min(1, (smoothProgress - 0.24) / 0.1)) *
    Math.max(0, 1 - (smoothProgress - 0.6) / 0.1);
  const studioOp = Math.max(0, Math.min(1, (smoothProgress - 0.64) / 0.14));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    draggingRef.current = { active: true, lastX: e.clientX };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.lastX;
    draggingRef.current.lastX = e.clientX;
    setDragYaw((y) => y + dx * 0.01);
  };
  const onPointerUp = () => {
    draggingRef.current.active = false;
  };

  return (
    <div
      style={{ fontFamily: "'Space Grotesk', 'Inter', system-ui, sans-serif" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      className={`relative transition-colors duration-700 cursor-grab active:cursor-grabbing ${
        isDarkLab ? 'bg-[#101114] text-neutral-100' : 'bg-[#f4f4f0] text-[#111111]'
      }`}
    >
      <WebGLErrorBoundary fallbackTitle="Kinetix Stride X1 3D Studio by SD">
        <KinetixSneakerCanvas
          smoothProgress={smoothProgress}
          reducedMotion={reducedMotion}
          variant={activeVariant}
          dragYaw={dragYaw}
          onLoadProgress={setLoadPct}
        />
      </WebGLErrorBoundary>

      <div className="h-[500vh]" aria-hidden="true" />

      <div className="fixed inset-0 z-10 pointer-events-none">
        {/* Top Studio Bar */}
        <header
          className={`pointer-events-auto flex items-center justify-between px-4 sm:px-6 md:px-14 h-16 sm:h-20 border-b transition-colors duration-500 backdrop-blur-md ${
            isDarkLab ? 'border-white/10 bg-[#101114]/65' : 'border-black/10 bg-[#f4f4f0]/75'
          }`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span
              style={{ backgroundColor: activeVariant.accent }}
              className="w-3 h-6 rounded-full inline-block transition-colors"
              aria-hidden="true"
            />
            <div>
              <span className="font-bold tracking-tight text-base sm:text-lg">KINETIX // X1</span>
              <span className="ml-2 text-[10px] uppercase tracking-[0.18em] opacity-60">by SD</span>
            </div>
          </div>

          <nav aria-label="Footwear Sections" className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-widest opacity-80">
            <button type="button" onClick={() => scrollToProgress(0)} className="hover:opacity-100 cursor-pointer">Silhouette</button>
            <button type="button" onClick={() => scrollToProgress(0.42)} className="hover:opacity-100 cursor-pointer">Materials</button>
            <button type="button" onClick={() => scrollToProgress(0.9)} className="hover:opacity-100 cursor-pointer">Colour Lab</button>
          </nav>

          <div className="flex items-center gap-2" role="group" aria-label="Quick sneaker colourways">
            {SHOE_VARIANTS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantId(v.id)}
                title={v.name}
                aria-label={`Select ${v.name}`}
                style={{ background: `linear-gradient(135deg, ${v.swatchA} 55%, ${v.swatchB} 45%)` }}
                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                  v.id === activeVariant.id
                    ? isDarkLab
                      ? 'border-white scale-115 shadow-lg'
                      : 'border-black scale-115 shadow-lg'
                    : 'border-black/20 hover:scale-105'
                }`}
              />
            ))}
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium opacity-75 ml-2">
              <Move3d className="w-3.5 h-3.5" aria-hidden="true" /> 360°
            </span>
          </div>
        </header>

        {loadPct > 0 && loadPct < 100 && (
          <div className="fixed top-16 sm:top-20 left-0 right-0 z-20 h-0.5 bg-black/10">
            <div style={{ width: `${loadPct}%`, backgroundColor: activeVariant.accent }} className="h-full transition-all duration-200" />
          </div>
        )}

        {/* Beat 1: Studio Hero — Clean upper zone on mobile so shoe stays centered below without text collisions */}
        <section
          aria-label="Sneaker Hero"
          style={{
            opacity: heroOp,
            transform: `translate3d(0, ${(1 - heroOp) * -36}px, 0)`,
            pointerEvents: heroOp > 0.25 ? 'auto' : 'none',
          }}
          className="absolute left-5 right-5 md:left-14 md:max-w-lg top-20 sm:top-24 md:top-1/2 md:-translate-y-1/2"
        >
          <p style={{ color: activeVariant.accent }} className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] mb-2">
            3D Product Studio · Designed by SD
          </p>
          <div className="mb-3 sm:mb-4">
            <SplitText
              text="Sculpted for Zero Gravity."
              tag="h1"
              effect="rise"
              trigger="load"
              splitType="words"
              delay={45}
              duration={0.85}
              textAlign="left"
              className="text-3xl sm:text-6xl font-bold tracking-tight leading-[1.02]"
            />
          </div>
          <p className="text-xs sm:text-base opacity-80 leading-relaxed mb-5 max-w-md">
            Inspect woven mesh textiles, sculpted suede panels, and micro-tread geometry—drag anywhere to spin 360° or switch official colourways on the fly.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => scrollToProgress(0.42)}
              style={{ backgroundColor: activeVariant.accent }}
              className="rounded-full text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider shadow-lg hover:brightness-110 transition-all cursor-pointer"
            >
              Inspect Materials
            </button>
            <button
              type="button"
              onClick={toggleAutoTour}
              className="rounded-full border border-current px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:opacity-75 transition-opacity cursor-pointer"
            >
              {isAutoTour ? 'Pause Tour' : 'Play Tour'}
            </button>
          </div>
        </section>

        {/* Beat 2: Material Craft Macro */}
        <section
          aria-label="Material Architecture"
          style={{
            opacity: craftOp,
            transform: `translate3d(0, ${(1 - craftOp) * 28}px, 0)`,
            pointerEvents: craftOp > 0.35 ? 'auto' : 'none',
          }}
          className="absolute right-5 left-5 md:left-auto md:right-14 md:w-96 bottom-20 md:bottom-auto md:top-1/2 md:-translate-y-1/2"
        >
          <SpotlightCard
            spotlightColor={activeVariant.accent}
            intensity={0.28}
            className="rounded-2xl border border-white/15 bg-black/75 backdrop-blur-xl p-5 sm:p-6 text-white shadow-2xl"
          >
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: activeVariant.accent }}>
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Multi-Surface PBR Construction</span>
            </div>
            <ol className="space-y-2.5 text-xs sm:text-sm text-neutral-200">
              <li className="flex justify-between border-b border-white/10 pb-2">
                <span className="font-semibold text-white">01 · Breathable Jacquard Knit</span>
                <span className="opacity-70">Normal-Mapped</span>
              </li>
              <li className="flex justify-between border-b border-white/10 pb-2">
                <span className="font-semibold text-white">02 · Matte Suede Quarter Panels</span>
                <span className="opacity-70">Micro-Roughness</span>
              </li>
              <li className="flex justify-between border-b border-white/10 pb-2">
                <span className="font-semibold text-white">03 · Cushioned Cup Midsole</span>
                <span className="opacity-70">Impact Polymer</span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold text-white">04 · Radial Pivot Outsole</span>
                <span className="opacity-70">Directional Grip</span>
              </li>
            </ol>
          </SpotlightCard>
        </section>

        {/* Beat 3: Interactive KHR Colourway Studio */}
        <section
          aria-label="Colourway Customizer"
          style={{
            opacity: studioOp,
            transform: `translate3d(0, ${(1 - studioOp) * 45}px, 0)`,
            pointerEvents: studioOp > 0.5 ? 'auto' : 'none',
          }}
          className="absolute right-5 left-5 md:left-auto md:right-14 md:w-[420px] bottom-20 max-h-[54vh] md:max-h-[75vh] md:top-1/2 md:-translate-y-1/2 md:bottom-auto rounded-3xl border border-white/15 bg-[#15171d]/92 backdrop-blur-2xl p-5 sm:p-7 text-neutral-100 shadow-2xl overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]" style={{ color: activeVariant.accent }}>
              <Palette className="w-4 h-4" aria-hidden="true" />
              <span>Variant Studio · by SD</span>
            </span>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-neutral-300">Concept Demo</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold mb-1">Configure Stride X1</h2>
          <p className="text-xs text-neutral-400 mb-4">
            Active Edition: <strong className="text-white">{activeVariant.name}</strong> — {activeVariant.subtitle}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-5" role="group" aria-label="Select sneaker variant">
            {SHOE_VARIANTS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantId(v.id)}
                className={`flex sm:flex-col items-center sm:items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                  v.id === activeVariant.id
                    ? 'border-white bg-white/10 shadow-lg'
                    : 'border-white/10 bg-black/30 hover:border-white/30'
                }`}
              >
                <span
                  style={{ background: `linear-gradient(135deg, ${v.swatchA} 55%, ${v.swatchB} 45%)` }}
                  className="w-6 h-6 rounded-full border border-white/25 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-white">{v.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5 text-xs text-neutral-300 space-y-1.5 mb-4">
            <div className="flex justify-between">
              <span className="text-neutral-400">Material System</span>
              <span className="font-medium text-white">KHR_materials_variants</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Orbit Support</span>
              <span className="font-medium text-white">Pointer Drag + Scroll</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">3D Mesh Attribution</span>
              <span className="font-medium text-neutral-200">Shopify (CC BY 4.0)</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
              <Sparkles className="w-3.5 h-3.5" style={{ color: activeVariant.accent }} aria-hidden="true" />
              No live checkout collected
            </span>
            <button
              type="button"
              onClick={() => setDragYaw((y) => y + Math.PI * 0.5)}
              className="rounded-full bg-white text-black px-4 py-2 text-xs font-bold hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Rotate 90°
            </button>
          </div>

          <div className="mt-4 border-t border-white/10 pt-2 overflow-hidden opacity-75">
            <CurvedLoop
              marqueeText="KINETIX STRIDE X1 • THREE.JS STUDIO • CRAFTED BY SD • "
              speed={1.2}
              shape="line"
              curveAmount={0}
              fontSize={28}
              letterSpacing={3}
              color="#9ca3af"
              edgeFade={0.2}
              containerClassName="py-1 flex items-center justify-center w-full"
            />
          </div>
        </section>
      </div>

      <DemoComplianceBar
        siteName="Kinetix Stride X1 · by SD"
        niche="3D Footwear Studio"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
        theme={isDarkLab ? 'dark' : 'light'}
      />
    </div>
  );
};
