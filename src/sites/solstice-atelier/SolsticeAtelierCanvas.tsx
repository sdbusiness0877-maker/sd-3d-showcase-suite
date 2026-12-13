import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSafeWebGLRenderer, mountAmbient2DFallback } from '../../shared/safeRenderer';

interface SolsticeAtelierCanvasProps {
  smoothProgress: number;
  reducedMotion: boolean;
  sunElevation: number;
  sunAzimuth: number;
}

const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export const SolsticeAtelierCanvas: React.FC<SolsticeAtelierCanvasProps> = ({
  smoothProgress,
  reducedMotion,
  sunElevation,
  sunAzimuth,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(smoothProgress);
  const reducedRef = useRef(reducedMotion);
  const elevRef = useRef(sunElevation);
  const azimRef = useRef(sunAzimuth);

  progressRef.current = smoothProgress;
  reducedRef.current = reducedMotion;
  elevRef.current = sunElevation;
  azimRef.current = sunAzimuth;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = createSafeWebGLRenderer(el, { shadows: true, toneMappingExposure: 1.05 });
    if (!renderer) {
      return mountAmbient2DFallback(el, 'solstice');
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xede3d8);
    scene.fog = new THREE.FogExp2(0xede3d8, 0.032);

    const camera = new THREE.PerspectiveCamera(40, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 80);
    camera.position.set(8.5, 6.5, 9.5);

    const hemi = new THREE.HemisphereLight(0xfff5e8, 0x3a5a60, 0.85);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xffdfb8, 2.4);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 35;
    sunLight.shadow.camera.left = -8;
    sunLight.shadow.camera.right = 8;
    sunLight.shadow.camera.top = 8;
    sunLight.shadow.camera.bottom = -8;
    scene.add(sunLight);

    const warmInterior = new THREE.PointLight(0xffb36b, 4.5, 11);
    warmInterior.position.set(0, 1.4, 0.2);
    scene.add(warmInterior);

    const root = new THREE.Group();
    scene.add(root);

    // Materials
    const basaltMat = new THREE.MeshStandardMaterial({ color: 0x3a4a4f, roughness: 0.9, metalness: 0.05 });
    const travertineMat = new THREE.MeshStandardMaterial({ color: 0xe4d7c8, roughness: 0.65, metalness: 0.04 });
    const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xc07a58, roughness: 0.55, metalness: 0.05 });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x6f4b32, roughness: 0.72, metalness: 0.04 });
    const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.35, metalness: 0.5 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xa3c2c7,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.5,
    });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x3a5a60,
      roughness: 0.08,
      metalness: 0.22,
      clearcoat: 1.0,
    });

    // Group 1: Layered Basalt Cliff Base & Pool Terrace
    const foundationGroup = new THREE.Group();
    const cliffLayers = [
      { w: 10.5, h: 0.7, d: 8.5, y: -1.35, x: 0 },
      { w: 8.4, h: 0.65, d: 6.8, y: -0.7, x: -0.25 },
      { w: 7.2, h: 0.35, d: 5.4, y: -0.22, x: -0.1 },
    ];
    cliffLayers.forEach((c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(c.w, c.h, c.d), basaltMat);
      m.position.set(c.x, c.y, 0);
      m.receiveShadow = true;
      m.castShadow = true;
      foundationGroup.add(m);
    });

    // Travertine main podium deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 5.0), travertineMat);
    deck.position.set(0, 0.06, 0);
    deck.receiveShadow = true;
    deck.castShadow = true;
    foundationGroup.add(deck);

    // Infinity Reflection Pool
    const pool = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 2.2), waterMat);
    pool.position.set(1.6, 0.14, 1.35);
    pool.receiveShadow = true;
    foundationGroup.add(pool);
    root.add(foundationGroup);

    // Group 2: Structural Terracotta Spine, Columns & Cantilevered Roof Slab
    const structureGroup = new THREE.Group();
    const featureWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.1, 0.28), terracottaMat);
    featureWall.position.set(-0.6, 1.2, -1.55);
    featureWall.castShadow = true;
    featureWall.receiveShadow = true;
    structureGroup.add(featureWall);

    // Minimalist structural columns
    [
      [-2.5, -1.2],
      [1.3, -1.2],
      [-2.5, 1.1],
      [0.3, 1.1],
    ].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 0.18), darkFrameMat);
      col.position.set(cx, 1.2, cz);
      col.castShadow = true;
      structureGroup.add(col);
    });

    // Cantilevered travertine roof extending out over pool
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.26, 4.1), travertineMat);
    roofSlab.position.set(0.35, 2.38, -0.15);
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    structureGroup.add(roofSlab);

    // Rhythmic Timber Louver Colonnade
    const louverGroup = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.28), timberMat);
      fin.position.set(-2.45 + i * 0.26, 1.22, 1.1);
      fin.rotation.y = 0.28;
      fin.castShadow = true;
      louverGroup.add(fin);
    }
    structureGroup.add(louverGroup);
    root.add(structureGroup);

    // Group 3: Curtain Glazing & Sculptural Courtyard Elements
    const glazingGroup = new THREE.Group();
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.95, 0.05), glassMat);
    glassFront.position.set(-0.6, 1.2, 0.25);
    glazingGroup.add(glassFront);

    const glassSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.95, 2.4), glassMat);
    glassSide.position.set(1.3, 1.2, -0.35);
    glazingGroup.add(glassSide);

    // Sculptural travertine courtyard monolith & cypress abstraction
    const monolith = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.34, 1.5, 16), terracottaMat);
    monolith.position.set(-2.9, 0.9, 1.65);
    monolith.castShadow = true;
    glazingGroup.add(monolith);
    root.add(glazingGroup);

    // Ocean horizon plane below cliffs
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 70),
      new THREE.MeshStandardMaterial({ color: 0x3a5a60, roughness: 0.22, metalness: 0.15 })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -1.68;
    ocean.receiveShadow = true;
    scene.add(ocean);

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const sandBg = new THREE.Color(0xede3d8);
    const duskBg = new THREE.Color(0x2b2421);
    const bgCurr = new THREE.Color();
    let rafId = 0;

    const animate = () => {
      const t = reducedRef.current ? 0 : clock.getElapsedTime();
      const s = progressRef.current;

      // Directional sunlight from interactive phase + sliders
      const elev = Math.max(-0.2, elevRef.current);
      const azim = azimRef.current;
      const sunDist = 14;
      sunLight.position.set(
        Math.cos(azim) * Math.cos(elev) * sunDist,
        Math.max(1.2, Math.sin(elev) * sunDist + 3),
        Math.sin(azim) * Math.cos(elev) * sunDist
      );

      // Subtle atmosphere tint shift with solar elevation
      const duskFactor = Math.max(0, Math.min(1, (0.35 - elevRef.current) / 0.5));
      bgCurr.copy(sandBg).lerp(duskBg, duskFactor * 0.65);
      (scene.background as THREE.Color).copy(bgCurr);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(bgCurr);
      }
      sunLight.intensity = 2.5 - duskFactor * 1.1;
      warmInterior.intensity = 3.0 + duskFactor * 5.0;

      // Scroll-driven slab assembly (foundation -> structure -> glazing)
      const fRise = reducedRef.current ? 1 : smoothstep(0.0, 0.24, s);
      const sRise = reducedRef.current ? 1 : smoothstep(0.18, 0.48, s);
      const gRise = reducedRef.current ? 1 : smoothstep(0.45, 0.72, s);

      foundationGroup.position.y = (1 - fRise) * -1.4;
      structureGroup.position.y = (1 - sRise) * 2.8;
      glazingGroup.position.y = (1 - gRise) * 1.8;
      glazingGroup.visible = gRise > 0.05;

      // Smooth architectural camera survey -> pool reflection sweep -> hero orbit
      const orbitAngle = 0.75 + s * Math.PI * 1.45 + Math.sin(t * 0.2) * 0.04;
      const radius = 10.5 - Math.sin(s * Math.PI) * 3.2;
      const camY = 5.8 - smoothstep(0.4, 0.78, s) * 3.6 + smoothstep(0.78, 1.0, s) * 1.5;

      camera.position.set(Math.cos(orbitAngle) * radius, camY, Math.sin(orbitAngle) * radius);
      camera.lookAt(0, 0.85, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      basaltMat.dispose();
      travertineMat.dispose();
      terracottaMat.dispose();
      timberMat.dispose();
      darkFrameMat.dispose();
      glassMat.dispose();
      waterMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />;
};
