import * as THREE from 'three';
import { BUILDINGS, CROPS, BARNS, VILLAGER_GREETINGS } from './data.js';
import { createNPC } from './character.js';
import { createTownTextures } from './textures.js';
import { VEHICLE_DEFS, createVehicleMesh } from './vehicles.js';

export function createFloatingLabel(text, bgColor = '#fffaf0', textColor = '#3c2a21') {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.strokeStyle = 'rgba(139, 94, 60, 0.4)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(10, 14, 400, 68, 34);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 31px "Noto Sans SC", "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 210, 49);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(4.5, 1.04, 1);
  return sprite;
}

function createTree(x, z, scale = 1, isCherry = false) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a4e32, roughness: 0.92 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 1.9, 8), trunkMat);
  trunk.position.y = 0.95;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliageColors = isCherry
    ? [0xffb7c5, 0xffccd5, 0xff8fab, 0xffe5ec]
    : [0x45a86a, 0x388e58, 0x64c27b, 0x7ed98b];

  const puffs = [
    { pos: [0, 2.55, 0], r: 1.3 },
    { pos: [-0.75, 2.15, 0.35], r: 0.9 },
    { pos: [0.75, 2.2, -0.25], r: 0.92 },
    { pos: [0.05, 3.3, 0.1], r: 0.85 },
    { pos: [-0.25, 2.45, -0.65], r: 0.78 },
  ];

  puffs.forEach((p, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: foliageColors[idx % foliageColors.length],
      roughness: 0.82,
    });
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r, 1), mat);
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

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2f3542, roughness: 0.5, metalness: 0.35 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.4, 8), poleMat);
  base.position.y = 0.2;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.6, 8), poleMat);
  pole.position.y = 2.0;
  pole.castShadow = true;

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.32, 8), poleMat);
  cap.position.y = 4.05;

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffb703,
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  lampBulbMaterials.push(bulbMat);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bulbMat);
  bulb.position.y = 3.74;

  lamp.add(base, pole, cap, bulb);
  return lamp;
}

function createFlowerPatch(x, z) {
  const patch = new THREE.Group();
  patch.position.set(x, 0, z);
  const colors = [0xff6b6b, 0xffd166, 0xff8fab, 0x90e0ef, 0xffffff];
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 0.28 + Math.random() * 0.55;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6),
      new THREE.MeshStandardMaterial({ color: 0x52b788 })
    );
    stem.position.set(Math.cos(angle) * dist, 0.14, Math.sin(angle) * dist);
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.55 })
    );
    petal.position.set(Math.cos(angle) * dist, 0.3, Math.sin(angle) * dist);
    patch.add(stem, petal);
  }
  return patch;
}

// === TOWNSHIP-GRADE MULTI-PART 3D ARCHITECTURE ===
function createTownshipBuilding(def, textures, windowMaterials) {
  const group = new THREE.Group();
  group.position.set(def.position.x, 0, def.position.z);

  const w = def.width || 6.8;
  const d = def.depth || 5.6;
  const h = def.height || 4.1;

  // 1. Stone foundation + front entry steps
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd8cbb8, roughness: 0.88 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6), stoneMat);
  base.position.y = 0.25;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 0.8), stoneMat);
  step1.position.set(0, 0.125, d / 2 + 0.55);
  group.add(step1);

  // 2. Textured plaster walls
  const wallMat = new THREE.MeshStandardMaterial({
    color: def.wallColor,
    map: textures.plasterWall,
    roughness: 0.85,
  });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  walls.position.y = 0.5 + h / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  // 3. European Timber Corner Pillars & Horizontal Trim Beam
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.82 });
  [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [-w / 2, d / 2],
    [w / 2, d / 2],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, h + 0.05, 0.28), timberMat);
    col.position.set(cx, 0.5 + h / 2, cz);
    col.castShadow = true;
    group.add(col);
  });
  const midTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, d + 0.16), timberMat);
  midTrim.position.y = 0.5 + h * 0.58;
  group.add(midTrim);

  // 4. Proper Gabled Pitched Roof with Shingle Texture & Overhangs
  const roofMat = new THREE.MeshStandardMaterial({
    color: def.roofColor,
    map: textures.roofTiles,
    roughness: 0.72,
  });
  const roofShape = new THREE.Shape();
  const rw = w / 2 + 0.55;
  const rh = 2.15;
  roofShape.moveTo(-rw, 0);
  roofShape.lineTo(0, rh);
  roofShape.lineTo(rw, 0);
  roofShape.closePath();

  const extrudeSettings = { depth: d + 0.9, bevelEnabled: false };
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, extrudeSettings);
  roofGeo.translate(0, 0, -(d + 0.9) / 2);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 0.5 + h;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Roof ridge beam
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, d + 1.05), timberMat);
  ridge.position.set(0, 0.5 + h + rh, 0);
  group.add(ridge);

  // Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.5, 0.75),
    new THREE.MeshStandardMaterial({ color: 0xb56576, roughness: 0.85 })
  );
  chimney.position.set(w * 0.3, 0.5 + h + 1.15, -d * 0.2);
  chimney.castShadow = true;
  group.add(chimney);

  // 5. Recessed Door + Striped Shop Awning
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.45, 0.24), timberMat);
  doorFrame.position.set(0, 1.65, d / 2 + 0.04);
  group.add(doorFrame);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.2, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.72 })
  );
  door.position.set(0, 1.6, d / 2 + 0.07);
  group.add(door);

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.16, 1.35),
    new THREE.MeshStandardMaterial({
      color: def.roofColor,
      map: textures.awningStripe,
      roughness: 0.65,
    })
  );
  awning.position.set(0, 3.0, d / 2 + 0.6);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  group.add(awning);

  // 6. Glowing Windows with Shutters & Blooming Flower Boxes
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffd166,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  windowMaterials.push(winMat);
  const shutterMat = new THREE.MeshStandardMaterial({ color: def.roofColor, roughness: 0.7 });

  [-w * 0.31, w * 0.31].forEach((wx) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.35, 0.18), timberMat);
    wf.position.set(wx, 2.2, d / 2 + 0.04);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.1, 0.22), winMat);
    wg.position.set(wx, 2.2, d / 2 + 0.06);

    // Side shutters
    [-0.78, 0.78].forEach((sx) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.3, 0.14), shutterMat);
      sh.position.set(wx + sx, 2.2, d / 2 + 0.06);
      group.add(sh);
    });

    // Window flower box
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.26, 0.36), timberMat);
    box.position.set(wx, 1.44, d / 2 + 0.22);
    const bush = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.2, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x52b788 })
    );
    bush.position.set(wx, 1.62, d / 2 + 0.22);
    const blossom = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xff6b81 })
    );
    blossom.position.set(wx, 1.75, d / 2 + 0.25);
    group.add(wf, wg, box, bush, blossom);
  });

  // Second-floor round attic window on front gable
  const atticWin = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.18, 16), winMat);
  atticWin.rotation.x = Math.PI / 2;
  atticWin.position.set(0, 0.5 + h + 0.9, d / 2 + 0.42);
  group.add(atticWin);

  // === STORYBOOK ARCHITECTURAL UPGRADES: Side Wing + Dormer + Porch Lantern + Garden Hedges ===
  // 1. Charming Side Wing Extension with its own pitched roof!
  const wingW = 2.1;
  const wingH = h * 0.68;
  const wingD = d * 0.64;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW, wingH, wingD), wallMat);
  wing.position.set(w / 2 + wingW / 2 - 0.15, 0.5 + wingH / 2, -0.35);
  wing.castShadow = true;
  wing.receiveShadow = true;
  const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(wingW * 0.92, 1.35, 4), roofMat);
  wingRoof.position.set(w / 2 + wingW / 2 - 0.15, 0.5 + wingH + 0.65, -0.35);
  wingRoof.rotation.y = Math.PI / 4;
  wingRoof.castShadow = true;
  const wingWin = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 0.2), winMat);
  wingWin.position.set(w / 2 + wingW / 2 - 0.15, 0.5 + wingH * 0.55, -0.35 + wingD / 2 + 0.04);
  group.add(wing, wingRoof, wingWin);

  // 2. Roof Dormer Window jutting from the roof slope!
  const dormerBox = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.05, 1.15), wallMat);
  dormerBox.position.set(-w * 0.24, 0.5 + h + 0.85, d * 0.18);
  const dormerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.72, 4), roofMat);
  dormerRoof.position.set(-w * 0.24, 0.5 + h + 1.65, d * 0.18);
  dormerRoof.rotation.y = Math.PI / 4;
  const dormerWin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.15), winMat);
  dormerWin.position.set(-w * 0.24, 0.5 + h + 0.85, d * 0.18 + 0.56);
  group.add(dormerBox, dormerRoof, dormerWin);

  // 3. Porch Timber Pillars + Hanging Warm Brass Lantern
  [-1.25, 1.25].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.5, 8), timberMat);
    post.position.set(px, 1.5, d / 2 + 0.95);
    post.castShadow = true;
    group.add(post);
  });
  const lanternBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0.85 })
  );
  lanternBulb.position.set(0, 2.68, d / 2 + 0.95);
  group.add(lanternBulb);

  // 4. Sculpted Lush Garden Hedges & Flowering Bushes hugging the foundation!
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x45a86a, roughness: 0.88 });
  const bloomMat = new THREE.MeshStandardMaterial({ color: def.roofColor, roughness: 0.6 });
  [
    [-w / 2 - 0.15, d / 2 + 0.45, 0.55],
    [-w / 2 + 0.55, d / 2 + 0.52, 0.42],
    [w / 2 + 0.15, d / 2 + 0.45, 0.55],
    [w / 2 - 0.55, d / 2 + 0.52, 0.42],
  ].forEach(([hx, hz, hr]) => {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(hr, 1), hedgeMat);
    bush.position.set(hx, hr * 0.65, hz);
    bush.castShadow = true;
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), bloomMat);
    fl.position.set(hx, hr * 1.18, hz + 0.18);
    group.add(bush, fl);
  });

  // 7. Signature 3D Rooftop / Facade Landmarks per Building Style!
  const roofTopY = 0.5 + h + rh;
  if (def.style === 'clocktower') {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.8, 2.1), wallMat);
    tower.position.set(0, roofTopY + 0.8, 0);
    tower.castShadow = true;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.1, 4), roofMat);
    spire.position.set(0, roofTopY + 3.2, 0);
    spire.rotation.y = Math.PI / 4;
    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.14, 20),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8dc, emissiveIntensity: 0.3 })
    );
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(0, roofTopY + 1.15, 1.06);
    group.add(tower, spire, clockFace);
  } else if (def.style === 'bakery') {
    // Giant 3D Strawberry Cake on the roof!
    const cakeBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.0, 0.85, 18),
      new THREE.MeshStandardMaterial({ color: 0xfff0f5 })
    );
    cakeBase.position.set(0, roofTopY + 0.45, 0.5);
    const icing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.98, 0.98, 0.22, 18),
      new THREE.MeshStandardMaterial({ color: 0xff758f })
    );
    icing.position.set(0, roofTopY + 0.92, 0.5);
    const berry = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xe63946 })
    );
    berry.position.set(0, roofTopY + 1.25, 0.5);
    group.add(cakeBase, icing, berry);
  } else if (def.style === 'cafe') {
    // Giant 3D Coffee Cup on the roof!
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.58, 1.05, 16),
      new THREE.MeshStandardMaterial({ color: 0xfff8eb })
    );
    cup.position.set(0, roofTopY + 0.55, 0.4);
    const coffee = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.1, 16),
      new THREE.MeshStandardMaterial({ color: 0x6f4e37 })
    );
    coffee.position.set(0, roofTopY + 1.06, 0.4);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.1, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0xfff8eb })
    );
    handle.position.set(0.78, roofTopY + 0.55, 0.4);
    group.add(cup, coffee, handle);
  } else if (def.style === 'clinic') {
    const crossMat = new THREE.MeshStandardMaterial({ color: 0xe63946, emissive: 0xe63946, emissiveIntensity: 0.3 });
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.18), crossMat);
    hBar.position.set(0, 0.5 + h + 0.95, d / 2 + 0.52);
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.1, 0.18), crossMat);
    vBar.position.set(0, 0.5 + h + 0.95, d / 2 + 0.52);
    group.add(hBar, vBar);
  } else if (def.style === 'cinema') {
    const marquee = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.85, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.5 })
    );
    marquee.position.set(0, 3.65, d / 2 + 0.35);
    group.add(marquee);
  } else if (def.style === 'classical') {
    const colMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    [-1.4, 1.4].forEach((cx) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.2, 12), colMat);
      pillar.position.set(cx, 2.1, d / 2 + 0.55);
      pillar.castShadow = true;
      group.add(pillar);
    });
  } else if (def.style === 'dollhouse') {
    // Fairytale pink princess turret + golden crown topper!
    const turret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 2.4, 14),
      new THREE.MeshStandardMaterial({ color: 0xffe5ec, roughness: 0.6 })
    );
    turret.position.set(-w * 0.28, roofTopY + 0.7, 0);
    turret.castShadow = true;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.25, 2.1, 14),
      new THREE.MeshStandardMaterial({ color: 0xff5c8a, roughness: 0.45 })
    );
    cone.position.set(-w * 0.28, roofTopY + 2.9, 0);
    const crown = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.55 })
    );
    crown.position.set(-w * 0.28, roofTopY + 4.2, 0);
    group.add(turret, cone, crown);
  }

  // Glowing golden welcome mat
  const matMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.0, 0.06, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffb703,
      emissiveIntensity: 0.28,
      roughness: 0.5,
    })
  );
  matMesh.position.set(0, 0.04, d / 2 + 1.55);
  group.add(matMesh);

  // Floating nameplate
  const label = createFloatingLabel(`${def.emoji} ${def.name}`);
  label.position.set(0, roofTopY + (def.style === 'clocktower' ? 4.8 : 2.35), 0);
  group.add(label);

  return {
    group,
    collider: {
      minX: def.position.x - w / 2 - 0.55,
      maxX: def.position.x + w / 2 + 0.55,
      minZ: def.position.z - d / 2 - 0.55,
      maxZ: def.position.z + d / 2 + 0.5,
    },
  };
}

// === CUTE 3D LIVESTOCK ANIMALS ===
function createCow() {
  const cow = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const black = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.8 });
  const pink = new THREE.MeshStandardMaterial({ color: 0xffb3c1, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 1.45), white);
  body.position.y = 0.72;
  body.castShadow = true;
  const spot = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.38, 0.52), black);
  spot.position.set(0, 0.78, 0.15);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.56), white);
  head.position.set(0, 1.02, 0.88);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.2), pink);
  snout.position.set(0, 0.9, 1.2);
  cow.add(body, spot, head, snout);
  [
    [-0.3, -0.5],
    [0.3, -0.5],
    [-0.3, 0.5],
    [0.3, 0.5],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.5, 8), black);
    leg.position.set(lx, 0.25, lz);
    cow.add(leg);
  });
  return cow;
}

function createChicken() {
  const ch = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xfffcf2, roughness: 0.8 });
  const red = new THREE.MeshStandardMaterial({ color: 0xe63946 });
  const orange = new THREE.MeshStandardMaterial({ color: 0xf77f00 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), white);
  body.scale.set(0.9, 0.9, 1.25);
  body.position.y = 0.34;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), white);
  head.position.set(0, 0.58, 0.24);
  const comb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.18), red);
  comb.position.set(0, 0.74, 0.24);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), orange);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.56, 0.42);
  ch.add(body, head, comb, beak);
  return ch;
}

function createSheep() {
  const sh = new THREE.Group();
  const wool = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.95 });
  const face = new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), wool);
  body.scale.set(0.95, 0.88, 1.25);
  body.position.y = 0.65;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), face);
  head.position.set(0, 0.82, 0.65);
  sh.add(body, head);
  [
    [-0.25, -0.35],
    [0.25, -0.35],
    [-0.25, 0.35],
    [0.25, 0.35],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.4, 8), face);
    leg.position.set(lx, 0.2, lz);
    sh.add(leg);
  });
  return sh;
}

export function buildTownWorld(state) {
  const root = new THREE.Group();
  root.name = 'TownWorld';

  const textures = createTownTextures();
  const colliders = [];
  const interactables = [];
  const animatedObjects = [];
  const lampBulbMaterials = [];
  const windowMaterials = [];

  // 1. Lush Textured Meadow Island
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(70, 64),
    new THREE.MeshStandardMaterial({ map: textures.grass, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = 'WalkableGround';
  root.add(ground);

  const outerRim = new THREE.Mesh(
    new THREE.RingGeometry(68, 120, 64),
    new THREE.MeshStandardMaterial({ color: 0x5ca844, roughness: 1 })
  );
  outerRim.rotation.x = -Math.PI / 2;
  outerRim.position.y = -0.05;
  root.add(outerRim);

  // 2. Cobblestone Central Plaza
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(9.2, 36),
    new THREE.MeshStandardMaterial({ map: textures.cobblestone, roughness: 0.88 })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.025;
  plaza.receiveShadow = true;
  root.add(plaza);

  // 3. Township-Style Asphalt + Curb Avenues
  const roadConfigs = [
    { x: 0, z: -13.5, w: 4.2, d: 18, rot: 0 },
    { x: 0, z: 21, w: 4.2, d: 35, rot: 0 },
    { x: -16, z: 3, w: 4.0, d: 34, rot: Math.PI / 2 },
    { x: 20, z: 3, w: 4.2, d: 38, rot: Math.PI / 2 },
    { x: 0, z: -15.5, w: 3.4, d: 42, rot: Math.PI / 2 },
    { x: -29, z: -4, w: 3.4, d: 18, rot: 0 },
    { x: 26, z: 16, w: 3.4, d: 20, rot: Math.PI / 2 },
    { x: 0, z: 31, w: 3.6, d: 48, rot: Math.PI / 2 },
    { x: -24, z: 18, w: 3.4, d: 24, rot: 0 },
  ];
  roadConfigs.forEach((r) => {
    const rTex = textures.road.clone();
    rTex.needsUpdate = true;
    rTex.repeat.set(1, Math.max(1, Math.round(r.d / 5.5)));
    const seg = new THREE.Mesh(
      new THREE.PlaneGeometry(r.w, r.d),
      new THREE.MeshStandardMaterial({ map: rTex, roughness: 0.9 })
    );
    seg.rotation.x = -Math.PI / 2;
    seg.rotation.z = r.rot;
    seg.position.set(r.x, 0.02, r.z);
    seg.receiveShadow = true;
    root.add(seg);
  });

  // 4. Central Plaza Fountain
  const fountain = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6ccc2, roughness: 0.78 });
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.water,
    color: 0x62d4f5,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88,
  });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.75, 0.7, 24), stoneMat);
  basin.position.y = 0.35;
  basin.castShadow = true;
  basin.receiveShadow = true;
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.58, 24), waterMat);
  pool.position.y = 0.44;
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 2.0, 16), stoneMat);
  pillar.position.y = 1.2;
  pillar.castShadow = true;
  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.38, 0.45, 16), stoneMat);
  topBowl.position.y = 2.15;
  fountain.add(basin, pool, pillar, topBowl);

  const drops = [];
  for (let i = 0; i < 14; i++) {
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xa8e6ff, transparent: true, opacity: 0.85 })
    );
    fountain.add(drop);
    drops.push({ mesh: drop, angle: (i / 14) * Math.PI * 2, phase: Math.random() });
  }
  animatedObjects.push((t, dt) => {
    textures.water.offset.x += dt * 0.08;
    textures.water.offset.y += dt * 0.04;
    drops.forEach((d) => {
      const p = (t * 0.9 + d.phase) % 1;
      const r = 0.15 + p * 1.45;
      const y = 2.4 + Math.sin(p * Math.PI) * 0.95 - p * 1.45;
      d.mesh.position.set(Math.cos(d.angle) * r, Math.max(0.68, y), Math.sin(d.angle) * r);
    });
  });
  root.add(fountain);
  colliders.push({ minX: -2.6, maxX: 2.6, minZ: -2.6, maxZ: 2.6 });

  // === 5. ALL 12 TOWNSHIP-STYLE ENTERABLE BUILDINGS ===
  Object.values(BUILDINGS).forEach((def) => {
    const b = createTownshipBuilding(def, textures, windowMaterials);
    root.add(b.group);
    colliders.push(b.collider);
    interactables.push({
      id: `enter_${def.id}`,
      type: 'building',
      buildingId: def.id,
      x: def.doorPos.x,
      z: def.doorPos.z,
      radius: 2.8,
      label: `进入 ${def.emoji} ${def.name}`,
    });
  });

  // === 6. TOWNSHIP HELICOPTER PAD & ANIMATED 3D HELICOPTER ===
  const heliPadPos = { x: 11.5, z: -10.5 };
  const heliPad = new THREE.Group();
  heliPad.position.set(heliPadPos.x, 0, heliPadPos.z);

  const padBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.0, 0.2, 24),
    new THREE.MeshStandardMaterial({ color: 0x5c677d, roughness: 0.85 })
  );
  padBase.position.y = 0.1;
  padBase.receiveShadow = true;
  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.4, 24),
    new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.y = 0.22;
  heliPad.add(padBase, padRing);

  // Cute 3D Delivery Helicopter!
  const heli = new THREE.Group();
  const heliBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.45 })
  );
  heliBody.scale.set(0.95, 0.85, 1.45);
  heliBody.position.y = 1.1;
  heliBody.castShadow = true;
  const heliCockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xcaf0f8, roughness: 0.15, metalness: 0.2 })
  );
  heliCockpit.position.set(0, 1.18, 0.65);
  const heliTail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.24, 2.1, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd166 })
  );
  heliTail.rotation.x = Math.PI / 2;
  heliTail.position.set(0, 1.25, -1.75);
  const rotorHub = new THREE.Group();
  rotorHub.position.set(0, 2.02, 0);
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.22), new THREE.MeshStandardMaterial({ color: 0x2b2d42 }));
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 3.8), new THREE.MeshStandardMaterial({ color: 0x2b2d42 }));
  rotorHub.add(blade1, blade2);
  heli.add(heliBody, heliCockpit, heliTail, rotorHub);
  heliPad.add(heli);

  const heliLabel = createFloatingLabel('🚁 直升机订单停机坪', '#e6f7f4', '#1d6b61');
  heliLabel.position.set(0, 3.6, 0);
  heliPad.add(heliLabel);
  root.add(heliPad);

  let heliFlightTimer = 0;
  animatedObjects.push((t, dt) => {
    rotorHub.rotation.y += dt * (heliFlightTimer > 0 ? 22 : 5.5);
    if (heliFlightTimer > 0) {
      heliFlightTimer = Math.max(0, heliFlightTimer - dt);
      const p = 1 - heliFlightTimer / 5.0; // 5-second scenic delivery loop
      const alt = Math.sin(p * Math.PI) * 11;
      const angle = p * Math.PI * 2;
      heli.position.set(Math.sin(angle) * 9, alt, (1 - Math.cos(angle)) * 7);
      heli.rotation.y = angle + Math.PI / 2;
    } else {
      heli.position.set(0, 0.05 + Math.sin(t * 2.5) * 0.05, 0);
      heli.rotation.y = 0.4;
    }
  });

  interactables.push({
    id: 'heli_pad',
    type: 'action',
    action: 'heli_orders',
    x: heliPadPos.x,
    z: heliPadPos.z + 2.8,
    radius: 3.0,
    label: '打开【🚁 直升机居民订单板】',
  });

  // === 7. TOWNSHIP STEAM TRAIN & RAILWAY STATION (North Edge z = -34) ===
  const railZ = -34;
  const railGroup = new THREE.Group();
  const railMetal = new THREE.MeshStandardMaterial({ color: 0x495057, metalness: 0.6, roughness: 0.4 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.9 });
  [-0.75, 0.75].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(118, 0.14, 0.16), railMetal);
    rail.position.set(0, 0.12, railZ + rz);
    railGroup.add(rail);
  });
  for (let x = -56; x <= 56; x += 2.2) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 2.2), tieMat);
    tie.position.set(x, 0.05, railZ);
    railGroup.add(tie);
  }

  // Station Platform
  const platform = new THREE.Mesh(new THREE.BoxGeometry(15, 0.45, 3.2), stoneMat);
  platform.position.set(0, 0.22, railZ + 2.9);
  platform.receiveShadow = true;
  const stationCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.25, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xc9184a, map: textures.roofTiles })
  );
  stationCanopy.position.set(0, 3.4, railZ + 2.9);
  stationCanopy.castShadow = true;
  [-5, 0, 5].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.0, 8), tieMat);
    post.position.set(px, 1.9, railZ + 2.9);
    railGroup.add(post);
  });
  const stationLabel = createFloatingLabel('🚂 梦想小火车货运站', '#fff3e6', '#8d2a2a');
  stationLabel.position.set(0, 4.9, railZ + 2.9);
  railGroup.add(platform, stationCanopy, stationLabel);

  // Cute 3D Steam Locomotive + 3 Cargo Cars!
  const trainMesh = new THREE.Group();
  trainMesh.position.set(0, 0.25, railZ);
  const locoBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.82, 2.8, 14),
    new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.45 })
  );
  locoBody.rotation.z = Math.PI / 2;
  locoBody.position.set(4.5, 1.1, 0);
  locoBody.castShadow = true;
  const locoCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 2.2, 1.7),
    new THREE.MeshStandardMaterial({ color: 0xffd166 })
  );
  locoCab.position.set(2.6, 1.45, 0);
  const stack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.18, 0.9, 10),
    new THREE.MeshStandardMaterial({ color: 0x2b2d42 })
  );
  stack.position.set(5.4, 2.1, 0);
  trainMesh.add(locoBody, locoCab, stack);

  const carColors = [0x4ea8de, 0x52b788, 0xf4a261];
  for (let i = 0; i < 3; i++) {
    const car = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.35, 1.65),
      new THREE.MeshStandardMaterial({ color: carColors[i], roughness: 0.65 })
    );
    car.position.set(-0.2 - i * 3.1, 1.0, 0);
    car.castShadow = true;
    trainMesh.add(car);
  }
  railGroup.add(trainMesh);
  root.add(railGroup);

  let trainTargetX = 0;
  animatedObjects.push((t, dt) => {
    const desired = state.train.status === 'away' ? 68 : 0;
    trainTargetX += (desired - trainTargetX) * Math.min(1, dt * 1.4);
    trainMesh.position.x = trainTargetX;
  });

  interactables.push({
    id: 'train_station',
    type: 'action',
    action: 'train_station',
    x: 0,
    z: railZ + 4.8,
    radius: 3.4,
    label: '打开【🚂 梦想小火车货运站】',
  });

  // === 8. 3 INTERACTIVE 3D LIVESTOCK BARNS (牧场养殖区) ===
  const barnStars = {};
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xbc8a5f, roughness: 0.85 });

  Object.values(BARNS).forEach((bDef) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(bDef.pos.x, 0, bDef.pos.z);

    // Fenced green pasture
    const pasture = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.12, 4.8),
      new THREE.MeshStandardMaterial({ color: 0x74c655, roughness: 0.95 })
    );
    pasture.position.y = 0.06;
    pasture.receiveShadow = true;
    bGroup.add(pasture);

    // Fence border rails
    [
      [0, -2.35, 6.2, 0.12],
      [0, 2.35, 6.2, 0.12],
      [-3.05, 0, 0.12, 4.8],
      [3.05, 0, 0.12, 4.8],
    ].forEach(([fx, fz, fw, fd]) => {
      const r = new THREE.Mesh(new THREE.BoxGeometry(fw, 0.12, fd), fenceMat);
      r.position.set(fx, 0.65, fz);
      bGroup.add(r);
    });

    // Cute mini red barn shelter in back corner
    const shelter = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.7, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xd64545, roughness: 0.8 })
    );
    shelter.position.set(-1.7, 0.85, -1.2);
    shelter.castShadow = true;
    const sRoof = new THREE.Mesh(
      new THREE.ConeGeometry(1.75, 1.0, 4),
      new THREE.MeshStandardMaterial({ color: 0xfff8f0 })
    );
    sRoof.position.set(-1.7, 2.2, -1.2);
    sRoof.rotation.y = Math.PI / 4;
    bGroup.add(shelter, sRoof);

    // 3D Animals inside!
    const animals = [];
    if (bDef.id === 'cow') {
      const c1 = createCow();
      c1.position.set(0.8, 0.12, 0.5);
      c1.rotation.y = -0.6;
      const c2 = createCow();
      c2.position.set(-0.9, 0.12, 1.0);
      c2.rotation.y = 0.8;
      bGroup.add(c1, c2);
      animals.push(c1, c2);
    } else if (bDef.id === 'chicken') {
      for (let i = 0; i < 3; i++) {
        const ch = createChicken();
        ch.position.set(-0.8 + i * 1.1, 0.12, 0.4 + (i % 2) * 0.9);
        ch.rotation.y = i * 1.4;
        bGroup.add(ch);
        animals.push(ch);
      }
    } else {
      const s1 = createSheep();
      s1.position.set(0.9, 0.12, 0.6);
      const s2 = createSheep();
      s2.position.set(-0.8, 0.12, 0.9);
      s2.rotation.y = 1.2;
      bGroup.add(s1, s2);
      animals.push(s1, s2);
    }

    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.7 })
    );
    star.position.set(0, 2.5, 0);
    bGroup.add(star);
    barnStars[bDef.id] = star;

    const bLbl = createFloatingLabel(`${bDef.emoji} ${bDef.name}`, '#fffdf2', '#5c3a21');
    bLbl.scale.set(3.8, 0.88, 1);
    bLbl.position.set(0, 3.4, 0);
    bGroup.add(bLbl);

    animatedObjects.push((t) => {
      animals.forEach((a, idx) => {
        a.position.y = 0.12 + Math.abs(Math.sin(t * 2.5 + idx)) * 0.08;
      });
      if (star.visible) {
        star.rotation.y = t * 2.4;
        star.position.y = 2.4 + Math.sin(t * 4) * 0.18;
      }
    });

    root.add(bGroup);
    colliders.push({
      minX: bDef.pos.x - 3.1,
      maxX: bDef.pos.x + 3.1,
      minZ: bDef.pos.z - 2.4,
      maxZ: bDef.pos.z + 2.4,
    });
    interactables.push({
      id: `barn_${bDef.id}`,
      type: 'barn',
      barnId: bDef.id,
      x: bDef.pos.x,
      z: bDef.pos.z + 3.1,
      radius: 2.8,
    });
  });

  // === 9. EXPANDED 16-PLOT HAPPY FARM (Plowed Furrow Soil!) ===
  const farmGroup = new THREE.Group();
  const farmOrigin = { x: -24.5, z: 7.5 };
  root.add(farmGroup);

  const farmLabel = createFloatingLabel('🌾 开心农场 · 16块肥沃农田', '#f4fff1', '#2d6a4f');
  farmLabel.position.set(farmOrigin.x + 3.8, 3.8, farmOrigin.z - 2.6);
  farmGroup.add(farmLabel);

  const plotMeshes = [];

  function rebuildPlotVisual(plotIndex, plotData) {
    const entry = plotMeshes[plotIndex];
    if (!entry) return;
    while (entry.dynamicGroup.children.length > 0) {
      entry.dynamicGroup.remove(entry.dynamicGroup.children[0]);
    }

    if (!plotData.unlocked) {
      entry.soilMat.map = null;
      entry.soilMat.color.setHex(0xb8a386);
      entry.soilMat.needsUpdate = true;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8), new THREE.MeshStandardMaterial({ color: 0x8d5524 }));
      post.position.y = 0.38;
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.48, 0.1), new THREE.MeshStandardMaterial({ color: 0xe6ccb2 }));
      board.position.y = 0.78;
      entry.dynamicGroup.add(post, board);
      return;
    }

    entry.soilMat.color.setHex(0xffffff);
    entry.soilMat.map = plotData.watered ? textures.soilWet : textures.soilDry;
    entry.soilMat.needsUpdate = true;

    if (!plotData.cropId) return;
    const crop = CROPS[plotData.cropId];
    if (!crop) return;

    const progress = plotData.ready ? 1 : plotData.progress;
    const stage = progress >= 1 ? 3 : progress >= 0.55 ? 2 : progress >= 0.2 ? 1 : 0;
    const leafMat = new THREE.MeshStandardMaterial({ color: crop.leafColor, roughness: 0.75 });
    const fruitMat = new THREE.MeshStandardMaterial({ color: crop.color, roughness: 0.5 });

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
        new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.65 })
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

    const border = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.18, 2.14), new THREE.MeshStandardMaterial({ color: 0xc99e72, roughness: 0.9 }));
    border.position.y = 0.09;
    border.receiveShadow = true;
    plotGroup.add(border);

    const soilMat = new THREE.MeshStandardMaterial({ map: textures.soilDry, roughness: 0.95 });
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 1.88), soilMat);
    soil.position.y = 0.12;
    soil.receiveShadow = true;
    plotGroup.add(soil);

    const dynamicGroup = new THREE.Group();
    plotGroup.add(dynamicGroup);

    farmGroup.add(plotGroup);
    plotMeshes.push({ plotGroup, soilMat, dynamicGroup, x: px, z: pz });
    interactables.push({ id: `plot_${i}`, type: 'plot', plotIndex: i, x: px, z: pz, radius: 1.95 });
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

  // === 10. SCENIC LAKE & WALKABLE BRIDGE ===
  const lakeGroup = new THREE.Group();
  lakeGroup.position.set(0, 0, 17.5);
  const lakeWater = new THREE.Mesh(new THREE.PlaneGeometry(18.5, 8.4), waterMat);
  lakeWater.rotation.x = -Math.PI / 2;
  lakeWater.position.y = 0.035;
  lakeGroup.add(lakeWater);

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

  const ducks = [];
  [-5.5, 5.5].forEach((dx, idx) => {
    const duck = new THREE.Group();
    const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffd166 }));
    dBody.scale.set(1, 0.78, 1.25);
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffd166 }));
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
  colliders.push(
    { minX: -9.2, maxX: -2.4, minZ: 13.4, maxZ: 21.6 },
    { minX: 2.4, maxX: 9.2, minZ: 13.4, maxZ: 21.6 }
  );

  // === 11. FLOATING COLORFUL HOT AIR BALLOON (Township Sky Charm!) ===
  const balloon = new THREE.Group();
  const bEnv = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xff6b7a, map: textures.awningStripe, roughness: 0.65 })
  );
  bEnv.scale.set(1, 1.22, 1);
  bEnv.position.y = 3.2;
  const basket = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), new THREE.MeshStandardMaterial({ color: 0xb08968 }));
  balloon.add(bEnv, basket);
  root.add(balloon);
  animatedObjects.push((t) => {
    const a = t * 0.14;
    balloon.position.set(Math.cos(a) * 26, 17.5 + Math.sin(t * 0.9) * 1.4, Math.sin(a) * 22);
  });

  // === 12. STROLLING VILLAGERS, STREETLAMPS, TREES, DECORATIONS ===
  const villagerDefs = [
    { cx: 0, cz: 0, rx: 6.8, rz: 6.8, speed: 0.35, shirt: 0xff758f, hair: 0x3b261d, greetIdx: 0 },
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
    const inter = { id: `villager_${idx}`, type: 'villager', villagerIndex: v.greetIdx, x: v.cx, z: v.cz, radius: 2.3, label: `和 ${gInfo.emoji} ${gInfo.name} 聊聊天` };
    interactables.push(inter);
    animatedObjects.push((t) => {
      const a = t * v.speed + idx * 1.7;
      const nx = v.cx + Math.cos(a) * v.rx;
      const nz = v.cz + Math.sin(a) * v.rz;
      npc.position.set(nx, Math.abs(Math.sin(t * 7 + idx)) * 0.06, nz);
      npc.rotation.y = Math.atan2(-Math.sin(a) * v.rx, Math.cos(a) * v.rz);
      inter.x = nx;
      inter.z = nz;
    });
  });

  [
    [-6.8, -6.8],
    [6.8, -6.8],
    [-6.8, 6.8],
    [6.8, 6.8],
    [15, 0.2],
    [26, 0.2],
    [36, 0.2],
    [15, 6.5],
    [26, 6.5],
    [-12, -13],
    [12, -13],
    [-10, 29],
    [10, 29],
  ].forEach(([x, z]) => root.add(createStreetLamp(x, z, lampBulbMaterials)));

  [
    [-40, -24, 1.3],
    [-42, -2, 1.2],
    [-40, 14, 1.25],
    [-38, 34, 1.3],
    [-22, 42, 1.2],
    [-6, 46, 1.15],
    [14, 44, 1.25],
    [34, 36, 1.3],
    [44, 20, 1.25],
    [45, 2, 1.2],
    [43, -16, 1.3],
    [28, -28, 1.2],
    [-26, -28, 1.2],
    [-9, -22, 1.0],
    [9, -22, 1.0],
    [12, 18, 1.05],
    [-12, 18, 1.05],
  ].forEach(([x, z, s]) => root.add(createTree(x, z, s, false)));

  [
    [-6.5, -2],
    [6.5, -2],
    [-6.5, 8],
    [6.5, 8],
    [14, 12],
    [26, 20],
    [-11, -18],
    [11, -18],
  ].forEach(([x, z]) => root.add(createFlowerPatch(x, z)));

  // Buildable Decorations
  const decoGroups = {};
  const cherryGroup = new THREE.Group();
  [
    [-10, -4, 1.1],
    [10, -4, 1.1],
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
  const topArc = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.18, 10, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0x52b788 }));
  topArc.position.set(0, 3.1, 0);
  archGroup.add(leftP, rightP, topArc);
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
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x8d5524 }));
    pole.position.y = 1.3;
    const umbrella = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 0.65, 10),
      new THREE.MeshStandardMaterial({ color: 0xff758f, map: textures.awningStripe })
    );
    umbrella.position.y = 2.65;
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 14), new THREE.MeshStandardMaterial({ color: 0xfff8f0 }));
    table.position.y = 0.85;
    set.add(pole, umbrella, table);
    cafeGroup.add(set);
  });
  root.add(cafeGroup);
  decoGroups.cafe_patio = cafeGroup;

  const windmillGroup = new THREE.Group();
  windmillGroup.position.set(-34, 0, 8);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.9, 7.2, 12), new THREE.MeshStandardMaterial({ color: 0xfff1e6, map: textures.plasterWall }));
  tower.position.y = 3.6;
  tower.castShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 12), new THREE.MeshStandardMaterial({ color: 0xe76f51, map: textures.roofTiles }));
  cap.position.y = 7.9;
  const bladesHub = new THREE.Group();
  bladesHub.position.set(0, 6.2, 1.45);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.7 });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.6, 0.1), sailMat);
    blade.position.y = 1.8;
    const holder = new THREE.Group();
    holder.rotation.z = (i * Math.PI) / 2;
    holder.add(blade);
    bladesHub.add(holder);
  }
  windmillGroup.add(tower, cap, bladesHub);
  root.add(windmillGroup);
  decoGroups.windmill = windmillGroup;

  animatedObjects.push((t, dt) => {
    if (windmillGroup.visible) bladesHub.rotation.z -= dt * 0.95;
  });

  // === 13. SCENIC OCEAN HORIZON & LAYERED PASTEL MOUNTAINS (Stunning Helicopter Vista!) ===
  const ocean = new THREE.Mesh(
    new THREE.RingGeometry(68, 220, 64),
    new THREE.MeshStandardMaterial({ color: 0x4cc9f0, roughness: 0.25, metalness: 0.08 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.25;
  root.add(ocean);

  const mountainColors = [0x89c2a3, 0x74b39b, 0x9bd1b5, 0xa8d5ba];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.15;
    const dist = 105 + (i % 3) * 18;
    const h = 18 + (i % 4) * 8;
    const r = 16 + (i % 3) * 6;
    const mtn = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 7),
      new THREE.MeshStandardMaterial({ color: mountainColors[i % mountainColors.length], roughness: 0.95 })
    );
    mtn.position.set(Math.cos(a) * dist, h / 2 - 1, Math.sin(a) * dist);
    root.add(mtn);
  }

  // === 14. GIANT LAKESIDE FERRIS WHEEL (浪漫湖畔摩天轮!) ===
  const ferris = new THREE.Group();
  ferris.position.set(34, 0, 29);
  const fBaseMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.5 });
  const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 13, 8), fBaseMat);
  leg1.position.set(-2.6, 6.0, 0);
  leg1.rotation.z = -0.22;
  const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 13, 8), fBaseMat);
  leg2.position.set(2.6, 6.0, 0);
  leg2.rotation.z = 0.22;
  ferris.add(leg1, leg2);

  const wheelHub = new THREE.Group();
  wheelHub.position.set(0, 12.2, 0.5);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(7.2, 0.24, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.25 })
  );
  wheelHub.add(rim);
  const gondolaColors = [0xff758f, 0x4ea8de, 0xffcb3b, 0x52b788, 0xa29bfe, 0xf4a261];
  const gondolas = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.14, 14.4, 0.14), fBaseMat);
    spoke.rotation.z = a;
    wheelHub.add(spoke);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.15, 1.1),
      new THREE.MeshStandardMaterial({ color: gondolaColors[i % gondolaColors.length], roughness: 0.45 })
    );
    cabin.position.set(Math.cos(a) * 7.2, Math.sin(a) * 7.2, 0);
    wheelHub.add(cabin);
    gondolas.push(cabin);
  }
  ferris.add(wheelHub);
  const ferrisLbl = createFloatingLabel('🎡 湖畔浪漫摩天轮', '#fff0f5', '#9d174d');
  ferrisLbl.position.set(0, 21.2, 0);
  ferris.add(ferrisLbl);
  root.add(ferris);
  animatedObjects.push((t, dt) => {
    wheelHub.rotation.z += dt * 0.25;
    gondolas.forEach((g) => (g.rotation.z = -wheelHub.rotation.z));
  });

  // Ferris Wheel Ride Ticket Booth!
  const ticketBooth = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 2.1, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xff758f, roughness: 0.55 })
  );
  ticketBooth.position.set(34, 1.05, 34.5);
  ticketBooth.castShadow = true;
  root.add(ticketBooth);
  interactables.push({
    id: 'ferris_ride',
    type: 'ferris_ride',
    x: 34,
    z: 36.2,
    radius: 3.0,
    label: '购票乘坐 🎡 湖畔浪漫摩天轮（🪙25 · 高空俯瞰全镇！）',
  });
  const ferrisRideData = { ferris, wheelHub, gondolas };

  // === 14B. PERIMETER & OUT-OF-TOWN SCENIC RAILWAY + DRIVEABLE STEAM TRAIN ===
  const loopCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.15, -46),
      new THREE.Vector3(34, 0.15, -42),
      new THREE.Vector3(49, 0.15, -12),
      new THREE.Vector3(49, 0.15, 22),
      new THREE.Vector3(36, 0.15, 48),
      new THREE.Vector3(0, 0.15, 52),
      new THREE.Vector3(-36, 0.15, 48),
      new THREE.Vector3(-50, 0.15, 18),
      new THREE.Vector3(-49, 0.15, -18),
      new THREE.Vector3(-34, 0.15, -42),
    ],
    true
  );

  // Out-of-Town Scenic Ocean & Mountain Viaduct Excursion Loop!
  const excursionCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.15, -46),
      new THREE.Vector3(24, 0.35, -56),
      new THREE.Vector3(46, 0.85, -80),
      new THREE.Vector3(28, 1.15, -106),
      new THREE.Vector3(0, 1.2, -112),
      new THREE.Vector3(-28, 1.15, -106),
      new THREE.Vector3(-46, 0.85, -80),
      new THREE.Vector3(-24, 0.35, -56),
    ],
    true
  );

  const buildTrackCurve = (curve, samples, isBridge = false) => {
    const tGroup = new THREE.Group();
    const tieM = new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.9 });
    const railM = new THREE.MeshStandardMaterial({ color: 0x495057, metalness: 0.55, roughness: 0.35 });
    const pierM = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.85 });

    for (let i = 0; i < samples; i++) {
      const u = i / samples;
      const pt = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      const yaw = Math.atan2(tan.x, tan.z);

      const tie = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 0.42), tieM);
      tie.position.copy(pt);
      tie.rotation.y = yaw;
      tGroup.add(tie);

      if (isBridge && i % 4 === 0 && pt.z < -58) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 2.4, 8), pierM);
        pier.position.set(pt.x, pt.y - 1.2, pt.z);
        tGroup.add(pier);
      }
    }
    // Dual continuous steel rails
    [-0.78, 0.78].forEach((offset) => {
      const pts = [];
      for (let i = 0; i <= samples; i++) {
        const u = (i % samples) / samples;
        const pt = curve.getPointAt(u);
        const tan = curve.getTangentAt(u).normalize();
        const right = new THREE.Vector3(-tan.z, 0, tan.x);
        pts.push(pt.clone().addScaledVector(right, offset).add(new THREE.Vector3(0, 0.12, 0)));
      }
      const railCurve = new THREE.CatmullRomCurve3(pts, true);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(railCurve, samples * 2, 0.08, 6, true), railM);
      tGroup.add(tube);
    });
    return tGroup;
  };

  root.add(buildTrackCurve(loopCurve, 120, false));
  root.add(buildTrackCurve(excursionCurve, 95, true));

  // Driveable Multi-Car Scenic Steam Train (Locomotive + 3 Passenger/Cargo Cars!)
  const driveTrainCars = [];
  for (let i = 0; i < 4; i++) {
    const carG = new THREE.Group();
    if (i === 0) {
      const boiler = new THREE.Mesh(
        new THREE.CylinderGeometry(0.82, 0.82, 3.0, 14),
        new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.4 })
      );
      boiler.rotation.x = Math.PI / 2;
      boiler.position.set(0, 1.15, 0.6);
      boiler.castShadow = true;
      const cab = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 2.25, 1.85),
        new THREE.MeshStandardMaterial({ color: 0xffd166 })
      );
      cab.position.set(0, 1.48, -1.2);
      cab.castShadow = true;
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.18, 0.95, 10),
        new THREE.MeshStandardMaterial({ color: 0x2b2d42 })
      );
      stack.position.set(0, 2.18, 1.55);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffd166, emissiveIntensity: 0.9 })
      );
      lamp.position.set(0, 1.2, 2.15);
      const tLbl = createFloatingLabel('🚂 驾驶观光小火车（环镇/出镇）', '#fff3e6', '#9b1d20');
      tLbl.scale.set(4.2, 0.85, 1);
      tLbl.position.set(0, 3.55, 0);
      carG.add(boiler, cab, stack, lamp, tLbl);
      carG.userData.label = tLbl;
    } else {
      const colors = [0x4ea8de, 0x52b788, 0xff758f];
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.55, 3.1),
        new THREE.MeshStandardMaterial({ color: colors[(i - 1) % 3], roughness: 0.55 })
      );
      body.position.y = 1.15;
      body.castShadow = true;
      const roofC = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.2, 3.25),
        new THREE.MeshStandardMaterial({ color: 0xfff8f0 })
      );
      roofC.position.y = 2.0;
      carG.add(body, roofC);
    }
    root.add(carG);
    driveTrainCars.push(carG);
  }

  const scenicTrain = {
    cars: driveTrainCars,
    loopCurve,
    excursionCurve,
    route: 'loop', // 'loop' | 'excursion'
    u: 0.0,
    speed: 0,
    isPiloted: false,
    interactable: {
      id: 'vehicle_train',
      type: 'vehicle',
      vehicleId: 'train',
      x: 0,
      z: -46,
      radius: 4.0,
      label: '登上 🚂 梦想观光小火车亲自驾驶（可环镇/驶出小镇！）',
    },
  };
  interactables.push(scenicTrain.interactable);

  // Position scenic train cars along active curve helper
  function updateScenicTrainVisual() {
    const curve = scenicTrain.route === 'excursion' ? excursionCurve : loopCurve;
    const totalLen = curve.getLength();
    const carSpacingU = 4.4 / totalLen;
    driveTrainCars.forEach((car, idx) => {
      const cu = ((scenicTrain.u - idx * carSpacingU) % 1 + 1) % 1;
      const pt = curve.getPointAt(cu);
      const tan = curve.getTangentAt(cu);
      car.position.copy(pt);
      car.rotation.y = Math.atan2(tan.x, tan.z);
    });
    const headPos = driveTrainCars[0].position;
    scenicTrain.interactable.x = headPos.x;
    scenicTrain.interactable.z = headPos.z;
  }
  updateScenicTrainVisual();

  // === 14C. INTERACTIVE CONSTRUCTION SITE & TOWER CRANE (梦想建筑工地!) ===
  const siteGroup = new THREE.Group();
  const siteCenter = { x: -37, z: 22 };
  siteGroup.position.set(siteCenter.x, 0, siteCenter.z);

  // Gravel construction pad
  const sitePad = new THREE.Mesh(
    new THREE.PlaneGeometry(17, 22),
    new THREE.MeshStandardMaterial({ color: 0xd4b483, roughness: 0.98 })
  );
  sitePad.rotation.x = -Math.PI / 2;
  sitePad.position.y = 0.03;
  sitePad.receiveShadow = true;
  siteGroup.add(sitePad);

  const siteLabel = createFloatingLabel('🏗️ 梦想建筑工地 · 塔吊与工程车', '#fff8d6', '#7c4700');
  siteLabel.scale.set(4.8, 1.0, 1);
  siteLabel.position.set(0, 4.6, -9.5);
  siteGroup.add(siteLabel);

  // Red/white traffic cones & stacked brick pallets
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xff5a1f, roughness: 0.5 });
  [
    [-7.5, -9.5],
    [7.5, -9.5],
    [-7.5, 9.5],
    [7.5, 9.5],
    [0, -9.5],
  ].forEach(([cx, cz]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 10), coneMat);
    cone.position.set(cx, 0.36, cz);
    cone.castShadow = true;
    siteGroup.add(cone);
  });

  // Stacked Red Bricks + Steel Girders + Under-construction building frame
  const brickMat = new THREE.MeshStandardMaterial({ color: 0xc1493b, roughness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x6c757d, metalness: 0.55, roughness: 0.4 });
  const bricksStack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.6), brickMat);
  bricksStack.position.set(4.5, 0.55, -5.5);
  bricksStack.castShadow = true;
  siteGroup.add(bricksStack);

  // Under-construction steel frame building
  const frameX = -3.8;
  const frameZ = 5.5;
  [-2.2, 2.2].forEach((fx) => {
    [-2.2, 2.2].forEach((fz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.26, 6.2, 0.26), steelMat);
      col.position.set(frameX + fx, 3.1, frameZ + fz);
      col.castShadow = true;
      siteGroup.add(col);
    });
  });
  [3.0, 6.0].forEach((fy) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.24, 4.8), new THREE.MeshStandardMaterial({ color: 0xc9c5ba }));
    slab.position.set(frameX, fy, frameZ);
    siteGroup.add(slab);
  });

  // === TOWERING YELLOW 3D TOWER CRANE (Interactive!) ===
  const cranePos = { x: siteCenter.x - 4.2, z: siteCenter.z - 5.2 };
  const craneRoot = new THREE.Group();
  craneRoot.position.set(cranePos.x, 0, cranePos.z);

  const craneYellow = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.4, metalness: 0.2 });
  const craneBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.8, 2.8), new THREE.MeshStandardMaterial({ color: 0x6c757d }));
  craneBase.position.y = 0.4;
  const mast = new THREE.Mesh(new THREE.BoxGeometry(1.15, 16.5, 1.15), craneYellow);
  mast.position.y = 8.65;
  mast.castShadow = true;
  craneRoot.add(craneBase, mast);

  const jibPivot = new THREE.Group();
  jibPivot.position.set(0, 16.8, 0);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 1.9), craneYellow);
  cab.position.set(0, 0.2, 0.6);
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.2), new THREE.MeshStandardMaterial({ color: 0x90e0ef, roughness: 0.2 }));
  cabGlass.position.set(0, 0.35, 1.56);

  // Horizontal Jib Arm & Counterweight
  const jibArm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 16.5), craneYellow);
  jibArm.position.set(0, 0.9, 5.2);
  jibArm.castShadow = true;
  const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 2.2), new THREE.MeshStandardMaterial({ color: 0x495057 }));
  counterWeight.position.set(0, 0.8, -3.2);
  const apex = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.6, 4), craneYellow);
  apex.position.set(0, 2.6, 0);
  apex.rotation.y = Math.PI / 4;

  // Moving Trolley + Telescoping Cable + Cargo Hook!
  const trolley = new THREE.Group();
  trolley.position.set(0, 0.35, 8.0);
  const trolleyBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 1.1), new THREE.MeshStandardMaterial({ color: 0x2b2d42 }));
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), new THREE.MeshStandardMaterial({ color: 0x222222 }));
  cable.position.y = -3.5;
  cable.scale.y = 7.0;
  const hookGroup = new THREE.Group();
  hookGroup.position.y = -7.0;
  const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), craneYellow);
  const cargoBeam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 0.55), brickMat);
  cargoBeam.position.y = -0.65;
  cargoBeam.castShadow = true;
  hookGroup.add(hookBlock, cargoBeam);
  trolley.add(trolleyBox, cable, hookGroup);

  jibPivot.add(cab, cabGlass, jibArm, counterWeight, apex, trolley);
  craneRoot.add(jibPivot);

  const craneLbl = createFloatingLabel('🏗️ 操控巨型塔吊', '#fff3cc', '#7c4700');
  craneLbl.scale.set(3.4, 0.8, 1);
  craneLbl.position.set(0, 3.6, 0);
  craneRoot.add(craneLbl);

  root.add(siteGroup, craneRoot);
  colliders.push({ minX: cranePos.x - 1.5, maxX: cranePos.x + 1.5, minZ: cranePos.z - 1.5, maxZ: cranePos.z + 1.5 });
  interactables.push({
    id: 'tower_crane',
    type: 'crane',
    x: cranePos.x + 2.4,
    z: cranePos.z + 2.0,
    radius: 3.2,
    label: '登上并操控 🏗️ 巨型建筑塔吊（吊装建材赚金币与红砖！）',
  });

  const towerCrane = {
    root: craneRoot,
    jibPivot,
    trolley,
    cable,
    hookGroup,
    yaw: 0.4,
    trolleyZ: 8.0,
    cableLen: 7.0,
  };

  // === 15. PARKED INTERACTIVE 3D VEHICLES (7 ground/air vehicles — train is handled separately!) ===
  const vehicles = {};
  Object.values(VEHICLE_DEFS).forEach((vDef) => {
    if (vDef.id === 'train') return;
    const vObj = createVehicleMesh(vDef.id);
    vObj.group.position.set(vDef.spawn.x, 0, vDef.spawn.z);
    vObj.group.rotation.y = vDef.id === 'helicopter' ? 0.4 : Math.PI / 2;

    const vLbl = createFloatingLabel(`${vDef.emoji} ${vDef.name}`, '#ffffff', '#1d3557');
    vLbl.scale.set(3.4, 0.78, 1);
    vLbl.position.set(0, vDef.id === 'bus' ? 3.8 : 2.9, 0);
    vObj.group.add(vLbl);
    vObj.label = vLbl;

    root.add(vObj.group);
    const inter = {
      id: `vehicle_${vDef.id}`,
      type: 'vehicle',
      vehicleId: vDef.id,
      x: vDef.spawn.x,
      z: vDef.spawn.z,
      radius: 3.2,
      label: vDef.type === 'air' ? `登上 ${vDef.emoji} ${vDef.name} 升空驾驶！` : `乘坐并驾驶 ${vDef.emoji} ${vDef.name}`,
    };
    interactables.push(inter);
    vehicles[vDef.id] = {
      ...vObj,
      def: vDef,
      interactable: inter,
      sirenOn: false,
      isPiloted: false,
      actionAnim: 0,
    };
  });

  // === 16. 5 FLOATING GOLDEN SKY RINGS (Fly Helicopter Through for Rewards!) ===
  const skyRingCoords = [
    { x: 0, y: 14, z: 0 },
    { x: 24, y: 16, z: 5 },
    { x: -20, y: 15, z: 12 },
    { x: 0, y: 17, z: -24 },
    { x: 26, y: 18, z: 26 },
  ];
  const skyRings = skyRingCoords.map((c, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.28, 12, 28),
      new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0xffb703,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      })
    );
    ring.position.set(c.x, c.y, c.z);
    root.add(ring);
    return { mesh: ring, cooldown: 0, baseY: c.y, idx };
  });
  animatedObjects.push((t, dt) => {
    skyRings.forEach((r) => {
      r.mesh.rotation.y = t * 1.1 + r.idx;
      r.mesh.position.y = r.baseY + Math.sin(t * 2 + r.idx) * 0.6;
      if (r.cooldown > 0) {
        r.cooldown = Math.max(0, r.cooldown - dt);
        r.mesh.visible = r.cooldown <= 0;
      }
    });
  });

  // === 17. 5 GOLDEN TREASURE CHESTS ACROSS THE 5 DISTRICTS ===
  const chestCoords = [
    { id: 'chest_plaza', x: -8.5, z: -6.5, coins: 85, cash: 2 },
    { id: 'chest_market', x: 37, z: 3, coins: 110, cash: 2 },
    { id: 'chest_lake', x: -10, z: 35, coins: 120, cash: 3 },
    { id: 'chest_ferris', x: 30, z: 33, coins: 140, cash: 3 },
    { id: 'chest_north', x: 25, z: -26, coins: 130, cash: 3 },
  ];
  const chestMeshes = {};
  chestCoords.forEach((c) => {
    const cg = new THREE.Group();
    cg.position.set(c.x, 0, c.z);
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.72, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.6 })
    );
    box.position.y = 0.36;
    box.castShadow = true;
    const goldBand = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.16, 0.85),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.45, metalness: 0.4 })
    );
    goldBand.position.y = 0.56;
    cg.add(box, goldBand);
    root.add(cg);
    chestMeshes[c.id] = cg;

    interactables.push({
      id: c.id,
      type: 'chest',
      chest: c,
      x: c.x,
      z: c.z,
      radius: 2.3,
      label: '开启神秘金色宝箱 🎁',
    });
  });

  // === 18. AMBIENT WEATHER PARTICLES (Sakura Petals / Night Fireflies) ===
  const weatherParticles = [];
  const petalGeo = new THREE.SphereGeometry(0.14, 6, 6);
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xffb7c5, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 48; i++) {
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.position.set((Math.random() - 0.5) * 90, 2 + Math.random() * 18, (Math.random() - 0.5) * 90);
    p.visible = false;
    root.add(p);
    weatherParticles.push({ mesh: p, speedY: 1.2 + Math.random() * 1.4, drift: Math.random() * 6 });
  }
  let activeWeatherEffect = 'none'; // 'none' | 'sakura' | 'fireflies'
  animatedObjects.push((t, dt) => {
    if (activeWeatherEffect === 'none') return;
    weatherParticles.forEach((wp) => {
      if (activeWeatherEffect === 'sakura') {
        wp.mesh.position.y -= wp.speedY * dt;
        wp.mesh.position.x += Math.sin(t + wp.drift) * 0.9 * dt;
        if (wp.mesh.position.y < 0.3) wp.mesh.position.y = 18 + Math.random() * 4;
      } else {
        wp.mesh.position.y += Math.sin(t * 2 + wp.drift) * 0.6 * dt;
        wp.mesh.position.x += Math.cos(t + wp.drift) * 0.5 * dt;
      }
    });
  });

  function setWeatherEffect(mode) {
    activeWeatherEffect = mode;
    if (mode === 'sakura') {
      petalMat.color.setHex(0xffb7c5);
      weatherParticles.forEach((wp) => (wp.mesh.visible = true));
    } else if (mode === 'fireflies') {
      petalMat.color.setHex(0xffe066);
      weatherParticles.forEach((wp) => {
        wp.mesh.visible = true;
        if (wp.mesh.position.y > 8) wp.mesh.position.y = 1.5 + Math.random() * 5;
      });
    } else {
      weatherParticles.forEach((wp) => (wp.mesh.visible = false));
    }
  }

  function syncWithState(currentState) {
    currentState.farmPlots.forEach((p, idx) => rebuildPlotVisual(idx, p));
    Object.keys(decoGroups).forEach((key) => {
      decoGroups[key].visible = Boolean(currentState.decorations[key]);
    });
    Object.keys(barnStars).forEach((id) => {
      barnStars[id].visible = currentState.barns[id]?.state === 'ready';
    });
    Object.keys(chestMeshes).forEach((id) => {
      chestMeshes[id].visible = !currentState.openedChests.includes(id);
    });
  }

  function setLampGlow(intensity) {
    lampBulbMaterials.forEach((m) => (m.emissiveIntensity = intensity));
    windowMaterials.forEach((m) => (m.emissiveIntensity = 0.25 + intensity * 0.45));
  }

  function launchHelicopter() {
    heliFlightTimer = 5.0;
  }

  syncWithState(state);

  return {
    root,
    colliders,
    interactables,
    vehicles,
    scenicTrain,
    updateScenicTrainVisual,
    ferrisRideData,
    towerCrane,
    skyRings,
    syncWithState,
    setLampGlow,
    setWeatherEffect,
    launchHelicopter,
    update(t, dt) {
      animatedObjects.forEach((fn) => fn(t, dt));
    },
  };
}
