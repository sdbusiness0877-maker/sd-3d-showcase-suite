import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { applyGltfVariant, fitModelToStage } from '../../shared/gltfVariants';
import { createSafeWebGLRenderer, disposeHostFallback, mountAmbient2DFallback } from '../../shared/safeRenderer';

export interface ShoeVariantSpec {
  id: 'midnight' | 'beach' | 'street';
  variantIndex: number;
  name: string;
  subtitle: string;
  swatchA: string;
  swatchB: string;
  accent: string;
}

export const SHOE_VARIANTS: ShoeVariantSpec[] = [
  {
    id: 'midnight',
    variantIndex: 0,
    name: 'Midnight Obsidian',
    subtitle: 'Deep Indigo Weave · Crimson Stitch',
    swatchA: '#1E2436',
    swatchB: '#D93829',
    accent: '#FF4D00',
  },
  {
    id: 'beach',
    variantIndex: 1,
    name: 'Coastal Limestone',
    subtitle: 'Sunlit Sand Suede · Aqua Contrast',
    swatchA: '#E7DFCE',
    swatchB: '#0EA5A4',
    accent: '#00C2A8',
  },
  {
    id: 'street',
    variantIndex: 2,
    name: 'Urban Slate',
    subtitle: 'Raw Monolith Knit · Ember Lace',
    swatchA: '#475569',
    swatchB: '#3B82F6',
    accent: '#2563EB',
  },
];

interface KinetixSneakerCanvasProps {
  smoothProgress: number;
  reducedMotion: boolean;
  variant: ShoeVariantSpec;
  dragYaw: number;
  onLoadProgress?: (pct: number) => void;
}

const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export const KinetixSneakerCanvas: React.FC<KinetixSneakerCanvasProps> = ({
  smoothProgress,
  reducedMotion,
  variant,
  dragYaw,
  onLoadProgress,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(smoothProgress);
  const reducedRef = useRef(reducedMotion);
  const variantRef = useRef(variant);
  const yawRef = useRef(dragYaw);
  const loadCbRef = useRef(onLoadProgress);

  const gltfRef = useRef<GLTF | null>(null);
  const accentSpotRef = useRef<THREE.PointLight | null>(null);

  progressRef.current = smoothProgress;
  reducedRef.current = reducedMotion;
  variantRef.current = variant;
  yawRef.current = dragYaw;
  loadCbRef.current = onLoadProgress;

  useEffect(() => {
    const gltf = gltfRef.current;
    if (gltf) {
      applyGltfVariant(gltf, variant.variantIndex);
    }
    if (accentSpotRef.current) {
      accentSpotRef.current.color.set(variant.accent);
    }
  }, [variant]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const renderer = createSafeWebGLRenderer(el, {
      alpha: true,
      shadows: true,
      toneMappingExposure: 1.12,
      fallbackVariant: 'kinetix',
    });
    if (!renderer) {
      loadCbRef.current?.(100);
      return mountAmbient2DFallback(el, 'kinetix');
    }

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(35, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 40);
    camera.position.set(0.5, 1.1, 5.2);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x2a2d38, 0.72);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf0, 2.0);
    key.position.set(3.5, 5.5, 4.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 18;
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -3;
    scene.add(key);

    const accentSpot = new THREE.PointLight(new THREE.Color(variantRef.current.accent), 3.4, 14);
    accentSpot.position.set(-2.8, 1.1, 2.2);
    scene.add(accentSpot);
    accentSpotRef.current = accentSpot;

    const rim = new THREE.DirectionalLight(0xdbeafe, 1.35);
    rim.position.set(-3.8, 2.2, -3.5);
    scene.add(rim);

    // Subtle Shadow Catcher Pedestal Floor
    const shadowCatcher = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ opacity: 0.24 })
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = -0.62;
    shadowCatcher.receiveShadow = true;
    scene.add(shadowCatcher);

    // Sculpted minimal turntable base ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff4d00,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const studioRing = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.22, 80), ringMat);
    studioRing.rotation.x = -Math.PI / 2;
    studioRing.position.y = -0.618;
    scene.add(studioRing);

    const shoeRoot = new THREE.Group();
    scene.add(shoeRoot);

    let isDisposed = false;
    const loader = new GLTFLoader();
    loader.load(
      '../models/MaterialsVariantsShoe.glb',
      async (gltf) => {
        if (isDisposed) return;
        gltfRef.current = gltf;

        fitModelToStage(gltf.scene, 2.8, -0.58);
        gltf.scene.rotation.y = -0.22;
        gltf.scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });

        await applyGltfVariant(gltf, variantRef.current.variantIndex);
        if (isDisposed) return;

        shoeRoot.add(gltf.scene);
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
    const camTarget = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const p = progressRef.current;
      const reduce = reducedRef.current;
      const isMobile = el.clientWidth < 768;

      const tMacro = smoothstep(0.24, 0.56, p);
      const tStudio = smoothstep(0.62, 0.92, p);

      const floatY = reduce ? 0 : Math.sin(elapsed * 1.45) * 0.04;
      shoeRoot.position.y = floatY;

      const desiredYaw =
        (reduce ? 0.25 : 0.25 + Math.sin(elapsed * 0.42) * 0.16) +
        tMacro * 1.65 +
        tStudio * 0.85 +
        yawRef.current;
      shoeRoot.rotation.y += (desiredYaw - shoeRoot.rotation.y) * Math.min(1, dt * 8);
      shoeRoot.rotation.z = THREE.MathUtils.lerp(shoeRoot.rotation.z, tMacro * (1 - tStudio) * 0.14, Math.min(1, dt * 6));

      ringMat.color.set(variantRef.current.accent);

      // Clean responsive framing: portrait mobile pushes shoe cleanly into open vertical half
      const distBoost = isMobile ? 1.24 : 1.0;
      if (p < 0.26) {
        camTarget.set(isMobile ? 0.15 : -0.65, isMobile ? 0.92 : 0.72, 4.75 * distBoost);
        lookTarget.set(isMobile ? 0 : -0.45, isMobile ? 0.28 : 0.02, 0);
      } else if (p < 0.62) {
        const mix = tMacro;
        camTarget.set(
          THREE.MathUtils.lerp(0.2, 2.2 * distBoost, mix),
          THREE.MathUtils.lerp(0.85, 0.52, mix),
          THREE.MathUtils.lerp(4.6 * distBoost, 2.95 * distBoost, mix)
        );
        lookTarget.set(isMobile ? 0 : 0.35 * mix, isMobile ? -0.1 : 0.06, 0);
      } else {
        const mix = tStudio;
        camTarget.set(
          THREE.MathUtils.lerp(2.0, isMobile ? 0.2 : 1.45, mix),
          THREE.MathUtils.lerp(0.6, isMobile ? 1.05 : 0.85, mix),
          THREE.MathUtils.lerp(3.1 * distBoost, 4.55 * distBoost, mix)
        );
        lookTarget.set(isMobile ? 0 : 0.62 * mix, isMobile ? -0.25 : 0.05, 0);
      }

      camera.position.lerp(camTarget, Math.min(1, dt * 4.5));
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

  return <div ref={containerRef} className="fixed inset-0 z-0" aria-hidden="true" />;
};
