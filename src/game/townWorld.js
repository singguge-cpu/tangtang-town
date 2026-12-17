import * as THREE from 'three';
import { BUILDINGS, CROPS, VILLAGER_GREETINGS } from './data.js';
import { createNPC } from './character.js';

export function createFloatingLabel(text, bgColor = '#fffaf0', textColor = '#3c2a21') {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(139, 94, 60, 0.35)';
  ctx.lineWidth = 6;
  const r = 34;
  ctx.beginPath();
  ctx.roundRect(10, 14, 380, 68, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 32px "Noto Sans SC", "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 200, 49);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(4.3, 1.04, 1);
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

function createStreetLamp(x, z, lampBulbMaterials) {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0, z);

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3d405b, roughness: 0.6, metalness: 0.3 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 8), poleMat);
  pole.position.y = 1.8;
  pole.castShadow = true;

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.3, 8), poleMat);
  cap.position.y = 3.85;

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffb703,
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  lampBulbMaterials.push(bulbMat);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bulbMat);
  bulb.position.y = 3.55;

  lamp.add(pole, cap, bulb);
  return lamp;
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

function createBuilding(def, windowMaterials) {
  const group = new THREE.Group();
  group.position.set(def.position.x, 0, def.position.z);

  const w = def.width || 6.4;
  const d = def.depth || 5.4;
  const h = def.height || 3.8;

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5),
    new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.9 })
  );
  base.position.y = 0.225;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: def.wallColor, roughness: 0.85 })
  );
  walls.position.y = 0.45 + h / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.5, 4),
    new THREE.MeshStandardMaterial({ color: def.roofColor, roughness: 0.7 })
  );
  roof.position.y = 0.45 + h + 1.2;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 1.4, 0.7),
    new THREE.MeshStandardMaterial({ color: 0xb56576, roughness: 0.85 })
  );
  chimney.position.set(w * 0.28, 0.45 + h + 1.25, -d * 0.18);
  chimney.castShadow = true;
  group.add(chimney);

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

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.18, 1.2),
    new THREE.MeshStandardMaterial({ color: def.roofColor, roughness: 0.65 })
  );
  awning.position.set(0, 2.85, d / 2 + 0.54);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  group.add(awning);

  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffd166,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  windowMaterials.push(winMat);
  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.8 });
  [-w * 0.3, w * 0.3].forEach((wx) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 0.18), winFrameMat);
    wf.position.set(wx, 2.35, d / 2 + 0.04);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.22), winMat);
    wg.position.set(wx, 2.35, d / 2 + 0.06);
    group.add(wf, wg);
  });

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
  const lampBulbMaterials = [];
  const windowMaterials = [];

  // Massive sunlit meadow island
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(66, 64),
    new THREE.MeshStandardMaterial({ color: 0x8ac968, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = 'WalkableGround';
  root.add(ground);

  const outerRim = new THREE.Mesh(
    new THREE.RingGeometry(64, 110, 64),
    new THREE.MeshStandardMaterial({ color: 0x6ab04c, roughness: 1 })
  );
  outerRim.rotation.x = -Math.PI / 2;
  outerRim.position.y = -0.05;
  root.add(outerRim);

  // Central Cobblestone Plaza
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0xede0d4, roughness: 0.88 });
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(8.5, 36), plazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.02;
  plaza.receiveShadow = true;
  root.add(plaza);

  // Grand Boulevard & District Roads
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.9 });
  const roads = [
    // North-South Main Avenue (Town Hall -> Plaza -> Bridge -> Aquarium)
    { x: 0, z: -13.5, w: 3.8, d: 18 },
    { x: 0, z: 21, w: 3.8, d: 35 },
    // East-West Main Avenue (Farm/Clinic -> Plaza -> Market Street)
    { x: -16, z: 3, w: 32, d: 3.6 },
    { x: 20, z: 3, w: 36, d: 4.0 },
    // North Cultural Loop (Clinic -> Home -> Town Hall -> Library)
    { x: 0, z: -15.5, w: 38, d: 3.0 },
    { x: -29, z: -4, w: 3.0, d: 16 },
    // East Market Promenade (connecting Shop/Bakery & Boutique/Florist)
    { x: 26, z: 16, w: 20, d: 3.2 },
    // South Lakeside Promenade (Cinema -> Cat Cafe -> Aquarium -> Gym)
    { x: 0, z: 31, w: 46, d: 3.2 },
    { x: -24, z: 18, w: 3.2, d: 24 },
  ];
  roads.forEach((r) => {
    const seg = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), pathMat);
    seg.rotation.x = -Math.PI / 2;
    seg.position.set(r.x, 0.018, r.z);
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
    opacity: 0.86,
  });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.65, 20), stoneMat);
  basin.position.y = 0.32;
  basin.castShadow = true;
  basin.receiveShadow = true;
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.55, 20), waterMat);
  pool.position.y = 0.42;
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.9, 14), stoneMat);
  pillar.position.y = 1.15;
  pillar.castShadow = true;
  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.35, 0.45, 16), stoneMat);
  topBowl.position.y = 2.05;
  fountain.add(basin, pool, pillar, topBowl);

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
  colliders.push({ minX: -2.5, maxX: 2.5, minZ: -2.5, maxZ: 2.5 });

  // District Floating Signposts
  const signs = [
    { x: 25, z: 3, text: '🛍️ 东侧商业步行街', bg: '#fff3e6', color: '#8d4a1e' },
    { x: 0, z: -14.5, text: '🏛️ 北侧文化与生活区', bg: '#f4f0ff', color: '#4c3b6e' },
    { x: 0, z: 25.5, text: '🌊 南侧湖畔休闲公园', bg: '#eaf9ff', color: '#0b5c7a' },
  ];
  signs.forEach((s) => {
    const lbl = createFloatingLabel(s.text, s.bg, s.color);
    lbl.scale.set(4.5, 1.0, 1);
    lbl.position.set(s.x, 4.4, s.z);
    root.add(lbl);
  });

  // === ALL 12 ENTERABLE BUILDINGS ===
  Object.values(BUILDINGS).forEach((def) => {
    const b = createBuilding(def, windowMaterials);
    root.add(b.group);
    colliders.push(b.collider);
    interactables.push({
      id: `enter_${def.id}`,
      type: 'building',
      buildingId: def.id,
      x: def.doorPos.x,
      z: def.doorPos.z,
      radius: 2.7,
      label: `进入 ${def.emoji} ${def.name}`,
    });
  });

  // === EXPANDED 16-PLOT HAPPY FARM (西侧田园区) ===
  const farmGroup = new THREE.Group();
  const farmOrigin = { x: -24.5, z: 7.5 };
  root.add(farmGroup);

  const farmLabel = createFloatingLabel('🌱 开心农场 · 16块肥沃农田', '#f4fff1', '#2d6a4f');
  farmLabel.position.set(farmOrigin.x + 3.8, 3.8, farmOrigin.z - 2.6);
  farmGroup.add(farmLabel);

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
    while (entry.dynamicGroup.children.length > 0) {
      entry.dynamicGroup.remove(entry.dynamicGroup.children[0]);
    }

    if (!plotData.unlocked) {
      entry.soilMat.color.setHex(0xb8a386);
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
      [-0.35, 0.35].forEach((ox) => {
        const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 8), leafMat);
        sprout.position.set(ox, 0.24, ox * 0.4);
        entry.dynamicGroup.add(sprout);
      });
    } else if (stage === 1) {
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

  for (let i = 0; i < 16; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const px = farmOrigin.x + col * 2.5;
    const pz = farmOrigin.z + row * 2.55;

    const plotGroup = new THREE.Group();
    plotGroup.position.set(px, 0, pz);

    const border = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 0.18, 2.12),
      new THREE.MeshStandardMaterial({ color: 0xc99e72, roughness: 0.9 })
    );
    border.position.y = 0.09;
    border.receiveShadow = true;
    plotGroup.add(border);

    const soilMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.95 });
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.22, 1.85), soilMat);
    soil.position.y = 0.12;
    soil.receiveShadow = true;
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

  animatedObjects.push((t) => {
    plotMeshes.forEach((p, idx) => {
      const star = p.dynamicGroup.getObjectByName('ReadyStar');
      if (star) {
        star.rotation.y = t * 2.5 + idx;
        star.position.y = 1.42 + Math.sin(t * 4 + idx) * 0.14;
      }
    });
  });

  // === SOUTH SCENIC LAKE & WALKABLE WOODEN BRIDGE ===
  const lakeGroup = new THREE.Group();
  lakeGroup.position.set(0, 0, 17.5);
  const lakeWater = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x4cc9f0, roughness: 0.2, transparent: true, opacity: 0.88 })
  );
  lakeWater.rotation.x = -Math.PI / 2;
  lakeWater.position.y = 0.035;
  lakeGroup.add(lakeWater);

  // Wooden bridge across the center of the lake (x = -2.2 .. 2.2 walkable!)
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.82 });
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 9.4), bridgeMat);
  bridgeDeck.position.set(0, 0.14, 0);
  bridgeDeck.receiveShadow = true;
  bridgeDeck.castShadow = true;
  lakeGroup.add(bridgeDeck);

  [-2.1, 2.1].forEach((bx) => {
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 9.4), fenceMat);
    railBar.position.set(bx, 0.55, 0);
    railBar.castShadow = true;
    lakeGroup.add(railBar);
  });

  // Swimming yellow ducks on left & right sides of bridge
  const ducks = [];
  [-5.5, 5.5].forEach((dx, idx) => {
    const duck = new THREE.Group();
    const dBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffd166 })
    );
    dBody.scale.set(1, 0.78, 1.25);
    const dHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffd166 })
    );
    dHead.position.set(0, 0.28, 0.22);
    duck.add(dBody, dHead);
    lakeGroup.add(duck);
    ducks.push({ mesh: duck, cx: dx, phase: idx * 3 });
  });
  animatedObjects.push((t) => {
    ducks.forEach((d) => {
      const a = t * 0.5 + d.phase;
      d.mesh.position.set(d.cx + Math.cos(a) * 1.8, 0.2 + Math.sin(t * 3) * 0.04, Math.sin(a) * 1.7);
      d.mesh.rotation.y = -a;
    });
  });

  root.add(lakeGroup);
  // Colliders for left and right lake water (leaving bridge open in center!)
  colliders.push(
    { minX: -9.0, maxX: -2.4, minZ: 13.5, maxZ: 21.5 },
    { minX: 2.4, maxX: 9.0, minZ: 13.5, maxZ: 21.5 }
  );

  // === STROLLING 3D TOWN VILLAGERS ===
  const villagerDefs = [
    { cx: 0, cz: 0, rx: 6.5, rz: 6.5, speed: 0.35, shirt: 0xff758f, hair: 0x3b261d, greetIdx: 0 },
    { cx: 25, cz: 3, rx: 6.0, rz: 2.2, speed: 0.3, shirt: 0x52b788, hair: 0xd9d9d9, greetIdx: 1 },
    { cx: -6, cz: -15.5, rx: 6.5, rz: 1.5, speed: 0.28, shirt: 0x4ea8de, hair: 0x2b2d42, greetIdx: 2 },
    { cx: -4, cz: 31, rx: 7.5, rz: 1.6, speed: 0.32, shirt: 0xf4a261, hair: 0x5c4033, greetIdx: 3 },
  ];

  villagerDefs.forEach((v, idx) => {
    const npc = createNPC({ shirtColor: v.shirt, hairColor: v.hair, scale: 1.0 });
    const gInfo = VILLAGER_GREETINGS[v.greetIdx];
    const lbl = createFloatingLabel(`${gInfo.emoji} ${gInfo.name}`, '#ffffff', '#3b261d');
    lbl.scale.set(2.8, 0.68, 1);
    lbl.position.set(0, 2.35, 0);
    npc.add(lbl);
    root.add(npc);

    const inter = {
      id: `villager_${idx}`,
      type: 'villager',
      villagerIndex: v.greetIdx,
      x: v.cx,
      z: v.cz,
      radius: 2.3,
      label: `和 ${gInfo.emoji} ${gInfo.name} 聊聊天`,
    };
    interactables.push(inter);

    animatedObjects.push((t) => {
      const a = t * v.speed + idx * 1.7;
      const nx = v.cx + Math.cos(a) * v.rx;
      const nz = v.cz + Math.sin(a) * v.rz;
      const dx = -Math.sin(a) * v.rx;
      const dz = Math.cos(a) * v.rz;
      npc.position.set(nx, Math.abs(Math.sin(t * 7 + idx)) * 0.06, nz);
      npc.rotation.y = Math.atan2(dx, dz);
      inter.x = nx;
      inter.z = nz;
    });
  });

  // === STREETLAMPS ===
  const lampCoords = [
    [-6, -6],
    [6, -6],
    [-6, 6],
    [6, 6],
    [15, 0.5],
    [26, 0.5],
    [36, 0.5],
    [15, 6.5],
    [26, 6.5],
    [-12, -13],
    [12, -13],
    [-10, 29],
    [10, 29],
  ];
  lampCoords.forEach(([x, z]) => root.add(createStreetLamp(x, z, lampBulbMaterials)));

  // Scenic Perimeter & Park Trees
  const treeCoords = [
    [-38, -24, 1.3],
    [-38, -2, 1.2],
    [-40, 14, 1.25],
    [-38, 34, 1.3],
    [-22, 40, 1.2],
    [-6, 44, 1.15],
    [14, 42, 1.25],
    [32, 36, 1.3],
    [42, 20, 1.25],
    [44, 2, 1.2],
    [42, -16, 1.3],
    [28, -28, 1.2],
    [10, -35, 1.25],
    [-10, -35, 1.25],
    [-26, -30, 1.2],
    [-9, -22, 1.0],
    [9, -22, 1.0],
    [12, 18, 1.05],
    [-12, 18, 1.05],
  ];
  treeCoords.forEach(([x, z, s]) => root.add(createTree(x, z, s, false)));

  const flowerCoords = [
    [-6, -2],
    [6, -2],
    [-6, 8],
    [6, 8],
    [14, 12],
    [26, 20],
    [-11, -18],
    [11, -18],
    [-10, 24],
    [10, 24],
  ];
  flowerCoords.forEach(([x, z]) => root.add(createFlowerPatch(x, z)));

  // Cozy Plaza Benches
  const benchMat = new THREE.MeshStandardMaterial({ color: 0xa98467, roughness: 0.8 });
  [
    { x: -6.2, z: 0, rot: Math.PI / 2 },
    { x: 6.2, z: 0, rot: -Math.PI / 2 },
    { x: 26, z: 4.8, rot: 0 },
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
  for (let i = 0; i < 10; i++) {
    const cloud = new THREE.Group();
    cloud.position.set(-55 + i * 13, 19 + (i % 3) * 2.5, -35 + (i % 5) * 18);
    [
      [0, 0, 0, 2.0],
      [1.8, -0.2, 0.2, 1.4],
      [-1.7, -0.3, -0.1, 1.45],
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
      c.position.x += dt * 0.8;
      if (c.position.x > 65) c.position.x = -65;
    });
  });

  // === BUILDABLE TOWN DECORATIONS ===
  const decoGroups = {};

  const cherryGroup = new THREE.Group();
  [
    [-9.5, -3, 1.1],
    [9.5, -3, 1.1],
    [14, -10, 1.05],
    [26, -11, 1.05],
    [-5, -19, 1.0],
    [5, -19, 1.0],
  ].forEach(([x, z, s]) => cherryGroup.add(createTree(x, z, s, true)));
  root.add(cherryGroup);
  decoGroups.cherry_trees = cherryGroup;

  const archGroup = new THREE.Group();
  archGroup.position.set(-14.5, 0, 11.5);
  archGroup.rotation.y = Math.PI / 2;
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

  const cafeGroup = new THREE.Group();
  [
    [10.2, 7.5],
    [13.4, 7.5],
    [-10.2, 24.5],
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

  const windmillGroup = new THREE.Group();
  windmillGroup.position.set(-28, 0, 1);
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.9, 6.8, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff1e6, roughness: 0.85 })
  );
  tower.position.y = 3.4;
  tower.castShadow = true;
  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(1.4, 1.6, 12),
    new THREE.MeshStandardMaterial({ color: 0xe76f51, roughness: 0.7 })
  );
  cap.position.y = 7.5;
  const bladesHub = new THREE.Group();
  bladesHub.position.set(0, 5.8, 1.4);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.7 });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.4, 0.1), sailMat);
    blade.position.y = 1.7;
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

  function setLampGlow(intensity) {
    lampBulbMaterials.forEach((m) => {
      m.emissiveIntensity = intensity;
    });
    windowMaterials.forEach((m) => {
      m.emissiveIntensity = 0.25 + intensity * 0.45;
    });
  }

  syncWithState(state);

  return {
    root,
    colliders,
    interactables,
    syncWithState,
    setLampGlow,
    update(t, dt) {
      animatedObjects.forEach((fn) => fn(t, dt));
    },
  };
}
