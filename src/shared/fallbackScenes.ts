export type FallbackVariant = 'hub' | 'lumina' | 'vanguard' | 'solstice' | 'aegis' | 'kinetix';

function drawHub(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#07080d';
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createRadialGradient(w * 0.72, h * 0.38, 20, w * 0.72, h * 0.38, Math.max(w, h) * 0.55);
  g.addColorStop(0, 'rgba(231, 189, 100, 0.22)');
  g.addColorStop(0.5, 'rgba(123, 140, 222, 0.10)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Orbital constellation wave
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

  // Sculpted glowing gold energy fibres sweeping from right horizon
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

function drawVanguard(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#08090c';
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createRadialGradient(w * 0.68, h * 0.58, 20, w * 0.68, h * 0.58, w * 0.45);
  g.addColorStop(0, 'rgba(217, 43, 58, 0.26)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Floor horizon perspective lines
  const fy = h * 0.72;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.66 + i * 28, fy - 40);
    ctx.lineTo(w * 0.66 + i * 110, h);
    ctx.stroke();
  }

  // Sleek aerodynamic coupe wireframe + glowing crimson airflow ribbons
  const cx = w * 0.66;
  const cy = h * 0.6;
  const sc = Math.min(w, h) * 0.0036;

  // Airflow streamlines
  [-24, -10, 4].forEach((off, idx) => {
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.42 - idx * 0.08})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 175 * sc, cy + (10 + off) * sc);
    ctx.bezierCurveTo(cx - 80 * sc, cy - (75 - off) * sc, cx + 60 * sc, cy - (85 - off) * sc, cx + 185 * sc, cy - (25 - off) * sc);
    ctx.stroke();
  });

  // Coupe body silhouette
  ctx.fillStyle = 'rgba(217, 43, 58, 0.22)';
  ctx.strokeStyle = '#d92b3a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 145 * sc, cy + 28 * sc);
  ctx.lineTo(cx - 135 * sc, cy - 2 * sc);
  ctx.quadraticCurveTo(cx - 70 * sc, cy - 26 * sc, cx - 20 * sc, cy - 54 * sc);
  ctx.quadraticCurveTo(cx + 35 * sc, cy - 58 * sc, cx + 115 * sc, cy - 18 * sc);
  ctx.lineTo(cx + 148 * sc, cy - 10 * sc);
  ctx.lineTo(cx + 142 * sc, cy + 28 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wheels + glowing brake calipers
  [-86, 84].forEach((wx) => {
    const x = cx + wx * sc;
    const y = cy + 28 * sc;
    ctx.fillStyle = '#0c0d12';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 24 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d92b3a';
    ctx.beginPath();
    ctx.arc(x, y, 12 * sc, -0.5, 1.4);
    ctx.stroke();
  });
}

function drawSolstice(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#ede3d8';
  ctx.fillRect(0, 0, w, h);

  // Warm sun wash
  const g = ctx.createRadialGradient(w * 0.5, h * 0.56, 30, w * 0.5, h * 0.56, w * 0.48);
  g.addColorStop(0, 'rgba(192, 122, 88, 0.24)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Ocean horizon band
  const hy = h * 0.72;
  ctx.fillStyle = 'rgba(58, 90, 96, 0.18)';
  ctx.fillRect(0, hy, w, h - hy);

  // Isometric cantilevered travertine pavilion & basalt cliff slabs
  const cx = w * 0.44;
  const cy = h * 0.67;
  const sc = Math.min(w, h) * 0.0034;

  // Basalt terrace plinth
  ctx.fillStyle = '#3a4a4f';
  ctx.fillRect(cx - 170 * sc, cy + 16 * sc, 340 * sc, 24 * sc);
  ctx.fillStyle = '#e4d7c8';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 1.5;
  ctx.fillRect(cx - 150 * sc, cy - 2 * sc, 300 * sc, 18 * sc);
  ctx.strokeRect(cx - 150 * sc, cy - 2 * sc, 300 * sc, 18 * sc);

  // Terracotta feature core & timber louver colonnade
  ctx.fillStyle = '#c07a58';
  ctx.fillRect(cx - 115 * sc, cy - 76 * sc, 165 * sc, 74 * sc);
  ctx.fillStyle = 'rgba(163, 194, 199, 0.55)';
  ctx.fillRect(cx + 15 * sc, cy - 76 * sc, 95 * sc, 74 * sc);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = '#6f4b32';
    ctx.fillRect(cx - 110 * sc + i * 18 * sc, cy - 76 * sc, 4 * sc, 74 * sc);
  }

  // Cantilevered upper slab
  ctx.fillStyle = '#e4d7c8';
  ctx.fillRect(cx - 140 * sc, cy - 92 * sc, 290 * sc, 16 * sc);
  ctx.strokeRect(cx - 140 * sc, cy - 92 * sc, 290 * sc, 16 * sc);

  // Infinity reflection pool plane
  ctx.fillStyle = '#3a5a60';
  ctx.fillRect(cx + 10 * sc, cy - 2 * sc, 145 * sc, 10 * sc);
}

function drawAegis(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#090a14';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.72;
  const cy = h * 0.5;
  const rBase = Math.min(w, h) * 0.34;

  const g = ctx.createRadialGradient(cx, cy, 15, cx, cy, rBase * 1.4);
  g.addColorStop(0, 'rgba(123, 140, 222, 0.34)');
  g.addColorStop(0.55, 'rgba(52, 211, 153, 0.14)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Three concentric tilted orbital cryptographic rings
  [
    { rx: 1.0, ry: 0.44, rot: -0.38, col: 'rgba(123, 140, 222, 0.7)' },
    { rx: 0.82, ry: 0.36, rot: 0.48, col: 'rgba(52, 211, 153, 0.65)' },
    { rx: 0.64, ry: 0.28, rot: -0.12, col: 'rgba(167, 139, 250, 0.7)' },
  ].forEach((ring) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ring.rot);
    ctx.strokeStyle = ring.col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rBase * ring.rx, rBase * ring.ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Faceted central ceramic prism
  const pr = rBase * 0.32;
  ctx.fillStyle = 'rgba(239, 242, 250, 0.18)';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - pr);
  ctx.lineTo(cx + pr * 0.85, cy);
  ctx.lineTo(cx, cy + pr);
  ctx.lineTo(cx - pr * 0.85, cy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawKinetix(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.68;
  const cy = h * 0.52;
  const sc = Math.min(w, h) * 0.0036;

  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.4);
  g.addColorStop(0, 'rgba(255, 77, 0, 0.16)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Exploded 4-layer kinetic sneaker architecture diagram
  // 1. Outsole
  ctx.fillStyle = '#18181b';
  ctx.fillRect(cx - 115 * sc, cy + 56 * sc, 230 * sc, 18 * sc);
  // 2. Carbon Torsion Plate
  ctx.fillStyle = '#ff4d00';
  ctx.beginPath();
  ctx.moveTo(cx - 105 * sc, cy + 30 * sc);
  ctx.quadraticCurveTo(cx, cy + 12 * sc, cx + 108 * sc, cy + 28 * sc);
  ctx.lineTo(cx + 108 * sc, cy + 37 * sc);
  ctx.quadraticCurveTo(cx, cy + 21 * sc, cx - 105 * sc, cy + 39 * sc);
  ctx.closePath();
  ctx.fill();
  // 3. Cushion Core + Pods
  ctx.fillStyle = '#d4d4d8';
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.6;
  ctx.fillRect(cx - 110 * sc, cy - 8 * sc, 220 * sc, 24 * sc);
  ctx.strokeRect(cx - 110 * sc, cy - 8 * sc, 220 * sc, 24 * sc);
  // 4. Upper Shell
  ctx.fillStyle = '#e4e4e7';
  ctx.beginPath();
  ctx.moveTo(cx - 108 * sc, cy - 24 * sc);
  ctx.lineTo(cx + 105 * sc, cy - 24 * sc);
  ctx.quadraticCurveTo(cx + 85 * sc, cy - 52 * sc, cx + 15 * sc, cy - 66 * sc);
  ctx.quadraticCurveTo(cx - 45 * sc, cy - 95 * sc, cx - 88 * sc, cy - 80 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function drawFallbackScene(variant: FallbackVariant, ctx: CanvasRenderingContext2D, w: number, h: number): void {
  switch (variant) {
    case 'hub':
      return drawHub(ctx, w, h);
    case 'lumina':
      return drawLumina(ctx, w, h);
    case 'vanguard':
      return drawVanguard(ctx, w, h);
    case 'solstice':
      return drawSolstice(ctx, w, h);
    case 'aegis':
      return drawAegis(ctx, w, h);
    case 'kinetix':
      return drawKinetix(ctx, w, h);
  }
}
