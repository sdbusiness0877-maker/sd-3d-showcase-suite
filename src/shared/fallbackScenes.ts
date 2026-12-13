export type FallbackVariant = 'hub' | 'lumina' | 'vanguard' | 'solstice' | 'aegis' | 'kinetix';

const imageCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();

function resolveRefUrl(filename: string): string {
  if (typeof window === 'undefined') return `./refs/${filename}`;
  const isSubsite = /\/(lumina-grid|vanguard-motors|solstice-atelier|aegis-vault|kinetix-footwear)(\/|$)/.test(
    window.location.pathname
  );
  return `${isSubsite ? '../refs/' : './refs/'}${filename}`;
}

function getCachedRefImage(filename: string, onReady?: () => void): HTMLImageElement | null {
  const url = resolveRefUrl(filename);
  const existing = imageCache.get(url);
  if (existing && existing !== 'loading' && existing !== 'error') {
    return existing;
  }
  if (existing === 'loading' || existing === 'error') {
    return null;
  }
  imageCache.set(url, 'loading');
  const img = new Image();
  img.onload = () => {
    imageCache.set(url, img);
    onReady?.();
  };
  img.onerror = () => {
    imageCache.set(url, 'error');
  };
  img.src = url;
  return null;
}

function drawVignettedCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  bgHex: string
): void {
  const iw = img.naturalWidth || 1;
  const ih = img.naturalHeight || 1;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) * 0.5;
  const sy = (ih - sh) * 0.5;

  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

  // Soft perimeter fade into studio background
  const hFade = ctx.createLinearGradient(dx, 0, dx + dw, 0);
  hFade.addColorStop(0, bgHex);
  hFade.addColorStop(0.22, 'transparent');
  hFade.addColorStop(0.88, 'transparent');
  hFade.addColorStop(1, bgHex);
  ctx.fillStyle = hFade;
  ctx.fillRect(dx, dy, dw, dh);

  const vFade = ctx.createLinearGradient(0, dy, 0, dy + dh);
  vFade.addColorStop(0, bgHex);
  vFade.addColorStop(0.2, 'transparent');
  vFade.addColorStop(0.85, 'transparent');
  vFade.addColorStop(1, bgHex);
  ctx.fillStyle = vFade;
  ctx.fillRect(dx, dy, dw, dh);
  ctx.restore();
}

function drawHub(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#07080d';
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createRadialGradient(w * 0.72, h * 0.38, 20, w * 0.72, h * 0.38, Math.max(w, h) * 0.55);
  g.addColorStop(0, 'rgba(231, 189, 100, 0.22)');
  g.addColorStop(0.5, 'rgba(123, 140, 222, 0.10)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.74;
  const cy = h * 0.4;
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 8;
    const r = 28 + i * 1.65;
    const x = cx + Math.cos(a) * r * 1.15;
    const y = cy + Math.sin(a) * r * 0.55;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(231, 189, 100, 0.75)' : i % 3 === 1 ? 'rgba(123, 140, 222, 0.65)' : 'rgba(52, 211, 153, 0.6)';
    ctx.beginPath();
    ctx.arc(x, y, 1.8 + (i % 4) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLumina(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#0e0904';
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createRadialGradient(w * 0.76, h * 0.5, 10, w * 0.65, h * 0.5, w * 0.52);
  g.addColorStop(0, 'rgba(247, 230, 196, 0.26)');
  g.addColorStop(0.5, 'rgba(231, 189, 100, 0.10)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const ox = w * 0.96;
  const oy = h * 0.46;
  for (let i = 0; i < 64; i++) {
    const t = i / 63 - 0.5;
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(247, 230, 196, 0.55)' : 'rgba(231, 189, 100, 0.28)';
    ctx.lineWidth = i % 5 === 0 ? 1.5 : 0.9;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    const cp1x = w * 0.65;
    const cp1y = oy + t * h * 0.35;
    const ex = w * (0.36 + Math.sin(i * 1.7) * 0.03);
    const ey = oy + t * h * 0.78 + Math.cos(i) * 14;
    ctx.quadraticCurveTo(cp1x, cp1y, ex, ey);
    ctx.stroke();

    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(247, 230, 196, 0.85)';
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawVanguard(ctx: CanvasRenderingContext2D, w: number, h: number, onReady?: () => void): void {
  const bg = '#08090c';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const isDesktop = w >= 768;
  const g = ctx.createRadialGradient(
    isDesktop ? w * 0.66 : w * 0.5,
    isDesktop ? h * 0.55 : h * 0.72,
    20,
    isDesktop ? w * 0.66 : w * 0.5,
    isDesktop ? h * 0.55 : h * 0.72,
    Math.max(w, h) * 0.5
  );
  g.addColorStop(0, 'rgba(217, 43, 58, 0.22)');
  g.addColorStop(0.55, 'rgba(30, 41, 59, 0.14)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const img = getCachedRefImage('car-concept.jpg', onReady);
  if (img) {
    if (isDesktop) {
      drawVignettedCoverImage(ctx, img, w * 0.24, h * 0.08, w * 0.76, h * 0.88, bg);
    } else {
      drawVignettedCoverImage(ctx, img, 0, h * 0.44, w, h * 0.52, bg);
    }
    return;
  }

  // Minimal studio key-light horizon arc while reference image decodes
  const fy = isDesktop ? h * 0.74 : h * 0.78;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(w * 0.15, fy);
  ctx.quadraticCurveTo(w * 0.55, fy - 42, w * 0.92, fy);
  ctx.stroke();
}

function drawSolstice(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#ede3d8';
  ctx.fillRect(0, 0, w, h);

  const isDesktop = w >= 768;
  const sunX = isDesktop ? w * 0.64 : w * 0.5;
  const sunY = isDesktop ? h * 0.36 : h * 0.62;

  const g = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, Math.max(w, h) * 0.52);
  g.addColorStop(0, 'rgba(255, 224, 184, 0.72)');
  g.addColorStop(0.45, 'rgba(192, 122, 88, 0.18)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Mediterranean ocean shimmer plane
  const hy = isDesktop ? h * 0.68 : h * 0.74;
  const seaGrad = ctx.createLinearGradient(0, hy, 0, h);
  seaGrad.addColorStop(0, 'rgba(58, 90, 96, 0.26)');
  seaGrad.addColorStop(1, 'rgba(42, 69, 75, 0.42)');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, hy, w, h - hy);

  // Subtle sunlit water ripples
  ctx.strokeStyle = 'rgba(255, 244, 226, 0.38)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const ry = hy + 8 + i * ((h - hy) / 15);
    const rw = w * (0.28 - i * 0.012);
    ctx.beginPath();
    ctx.moveTo(sunX - rw, ry);
    ctx.lineTo(sunX + rw, ry);
    ctx.stroke();
  }

  // Architectural perspective pavilion rendered purely via tone & soft cast shadow (zero ink outlines)
  const cx = isDesktop ? w * 0.62 : w * 0.5;
  const cy = isDesktop ? h * 0.65 : h * 0.72;
  const sc = Math.min(w, h) * (isDesktop ? 0.0033 : 0.0029);

  // Soft cast shadow on plinth
  ctx.fillStyle = 'rgba(44, 34, 28, 0.14)';
  ctx.beginPath();
  ctx.ellipse(cx + 12 * sc, cy + 20 * sc, 165 * sc, 22 * sc, 0, 0, Math.PI * 2);
  ctx.fill();

  // Basalt stone plinth
  ctx.fillStyle = '#3a4a4f';
  ctx.fillRect(cx - 156 * sc, cy + 4 * sc, 312 * sc, 18 * sc);

  // Travertine podium
  ctx.fillStyle = '#e7dccf';
  ctx.fillRect(cx - 142 * sc, cy - 10 * sc, 284 * sc, 14 * sc);

  // Warm recessed glazing & terracotta wing
  ctx.fillStyle = '#be7756';
  ctx.fillRect(cx - 112 * sc, cy - 78 * sc, 128 * sc, 68 * sc);
  ctx.fillStyle = 'rgba(130, 170, 178, 0.52)';
  ctx.fillRect(cx + 16 * sc, cy - 78 * sc, 108 * sc, 68 * sc);

  // Timber brise-soleil rhythm
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = '#6f4b32';
    ctx.fillRect(cx - 106 * sc + i * 13 * sc, cy - 78 * sc, 3.2 * sc, 68 * sc);
  }

  // Sharp cantilevered flat roof slab with underside shadow
  ctx.fillStyle = '#d3c4b4';
  ctx.fillRect(cx - 150 * sc, cy - 82 * sc, 300 * sc, 5 * sc);
  ctx.fillStyle = '#efe6dc';
  ctx.fillRect(cx - 154 * sc, cy - 92 * sc, 308 * sc, 11 * sc);
}

function drawAegis(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#070812';
  ctx.fillRect(0, 0, w, h);

  const isDesktop = w >= 768;
  const cx = isDesktop ? w * 0.68 : w * 0.5;
  const cy = isDesktop ? h * 0.5 : h * 0.34;
  const rBase = Math.min(w, h) * (isDesktop ? 0.36 : 0.28);

  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rBase * 1.65);
  g.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
  g.addColorStop(0.5, 'rgba(52, 211, 153, 0.12)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Sculpted obsidian-indigo topographic surface waves (mimics vertex displacement GLSL canopy)
  const waveBaseY = isDesktop ? h * 0.58 : h * 0.38;
  for (let row = 0; row < 28; row++) {
    const t = row / 27;
    ctx.strokeStyle = `rgba(${105 + Math.round(t * 45)}, ${128 + Math.round(t * 60)}, 240, ${0.08 + (1 - Math.abs(t - 0.5) * 2) * 0.22})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const nx = (x - cx) / Math.max(w * 0.35, 1);
      const disp = Math.sin(nx * 2.8 + t * 4.2) * 24 + Math.cos(nx * 1.4 - t * 2.5) * 16;
      const y = waveBaseY + (t - 0.5) * (isDesktop ? 220 : 120) + disp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Clean faceted crystal prism core (no clipart ring stacks)
  const pr = rBase * 0.36;
  const prismGrad = ctx.createLinearGradient(cx - pr, cy - pr, cx + pr, cy + pr);
  prismGrad.addColorStop(0, 'rgba(224, 231, 255, 0.42)');
  prismGrad.addColorStop(0.5, 'rgba(123, 140, 222, 0.24)');
  prismGrad.addColorStop(1, 'rgba(52, 211, 153, 0.26)');

  ctx.fillStyle = prismGrad;
  ctx.beginPath();
  ctx.moveTo(cx, cy - pr);
  ctx.lineTo(cx + pr * 0.82, cy - pr * 0.15);
  ctx.lineTo(cx + pr * 0.45, cy + pr * 0.88);
  ctx.lineTo(cx - pr * 0.45, cy + pr * 0.88);
  ctx.lineTo(cx - pr * 0.82, cy - pr * 0.15);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Crisp inner refraction ridge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(cx, cy - pr);
  ctx.lineTo(cx, cy + pr * 0.88);
  ctx.moveTo(cx - pr * 0.82, cy - pr * 0.15);
  ctx.lineTo(cx + pr * 0.82, cy - pr * 0.15);
  ctx.stroke();
}

function drawKinetix(ctx: CanvasRenderingContext2D, w: number, h: number, onReady?: () => void): void {
  const bg = '#f4f4f0';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const isDesktop = w >= 768;
  const g = ctx.createRadialGradient(
    isDesktop ? w * 0.68 : w * 0.5,
    isDesktop ? h * 0.52 : h * 0.72,
    20,
    isDesktop ? w * 0.68 : w * 0.5,
    isDesktop ? h * 0.52 : h * 0.72,
    Math.max(w, h) * 0.48
  );
  g.addColorStop(0, 'rgba(255, 77, 0, 0.12)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const img = getCachedRefImage('shoe-variants.png', onReady);
  if (img) {
    if (isDesktop) {
      drawVignettedCoverImage(ctx, img, w * 0.36, h * 0.12, w * 0.6, h * 0.76, bg);
    } else {
      drawVignettedCoverImage(ctx, img, w * 0.06, h * 0.52, w * 0.88, h * 0.4, bg);
    }
    return;
  }

  // Clean subtle pedestal shadow while reference PNG decodes
  const cx = isDesktop ? w * 0.68 : w * 0.5;
  const cy = isDesktop ? h * 0.66 : h * 0.76;
  ctx.fillStyle = 'rgba(17, 17, 17, 0.08)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.min(w, h) * 0.24, Math.min(w, h) * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFallbackScene(
  variant: FallbackVariant,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  onReady?: () => void
): void {
  switch (variant) {
    case 'hub':
      return drawHub(ctx, w, h);
    case 'lumina':
      return drawLumina(ctx, w, h);
    case 'vanguard':
      return drawVanguard(ctx, w, h, onReady);
    case 'solstice':
      return drawSolstice(ctx, w, h);
    case 'aegis':
      return drawAegis(ctx, w, h);
    case 'kinetix':
      return drawKinetix(ctx, w, h, onReady);
  }
}
