import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Compass,
  Footprints,
  Play,
  Shield,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import BlurText from '../components/BlurText';
import CurvedLoop from '../components/CurvedLoop';
import SpotlightCard from '../components/SpotlightCard';
import { WebGLErrorBoundary } from '../shared/WebGLErrorBoundary';
import { useSmoothScrollStory } from '../shared/useSmoothScrollStory';
import { HubCanvas } from './HubCanvas';

interface ShowcaseProject {
  id: string;
  number: string;
  title: string;
  niche: string;
  href: string;
  accent: string;
  summary: string;
  tech: string[];
  scrollStory: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PROJECTS: ShowcaseProject[] = [
  {
    id: 'lumina-grid',
    number: '01',
    title: 'Lumina Grid',
    niche: 'Clean Energy SaaS · by SD',
    href: './lumina-grid/',
    accent: '#E7BD64',
    summary:
      '240 additive GLSL light ribbons weave continuously from a glowing horizon fan into a braided hourglass reactor and a 3D perspective telemetry console.',
    tech: ['Custom GLSL Shaders', 'Three.js', 'Lenis Scroll'],
    scrollStory: 'Fan -> Particle Wall -> Hourglass -> Iris -> 44° Console',
    icon: Zap,
  },
  {
    id: 'vanguard-motors',
    number: '02',
    title: 'Vanguard R9',
    niche: 'Automotive 3D Studio · by SD',
    href: './vanguard-motors/',
    accent: '#D92B3A',
    summary:
      'Studio-lit hypercar configurator with real clearcoat PBR metallic flake mesh, RoomEnvironment reflections, live KHR material variants, and chassis X-Ray cutaway.',
    tech: ['GLTFLoader (.glb)', 'RoomEnvironment IBL', 'KHR Variants'],
    scrollStory: 'Showroom Orbit -> Wheel Caliper -> Engine Cutaway -> Spec',
    icon: CarFront,
  },
  {
    id: 'solstice-atelier',
    number: '03',
    title: 'Solstice Atelier',
    niche: 'Architectural Monograph · by SD',
    href: './solstice-atelier/',
    accent: '#C07A58',
    summary:
      'Mediterranean limestone and warm timber cliff pavilion assembling on scroll over an animated GLSL ripple ocean with a real-time Solar Azimuth & Elevation rig.',
    tech: ['GLSL Water Shader', 'PBR Travertine & Glass', 'Heliodon Rig'],
    scrollStory: 'Survey -> Timber & Cantilever -> Dusk Ocean Reflection',
    icon: Compass,
  },
  {
    id: 'aegis-vault',
    number: '04',
    title: 'Aegis Vault',
    niche: 'Zero-Trust Enclave · by SD',
    href: './aegis-vault/',
    accent: '#7B8CDE',
    summary:
      'Architectural security stage pairing a custom vertex-displaced indigo silk wave GLSL shader, refractive crystal prism core, and interactive Aurora depth cards.',
    tech: ['Vertex Displacement GLSL', 'Crystal Refraction', 'Aurora UI'],
    scrollStory: 'Chamber Entry -> Core Refraction -> Attestation Matrix',
    icon: Shield,
  },
  {
    id: 'kinetix-footwear',
    number: '05',
    title: 'Kinetix Stride X1',
    niche: '3D Product Studio · by SD',
    href: './kinetix-footwear/',
    accent: '#FF4D00',
    summary:
      'Interactive 360° drag-orbit footwear studio featuring real multi-texture sneaker geometry, live KHR material palette swaps, and scroll-synced studio camera cuts.',
    tech: ['KHR Variants (.glb)', '360° Drag Orbit', 'React Bits Motion'],
    scrollStory: 'Pedestal Hero -> Macro Tread & Collar -> Palette Lab',
    icon: Footprints,
  },
];

export const ShowcaseHubApp: React.FC = () => {
  const { smoothProgress, reducedMotion } = useSmoothScrollStory(22000);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [showCompliance, setShowCompliance] = useState(false);

  useEffect(() => {
    if (previewIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewIdx(null);
      if (e.key === 'ArrowRight') setPreviewIdx((i) => (i === null ? null : (i + 1) % PROJECTS.length));
      if (e.key === 'ArrowLeft') setPreviewIdx((i) => (i === null ? null : (i - 1 + PROJECTS.length) % PROJECTS.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewIdx]);

  const activePreview = previewIdx !== null ? PROJECTS[previewIdx] : null;

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif" }} className="relative min-h-screen bg-[#07080d] text-neutral-100">
      <WebGLErrorBoundary fallbackTitle="SD WEB CREATION Showcase Hub">
        <HubCanvas smoothProgress={smoothProgress} reducedMotion={reducedMotion} />
      </WebGLErrorBoundary>

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-8 pb-24">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e7bd64] to-[#c07a58] text-black font-extrabold text-sm flex items-center justify-center shadow-lg">
              SD
            </span>
            <div>
              <p className="font-semibold tracking-tight text-white">SD WEB CREATION · by SD</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">Custom 3D Interactive Showcase Suite</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCompliance(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-neutral-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Demo &amp; Asset Register</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewIdx(0)}
              className="inline-flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 text-xs font-semibold hover:bg-[#f7e6c4] transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Website Full Preview</span>
            </button>
          </div>
        </header>

        {/* Hero */}
        <section className="pt-10 pb-8 sm:pt-14 sm:pb-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e7bd64]/35 bg-[#e7bd64]/10 px-3.5 py-1 text-xs font-medium text-[#f7e6c4] mb-5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>5 Custom Concept Websites · Designed &amp; Engineered by SD</span>
          </div>
          <div
            role="heading"
            aria-level={1}
            style={{ fontFamily: "'Syne', 'Inter', system-ui, sans-serif" }}
            className="mb-5"
          >
            <BlurText
              text="Scroll-Driven 3D Websites Crafted by SD."
              delay={55}
              animateBy="words"
              direction="top"
              effect="blur"
              trigger="load"
              className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05] text-white"
            />
          </div>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed mb-7">
            Each showcase runs real-time Three.js PBR models, custom GLSL shaders, and tactile UI motion across Energy SaaS, Automotive, Architecture, Cybersecurity, and Ecommerce—complete with live <strong className="text-white">Cinema Tour</strong> mode.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setPreviewIdx(0)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7e6c4] to-[#e7bd64] text-black px-6 py-3 text-xs font-bold uppercase tracking-wider hover:brightness-105 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Launch Full Suite Preview</span>
            </button>
            <a
              href="https://contra.com/soumyadip_adhikary_az28panv"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10 transition-colors"
            >
              <span>Contra Portfolio (SD)</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Kinetic Ticker Ribbon */}
        <div className="mb-10 border-y border-white/10 overflow-hidden opacity-75">
          <CurvedLoop
            marqueeText="BESPOKE 3D WEB EXPERIENCES • THREE.JS & GLSL • DESIGNED BY SD • "
            speed={1.4}
            shape="line"
            curveAmount={0}
            fontSize={36}
            letterSpacing={4}
            color="#e7bd64"
            edgeFade={0.18}
            containerClassName="py-2 flex items-center justify-center w-full"
          />
        </div>

        {/* 5 Showcase Cards */}
        <section aria-label="Interactive 3D Websites by SD" className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PROJECTS.map((proj, idx) => {
            const Icon = proj.icon;
            return (
              <SpotlightCard
                key={proj.id}
                spotlightColor={proj.accent}
                intensity={0.28}
                borderGlow={0.75}
                className="flex flex-col justify-between rounded-3xl border border-white/12 bg-black/65 backdrop-blur-xl p-6 shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span
                      style={{ backgroundColor: `${proj.accent}22`, borderColor: `${proj.accent}55`, color: proj.accent }}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-xl border"
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-mono tracking-widest text-neutral-400">
                      DEMO {proj.number} · BY SD
                    </span>
                  </div>

                  <p style={{ color: proj.accent }} className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-1.5">
                    {proj.niche}
                  </p>
                  <h2 className="text-2xl font-semibold text-white mb-3">{proj.title}</h2>
                  <p className="text-sm text-neutral-300 leading-relaxed mb-4">{proj.summary}</p>

                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 mb-4">
                    <p className="text-[10px] uppercase tracking-wider text-neutral-400 mb-1">Scroll Story Choreography</p>
                    <p className="text-xs text-neutral-200 font-medium">{proj.scrollStory}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {proj.tech.map((tag) => (
                      <span key={tag} className="rounded-full bg-white/8 border border-white/10 px-2.5 py-0.5 text-[11px] text-neutral-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/10 relative z-10">
                  <a
                    href={proj.href}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-white text-black px-4 py-2.5 text-xs font-semibold hover:bg-neutral-200 transition-colors"
                  >
                    <span>Open Live 3D</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewIdx(idx)}
                    className="inline-flex items-center justify-center rounded-full border border-white/20 px-3.5 py-2.5 text-xs font-medium text-neutral-200 hover:bg-white/10 transition-colors cursor-pointer"
                    aria-label={`Quick preview ${proj.title}`}
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </SpotlightCard>
            );
          })}
        </section>

        {/* Honest Concept Demo Footer */}
        <footer className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-400">
          <p>
            <strong className="text-neutral-200">SD WEB CREATION · by SD</strong> — Bespoke Concept Showcase Suite (Three.js, GLSL &amp; WebGL2).
          </p>
          <p>Demo mode only — no personal data collected or payments processed.</p>
        </footer>
      </div>

      {/* Interactive Website Full Preview Cinema Modal */}
      {activePreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Interactive Preview of ${activePreview.title}`}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col"
        >
          <div className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-white/15 bg-neutral-950/90">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/10 text-neutral-200">
                {activePreview.number} / 05
              </span>
              <span className="font-semibold text-sm text-white">{activePreview.title} · by SD</span>
              <span className="hidden sm:inline text-xs text-neutral-400">({activePreview.niche})</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewIdx((i) => (i === null ? 0 : (i - 1 + PROJECTS.length) % PROJECTS.length))}
                className="rounded-lg border border-white/15 p-1.5 text-neutral-200 hover:bg-white/10 cursor-pointer"
                aria-label="Previous showcase website"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewIdx((i) => (i === null ? 0 : (i + 1) % PROJECTS.length))}
                className="rounded-lg border border-white/15 p-1.5 text-neutral-200 hover:bg-white/10 cursor-pointer"
                aria-label="Next showcase website"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href={activePreview.href}
                className="inline-flex items-center gap-1 rounded-full bg-white text-black px-3.5 py-1.5 text-xs font-semibold hover:bg-neutral-200"
              >
                <span>Full Tab</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setPreviewIdx(null)}
                className="rounded-lg border border-white/15 p-1.5 text-neutral-200 hover:bg-white/10 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <iframe
            key={activePreview.id}
            src={activePreview.href}
            title={`${activePreview.title} Live Interactive 3D Showcase`}
            className="flex-1 w-full bg-black border-0"
          />
        </div>
      )}

      {/* Protocol v3.0 Demo & Asset Register Modal */}
      {showCompliance && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="suite-compliance-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-neutral-950 text-neutral-100 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-400 font-semibold">
                  Protocol v3.0 · Demo &amp; IP Notice · by SD
                </p>
                <h2 id="suite-compliance-heading" className="text-lg font-semibold mt-1">
                  Showcase Classification &amp; Licences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCompliance(false)}
                className="rounded-lg p-1.5 hover:bg-white/10 text-neutral-400 hover:text-white cursor-pointer"
                aria-label="Close register"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-neutral-300 leading-relaxed">
              <p>
                <strong className="text-white">Mode:</strong> DEMO / Concept Showcase built by SD. None of the five showcase websites collect real customer data, run live payments, or represent active commercial contracts.
              </p>
              <p>
                <strong className="text-white">Cleared Asset Stack:</strong> Original Three.js &amp; GLSL shaders combined with CC BY 4.0 glTF models (CarConcept by Darmstadt Graphics Group GmbH; MaterialsVariantsShoe by Shopify via KhronosGroup), MIT/ISC UI packages, and Google Fonts (SIL OFL).
              </p>
              <p>
                <strong className="text-white">Client Projects:</strong> Production builds commissioned via SD WEB CREATION include tailored privacy notices, consent controls, security headers, and full ownership handover.
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowCompliance(false)}
                className="rounded-full bg-white text-black px-4 py-2 text-xs font-semibold hover:bg-neutral-200 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
