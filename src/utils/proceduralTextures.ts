import * as THREE from 'three';

interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
}

let cachedOak: PbrTextureSet | null = null;
let cachedWalnut: PbrTextureSet | null = null;
let cachedRug: PbrTextureSet | null = null;
let cachedPlasterBump: THREE.CanvasTexture | null = null;
let cachedMoon: PbrTextureSet | null = null;
let cachedBeamTex: THREE.CanvasTexture | null = null;
let cachedSoftDiscTex: THREE.CanvasTexture | null = null;

/**
 * Deterministic pseudo-random helper so procedural grain stays stable across reloads.
 */
function seeded(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * 1. Staggered Natural Hardwood Oak Floor PBR Set (Color + Bump + Roughness)
 */
export function getOakPlankTextures(): PbrTextureSet {
  if (cachedOak) return cachedOak;

  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  const rows = 8;
  const plankH = size / rows;

  // Base neutral fills
  cCtx.fillStyle = '#c89b6e';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#9a9a9a';
  rCtx.fillRect(0, 0, size, size);

  for (let row = 0; row < rows; row++) {
    const y0 = row * plankH;
    const stagger = (row % 2) * (size * 0.35) + seeded(row * 7) * 120;
    const cols = 2;
    const plankW = size / cols;

    for (let col = -1; col <= cols; col++) {
      const x0 = col * plankW + (stagger % plankW);
      const seed = row * 31 + col * 17;

      // Subtle per-plank warm oak variation
      const hue = 28 + (seeded(seed) - 0.5) * 5;
      const sat = 42 + (seeded(seed + 1) - 0.5) * 10;
      const light = 60 + (seeded(seed + 2) - 0.5) * 7;

      cCtx.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`;
      cCtx.fillRect(x0, y0, plankW, plankH);

      // Per-plank satin roughness variation (gray 115..165 -> roughness ~0.45..0.65)
      const rVal = Math.round(125 + (seeded(seed + 3) - 0.5) * 38);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(x0, y0, plankW, plankH);

      // Fine longitudinal wood grain fibers
      for (let g = 0; g < 46; g++) {
        const gy = y0 + (g / 46) * plankH;
        const alpha = 0.03 + seeded(seed + g) * 0.055;
        const dark = seeded(seed + g * 3) > 0.45;
        cCtx.strokeStyle = dark
          ? `rgba(88, 52, 24, ${alpha})`
          : `rgba(245, 222, 192, ${alpha * 0.8})`;
        cCtx.lineWidth = 1 + seeded(seed + g * 5) * 1.8;
        cCtx.beginPath();
        cCtx.moveTo(x0, gy);
        const wave = (seeded(seed + g * 2) - 0.5) * 7;
        cCtx.bezierCurveTo(
          x0 + plankW * 0.33,
          gy + wave,
          x0 + plankW * 0.66,
          gy - wave,
          x0 + plankW,
          gy
        );
        cCtx.stroke();

        // Matching micro-grain in bump map
        bCtx.strokeStyle = dark
          ? 'rgba(105,105,105,0.22)'
          : 'rgba(155,155,155,0.18)';
        bCtx.lineWidth = 1;
        bCtx.beginPath();
        bCtx.moveTo(x0, gy);
        bCtx.lineTo(x0 + plankW, gy);
        bCtx.stroke();
      }

      // Crisp micro-bevel plank seams
      cCtx.strokeStyle = 'rgba(72, 43, 19, 0.42)';
      cCtx.lineWidth = 2;
      cCtx.strokeRect(x0, y0, plankW, plankH);

      bCtx.strokeStyle = '#262626';
      bCtx.lineWidth = 3;
      bCtx.strokeRect(x0, y0, plankW, plankH);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);

  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.4, 2.4);
    t.anisotropy = 8;
  });

  cachedOak = { map, bumpMap, roughnessMap };
  return cachedOak;
}

/**
 * 2. Rich Warm American Walnut Wood Grain (Desk, Monitor Riser, Acoustic Slats)
 */
export function getWalnutWoodTextures(): PbrTextureSet {
  if (cachedWalnut) return cachedWalnut;

  const size = 512;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;

  const cCtx = cCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  const grad = cCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#6e442b');
  grad.addColorStop(0.5, '#5c3721');
  grad.addColorStop(1, '#6b4128');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * size;
    const wave = (seeded(i * 11) - 0.5) * 14;
    const isDark = seeded(i * 3) > 0.4;
    cCtx.strokeStyle = isDark
      ? `rgba(34, 18, 9, ${0.06 + seeded(i) * 0.1})`
      : `rgba(168, 115, 76, ${0.04 + seeded(i + 5) * 0.07})`;
    cCtx.lineWidth = 1 + seeded(i + 2) * 2.4;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.bezierCurveTo(size * 0.35, y + wave, size * 0.7, y - wave, size, y);
    cCtx.stroke();

    bCtx.strokeStyle = isDark
      ? 'rgba(100,100,100,0.28)'
      : 'rgba(155,155,155,0.22)';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.bezierCurveTo(size * 0.35, y + wave, size * 0.7, y - wave, size, y);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bCanvas);

  [map, bumpMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1.5, 1.5);
    t.anisotropy = 8;
  });

  cachedWalnut = { map, bumpMap };
  return cachedWalnut;
}

/**
 * 3. Woven Bouclé / Scandinavian Studio Rug PBR Set
 */
export function getWovenRugTextures(): PbrTextureSet {
  if (cachedRug) return cachedRug;

  const size = 512;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;

  const cCtx = cCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  // Deep slate-indigo woven base
  cCtx.fillStyle = '#293548';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, size, size);

  // Subtle architectural woven border & minimalist studio motif lines
  cCtx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
  cCtx.lineWidth = 14;
  cCtx.strokeRect(32, 32, size - 64, size - 64);

  cCtx.strokeStyle = 'rgba(212, 163, 115, 0.22)';
  cCtx.lineWidth = 4;
  cCtx.strokeRect(52, 52, size - 104, size - 104);

  // Woven textile bouclé loops
  const step = 4;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const n = seeded(x * 13 + y * 29);
      const shade = Math.round(105 + n * 75);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(x, y, step - 1, step - 1);

      if (n > 0.65) {
        cCtx.fillStyle = 'rgba(255,255,255,0.045)';
        cCtx.fillRect(x, y, 2, 2);
      } else if (n < 0.25) {
        cCtx.fillStyle = 'rgba(15,23,42,0.08)';
        cCtx.fillRect(x, y, 2, 2);
      }
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.anisotropy = 8;

  cachedRug = { map, bumpMap };
  return cachedRug;
}

/**
 * 4. Fine Architectural Eggshell Plaster Micro-Bump for Studio Walls
 */
export function getWallPlasterBumpMap(): THREE.CanvasTexture {
  if (cachedPlasterBump) return cachedPlasterBump;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const px = i / 4;
    const v = Math.round(118 + seeded(px) * 20);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  cachedPlasterBump = tex;
  return tex;
}

/**
 * 5. Realistic Astronomical Moon Texture (Maria + Craters)
 */
export function getMoonSurfaceTextures(): PbrTextureSet {
  if (cachedMoon) return cachedMoon;

  const size = 512;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;

  const cCtx = cCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;

  cCtx.fillStyle = '#e8eef7';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Soft dark lunar maria patches
  const maria = [
    { x: 180, y: 190, r: 95, a: 0.18 },
    { x: 260, y: 240, r: 78, a: 0.15 },
    { x: 330, y: 170, r: 64, a: 0.14 },
    { x: 140, y: 290, r: 55, a: 0.12 },
    { x: 390, y: 310, r: 70, a: 0.13 },
  ];
  maria.forEach((m) => {
    const g = cCtx.createRadialGradient(m.x, m.y, 8, m.x, m.y, m.r);
    g.addColorStop(0, `rgba(100, 116, 139, ${m.a})`);
    g.addColorStop(1, 'rgba(100, 116, 139, 0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    cCtx.fill();
  });

  // Subtle craters
  for (let i = 0; i < 42; i++) {
    const cx = seeded(i * 7) * size;
    const cy = seeded(i * 13 + 3) * size;
    const cr = 5 + seeded(i * 19) * 22;

    const cg = bCtx.createRadialGradient(cx, cy, cr * 0.2, cx, cy, cr);
    cg.addColorStop(0, 'rgba(75,75,75,0.45)');
    cg.addColorStop(0.82, 'rgba(170,170,170,0.4)');
    cg.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = cg;
    bCtx.beginPath();
    bCtx.arc(cx, cy, cr, 0, Math.PI * 2);
    bCtx.fill();

    cCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    cCtx.lineWidth = 1.4;
    cCtx.beginPath();
    cCtx.arc(cx, cy, cr * 0.85, 0, Math.PI * 2);
    cCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bCanvas);

  cachedMoon = { map, bumpMap };
  return cachedMoon;
}

/**
 * 6. Feathered Volumetric Light Ray Gradient (Zero hard rectangle edges!)
 */
export function getFeatheredBeamTexture(): THREE.CanvasTexture {
  if (cachedBeamTex) return cachedBeamTex;

  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1); // 0 = top (at window), 1 = bottom (floor fade-out)
    // Smooth fade at top entry and long natural falloff toward floor
    const vertFade = Math.sin(Math.min(1, v * 4.2) * (Math.PI / 2)) * Math.pow(1 - v, 1.45);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1); // 0..1 across width
      const horizFade = Math.pow(Math.sin(u * Math.PI), 1.6);
      const alpha = Math.round(255 * vertFade * horizFade);
      const idx = (y * w + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 255;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = alpha;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  cachedBeamTex = tex;
  return tex;
}

/**
 * 7. Smooth Radial Atmospheric Halo Sprite Texture (Sun & Moon glow without hard circle ring!)
 */
export function getSoftRadialHaloTexture(): THREE.CanvasTexture {
  if (cachedSoftDiscTex) return cachedSoftDiscTex;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  g.addColorStop(0.26, 'rgba(255, 255, 255, 0.45)');
  g.addColorStop(0.58, 'rgba(255, 255, 255, 0.12)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedSoftDiscTex = tex;
  return tex;
}
