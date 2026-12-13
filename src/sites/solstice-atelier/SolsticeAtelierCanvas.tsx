import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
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
    scene.fog = new THREE.FogExp2(0xede3d8, 0.028);

    const isMobile = el.clientWidth < 768;
    const camera = new THREE.PerspectiveCamera(
      38,
      el.clientWidth / Math.max(1, el.clientHeight),
      0.1,
      120
    );
    camera.position.set(isMobile ? 12.8 : 9.5, isMobile ? 8.2 : 6.5, isMobile ? 14.2 : 10.5);

    // Studio sky environment for architectural reflections (envRT.dispose() in cleanup)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xfff5e8, 0x3a5a60, 0.75);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xffdfb8, 2.6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 50;
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0008;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const warmInterior = new THREE.PointLight(0xffb36b, 5.2, 14);
    warmInterior.position.set(0, 1.4, 0.2);
    scene.add(warmInterior);

    const courtyardUplight = new THREE.SpotLight(0xffc890, 3.8, 8, Math.PI / 5, 0.35, 1.2);
    courtyardUplight.position.set(-2.9, 0.15, 1.65);
    courtyardUplight.target.position.set(-2.9, 2.2, 1.65);
    courtyardUplight.castShadow = true;
    courtyardUplight.shadow.mapSize.set(512, 512);
    scene.add(courtyardUplight);
    scene.add(courtyardUplight.target);

    const root = new THREE.Group();
    scene.add(root);

    // Materials with environment response
    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x3a4a4f,
      roughness: 0.88,
      metalness: 0.04,
      envMapIntensity: 0.6,
    });
    const travertineMat = new THREE.MeshStandardMaterial({
      color: 0xe4d7c8,
      roughness: 0.62,
      metalness: 0.03,
      envMapIntensity: 0.85,
    });
    const travertineStepMat = new THREE.MeshStandardMaterial({
      color: 0xddd0c0,
      roughness: 0.58,
      metalness: 0.03,
      envMapIntensity: 0.9,
    });
    const terracottaMat = new THREE.MeshStandardMaterial({
      color: 0xc07a58,
      roughness: 0.52,
      metalness: 0.04,
      envMapIntensity: 0.55,
    });
    const timberMat = new THREE.MeshStandardMaterial({
      color: 0x6f4b32,
      roughness: 0.7,
      metalness: 0.03,
      envMapIntensity: 0.45,
    });
    const darkFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.32,
      metalness: 0.48,
      envMapIntensity: 0.8,
    });
    const roofTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd4c4b0,
      roughness: 0.45,
      metalness: 0.06,
      envMapIntensity: 1.0,
    });
    const mullionMat = new THREE.MeshStandardMaterial({
      color: 0x2a2623,
      roughness: 0.28,
      metalness: 0.52,
      envMapIntensity: 1.1,
    });

    // Architectural glazing reflecting ambient studio sky light
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xa3c2c7,
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      metalness: 0.08,
      transmission: 0.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.4,
    });

    // Infinity pool water surface shimmer (MeshPhysicalMaterial clearcoat 1.0)
    const poolMat = new THREE.MeshPhysicalMaterial({
      color: 0x8fb3b9,
      transparent: true,
      opacity: 0.6,
      roughness: 0.07,
      metalness: 0.1,
      transmission: 0.45,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.4,
    });

    // Animated GLSL ocean shader (horizon) reacting to solar elevation & azimuth
    const oceanUniforms = {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.7, 0.7, 0.1).normalize() },
      uDuskFactor: { value: 0 },
      uCameraPos: { value: new THREE.Vector3() },
    };

    const oceanVertexShader = /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float swell = sin(pos.x * 0.18 + uTime * 0.65) * 0.12 + sin(pos.z * 0.14 - uTime * 0.5) * 0.09;
        float chop = sin(pos.x * 0.45 + uTime * 1.1) * 0.025;
        pos.y += swell + chop;
        vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const oceanFragmentShader = /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uDuskFactor;
      uniform vec3 uCameraPos;
      const vec3 deepColor = vec3(0.18, 0.28, 0.32);
      const vec3 shallowColor = vec3(0.26, 0.42, 0.48);
      const vec3 foamColor = vec3(0.98, 0.96, 0.92);
      const vec3 duskWater = vec3(0.12, 0.10, 0.09);
      const vec3 duskShallow = vec3(0.18, 0.14, 0.12);
      vec3 getWaterColor(float depth) {
        vec3 base = mix(deepColor, shallowColor, smoothstep(8.0, 2.0, depth));
        return mix(base, mix(duskWater, duskShallow, smoothstep(8.0, 2.0, depth)), uDuskFactor);
      }
      float fresnel(vec3 viewDir, vec3 normal, float power) {
        return pow(1.0 - max(0.0, dot(viewDir, normal)), power);
      }
      void main() {
        float depth = 12.0 + vWorldPos.y * 2.0;
        vec3 viewDir = normalize(uCameraPos - vWorldPos);
        float f = fresnel(viewDir, vNormal, 4.2);
        float fRim = fresnel(viewDir, vNormal, 1.8);
        float sparkle = smoothstep(0.92, 1.0, f) * (1.0 - uDuskFactor * 0.7);
        float foam = smoothstep(0.88, 1.0, fRim) * 0.35;
        vec3 waterColor = getWaterColor(depth);
        vec3 sunReflect = vec3(1.0, 0.92, 0.78) * pow(max(0.0, dot(reflect(-uSunDir, vNormal), viewDir)), 32.0) * (1.0 - uDuskFactor);
        vec3 color = mix(waterColor, foamColor, foam) + sunReflect * 1.8 + vec3(sparkle * 0.6);
        color = mix(color, vec3(0.02), uDuskFactor * 0.4);
        float alpha = mix(0.92, 0.65, uDuskFactor);
        gl_FragColor = vec4(color, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `;

    const oceanMat = new THREE.ShaderMaterial({
      uniforms: oceanUniforms,
      vertexShader: oceanVertexShader,
      fragmentShader: oceanFragmentShader,
      transparent: true,
      fog: true,
    });

    // Group 1: Layered Basalt Cliff Base, Pool Terrace & Travertine Step Risers
    const foundationGroup = new THREE.Group();
    const cliffLayers = [
      { w: 12.0, h: 0.8, d: 10.0, y: -1.5, x: 0 },
      { w: 9.6, h: 0.7, d: 8.0, y: -0.8, x: -0.3 },
      { w: 8.0, h: 0.4, d: 6.2, y: -0.25, x: -0.15 },
    ];
    cliffLayers.forEach((c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(c.w, c.h, c.d), basaltMat);
      m.position.set(c.x, c.y, 0);
      m.receiveShadow = true;
      m.castShadow = true;
      foundationGroup.add(m);
    });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.28, 5.8), travertineMat);
    deck.position.set(0, 0.08, 0);
    deck.receiveShadow = true;
    deck.castShadow = true;
    foundationGroup.add(deck);

    const stepCount = 4;
    const stepDepth = 0.55;
    const stepHeight = 0.18;
    for (let i = 0; i < stepCount; i++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, stepHeight, stepDepth),
        travertineStepMat
      );
      step.position.set(1.8 + i * 0.55, 0.3 + i * stepHeight, 1.1 - i * stepDepth);
      step.receiveShadow = true;
      step.castShadow = true;
      foundationGroup.add(step);
    }

    // Infinity reflection pool (MeshPhysicalMaterial clearcoat 1.0 shimmer)
    const pool = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 2.5), poolMat);
    pool.position.set(1.9, 0.16, 1.45);
    pool.receiveShadow = true;
    foundationGroup.add(pool);

    const poolTrim = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.06, 2.7), roofTrimMat);
    poolTrim.position.set(1.9, 0.26, 1.45);
    poolTrim.castShadow = true;
    foundationGroup.add(poolTrim);

    root.add(foundationGroup);

    // Group 2: Terracotta Spine, Columns & Cantilevered Roof with Fascia Trim
    const structureGroup = new THREE.Group();
    const featureWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.3, 0.32), terracottaMat);
    featureWall.position.set(-0.6, 1.3, -1.7);
    featureWall.castShadow = true;
    featureWall.receiveShadow = true;
    structureGroup.add(featureWall);

    [
      [-2.7, -1.35],
      [1.5, -1.35],
      [-2.7, 1.2],
      [0.5, 1.2],
    ].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.3, 0.2), darkFrameMat);
      col.position.set(cx, 1.3, cz);
      col.castShadow = true;
      structureGroup.add(col);
    });

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 4.6), travertineMat);
    roofSlab.position.set(0.4, 2.58, -0.2);
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    structureGroup.add(roofSlab);

    const fasciaTrim = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.08, 0.12), roofTrimMat);
    fasciaTrim.position.set(0.4, 2.42, 2.18);
    fasciaTrim.castShadow = true;
    structureGroup.add(fasciaTrim);

    const fasciaSide = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 4.72), roofTrimMat);
    fasciaSide.position.set(-3.38, 2.42, -0.2);
    fasciaSide.castShadow = true;
    structureGroup.add(fasciaSide);
    const fasciaSide2 = fasciaSide.clone();
    fasciaSide2.position.set(4.18, 2.42, -0.2);
    fasciaSide2.castShadow = true;
    structureGroup.add(fasciaSide2);

    // Rhythmic timber brise-soleil
    const louverGroup = new THREE.Group();
    for (let i = 0; i < 16; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.2, 0.3), timberMat);
      fin.position.set(-2.6 + i * 0.27, 1.3, 1.25);
      fin.rotation.y = 0.26;
      fin.castShadow = true;
      louverGroup.add(fin);
    }
    structureGroup.add(louverGroup);
    root.add(structureGroup);

    // Group 3: Curtain Glazing with Slender Mullions & Courtyard Elements
    const glazingGroup = new THREE.Group();
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.15, 0.05), glassMat);
    glassFront.position.set(-0.6, 1.3, 0.35);
    glazingGroup.add(glassFront);

    const mullionCount = 5;
    for (let i = 0; i <= mullionCount; i++) {
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 2.15, 0.07),
        mullionMat
      );
      mullion.position.set(-2.6 + i * (4.2 / mullionCount), 1.3, 0.38);
      mullion.castShadow = true;
      glazingGroup.add(mullion);
    }

    const glassSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.15, 2.7), glassMat);
    glassSide.position.set(1.5, 1.3, -0.4);
    glazingGroup.add(glassSide);

    for (let i = 0; i <= 2; i++) {
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.025, 2.7),
        mullionMat
      );
      mullion.position.set(1.53, 0.5 + i * 0.85, -0.4);
      mullion.castShadow = true;
      glazingGroup.add(mullion);
    }

    const monolith = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.7, 16), terracottaMat);
    monolith.position.set(-3.1, 1.0, 1.85);
    monolith.castShadow = true;
    glazingGroup.add(monolith);

    for (let i = 0; i < 3; i++) {
      const cypress = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 1.4, 8),
        new THREE.MeshStandardMaterial({ color: 0x1a2a1a, roughness: 0.85, metalness: 0.02 })
      );
      cypress.position.set(-3.5 + i * 0.55, 0.85, 2.3 + i * 0.15);
      cypress.castShadow = true;
      glazingGroup.add(cypress);
    }
    root.add(glazingGroup);

    // Animated ocean horizon (GLSL ShaderMaterial)
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -1.85;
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

      // Helidon sunlight from interactive rig
      const elev = Math.max(-0.15, elevRef.current);
      const azim = azimRef.current;
      const sunDist = 18;
      sunLight.position.set(
        Math.cos(azim) * Math.cos(elev) * sunDist,
        Math.max(2.0, Math.sin(elev) * sunDist + 4),
        Math.sin(azim) * Math.cos(elev) * sunDist
      );

      oceanUniforms.uTime.value = t;
      oceanUniforms.uSunDir.value.set(
        Math.cos(azim) * Math.cos(elev),
        Math.sin(elev),
        Math.sin(azim) * Math.cos(elev)
      ).normalize();
      oceanUniforms.uCameraPos.value.copy(camera.position);

      const duskFactor = Math.max(0, Math.min(1, (0.35 - elevRef.current) / 0.5));
      oceanUniforms.uDuskFactor.value = duskFactor;
      bgCurr.copy(sandBg).lerp(duskBg, duskFactor * 0.65);
      (scene.background as THREE.Color).copy(bgCurr);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(bgCurr);
      }
      sunLight.intensity = 2.8 - duskFactor * 1.3;
      warmInterior.intensity = 3.5 + duskFactor * 6.0;
      courtyardUplight.intensity = 2.8 + duskFactor * 4.5;

      const fRise = reducedRef.current ? 1 : smoothstep(0.0, 0.24, s);
      const sRise = reducedRef.current ? 1 : smoothstep(0.18, 0.48, s);
      const gRise = reducedRef.current ? 1 : smoothstep(0.45, 0.72, s);

      foundationGroup.position.y = (1 - fRise) * -1.6;
      structureGroup.position.y = (1 - sRise) * 3.2;
      glazingGroup.position.y = (1 - gRise) * 2.0;
      glazingGroup.visible = gRise > 0.05;

      const orbitAngle = 0.65 + s * Math.PI * 1.55 + Math.sin(t * 0.18) * 0.035;
      const radius = isMobile
        ? (14.2 - Math.sin(s * Math.PI) * 4.0) * 1.22
        : 11.5 - Math.sin(s * Math.PI) * 3.8;
      const camY = isMobile
        ? 7.2 - smoothstep(0.4, 0.78, s) * 4.0 + smoothstep(0.78, 1.0, s) * 2.0
        : 5.6 - smoothstep(0.4, 0.78, s) * 3.4 + smoothstep(0.78, 1.0, s) * 1.8;

      camera.position.set(Math.cos(orbitAngle) * radius, camY, Math.sin(orbitAngle) * radius);
      camera.lookAt(0, isMobile ? 1.45 : 0.75, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      basaltMat.dispose();
      travertineMat.dispose();
      travertineStepMat.dispose();
      terracottaMat.dispose();
      timberMat.dispose();
      darkFrameMat.dispose();
      roofTrimMat.dispose();
      mullionMat.dispose();
      glassMat.dispose();
      poolMat.dispose();
      oceanMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />;
};
