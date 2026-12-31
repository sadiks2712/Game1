'use client';

import * as THREE from 'three';

export interface ProceduralTextureSet {
  snowAlbedo: THREE.CanvasTexture;
  snowRoughness: THREE.CanvasTexture;
  woodCrimson: THREE.CanvasTexture;
  velvetRed: THREE.CanvasTexture;
  candyStripe: THREE.CanvasTexture;
  iceCrystal: THREE.CanvasTexture;
  castleStone: THREE.CanvasTexture;
  goldBrushed: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
}

let cachedSet: ProceduralTextureSet | null = null;

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D context for procedural texture.');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildSnowTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const [c1, ctx1] = createCanvas(256);
  ctx1.fillStyle = '#EBF3FC';
  ctx1.fillRect(0, 0, 256, 256);

  const [c2, ctx2] = createCanvas(256);
  ctx2.fillStyle = '#D8D8D8';
  ctx2.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 24634.6345) % 1;
    const px = Math.abs(x) * 256;
    const py = Math.abs(y) * 256;
    const r = 1 + (i % 3);

    ctx1.fillStyle = i % 5 === 0 ? '#FFFFFF' : '#DCE9F7';
    ctx1.fillRect(px, py, r, r);

    ctx2.fillStyle = i % 7 === 0 ? '#404040' : '#EAEAEA';
    ctx2.fillRect(px, py, r, r);
  }

  return [
    finalizeTexture(c1, 6, 6, true),
    finalizeTexture(c2, 6, 6, false),
  ];
}

function buildWoodTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#8B1420';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 4) {
    const shade = Math.sin(y * 0.14) * 14;
    ctx.fillStyle = `rgb(${135 + shade}, ${18 + Math.max(0, shade * 0.2)}, ${30 + Math.max(0, shade * 0.2)})`;
    ctx.fillRect(0, y, 256, 3);
  }

  ctx.strokeStyle = 'rgba(245, 184, 46, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 240);

  return finalizeTexture(c, 1, 1, true);
}

function buildVelvetTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128);
  ctx.fillStyle = '#B81B27';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    const px = Math.abs((Math.sin(i * 45.16) * 9182.3) % 1) * 128;
    const py = Math.abs((Math.sin(i * 93.71) * 4123.7) % 1) * 128;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(40,0,5,0.14)';
    ctx.fillRect(px, py, 2, 2);
  }
  return finalizeTexture(c, 2, 2, true);
}

function buildCandyStripeTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#DC2626';
  for (let i = -256; i < 512; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i + 280, 256);
    ctx.lineTo(i + 256, 256);
    ctx.closePath();
    ctx.fill();
  }
  return finalizeTexture(c, 1, 2, true);
}

function buildIceTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#93C5FD';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const x1 = ((i * 53) % 256);
    const y1 = ((i * 97) % 256);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo((x1 + 48) % 256, (y1 + 72) % 256);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, 1, true);
}

function buildCastleStoneTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    const offset = (row % 2) * 32;
    for (let col = 0; col < 4; col++) {
      const x = (col * 64 + offset) % 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, 2, 2, true);
}

function buildGoldTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128);
  ctx.fillStyle = '#F5B82E';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(120,65,0,0.12)';
    ctx.fillRect(0, y, 128, 1);
  }
  return finalizeTexture(c, 1, 1, true);
}

function buildGlowSprite(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(224, 242, 254, 0.75)');
  grad.addColorStop(1, 'rgba(224, 242, 254, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(c, 1, 1, true);
}

export function getProceduralTextures(): ProceduralTextureSet {
  if (cachedSet) return cachedSet;
  const [snowAlbedo, snowRoughness] = buildSnowTextures();
  cachedSet = {
    snowAlbedo,
    snowRoughness,
    woodCrimson: buildWoodTexture(),
    velvetRed: buildVelvetTexture(),
    candyStripe: buildCandyStripeTexture(),
    iceCrystal: buildIceTexture(),
    castleStone: buildCastleStoneTexture(),
    goldBrushed: buildGoldTexture(),
    glowSprite: buildGlowSprite(),
  };
  return cachedSet;
}
