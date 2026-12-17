import * as THREE from 'three';

const loader = new THREE.TextureLoader();

function loadTileTexture(url, repeatX = 1, repeatY = 1) {
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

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

let cachedTextures = null;

export function createTownTextures() {
  if (cachedTextures) return cachedTextures;

  // Bespoke Google AI-generated hand-painted studio textures!
  const grass = loadTileTexture('./textures/meadow_grass.jpg', 16, 16);
  const cobblestone = loadTileTexture('./textures/cobble_plaza.jpg', 4.5, 4.5);
  const roofTiles = loadTileTexture('./textures/roof_shingles.jpg', 2.6, 2.2);
  const plasterWall = loadTileTexture('./textures/tudor_wall.jpg', 1.35, 1.0);
  const woodParquet = loadTileTexture('./textures/wood_parquet.jpg', 3.5, 3.0);
  const painting = loadTileTexture('./textures/storybook_painting.jpg', 1, 1);

  // Town Avenue Asphalt + Sidewalk Curb Texture
  const road = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#ebe0cf';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c8b8a2';
      ctx.fillRect(20, 0, 5, h);
      ctx.fillRect(w - 25, 0, 5, h);
      ctx.fillStyle = '#6c727f';
      ctx.fillRect(25, 0, w - 50, h);
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)';
        ctx.fillRect(27 + Math.random() * (w - 54), Math.random() * h, 3, 3);
      }
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(w / 2 - 4, 18, 8, 56);
      ctx.fillRect(w / 2 - 4, 146, 8, 56);
    },
    1,
    6
  );

  // Plowed Farmland Soil Furrows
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

  // Sparkling Lake Water Texture
  const water = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#38b6e6';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 75; i++) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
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

  // Striped Awning Texture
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

  cachedTextures = {
    grass,
    cobblestone,
    road,
    roofTiles,
    plasterWall,
    woodParquet,
    painting,
    soilDry,
    soilWet,
    water,
    awningStripe,
  };
  return cachedTextures;
}
