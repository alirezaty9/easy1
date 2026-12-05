import * as THREE from 'three';

export function createPcbTexture(maxAnisotropy: number, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#121318';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle circuit trace grid
    ctx.strokeStyle = '#1e212b';
    ctx.lineWidth = 2;
    for (let i = 16; i < 512; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
    }

    ctx.strokeStyle = '#272b38';
    ctx.lineWidth = 1.5;
    for (let i = 20; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(180, i);
      ctx.lineTo(220, i + 16);
      ctx.lineTo(512, i + 16);
      ctx.stroke();
    }

    // Accent branding trace stripe
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, 440);
    ctx.lineTo(472, 440);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Solder pads
    ctx.fillStyle = '#525866';
    for (let x = 36; x < 480; x += 48) {
      for (let y = 36; y < 480; y += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLabelTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 192);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 12, 192);

    ctx.fillStyle = '#f4f4f5';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(title, 32, 82);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '22px sans-serif';
    ctx.fillText(subtitle, 32, 132);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWalnutTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5a3a24';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(30, 18, 10, 0.25)' : 'rgba(130, 88, 56, 0.14)';
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
    grad.addColorStop(0, 'rgba(9, 9, 11, 0.45)');
    grad.addColorStop(0.55, 'rgba(9, 9, 11, 0.18)');
    grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
