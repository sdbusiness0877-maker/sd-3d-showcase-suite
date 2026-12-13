import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSafeWebGLRenderer, mountAmbient2DFallback } from '../../shared/safeRenderer';

export interface SneakerPalette {
  id: string;
  name: string;
  upper: string;
  sole: string;
  accent: string;
}

interface KinetixSneakerCanvasProps {
  smoothProgress: number;
  reducedMotion: boolean;
  palette: SneakerPalette;
  dragYaw: number;
}

export const KinetixSneakerCanvas: React.FC<KinetixSneakerCanvasProps> = ({
  smoothProgress,
  reducedMotion,
  palette,
  dragYaw,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(smoothProgress);
  const reducedRef = useRef(reducedMotion);
  const paletteRef = useRef(palette);
  const yawRef = useRef(dragYaw);

  progressRef.current = smoothProgress;
  reducedRef.current = reducedMotion;
  paletteRef.current = palette;
  yawRef.current = dragYaw;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = createSafeWebGLRenderer(el, { alpha: true, shadows: true, toneMappingExposure: 1.15 });
    if (!renderer) {
      return mountAmbient2DFallback(el, 'kinetix');
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 40);
    camera.position.set(0.3, 0.9, 5.4);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x333344, 0.95);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf0, 2.2);
    key.position.set(4, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const accentSpot = new THREE.PointLight(0xff4d00, 3.5, 14);
    accentSpot.position.set(-3, 1.2, 2.5);
    scene.add(accentSpot);

    const rim = new THREE.DirectionalLight(0xdbeafe, 1.2);
    rim.position.set(-4, 2, -4);
    scene.add(rim);

    // Master Sneaker Root
    const shoeRoot = new THREE.Group();
    shoeRoot.rotation.y = -0.35;
    scene.add(shoeRoot);

    // Materials updated smoothly when colourway changes
    const upperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(paletteRef.current.upper),
      roughness: 0.62,
      metalness: 0.08,
    });
    const soleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(paletteRef.current.sole),
      roughness: 0.38,
      metalness: 0.12,
    });
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paletteRef.current.accent),
      emissive: new THREE.Color(paletteRef.current.accent),
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.25,
      clearcoat: 1.0,
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x1b1d22,
      roughness: 0.22,
      metalness: 0.88,
    });

    // Layer 1: Outsole Tread Base
    const outsoleGroup = new THREE.Group();
    const outsoleShape = new THREE.Shape();
    outsoleShape.moveTo(-1.35, -0.44);
    outsoleShape.quadraticCurveTo(0, -0.52, 1.45, -0.34);
    outsoleShape.quadraticCurveTo(1.75, 0, 1.45, 0.34);
    outsoleShape.quadraticCurveTo(0, 0.52, -1.35, 0.44);
    outsoleShape.quadraticCurveTo(-1.62, 0, -1.35, -0.44);

    const outsoleGeo = new THREE.ExtrudeGeometry(outsoleShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 3,
    });
    outsoleGeo.rotateX(Math.PI / 2);
    const outsoleMesh = new THREE.Mesh(outsoleGeo, soleMat);
    outsoleMesh.position.y = -0.34;
    outsoleMesh.castShadow = true;
    outsoleGroup.add(outsoleMesh);

    // Grip traction blades
    for (let i = -5; i <= 5; i++) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.72), accentMat);
      lug.position.set(i * 0.24, -0.46, 0);
      outsoleGroup.add(lug);
    }
    shoeRoot.add(outsoleGroup);

    // Layer 2: Split Carbon Propulsion Plate
    const plateGroup = new THREE.Group();
    const plateCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.25, -0.22, 0),
      new THREE.Vector3(-0.3, -0.14, 0),
      new THREE.Vector3(0.45, -0.24, 0),
      new THREE.Vector3(1.3, -0.21, 0),
    ]);
    const plateGeo = new THREE.TubeGeometry(plateCurve, 24, 0.14, 8, false);
    plateGeo.scale(1, 0.24, 2.5);
    const plateMesh = new THREE.Mesh(plateGeo, carbonMat);
    plateMesh.castShadow = true;
    plateGroup.add(plateMesh);
    shoeRoot.add(plateGroup);

    // Layer 3: Sculpted Cushion Midsole & Dual Air Pods
    const midsoleGroup = new THREE.Group();
    const midGeo = new THREE.ExtrudeGeometry(outsoleShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelSize: 0.05,
      bevelThickness: 0.05,
      bevelSegments: 4,
    });
    midGeo.rotateX(Math.PI / 2);
    midGeo.scale(0.97, 1, 0.94);
    const midMesh = new THREE.Mesh(midGeo, soleMat);
    midMesh.position.y = 0.02;
    midMesh.castShadow = true;
    midsoleGroup.add(midMesh);

    [-0.78, 0.62].forEach((xPos, idx) => {
      const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, idx === 0 ? 0.35 : 0.24, 8, 16), accentMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(xPos, -0.09, 0);
      pod.scale.set(1.3, 1.8, 0.9);
      midsoleGroup.add(pod);
    });
    shoeRoot.add(midsoleGroup);

    // Layer 4: Knit Upper, Heel Counter, Ankle Collar & Dynamic Laces
    const upperGroup = new THREE.Group();
    const upperProfile = new THREE.Shape();
    upperProfile.moveTo(-1.35, 0.04);
    upperProfile.lineTo(1.42, 0.04);
    upperProfile.quadraticCurveTo(1.56, 0.22, 1.15, 0.36);
    upperProfile.lineTo(0.28, 0.66);
    upperProfile.quadraticCurveTo(-0.2, 0.95, -0.68, 0.92);
    upperProfile.quadraticCurveTo(-1.05, 0.88, -1.28, 0.45);
    upperProfile.closePath();

    const upperGeo = new THREE.ExtrudeGeometry(upperProfile, {
      depth: 0.72,
      bevelEnabled: true,
      bevelSize: 0.14,
      bevelThickness: 0.12,
      bevelSegments: 5,
    });
    upperGeo.translate(0, 0, -0.36);
    const upperMesh = new THREE.Mesh(upperGeo, upperMat);
    upperMesh.castShadow = true;
    upperGroup.add(upperMesh);

    // Sculpted Heel Stabilizer Clip
    const heelClip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 12, 24, Math.PI), accentMat);
    heelClip.rotation.x = Math.PI / 2;
    heelClip.rotation.z = Math.PI / 2;
    heelClip.position.set(-1.12, 0.25, 0);
    upperGroup.add(heelClip);

    // Sleek Speed Vector Ribbons on both flanks
    [-0.49, 0.49].forEach((zSide) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.04), accentMat);
      fin.position.set(-0.08, 0.32, zSide);
      fin.rotation.z = -0.16;
      upperGroup.add(fin);
    });

    // Dynamic Lace Bars
    for (let k = 0; k < 5; k++) {
      const lace = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), accentMat);
      lace.rotation.x = Math.PI / 2;
      lace.position.set(0.18 + k * 0.17, 0.68 - k * 0.08, 0);
      upperGroup.add(lace);
    }
    shoeRoot.add(upperGroup);

    // Soft Shadow Catcher Pedestal Disc
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.5, 0.06, 48),
      new THREE.MeshStandardMaterial({ color: 0x222226, roughness: 0.7, metalness: 0.15, transparent: true, opacity: 0.32 })
    );
    floor.position.y = -0.78;
    floor.receiveShadow = true;
    scene.add(floor);

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const cUpper = new THREE.Color();
    const cSole = new THREE.Color();
    const cAccent = new THREE.Color();
    let rafId = 0;

    const animate = () => {
      const t = reducedRef.current ? 0 : clock.getElapsedTime();
      const s = progressRef.current;

      cUpper.set(paletteRef.current.upper);
      cSole.set(paletteRef.current.sole);
      cAccent.set(paletteRef.current.accent);

      upperMat.color.lerp(cUpper, 0.12);
      soleMat.color.lerp(cSole, 0.12);
      accentMat.color.lerp(cAccent, 0.12);
      accentMat.emissive.lerp(cAccent, 0.12);
      accentSpot.color.lerp(cAccent, 0.12);

      // Exploded architecture peak smoothly between s=0.22 and s=0.72
      const explode = Math.sin(Math.max(0, Math.min(1, (s - 0.16) / 0.62)) * Math.PI);

      outsoleGroup.position.y = -explode * 0.72;
      plateGroup.position.y = -explode * 0.25;
      midsoleGroup.position.y = explode * 0.24;
      upperGroup.position.y = explode * 0.78;

      // Floating organic breath + drag yaw + scroll orbit
      shoeRoot.position.y = Math.sin(t * 1.4) * 0.05 + 0.05;
      shoeRoot.rotation.y = -0.45 + s * Math.PI * 1.35 + yawRef.current + (reducedRef.current ? 0 : t * 0.14);
      shoeRoot.rotation.x = 0.08 + explode * 0.16;
      shoeRoot.rotation.z = -0.06 + Math.sin(s * Math.PI) * 0.08;

      // Shift horizontally cleanly for split engineering panel
      const offsetX = s > 0.65 ? -((s - 0.65) / 0.35) * 0.7 : 0;
      camera.position.set(offsetX * 0.5, 0.85 + explode * 0.25, 5.4 - explode * 0.45);
      camera.lookAt(offsetX, 0.05, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      outsoleGeo.dispose();
      plateGeo.dispose();
      midGeo.dispose();
      upperGeo.dispose();
      upperMat.dispose();
      soleMat.dispose();
      accentMat.dispose();
      carbonMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />;
};
