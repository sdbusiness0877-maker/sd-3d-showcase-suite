import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSafeWebGLRenderer, mountAmbient2DFallback } from '../../shared/safeRenderer';

export type PaintId = 'crimson' | 'ember' | 'carbon' | 'bone';
export type RimStyle = 'aero' | 'turbine';

export interface PaintSpec {
  id: PaintId;
  name: string;
  hex: string;
  metalness: number;
  roughness: number;
}

export const PAINTS: PaintSpec[] = [
  { id: 'crimson', name: 'Track Crimson', hex: '#D92B3A', metalness: 0.78, roughness: 0.2 },
  { id: 'ember', name: 'Ember Copper', hex: '#D97724', metalness: 0.82, roughness: 0.22 },
  { id: 'carbon', name: 'Stealth Carbon', hex: '#22262E', metalness: 0.65, roughness: 0.3 },
  { id: 'bone', name: 'Ceramic Bone', hex: '#EAE4DC', metalness: 0.35, roughness: 0.18 },
];

interface VanguardCarCanvasProps {
  smoothProgress: number;
  reducedMotion: boolean;
  paint: PaintSpec;
  rimStyle: RimStyle;
}

export const VanguardCarCanvas: React.FC<VanguardCarCanvasProps> = ({
  smoothProgress,
  reducedMotion,
  paint,
  rimStyle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(smoothProgress);
  const reducedRef = useRef(reducedMotion);
  const paintRef = useRef(paint);
  const rimRef = useRef(rimStyle);

  progressRef.current = smoothProgress;
  reducedRef.current = reducedMotion;
  paintRef.current = paint;
  rimRef.current = rimStyle;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = createSafeWebGLRenderer(el, { clearColor: 0x08090c, shadows: true, toneMappingExposure: 1.25 });
    if (!renderer) {
      return mountAmbient2DFallback(el, 'vanguard');
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x08090c, 0.055);

    const camera = new THREE.PerspectiveCamera(38, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 60);
    camera.position.set(4.8, 1.85, 5.8);

    // Studio overhead softbox lighting
    const hemi = new THREE.HemisphereLight(0xeef2ff, 0x18181b, 0.75);
    scene.add(hemi);

    const stripKey = new THREE.DirectionalLight(0xffffff, 2.6);
    stripKey.position.set(4, 7, 3);
    stripKey.castShadow = true;
    stripKey.shadow.mapSize.set(1024, 1024);
    scene.add(stripKey);

    const rimWarm = new THREE.PointLight(0xd92b3a, 4.5, 16);
    rimWarm.position.set(-4.2, 2.2, -3.0);
    scene.add(rimWarm);

    const rimCool = new THREE.PointLight(0x93c5fd, 3.2, 16);
    rimCool.position.set(4.5, 1.5, -3.5);
    scene.add(rimCool);

    // Reflective Dark Showroom Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(50, 50),
      new THREE.MeshStandardMaterial({ color: 0x0c0d12, roughness: 0.24, metalness: 0.72 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.58;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(32, 32, 0x2a2f3d, 0x141720);
    grid.position.y = -0.57;
    scene.add(grid);

    const carGroup = new THREE.Group();
    scene.add(carGroup);

    // Paint & Structural Materials
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paintRef.current.hex),
      metalness: paintRef.current.metalness,
      roughness: paintRef.current.roughness,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 1,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd92b3a,
      wireframe: true,
      transparent: true,
      opacity: 0,
    });

    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.35, metalness: 0.65 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x10131a,
      roughness: 0.06,
      metalness: 0.25,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });
    const ledFrontMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const ledRearMat = new THREE.MeshBasicMaterial({ color: 0xff2a3c });

    // Sculpted Hypercar Coupe Profile (ExtrudeGeometry silhouette)
    const sideProfile = new THREE.Shape();
    sideProfile.moveTo(-2.35, -0.18);
    sideProfile.lineTo(2.45, -0.2);
    sideProfile.quadraticCurveTo(2.58, 0.02, 2.28, 0.16); // front splitter nose
    sideProfile.quadraticCurveTo(1.55, 0.36, 0.95, 0.42); // front fender hood
    sideProfile.quadraticCurveTo(0.32, 0.86, -0.35, 0.86); // fastback roof arch
    sideProfile.quadraticCurveTo(-1.35, 0.66, -2.18, 0.42); // rear aero deck
    sideProfile.lineTo(-2.45, 0.12);
    sideProfile.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(sideProfile, {
      depth: 1.88,
      bevelEnabled: true,
      bevelSize: 0.12,
      bevelThickness: 0.14,
      bevelSegments: 4,
    });
    bodyGeo.translate(0, 0, -0.94);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    carGroup.add(bodyMesh);

    const bodyWire = new THREE.Mesh(bodyGeo, wireMat);
    carGroup.add(bodyWire);

    // Smoked Teardrop Canopy
    const canopyGeo = new THREE.CapsuleGeometry(0.42, 1.35, 10, 20);
    const canopy = new THREE.Mesh(canopyGeo, glassMat);
    canopy.rotation.z = Math.PI / 2;
    canopy.scale.set(0.68, 1, 1.48);
    canopy.position.set(0.05, 0.56, 0);
    carGroup.add(canopy);

    // Front Carbon Splitter, Side Skirts & Active Rear Wing
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 2.12), carbonMat);
    splitter.position.set(2.36, -0.25, 0);
    carGroup.add(splitter);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 2.14), carbonMat);
    wing.position.set(-2.22, 0.64, 0);
    wing.rotation.z = 0.14;
    wing.castShadow = true;
    carGroup.add(wing);

    [-0.58, 0.58].forEach((zOff) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.05), carbonMat);
      pylon.position.set(-2.12, 0.47, zOff);
      carGroup.add(pylon);
    });

    // LED Signature Light Bars
    const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.72), ledFrontMat);
    headLight.position.set(2.42, 0.09, 0);
    carGroup.add(headLight);

    const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 1.84), ledRearMat);
    tailLight.position.set(-2.46, 0.25, 0);
    carGroup.add(tailLight);

    // X-Ray Drivetrain: Solid-State Battery Pack + Dual Axial Motors (visible during X-Ray beat!)
    const drivetrainGroup = new THREE.Group();
    const batteryMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0,
    });
    const batteryFloor = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 1.28), batteryMat);
    batteryFloor.position.set(0, -0.05, 0);
    drivetrainGroup.add(batteryFloor);

    const motorMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xd92b3a,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0,
    });
    [1.48, -1.48].forEach((xAxle) => {
      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 20), motorMat);
      motor.rotation.x = Math.PI / 2;
      motor.position.set(xAxle, -0.14, 0);
      drivetrainGroup.add(motor);
    });
    carGroup.add(drivetrainGroup);

    // 4 Sculpted Wheels (Spinning tire + aero/turbine spoke groups + static crimson caliper)
    const wheelGroups: THREE.Group[] = [];
    const spokePairGroups: { aero: THREE.Group; turbine: THREE.Group }[] = [];
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.8, metalness: 0.1 });
    const rimMetalMat = new THREE.MeshStandardMaterial({ color: 0xb8c0cc, roughness: 0.22, metalness: 0.9 });
    const caliperMat = new THREE.MeshStandardMaterial({ color: 0xd92b3a, roughness: 0.3, metalness: 0.5 });

    const wheelPositions: [number, number, number][] = [
      [1.48, -0.16, 0.98],
      [1.48, -0.16, -0.98],
      [-1.48, -0.16, 0.98],
      [-1.48, -0.16, -0.98],
    ];

    wheelPositions.forEach(([wx, wy, wz]) => {
      const assembly = new THREE.Group();
      assembly.position.set(wx, wy, wz);

      const spinner = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 32), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      spinner.add(tire);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.29, 28), rimMetalMat);
      barrel.rotation.x = Math.PI / 2;
      spinner.add(barrel);

      // Variant A: 5-Spoke Forged
      const aeroGroup = new THREE.Group();
      for (let k = 0; k < 5; k++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.31), rimMetalMat);
        spoke.rotation.z = (k / 5) * Math.PI;
        aeroGroup.add(spoke);
      }
      spinner.add(aeroGroup);

      // Variant B: 10-Blade Turbine
      const turbineGroup = new THREE.Group();
      for (let k = 0; k < 10; k++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.58, 0.32), carbonMat);
        blade.rotation.z = (k / 10) * Math.PI * 2;
        blade.rotation.y = 0.22;
        turbineGroup.add(blade);
      }
      turbineGroup.visible = false;
      spinner.add(turbineGroup);

      assembly.add(spinner);
      wheelGroups.push(spinner);
      spokePairGroups.push({ aero: aeroGroup, turbine: turbineGroup });

      // Static red brake caliper
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.32), caliperMat);
      caliper.position.set(-0.18, 0.1, wz > 0 ? 0.03 : -0.03);
      assembly.add(caliper);

      carGroup.add(assembly);
    });

    // Wind-tunnel aerodynamic streamlines arching over coupe
    const streamMat = new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.32 });
    const streams: THREE.Mesh[] = [];
    [-0.55, 0, 0.55].forEach((zLane) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.4, -0.05, zLane),
        new THREE.Vector3(1.5, 0.55, zLane),
        new THREE.Vector3(-0.2, 1.04, zLane * 0.85),
        new THREE.Vector3(-2.3, 0.72, zLane * 0.9),
        new THREE.Vector3(-3.8, 0.45, zLane),
      ]);
      const stream = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.014, 6, false), streamMat);
      scene.add(stream);
      streams.push(stream);
    });

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const targetPaint = new THREE.Color();
    let rafId = 0;

    const animate = () => {
      const t = reducedRef.current ? 0 : clock.getElapsedTime();
      const s = progressRef.current;

      // Smooth live material & rim updates
      targetPaint.set(paintRef.current.hex);
      bodyMat.color.lerp(targetPaint, 0.12);
      bodyMat.metalness = paintRef.current.metalness;
      bodyMat.roughness = paintRef.current.roughness;

      spokePairGroups.forEach(({ aero, turbine }) => {
        aero.visible = rimRef.current === 'aero';
        turbine.visible = rimRef.current === 'turbine';
      });

      // X-Ray blend around s = 0.52..0.78
      const xray = Math.sin(Math.max(0, Math.min(1, (s - 0.48) / 0.32)) * Math.PI);
      bodyMat.opacity = 1 - xray * 0.84;
      wireMat.opacity = xray * 0.55;
      batteryMat.opacity = xray;
      motorMat.opacity = xray;

      // Wheel rotation (extra spin during Wheel Focus beat 0.25..0.52)
      const wheelPhase = Math.max(0, Math.min(1, (s - 0.2) / 0.35));
      const spinSpeed = reducedRef.current ? 0 : 0.8 + wheelPhase * 4.5;
      wheelGroups.forEach((w) => {
        w.rotation.z -= 0.016 * spinSpeed;
      });

      // Airflow visibility fades in X-Ray / Blueprint
      streamMat.opacity = Math.max(0.05, 0.32 * (1 - s * 0.7) + Math.sin(t * 2) * 0.06);

      // Keyframed Camera Path:
      // 0..0.28: 3/4 Hero Orbit -> 0.28..0.55: Front Wheel Tight Zoom -> 0.55..0.82: X-Ray Side -> 0.82..1: Top Blueprint
      const pWheel = Math.max(0, Math.min(1, s / 0.35));
      const pXray = Math.max(0, Math.min(1, (s - 0.42) / 0.25));
      const pTop = Math.max(0, Math.min(1, (s - 0.75) / 0.22));

      const camX = 4.6 * (1 - pWheel) + 1.55 * pWheel * (1 - pXray) + 0.0 * pXray;
      const camY = 1.65 * (1 - pWheel) + 0.25 * pWheel * (1 - pXray) + 1.45 * pXray * (1 - pTop) + 7.2 * pTop;
      const camZ = 5.4 * (1 - pWheel) + 2.35 * pWheel * (1 - pXray) + 5.6 * pXray * (1 - pTop) + 0.2 * pTop;

      camera.position.set(camX + Math.sin(t * 0.35) * 0.08 * (1 - pTop), camY, camZ);
      const lookX = 1.48 * pWheel * (1 - pXray);
      const lookY = -0.1 * pWheel * (1 - pXray) + 0.15 * (1 - pWheel);
      camera.lookAt(lookX, lookY, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      bodyGeo.dispose();
      canopyGeo.dispose();
      bodyMat.dispose();
      wireMat.dispose();
      batteryMat.dispose();
      motorMat.dispose();
      streams.forEach((m) => m.geometry.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />;
};
