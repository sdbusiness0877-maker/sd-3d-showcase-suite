import React, { useState } from 'react';
import { SolsticeAtelierCanvas } from './SolsticeAtelierCanvas';
import SplitText from '../../components/SplitText';
import SpotlightCard from '../../components/SpotlightCard';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { Sun, Wind, MapPin, Layers, Droplets, ArrowRight, ChevronDown, X } from 'lucide-react';

const HeliodonRig = ({
  sunElevation,
  setSunElevation,
  sunAzimuth,
  setSunAzimuth,
}: {
  sunElevation: number;
  setSunElevation: (v: number) => void;
  sunAzimuth: number;
  setSunAzimuth: (v: number) => void;
}) => (
  <div
    className="pointer-events-auto bg-[#ede3d8]/75 backdrop-blur-md p-4 rounded-2xl border border-[#c9bbae]/60 shadow-xl max-w-xs transition-opacity duration-500"
  >
    <div className="flex items-center gap-2 mb-3">
      <Sun className="w-4 h-4 text-[#c07a58]" />
      <span className="text-[11px] uppercase font-bold tracking-wider text-[#1c1917]">
        Heliodon Daylight Rig
      </span>
    </div>
    <div className="space-y-3">
      <div>
        <div className="flex justify-between text-[10px] uppercase tracking-wider text-[#1c1917]/80 mb-1">
          <span>Sun Elevation</span>
          <span className="text-[#c07a58] font-bold">{Math.round(sunElevation)}°</span>
        </div>
        <input
          type="range"
          min="0"
          max="180"
          value={sunElevation}
          onChange={(e) => setSunElevation(parseInt(e.target.value))}
          className="w-full accent-[#c07a58] cursor-pointer h-1.5 rounded-full"
        />
      </div>
      <div>
        <div className="flex justify-between text-[10px] uppercase tracking-wider text-[#1c1917]/80 mb-1">
          <span>Solar Azimuth</span>
          <span className="text-[#c07a58] font-bold">{Math.round(sunAzimuth)}°</span>
        </div>
        <input
          type="range"
          min="0"
          max="360"
          value={sunAzimuth}
          onChange={(e) => setSunAzimuth(parseInt(e.target.value))}
          className="w-full accent-[#c07a58] cursor-pointer h-1.5 rounded-full"
        />
      </div>
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#c9bbae]/40">
        <button
          type="button"
          onClick={() => setSunElevation(75)}
          className="text-[10px] py-1 px-2 rounded border border-[#c9bbae]/50 bg-white/60 text-[#1c1917] hover:bg-white transition-colors"
        >
          Noon
        </button>
        <button
          type="button"
          onClick={() => setSunElevation(160)}
          className="text-[10px] py-1 px-2 rounded border border-[#c9bbae]/50 bg-white/60 text-[#1c1917] hover:bg-white transition-colors"
        >
          Golden Hour
        </button>
      </div>
    </div>
  </div>
);

export const SolsticeAtelierApp: React.FC = () => {
  const { smoothProgress, progress, isAutoTour, toggleAutoTour, reducedMotion } = useSmoothScrollStory(30000);
  const [sunElevation, setSunElevation] = useState(75);
  const [sunAzimuth, setSunAzimuth] = useState(40);
  const [rigOpen, setRigOpen] = useState(false);

  return (
    <div className="relative min-h-[500vh] bg-[#EDE3D8] text-[#1C1917] font-['Inter',sans-serif] selection:bg-[#C07A58] selection:text-white">
      <WebGLErrorBoundary fallbackTitle="Solstice Atelier 3D Experience">
        <SolsticeAtelierCanvas
          smoothProgress={smoothProgress}
          sunElevation={sunElevation}
          sunAzimuth={sunAzimuth}
          reducedMotion={reducedMotion}
        />
      </WebGLErrorBoundary>

      {/* Navigation / HUD */}
      <header className="fixed top-0 left-0 w-full p-6 md:p-10 flex justify-between items-start z-40 pointer-events-none">
        <div className="pointer-events-auto">
          <h1 className="text-2xl md:text-3xl font-['Cormorant',serif] font-light tracking-widest uppercase">
            Solstice <span className="opacity-50">Atelier</span>
            <span className="text-xs md:text-sm inline-block mt-1 tracking-normal opacity-70 leading-none">· by SD</span>
          </h1>
          <p className="text-[10px] tracking-[0.3em] uppercase opacity-60 mt-1">
            Architectural Monograph · Crafted by SD
          </p>
        </div>

        {/* Desktop: Heliodon Daylight Rig docked, never colliding with Hero or Beat cards */}
        <div className="fixed right-12 bottom-24 w-80 z-40 pointer-events-auto hidden md:block">
          <HeliodonRig
            sunElevation={sunElevation}
            setSunElevation={setSunElevation}
            sunAzimuth={sunAzimuth}
            setSunAzimuth={setSunAzimuth}
          />
        </div>
      </header>

      {/* Scroll Sections */}
      <main className="relative z-10 pointer-events-none">
        {/* Phase 1: Hero */}
        <section className="h-[125vh] relative px-6 md:px-20 lg:px-40">
          <div
            className="absolute top-20 sm:top-28 left-6 md:left-20 max-w-md md:max-w-lg z-10"
            style={{ opacity: 1 - Math.abs(progress - 0.1) * 8 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-5 h-5 opacity-40" />
              <span className="text-xs uppercase tracking-[0.4em] opacity-50">Site Survey · 34° N</span>
            </div>
            <SplitText
              text="Architecture Shaped by Sunlight."
              tag="h1"
              effect="rise"
              trigger="load"
              splitType="words"
              delay={45}
              duration={0.85}
              textAlign="left"
              className="font-['Cormorant',serif] text-3xl sm:text-6xl font-medium tracking-tight leading-[1.03] text-[#1c1917]"
            />
            <p className="mt-6 text-sm md:text-base opacity-70 leading-relaxed max-w-md">
              Positioned on the edge of a basalt cliff, the Solstice Atelier explores the intersection of
              brutalist mass and coastal transparency.
            </p>
          </div>
        </section>

        {/* Phase 2: Structure */}
        <section className="h-[125vh] flex items-center justify-end px-6 md:px-20 lg:px-40 text-right">
          <div className="max-w-xl transition-all duration-700" style={{ opacity: 1 - Math.abs(progress - 0.35) * 8 }}>
            <div className="flex items-center justify-end gap-3 mb-4">
              <Layers className="w-5 h-5 opacity-40" />
              <span className="text-xs uppercase tracking-[0.4em] opacity-50">Material Palette</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-['Cormorant',serif] font-light leading-tight mb-6">
              Stone, <br /> Earth & Timber.
            </h2>
            <p className="text-sm md:text-base opacity-70 leading-relaxed max-w-md ml-auto">
              Travertine treads, terracotta louvers and timber brise-soleil modulate the coastal sun,
              casting moving shadow-tapestries across the cantilevered pavilion.
            </p>
            <div className="mt-8 flex gap-3">
              <SpotlightCard theme="light" spotlightColor="#c07a58" intensity={0.22} className="w-48">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1c1917] mb-1">Travertine</h3>
                <p className="text-[10px] text-[#1c1917]/70">Warm limestone deck & step risers.</p>
              </SpotlightCard>
              <SpotlightCard theme="light" spotlightColor="#c07a58" intensity={0.22} className="w-48">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1c1917] mb-1">Terracotta</h3>
                <p className="text-[10px] text-[#1c1917]/70">Clay louvers soften harsh daylight.</p>
              </SpotlightCard>
              <SpotlightCard theme="light" spotlightColor="#c07a58" intensity={0.22} className="w-48">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1c1917] mb-1">Timber</h3>
                <p className="text-[10px] text-[#1c1917]/70">Slender brise-soleil fins shade glazing.</p>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Phase 3: Solar Study / Pool */}
        <section className="h-[125vh] flex items-end pb-40 px-6 md:px-20 lg:px-40">
          <div className="max-w-xl transition-all duration-700" style={{ opacity: 1 - Math.abs(progress - 0.6) * 8 }}>
            <div className="flex items-center gap-3 mb-4">
              <Droplets className="w-5 h-5 opacity-40" />
              <span className="text-xs uppercase tracking-[0.4em] opacity-50">Solar Study</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-['Cormorant',serif] italic font-light leading-tight mb-6">
              Reflective <br /> Infinity.
            </h2>
            <p className="text-sm md:text-base opacity-70 leading-relaxed max-w-md">
              A cantilevered pool mirrors the sky, blurring the boundary between architectural intervention
              and the vast Pacific expanse. Use the Heliodon rig to track sunlight across the day.
            </p>
            <div className="mt-8 flex gap-3">
              <SpotlightCard theme="light" spotlightColor="#c07a58" intensity={0.22} className="w-48">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1c1917] mb-1">Pool Deck</h3>
                <p className="text-[10px] text-[#1c1917]/70">Infinity edge, clearcoat water shimmer.</p>
              </SpotlightCard>
              <SpotlightCard theme="light" spotlightColor="#c07a58" intensity={0.22} className="w-48">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1c1917] mb-1">Courtyard</h3>
                <p className="text-[10px] text-[#1c1917]/70">Warm uplight & sculptural monolith.</p>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Phase 4: Call to Action */}
        <section className="h-[125vh] flex items-center justify-center text-center px-6">
          <div
            className="max-w-2xl bg-white/10 backdrop-blur-xl p-10 md:p-16 rounded-[3rem] border border-white/20 shadow-2xl pointer-events-auto transition-all duration-1000"
            style={{
              opacity: Math.max(0, (progress - 0.8) * 5),
              transform: `translateY(${(1 - progress) * 100}px)`,
            }}
          >
            <h2 className="text-4xl md:text-6xl font-['Cormorant',serif] font-light mb-8">
              Experience the <br /> Atmosphere.
            </h2>
            <p className="text-sm md:text-base opacity-70 leading-relaxed mb-10 max-w-lg mx-auto">
              This concept demonstrates SD WEB CREATION's capability in building high-fidelity, interactive
              3D web experiences that elevate architectural storytelling.
            </p>

            <form className="space-y-4 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
              <div className="relative group">
                <input
                  type="email"
                  placeholder="Inquiry Email"
                  className="w-full bg-[#1C1917]/5 border border-[#1C1917]/10 rounded-full px-6 py-4 text-sm focus:outline-none focus:border-[#C07A58] transition-colors"
                  required
                />
              </div>
              <button className="w-full bg-[#1C1917] text-white rounded-full px-8 py-4 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#C07A58] transition-colors group">
                Submit Inquiry
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <p className="text-[10px] uppercase tracking-widest opacity-40 mt-8">
              No real data is collected · Prototype No. 003
            </p>
          </div>
        </section>
      </main>

      {/* Mobile: collapsed Heliodon pill above DemoComplianceBar (md:hidden) */}
      <div className="md:hidden fixed left-1/2 bottom-24 -translate-x-1/2 z-40 pointer-events-auto">
        <button
          type="button"
          onClick={() => setRigOpen(!rigOpen)}
          className="inline-flex items-center gap-2 bg-[#ede3d8]/80 backdrop-blur-md border border-[#c9bbae]/60 px-4 py-2 rounded-full shadow-xl text-[#1c1917] text-xs font-bold uppercase tracking-wider hover:bg-[#ede3d8] transition-colors"
        >
          {rigOpen ? <X className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>Heliodon Daylight Rig</span>
        </button>
        {rigOpen && (
          <div className="mt-2 w-[260px] bg-[#ede3d8]/90 backdrop-blur-md border border-[#c9bbae]/60 p-3 rounded-2xl shadow-xl">
            <HeliodonRig
              sunElevation={sunElevation}
              setSunElevation={setSunElevation}
              sunAzimuth={sunAzimuth}
              setSunAzimuth={setSunAzimuth}
            />
          </div>
        )}
      </div>

      {/* Footer Details */}
      <footer className="fixed bottom-0 left-0 w-full p-6 md:p-10 flex justify-between items-end z-40 pointer-events-none">
        <div className="pointer-events-auto opacity-40">
          <div className="flex gap-4 text-[10px] uppercase tracking-widest font-bold">
            <span>Lat: 34.0195° N</span>
            <span>Lon: 118.4912° W</span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <Wind className="w-4 h-4 opacity-30 animate-pulse" />
          <span className="text-[11px] uppercase tracking-widest font-bold opacity-30">Coastal Breeze Active</span>
        </div>
      </footer>

      {/* Compliance Bar */}
      <DemoComplianceBar
        siteName="Solstice Atelier · by SD"
        niche="Architectural Monograph"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
        theme="light"
      />
    </div>
  );
};
