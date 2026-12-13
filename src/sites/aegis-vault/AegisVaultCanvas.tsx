import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSafeWebGLRenderer, disposeHostFallback, mountAmbient2DFallback } from '../../shared/safeRenderer';

export type DefenseMode = 'enclave' | 'mesh' | 'pqc';

interface AegisVaultCanvasProps {
  smoothProgress: number;
  reducedMotion: boolean;
  defenseMode: DefenseMode;
}

const MODE_COLOR: Record<DefenseMode, number> = {
  enclave: 0x7b8cde,
  mesh: 0x34d399,
  pqc: 0xa78bfa,
};

const waveVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalDir;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float waveA = sin(pos.x * 0.42 + uTime * 0.72 + uProgress * 2.5) * 0.42;
    float waveB = cos(pos.y * 0.36 - uTime * 0.55) * 0.34;
    float ripple = sin(length(pos.xy) * 0.55 - uTime * 0.9) * 0.18;
    float elev = waveA + waveB + ripple;
    pos.z += elev;

    float dx = cos(pos.x * 0.42 + uTime * 0.72 + uProgress * 2.5) * 0.18;
    float dy = -sin(pos.y * 0.36 - uTime * 0.55) * 0.12;
    vElevation = elev;
    vNormalDir = normalize(normalMatrix * vec3(-dx, -dy, 1.0));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const waveFragmentShader = /* glsl */ `
  uniform vec3 uAccentColor;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalDir;
  void main() {
    float ridge = smoothstep(-0.25, 0.78, vElevation);
    float fres = pow(1.0 - max(0.0, abs(vNormalDir.z)), 2.2);
    float distEdge = smoothstep(0.55, 0.08, length(vUv - vec2(0.5)));

    vec3 obsidian = vec3(0.03, 0.035, 0.075);
    vec3 silkGlow = mix(obsidian, uAccentColor, ridge * 0.42 + fres * 0.48);
    float contour = smoothstep(0.03, 0.0, abs(fract(vElevation * 4.0) - 0.5));
    vec3 color = silkGlow + uAccentColor * contour * 0.16;

    gl_FragColor = vec4(color, distEdge * 0.88);
  }
`;

export const AegisVaultCanvas: React.FC<AegisVaultCanvasProps> = ({
  smoothProgress,
  reducedMotion,
  defenseMode,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(smoothProgress);
  const reducedRef = useRef(reducedMotion);
  const modeRef = useRef(defenseMode);

  progressRef.current = smoothProgress;
  reducedRef.current = reducedMotion;
  modeRef.current = defenseMode;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = createSafeWebGLRenderer(el, {
      clearColor: 0x070812,
      toneMappingExposure: 1.18,
      fallbackVariant: 'aegis',
    });
    if (!renderer) {
      return mountAmbient2DFallback(el, 'aegis');
    }

    const scene = new THREE.Scene();

    // RoomEnvironment studio reflections for crystal refraction
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 60);
    let isMobile = el.clientWidth < 768;

    const hemi = new THREE.HemisphereLight(0xeef2ff, 0x0b0e1e, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(MODE_COLOR[modeRef.current], 4.8, 18);
    rimLight.position.set(-3.2, -1.2, 2.8);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0x34d399, 3.0, 14);
    accentLight.position.set(2.8, 2.0, -2.2);
    scene.add(accentLight);

    // GLSL Vertex-Displaced Obsidian Silk Wave Canopy
    const waveUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uAccentColor: { value: new THREE.Color(MODE_COLOR[modeRef.current]) },
    };
    const waveGeo = new THREE.PlaneGeometry(24, 24, 80, 80);
    const waveMat = new THREE.ShaderMaterial({
      vertexShader: waveVertexShader,
      fragmentShader: waveFragmentShader,
      uniforms: waveUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.position.set(0, -1.35, -1.8);
    waveMesh.rotation.x = -Math.PI * 0.38;
    scene.add(waveMesh);

    // Multi-Layered Refractive Crystal Shield Monolith
    const shieldGroup = new THREE.Group();
    scene.add(shieldGroup);

    const outerCrystalGeo = new THREE.OctahedronGeometry(1.18, 0);
    const outerCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef2ff,
      transmission: 0.78,
      ior: 1.48,
      thickness: 1.25,
      roughness: 0.06,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.35,
    });
    const outerCrystal = new THREE.Mesh(outerCrystalGeo, outerCrystalMat);
    outerCrystal.scale.set(0.95, 1.24, 0.95);
    shieldGroup.add(outerCrystal);

    const innerPrismGeo = new THREE.OctahedronGeometry(0.58, 0);
    const innerPrismMat = new THREE.MeshStandardMaterial({
      color: MODE_COLOR[modeRef.current],
      emissive: MODE_COLOR[modeRef.current],
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.72,
    });
    const innerPrism = new THREE.Mesh(innerPrismGeo, innerPrismMat);
    innerPrism.scale.set(0.9, 1.18, 0.9);
    shieldGroup.add(innerPrism);

    const facetWireGeo = new THREE.IcosahedronGeometry(1.42, 0);
    const facetWireMat = new THREE.MeshBasicMaterial({
      color: MODE_COLOR[modeRef.current],
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const facetWire = new THREE.Mesh(facetWireGeo, facetWireMat);
    shieldGroup.add(facetWire);

    // Deterministic orbital micro-mote lattice
    const MOTE_COUNT = 36;
    const moteGeo = new THREE.OctahedronGeometry(0.032, 0);
    const moteMat = new THREE.MeshBasicMaterial({
      color: 0xc7d2fe,
      transparent: true,
      opacity: 0.75,
    });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, MOTE_COUNT);
    shieldGroup.add(motes);
    const moteSeeds = Array.from({ length: MOTE_COUNT }, (_, i) => ({
      radius: 1.65 + (i % 5) * 0.22,
      speed: 0.3 + (i % 4) * 0.08,
      phase: (i / MOTE_COUNT) * Math.PI * 2,
      tilt: ((i % 7) - 3) * 0.22,
    }));
    const dummy = new THREE.Object3D();

    const mouse = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      mouse.set((e.clientX / window.innerWidth - 0.5) * 2, -(e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!el) return;
      isMobile = el.clientWidth < 768;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    const targetColor = new THREE.Color(MODE_COLOR[modeRef.current]);
    const camPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    const animate = () => {
      const t = reducedRef.current ? 0 : clock.getElapsedTime();
      const s = progressRef.current;

      targetColor.setHex(MODE_COLOR[modeRef.current]);
      waveUniforms.uTime.value = t;
      waveUniforms.uProgress.value = s;
      waveUniforms.uAccentColor.value.lerp(targetColor, 0.08);
      innerPrismMat.color.lerp(targetColor, 0.08);
      innerPrismMat.emissive.lerp(targetColor, 0.08);
      facetWireMat.color.lerp(targetColor, 0.08);
      rimLight.color.lerp(targetColor, 0.08);
      moteMat.color.lerp(targetColor, 0.08);

      // Crystal shield & inner enclave rotation
      const floatY = reducedRef.current ? 0 : Math.sin(t * 1.1) * 0.08;
      shieldGroup.position.y = floatY;
      outerCrystal.rotation.y = t * 0.22 + s * 3.1;
      outerCrystal.rotation.x = Math.sin(t * 0.35) * 0.14;
      innerPrism.rotation.y = -t * 0.45 - s * 4.2;
      facetWire.rotation.y = t * 0.14 + s * 1.8;
      facetWire.scale.setScalar(1.0 + Math.sin(Math.min(1, s * 1.15) * Math.PI) * 0.18);

      for (let i = 0; i < MOTE_COUNT; i++) {
        const seed = moteSeeds[i];
        const angle = seed.phase + t * seed.speed + s * 2.2;
        dummy.position.set(
          Math.cos(angle) * seed.radius,
          Math.sin(angle * 0.8 + seed.tilt) * 0.95,
          Math.sin(angle) * seed.radius * 0.65
        );
        dummy.rotation.set(t * 0.6 + i, angle, 0);
        dummy.scale.setScalar(0.8 + 0.3 * Math.sin(t * 1.8 + i));
        dummy.updateMatrix();
        motes.setMatrixAt(i, dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;

      // Clean responsive framing: Desktop shifts shield right of Hero card; Mobile places shield cleanly above bottom Hero card
      if (isMobile) {
        camPos.set(mouse.x * 0.14, 0.35 + mouse.y * 0.1, 6.8 - s * 1.9);
        lookTarget.set(0, -0.78, 0);
      } else {
        const heroOffset = s < 0.35 ? -0.68 * (1 - s / 0.35) : 0;
        camPos.set(mouse.x * 0.2, 0.28 + mouse.y * 0.14, 5.8 - s * 1.85);
        lookTarget.set(heroOffset, 0.0, 0);
      }

      camera.position.lerp(camPos, 0.12);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      envRT.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      outerCrystalGeo.dispose();
      outerCrystalMat.dispose();
      innerPrismGeo.dispose();
      innerPrismMat.dispose();
      facetWireGeo.dispose();
      facetWireMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      renderer.dispose();
      disposeHostFallback(el);
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none bg-[#070812]" />;
};
