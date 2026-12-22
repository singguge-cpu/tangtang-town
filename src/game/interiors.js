import * as THREE from 'three';
import { createNPC } from './character.js';
import { createFloatingLabel } from './townWorld.js';
import { createTownTextures } from './textures.js';

function createPottedPlant(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.48, 12),
    new THREE.MeshStandardMaterial({ color: 0xc97b5d, roughness: 0.8 })
  );
  pot.position.y = 0.24;
  pot.castShadow = true;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 0.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x6f4e37 })
  );
  stem.position.y = 0.72;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.7 });
  [
    [0, 1.25, 0, 0.42],
    [-0.25, 1.05, 0.15, 0.3],
    [0.25, 1.08, -0.1, 0.32],
  ].forEach(([lx, ly, lz, r]) => {
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
    lf.position.set(lx, ly, lz);
    lf.castShadow = true;
    g.add(lf);
  });
  g.add(pot, stem);
  return g;
}

function createFloorLamp(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0x8b5e3c })
  );
  base.position.y = 0.04;
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 2.05, 8),
    new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.3 })
  );
  pole.position.y = 1.06;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.48, 14, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xfff3cc,
      emissive: 0xffc300,
      emissiveIntensity: 0.55,
      side: THREE.DoubleSide,
    })
  );
  shade.position.y = 2.15;
  g.add(base, pole, shade);
  return g;
}

function createRoomShell({ w = 14, d = 12, h = 4.8, floorColor, wallColor, trimColor = 0x9c6644, hasWindow = true }) {
  const group = new THREE.Group();
  const textures = createTownTextures();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({
      color: floorColor,
      map: textures.woodParquet,
      roughness: 0.78,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'WalkableGround';
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.88 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.75 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h, 0.3), wallMat);
  backWall.position.set(0, h / 2, -d / 2);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), wallMat);
  leftWall.position.set(-w / 2, h / 2, 0);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), wallMat);
  rightWall.position.set(w / 2, h / 2, 0);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  // Wainscoting & Crown Molding
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(w, 0.85, 0.36), trimMat);
  backTrim.position.set(0, 0.425, -d / 2 + 0.04);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.22, 0.42), trimMat);
  crown.position.set(0, h - 0.11, -d / 2 + 0.06);
  group.add(backTrim, crown);

  // Framed AI-generated Storybook Painting on Left Wall!
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 1.85, 2.35),
    new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.25, roughness: 0.45 })
  );
  frame.position.set(-w / 2 + 0.18, 2.55, 1.2);
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(2.05, 1.55),
    new THREE.MeshStandardMaterial({ map: textures.painting, roughness: 0.5 })
  );
  art.rotation.y = Math.PI / 2;
  art.position.set(-w / 2 + 0.26, 2.55, 1.2);
  group.add(frame, art);

  // Corner Potted Plants & Warm Glowing Floor Lamps
  group.add(createPottedPlant(-w / 2 + 0.85, d / 2 - 1.2));
  group.add(createPottedPlant(w / 2 - 0.85, d / 2 - 1.2));
  group.add(createFloorLamp(-w / 2 + 0.85, -d / 2 + 0.85));
  group.add(createFloorLamp(w / 2 - 0.85, -d / 2 + 0.85));

  if (hasWindow) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 0.18), trimMat);
    winFrame.position.set(0, 2.7, -d / 2 + 0.16);
    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.65, 0.22),
      new THREE.MeshStandardMaterial({
        color: 0xd8f3ff,
        emissive: 0xfff3b0,
        emissiveIntensity: 0.45,
      })
    );
    winGlass.position.set(0, 2.7, -d / 2 + 0.17);
    // Soft Pastel Curtains flanking window
    const curtMat = new THREE.MeshStandardMaterial({ color: 0xffccd5, roughness: 0.9 });
    [-1.55, 1.55].forEach((cx) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.3, 10), curtMat);
      c.position.set(cx, 2.65, -d / 2 + 0.28);
      group.add(c);
    });
    group.add(winFrame, winGlass);
  }

  const exitMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.05, 1.4),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffb703,
      emissiveIntensity: 0.25,
    })
  );
  exitMat.position.set(0, 0.025, d / 2 - 0.9);
  group.add(exitMat);

  const exitLabel = createFloatingLabel('🚪 走出房间', '#fff8e7', '#6c4f3d');
  exitLabel.scale.set(2.8, 0.75, 1);
  exitLabel.position.set(0, 1.55, d / 2 - 0.9);
  group.add(exitLabel);

  return {
    group,
    bounds: { minX: -w / 2 + 0.95, maxX: w / 2 - 0.95, minZ: -d / 2 + 0.95, maxZ: d / 2 - 0.75 },
  };
}

function createCuteCat(color = 0xf4a261) {
  const cat = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat);
  body.scale.set(1, 0.75, 1.3);
  body.position.y = 0.22;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat);
  head.position.set(0, 0.4, 0.25);
  const earGeo = new THREE.ConeGeometry(0.08, 0.16, 6);
  const lEar = new THREE.Mesh(earGeo, mat);
  lEar.position.set(-0.11, 0.6, 0.25);
  const rEar = new THREE.Mesh(earGeo, mat);
  rEar.position.set(0.11, 0.6, 0.25);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.36, 8), mat);
  tail.position.set(0, 0.36, -0.34);
  tail.rotation.x = -0.6;
  cat.add(body, head, lEar, rEar, tail);
  return cat;
}

export function buildInterior(roomId) {
  const interactables = [];
  const colliders = [];

  // 0. 棠棠的梦幻娃娃屋 (4-Zone Fairytale Dollhouse!)
  if (roomId === 'dollhouse') {
    const shell = createRoomShell({ w: 16, d: 13, h: 5.0, floorColor: 0xffeef2, wallColor: 0xfff5f8, trimColor: 0xff8fab });
    const root = shell.group;

    // Big heart-pastel carpet in center
    const rug = new THREE.Mesh(
      new THREE.CircleGeometry(3.4, 32),
      new THREE.MeshStandardMaterial({ color: 0xffccd5, roughness: 0.92 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.02, 0.3);
    root.add(rug);

    // Zone 1: Princess Canopy Bed (back-left)
    const bed = new THREE.Group();
    bed.position.set(-5.0, 0, -3.4);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 3.4), new THREE.MeshStandardMaterial({ color: 0xffb3c1 }));
    frame.position.y = 0.3;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.4, 3.1), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    mattress.position.y = 0.72;
    const quilt = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 2.0), new THREE.MeshStandardMaterial({ color: 0xff758f }));
    quilt.position.set(0, 0.75, 0.5);
    // 4 Canopy posts + top veil
    [-1.2, 1.2].forEach((px) => {
      [-1.55, 1.55].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), new THREE.MeshStandardMaterial({ color: 0xfff8f0 }));
        post.position.set(px, 1.7, pz);
        bed.add(post);
      });
    });
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.16, 3.3),
      new THREE.MeshStandardMaterial({ color: 0xffccd5, transparent: true, opacity: 0.85 })
    );
    canopy.position.y = 3.1;
    const bedLbl = createFloatingLabel('🛏️ 公主幔帐床 · 睡觉休息');
    bedLbl.scale.set(3.2, 0.75, 1);
    bedLbl.position.set(0, 3.75, 0);
    bed.add(frame, mattress, quilt, canopy, bedLbl);
    root.add(bed);

    // Zone 2: Princess Vanity & Wardrobe (back-center)
    const vanity = new THREE.Group();
    vanity.position.set(0, 0, -5.0);
    const vDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 1.0), new THREE.MeshStandardMaterial({ color: 0xfff0f5 }));
    vDesk.position.y = 0.5;
    const mirror = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 20),
      new THREE.MeshStandardMaterial({ color: 0xd8f3ff, metalness: 0.35, roughness: 0.15 })
    );
    mirror.position.set(0, 1.85, 0.45);
    const vLbl = createFloatingLabel('👗 娃娃屋梳妆换装台');
    vLbl.scale.set(3.1, 0.74, 1);
    vLbl.position.set(0, 3.25, 0);
    vanity.add(vDesk, mirror, vLbl);
    root.add(vanity);

    // Zone 3: Bubble Bath Tub (back-right!)
    const bath = new THREE.Group();
    bath.position.set(5.0, 0, -3.2);
    const tub = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.95, 1.55),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    tub.position.y = 0.48;
    const bubbleMat = new THREE.MeshStandardMaterial({ color: 0xe0f7ff, emissive: 0x90e0ef, emissiveIntensity: 0.2 });
    for (let i = 0; i < 9; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (i % 3) * 0.06, 10, 8), bubbleMat);
      b.position.set(-0.85 + (i % 3) * 0.85, 1.0, -0.35 + Math.floor(i / 3) * 0.35);
      bath.add(b);
    }
    const bathLbl = createFloatingLabel('🛁 梦幻泡泡浴缸（恢复体力！）');
    bathLbl.scale.set(3.4, 0.76, 1);
    bathLbl.position.set(0, 2.35, 0);
    bath.add(tub, bathLbl);
    root.add(bath);

    // Zone 4: Plushie Tea Party Table + Giant 3D Teddy Bear (center-right) & Piano (front-left)
    const teaParty = new THREE.Group();
    teaParty.position.set(3.8, 0, 1.6);
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 0.72, 18), new THREE.MeshStandardMaterial({ color: 0xffd6e0 }));
    tbl.position.y = 0.36;
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffd166 }));
    teapot.position.y = 0.92;
    // Cute 3D Teddy Bear sitting at table!
    const bearMat = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.9 });
    const bearBody = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), bearMat);
    bearBody.position.set(1.4, 0.45, 0);
    const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), bearMat);
    bearHead.position.set(1.4, 0.98, 0);
    const tpLbl = createFloatingLabel('🧸 玩偶茶话会（互动增繁荣！）');
    tpLbl.scale.set(3.4, 0.76, 1);
    tpLbl.position.set(0, 2.1, 0);
    teaParty.add(tbl, teapot, bearBody, bearHead, tpLbl);
    root.add(teaParty);

    const piano = new THREE.Group();
    piano.position.set(-4.8, 0, 1.8);
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 1.25), new THREE.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.25 }));
    pBody.position.y = 0.72;
    const keys = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 0.38), new THREE.MeshStandardMaterial({ color: 0x2b2d42 }));
    keys.position.set(0, 0.84, 0.65);
    const pLbl = createFloatingLabel('🎹 粉色公主钢琴');
    pLbl.scale.set(2.8, 0.7, 1);
    pLbl.position.set(0, 2.05, 0);
    piano.add(pBody, keys, pLbl);
    root.add(piano);

    colliders.push(
      { minX: -6.5, maxX: -3.5, minZ: -5.3, maxZ: -1.5 },
      { minX: 3.5, maxX: 6.5, minZ: -4.2, maxZ: -2.2 }
    );
    interactables.push(
      { id: 'dh_bed', type: 'action', action: 'sleep', x: -3.0, z: -2.5, radius: 2.5, label: '在公主幔帐床睡觉进入下一天' },
      { id: 'dh_vanity', type: 'action', action: 'wardrobe', x: 0, z: -3.5, radius: 2.5, label: '在娃娃屋梳妆台换装（8套裙装）' },
      { id: 'dh_bath', type: 'action', action: 'bubble_bath', x: 4.5, z: -1.6, radius: 2.5, label: '泡个香喷喷的 🛁 梦幻泡泡浴（+50体力！）' },
      { id: 'dh_tea', type: 'action', action: 'dollhouse_tea', x: 3.2, z: 1.6, radius: 2.6, label: '举办 🧸 玩偶茶话会（获经验与繁荣度！）' },
      { id: 'dh_piano', type: 'action', action: 'piano', x: -3.6, z: 2.3, radius: 2.3, label: '弹奏 🎹 粉色公主钢琴' },
      { id: 'exit_room', type: 'exit', x: 0, z: 5.3, radius: 2.3, label: '走出棠棠的梦幻娃娃屋' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.6 } };
  }

  // 1. 棠棠的小屋
  if (roomId === 'home') {
    const shell = createRoomShell({ floorColor: 0xe6ccb2, wallColor: 0xfff5eb, trimColor: 0xb08968 });
    const root = shell.group;

    const rug = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 28),
      new THREE.MeshStandardMaterial({ color: 0xffccd5, roughness: 0.95 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.02, 0.3);
    root.add(rug);

    const bed = new THREE.Group();
    bed.position.set(-4.1, 0, -2.6);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 3.2), new THREE.MeshStandardMaterial({ color: 0xb08968 }));
    frame.position.y = 0.28;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 2.95), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    mattress.position.y = 0.65;
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.38, 1.95), new THREE.MeshStandardMaterial({ color: 0xff8fab }));
    blanket.position.set(0, 0.68, 0.45);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.25, 0.65), new THREE.MeshStandardMaterial({ color: 0xfff3b0 }));
    pillow.position.set(0, 0.9, -1.0);
    bed.add(frame, mattress, blanket, pillow);
    const bedLabel = createFloatingLabel('🛏️ 睡觉休息');
    bedLabel.scale.set(2.6, 0.7, 1);
    bedLabel.position.set(0, 2.0, 0);
    bed.add(bedLabel);
    root.add(bed);
    colliders.push({ minX: -5.5, maxX: -2.7, minZ: -4.4, maxZ: -0.9 });
    interactables.push({ id: 'home_bed', type: 'action', action: 'sleep', x: -2.6, z: -2.2, radius: 2.3, label: '睡觉进入下一天（恢复满体力）' });

    const wardrobe = new THREE.Group();
    wardrobe.position.set(0, 0, -4.4);
    const wBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.7, 1.0), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
    wBody.position.y = 1.35;
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.75, 0.08), new THREE.MeshStandardMaterial({ color: 0xcaf0f8, roughness: 0.15, metalness: 0.3 }));
    mirror.position.set(0, 1.45, 0.52);
    wardrobe.add(wBody, mirror);
    const wLabel = createFloatingLabel('👗 换装衣柜');
    wLabel.scale.set(2.6, 0.7, 1);
    wLabel.position.set(0, 3.3, 0);
    wardrobe.add(wLabel);
    root.add(wardrobe);
    colliders.push({ minX: -1.3, maxX: 1.3, minZ: -5.1, maxZ: -3.7 });
    interactables.push({ id: 'home_wardrobe', type: 'action', action: 'wardrobe', x: 0, z: -3.1, radius: 2.2, label: '打开衣柜更换裙子' });

    const kitchen = new THREE.Group();
    kitchen.position.set(4.1, 0, -2.5);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 2.8), new THREE.MeshStandardMaterial({ color: 0xfefae0 }));
    counter.position.y = 0.58;
    const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 1.0), new THREE.MeshStandardMaterial({ color: 0xe76f51, emissive: 0xe76f51, emissiveIntensity: 0.25 }));
    ovenDoor.position.set(-1.12, 0.55, 0);
    const cakeDisplay = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0xffb3c1 }));
    cakeDisplay.position.set(0, 1.32, -0.4);
    kitchen.add(counter, ovenDoor, cakeDisplay);
    const kLabel = createFloatingLabel('🍰 甜品烘焙台');
    kLabel.scale.set(2.8, 0.72, 1);
    kLabel.position.set(0, 2.45, 0);
    kitchen.add(kLabel);
    root.add(kitchen);
    colliders.push({ minX: 2.8, maxX: 5.5, minZ: -4.1, maxZ: -0.9 });
    interactables.push({ id: 'home_bake', type: 'action', action: 'bake', x: 2.4, z: -2.3, radius: 2.3, label: '使用烘焙台制作甜点' });

    // Playable 3D Grand Piano (left-front!)
    const piano = new THREE.Group();
    piano.position.set(-4.3, 0, 1.6);
    const pBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.05, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.25, metalness: 0.15 })
    );
    pBody.position.y = 0.72;
    pBody.castShadow = true;
    const keys = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 0.38), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    keys.position.set(0, 0.84, 0.65);
    const pLabel = createFloatingLabel('🎹 弹奏钢琴');
    pLabel.scale.set(2.5, 0.68, 1);
    pLabel.position.set(0, 2.05, 0);
    piano.add(pBody, keys, pLabel);
    root.add(piano);

    // Cozy Plush Sofa & Tea Table (right-front)
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 1.0), new THREE.MeshStandardMaterial({ color: 0xffb3c1 }));
    sofa.position.set(4.1, 0.36, 1.7);
    const teaTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.45, 14), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
    teaTbl.position.set(4.1, 0.22, 0.45);
    root.add(sofa, teaTbl);

    interactables.push(
      { id: 'home_piano', type: 'action', action: 'piano', x: -3.2, z: 2.3, radius: 2.2, label: '坐下来弹奏 🎹 小镇钢琴' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.9, radius: 2.2, label: '走出棠棠的小屋' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.3 } };
  }

  // 2. 暖暖杂货铺
  if (roomId === 'shop') {
    const shell = createRoomShell({ floorColor: 0xf4e4c1, wallColor: 0xf0faf7, trimColor: 0x2a9d8f });
    const root = shell.group;

    const counter = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.15, 1.3), new THREE.MeshStandardMaterial({ color: 0xbc8a5f }));
    counter.position.set(0, 0.58, -2.2);
    root.add(counter);

    const npc = createNPC({ shirtColor: 0x2a9d8f, hairColor: 0x4a2c2a, hatColor: 0xf4a261 });
    npc.position.set(0, 0, -3.45);
    root.add(npc);

    const shopLabel = createFloatingLabel('🏪 阿花阿姨 · 买卖柜台');
    shopLabel.scale.set(3.4, 0.85, 1);
    shopLabel.position.set(0, 2.75, -2.5);
    root.add(shopLabel);

    const shelfMat = new THREE.MeshStandardMaterial({ color: 0xa98467 });
    const jarColors = [0xff4d6d, 0xffcb3b, 0x4a69bd, 0xff8c42, 0x52b788];
    [-4.8, 4.8].forEach((sx, sIdx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.5, 4.4), shelfMat);
      shelf.position.set(sx, 1.25, -0.5);
      root.add(shelf);
      for (let r = 0; r < 4; r++) {
        const jar = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 10, 8),
          new THREE.MeshStandardMaterial({ color: jarColors[(r + sIdx * 2) % jarColors.length] })
        );
        jar.position.set(sx + (sx < 0 ? 0.65 : -0.65), 1.45, -1.8 + r * 1.1);
        root.add(jar);
      }
    });

    colliders.push(
      { minX: -2.7, maxX: 2.7, minZ: -3.2, maxZ: -1.4 },
      { minX: -5.8, maxX: -3.9, minZ: -2.8, maxZ: 1.8 },
      { minX: 3.9, maxX: 5.8, minZ: -2.8, maxZ: 1.8 }
    );
    // Mystery Blind Box Capsule Machine in Shop!
    const gacha = new THREE.Group();
    gacha.position.set(-3.2, 0, 2.2);
    const gBase = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 1.0), new THREE.MeshStandardMaterial({ color: 0xff6b7a }));
    gBase.position.y = 0.55;
    const gDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 })
    );
    gDome.position.y = 1.45;
    const gLbl = createFloatingLabel('🎁 惊喜盲盒机');
    gLbl.scale.set(2.6, 0.7, 1);
    gLbl.position.set(0, 2.5, 0);
    gacha.add(gBase, gDome, gLbl);
    root.add(gacha);

    interactables.push(
      { id: 'shop_counter', type: 'action', action: 'shop_market', x: 0, z: -0.7, radius: 2.6, label: '在杂货铺买种子 / 卖农产品' },
      { id: 'shop_supplies', type: 'action', action: 'shop_supplies', x: 3.2, z: 0, radius: 2.2, label: '购买元气果汁与神奇化肥' },
      { id: 'shop_gacha', type: 'action', action: 'mystery_box', x: -3.2, z: 2.2, radius: 2.2, label: '扭一个【🎁 神秘惊喜盲盒】（🪙50）' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.9, radius: 2.2, label: '走出暖暖杂货铺' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.3 } };
  }

  // 3. 活力健身房
  if (roomId === 'gym') {
    const shell = createRoomShell({ floorColor: 0xe9d8a6, wallColor: 0xeef7fb, trimColor: 0x457b9d });
    const root = shell.group;

    const coach = createNPC({ shirtColor: 0xe63946, hairColor: 0x2b2d42 });
    coach.position.set(0, 0, -3.7);
    root.add(coach);
    const coachLabel = createFloatingLabel('💪 元气教练 · 欢迎锻炼!');
    coachLabel.scale.set(3.2, 0.8, 1);
    coachLabel.position.set(0, 2.55, -3.7);
    root.add(coachLabel);

    const treadmill = new THREE.Group();
    treadmill.position.set(-4.0, 0, -1.2);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 2.6), new THREE.MeshStandardMaterial({ color: 0x2b2d42 }));
    belt.position.y = 0.14;
    const consolePost = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.45, 0.25), new THREE.MeshStandardMaterial({ color: 0x457b9d }));
    consolePost.position.set(0, 0.85, -1.1);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.1), new THREE.MeshStandardMaterial({ color: 0x90e0ef, emissive: 0x48cae4, emissiveIntensity: 0.4 }));
    screen.position.set(0, 1.45, -0.95);
    treadmill.add(belt, consolePost, screen);
    const tmLabel = createFloatingLabel('🏃‍♀️ 跑步机慢跑');
    tmLabel.scale.set(2.6, 0.7, 1);
    tmLabel.position.set(0, 2.35, 0);
    treadmill.add(tmLabel);
    root.add(treadmill);

    const dbArea = new THREE.Group();
    dbArea.position.set(4.0, 0, -2.2);
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 0.9), new THREE.MeshStandardMaterial({ color: 0x495057 }));
    rack.position.y = 0.45;
    for (let i = -1; i <= 1; i++) {
      const db = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.55, 10), new THREE.MeshStandardMaterial({ color: 0xff758f }));
      db.rotation.z = Math.PI / 2;
      db.position.set(i * 0.65, 1.05, 0);
      dbArea.add(db);
    }
    dbArea.add(rack);
    const dbLabel = createFloatingLabel('🏋️‍♀️ 哑铃力量区');
    dbLabel.scale.set(2.6, 0.7, 1);
    dbLabel.position.set(0, 2.25, 0);
    dbArea.add(dbLabel);
    root.add(dbArea);

    const yogaMat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 2.6), new THREE.MeshStandardMaterial({ color: 0x95d5b2 }));
    yogaMat.position.set(3.6, 0.03, 1.4);
    root.add(yogaMat);
    const yogaLabel = createFloatingLabel('🧘‍♀️ 阳光瑜伽垫');
    yogaLabel.scale.set(2.6, 0.7, 1);
    yogaLabel.position.set(3.6, 1.65, 1.4);
    root.add(yogaLabel);

    colliders.push(
      { minX: -4.9, maxX: -3.1, minZ: -2.6, maxZ: 0.2 },
      { minX: 2.8, maxX: 5.3, minZ: -2.9, maxZ: -1.6 }
    );
    interactables.push(
      { id: 'gym_treadmill', type: 'action', action: 'gym_treadmill', x: -2.6, z: -1.0, radius: 2.3, label: '开始【跑步机元气慢跑】' },
      { id: 'gym_dumbbells', type: 'action', action: 'gym_dumbbells', x: 3.4, z: -1.0, radius: 2.2, label: '开始【粉色小哑铃训练】' },
      { id: 'gym_yoga', type: 'action', action: 'gym_yoga', x: 3.6, z: 1.4, radius: 2.1, label: '开始【阳光拉伸瑜伽】' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.5, radius: 2.0, label: '走出活力健身房' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  // 4. 甜蜜烘焙坊 (NEW)
  if (roomId === 'bakery') {
    const shell = createRoomShell({ floorColor: 0xfce8d5, wallColor: 0xfff8f0, trimColor: 0xf4a261 });
    const root = shell.group;

    const showcase = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 1.15, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xfff0d4 })
    );
    showcase.position.set(0, 0.58, -2.0);
    root.add(showcase);

    // Colorful 3D display cakes on counter
    [-1.4, 0, 1.4].forEach((cx, idx) => {
      const cake = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.35, 0.32, 14),
        new THREE.MeshStandardMaterial({ color: [0xff8fab, 0xffd166, 0x9b5de5][idx] })
      );
      cake.position.set(cx, 1.32, -2.0);
      root.add(cake);
    });

    const chef = createNPC({ shirtColor: 0xffffff, hairColor: 0x6f4e37, hatColor: 0xffffff });
    chef.position.set(0, 0, -3.4);
    root.add(chef);

    const lbl = createFloatingLabel('🍰 可可姐姐 · 甜蜜烘焙柜台');
    lbl.scale.set(3.6, 0.85, 1);
    lbl.position.set(0, 2.8, -2.3);
    root.add(lbl);

    // Giant Brick Oven on left
    const oven = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 2.2), new THREE.MeshStandardMaterial({ color: 0xe76f51 }));
    oven.position.set(-4.3, 1.2, -2.2);
    const glow = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.9, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff9f1c, emissiveIntensity: 0.7 })
    );
    glow.position.set(-3.18, 0.9, -2.2);
    root.add(oven, glow);
    const ovenLbl = createFloatingLabel('🔥 现烤甜品炉');
    ovenLbl.scale.set(2.5, 0.7, 1);
    ovenLbl.position.set(-4.3, 3.0, -2.2);
    root.add(ovenLbl);

    colliders.push(
      { minX: -2.6, maxX: 2.6, minZ: -2.9, maxZ: -1.2 },
      { minX: -5.5, maxX: -3.1, minZ: -3.4, maxZ: -1.0 }
    );
    interactables.push(
      { id: 'bakery_sell', type: 'action', action: 'bakery_modal', x: 0, z: -0.6, radius: 2.5, label: '进入甜蜜烘焙坊（高价卖甜点 / 制作甜品）' },
      { id: 'bakery_oven', type: 'action', action: 'bake', x: -2.4, z: -2.0, radius: 2.2, label: '使用烘焙炉制作蛋糕与南瓜派' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.5, radius: 2.0, label: '走出甜蜜烘焙坊' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  // 5. 湖畔猫猫咖啡馆 (NEW)
  if (roomId === 'cafe') {
    const shell = createRoomShell({ floorColor: 0xd4a373, wallColor: 0xfff8eb, trimColor: 0x7f5539 });
    const root = shell.group;

    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.15, 1.2), new THREE.MeshStandardMaterial({ color: 0x6f4e37 }));
    bar.position.set(0, 0.58, -2.5);
    root.add(bar);

    const barista = createNPC({ shirtColor: 0xbc6c25, hairColor: 0x3b261d });
    barista.position.set(0, 0, -3.7);
    root.add(barista);

    const barLbl = createFloatingLabel('☕ 奶糖店长 · 饮品与兼职');
    barLbl.scale.set(3.5, 0.82, 1);
    barLbl.position.set(0, 2.75, -2.7);
    root.add(barLbl);

    // Cute 3D cafe cats lounging on cushions!
    const cat1 = createCuteCat(0xf4a261);
    cat1.position.set(-3.6, 0.1, 0.2);
    cat1.rotation.y = 0.7;
    const cushion1 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.7, 0.16, 16), new THREE.MeshStandardMaterial({ color: 0xffccd5 }));
    cushion1.position.set(-3.6, 0.08, 0.2);
    const catLbl = createFloatingLabel('🐱 橘猫布丁 · 来撸猫!');
    catLbl.scale.set(2.8, 0.7, 1);
    catLbl.position.set(-3.6, 1.5, 0.2);
    root.add(cushion1, cat1, catLbl);

    const cat2 = createCuteCat(0xffffff);
    cat2.position.set(3.6, 0.1, -0.2);
    cat2.rotation.y = -0.8;
    const cushion2 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.7, 0.16, 16), new THREE.MeshStandardMaterial({ color: 0x90e0ef }));
    cushion2.position.set(3.6, 0.08, -0.2);
    root.add(cushion2, cat2);

    // Cat Cafe Board Game Table (Memory Match Mini-Game!)
    const gameTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 0.78, 16), new THREE.MeshStandardMaterial({ color: 0xf4a261 }));
    gameTbl.position.set(3.5, 0.39, 2.2);
    const gtLbl = createFloatingLabel('🃏 萌宠翻翻乐小游戏');
    gtLbl.scale.set(3.1, 0.76, 1);
    gtLbl.position.set(3.5, 1.85, 2.2);
    root.add(gameTbl, gtLbl);

    colliders.push({ minX: -2.8, maxX: 2.8, minZ: -3.3, maxZ: -1.7 });
    interactables.push(
      { id: 'cafe_bar', type: 'action', action: 'cafe_modal', x: 0, z: -1.0, radius: 2.5, label: '点一杯猫爪咖啡 / 咖啡师兼职赚钱' },
      { id: 'cafe_cat', type: 'action', action: 'pet_cat', x: -3.6, z: 0.2, radius: 2.1, label: '摸摸软绵绵的橘猫布丁 🐱' },
      { id: 'cafe_memory', type: 'action', action: 'memory_game', x: 3.5, z: 2.2, radius: 2.3, label: '玩【🃏 猫咖萌宠翻翻乐】赢金币与绿钞！' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.9, radius: 2.2, label: '走出猫猫咖啡馆' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.3 } };
  }

  // 6. 霓裳精品服装店 (NEW)
  if (roomId === 'boutique') {
    const shell = createRoomShell({ floorColor: 0xffe5ec, wallColor: 0xfff5f8, trimColor: 0xff758f });
    const root = shell.group;

    const designer = createNPC({ shirtColor: 0xe84393, hairColor: 0x2b2d42 });
    designer.position.set(0, 0, -3.5);
    root.add(designer);
    const dLbl = createFloatingLabel('👗 莉莉丝 · 8款3D时尚裙装');
    dLbl.scale.set(3.6, 0.84, 1);
    dLbl.position.set(0, 2.75, -3.2);
    root.add(dLbl);

    // 4 Colorful 3D Dress Mannequins!
    const dressColors = [0xffb7c5, 0xa29bfe, 0x5c7cfa, 0xf8f9fa];
    [-4.2, -1.8, 1.8, 4.2].forEach((mx, idx) => {
      const stand = new THREE.Group();
      stand.position.set(mx, 0, -1.2);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 1.4, 10), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
      pole.position.y = 0.7;
      const gown = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.15, 14), new THREE.MeshStandardMaterial({ color: dressColors[idx] }));
      gown.position.y = 1.25;
      stand.add(pole, gown);
      root.add(stand);
    });

    interactables.push(
      { id: 'boutique_shop', type: 'action', action: 'wardrobe', x: 0, z: -1.5, radius: 3.0, label: '试穿与购买 8 套 3D 可爱裙装' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.5, radius: 2.0, label: '走出霓裳精品服装店' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  // 7. 馥郁花店 (NEW)
  if (roomId === 'florist') {
    const shell = createRoomShell({ floorColor: 0xe9f5db, wallColor: 0xf8fff0, trimColor: 0x52b788 });
    const root = shell.group;

    const florist = createNPC({ shirtColor: 0x74c69d, hairColor: 0x6f4e37, hatColor: 0xffd166 });
    florist.position.set(0, 0, -3.5);
    root.add(florist);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.05, 1.2), new THREE.MeshStandardMaterial({ color: 0xc99e72 }));
    counter.position.set(0, 0.52, -2.1);
    root.add(counter);

    const fLbl = createFloatingLabel('💐 花花姐姐 · 鲜花礼盒工坊');
    fLbl.scale.set(3.5, 0.84, 1);
    fLbl.position.set(0, 2.75, -2.5);
    root.add(fLbl);

    // Lush 3D flower displays on left & right
    const bloomColors = [0xffcb3b, 0xff6b6b, 0xe84393, 0xff8fab];
    [-4.3, 4.3].forEach((fx) => {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 4.2), new THREE.MeshStandardMaterial({ color: 0xb08968 }));
      stand.position.set(fx, 0.5, -0.3);
      root.add(stand);
      for (let i = 0; i < 4; i++) {
        const bloom = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.36, 1),
          new THREE.MeshStandardMaterial({ color: bloomColors[i % bloomColors.length] })
        );
        bloom.position.set(fx, 1.32, -1.8 + i * 1.1);
        root.add(bloom);
      }
    });

    colliders.push(
      { minX: -2.4, maxX: 2.4, minZ: -2.9, maxZ: -1.3 },
      { minX: -5.3, maxX: -3.3, minZ: -2.6, maxZ: 2.0 },
      { minX: 3.3, maxX: 5.3, minZ: -2.6, maxZ: 2.0 }
    );
    interactables.push(
      { id: 'florist_craft', type: 'action', action: 'florist_modal', x: 0, z: -0.7, radius: 2.6, label: '制作高价鲜花花束与礼盒 💐' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.5, radius: 2.0, label: '走出馥郁花店' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  // 8. 静谧小镇图书馆 (NEW)
  if (roomId === 'library') {
    const shell = createRoomShell({ floorColor: 0xd9bfa3, wallColor: 0xfdf6ec, trimColor: 0x6d597a });
    const root = shell.group;

    const prof = createNPC({ shirtColor: 0x6d597a, hairColor: 0xe5e5e5 });
    prof.position.set(0, 0, -3.5);
    root.add(prof);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 1.3), new THREE.MeshStandardMaterial({ color: 0x7f5539 }));
    desk.position.set(0, 0.5, -2.1);
    root.add(desk);

    const lLbl = createFloatingLabel('📚 博学爷爷 · 研读永久秘籍');
    lLbl.scale.set(3.6, 0.84, 1);
    lLbl.position.set(0, 2.75, -2.5);
    root.add(lLbl);

    // Tall Bookshelves on left and right walls
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x6f4e37 });
    [-4.9, 4.9].forEach((bx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.3, 5.6), shelfMat);
      shelf.position.set(bx, 1.65, -0.5);
      root.add(shelf);
    });

    colliders.push(
      { minX: -2.1, maxX: 2.1, minZ: -2.9, maxZ: -1.3 },
      { minX: -5.6, maxX: -4.1, minZ: -3.5, maxZ: 2.5 },
      { minX: 4.1, maxX: 5.6, minZ: -3.5, maxZ: 2.5 }
    );
    // Library Trivia Quiz Podium
    const quizDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 1.0), new THREE.MeshStandardMaterial({ color: 0x6d597a }));
    quizDesk.position.set(2.8, 0.52, 1.8);
    const qLbl = createFloatingLabel('🧠 小镇百科竞答赢绿钞');
    qLbl.scale.set(3.2, 0.78, 1);
    qLbl.position.set(2.8, 2.05, 1.8);
    root.add(quizDesk, qLbl);

    interactables.push(
      { id: 'library_study', type: 'action', action: 'library_modal', x: 0, z: -0.7, radius: 2.6, label: '研读农业/商业/体能永久秘籍 📚' },
      { id: 'library_trivia', type: 'action', action: 'trivia_game', x: 2.8, z: 1.8, radius: 2.3, label: '挑战【🧠 小镇百科知识竞答】赢绿钞！' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.9, radius: 2.2, label: '走出静谧图书馆' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.3 } };
  }

  // 9. 仁心小诊所 (NEW)
  if (roomId === 'clinic') {
    const shell = createRoomShell({ floorColor: 0xe6f7f4, wallColor: 0xf7fffd, trimColor: 0x52b788 });
    const root = shell.group;

    const nurse = createNPC({ shirtColor: 0xffffff, hairColor: 0x5c4033, hatColor: 0xffffff });
    nurse.position.set(0, 0, -3.4);
    root.add(nurse);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.05, 1.2), new THREE.MeshStandardMaterial({ color: 0x95d5b2 }));
    counter.position.set(0, 0.52, -2.0);
    root.add(counter);

    const cLbl = createFloatingLabel('🏥 白衣姐姐 · 活力理疗与补给');
    cLbl.scale.set(3.6, 0.84, 1);
    cLbl.position.set(0, 2.75, -2.4);
    root.add(cLbl);

    // Exam bed on right
    const examBed = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 3.0), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    examBed.position.set(4.1, 0.38, -1.2);
    root.add(examBed);

    colliders.push(
      { minX: -2.2, maxX: 2.2, minZ: -2.8, maxZ: -1.2 },
      { minX: 2.9, maxX: 5.3, minZ: -2.9, maxZ: 0.5 }
    );
    interactables.push(
      { id: 'clinic_care', type: 'action', action: 'clinic_modal', x: 0, z: -0.6, radius: 2.6, label: '活力理疗回满体力 / 买超级能量饮' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.5, radius: 2.0, label: '走出仁心小诊所' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  // 10. 星光小影院 (NEW)
  if (roomId === 'cinema') {
    const shell = createRoomShell({
      floorColor: 0x4a2545,
      wallColor: 0x321c33,
      trimColor: 0xffd166,
      hasWindow: false,
    });
    const root = shell.group;

    // Glowing Cinema Big Screen!
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 3.0, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xe0f7ff, emissive: 0x90e0ef, emissiveIntensity: 0.65 })
    );
    screen.position.set(0, 2.4, -5.2);
    root.add(screen);

    // Rows of red velvet seats
    const seatMat = new THREE.MeshStandardMaterial({ color: 0xc9184a, roughness: 0.7 });
    [-2.4, -0.8, 0.8, 2.4].forEach((sx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.85, 0.9), seatMat);
      seat.position.set(sx, 0.42, -1.6);
      root.add(seat);
    });

    const clerk = createNPC({ shirtColor: 0xc9184a, hairColor: 0x3b261d });
    clerk.position.set(-4.2, 0, 1.0);
    clerk.rotation.y = Math.PI / 2;
    root.add(clerk);

    const mLbl = createFloatingLabel('🎬 星光影院 · 购票看电影');
    mLbl.scale.set(3.5, 0.84, 1);
    mLbl.position.set(0, 2.2, -1.2);
    root.add(mLbl);

    colliders.push({ minX: -3.1, maxX: 3.1, minZ: -2.2, maxZ: -1.0 });
    interactables.push(
      { id: 'cinema_watch', type: 'action', action: 'cinema_modal', x: 0, z: 0.5, radius: 2.8, label: '观看星光电影（获大量经验与繁荣度）' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.5, radius: 2.0, label: '走出星光小影院' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  // 11. 湖畔水族与渔具馆 (NEW)
  if (roomId === 'aquarium') {
    const shell = createRoomShell({
      floorColor: 0xd8f3ff,
      wallColor: 0x023e8a,
      trimColor: 0x48cae4,
      hasWindow: false,
    });
    const root = shell.group;

    // Two Giant Glowing 3D Fish Tanks!
    [-3.6, 3.6].forEach((tx, idx) => {
      const tank = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 2.5, 1.4),
        new THREE.MeshStandardMaterial({
          color: 0x48cae4,
          emissive: 0x0096c7,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.82,
        })
      );
      tank.position.set(tx, 1.45, -4.4);
      root.add(tank);

      // Cute 3D glowing fish inside tank
      for (let f = 0; f < 3; f++) {
        const fish = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 10, 8),
          new THREE.MeshStandardMaterial({ color: [0xffd166, 0xff6b6b, 0xff9f1c][(f + idx) % 3] })
        );
        fish.scale.set(1.5, 0.8, 0.6);
        fish.position.set(tx - 0.8 + f * 0.8, 1.2 + (f % 2) * 0.6, -4.2);
        root.add(fish);
      }
    });

    const fisher = createNPC({ shirtColor: 0x0077b6, hairColor: 0xd9d9d9, hatColor: 0xf4a261 });
    fisher.position.set(0, 0, -3.2);
    root.add(fisher);

    const aLbl = createFloatingLabel('🎣 老海爷爷 · 湖畔垂钓与鱼市');
    aLbl.scale.set(3.8, 0.86, 1);
    aLbl.position.set(0, 2.75, -2.8);
    root.add(aLbl);

    colliders.push(
      { minX: -5.5, maxX: -1.7, minZ: -5.3, maxZ: -3.5 },
      { minX: 1.7, maxX: 5.5, minZ: -5.3, maxZ: -3.5 }
    );
    interactables.push(
      { id: 'aquarium_fish', type: 'action', action: 'aquarium_modal', x: 0, z: -1.4, radius: 2.7, label: '开始湖畔垂钓小游戏 / 出售渔获 🎣' },
      { id: 'exit_room', type: 'exit', x: 0, z: 4.5, radius: 2.0, label: '走出湖畔水族馆' }
    );
    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  // 12. 小镇管理处 (townhall)
  const shell = createRoomShell({ floorColor: 0xede0d4, wallColor: 0xfffaf0, trimColor: 0xd4a373 });
  const root = shell.group;

  const desk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: 0x9c6644 }));
  desk.position.set(0, 0.55, -2.8);
  root.add(desk);

  const mayor = createNPC({ shirtColor: 0x3d5a80, hairColor: 0xd9d9d9, hatColor: 0x293241 });
  mayor.position.set(0, 0, -4.0);
  root.add(mayor);

  const mayorLabel = createFloatingLabel('🏛️ 镇长办公桌 · 经营与分红');
  mayorLabel.scale.set(3.6, 0.85, 1);
  mayorLabel.position.set(0, 2.8, -3.1);
  root.add(mayorLabel);

  const table = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.4, 0.9, 18), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
  table.position.set(0, 0.45, 0.6);
  const miniGrass = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.1, 18), new THREE.MeshStandardMaterial({ color: 0x8ac968 }));
  miniGrass.position.set(0, 0.94, 0.6);
  const miniHouse = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.45), new THREE.MeshStandardMaterial({ color: 0xe76f51 }));
  miniHouse.position.set(0, 1.18, 0.6);
  root.add(table, miniGrass, miniHouse);

  const planLabel = createFloatingLabel('🎡 小镇规划沙盘 · 建造与升级');
  planLabel.scale.set(3.6, 0.85, 1);
  planLabel.position.set(0, 2.25, 0.6);
  root.add(planLabel);

  colliders.push(
    { minX: -2.3, maxX: 2.3, minZ: -3.7, maxZ: -1.9 },
    { minX: -1.7, maxX: 1.7, minZ: -1.1, maxZ: 2.3 }
  );
  interactables.push(
    { id: 'townhall_mayor', type: 'action', action: 'townhall_manage', x: 0, z: -1.3, radius: 2.4, label: '打开小镇经营中心（建筑升级与分红）' },
    { id: 'townhall_decor', type: 'action', action: 'townhall_decor', x: 0, z: 2.4, radius: 2.4, label: '打开小镇风景建设沙盘' },
    { id: 'exit_room', type: 'exit', x: 0, z: 4.5, radius: 2.0, label: '走出小镇管理处' }
  );

  return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.3 } };
}
