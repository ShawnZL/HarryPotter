import * as THREE from 'three';

const cache = new Map();

export function createCobbleTexture(isDark = false) {
  const key = `cobble_${isDark}`;
  if (cache.has(key)) return cache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = isDark ? '#181c1a' : '#2d2926';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 16;
  const cols = 10;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset + 2;
      const y = r * rh + 2;
      const w = cw - 4;
      const h = rh - 4;
      const shade = isDark ? 24 + Math.random() * 20 : 54 + Math.random() * 34;
      const warm = isDark ? 0 : Math.random() * 14;
      ctx.fillStyle = `rgb(${Math.round(shade + warm)}, ${Math.round(shade + warm * 0.6)}, ${Math.round(shade - 2)})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function createBrickTexture(hexColor = 0x6b3528) {
  const key = `brick_${hexColor}`;
  if (cache.has(key)) return cache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const base = new THREE.Color(hexColor);
  const br = Math.round(base.r * 255);
  const bg = Math.round(base.g * 255);
  const bb = Math.round(base.b * 255);

  ctx.fillStyle = `rgb(${Math.max(0, br - 30)}, ${Math.max(0, bg - 30)}, ${Math.max(0, bb - 30)})`;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const jitter = (Math.random() - 0.5) * 26;
      ctx.fillStyle = `rgb(${clamp(br + jitter)}, ${clamp(bg + jitter * 0.85)}, ${clamp(bb + jitter * 0.8)})`;
      ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }

  // Tudor timber beams hint
  ctx.strokeStyle = 'rgba(20,14,10,0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 250);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function createSignTexture(title, subtitle = '', bgHex = '#1e140c', fgHex = '#f5d27a') {
  const key = `sign_${title}_${bgHex}_${fgHex}`;
  if (cache.has(key)) return cache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);

  // Ornate golden double border
  ctx.strokeStyle = fgHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 128);

  // Title text
  ctx.fillStyle = fgHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = title.length > 9 ? 34 : 44;
  ctx.font = `bold ${fontSize}px "Songti SC", "Noto Serif SC", Georgia, serif`;
  ctx.fillText(title, 256, subtitle ? 64 : 82, 460);

  if (subtitle) {
    ctx.fillStyle = 'rgba(255,244,210,0.82)';
    ctx.font = `italic 20px Georgia, serif`;
    ctx.fillText(subtitle, 256, 118, 460);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function createWindowTexture(glowHex = 0xffcc70) {
  const key = `win_${glowHex}`;
  if (cache.has(key)) return cache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  const col = '#' + new THREE.Color(glowHex).getHexString();

  const grad = ctx.createRadialGradient(64, 96, 10, 64, 96, 105);
  grad.addColorStop(0, '#fffdf2');
  grad.addColorStop(0.55, col);
  grad.addColorStop(1, '#3b2412');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 192);

  // Mullions (Victorian window panes)
  ctx.strokeStyle = '#1f1610';
  ctx.lineWidth = 7;
  ctx.strokeRect(4, 4, 120, 184);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 0); ctx.lineTo(64, 192);
  ctx.moveTo(0, 64); ctx.lineTo(128, 64);
  ctx.moveTo(0, 128); ctx.lineTo(128, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function createSpeechSpriteTexture(text, isDark = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);

  ctx.fillStyle = isDark ? 'rgba(18, 28, 25, 0.92)' : 'rgba(250, 241, 220, 0.94)';
  ctx.strokeStyle = isDark ? '#34d399' : '#b8860b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 84, 18);
  ctx.fill();
  ctx.stroke();

  // Speech tail
  ctx.beginPath();
  ctx.moveTo(240, 98);
  ctx.lineTo(256, 118);
  ctx.lineTo(272, 98);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isDark ? '#d1fae5' : '#2c1e12';
  ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 56, 456);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}
