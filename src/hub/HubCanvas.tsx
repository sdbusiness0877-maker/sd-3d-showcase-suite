import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSafeWebGLRenderer, disposeHostFallback, mountAmbient2DFallback } from '../shared/safeRenderer';

interface HubCanvasProps {
  smoothProgress: number;
  reducedMotion: boolean;
}

export const HubCanvas: React.FC<HubCanvasProps> = ({ smoothProgress, reducedMotion }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(smoothProgress);
  const reducedRef = useRef(reducedMotion);

  progressRef.current = smoothProgress;
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = createSafeWebGLRenderer(el, { clearColor: 0x07080d, fallbackVariant: 'hub' });
    if (!renderer) {
      return mountAmbient2DFallback(el, 'hub');
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 60);
    camera.position.set(0, 0.8, 7.5);

    const COUNT = 1800;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const palette = [
      new THREE.Color(0xe7bd64),
      new THREE.Color(0x7b8cde),
      new THREE.Color(0x34d399),
      new THREE.Color(0xc07a58),
      new THREE.Color(0xf87171),
    ];

    for (let i = 0; i < COUNT; i++) {
      const t = (i / COUNT) * Math.PI * 10;
      const radius = 1.1 + (i / COUNT) * 4.4;
      positions[i * 3] = Math.cos(t) * radius + Math.sin(i * 0.7) * 0.28;
      positions[i * 3 + 1] = Math.sin(t * 0.45) * 1.4 + ((i % 7) - 3) * 0.12;
      positions[i * 3 + 2] = Math.sin(t) * radius * 0.7;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const cloud = new THREE.Points(geo, mat);
    scene.add(cloud);

    const ringGeo = new THREE.TorusKnotGeometry(1.45, 0.03, 180, 16);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe7bd64,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const knot = new THREE.Mesh(ringGeo, ringMat);
    knot.position.set(1.8, 0.2, -1.5);
    scene.add(knot);

    const mouse = new THREE.Vector2(0, 0);
    const onMove = (e: PointerEvent) => {
      mouse.set((e.clientX / window.innerWidth - 0.5) * 2, -(e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const t = reducedRef.current ? 0 : clock.getElapsedTime();
      const s = progressRef.current;

      cloud.rotation.y = t * 0.05 + s * 1.4 + mouse.x * 0.15;
      cloud.rotation.x = Math.sin(t * 0.08) * 0.12 + mouse.y * 0.1;
      knot.rotation.y = -t * 0.14 - s * 2.1;
      knot.rotation.x = t * 0.08;

      camera.position.z = 7.5 - s * 1.8;
      camera.position.y = 0.8 - s * 1.2;
      camera.lookAt(0, -s * 0.4, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      disposeHostFallback(el);
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none bg-[#07080d]" />;
};
