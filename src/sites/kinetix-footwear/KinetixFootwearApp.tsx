import React, { useRef, useState } from 'react';
import { Layers, Move3d, Palette, Sparkles } from 'lucide-react';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import { KinetixSneakerCanvas, type SneakerPalette } from './KinetixSneakerCanvas';

const PALETTES: SneakerPalette[] = [
  { id: 'volt', name: 'Volt Proto', upper: '#EAEAE4', sole: '#18181B', accent: '#FF4D00' },
  { id: 'jade', name: 'Cyber Jade', upper: '#1B2028', sole: '#E6F4F1', accent: '#00C2A8' },
  { id: 'cobalt', name: 'Cobalt Dusk', upper: '#24335A', sole: '#F8FAFC', accent: '#3B82F6' },
  { id: 'bone', name: 'Bone Carbon', upper: '#DDD6CE', sole: '#1C1917', accent: '#D97706' },
];

export const KinetixFootwearApp: React.FC = () => {
  const { progress, smoothProgress, reducedMotion, isAutoTour, toggleAutoTour, scrollToProgress } =
    useSmoothScrollStory(24000);
  const [paletteId, setPaletteId] = useState<string>('volt');
  const [dragYaw, setDragYaw] = useState(0);
  const draggingRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });

  const activePalette = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0];
  const isDarkLab = smoothProgress > 0.42;

  const heroOp = Math.max(0, 1 - smoothProgress / 0.22);
  const explodeOp = Math.max(0, Math.min(1, (smoothProgress - 0.25) / 0.1)) * Math.max(0, 1 - (smoothProgress - 0.62) / 0.1);
  const studioOp = Math.max(0, Math.min(1, (smoothProgress - 0.68) / 0.15));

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
      <WebGLErrorBoundary fallbackTitle="Kinetix Stride X1 3D Studio">
        <KinetixSneakerCanvas
          smoothProgress={smoothProgress}
          reducedMotion={reducedMotion}
          palette={activePalette}
          dragYaw={dragYaw}
        />
      </WebGLErrorBoundary>

      <div className="h-[500vh]" aria-hidden="true" />

      <div className="fixed inset-0 z-10 pointer-events-none">
        {/* Header */}
        <header
          className={`pointer-events-auto flex items-center justify-between px-6 md:px-14 h-20 border-b transition-colors duration-500 backdrop-blur-md ${
            isDarkLab ? 'border-white/10 bg-[#101114]/55' : 'border-black/10 bg-[#f4f4f0]/65'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              style={{ backgroundColor: activePalette.accent }}
              className="w-3 h-7 rounded-full inline-block transition-colors"
              aria-hidden="true"
            />
            <span className="font-bold tracking-tight text-lg">KINETIX // X1</span>
          </div>

          <nav aria-label="Footwear Sections" className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-widest opacity-80">
            <button type="button" onClick={() => scrollToProgress(0)} className="hover:opacity-100 cursor-pointer">Silhouette</button>
            <button type="button" onClick={() => scrollToProgress(0.45)} className="hover:opacity-100 cursor-pointer">Exploded Core</button>
            <button type="button" onClick={() => scrollToProgress(0.92)} className="hover:opacity-100 cursor-pointer">Colour Studio</button>
          </nav>

          <span className="inline-flex items-center gap-1.5 text-xs font-medium opacity-75">
            <Move3d className="w-4 h-4" aria-hidden="true" /> Drag 360°
          </span>
        </header>

        {/* Beat 1: Studio Hero */}
        <section
          aria-label="Sneaker Hero"
          style={{
            opacity: heroOp,
            transform: `translate3d(0, ${(1 - heroOp) * -40}px, 0)`,
            pointerEvents: heroOp > 0.25 ? 'auto' : 'none',
          }}
          className="absolute left-6 right-6 md:left-14 md:max-w-lg bottom-24 md:bottom-auto md:top-1/2 md:-translate-y-1/2"
        >
          <p style={{ color: activePalette.accent }} className="text-xs font-bold uppercase tracking-[0.22em] mb-3">
            Interactive Footwear Studio · Concept Demo
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.02] mb-4">
            Sculpted for Zero Gravity.
          </h1>
          <p className="text-sm sm:text-base opacity-75 leading-relaxed mb-7 max-w-md">
            Scroll to deconstruct the four kinetic layers of the X1 chassis—outsole, split carbon plate, dual cushion pods, and knit upper—or drag anywhere to inspect in 360°.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollToProgress(0.46)}
              style={{ backgroundColor: activePalette.accent }}
              className="rounded-full text-white px-6 py-3 text-xs font-bold uppercase tracking-wider shadow-lg hover:brightness-110 transition-all cursor-pointer"
            >
              Explode Layers
            </button>
            <button
              type="button"
              onClick={toggleAutoTour}
              className="rounded-full border border-current px-5 py-3 text-xs font-semibold uppercase tracking-wider hover:opacity-75 transition-opacity cursor-pointer"
            >
              {isAutoTour ? 'Pause Tour' : 'Play Tour'}
            </button>
          </div>
        </section>

        {/* Beat 2: Exploded Stack Specs */}
        <section
          aria-label="Exploded Architecture"
          style={{
            opacity: explodeOp,
            transform: `translate3d(0, ${(1 - explodeOp) * 28}px, 0)`,
            pointerEvents: explodeOp > 0.35 ? 'auto' : 'none',
          }}
          className="absolute right-6 left-6 md:left-auto md:right-14 md:w-96 bottom-24 md:bottom-auto md:top-1/2 md:-translate-y-1/2 rounded-2xl border border-white/15 bg-black/65 backdrop-blur-xl p-6 text-white"
        >
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: activePalette.accent }}>
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>4-Layer Engineering Stack</span>
          </div>
          <ol className="space-y-2.5 text-xs sm:text-sm text-neutral-200">
            <li className="flex justify-between border-b border-white/10 pb-2">
              <span className="font-semibold text-white">01 · Aero Knit Shell</span>
              <span className="opacity-70">Stabilizer Heel</span>
            </li>
            <li className="flex justify-between border-b border-white/10 pb-2">
              <span className="font-semibold text-white">02 · Dual Air-Pod Core</span>
              <span className="opacity-70">Responsive Foam</span>
            </li>
            <li className="flex justify-between border-b border-white/10 pb-2">
              <span className="font-semibold text-white">03 · Carbon Propulsion</span>
              <span className="opacity-70">Torsion Shank</span>
            </li>
            <li className="flex justify-between">
              <span className="font-semibold text-white">04 · Serrated Outsole</span>
              <span className="opacity-70">High-Grip Blade</span>
            </li>
          </ol>
        </section>

        {/* Beat 3: Interactive Colourway Customizer Studio */}
        <section
          aria-label="Colourway Customizer"
          style={{
            opacity: studioOp,
            transform: `translate3d(0, ${(1 - studioOp) * 55}px, 0)`,
            pointerEvents: studioOp > 0.5 ? 'auto' : 'none',
          }}
          className="absolute right-6 left-6 md:left-auto md:right-14 md:w-[420px] top-24 bottom-24 md:top-1/2 md:-translate-y-1/2 md:bottom-auto rounded-3xl border border-white/15 bg-[#15171d]/90 backdrop-blur-2xl p-6 sm:p-7 text-neutral-100 shadow-2xl overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]" style={{ color: activePalette.accent }}>
              <Palette className="w-4 h-4" aria-hidden="true" />
              <span>Colourway Lab</span>
            </span>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-neutral-300">Demo Only</span>
          </div>

          <h2 className="text-2xl font-bold mb-1">Configure Stride X1</h2>
          <p className="text-xs text-neutral-400 mb-5">
            Active Edition: <strong className="text-white">{activePalette.name}</strong> · Concept Showcase
          </p>

          <div className="grid grid-cols-2 gap-2.5 mb-6" role="group" aria-label="Select sneaker colourway">
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPaletteId(p.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  p.id === activePalette.id
                    ? 'border-white bg-white/10 shadow-lg'
                    : 'border-white/10 bg-black/30 hover:border-white/30'
                }`}
              >
                <span
                  style={{ background: `linear-gradient(135deg, ${p.upper} 50%, ${p.accent} 50%)` }}
                  className="w-7 h-7 rounded-full border border-white/25 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-white">{p.name}</span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/35 p-4 text-xs text-neutral-300 space-y-2 mb-5">
            <div className="flex justify-between">
              <span className="text-neutral-400">Render Mode</span>
              <span className="font-medium text-white">Real-Time Three.js PBR</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Orbit Support</span>
              <span className="font-medium text-white">Pointer Drag + Scroll</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Showcase Type</span>
              <span className="font-medium text-emerald-400">Concept Ecommerce Demo</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
              <Sparkles className="w-3.5 h-3.5" style={{ color: activePalette.accent }} aria-hidden="true" />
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
        </section>
      </div>

      <DemoComplianceBar
        siteName="Kinetix Stride X1"
        niche="Exploded 3D Ecommerce Studio"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
        theme={isDarkLab ? 'dark' : 'light'}
      />
    </div>
  );
};
