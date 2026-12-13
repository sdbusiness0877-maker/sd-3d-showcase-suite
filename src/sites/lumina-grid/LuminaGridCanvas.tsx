import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSafeWebGLRenderer, disposeHostFallback, mountAmbient2DFallback } from '../../shared/safeRenderer';

interface LuminaGridCanvasProps {
  smoothProgress: number;
  reducedMotion: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aStrandSeed;
  attribute float aAlong;
  attribute float aBand;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uReduced;

  varying float vAlong;
  varying float vEnergy;
  varying float vAlpha;

  vec3 sampleFibre(float t, float seed, float band, float s, float tm) {
    float r1 = fract(sin(seed * 91.345) * 47453.5453);
    float r2 = fract(sin(seed * 17.813 + 3.1) * 19384.231);
    float r3 = fract(sin(seed * 43.119 + 7.7) * 31942.811);

    // Beat blending weights across scroll story (0 -> 1)
    float wFan = 1.0 - smoothstep(0.18, 0.34, s);
    float wBrush = smoothstep(0.16, 0.30, s) * (1.0 - smoothstep(0.45, 0.60, s));
    float wHourglass = smoothstep(0.44, 0.58, s) * (1.0 - smoothstep(0.72, 0.84, s));
    float wIris = smoothstep(0.72, 0.86, s);

    float waveAmt = uReduced > 0.5 ? 0.0 : sin(t * 7.5 + seed * 14.0 - tm * 1.45) * (0.04 + 0.08 * t);

    // 1. Hero Fan emerging from right horizon with ragged particle wall
    float fanAngle = (band - 0.5) * 2.15 + (r1 - 0.5) * 0.25;
    float fanRadius = t * (3.9 + r2 * 0.85);
    vec3 pFan = vec3(
      2.65 - fanRadius * cos(fanAngle * 0.42),
      sin(fanAngle) * fanRadius * 0.58 + waveAmt + (r3 - 0.5) * 0.14 - 0.35 * t * t,
      (r2 - 0.5) * 1.6 - t * 0.55
    );

    // 2. Dual Transmission Brush & Routing Arcs
    float brushSplit = band > 0.5 ? 1.0 : -1.0;
    float stem = smoothstep(0.18, 0.55, t);
    vec3 pBrush = vec3(
      2.3 - t * 5.2,
      brushSplit * stem * (0.35 + abs(band - 0.5) * 2.6) + sin(t * 5.0 - tm * 1.6 + seed * 8.0) * 0.18 * stem,
      cos(seed * 12.0 + t * 4.0) * 0.75 * stem
    );

    // 3. Woven Hourglass Reactor
    float hgTwist = (t - 0.5) * (2.2 + 1.4 * smoothstep(0.48, 0.68, s));
    float hgAngle = band * 6.283185 + hgTwist;
    float hgRad = 0.14 + 1.15 * pow(abs(t - 0.5) * 2.0, 1.55) + r1 * 0.08;
    vec3 pHourglass = vec3(
      cos(hgAngle) * hgRad,
      (t - 0.5) * 3.1,
      sin(hgAngle) * hgRad
    );

    // 4. Braided Tube -> Radial Iris Reveal behind Dashboard
    float irisAngle = band * 6.283185 + r2 * 0.4;
    float irisExpand = mix(0.18, 2.25, smoothstep(0.76, 0.94, s));
    float radialR = mix(0.22, irisExpand * (0.75 + 0.45 * r1), t);
    vec3 pIris = vec3(
      cos(irisAngle) * radialR,
      sin(irisAngle) * radialR * 0.78 + 0.35 * smoothstep(0.84, 1.0, s),
      -0.4 - t * 0.8 + sin(irisAngle * 3.0 + tm) * 0.08
    );

    vec3 pos = pFan * wFan + pBrush * wBrush + pHourglass * wHourglass + pIris * wIris;
    pos.xy += uMouse * (0.14 * (0.4 + r1));
    return pos;
  }

  void main() {
    vAlong = aAlong;
    vEnergy = 0.55 + 0.45 * fract(aStrandSeed * 31.7);
    vec3 pos = sampleFibre(aAlong, aStrandSeed, aBand, uScroll, uTime);

    // Ragged wall dimming left of the hero curtain
    float wallFade = 1.0;
    if (uScroll < 0.28) {
      float wallX = -0.35 + 0.25 * fract(aStrandSeed * 19.3);
      wallFade = mix(0.28, 1.0, smoothstep(wallX - 0.25, wallX + 0.35, pos.x));
    }
    float edgeFade = smoothstep(0.0, 0.08, aAlong) * (1.0 - smoothstep(0.86, 1.0, aAlong));
    float dashDim = 1.0 - 0.35 * smoothstep(0.86, 1.0, uScroll);
    vAlpha = edgeFade * wallFade * dashDim * (0.42 + 0.58 * vEnergy);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vAlong;
  varying float vEnergy;
  varying float vAlpha;

  uniform float uTime;

  void main() {
    vec3 deepGold = vec3(0.647, 0.431, 0.212);
    vec3 bodyGold = vec3(0.906, 0.741, 0.392);
    vec3 coreWhite = vec3(0.969, 0.902, 0.769);

    float pulse = 0.75 + 0.25 * sin(vAlong * 18.0 - uTime * 2.4 + vEnergy * 6.0);
    vec3 col = mix(deepGold, bodyGold, smoothstep(0.0, 0.55, vAlong));
    col = mix(col, coreWhite, pow(pulse * vEnergy, 2.2) * 0.65);

    gl_FragColor = vec4(col * 1.15, vAlpha * 0.62);
  }
`;

export const LuminaGridCanvas: React.FC<LuminaGridCanvasProps> = ({
  smoothProgress,
  reducedMotion,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(smoothProgress);
  const reducedRef = useRef(reducedMotion);

  progressRef.current = smoothProgress;
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = createSafeWebGLRenderer(el, { clearColor: 0x0e0904, fallbackVariant: 'lumina' });
    if (!renderer) {
      return mountAmbient2DFallback(el, 'lumina');
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 40);
    camera.position.set(0, 0, 5.4);

    // Procedural additive light-fibre field (240 strands x 48 segments = 11,520 vertices)
    const STRANDS = 240;
    const SEGS = 48;
    const positions = new Float32Array(STRANDS * SEGS * 3);
    const seeds = new Float32Array(STRANDS * SEGS);
    const alongs = new Float32Array(STRANDS * SEGS);
    const bands = new Float32Array(STRANDS * SEGS);
    const indices: number[] = [];

    for (let s = 0; s < STRANDS; s++) {
      const seed = (s + 0.5) / STRANDS;
      const band = (s % 12) / 11 + ((s * 0.6180339) % 1) * 0.06;
      const base = s * SEGS;
      for (let k = 0; k < SEGS; k++) {
        const idx = base + k;
        seeds[idx] = seed;
        alongs[idx] = k / (SEGS - 1);
        bands[idx] = band % 1;
        if (k < SEGS - 1) {
          indices.push(idx, idx + 1);
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    lineGeo.setAttribute('aStrandSeed', new THREE.BufferAttribute(seeds, 1));
    lineGeo.setAttribute('aAlong', new THREE.BufferAttribute(alongs, 1));
    lineGeo.setAttribute('aBand', new THREE.BufferAttribute(bands, 1));
    lineGeo.setIndex(indices);

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uReduced: { value: reducedRef.current ? 1 : 0 },
    };

    const lineMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const fibreLines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(fibreLines);

    // Floating warm bokeh particles representing grid nodes
    const PARTICLE_COUNT = 220;
    const pPos = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 0.6 + ((i * 0.618) % 1) * 2.6;
      pPos[i * 3] = Math.cos(a) * r;
      pPos[i * 3 + 1] = Math.sin(a) * r * 0.62;
      pPos[i * 3 + 2] = (((i * 0.37) % 1) - 0.5) * 2.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf7e6c4,
      size: 0.036,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    const mouseTarget = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      mouseTarget.set((e.clientX / window.innerWidth - 0.5) * 2, -(e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth;
      const h = Math.max(1, el.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      const elapsed = clock.getElapsedTime();
      const s = progressRef.current;

      uniforms.uTime.value = elapsed;
      uniforms.uScroll.value = s;
      uniforms.uReduced.value = reducedRef.current ? 1 : 0;
      uniforms.uMouse.value.lerp(mouseTarget, 0.06);

      // Smooth dolly camera choreography matching scroll beats
      const camZ = 5.4 - Math.sin(s * Math.PI) * 1.15 - s * 0.35;
      const camY = (s - 0.5) * 0.25;
      camera.position.set(uniforms.uMouse.value.x * 0.16, camY + uniforms.uMouse.value.y * 0.12, camZ);
      camera.lookAt(0, 0, 0);

      points.rotation.z = reducedRef.current ? 0 : elapsed * 0.04 + s * 1.4;
      points.rotation.y = s * 0.8;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      lineGeo.dispose();
      lineMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      disposeHostFallback(el);
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-[#0e0904]"
    />
  );
};
