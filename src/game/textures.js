import * as THREE from 'three';

function makeCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createTownTextures() {
  // 1. Lush dappled meadow grass texture
  const grass = makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#7ec857';
      ctx.fillRect(0, 0, w, h);
      // Soft dappled patches
      for (let i = 0; i < 160; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = 18 + Math.random() * 44;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(147, 217, 98, 0.28)' : 'rgba(98, 175, 65, 0.24)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle grass blades & tiny clover dots
      for (let i = 0; i < 650; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(182, 232, 126, 0.45)' : 'rgba(72, 148, 52, 0.35)';
        ctx.fillRect(x, y, 2, 7);
      }
    },
    14,
    14
  );

  // 2. Warm European cobblestone plaza texture
  const cobblestone = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#d4c3b0';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const cols = 8;
      const cw = w / cols;
      const ch = h / rows;
      const tones = ['#efe4d6', '#e6d6c3', '#f4ebe0', '#decab4', '#ebdccb'];
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = tones[(r * 7 + c * 3 + 10) % tones.length];
          ctx.beginPath();
          ctx.roundRect(c * cw + offset + 2, r * ch + 2, cw - 4, ch - 4, 6);
          ctx.fill();
        }
      }
    },
    6,
    6
  );

  // 3. Town Avenue Asphalt + Sidewalk Curb Texture
  const road = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      // Cream stone curbs on edges
      ctx.fillStyle = '#e8dccb';
      ctx.fillRect(0, 0, w, h);
      // Warm slate-gray avenue center
      ctx.fillStyle = '#6f7480';
      ctx.fillRect(24, 0, w - 48, h);
      // Subtle asphalt speckle
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)';
        ctx.fillRect(26 + Math.random() * (w - 52), Math.random() * h, 3, 3);
      }
      // Dashed warm cream lane divider
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(w / 2 - 4, 18, 8, 56);
      ctx.fillRect(w / 2 - 4, 146, 8, 56);
    },
    1,
    6
  );

  // 4. Terracotta Roof Shingles
  const roofTiles = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = r % 2 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(0, r * rh, w, rh);
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, r * rh);
        ctx.lineTo(w, r * rh);
        ctx.stroke();
        const cols = 8;
        const cw = w / cols;
        const off = (r % 2) * (cw / 2);
        for (let c = 0; c <= cols; c++) {
          ctx.beginPath();
          ctx.moveTo(c * cw + off, r * rh);
          ctx.lineTo(c * cw + off, (r + 1) * rh);
          ctx.stroke();
        }
      }
    },
    3,
    3
  );

  // 5. Timber & Plaster Wall Texture (Township European cottage charm)
  const plasterWall = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      // Subtle plaster grain
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(139,94,60,0.04)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 6, 4);
      }
      // Subtle brick course at bottom
      ctx.fillStyle = 'rgba(139, 94, 60, 0.14)';
      ctx.fillRect(0, h - 42, w, 42);
      ctx.strokeStyle = 'rgba(110, 70, 42, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h - 42);
      ctx.lineTo(w, h - 42);
      ctx.stroke();
    },
    1,
    1
  );

  // 6. Plowed Farmland Soil Furrows
  const soilDry = makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = '#734820';
        ctx.fillRect(0, y, w, 6);
        ctx.fillStyle = '#9e6b3b';
        ctx.fillRect(0, y + 6, w, 4);
      }
    },
    1,
    1
  );

  const soilWet = makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#5a371b';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = '#422610';
        ctx.fillRect(0, y, w, 6);
        ctx.fillStyle = '#6c4424';
        ctx.fillRect(0, y + 6, w, 4);
      }
    },
    1,
    1
  );

  // 7. Sparkling Lake Water Texture
  const water = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#38b6e6';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.beginPath();
        ctx.ellipse(x, y, 16 + Math.random() * 18, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    4,
    3
  );

  // 8. Striped Awning Texture
  const awningStripe = makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      const stripes = 8;
      const sw = w / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#dddddd';
        ctx.fillRect(i * sw, 0, sw, h);
      }
    },
    2,
    1
  );

  return {
    grass,
    cobblestone,
    road,
    roofTiles,
    plasterWall,
    soilDry,
    soilWet,
    water,
    awningStripe,
  };
}
