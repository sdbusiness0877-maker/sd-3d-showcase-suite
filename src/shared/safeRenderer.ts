import * as THREE from 'three';
import { drawFallbackScene, type FallbackVariant } from './fallbackScenes';

const fallbackCleanupMap = new WeakMap<HTMLElement, () => void>();

/**
 * Safely creates a Three.js WebGLRenderer. Returns null on creation failure
 * and swaps cleanly to mountAmbient2DFallback if a runtime WebGL context loss occurs.
 */
export function createSafeWebGLRenderer(
  host: HTMLElement,
  options: {
    clearColor?: number;
    alpha?: boolean;
    shadows?: boolean;
    toneMappingExposure?: number;
    fallbackVariant?: FallbackVariant;
  } = {}
): THREE.WebGLRenderer | null {
  try {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: options.alpha ?? false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth, Math.max(1, host.clientHeight));
    if (!options.alpha && options.clearColor !== undefined) {
      renderer.setClearColor(options.clearColor, 1);
    }
    if (options.shadows) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    if (options.toneMappingExposure !== undefined) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = options.toneMappingExposure;
    }

    renderer.domElement.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
        try {
          renderer.dispose();
        } catch {
          // ignore disposal errors after context loss
        }
        if (options.fallbackVariant && !fallbackCleanupMap.has(host)) {
          const cleanup = mountAmbient2DFallback(host, options.fallbackVariant);
          fallbackCleanupMap.set(host, cleanup);
        }
      },
      { once: true }
    );

    host.appendChild(renderer.domElement);
    return renderer;
  } catch {
    return null;
  }
}

/**
 * Cleans up any fallback 2D canvas attached after runtime WebGL context loss.
 */
export function disposeHostFallback(host: HTMLElement): void {
  const cleanup = fallbackCleanupMap.get(host);
  if (cleanup) {
    cleanup();
    fallbackCleanupMap.delete(host);
  }
}

/**
 * Renders a studio-grade 2D fallback canvas when WebGL is disabled, unsupported, or lost.
 */
export function mountAmbient2DFallback(
  host: HTMLElement,
  variant: FallbackVariant
): () => void {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  host.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let disposed = false;

  const draw = () => {
    if (disposed || !ctx) return;
    const w = (canvas.width = Math.max(1, host.clientWidth));
    const h = (canvas.height = Math.max(1, host.clientHeight));
    drawFallbackScene(variant, ctx, w, h, draw);
  };

  draw();
  window.addEventListener('resize', draw);

  return () => {
    disposed = true;
    window.removeEventListener('resize', draw);
    if (canvas.parentNode === host) host.removeChild(canvas);
  };
}
