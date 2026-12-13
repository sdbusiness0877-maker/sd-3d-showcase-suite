import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSafeWebGLRenderer, mountAmbient2DFallback } from '../../shared/safeRenderer';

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

    const renderer = createSafeWebGLRenderer(el, { clearColor: 0x090a14, toneMappingExposure: 1.1 });
    if (!renderer) {
      return mountAmbient2DFallback(el, 'aegis');
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090a14, 0.085);

    const camera = new THREE.PerspectiveCamera(40, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 45);
    camera.position.set(0, 0.3, 6.2);

    // Calm studio lighting
    const ambient = new THREE.AmbientLight(0xdbe2ff, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xeef2ff, 2.1);
    keyLight.position.set(3.5, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x7b8cde, 5, 16);
    rimLight.position.set(-3.2, -1.5, 2.8);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0x34d399, 3.2, 14);
    accentLight.position.set(2.8, 1.8, -2.0);
    scene.add(accentLight);

    const vaultGroup = new THREE.Group();
    scene.add(vaultGroup);

    // Ceramic faceted shield core
    const coreGeo = new THREE.OctahedronGeometry(0.95, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xeff2fa,
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    vaultGroup.add(coreMesh);

    const cageGeo = new THREE.IcosahedronGeometry(1.18, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x7b8cde,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    vaultGroup.add(cageMesh);

    // Three orbital cryptographic rings
    const ringMats: THREE.MeshStandardMaterial[] = [];
    const ringMeshes: THREE.Mesh[] = [];
    const ringSpecs = [
      { radius: 1.65, tube: 0.032, tiltX: 0.65, tiltY: 0.2 },
      { radius: 2.1, tube: 0.026, tiltX: -0.75, tiltY: 0.55 },
      { radius: 2.55, tube: 0.022, tiltX: 0.3, tiltY: -0.85 },
    ];

    ringSpecs.forEach((spec, idx) => {
      const rGeo = new THREE.TorusGeometry(spec.radius, spec.tube, 20, 96);
      const rMat = new THREE.MeshStandardMaterial({
        color: idx === 1 ? 0x34d399 : 0x7b8cde,
        emissive: idx === 1 ? 0x166549 : 0x394488,
        emissiveIntensity: 0.8,
        roughness: 0.25,
        metalness: 0.85,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.rotation.set(spec.tiltX, spec.tiltY, 0);
      vaultGroup.add(rMesh);
      ringMats.push(rMat);
      ringMeshes.push(rMesh);
    });

    // Orbital telemetry nodes
    const NODE_COUNT = 36;
    const nodeGeo = new THREE.SphereGeometry(0.045, 10, 10);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xa5b4fc });
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT);
    vaultGroup.add(nodes);
    const dummy = new THREE.Object3D();

    // Subtle spatial vault horizon grid
    const gridHelper = new THREE.GridHelper(18, 24, 0x2f365f, 0x151930);
    gridHelper.position.y = -2.75;
    scene.add(gridHelper);

    const mouse = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      mouse.set((e.clientX / window.innerWidth - 0.5) * 2, -(e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    const targetColor = new THREE.Color(MODE_COLOR[modeRef.current]);

    const animate = () => {
      const t = reducedRef.current ? 0 : clock.getElapsedTime();
      const s = progressRef.current;

      targetColor.setHex(MODE_COLOR[modeRef.current]);
      cageMat.color.lerp(targetColor, 0.08);
      rimLight.color.lerp(targetColor, 0.08);
      ringMats[0].color.lerp(targetColor, 0.08);

      // Scroll choreography: tunnel dilation & shield compression
      const tunnelPull = Math.sin(Math.min(1, s * 1.15) * Math.PI);
      const lockPhase = Math.max(0, (s - 0.72) / 0.28);

      camera.position.z = 6.2 - s * 2.15 + lockPhase * 0.8;
      camera.position.y = 0.25 - s * 0.35 + mouse.y * 0.14;
      camera.position.x = (s < 0.35 ? 1.15 * (1 - s / 0.35) : 0) + mouse.x * 0.18;
      camera.lookAt(0, 0, 0);

      coreMesh.rotation.y = t * 0.38 + s * 4.2;
      coreMesh.rotation.x = Math.sin(t * 0.4) * 0.2 + s * 1.4;
      const coreScale = 1 + tunnelPull * 0.12 - lockPhase * 0.08;
      coreMesh.scale.setScalar(coreScale);

      cageMesh.rotation.y = -t * 0.25 - s * 3.1;
      cageMesh.scale.setScalar(1.0 + tunnelPull * 0.32 - lockPhase * 0.2);

      ringMeshes.forEach((ring, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        ring.rotation.z = t * (0.28 + idx * 0.12) * dir + s * 2.5 * dir;
        ring.rotation.x = ringSpecs[idx].tiltX * (1 - lockPhase * 0.65) + s * 0.4 * dir;
        ring.position.z = (idx - 1) * tunnelPull * 1.35 * (1 - lockPhase * 0.75);
      });

      for (let i = 0; i < NODE_COUNT; i++) {
        const ringIdx = i % 3;
        const r = ringSpecs[ringIdx].radius;
        const angle = (i / (NODE_COUNT / 3)) * Math.PI * 2 + t * (0.4 + ringIdx * 0.15) + s * 3.0;
        const zOff = ringMeshes[ringIdx].position.z;
        dummy.position.set(
          Math.cos(angle) * r,
          Math.sin(angle) * r * Math.cos(ringSpecs[ringIdx].tiltX * 0.7),
          Math.sin(angle) * r * Math.sin(ringSpecs[ringIdx].tiltX * 0.7) + zOff
        );
        dummy.scale.setScalar(0.8 + 0.4 * Math.sin(t * 2 + i));
        dummy.updateMatrix();
        nodes.setMatrixAt(i, dummy.matrix);
      }
      nodes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      ringMeshes.forEach((m) => m.geometry.dispose());
      ringMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />;
};
