import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Lock, Network, Shield, ShieldAlert } from 'lucide-react';
import { DemoComplianceBar } from '../../shared/DemoComplianceBar';
import { WebGLErrorBoundary } from '../../shared/WebGLErrorBoundary';
import { useSmoothScrollStory } from '../../shared/useSmoothScrollStory';
import { AegisVaultCanvas, type DefenseMode } from './AegisVaultCanvas';

interface DefenseLayerSpec {
  id: DefenseMode;
  label: string;
  protocol: string;
  headline: string;
  description: string;
  controls: string[];
}

const LAYERS: DefenseLayerSpec[] = [
  {
    id: 'enclave',
    label: 'Hardware Enclave',
    protocol: 'TEE · Isolation Ring 01',
    headline: 'Isolated Execution Keys',
    description: 'Cryptographic identities remain bound to ephemeral hardware-attested memory spaces rather than static disk keys.',
    controls: ['Short-lived signed capability tokens', 'Zero plaintext secret storage in frontend bundles', 'Strict server-side authorization boundary'],
  },
  {
    id: 'mesh',
    label: 'Mesh TLS Mesh',
    protocol: 'mTLS · Inspection Ring 02',
    headline: 'Authenticated East-West Traffic',
    description: 'Every internal service boundary enforces mutually verified certificates with deterministic denial on unverified routes.',
    controls: ['Narrow CORS & tested CSP policy gates', 'Parameterized persistence queries', 'Automatic replay-window guards'],
  },
  {
    id: 'pqc',
    label: 'Post-Quantum KEM',
    protocol: 'ML-KEM · Perimeter Ring 03',
    headline: 'Forward-Secret Tunneling',
    description: 'Hybrid key encapsulation protects long-lived sessions against harvest-now, decrypt-later threats.',
    controls: ['Dual-curve key exchange framing', 'Key rotation cadence controls', 'Auditable verification records (Demo Concept)'],
  },
];

export const AegisVaultApp: React.FC = () => {
  const { progress, smoothProgress, reducedMotion, isAutoTour, toggleAutoTour, scrollToProgress } =
    useSmoothScrollStory(24000);
  const [defenseMode, setDefenseMode] = useState<DefenseMode>('enclave');
  const activeLayer = LAYERS.find((l) => l.id === defenseMode) ?? LAYERS[0];

  const heroOp = Math.max(0, 1 - smoothProgress / 0.22);
  const tunnelOp = Math.max(0, Math.min(1, (smoothProgress - 0.24) / 0.1)) * Math.max(0, 1 - (smoothProgress - 0.62) / 0.1);
  const matrixOp = Math.max(0, Math.min(1, (smoothProgress - 0.68) / 0.16));

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif" }} className="relative bg-[#090a14] text-slate-100">
      <WebGLErrorBoundary fallbackTitle="Aegis Vault 3D Cryptographic Stage">
        <AegisVaultCanvas smoothProgress={smoothProgress} reducedMotion={reducedMotion} defenseMode={defenseMode} />
      </WebGLErrorBoundary>

      <div className="h-[500vh]" aria-hidden="true" />

      <div className="fixed inset-0 z-10 pointer-events-none">
        {/* Top Vault Bar */}
        <header className="pointer-events-auto flex items-center justify-between px-6 md:px-14 h-20 border-b border-indigo-300/10 bg-[#090a14]/55 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#7b8cde]" aria-hidden="true" />
            </span>
            <span className="font-semibold tracking-tight text-base">Aegis Vault</span>
            <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest text-indigo-300/75 border border-indigo-300/20 rounded-full px-2.5 py-0.5">
              Concept Architecture
            </span>
          </div>

          <nav aria-label="Vault Chapters" className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-300">
            <button type="button" onClick={() => scrollToProgress(0)} className="hover:text-white cursor-pointer">Perimeter</button>
            <button type="button" onClick={() => scrollToProgress(0.45)} className="hover:text-white cursor-pointer">Orbital Layers</button>
            <button type="button" onClick={() => scrollToProgress(0.9)} className="hover:text-white cursor-pointer">Defense Matrix</button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToProgress(0.92)}
            className="rounded-full bg-[#7b8cde] text-[#090a14] px-4 py-2 text-xs font-semibold hover:bg-indigo-300 transition-colors cursor-pointer"
          >
            Inspect Layers
          </button>
        </header>

        {/* Beat 1: Calm Defence Hero */}
        <section
          aria-label="Hero Statement"
          style={{
            opacity: heroOp,
            transform: `translate3d(0, ${(1 - heroOp) * -45}px, 0)`,
            pointerEvents: heroOp > 0.25 ? 'auto' : 'none',
          }}
          className="absolute left-6 right-6 md:left-14 md:max-w-lg top-1/2 -translate-y-1/2 rounded-3xl border border-indigo-200/15 bg-[#121528]/75 backdrop-blur-xl p-7 sm:p-9 shadow-2xl"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#7b8cde] mb-4">
            Zero-Trust Infrastructure · Concept Demo
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-white mb-4">
            Calm Defence for Modern Systems.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-7">
            Scroll inward through concentric 3D cryptographic barriers shielding the ceramic vault prism. Switch security layers live to inspect orbital responses.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToProgress(0.46)}
              className="rounded-full bg-white text-[#090a14] px-5 py-2.5 text-xs font-semibold hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              Enter Orbital Tunnel
            </button>
            <button
              type="button"
              onClick={toggleAutoTour}
              className="rounded-full border border-indigo-300/30 px-4 py-2.5 text-xs font-medium text-indigo-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isAutoTour ? 'Pause Tour' : 'Cinema Tour'}
            </button>
          </div>
        </section>

        {/* Beat 2: Mid-Scroll Orbital Tunnel Callout */}
        <section
          aria-label="Layered Perimeter"
          style={{
            opacity: tunnelOp,
            transform: `translate3d(-50%, ${(1 - tunnelOp) * 28}px, 0)`,
            pointerEvents: tunnelOp > 0.35 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 bottom-24 w-[92%] max-w-2xl rounded-2xl border border-indigo-300/20 bg-[#0d1020]/80 backdrop-blur-xl p-6 text-center"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-400 mb-2">
            Defense-in-Depth Choreography
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-2">
            Three Independent Cryptographic Boundaries
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            As the viewport travels through the vault axis, each orbital barrier separates to expose request authentication, transport verification, and hardware key sealing.
          </p>
        </section>

        {/* Beat 3: Interactive Defense Matrix */}
        <section
          aria-label="Defense Layer Inspector"
          style={{
            opacity: matrixOp,
            transform: `translate3d(-50%, ${(1 - matrixOp) * 70}px, 0)`,
            pointerEvents: matrixOp > 0.5 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 top-24 bottom-20 w-[94%] max-w-4xl rounded-3xl border border-indigo-200/15 bg-[#0f1224]/88 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl overflow-y-auto"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7b8cde]">
                Interactive Ring Controller · Non-Certification Demo
              </p>
              <h2 className="text-xl sm:text-2xl font-semibold mt-1 text-white">Architecture Inspection Cards</h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Select defense ring">
              {LAYERS.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setDefenseMode(layer.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    layer.id === defenseMode
                      ? 'bg-[#7b8cde] text-[#090a14] font-semibold shadow-lg'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-5 gap-5 mt-6">
            <div className="md:col-span-3 rounded-2xl border border-white/10 bg-black/30 p-6">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-emerald-400 mb-3">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{activeLayer.protocol}</span>
              </div>
              <h3 className="text-2xl font-semibold text-white mb-3">{activeLayer.headline}</h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-5">{activeLayer.description}</p>
              <ul className="space-y-2.5 text-sm text-slate-200">
                {activeLayer.controls.map((c) => (
                  <li key={c} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white mb-2">
                  <Network className="w-4 h-4 text-[#7b8cde]" aria-hidden="true" />
                  <span>OWASP ASVS Mindset</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Demonstrates threat-modeled UI controls and boundary separation. Formal compliance requires independent scoping and audit evidence.
                </p>
              </div>
              <div className="rounded-2xl border border-amber-400/20 bg-amber-950/20 p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-amber-200 mb-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span>Honest Demo Scope</span>
                </div>
                <p className="text-xs text-amber-100/75 leading-relaxed">
                  No fabricated SOC2/ISO badges, fake client logos, or synthetic telemetry counters are claimed here.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/30 p-4 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> Vault Core Status
                </span>
                <span className="font-mono text-emerald-400">DEMO ACTIVE</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <DemoComplianceBar
        siteName="Aegis Vault"
        niche="Post-Quantum 3D Security SaaS"
        progress={progress}
        isAutoTour={isAutoTour}
        onToggleAutoTour={toggleAutoTour}
      />
    </div>
  );
};
