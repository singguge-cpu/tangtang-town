import * as THREE from 'three';
import { BUILDINGS, CROPS } from './data.js';

export function createFloatingLabel(text, bgColor = '#fffaf0', textColor = '#3c2a21') {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  // Rounded pill background
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(139, 94, 60, 0.35)';
  ctx.lineWidth = 6;
  const r = 34;
  ctx.beginPath();
  ctx.roundRect(10, 14, 340, 68, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 34px "Noto Sans SC", "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 180, 49);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(4.0, 1.06, 1);
  return sprite;
}

function createTree(x, z, scale = 1, isCherry = false) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7f5539, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.8, 8), trunkMat);
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliageColors = isCherry
    ? [0xffb7c5, 0xffccd5, 0xff8fab]
    : [0x52b788, 0x40916c, 0x74c69d];

  const puffs = [
    { pos: [0, 2.5, 0], r: 1.25 },
    { pos: [-0.7, 2.1, 0.35], r: 0.85 },
    { pos: [0.7, 2.15, -0.25], r: 0.9 },
    { pos: [0.1, 3.2, 0.1], r: 0.82 },
  ];

  puffs.forEach((p, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: foliageColors[idx % foliageColors.length],
      roughness: 0.82,
    });
    const sphere = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r, 1), mat);
    sphere.position.set(...p.pos);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    tree.add(sphere);
  });

  tree.scale.setScalar(scale);
  return tree;
}

function createFlowerPatch(x, z) {
  const patch = new THREE.Group();
  patch.position.set(x, 0, z);
  const colors = [0xff6b6b, 0xffd166, 0xff8fab, 0x90e0ef, 0xffffff];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 0.25 + Math.random() * 0.55;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6),
      new THREE.MeshStandardMaterial({ color: 0x52b788 })
    );
    stem.position.set(Math.cos(angle) * dist, 0.14, Math.sin(angle) * dist);
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.6 })
    );
    petal.position.set(Math.cos(angle) * dist, 0.3, Math.sin(angle) * dist);
    patch.add(stem, petal);
  }
  return patch;
}

function createBuilding(def) {
  const group = new THREE.Group();
  group.position.set(def.position.x, 0, def.position.z);

  const w = def.id === 'townhall' ? 7.6 : 6.4;
  const d = def.id === 'townhall' ? 6.0 : 5.4;
  const h = def.id === 'townhall' ? 4.4 : 3.8;

  // Stone foundation
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5),
    new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.9 })
  );
  base.position.y = 0.225;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  // Main walls
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: def.wallColor, roughness: 0.85 })
  );
  walls.position.y = 0.45 + h / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  // Pitched roof (4-sided pyramid rotated 45 deg or prism)
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.5, 4),
    new THREE.MeshStandardMaterial({ color: def.roofColor, roughness: 0.7 })
  );
  roof.position.y = 0.45 + h + 1.2;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  // Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.5, 0.75),
    new THREE.MeshStandardMaterial({ color: 0xb56576, roughness: 0.85 })
  );
  chimney.position.set(w * 0.28, 0.45 + h + 1.3, -d * 0.18);
  chimney.castShadow = true;
  group.add(chimney);

  // Wooden door
  const doorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.35, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x7f5539, roughness: 0.8 })
  );
  doorFrame.position.set(0, 1.55, d / 2 + 0.05);
  group.add(doorFrame);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 2.15, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.75 })
  );
  door.position.set(0, 1.5, d / 2 + 0.08);
  group.add(door);

  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.4, roughness: 0.3 })
  );
  knob.position.set(0.45, 1.48, d / 2 + 0.24);
  group.add(knob);

  // Awning over door
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.18, 1.15),
    new THREE.MeshStandardMaterial({ color: def.roofColor, roughness: 0.65 })
  );
  awning.position.set(0, 2.85, d / 2 + 0.52);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  group.add(awning);

  // Glowing windows
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffd166,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.8 });
  [-w * 0.3, w * 0.3].forEach((wx) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 0.18), winFrameMat);
    wf.position.set(wx, 2.35, d / 2 + 0.04);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.22), winMat);
    wg.position.set(wx, 2.35, d / 2 + 0.06);
    group.add(wf, wg);
  });

  // Glowing golden welcome mat in front of door
  const matMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.0, 0.06, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffb703,
      emissiveIntensity: 0.25,
      roughness: 0.6,
    })
  );
  matMesh.position.set(0, 0.04, d / 2 + 1.45);
  group.add(matMesh);

  // Floating nameplate
  const label = createFloatingLabel(`${def.emoji} ${def.name}`);
  label.position.set(0, 0.45 + h + 3.25, 0);
  group.add(label);

  return {
    group,
    collider: {
      minX: def.position.x - w / 2 - 0.5,
      maxX: def.position.x + w / 2 + 0.5,
      minZ: def.position.z - d / 2 - 0.5,
      maxZ: def.position.z + d / 2 + 0.45,
    },
  };
}

export function buildTownWorld(state) {
  const root = new THREE.Group();
  root.name = 'TownWorld';

  const colliders = [];
  const interactables = [];
  const animatedObjects = [];

  // Lush meadow ground
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(46, 48),
    new THREE.MeshStandardMaterial({ color: 0x8ac968, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = 'WalkableGround';
  root.add(ground);

  // Outer rolling meadow rim
  const outerRim = new THREE.Mesh(
    new THREE.RingGeometry(44, 75, 48),
    new THREE.MeshStandardMaterial({ color: 0x6ab04c, roughness: 1 })
  );
  outerRim.rotation.x = -Math.PI / 2;
  outerRim.position.y = -0.05;
  root.add(outerRim);

  // Cobblestone central plaza
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0xede0d4, roughness: 0.88 });
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(7.2, 32), plazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.02;
  plaza.receiveShadow = true;
  root.add(plaza);

  // Warm paths leading to buildings & farm
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.9 });
  const pathSegments = [
    { x: 0, z: -10.5, w: 3.2, d: 10 }, // to Town Hall
    { x: -7.5, z: -5.5, w: 12, d: 2.6, rot: 0.55 }, // to Home
    { x: 7.5, z: -5.5, w: 12, d: 2.6, rot: -0.55 }, // to Shop
    { x: 9.0, z: 6.5, w: 13, d: 2.6, rot: 0.62 }, // to Gym
    { x: -8.5, z: 7.0, w: 11, d: 2.8, rot: -0.45 }, // to Farm
  ];
  pathSegments.forEach((p) => {
    const seg = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), pathMat);
    seg.rotation.x = -Math.PI / 2;
    if (p.rot) seg.rotation.z = p.rot;
    seg.position.set(p.x, 0.018, p.z);
    seg.receiveShadow = true;
    root.add(seg);
  });

  // Central Plaza Fountain
  const fountain = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6ccc2, roughness: 0.8 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x48cae4,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.85,
  });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.65, 20), stoneMat);
  basin.position.y = 0.32;
  basin.castShadow = true;
  basin.receiveShadow = true;
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.55, 20), waterMat);
  pool.position.y = 0.42;
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.9, 14), stoneMat);
  pillar.position.y = 1.15;
  pillar.castShadow = true;
  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.35, 0.45, 16), stoneMat);
  topBowl.position.y = 2.05;
  fountain.add(basin, pool, pillar, topBowl);

  // Animated fountain water droplets
  const drops = [];
  for (let i = 0; i < 12; i++) {
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x90e0ef, transparent: true, opacity: 0.8 })
    );
    fountain.add(drop);
    drops.push({ mesh: drop, angle: (i / 12) * Math.PI * 2, phase: Math.random() });
  }
  animatedObjects.push((t) => {
    drops.forEach((d) => {
      const p = (t * 0.9 + d.phase) % 1;
      const r = 0.15 + p * 1.35;
      const y = 2.3 + Math.sin(p * Math.PI) * 0.9 - p * 1.4;
      d.mesh.position.set(Math.cos(d.angle) * r, Math.max(0.65, y), Math.sin(d.angle) * r);
    });
  });

  root.add(fountain);
  colliders.push({ minX: -2.4, maxX: 2.4, minZ: -2.4, maxZ: 2.4 });

  // Buildings
  Object.values(BUILDINGS).forEach((def) => {
    const b = createBuilding(def);
    root.add(b.group);
    colliders.push(b.collider);
    interactables.push({
      id: `enter_${def.id}`,
      type: 'building',
      buildingId: def.id,
      x: def.doorPos.x,
      z: def.doorPos.z,
      radius: 2.6,
      label: `进入 ${def.name}`,
    });
  });

  // === HAPPY FARM (开心农场) ===
  const farmGroup = new THREE.Group();
  const farmOrigin = { x: -16.5, z: 7.5 };
  root.add(farmGroup);

  const farmLabel = createFloatingLabel('🌱 开心农场 · 种植园', '#f4fff1', '#2d6a4f');
  farmLabel.position.set(farmOrigin.x + 3.6, 3.6, farmOrigin.z - 2.6);
  farmGroup.add(farmLabel);

  // Cute wooden fences around farm top & left
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xbc8a5f, roughness: 0.85 });
  for (let i = 0; i < 6; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.95, 0.22), fenceMat);
    post.position.set(farmOrigin.x - 1.6 + i * 2.1, 0.47, farmOrigin.z - 2.1);
    post.castShadow = true;
    farmGroup.add(post);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 0.14), fenceMat);
  rail.position.set(farmOrigin.x + 3.65, 0.65, farmOrigin.z - 2.1);
  farmGroup.add(rail);

  const plotMeshes = [];

  function rebuildPlotVisual(plotIndex, plotData) {
    const entry = plotMeshes[plotIndex];
    if (!entry) return;
    // Clear previous crop/sign group
    while (entry.dynamicGroup.children.length > 0) {
      entry.dynamicGroup.remove(entry.dynamicGroup.children[0]);
    }

    if (!plotData.unlocked) {
      entry.soilMat.color.setHex(0xb8a386);
      // Wooden lock sign
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8),
        new THREE.MeshStandardMaterial({ color: 0x8d5524 })
      );
      post.position.y = 0.38;
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.48, 0.1),
        new THREE.MeshStandardMaterial({ color: 0xe6ccb2 })
      );
      board.position.y = 0.78;
      entry.dynamicGroup.add(post, board);
      return;
    }

    entry.soilMat.color.setHex(plotData.watered ? 0x5c3a21 : 0x8b5a2b);

    if (!plotData.cropId) return;
    const crop = CROPS[plotData.cropId];
    if (!crop) return;

    const progress = plotData.ready ? 1 : plotData.progress;
    const stage = progress >= 1 ? 3 : progress >= 0.55 ? 2 : progress >= 0.2 ? 1 : 0;

    const leafMat = new THREE.MeshStandardMaterial({ color: crop.leafColor, roughness: 0.75 });
    const fruitMat = new THREE.MeshStandardMaterial({ color: crop.color, roughness: 0.55 });

    if (stage === 0) {
      // Cute tiny sprouts
      [-0.35, 0.35].forEach((ox) => {
        const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 8), leafMat);
        sprout.position.set(ox, 0.24, ox * 0.4);
        entry.dynamicGroup.add(sprout);
      });
    } else if (stage === 1) {
      // Medium leafy bushes
      [
        [-0.4, -0.35],
        [0.4, -0.35],
        [-0.4, 0.35],
        [0.4, 0.35],
      ].forEach(([ox, oz]) => {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), leafMat);
        bush.position.set(ox, 0.32, oz);
        bush.castShadow = true;
        entry.dynamicGroup.add(bush);
      });
    } else if (stage === 2) {
      // Tall plants with small buds
      [
        [-0.42, -0.38],
        [0.42, -0.38],
        [-0.42, 0.38],
        [0.42, 0.38],
      ].forEach(([ox, oz]) => {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), leafMat);
        bush.position.set(ox, 0.42, oz);
        bush.castShadow = true;
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), fruitMat);
        bud.position.set(ox, 0.65, oz);
        entry.dynamicGroup.add(bush, bud);
      });
    } else {
      // RIPE! Lush crops with vibrant fruits/flowers + golden star indicator
      [
        [-0.42, -0.4],
        [0.42, -0.4],
        [-0.42, 0.4],
        [0.42, 0.4],
      ].forEach(([ox, oz]) => {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 1), leafMat);
        bush.position.set(ox, 0.42, oz);
        bush.castShadow = true;
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), fruitMat);
        fruit.position.set(ox, 0.72, oz);
        fruit.castShadow = true;
        entry.dynamicGroup.add(bush, fruit);
      });

      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffd166,
          emissive: 0xffb703,
          emissiveIntensity: 0.6,
          roughness: 0.25,
        })
      );
      star.position.set(0, 1.45, 0);
      star.name = 'ReadyStar';
      entry.dynamicGroup.add(star);
    }
  }

  for (let i = 0; i < 12; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const px = farmOrigin.x + col * 2.55;
    const pz = farmOrigin.z + row * 2.65;

    const plotGroup = new THREE.Group();
    plotGroup.position.set(px, 0, pz);

    const border = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.18, 2.15),
      new THREE.MeshStandardMaterial({ color: 0xc99e72, roughness: 0.9 })
    );
    border.position.y = 0.09;
    border.receiveShadow = true;
    plotGroup.add(border);

    const soilMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.95 });
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 1.88), soilMat);
    soil.position.y = 0.12;
    soil.receiveShadow = true;
    soil.userData = { plotIndex: i };
    plotGroup.add(soil);

    const dynamicGroup = new THREE.Group();
    plotGroup.add(dynamicGroup);

    farmGroup.add(plotGroup);
    plotMeshes.push({ plotGroup, soilMat, dynamicGroup, x: px, z: pz });

    interactables.push({
      id: `plot_${i}`,
      type: 'plot',
      plotIndex: i,
      x: px,
      z: pz,
      radius: 1.95,
    });
  }

  // Animate ripe crop stars
  animatedObjects.push((t) => {
    plotMeshes.forEach((p, idx) => {
      const star = p.dynamicGroup.getObjectByName('ReadyStar');
      if (star) {
        star.rotation.y = t * 2.5 + idx;
        star.position.y = 1.42 + Math.sin(t * 4 + idx) * 0.14;
      }
    });
  });

  // === SCENIC DUCK POND (东南小池塘) ===
  const pondGroup = new THREE.Group();
  pondGroup.position.set(2.5, 0, 14.5);
  const pondWater = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 24),
    new THREE.MeshStandardMaterial({ color: 0x4cc9f0, roughness: 0.25, transparent: true, opacity: 0.88 })
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = 0.04;
  pondGroup.add(pondWater);

  // Cute yellow duck bobbing on pond
  const duck = new THREE.Group();
  const duckBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.5 })
  );
  duckBody.scale.set(1, 0.78, 1.25);
  const duckHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.5 })
  );
  duckHead.position.set(0, 0.28, 0.22);
  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.18, 8),
    new THREE.MeshStandardMaterial({ color: 0xf77f00 })
  );
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.25, 0.42);
  duck.add(duckBody, duckHead, beak);
  pondGroup.add(duck);

  animatedObjects.push((t) => {
    const a = t * 0.45;
    duck.position.set(Math.cos(a) * 1.8, 0.22 + Math.sin(t * 3) * 0.04, Math.sin(a) * 1.4);
    duck.rotation.y = -a;
  });

  root.add(pondGroup);
  colliders.push({ minX: -1.4, maxX: 6.4, minZ: 10.7, maxZ: 18.3 });

  // Perimeter Trees & Flowers
  const treeCoords = [
    [-24, -18, 1.2],
    [-21, -5, 1.05],
    [-25, 6, 1.25],
    [-22, 18, 1.1],
    [-11, 21, 1.0],
    [12, 22, 1.15],
    [24, 15, 1.2],
    [25, 0, 1.05],
    [23, -15, 1.25],
    [10, -24, 1.15],
    [-10, -24, 1.1],
  ];
  treeCoords.forEach(([x, z, s]) => root.add(createTree(x, z, s, false)));

  const flowerCoords = [
    [-6, -2],
    [6, -2],
    [-5.5, 4.5],
    [5.5, 4.5],
    [-10, -14],
    [10, -14],
    [9, 13],
    [-6, 15],
  ];
  flowerCoords.forEach(([x, z]) => root.add(createFlowerPatch(x, z)));

  // Cozy Plaza Benches
  const benchMat = new THREE.MeshStandardMaterial({ color: 0xa98467, roughness: 0.8 });
  [
    { x: -5.2, z: 0, rot: Math.PI / 2 },
    { x: 5.2, z: 0, rot: -Math.PI / 2 },
  ].forEach((b) => {
    const bench = new THREE.Group();
    bench.position.set(b.x, 0, b.z);
    bench.rotation.y = b.rot;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.65), benchMat);
    seat.position.y = 0.52;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.65, 0.12), benchMat);
    back.position.set(0, 0.88, -0.26);
    bench.add(seat, back);
    root.add(bench);
  });

  // Drifting Fluffy Clouds
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  for (let i = 0; i < 7; i++) {
    const cloud = new THREE.Group();
    cloud.position.set(-35 + i * 12, 16 + (i % 3) * 2.5, -22 + (i % 4) * 14);
    [
      [0, 0, 0, 1.8],
      [1.6, -0.2, 0.2, 1.3],
      [-1.5, -0.3, -0.1, 1.35],
    ].forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
      puff.position.set(cx, cy, cz);
      cloud.add(puff);
    });
    root.add(cloud);
    clouds.push(cloud);
  }
  animatedObjects.push((t, dt) => {
    clouds.forEach((c) => {
      c.position.x += dt * 0.75;
      if (c.position.x > 42) c.position.x = -42;
    });
  });

  // === BUILDABLE TOWN DECORATIONS (visible when unlocked in Town Hall!) ===
  const decoGroups = {};

  // 1. Cherry Blossom Trees
  const cherryGroup = new THREE.Group();
  [
    [-8.5, -1.5, 1.05],
    [8.5, -1.5, 1.05],
    [-4.5, -11.5, 0.95],
    [4.5, -11.5, 0.95],
  ].forEach(([x, z, s]) => cherryGroup.add(createTree(x, z, s, true)));
  root.add(cherryGroup);
  decoGroups.cherry_trees = cherryGroup;

  // 2. Flower Archway at Farm entrance
  const archGroup = new THREE.Group();
  archGroup.position.set(-7.4, 0, 7.2);
  archGroup.rotation.y = 0.45;
  const archMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.85 });
  const leftP = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), archMat);
  leftP.position.set(-1.5, 1.6, 0);
  const rightP = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), archMat);
  rightP.position.set(1.5, 1.6, 0);
  const topArc = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.18, 10, 20, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x52b788, roughness: 0.75 })
  );
  topArc.position.set(0, 3.1, 0);
  archGroup.add(leftP, rightP, topArc);
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * Math.PI;
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xff758f : 0xffd166 })
    );
    f.position.set(Math.cos(a) * 1.5, 3.1 + Math.sin(a) * 1.5, 0.15);
    archGroup.add(f);
  }
  root.add(archGroup);
  decoGroups.flower_arch = archGroup;

  // 3. Cafe Patio Seating
  const cafeGroup = new THREE.Group();
  [
    [8.2, 2.2],
    [10.8, 0.2],
  ].forEach(([cx, cz]) => {
    const set = new THREE.Group();
    set.position.set(cx, 0, cz);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x8d5524 })
    );
    pole.position.y = 1.3;
    const umbrella = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 0.65, 10),
      new THREE.MeshStandardMaterial({ color: 0xff758f, roughness: 0.6 })
    );
    umbrella.position.y = 2.65;
    umbrella.castShadow = true;
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 0.12, 14),
      new THREE.MeshStandardMaterial({ color: 0xfff8f0 })
    );
    table.position.y = 0.85;
    set.add(pole, umbrella, table);
    cafeGroup.add(set);
  });
  root.add(cafeGroup);
  decoGroups.cafe_patio = cafeGroup;

  // 4. Giant Spinning Windmill
  const windmillGroup = new THREE.Group();
  windmillGroup.position.set(-19, 0, -1.5);
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.85, 6.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff1e6, roughness: 0.85 })
  );
  tower.position.y = 3.1;
  tower.castShadow = true;
  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(1.35, 1.5, 12),
    new THREE.MeshStandardMaterial({ color: 0xe76f51, roughness: 0.7 })
  );
  cap.position.y = 6.9;
  const bladesHub = new THREE.Group();
  bladesHub.position.set(0, 5.4, 1.35);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.7 });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.2, 0.1), sailMat);
    blade.position.y = 1.6;
    const holder = new THREE.Group();
    holder.rotation.z = (i * Math.PI) / 2;
    holder.add(blade);
    bladesHub.add(holder);
  }
  windmillGroup.add(tower, cap, bladesHub);
  root.add(windmillGroup);
  decoGroups.windmill = windmillGroup;

  animatedObjects.push((t, dt) => {
    if (windmillGroup.visible) {
      bladesHub.rotation.z -= dt * 0.95;
    }
  });

  function syncWithState(currentState) {
    currentState.farmPlots.forEach((p, idx) => rebuildPlotVisual(idx, p));
    Object.keys(decoGroups).forEach((key) => {
      decoGroups[key].visible = Boolean(currentState.decorations[key]);
    });
  }

  syncWithState(state);

  return {
    root,
    colliders,
    interactables,
    syncWithState,
    update(t, dt) {
      animatedObjects.forEach((fn) => fn(t, dt));
    },
  };
}
