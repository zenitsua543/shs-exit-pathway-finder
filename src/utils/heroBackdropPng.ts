/**
 * Generates and memoizes static, GPU-friendly PNG data URLs via offscreen HTML5
 * Canvas so rich astronomical cartography, engraved compass dials, starfields,
 * and nebula washes render as single composited <img> layers at 60 fps.
 */

let cachedSkyBackdropPng: string | null = null;
let cachedHeroDepthPng: string | null = null;

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function encodeCanvasDataUrl(canvas: HTMLCanvasElement): string | null {
  try {
    const webpUrl = canvas.toDataURL('image/webp', 0.9);
    if (webpUrl.startsWith('data:image/webp')) {
      return webpUrl;
    }
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function drawFourPointGlint(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
  color = '#FFF4D6',
) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius);
  ctx.quadraticCurveTo(cx + radius * 0.16, cy - radius * 0.16, cx + radius, cy);
  ctx.quadraticCurveTo(cx + radius * 0.16, cy + radius * 0.16, cx, cy + radius);
  ctx.quadraticCurveTo(cx - radius * 0.16, cy + radius * 0.16, cx - radius, cy);
  ctx.quadraticCurveTo(cx - radius * 0.16, cy - radius * 0.16, cx, cy - radius);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawRadialGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  stops: Array<[number, string]>,
) {
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

export function getStellarSkyBackdropPng(): string | null {
  if (cachedSkyBackdropPng) return cachedSkyBackdropPng;
  if (typeof document === 'undefined') return null;

  const width = 1440;
  const height = 820;
  const renderScale = 2 / 3;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * renderScale);
  canvas.height = Math.round(height * renderScale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(renderScale, renderScale);

  // Base vertical dark espresso-to-parchment sky transition ending under hero buttons
  const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, '#180E07');
  baseGrad.addColorStop(0.32, '#29170C');
  baseGrad.addColorStop(0.58, '#412614');
  baseGrad.addColorStop(0.78, 'rgba(104, 65, 36, 0.72)');
  baseGrad.addColorStop(0.92, 'rgba(182, 144, 102, 0.25)');
  baseGrad.addColorStop(1, 'rgba(246, 238, 224, 0)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft warm nebula depth washes (light school-yellow glow)
  drawRadialGlow(ctx, 720, 220, 520, [
    [0, 'rgba(244, 180, 0, 0.17)'],
    [0.42, 'rgba(217, 155, 0, 0.09)'],
    [0.75, 'rgba(92, 58, 33, 0.03)'],
    [1, 'rgba(24, 14, 7, 0)'],
  ]);
  drawRadialGlow(ctx, 210, 130, 300, [
    [0, 'rgba(253, 230, 138, 0.11)'],
    [0.52, 'rgba(217, 155, 0, 0.04)'],
    [1, 'rgba(24, 14, 7, 0)'],
  ]);
  drawRadialGlow(ctx, 1230, 160, 310, [
    [0, 'rgba(244, 180, 0, 0.11)'],
    [0.48, 'rgba(217, 155, 0, 0.045)'],
    [1, 'rgba(24, 14, 7, 0)'],
  ]);

  // Subtle large architectural astronomical latitude rings & tilted ecliptic arcs
  ctx.save();
  const center = { x: 720, y: 215 };
  const radii = [225, 320, 440, 580];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(center.x, center.y, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? 'rgba(253, 230, 138, 0.065)' : 'rgba(244, 180, 0, 0.05)';
    ctx.lineWidth = idx === 1 ? 1.2 : 0.85;
    ctx.stroke();
  });

  // Graduated horizon ecliptic curves
  ctx.beginPath();
  ctx.ellipse(center.x, center.y + 14, 650, 195, -0.14, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.06)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(center.x, center.y + 14, 650, 195, 0.16, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(217, 155, 0, 0.055)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Radial celestial compass hairlines every 30 deg
  for (let i = 0; i < 12; i += 1) {
    const angle = (i * Math.PI) / 6;
    const x1 = center.x + Math.cos(angle) * 200;
    const y1 = center.y + Math.sin(angle) * 200;
    const x2 = center.x + Math.cos(angle) * 520;
    const y2 = center.y + Math.sin(angle) * 520;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(253, 230, 138, 0.055)' : 'rgba(244, 180, 0, 0.03)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  ctx.restore();

  // Four non-repetitive outer sky constellation asterisms (positioned inside upper hero zone)
  const skyAsterisms: Array<{
    pts: Array<[number, number]>;
    edges: Array<[number, number]>;
    alpha: number;
  }> = [
    {
      pts: [
        [92, 86],
        [154, 54],
        [208, 98],
        [164, 148],
        [114, 140],
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 0],
        [1, 3],
      ],
      alpha: 0.24,
    },
    {
      pts: [
        [1218, 76],
        [1284, 108],
        [1352, 66],
        [1336, 140],
        [1262, 162],
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [1, 4],
      ],
      alpha: 0.24,
    },
    {
      pts: [
        [78, 340],
        [142, 316],
        [188, 360],
        [132, 405],
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
      ],
      alpha: 0.18,
    },
    {
      pts: [
        [1236, 360],
        [1306, 330],
        [1368, 376],
        [1320, 428],
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [0, 3],
      ],
      alpha: 0.18,
    },
  ];

  for (const ast of skyAsterisms) {
    ctx.save();
    ctx.strokeStyle = `rgba(253, 230, 138, ${ast.alpha})`;
    ctx.lineWidth = 0.9;
    for (const [a, b] of ast.edges) {
      ctx.beginPath();
      ctx.moveTo(ast.pts[a][0], ast.pts[a][1]);
      ctx.lineTo(ast.pts[b][0], ast.pts[b][1]);
      ctx.stroke();
    }
    ast.pts.forEach(([x, y], idx) => {
      drawRadialGlow(ctx, x, y, 7, [
        [0, `rgba(254, 252, 232, ${ast.alpha * 1.4})`],
        [1, 'rgba(253, 230, 138, 0)'],
      ]);
      ctx.fillStyle = idx % 2 === 0 ? '#FFFBEB' : '#FDE68A';
      ctx.globalAlpha = Math.min(0.85, ast.alpha * 2.2);
      ctx.beginPath();
      ctx.arc(x, y, idx === 1 ? 2.2 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Deterministic crisp starfield baked into PNG (190 stars + soft glints fading before curriculum buttons)
  const rng = seededRand(20261206);
  for (let i = 0; i < 190; i += 1) {
    const x = 18 + rng() * (width - 36);
    const y = 14 + rng() * (height * 0.72);
    const verticalFade = y < 380 ? 1 : Math.max(0.04, 1 - (y - 380) / 260);
    const tier = rng();
    const radius = tier > 0.91 ? 2.1 : tier > 0.7 ? 1.4 : 0.9;
    const baseAlpha = (0.24 + rng() * 0.62) * verticalFade;
    const tint = i % 3 === 0 ? '#FDE68A' : '#FFFBEB';

    if (tier > 0.85) {
      drawRadialGlow(ctx, x, y, radius * 4.5, [
        [0, `rgba(253, 230, 138, ${(baseAlpha * 0.5).toFixed(3)})`],
        [1, 'rgba(253, 230, 138, 0)'],
      ]);
      drawFourPointGlint(ctx, x, y, radius * 3.1, baseAlpha * 0.86, tint);
    }

    ctx.globalAlpha = baseAlpha;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Feather lower edge so canvas dissolves invisibly right at the hero curriculum buttons
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const fadeStart = 430;
  const fadeHeight = height - fadeStart;
  const fadeOut = ctx.createLinearGradient(0, fadeStart, 0, height);
  fadeOut.addColorStop(0, 'rgba(0,0,0,0)');
  fadeOut.addColorStop(0.28, 'rgba(0,0,0,0.16)');
  fadeOut.addColorStop(0.54, 'rgba(0,0,0,0.48)');
  fadeOut.addColorStop(0.78, 'rgba(0,0,0,0.82)');
  fadeOut.addColorStop(0.94, 'rgba(0,0,0,0.97)');
  fadeOut.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = fadeOut;
  ctx.fillRect(0, fadeStart, width, fadeHeight);
  ctx.restore();

  cachedSkyBackdropPng = encodeCanvasDataUrl(canvas);
  return cachedSkyBackdropPng;
}

/**
 * Generates a high-resolution static PNG underlay directly behind the HeroInfographic
 * containing rich non-moving astronomical cartography, engraved brass degree arcs,
 * diagonal star ribbons, and depth washes—keeping the interactive SVG super light.
 */
export function getHeroCenterDepthPng(): string | null {
  if (cachedHeroDepthPng) return cachedHeroDepthPng;
  if (typeof document === 'undefined') return null;

  // Map viewBox 340x380 at 1.6x scale (544x608) for crisp fast first-paint
  const vw = 340;
  const vh = 380;
  const scale = 1.6;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(vw * scale);
  canvas.height = Math.round(vh * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);
  const cx = 170;
  const cy = 190;

  // Deep radial warm solar glow behind emblem
  drawRadialGlow(ctx, cx, cy, 168, [
    [0, 'rgba(244, 180, 0, 0.25)'],
    [0.35, 'rgba(217, 155, 0, 0.14)'],
    [0.65, 'rgba(138, 83, 0, 0.06)'],
    [1, 'rgba(26, 15, 8, 0)'],
  ]);

  // Subtle static architectural astrolabe rings & degree markings
  const staticRings: Array<{ r: number; color: string; width: number }> = [
    { r: 166, color: 'rgba(255, 244, 214, 0.1)', width: 0.55 },
    { r: 162, color: 'rgba(255, 226, 122, 0.16)', width: 0.75 },
    { r: 156, color: 'rgba(184, 116, 26, 0.2)', width: 0.9 },
    { r: 124, color: 'rgba(242, 183, 5, 0.16)', width: 0.8 },
    { r: 74, color: 'rgba(255, 244, 214, 0.18)', width: 0.8 },
  ];
  for (const ring of staticRings) {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.width;
    ctx.stroke();
  }

  // Static fine 360-degree outer cartography graduation ticks around r = 158..164
  ctx.save();
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isCard = deg % 45 === 0;
    const isMajor = deg % 15 === 0;
    const rIn = isCard ? 152 : isMajor ? 156 : 159.5;
    const rOut = 163.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rIn, cy + Math.sin(rad) * rIn);
    ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
    ctx.strokeStyle = isCard
      ? 'rgba(255, 244, 214, 0.45)'
      : isMajor
        ? 'rgba(255, 226, 122, 0.28)'
        : 'rgba(242, 183, 5, 0.15)';
    ctx.lineWidth = isCard ? 1.15 : 0.65;
    ctx.stroke();
  }
  ctx.restore();

  // Micro-degree constellation dots around perimeter
  ctx.save();
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = ((deg - 90) * Math.PI) / 180;
    ctx.fillStyle = deg % 45 === 0 ? 'rgba(255, 244, 214, 0.55)' : 'rgba(255, 226, 122, 0.3)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(rad) * 147, cy + Math.sin(rad) * 147, deg % 45 === 0 ? 1.25 : 0.75, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Intentional Golden-Ratio / celestial spiral arc (upper-left to right sweep)
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= 72; i += 1) {
    const theta = (i / 72) * Math.PI * 2.15 - 0.65;
    const radius = 26 * Math.exp(0.245 * theta);
    const px = cx + Math.cos(theta) * radius;
    const py = cy + Math.sin(theta) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = 'rgba(255, 226, 122, 0.16)';
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();

  // Static diagonal sweeping celestial ribbons (continuous silky strokes)
  const ribbons: Array<{
    p0: [number, number];
    p1: [number, number];
    p2: [number, number];
    glow: string;
    core: string;
  }> = [
    {
      p0: [-18, 306],
      p1: [162, 214],
      p2: [358, 92],
      glow: 'rgba(242, 183, 5, 0.08)',
      core: 'rgba(255, 226, 122, 0.25)',
    },
    {
      p0: [-12, 98],
      p1: [170, 26],
      p2: [352, 110],
      glow: 'rgba(255, 226, 122, 0.06)',
      core: 'rgba(255, 244, 214, 0.24)',
    },
  ];
  for (const rib of ribbons) {
    ctx.beginPath();
    ctx.moveTo(rib.p0[0], rib.p0[1]);
    ctx.quadraticCurveTo(rib.p1[0], rib.p1[1], rib.p2[0], rib.p2[1]);
    ctx.strokeStyle = rib.glow;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rib.p0[0], rib.p0[1]);
    ctx.quadraticCurveTo(rib.p1[0], rib.p1[1], rib.p2[0], rib.p2[1]);
    ctx.strokeStyle = rib.core;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  // Crisp tactical corner horizon brackets around astrolabe perimeter
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 226, 122, 0.3)';
  ctx.lineWidth = 1.05;
  const corners: Array<[number, number, number, number]> = [
    [22, 34, 1, 1],
    [318, 34, -1, 1],
    [22, 346, 1, -1],
    [318, 346, -1, -1],
  ];
  for (const [bx, by, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(bx, by + sy * 14);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + sx * 14, by);
    ctx.stroke();
  }
  ctx.restore();

  // Ambient micro-dust field inside hero cartography
  const dustRng = seededRand(84217);
  for (let i = 0; i < 48; i += 1) {
    const ang = dustRng() * Math.PI * 2;
    const dist = 38 + dustRng() * 140;
    const dx = cx + Math.cos(ang) * dist;
    const dy = cy + Math.sin(ang) * dist;
    if (dx < 8 || dx > vw - 8 || dy < 8 || dy > vh - 8) continue;
    ctx.globalAlpha = 0.18 + dustRng() * 0.42;
    ctx.fillStyle = i % 3 === 0 ? '#FFE27A' : '#FFF4D6';
    ctx.beginPath();
    ctx.arc(dx, dy, 0.55 + dustRng() * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Sharp 4-point anime star glints around hero astrolabe
  const microStars: Array<[number, number, number]> = [
    [252, 42, 6.2],
    [304, 52, 5.4],
    [26, 208, 4.8],
    [316, 212, 5.4],
    [110, 352, 5.0],
    [48, 60, 4.6],
    [284, 312, 4.8],
    [20, 128, 3.8],
    [322, 134, 4.0],
    [44, 314, 4.4],
    [232, 348, 4.2],
    [154, 24, 3.6],
    [194, 362, 3.6],
  ];
  for (const [sx, sy, sr] of microStars) {
    drawFourPointGlint(ctx, sx, sy, sr, 0.74, '#FFF4D6');
  }

  cachedHeroDepthPng = encodeCanvasDataUrl(canvas);
  return cachedHeroDepthPng;
}
