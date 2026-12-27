import * as THREE from 'three';
import type { FlavourConfig } from '../data/brand';

function drawHibiscusBloom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  petalColor: string,
  veinColor: string,
  centerColor: string,
  alpha = 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  const petalCount = 5;
  for (let i = 0; i < petalCount; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petalCount - Math.PI / 2);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-36, -26, -64, -92, -22, -118);
    ctx.bezierCurveTo(-8, -128, 8, -128, 22, -118);
    ctx.bezierCurveTo(64, -92, 36, -26, 0, 0);
    ctx.closePath();
    ctx.fillStyle = petalColor;
    ctx.fill();

    ctx.strokeStyle = veinColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(-7, -54, -16, -104);
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(0, -60, 0, -112);
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(7, -54, 16, -104);
    ctx.stroke();

    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fillStyle = centerColor;
  ctx.fill();

  ctx.strokeStyle = '#FFF4E6';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(10, -36, 26, -66);
  ctx.stroke();

  const pollenOffsets = [
    [22, -60],
    [30, -68],
    [16, -64],
    [27, -54],
    [34, -62],
  ];
  ctx.fillStyle = '#F2A93B';
  for (const [px, py] of pollenOffsets) {
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * High-resolution 2048x1024 cylindrical sleeve artwork.
 * The front wordmark is strictly fitted inside the central ~360px band
 * so the entire word "ZOREVA" reads clearly straight-on across the curved front.
 */
export function createCanLabelTexture(
  flavour: FlavourConfig,
  maxAnisotropy = 16
): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  // Render at 2x (4096x2048) for razor-sharp serif edges across curved aluminum
  const scaleFactor = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scaleFactor;
  canvas.height = height * scaleFactor;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    fallback.colorSpace = THREE.SRGBColorSpace;
    return fallback;
  }

  ctx.scale(scaleFactor, scaleFactor);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const { labelBg, labelBand, labelText, labelSub } = flavour.theme;

  // Base rich matte-satin ink
  ctx.fillStyle = labelBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle vertical vignette for studio depth
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, 'rgba(255,244,230,0.06)');
  bgGrad.addColorStop(0.5, 'rgba(0,0,0,0)');
  bgGrad.addColorStop(1, 'rgba(26,10,15,0.28)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Seamless wrapping flavour wave band
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, height * 0.64);
  for (let x = 0; x <= width; x += 32) {
    const t = (x / width) * Math.PI * 2;
    const y =
      height * 0.64 + Math.sin(t * 2) * 28 + Math.cos(t * 3 + 0.5) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height * 0.87);
  for (let x = width; x >= 0; x -= 32) {
    const t = (x / width) * Math.PI * 2;
    const y = height * 0.84 + Math.sin(t * 2 + 0.4) * 20;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = labelBand;
  ctx.fill();
  ctx.restore();

  // Crisp gold/crimson metallic pinstripe trims
  const trimColor = flavour.id === 'ginger' ? '#7A0E2E' : '#F2A93B';
  ctx.fillStyle = trimColor;
  ctx.fillRect(0, 44, width, 7);
  ctx.fillRect(0, height - 51, width, 7);

  // Fine hairline editorial rules
  ctx.strokeStyle =
    flavour.id === 'ginger' ? 'rgba(26,10,15,0.2)' : 'rgba(255,244,230,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 122);
  ctx.lineTo(width, 122);
  ctx.stroke();

  // Botanical hibiscus illustrations around sides (subtle, keeping front super crisp)
  const bloomColor = flavour.id === 'ginger' ? '#7A0E2E' : '#D7193F';
  const veinColor = flavour.id === 'ginger' ? '#F2A93B' : '#FFF4E6';
  drawHibiscusBloom(ctx, width * 0.28, 300, 0.9, bloomColor, veinColor, '#1A0A0F', 0.2);
  drawHibiscusBloom(ctx, width * 0.72, 330, 0.96, bloomColor, veinColor, '#1A0A0F', 0.22);
  drawHibiscusBloom(ctx, width * 0.05, 480, 0.72, bloomColor, veinColor, '#1A0A0F', 0.16);
  drawHibiscusBloom(ctx, width * 0.95, 480, 0.72, bloomColor, veinColor, '#1A0A0F', 0.16);

  // Front face centre at x = width * 0.5 (1024px)
  // Visible straight-on cylinder face spans ~±55° (~±310px around 1024),
  // comfortable flat-read zone spans ~±190px (total ~380px).
  const frontX = width * 0.5;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top kicker fitted narrowly inside front curve
  ctx.font = '600 20px "Inter", sans-serif';
  ctx.fillStyle = labelSub;
  ctx.fillText('SPARKLING ZOBO  ·  NIGERIA', frontX, 90);

  // Small hibiscus crest centered above wordmark
  drawHibiscusBloom(
    ctx,
    frontX,
    248,
    0.54,
    flavour.id === 'ginger' ? '#7A0E2E' : '#F2A93B',
    flavour.id === 'ginger' ? '#F2A93B' : '#7A0E2E',
    '#1A0A0F',
    1
  );

  // Narrow, crisp monumental wordmark fitted strictly within 388px width
  // so every single letter from Z to A stays perfectly legible straight-on.
  ctx.save();
  ctx.translate(frontX, 424);
  ctx.font = '700 116px "Fraunces", Georgia, serif';
  const targetMaxW = 382;
  const measured = ctx.measureText('ZOREVA').width || 1;
  const scaleX = Math.min(1, targetMaxW / measured);
  // Slight vertical elegance for premium beverage can presence
  ctx.scale(scaleX * 0.92, 1.32);
  ctx.fillStyle = labelText;
  ctx.fillText('ZOREVA', 0, 0);
  ctx.restore();

  // Horizontal rule tightly framing front lockup
  ctx.fillStyle = labelSub;
  ctx.fillRect(frontX - 165, 514, 330, 3.5);

  // Tagline on front curve
  ctx.font = 'italic 500 32px "Fraunces", Georgia, serif';
  ctx.fillStyle = labelText;
  ctx.fillText('Old favourite. New fizz.', frontX, 558);

  // Flavour band label text (narrowed to fit front curve cleanly)
  const bandTextColor = flavour.id === 'pineapple' ? '#1A0A0F' : '#FFF4E6';
  ctx.save();
  ctx.translate(frontX, 742);
  ctx.font = '700 44px "Fraunces", Georgia, serif';
  const flavourText = flavour.name.toUpperCase();
  const fMeas = ctx.measureText(flavourText).width || 1;
  const fScale = Math.min(1, 340 / fMeas);
  ctx.scale(fScale, 1);
  ctx.fillStyle = bandTextColor;
  ctx.fillText(flavourText, 0, 0);
  ctx.restore();

  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillStyle = bandTextColor;
  ctx.globalAlpha = 0.92;
  const subNotes =
    flavour.id === 'classic'
      ? 'HIBISCUS · GINGER · CLOVES'
      : flavour.id === 'ginger'
        ? 'DOUBLE GINGER · HIBISCUS'
        : 'PINEAPPLE · HIBISCUS · FIZZ';
  ctx.fillText(subNotes, frontX, 796);
  ctx.globalAlpha = 1;

  // Lower margin spec line strictly within front curve
  ctx.font = '600 20px "Inter", sans-serif';
  ctx.fillStyle = labelText;
  ctx.fillText('330 ML', frontX - 115, 922);
  ctx.fillStyle = labelSub;
  ctx.fillText('·', frontX - 58, 922);
  ctx.fillStyle = labelText;
  ctx.fillText('ICE COLD', frontX, 922);
  ctx.fillStyle = labelSub;
  ctx.fillText('·', frontX + 60, 922);
  ctx.fillStyle = labelText;
  ctx.fillText('0% ALC', frontX + 118, 922);

  // Back side panels (left & right seams)
  const leftPanelX = width * 0.14;
  ctx.font = '700 38px "Fraunces", Georgia, serif';
  ctx.fillStyle = labelText;
  ctx.fillText('Real petals.', leftPanelX, 340);
  ctx.fillText('Sharp fizz.', leftPanelX, 388);

  ctx.font = '400 21px "Inter", sans-serif';
  ctx.globalAlpha = 0.86;
  ctx.fillText('Slow-steeped dried hibiscus', leftPanelX, 460);
  ctx.fillText('with ginger, pineapple, and', leftPanelX, 492);
  ctx.fillText('whole cloves. Chilled hard', leftPanelX, 524);
  ctx.fillText('and sealed for the snap.', leftPanelX, 556);
  ctx.globalAlpha = 1;

  const rightPanelX = width * 0.86;
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillStyle = labelSub;
  ctx.fillText('LAGOS · NIGERIA', rightPanelX, 326);
  ctx.font = '700 44px "Fraunces", Georgia, serif';
  ctx.fillStyle = labelText;
  ctx.fillText('ZOREVA', rightPanelX, 384);

  // Crisp editorial barcode
  ctx.fillStyle = labelText;
  const barWidths = [3, 2, 5, 2, 2, 7, 2, 3, 2, 5, 2, 2, 4, 3, 6, 2, 3, 2, 5, 2];
  let cursor = rightPanelX - 66;
  for (let i = 0; i < barWidths.length; i++) {
    ctx.fillRect(cursor, 444, barWidths[i], 96);
    cursor += barWidths[i] + (i % 3 === 0 ? 4 : 3);
  }
  ctx.font = '500 16px "Inter", sans-serif';
  ctx.fillText('330ML SPARKLING HIBISCUS', rightPanelX, 566);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;

  return texture;
}

/**
 * Generates paired procedural normalMap + roughnessMap representing
 * fine chilled frost/mist condensation settled uniformly on the can label.
 */
export function createCondensationMaps(): {
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
} {
  const size = 256;
  const heights = new Float32Array(size * size);

  // Seeded deterministic PRNG
  let seed = 13371;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Base ultra-fine frost noise
  for (let i = 0; i < heights.length; i++) {
    heights[i] = rand() * 0.14;
  }

  // Stamp hundreds of soft micro-beads onto the heightfield (wrapping seamlessly)
  const beadCount = 680;
  for (let b = 0; b < beadCount; b++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 1.6 + rand() * 4.4;
    const strength = 0.35 + rand() * 0.65;
    const rCeil = Math.ceil(r);
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < r) {
          const nx = (Math.floor(cx) + dx + size) % size;
          const ny = (Math.floor(cy) + dy + size) % size;
          const h = Math.sqrt(Math.max(0, 1 - (dist / r) * (dist / r))) * strength;
          const idx = ny * size + nx;
          if (h > heights[idx]) heights[idx] = h;
        }
      }
    }
  }

  const normalData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);
  const bumpStrength = 2.6;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const hL = heights[y * size + ((x - 1 + size) % size)];
      const hR = heights[y * size + ((x + 1) % size)];
      const hD = heights[((y - 1 + size) % size) * size + x];
      const hU = heights[((y + 1) % size) * size + x];

      let nx = (hL - hR) * bumpStrength;
      let ny = (hD - hU) * bumpStrength;
      const nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx /= len;
      ny /= len;

      const p = idx * 4;
      normalData[p] = Math.round((nx * 0.5 + 0.5) * 255);
      normalData[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normalData[p + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      normalData[p + 3] = 255;

      // Micro-beads are glossy (low roughness ~0.08), dry mist between beads is satin-frosted (~0.52)
      const hVal = heights[idx];
      const rVal = hVal > 0.24 ? Math.max(0.06, 0.26 - hVal * 0.2) : 0.46 + rand() * 0.08;
      const byteR = Math.round(rVal * 255);
      roughData[p] = byteR;
      roughData[p + 1] = byteR;
      roughData[p + 2] = byteR;
      roughData[p + 3] = 255;
    }
  }

  const normalMap = new THREE.DataTexture(normalData, size, size);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(4, 2);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(roughData, size, size);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 2);
  roughnessMap.needsUpdate = true;

  return { normalMap, roughnessMap };
}

/**
 * Brushed aluminum albedo + roughness textures for realistic rims, shoulder, lid, and pull tab.
 */
export function createBrushedAluminumMaps(): {
  albedo: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (aCtx && rCtx) {
    aCtx.fillStyle = '#DBD5CF';
    aCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#484848';
    rCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const wave = Math.sin(y * 0.65) * 9 + Math.cos(y * 1.9) * 5;
      const shade = Math.min(242, Math.max(185, Math.round(218 + wave + (Math.random() - 0.5) * 16)));
      aCtx.fillStyle = `rgb(${shade},${shade - 2},${shade - 5})`;
      aCtx.fillRect(0, y, size, 1);

      const roughByte = Math.min(110, Math.max(38, Math.round(62 + (Math.random() - 0.5) * 32 - wave * 0.8)));
      rCtx.fillStyle = `rgb(${roughByte},${roughByte},${roughByte})`;
      rCtx.fillRect(0, y, size, 1);
    }
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { albedo, roughnessMap };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(18, 6, 10, 0.72)');
    grad.addColorStop(0.42, 'rgba(18, 6, 10, 0.34)');
    grad.addColorStop(0.76, 'rgba(18, 6, 10, 0.08)');
    grad.addColorStop(1, 'rgba(18, 6, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
