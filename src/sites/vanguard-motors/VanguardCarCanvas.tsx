import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { applyGltfVariant, fitModelToStage } from '../../shared/gltfVariants';
import { createSafeWebGLRenderer, disposeHostFallback, mountAmbient2DFallback } from '../../shared/safeRenderer';

export type PaintVariantId = 'carmine' | 'pearl' | 'graphite';

export interface PaintVariantSpec {
  id: PaintVariantId;
  variantIndex: number;
  name: string;
  finish: string;
  hex: string;
}

export const PAINT_VARIANTS: PaintVariantSpec[] = [
  { id: 'carmine', variantIndex: 0, name: 'Carmine Candy', finish: 'Metallic Clearcoat · Crimson Trim', hex: '#D92B3A' },
  { id: 'pearl', variantIndex: 1, name: 'Pearly Swirly', finish: 'Iridescent Satin Pearl · Ivory Cabin', hex: '#EAE4DC' },
  { id: 'graphite', variantIndex: 2, name: 'Torched Graphite', finish: 'Iridescent Smoked Charcoal · Stealth', hex: '#3B4252' },
];

interface VanguardCarCanvasProps {
  smoothProgress: number;
  reducedMotion: boolean;
  variant: PaintVariantSpec;
  dragYaw: number;
  xrayForce: boolean;
  onLoadProgress?: (pct: number) => void;
}

const BODY_SHELL_PATTERN = /^(Body|Paint)/i;
const GLASS_PART_PATTERN = /(Windshield|Window|Rearwindow)/i;

const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

interface SpinWheelRig {
  pivot: THREE.Group;
  axis: 'x' | 'z';
}

function buildCenteredWheelSpinners(root: THREE.Object3D): SpinWheelRig[] {
  const wheelRoots: THREE.Object3D[] = [];
  root.traverse((obj) => {
    if (/^Wheel(Front|Rear)[LR]$/.test(obj.name)) {
      wheelRoots.push(obj);
    }
  });

  const spinners: SpinWheelRig[] = [];
  for (const wGroup of wheelRoots) {
    const rotatingChildren = wGroup.children.filter((c) => !/BrakePad/i.test(c.name));
    if (rotatingChildren.length === 0) continue;

    wGroup.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const c of rotatingChildren) {
      box.expandByObject(c);
    }
    const worldCenter = box.getCenter(new THREE.Vector3());
    const localCenter = wGroup.worldToLocal(worldCenter.clone());

    const pivot = new THREE.Group();
    pivot.name = `${wGroup.name}_SpinPivot`;
    pivot.position.copy(localCenter);
    wGroup.add(pivot);

    for (const c of rotatingChildren) {
      c.position.sub(localCenter);
      pivot.add(c);
    }

    const size = box.getSize(new THREE.Vector3());
    spinners.push({
      pivot,
      axis: size.x < size.z ? 'x' : 'z',
    });
  }
  return spinners;
}

export const VanguardCarCanvas: React.FC<VanguardCarCanvasProps> = ({
  smoothProgress,
  reducedMotion,
  variant,
  dragYaw,
  xrayForce,
  onLoadProgress,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(smoothProgress);
  const reducedRef = useRef(reducedMotion);
  const variantRef = useRef(variant);
  const yawRef = useRef(dragYaw);
  const xrayRef = useRef(xrayForce);
  const loadCbRef = useRef(onLoadProgress);

  const gltfRef = useRef<GLTF | null>(null);
  const bodyMaterialsRef = useRef<Array<{ mesh: THREE.Mesh; baseMat: THREE.Material; ghostMat: THREE.MeshPhysicalMaterial }>>([]);
  const rimLightRef = useRef<THREE.PointLight | null>(null);

  progressRef.current = smoothProgress;
  reducedRef.current = reducedMotion;
  variantRef.current = variant;
  yawRef.current = dragYaw;
  xrayRef.current = xrayForce;
  loadCbRef.current = onLoadProgress;

  // Apply KHR_materials_variants when user selects a showroom paint variant
  useEffect(() => {
    const gltf = gltfRef.current;
    if (!gltf) return;

    let cancelled = false;
    applyGltfVariant(gltf, variant.variantIndex).then(() => {
      if (cancelled) return;
      // Rebuild ghost pairs for meshes whose materials swapped on variant change
      const pairs: Array<{ mesh: THREE.Mesh; baseMat: THREE.Material; ghostMat: THREE.MeshPhysicalMaterial }> = [];
      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const isShell = BODY_SHELL_PATTERN.test(mesh.name) && !GLASS_PART_PATTERN.test(mesh.name);
        if (!isShell || Array.isArray(mesh.material)) return;
        const baseMat = mesh.material;
        const ghostMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.35,
          roughness: 0.15,
          metalness: 0.1,
          transparent: true,
          opacity: 0.18,
          wireframe: true,
          depthWrite: false,
        });
        pairs.push({ mesh, baseMat, ghostMat });
      });
      bodyMaterialsRef.current = pairs;
    });

    if (rimLightRef.current) {
      rimLightRef.current.color.set(variant.hex);
    }

    return () => {
      cancelled = true;
    };
  }, [variant]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = createSafeWebGLRenderer(el, {
      clearColor: 0x08090c,
      shadows: true,
      toneMappingExposure: 1.18,
      fallbackVariant: 'vanguard',
    });
    if (!renderer) {
      loadCbRef.current?.(100);
      return mountAmbient2DFallback(el, 'vanguard');
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x08090c, 0.042);

    // Studio IBL environment so clearcoat metallic flake, glass transmission, and chrome rims reflect naturally
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 80);
    camera.position.set(4.9, 1.85, 5.9);

    // Studio softbox overhead panels + dramatic automotive rim lighting
    const hemi = new THREE.HemisphereLight(0xf1f5f9, 0x0f172a, 0.45);
    scene.add(hemi);

    const overheadStrip = new THREE.DirectionalLight(0xffffff, 2.2);
    overheadStrip.position.set(3.5, 8, 4);
    overheadStrip.castShadow = true;
    overheadStrip.shadow.mapSize.set(1024, 1024);
    overheadStrip.shadow.camera.near = 1;
    overheadStrip.shadow.camera.far = 25;
    overheadStrip.shadow.camera.left = -5;
    overheadStrip.shadow.camera.right = 5;
    overheadStrip.shadow.camera.top = 5;
    overheadStrip.shadow.camera.bottom = -5;
    scene.add(overheadStrip);

    // Physical glowing studio light bars reflected in the hypercar hood/roof clearcoat
    const barMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const lightBarA = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.04, 0.45), barMat);
    lightBarA.position.set(0, 3.6, -0.4);
    lightBarA.rotation.x = 0.25;
    scene.add(lightBarA);

    const lightBarB = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.03, 0.35), barMat);
    lightBarB.position.set(-1.6, 3.1, 1.9);
    lightBarB.rotation.z = 0.15;
    scene.add(lightBarB);

    const rimWarm = new THREE.PointLight(new THREE.Color(variantRef.current.hex), 4.0, 14);
    rimWarm.position.set(-4.2, 1.9, -3.2);
    scene.add(rimWarm);
    rimLightRef.current = rimWarm;

    const rimCool = new THREE.PointLight(0x93c5fd, 2.8, 15);
    rimCool.position.set(4.5, 1.5, -3.5);
    scene.add(rimCool);

    // Dark obsidian studio turntable stage
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0x0a0b10, roughness: 0.28, metalness: 0.72 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.6;
    floor.receiveShadow = true;
    scene.add(floor);

    const podiumRing = new THREE.Mesh(
      new THREE.RingGeometry(2.65, 2.72, 96),
      new THREE.MeshBasicMaterial({ color: 0xd92b3a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    podiumRing.rotation.x = -Math.PI / 2;
    podiumRing.position.y = -0.594;
    scene.add(podiumRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 2.22, 96),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -0.593;
    scene.add(innerRing);

    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    let spinWheels: SpinWheelRig[] = [];
    let isDisposed = false;
    let xrayActive = false;

    const loader = new GLTFLoader();
    loader.load(
      '../models/CarConcept.glb',
      async (gltf) => {
        if (isDisposed) return;
        gltfRef.current = gltf;

        fitModelToStage(gltf.scene, 4.4, -0.6);
        gltf.scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });

        await applyGltfVariant(gltf, variantRef.current.variantIndex);
        if (isDisposed) return;

        // Collect X-Ray toggle material mappings
        const pairs: Array<{ mesh: THREE.Mesh; baseMat: THREE.Material; ghostMat: THREE.MeshPhysicalMaterial }> = [];
        gltf.scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          const isShell = BODY_SHELL_PATTERN.test(mesh.name) && !GLASS_PART_PATTERN.test(mesh.name);
          if (!isShell || Array.isArray(mesh.material)) return;
          pairs.push({
            mesh,
            baseMat: mesh.material,
            ghostMat: new THREE.MeshPhysicalMaterial({
              color: 0x38bdf8,
              emissive: 0x0284c7,
              emissiveIntensity: 0.35,
              roughness: 0.15,
              metalness: 0.1,
              transparent: true,
              opacity: 0.18,
              wireframe: true,
              depthWrite: false,
            }),
          });
        });
        bodyMaterialsRef.current = pairs;

        spinWheels = buildCenteredWheelSpinners(gltf.scene);
        turntableGroup.add(gltf.scene);
        loadCbRef.current?.(100);
      },
      (evt) => {
        if (evt.total > 0) {
          loadCbRef.current?.(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
        }
      },
      () => {
        loadCbRef.current?.(100);
      }
    );

    const onResize = () => {
      const w = el.clientWidth;
      const h = Math.max(1, el.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    const camPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const p = progressRef.current;
      const reduce = reducedRef.current;
      const isMobile = el.clientWidth < 768;

      const tShowroom = smoothstep(0.0, 0.24, p);
      const tWheel = smoothstep(0.24, 0.48, p);
      const tXray = smoothstep(0.48, 0.74, p);
      const tTop = smoothstep(0.74, 0.98, p);

      // Gentle ambient drift + user drag orbit
      const idleYaw = reduce ? 0.55 : 0.45 + Math.sin(elapsed * 0.32) * 0.14;
      const desiredYaw = idleYaw + tShowroom * 0.55 + yawRef.current;
      turntableGroup.rotation.y += (desiredYaw - turntableGroup.rotation.y) * Math.min(1, dt * 7);

      // Spin wheels accurately around centered axles during rolling beat
      const spinSpeed = reduce ? 0 : tWheel * (1 - tXray) * 5.2 + 0.55;
      for (const w of spinWheels) {
        w.pivot.rotation[w.axis] -= dt * spinSpeed;
      }

      // Toggle X-Ray cutaway when entering cutaway beat or manually forced
      const shouldXray = xrayRef.current || (tXray > 0.18 && tTop < 0.85);
      if (shouldXray !== xrayActive) {
        xrayActive = shouldXray;
        for (const pair of bodyMaterialsRef.current) {
          pair.mesh.material = shouldXray ? pair.ghostMat : pair.baseMat;
        }
      }

      // Responsive camera rig (frames vehicle lower on portrait mobile to keep hero copy 100% unobstructed)
      const distBoost = isMobile ? 1.32 : 1.0;
      if (p < 0.28) {
        const angle = 0.58 + tShowroom * 0.42;
        camPos.set(Math.cos(angle) * 5.2 * distBoost, isMobile ? 1.55 : 1.28, Math.sin(angle) * 5.2 * distBoost);
        lookTarget.set(isMobile ? 0 : -0.32, isMobile ? 0.45 : 0.08, 0);
      } else if (p < 0.54) {
        const mix = tWheel;
        camPos.set(
          THREE.MathUtils.lerp(4.2 * distBoost, 2.75 * distBoost, mix),
          THREE.MathUtils.lerp(1.2, 0.25, mix),
          THREE.MathUtils.lerp(3.2 * distBoost, 1.95 * distBoost, mix)
        );
        lookTarget.set(0.65 * mix, THREE.MathUtils.lerp(0.05, -0.15, mix), 0.72 * mix);
      } else if (p < 0.78) {
        camPos.set(0.15, isMobile ? 2.4 : 1.75, 4.4 * distBoost);
        lookTarget.set(0, 0.08, 0);
      } else {
        const mix = tTop;
        camPos.set(0.0, THREE.MathUtils.lerp(1.8, 6.2 * distBoost, mix), THREE.MathUtils.lerp(4.4, 2.2, mix));
        lookTarget.set(0, -0.15, 0);
      }

      camera.position.lerp(camPos, Math.min(1, dt * 4.5));
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      envRT.dispose();
      renderer.dispose();
      disposeHostFallback(el);
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="fixed inset-0 z-0 bg-[#08090c]" aria-hidden="true" />;
};
