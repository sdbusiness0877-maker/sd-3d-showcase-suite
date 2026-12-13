import * as THREE from 'three';
import { drawFallbackScene, type FallbackVariant } from './fallbackScenes';

/**
 * Safely creates a Three.js WebGLRenderer. Returns null instead of throwing
 * so callers can degrade gracefully to an ambient 2D canvas without crashing React.
 */
export function createSafeWebGLRenderer(
  host: HTMLElement,
  options: { clearColor?: number; alpha?: boolean; shadows?: boolean; toneMappingExposure?: number } = {}
): THREE.WebGLRenderer | null {
  try {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: options.alpha ?? false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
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
    host.appendChild(renderer.domElement);
    return renderer;
  } catch {
    return null;
  }
}

/**
 * Renders a 3D-projected vector scene onto a 2D canvas when WebGL is disabled or headless.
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
  const draw = () => {
    const w = (canvas.width = Math.max(1, host.clientWidth));
    const h = (canvas.height = Math.max(1, host.clientHeight));
    if (ctx) drawFallbackScene(variant, ctx, w, h);
  };
  draw();
  window.addEventListener('resize', draw);

  return () => {
    window.removeEventListener('resize', draw);
    if (canvas.parentNode === host) host.removeChild(canvas);
  };
}
