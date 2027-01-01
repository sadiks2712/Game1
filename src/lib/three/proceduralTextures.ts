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
  snowflakeEmblem: THREE.CanvasTexture;
  roadVillage: THREE.CanvasTexture;
  roadIce: THREE.CanvasTexture;
  roadCandy: THREE.CanvasTexture;
  roadShadow: THREE.CanvasTexture;
  lollipopSwirl: THREE.CanvasTexture;
  chocolateBar: THREE.CanvasTexture;
  castleBanner: THREE.CanvasTexture;
  iceWaterfall: THREE.CanvasTexture;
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

  ctx.strokeStyle = 'rgba(245, 184, 46, 0.42)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 240);

  return finalizeTexture(c, 1, 1, true);
}

function buildSnowflakeEmblemTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vertical wood grain
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(x, 0, 3, 256);
  }

  // Gold frame border
  ctx.strokeStyle = '#F5B82E';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 236);

  // Radiant golden snowflake in center
  ctx.save();
  ctx.translate(128, 128);
  ctx.strokeStyle = '#FDE047';
  ctx.fillStyle = '#FDE047';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.shadowColor = '#F59E0B';
  ctx.shadowBlur = 14;

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -76);
    ctx.stroke();

    // Branch chevrons
    ctx.beginPath();
    ctx.moveTo(-18, -50);
    ctx.lineTo(0, -34);
    ctx.lineTo(18, -50);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-12, -68);
    ctx.lineTo(0, -56);
    ctx.lineTo(12, -68);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -80, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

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
  ctx.fillStyle = '#E11D48';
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
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 28; i++) {
    const x1 = (i * 53) % 256;
    const y1 = (i * 97) % 256;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo((x1 + 52) % 256, (y1 + 78) % 256);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, 1, true);
}

function buildCastleStoneTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#252842';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#0F1224';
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

function buildRoadVillageTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#5B7099');
  grad.addColorStop(0.18, '#2C3D63');
  grad.addColorStop(0.5, '#253558');
  grad.addColorStop(0.82, '#2C3D63');
  grad.addColorStop(1, '#5B7099');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle frost & icy tire sheen streaks
  for (let i = 0; i < 600; i++) {
    const px = Math.abs((Math.sin(i * 19.31) * 4375.5) % 1) * 256;
    const py = Math.abs((Math.sin(i * 67.13) * 2463.4) % 1) * 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(226, 239, 255, 0.12)' : 'rgba(15, 23, 42, 0.16)';
    ctx.fillRect(px, py, 3, 12);
  }
  return finalizeTexture(c, 1, 4, true);
}

function buildRoadIceTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#38BDF8');
  grad.addColorStop(0.12, '#0F4C81');
  grad.addColorStop(0.5, '#1366A6');
  grad.addColorStop(0.88, '#0F4C81');
  grad.addColorStop(1, '#38BDF8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 41) % 256;
    const y = (i * 79) % 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo((x + 36) % 256, (y + 52) % 256);
    ctx.stroke();
  }
  return finalizeTexture(c, 1, 4, true);
}

function buildRoadCandyTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#F472B6');
  grad.addColorStop(0.12, '#831843');
  grad.addColorStop(0.5, '#A21CAF');
  grad.addColorStop(0.88, '#831843');
  grad.addColorStop(1, '#F472B6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 320; i++) {
    const px = Math.abs((Math.sin(i * 31.7) * 9182.3) % 1) * 256;
    const py = Math.abs((Math.sin(i * 57.1) * 4123.7) % 1) * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(253,224,71,0.08)';
    ctx.fillRect(px, py, 3, 3);
  }
  return finalizeTexture(c, 1, 4, true);
}

function buildRoadShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#7E22CE');
  grad.addColorStop(0.1, '#1A1633');
  grad.addColorStop(0.5, '#251E46');
  grad.addColorStop(0.9, '#1A1633');
  grad.addColorStop(1, '#7E22CE');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(139, 92, 246, 0.22)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    const off = (row % 2) * 32;
    for (let col = 0; col < 4; col++) {
      const x = col * 64 + off;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, 2, 4, true);
}

function buildLollipopSwirlTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 256, 256);
  const colors = ['#EC4899', '#A855F7', '#F43F5E', '#FFFFFF'];
  ctx.translate(128, 128);
  for (let ring = 0; ring < 10; ring++) {
    ctx.beginPath();
    ctx.arc(0, 0, 126 - ring * 12, 0, Math.PI * 2);
    ctx.fillStyle = colors[ring % colors.length];
    ctx.fill();
  }
  return finalizeTexture(c, 1, 1, true);
}

function buildChocolateBarTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#5C2D16';
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * 64 + 6;
      const y = row * 64 + 6;
      ctx.fillStyle = '#783B1E';
      ctx.fillRect(x, y, 52, 52);
      ctx.strokeStyle = '#3B180A';
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, 52, 52);
      ctx.strokeStyle = 'rgba(255,215,175,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 48);
      ctx.lineTo(x + 4, y + 4);
      ctx.lineTo(x + 48, y + 4);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, 1, 1, true);
}

function buildCastleBannerTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#F5B82E';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 232, 232);

  // Gold snowflake crest
  ctx.save();
  ctx.translate(128, 128);
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -64);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  return finalizeTexture(c, 1, 1, true);
}

function buildIceWaterfallTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#E0F2FE');
  grad.addColorStop(0.5, '#38BDF8');
  grad.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 10) {
    ctx.fillStyle = x % 20 === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(2,132,199,0.28)';
    ctx.fillRect(x, 0, 4, 256);
  }
  return finalizeTexture(c, 1, 2, true);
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
    snowflakeEmblem: buildSnowflakeEmblemTexture(),
    roadVillage: buildRoadVillageTexture(),
    roadIce: buildRoadIceTexture(),
    roadCandy: buildRoadCandyTexture(),
    roadShadow: buildRoadShadowTexture(),
    lollipopSwirl: buildLollipopSwirlTexture(),
    chocolateBar: buildChocolateBarTexture(),
    castleBanner: buildCastleBannerTexture(),
    iceWaterfall: buildIceWaterfallTexture(),
  };
  return cachedSet;
}
