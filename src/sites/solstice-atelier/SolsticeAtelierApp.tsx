import React, { useState } from 'react';
import { RotateCw, Sun } from 'lucide-react';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { SolsticeAtelierCanvas } from './SolsticeAtelierCanvas';

/* ------------------------------------------------------------------ */
/* Design tokens — Warm Light Luxury Architecture                     */
/* ------------------------------------------------------------------ */

const DISPLAY_FONT = "'Cormorant', Georgia, serif";
const SPATIAL_FONT = "'Inter', system-ui, sans-serif";

type SunPreset = 'dawn' | 'noon' | 'golden' | 'dusk';

/* Sun angles in radians, matching SolsticeAtelierCanvas */
const SUN_PRESETS: Record<SunPreset, { elevation: number; azimuth: number; label: string }> = {
  dawn: { elevation: -0.18, azimuth: -2.4, label: 'Dawn' },
  noon: { elevation: 0.92, azimuth: 0.4, label: 'Noon' },
  golden: { elevation: 0.25, azimuth: -1.65, label: 'Golden Hour' },
  dusk: { elevation: -0.2, azimuth: 2.0, label: 'Dusk' },
};

const PRESET_IDS: SunPreset[] = ['dawn', 'noon', 'golden', 'dusk'];
const RAD_TO_DEG = 180 / Math.PI;

/* ------------------------------------------------------------------ */
/* Scroll math                                                        */
/* ------------------------------------------------------------------ */

/* fadeIn0..1, fadeOut0..1 — clean chapter copy transitions */
const sectionOpacity = (
  p: number,
  [fadeIn0, fadeIn1, fadeOut0, fadeOut1]: [number, number, number, number],
): number => {
  let o = 0;
  if (fadeIn0 === 0 && p <= fadeIn1) {
    o = 1;
  } else if (p > fadeIn0) {
    o = Math.min(1, (p - fadeIn0) / Math.max(fadeIn1 - fadeIn0, 1e-6));
  }
  if (p > fadeOut0) {
    o *= 1 - Math.min(1, (p - fadeOut0) / Math.max(fadeOut1 - fadeOut0, 1e-6));
  }
  return o;
};

/* ------------------------------------------------------------------ */
/* Chapter copy                                                       */
/* ------------------------------------------------------------------ */

const ChapterCopy = ({
  kicker,
  heading,
  body,
  style,
  className,
  children,
}: {
  kicker: string;
  heading: string;
  body: string;
  style: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}) => (
  <section aria-label={heading} className={className} style={style}>
    <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#c07a58] mb-2">
      {kicker}
    </p>
    <h2
      style={{ fontFamily: DISPLAY_FONT, textShadow: '0 2px 12px rgba(28,25,23,0.4)' }}
      className="text-3xl sm:text-5xl font-normal tracking-tight text-[#1c1917] mb-2"
    >
      {heading}
    </h2>
    <p
      style={{ fontFamily: SPATIAL_FONT }}
      className="text-sm sm:text-base leading-relaxed text-[#1c1917]/80 max-w-[440px]"
    >
      {body}
    </p>
    {children}
  </section>
);

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

export const SolsticeAtelierApp: React.FC = () => {
  const { progress, smoothProgress, reducedMotion, isAutoTour, toggleAutoTour, scrollToProgress } =
    useSmoothScrollStory(30000);

  const [sunPreset, setSunPreset] = useState<SunPreset | null>(null);
  const [elevation, setElevation] = useState(0.45);
  const [azimuth, setAzimuth] = useState(0.5);

  const onPreset = (id: SunPreset) => {
    setSunPreset(id);
    setElevation(SUN_PRESETS[id].elevation);
    setAzimuth(SUN_PRESETS[id].azimuth);
  };

  const onElevationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSunPreset(null);
    setElevation((Number(e.target.value) * Math.PI) / 180);
  };

  const onAzimuthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSunPreset(null);
    setAzimuth((Number(e.target.value) * Math.PI) / 180);
  };

  const currentPreset = sunPreset ? SUN_PRESETS[sunPreset] : null;
  const showEl = (currentPreset ? currentPreset.elevation : elevation) * RAD_TO_DEG;
  const showAz = (currentPreset ? currentPreset.azimuth : azimuth) * RAD_TO_DEG;

  const p = smoothProgress;
  const ch1 = sectionOpacity(p, [0, 0.07, 0.18, 0.25]);
  const ch2 = sectionOpacity(p, [0.25, 0.32, 0.49, 0.55]);
  const ch3 = sectionOpacity(p, [0.55, 0.62, 0.76, 0.8]);
  const ch4 = sectionOpacity(p, [0.8, 0.87, 1, 1]);

  return (
    <div
      style={{ fontFamily: SPATIAL_FONT }}
      className="relative bg-[#ede3d8] text-[#1c1917] selection:bg-[#c07a58] selection:text-[#1c1917]"
    >
      <WebGLErrorBoundary fallbackTitle="Solstice Atelier — 3D Pavilion">
        <SolsticeAtelierCanvas
          smoothProgress={smoothProgress}
          reducedMotion={reducedMotion}
          sunElevation={currentPreset ? currentPreset.elevation : elevation}
          sunAzimuth={currentPreset ? currentPreset.azimuth : azimuth}
        />
      </WebGLErrorBoundary>

      {/* Scroll runway: h-[500vh] driving smoothProgress 0..1 smoothly */}
      <div className="h-[500vh]" aria-hidden="true" />

      {/* Fixed story overlay — pointer events pass through to the page;
          interactive regions opt back in individually */}
      <div className="fixed inset-0 z-[50] pointer-events-none">
        <header className="top-6 left-6 z-[60] pointer-events-auto flex flex-col md:flex-row md:items-center gap-3 absolute">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-[#c07a58]" aria-hidden="true" />
            <span style={{ fontFamily: DISPLAY_FONT }} className="font-semibold text-lg tracking-tight">
              Solstice Atelier
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#3a5a60]/70">Concept Demo</span>
          </div>
          <nav aria-label="Story sections" className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToProgress(0)}
              className="text-xs font-medium text-[#1c1917]/60 hover:text-[#c07a58] transition-colors cursor-pointer px-2"
            >
              Site Survey
            </button>
            <button
              type="button"
              onClick={() => scrollToProgress(0.40)}
              className="text-xs font-medium text-[#1c1917]/60 hover:text-[#c07a58] transition-colors cursor-pointer px-2"
            >
              Colonnade
            </button>
            <button
              type="button"
              onClick={() => scrollToProgress(0.67)}
              className="text-xs font-medium text-[#1c1917]/60 hover:text-[#c07a58] transition-colors cursor-pointer px-2"
            >
              Pool &amp; Glazing
            </button>
            <button
              type="button"
              onClick={() => scrollToProgress(0.92)}
              className="text-xs font-medium text-[#1c1917]/60 hover:text-[#c07a58] transition-colors cursor-pointer px-2"
            >
              Hero Orbit
            </button>
          </nav>
          <button
            type="button"
            onClick={toggleAutoTour}
            className="rounded-full bg-[#1c1917] text-[#ede3d8] px-3.5 py-1.5 text-xs font-semibold hover:bg-[#c07a58] transition-colors cursor-pointer whitespace-nowrap"
            aria-label={isAutoTour ? 'Pause scroll cinema tour' : 'Play scroll cinema tour'}
          >
            {isAutoTour ? 'Pause Tour' : 'Cinema Tour'}
          </button>
        </header>

        <ChapterCopy
          kicker="Chapter 01 · Site Survey"
          heading="Architectural Site Survey"
          body="Layered basalt terraces rise from the coast. Foundation slabs settle gently into place, carving the pavilion's platform from the cliff."
          style={{
            position: 'absolute',
            top: '16vh',
            left: 16,
            opacity: ch1,
            pointerEvents: ch1 > 0.3 ? 'auto' : 'none',
            transition: 'opacity 400ms ease',
          }}
          className="md:left-[48px]"
        />
        <ChapterCopy
          kicker="Chapter 02 · Structure"
          heading="Structural Cantilever &amp; Colonnade Assembly"
          body="Travertine slabs cantilever over the void. Pillars descend into position and timber louvers filter the coastal light."
          style={{
            position: 'absolute',
            top: '32vh',
            left: 16,
            opacity: ch2,
            pointerEvents: ch2 > 0.3 ? 'auto' : 'none',
            transition: 'opacity 400ms ease',
          }}
          className="md:left-[48px]"
        />
        <ChapterCopy
          kicker="Chapter 03 · Glazing"
          heading="Glazing &amp; Pool Reflection Pass"
          body="Floor-to-ceiling tinted glass opens to warm interior light. The camera sweeps low across the infinity pool toward the terracotta accent wall."
          style={{
            position: 'absolute',
            top: '50vh',
            left: 16,
            opacity: ch3,
            pointerEvents: ch3 > 0.3 ? 'auto' : 'none',
            transition: 'opacity 400ms ease',
          }}
          className="md:left-[48px]"
        />
        <ChapterCopy
          kicker="Chapter 04 · Completion"
          heading="Solstice Atelier"
          body="Completed Pavilion — Hero Orbit. Coastal Cliff Pavilion Concept Demo by SD WEB CREATION."
          style={{
            position: 'absolute',
            top: '66vh',
            left: 16,
            opacity: ch4,
            pointerEvents: ch4 > 0.3 ? 'auto' : 'none',
            transition: 'opacity 400ms ease',
          }}
          className="md:left-[48px]"
        >
          <div className="flex flex-wrap items-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                window.location.href = '../index.html';
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#1c1917] text-[#ede3d8] px-4 py-2 text-sm font-semibold hover:bg-[#c07a58] transition-colors cursor-pointer"
              aria-label="Inquire about the Solstice Atelier concept demo"
            >
              Studio Inquiry — Concept Demo
            </button>
            <button
              type="button"
              onClick={toggleAutoTour}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1c1917]/40 px-4 py-2 text-sm font-semibold text-[#1c1917] hover:bg-[#1c1917] hover:text-[#ede3d8] transition-colors cursor-pointer"
              aria-pressed={isAutoTour}
            >
              <RotateCw className="w-4 h-4" aria-hidden="true" />
              {isAutoTour ? 'Pause Tour' : 'Cinema Tour'}
            </button>
          </div>
        </ChapterCopy>

        <section
          aria-label="Daylight sun-angle control"
          className="fixed top-24 right-6 z-[60] w-[352px] pointer-events-auto"
        >
          <div className="p-4 rounded-xl border border-[#e4d7c8]/50 bg-[#ede3d8]/85 backdrop-blur-md shadow-xl">
            <div className="flex items-center gap-2 mb-3">
              <Sun className="w-4 h-4 text-[#c07a58]" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1c1917]">Daylight</p>
            </div>
            <div role="group" aria-label="Sun position preset" className="flex flex-wrap gap-1.5 mb-3">
              {PRESET_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={sunPreset === id}
                  onClick={() => onPreset(id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    sunPreset === id
                      ? 'bg-[#c07a58] text-[#ede3d8] border-[#c07a58]'
                      : 'border-[#e4d7c8]/50 text-[#1c1917]/60 hover:bg-[#e4d7c8]/40'
                  }`}
                >
                  {SUN_PRESETS[id].label}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[10px] uppercase tracking-wider text-[#3a5a60]/60 mb-1">
                  <span>Elevation</span>
                  <span className="text-[#1c1917] tabular-nums">{Math.round(showEl)}°</span>
                </div>
                <input
                  type="range"
                  min="-12"
                  max="70"
                  step="1"
                  value={showEl}
                  onChange={onElevationChange}
                  aria-label="Sun elevation angle"
                  aria-valuenow={Math.round(showEl)}
                  aria-valuemin={-12}
                  aria-valuemax={70}
                  className="w-full h-1.5 bg-[#e4d7c8] rounded appearance-none cursor-pointer accent-[#c07a58]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] uppercase tracking-wider text-[#3a5a60]/60 mb-1">
                  <span>Azimuth</span>
                  <span className="text-[#1c1917] tabular-nums">{Math.round(showAz)}°</span>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  step="1"
                  value={showAz}
                  onChange={onAzimuthChange}
                  aria-label="Sun azimuth angle"
                  aria-valuenow={Math.round(showAz)}
                  aria-valuemin={-180}
                  aria-valuemax={180}
                  className="w-full h-1.5 bg-[#e4d7c8] rounded appearance-none cursor-pointer accent-[#c07a58]"
                />
              </div>
            </div>
            <p className="text-[10px] leading-relaxed text-[#3a5a60]/70 mt-3">
              Scrub elevation and azimuth live — the directional sun sweeps PCFSoftShadowMap shadows
              across travertine, timber, and terracotta.
            </p>
          </div>
        </section>
      </div>

      <DemoComplianceBar
        siteName="Solstice Atelier"
        niche="Coastal 3D Architectural Pavilion — Concept Demo"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
        hubHref="../index.html"
        theme="light"
      />
    </div>
  );
};
