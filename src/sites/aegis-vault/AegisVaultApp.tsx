import React, { useState } from 'react';
import { CheckCircle2, Cpu, KeyRound, Lock, Network, Shield, ShieldCheck } from 'lucide-react';
import Aurora from '../../components/Aurora';
import BlurText from '../../components/BlurText';
import SpotlightCard from '../../components/SpotlightCard';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import { AegisVaultCanvas, type DefenseMode } from './AegisVaultCanvas';

interface DefenseLayerSpec {
  id: DefenseMode;
  label: string;
  accent: string;
  protocol: string;
  headline: string;
  description: string;
  controls: string[];
  metricTitle: string;
  metricDetail: string;
}

const LAYERS: DefenseLayerSpec[] = [
  {
    id: 'enclave',
    label: 'Hardware Enclave',
    accent: '#7b8cde',
    protocol: 'TEE · Execution Boundary 01',
    headline: 'Isolated Execution Keys',
    description:
      'Cryptographic identities remain sealed inside hardware-attested memory spaces rather than residing on disk or application bundles.',
    controls: [
      'Short-lived signed capability tokens',
      'Zero plaintext secrets shipped to browser bundles',
      'Deterministic server-side authorization gates',
    ],
    metricTitle: 'Attested Memory Enclave',
    metricDetail: 'Cryptographic key derivation isolated within non-exportable enclave memory regions.',
  },
  {
    id: 'mesh',
    label: 'Mesh TLS',
    accent: '#34d399',
    protocol: 'mTLS · Inspection Layer 02',
    headline: 'Authenticated East-West Traffic',
    description:
      'Every internal workload boundary enforces mutually verified certificates with automatic fail-closed policy enforcement.',
    controls: [
      'Narrow origin allowlists and strict CSP rules',
      'Parameterized state mutations across services',
      'Replay-window and nonce verification guards',
    ],
    metricTitle: 'Mutual Identity Routing',
    metricDetail: 'Zero implicit network trust across cluster boundaries—every hop presents ephemeral identity.',
  },
  {
    id: 'pqc',
    label: 'Post-Quantum KEM',
    accent: '#a78bfa',
    protocol: 'Lattice KEM · Perimeter 03',
    headline: 'Forward-Secret Tunneling',
    description:
      'Hybrid lattice-elliptic key encapsulation defends long-horizon archives against future decryption attacks.',
    controls: [
      'Hybrid PQ/ECC session establishment',
      'Automated short-interval key rotation',
      'Immutable cryptographic event logs',
    ],
    metricTitle: 'Hybrid Key Exchange',
    metricDetail: 'Dual classical and post-quantum handshake negotiated per transport session.',
  },
];

export const AegisVaultApp: React.FC = () => {
  const { progress, smoothProgress, reducedMotion, isAutoTour, toggleAutoTour, scrollToProgress } =
    useSmoothScrollStory(24000);
  const [defenseMode, setDefenseMode] = useState<DefenseMode>('enclave');
  const activeLayer = LAYERS.find((l) => l.id === defenseMode) ?? LAYERS[0];

  const heroOp = Math.max(0, 1 - smoothProgress / 0.22);
  const tunnelOp =
    Math.max(0, Math.min(1, (smoothProgress - 0.24) / 0.1)) *
    Math.max(0, 1 - (smoothProgress - 0.6) / 0.1);
  const matrixOp = Math.max(0, Math.min(1, (smoothProgress - 0.64) / 0.16));

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif" }} className="relative bg-[#070812] text-slate-100">
      {/* Subtle Ambient Aurora Backdrop */}
      <Aurora
        colorStops={['#1e1b4b', '#4338ca', '#10b981']}
        amplitude={0.75}
        blend={0.55}
        speed={0.45}
        height={0.45}
        opacity={0.35}
        className="pointer-events-none fixed inset-x-0 top-0 z-0"
      />

      <WebGLErrorBoundary fallbackTitle="Aegis Vault 3D Cryptographic Stage by SD">
        <AegisVaultCanvas smoothProgress={smoothProgress} reducedMotion={reducedMotion} defenseMode={defenseMode} />
      </WebGLErrorBoundary>

      <div className="h-[500vh]" aria-hidden="true" />

      <div className="fixed inset-0 z-10 pointer-events-none">
        {/* Top Vault Bar */}
        <header className="pointer-events-auto flex items-center justify-between px-4 sm:px-6 md:px-14 h-16 sm:h-20 border-b border-indigo-300/10 bg-[#070812]/65 backdrop-blur-md">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#7b8cde]" aria-hidden="true" />
            </span>
            <div>
              <span className="font-semibold tracking-tight text-sm sm:text-base">Aegis Vault</span>
              <span className="ml-2 text-[10px] font-mono uppercase tracking-[0.18em] text-indigo-300/80">by SD</span>
            </div>
          </div>

          <nav aria-label="Vault Chapters" className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-300">
            <button type="button" onClick={() => scrollToProgress(0)} className="hover:text-white cursor-pointer">
              Perimeter
            </button>
            <button type="button" onClick={() => scrollToProgress(0.45)} className="hover:text-white cursor-pointer">
              Core Refraction
            </button>
            <button type="button" onClick={() => scrollToProgress(0.9)} className="hover:text-white cursor-pointer">
              Defense Matrix
            </button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToProgress(0.92)}
            className="rounded-full bg-[#7b8cde] text-[#070812] px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold hover:bg-indigo-300 transition-colors cursor-pointer"
          >
            Inspect Layers
          </button>
        </header>

        {/* Beat 1: Hero — Positioned in bottom half on mobile so crystal prism shines above */}
        <section
          aria-label="Hero Statement"
          style={{
            opacity: heroOp,
            transform: `translate3d(0, ${(1 - heroOp) * -36}px, 0)`,
            pointerEvents: heroOp > 0.25 ? 'auto' : 'none',
          }}
          className="absolute left-4 right-4 sm:left-6 md:left-14 md:max-w-lg bottom-20 md:bottom-auto md:top-1/2 md:-translate-y-1/2 rounded-3xl border border-indigo-200/15 bg-[#0e1124]/80 backdrop-blur-xl p-5 sm:p-8 shadow-2xl max-h-[54vh] md:max-h-none overflow-y-auto"
        >
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#7b8cde] mb-2 sm:mb-3">
            Zero-Trust Infrastructure · Crafted by SD
          </p>
          <div role="heading" aria-level={1} className="mb-3 sm:mb-4">
            <BlurText
              text="Calm Defence for Modern Systems."
              delay={45}
              animateBy="words"
              direction="top"
              effect="blur"
              trigger="load"
              className="text-2xl sm:text-5xl font-semibold tracking-tight leading-[1.06] text-white"
            />
          </div>
          <p className="text-xs sm:text-base text-slate-300 leading-relaxed mb-5 sm:mb-7">
            Gliding silk-obsidian field waves surround a refractive cryptographic prism. Scroll to inspect isolation layers and switch security boundaries live.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToProgress(0.45)}
              className="rounded-full bg-white text-[#070812] px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              Inspect Core
            </button>
            <button
              type="button"
              onClick={toggleAutoTour}
              className="rounded-full border border-indigo-300/30 px-4 py-2 sm:py-2.5 text-xs font-medium text-indigo-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isAutoTour ? 'Pause Tour' : 'Cinema Tour'}
            </button>
          </div>
        </section>

        {/* Beat 2: Mid-Scroll Core Callout */}
        <section
          aria-label="Layered Perimeter"
          style={{
            opacity: tunnelOp,
            transform: `translate3d(-50%, ${(1 - tunnelOp) * 28}px, 0)`,
            pointerEvents: tunnelOp > 0.35 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 bottom-20 w-[92%] max-w-2xl"
        >
          <SpotlightCard
            spotlightColor={activeLayer.accent}
            intensity={0.26}
            className="rounded-2xl border border-indigo-300/20 bg-[#0d1020]/85 backdrop-blur-xl p-5 sm:p-6 text-center shadow-2xl"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400 mb-2">
              Defense-in-Depth Architecture · by SD
            </p>
            <h2 className="text-xl sm:text-3xl font-semibold text-white mb-2">
              Three Independent Cryptographic Boundaries
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
              Switch hardware isolation, mutual TLS routing, and post-quantum key exchange below as the camera zooms into the refractive shield monolith.
            </p>
          </SpotlightCard>
        </section>

        {/* Beat 3: Interactive Defense Inspector */}
        <section
          aria-label="Defense Layer Inspector"
          style={{
            opacity: matrixOp,
            transform: `translate3d(-50%, ${(1 - matrixOp) * 50}px, 0)`,
            pointerEvents: matrixOp > 0.5 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 top-20 bottom-20 w-[94%] max-w-4xl rounded-3xl border border-indigo-200/15 bg-[#0d1022]/90 backdrop-blur-2xl p-5 sm:p-8 shadow-2xl overflow-y-auto"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7b8cde]">
                Interactive Defense Matrix · Concept by SD
              </p>
              <h2 className="text-lg sm:text-2xl font-semibold mt-1 text-white">Security Layer Inspector</h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Select defense boundary">
              {LAYERS.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setDefenseMode(layer.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    layer.id === defenseMode
                      ? 'bg-[#7b8cde] text-[#070812] font-semibold shadow-lg'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-5 gap-4 sm:gap-5 mt-5">
            <SpotlightCard
              spotlightColor={activeLayer.accent}
              intensity={0.24}
              className="md:col-span-3 rounded-2xl border border-white/10 bg-black/35 p-5 sm:p-6"
            >
              <div className="inline-flex items-center gap-2 font-mono text-xs text-emerald-400 mb-2.5">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{activeLayer.protocol}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2.5">{activeLayer.headline}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">{activeLayer.description}</p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {activeLayer.controls.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>

            <div className="md:col-span-2 space-y-3.5">
              <SpotlightCard
                spotlightColor="#34d399"
                intensity={0.2}
                className="rounded-2xl border border-white/10 bg-black/35 p-4 sm:p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-white mb-1.5">
                  <Cpu className="w-4 h-4 text-[#7b8cde]" aria-hidden="true" />
                  <span>{activeLayer.metricTitle}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{activeLayer.metricDetail}</p>
              </SpotlightCard>

              <SpotlightCard
                spotlightColor="#a78bfa"
                intensity={0.2}
                className="rounded-2xl border border-white/10 bg-black/35 p-4 sm:p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-white mb-1.5">
                  <Network className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Zero-Trust Boundary Separation</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Decoupled authentication, encrypted workload transport, and minimal attack surface per boundary.
                </p>
              </SpotlightCard>

              <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> Concept Enclave State
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> VERIFIED DEMO
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <DemoComplianceBar
        siteName="Aegis Vault · by SD"
        niche="Zero-Trust 3D Security"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
      />
    </div>
  );
};
