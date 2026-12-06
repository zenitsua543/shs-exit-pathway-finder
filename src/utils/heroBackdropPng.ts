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

function drawFourPointGlint(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
  color = '#FFF4D6',
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(radius * 0.16, -radius * 0.16, radius, 0);
  ctx.quadraticCurveTo(radius * 0.16, radius * 0.16, 0, radius);
  ctx.quadraticCurveTo(-radius * 0.16, radius * 0.16, -radius, 0);
  ctx.quadraticCurveTo(-radius * 0.16, -radius * 0.16, 0, -radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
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
  const height = 1420;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Base vertical espresso-to-parchment sky transition (long seamless fade)
  const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, '#180E07');
  baseGrad.addColorStop(0.2, '#24140A');
  baseGrad.addColorStop(0.42, '#392112');
  baseGrad.addColorStop(0.62, 'rgba(84, 51, 25, 0.86)');
  baseGrad.addColorStop(0.78, 'rgba(138, 91, 48, 0.42)');
  baseGrad.addColorStop(0.9, 'rgba(206, 178, 138, 0.14)');
  baseGrad.addColorStop(1, 'rgba(246, 238, 224, 0)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft warm nebula depth washes (zero CSS blur needed)
  drawRadialGlow(ctx, 720, 250, 560, [
    [0, 'rgba(242, 183, 5, 0.16)'],
    [0.4, 'rgba(184, 116, 26, 0.09)'],
    [0.75, 'rgba(90, 58, 28, 0.03)'],
    [1, 'rgba(24, 14, 7, 0)'],
  ]);
  drawRadialGlow(ctx, 210, 140, 320, [
    [0, 'rgba(255, 226, 122, 0.09)'],
    [0.52, 'rgba(184, 116, 26, 0.04)'],
    [1, 'rgba(24, 14, 7, 0)'],
  ]);
  drawRadialGlow(ctx, 1230, 170, 340, [
    [0, 'rgba(242, 183, 5, 0.1)'],
    [0.48, 'rgba(184, 116, 26, 0.045)'],
    [1, 'rgba(24, 14, 7, 0)'],
  ]);
  drawRadialGlow(ctx, 350, 540, 300, [
    [0, 'rgba(184, 116, 26, 0.08)'],
    [0.6, 'rgba(90, 58, 28, 0.03)'],
    [1, 'rgba(24, 14, 7, 0)'],
  ]);

  // Subtle large architectural astronomical latitude rings & tilted ecliptic arcs
  ctx.save();
  const center = { x: 720, y: 245 };
  const radii = [245, 340, 465, 610, 770];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(center.x, center.y, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? 'rgba(255, 226, 122, 0.055)' : 'rgba(242, 183, 5, 0.045)';
    ctx.lineWidth = idx === 1 ? 1.2 : 0.85;
    ctx.stroke();
  });

  // Graduated horizon ecliptic curves
  ctx.beginPath();
  ctx.ellipse(center.x, center.y + 18, 690, 215, -0.14, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 226, 122, 0.055)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(center.x, center.y + 18, 690, 215, 0.16, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(184, 116, 26, 0.05)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Radial celestial compass hairlines every 30 deg (stopping short of bottom fade)
  for (let i = 0; i < 12; i += 1) {
    const angle = (i * Math.PI) / 6;
    const x1 = center.x + Math.cos(angle) * 210;
    const y1 = center.y + Math.sin(angle) * 210;
    const x2 = center.x + Math.cos(angle) * 610;
    const y2 = center.y + Math.sin(angle) * 610;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 226, 122, 0.05)' : 'rgba(242, 183, 5, 0.025)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  ctx.restore();

  // Four non-repetitive outer sky constellation asterisms (solid fine filaments)
  const skyAsterisms: Array<{
    pts: Array<[number, number]>;
    edges: Array<[number, number]>;
    alpha: number;
  }> = [
    {
      // Upper-left crown asterism
      pts: [
        [92, 96],
        [154, 62],
        [208, 108],
        [164, 162],
        [114, 152],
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
      // Upper-right meridian asterism
      pts: [
        [1218, 86],
        [1284, 118],
        [1352, 74],
        [1336, 152],
        [1262, 174],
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
      // Mid-left sextant asterism
      pts: [
        [78, 396],
        [142, 370],
        [188, 418],
        [132, 466],
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
      ],
      alpha: 0.18,
    },
    {
      // Mid-right compass asterism
      pts: [
        [1236, 420],
        [1306, 386],
        [1368, 434],
        [1320, 492],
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
    ctx.strokeStyle = `rgba(255, 226, 122, ${ast.alpha})`;
    ctx.lineWidth = 0.9;
    for (const [a, b] of ast.edges) {
      ctx.beginPath();
      ctx.moveTo(ast.pts[a][0], ast.pts[a][1]);
      ctx.lineTo(ast.pts[b][0], ast.pts[b][1]);
      ctx.stroke();
    }
    ast.pts.forEach(([x, y], idx) => {
      drawRadialGlow(ctx, x, y, 7, [
        [0, `rgba(255, 244, 214, ${ast.alpha * 1.4})`],
        [1, 'rgba(255, 226, 122, 0)'],
      ]);
      ctx.fillStyle = idx % 2 === 0 ? '#FFF4D6' : '#FFE27A';
      ctx.globalAlpha = Math.min(0.85, ast.alpha * 2.2);
      ctx.beginPath();
      ctx.arc(x, y, idx === 1 ? 2.2 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Deterministic dense crisp starfield baked into PNG (230 stars + soft glints)
  const rng = seededRand(20261206);
  for (let i = 0; i < 230; i += 1) {
    const x = 18 + rng() * (width - 36);
    const y = 14 + rng() * (height * 0.78);
    // Fade star intensity gracefully below y = 580px
    const verticalFade = y < 580 ? 1 : Math.max(0.04, 1 - (y - 580) / 480);
    const tier = rng();
    const radius = tier > 0.91 ? 2.15 : tier > 0.7 ? 1.45 : 0.95;
    const baseAlpha = (0.24 + rng() * 0.64) * verticalFade;
    const tint = i % 3 === 0 ? '#FFE27A' : '#FFF4D6';

    if (tier > 0.85) {
      drawRadialGlow(ctx, x, y, radius * 4.8, [
        [0, `rgba(255, 226, 122, ${(baseAlpha * 0.52).toFixed(3)})`],
        [1, 'rgba(255, 226, 122, 0)'],
      ]);
      drawFourPointGlint(ctx, x, y, radius * 3.2, baseAlpha * 0.88, tint);
    }

    ctx.save();
    ctx.globalAlpha = baseAlpha;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Wide multi-stop feather near lower half so canvas dissolves invisibly into parchment
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const fadeStart = 740;
  const fadeHeight = height - fadeStart;
  const fadeOut = ctx.createLinearGradient(0, fadeStart, 0, height);
  fadeOut.addColorStop(0, 'rgba(0,0,0,0)');
  fadeOut.addColorStop(0.28, 'rgba(0,0,0,0.14)');
  fadeOut.addColorStop(0.54, 'rgba(0,0,0,0.44)');
  fadeOut.addColorStop(0.76, 'rgba(0,0,0,0.78)');
  fadeOut.addColorStop(0.92, 'rgba(0,0,0,0.96)');
  fadeOut.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = fadeOut;
  ctx.fillRect(0, fadeStart, width, fadeHeight);
  ctx.restore();

  try {
    cachedSkyBackdropPng = canvas.toDataURL('image/png');
  } catch {
    cachedSkyBackdropPng = null;
  }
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

  // Map viewBox 340x380 at 2.5x scale (850x950) with bleed inside canvas
  const vw = 340;
  const vh = 380;
  const scale = 2.5;
  const canvas = document.createElement('canvas');
  canvas.width = vw * scale;
  canvas.height = vh * scale;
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

  // Intentional JoJo Golden-Ratio / celestial spiral arc (upper-left to right sweep)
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

  // Crisp RPG tactical corner horizon brackets around astrolabe perimeter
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
    ctx.save();
    ctx.globalAlpha = 0.18 + dustRng() * 0.42;
    ctx.fillStyle = i % 3 === 0 ? '#FFE27A' : '#FFF4D6';
    ctx.beginPath();
    ctx.arc(dx, dy, 0.55 + dustRng() * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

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

  try {
    cachedHeroDepthPng = canvas.toDataURL('image/png');
  } catch {
    cachedHeroDepthPng = null;
  }
  return cachedHeroDepthPng;
}
