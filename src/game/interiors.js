import * as THREE from 'three';
import { createNPC } from './character.js';
import { createFloatingLabel } from './townWorld.js';

function createRoomShell({ w = 13, d = 11, h = 4.6, floorColor, wallColor, trimColor = 0x9c6644 }) {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.85 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'WalkableGround';
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.8 });

  // Back wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h, 0.3), wallMat);
  backWall.position.set(0, h / 2, -d / 2);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left wall
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), wallMat);
  leftWall.position.set(-w / 2, h / 2, 0);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Right wall
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), wallMat);
  rightWall.position.set(w / 2, h / 2, 0);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  // Baseboard trim
  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, 0.36), trimMat);
  backTrim.position.set(0, 0.125, -d / 2 + 0.04);
  group.add(backTrim);

  // Sunlit back window
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 0.16), trimMat);
  winFrame.position.set(0, 2.55, -d / 2 + 0.16);
  const winGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 1.48, 0.2),
    new THREE.MeshStandardMaterial({
      color: 0xd8f3ff,
      emissive: 0xfff3b0,
      emissiveIntensity: 0.4,
    })
  );
  winGlass.position.set(0, 2.55, -d / 2 + 0.17);
  group.add(winFrame, winGlass);

  // Exit rug at front center
  const exitMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.05, 1.3),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffb703,
      emissiveIntensity: 0.2,
    })
  );
  exitMat.position.set(0, 0.025, d / 2 - 0.85);
  group.add(exitMat);

  const exitLabel = createFloatingLabel('🚪 走出房间', '#fff8e7', '#6c4f3d');
  exitLabel.scale.set(2.8, 0.75, 1);
  exitLabel.position.set(0, 1.55, d / 2 - 0.85);
  group.add(exitLabel);

  return { group, bounds: { minX: -w / 2 + 0.9, maxX: w / 2 - 0.9, minZ: -d / 2 + 0.9, maxZ: d / 2 - 0.7 } };
}

export function buildInterior(roomId) {
  const interactables = [];
  const colliders = [];

  if (roomId === 'home') {
    const shell = createRoomShell({
      floorColor: 0xe6ccb2,
      wallColor: 0xfff5eb,
      trimColor: 0xb08968,
    });
    const root = shell.group;

    // Cozy pastel rug
    const rug = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 28),
      new THREE.MeshStandardMaterial({ color: 0xffccd5, roughness: 0.95 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.02, 0.3);
    root.add(rug);

    // Bed (left)
    const bed = new THREE.Group();
    bed.position.set(-4.1, 0, -2.6);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.55, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xb08968 })
    );
    frame.position.y = 0.28;
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.35, 2.95),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    mattress.position.y = 0.65;
    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(2.26, 0.38, 1.95),
      new THREE.MeshStandardMaterial({ color: 0xff8fab })
    );
    blanket.position.set(0, 0.68, 0.45);
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.25, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xfff3b0 })
    );
    pillow.position.set(0, 0.9, -1.0);
    bed.add(frame, mattress, blanket, pillow);
    const bedLabel = createFloatingLabel('🛏️ 睡觉休息');
    bedLabel.scale.set(2.6, 0.7, 1);
    bedLabel.position.set(0, 2.0, 0);
    bed.add(bedLabel);
    root.add(bed);
    colliders.push({ minX: -5.5, maxX: -2.7, minZ: -4.4, maxZ: -0.9 });
    interactables.push({
      id: 'home_bed',
      type: 'action',
      action: 'sleep',
      x: -2.6,
      z: -2.2,
      radius: 2.3,
      label: '睡觉进入下一天（恢复满体力）',
    });

    // Wardrobe (back center)
    const wardrobe = new THREE.Group();
    wardrobe.position.set(0, 0, -4.4);
    const wBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.7, 1.0),
      new THREE.MeshStandardMaterial({ color: 0xd4a373 })
    );
    wBody.position.y = 1.35;
    wBody.castShadow = true;
    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.75, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xcaf0f8, roughness: 0.15, metalness: 0.3 })
    );
    mirror.position.set(0, 1.45, 0.52);
    wardrobe.add(wBody, mirror);
    const wLabel = createFloatingLabel('👗 换装衣柜');
    wLabel.scale.set(2.6, 0.7, 1);
    wLabel.position.set(0, 3.3, 0);
    wardrobe.add(wLabel);
    root.add(wardrobe);
    colliders.push({ minX: -1.3, maxX: 1.3, minZ: -5.1, maxZ: -3.7 });
    interactables.push({
      id: 'home_wardrobe',
      type: 'action',
      action: 'wardrobe',
      x: 0,
      z: -3.1,
      radius: 2.2,
      label: '打开衣柜更换裙子',
    });

    // Baking Station (right)
    const kitchen = new THREE.Group();
    kitchen.position.set(4.1, 0, -2.5);
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.15, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xfefae0 })
    );
    counter.position.y = 0.58;
    const ovenDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.65, 1.0),
      new THREE.MeshStandardMaterial({ color: 0xe76f51, emissive: 0xe76f51, emissiveIntensity: 0.25 })
    );
    ovenDoor.position.set(-1.12, 0.55, 0);
    const cakeDisplay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.35, 0.3, 14),
      new THREE.MeshStandardMaterial({ color: 0xffb3c1 })
    );
    cakeDisplay.position.set(0, 1.32, -0.4);
    kitchen.add(counter, ovenDoor, cakeDisplay);
    const kLabel = createFloatingLabel('🍰 甜品烘焙台');
    kLabel.scale.set(2.8, 0.72, 1);
    kLabel.position.set(0, 2.45, 0);
    kitchen.add(kLabel);
    root.add(kitchen);
    colliders.push({ minX: 2.8, maxX: 5.5, minZ: -4.1, maxZ: -0.9 });
    interactables.push({
      id: 'home_bake',
      type: 'action',
      action: 'bake',
      x: 2.4,
      z: -2.3,
      radius: 2.3,
      label: '使用烘焙台制作甜点',
    });

    interactables.push({
      id: 'exit_room',
      type: 'exit',
      x: 0,
      z: 4.5,
      radius: 2.0,
      label: '走出棠棠的小屋',
    });

    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  if (roomId === 'shop') {
    const shell = createRoomShell({
      floorColor: 0xf4e4c1,
      wallColor: 0xf0faf7,
      trimColor: 0x2a9d8f,
    });
    const root = shell.group;

    // Main sales counter + NPC Ahua
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 1.15, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xbc8a5f })
    );
    counter.position.set(0, 0.58, -2.2);
    counter.castShadow = true;
    root.add(counter);

    const npc = createNPC({ shirtColor: 0x2a9d8f, hairColor: 0x4a2c2a, hatColor: 0xf4a261 });
    npc.position.set(0, 0, -3.45);
    root.add(npc);

    const shopLabel = createFloatingLabel('🏪 阿花阿姨 · 买卖柜台');
    shopLabel.scale.set(3.4, 0.85, 1);
    shopLabel.position.set(0, 2.75, -2.5);
    root.add(shopLabel);

    // Colorful produce shelves on left and right
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0xa98467 });
    const jarColors = [0xff4d6d, 0xffcb3b, 0x4a69bd, 0xff8c42, 0x52b788];
    [-4.8, 4.8].forEach((sx, sIdx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.5, 4.4), shelfMat);
      shelf.position.set(sx, 1.25, -0.5);
      shelf.castShadow = true;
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

    interactables.push(
      {
        id: 'shop_counter',
        type: 'action',
        action: 'shop_market',
        x: 0,
        z: -0.7,
        radius: 2.6,
        label: '在杂货铺买种子 / 卖农产品',
      },
      {
        id: 'shop_supplies',
        type: 'action',
        action: 'shop_supplies',
        x: 3.2,
        z: 0,
        radius: 2.2,
        label: '购买元气果汁与神奇化肥',
      },
      {
        id: 'exit_room',
        type: 'exit',
        x: 0,
        z: 4.5,
        radius: 2.0,
        label: '走出暖暖杂货铺',
      }
    );

    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  if (roomId === 'gym') {
    const shell = createRoomShell({
      floorColor: 0xe9d8a6,
      wallColor: 0xeef7fb,
      trimColor: 0x457b9d,
    });
    const root = shell.group;

    // Coach NPC
    const coach = createNPC({ shirtColor: 0xe63946, hairColor: 0x2b2d42 });
    coach.position.set(0, 0, -3.7);
    root.add(coach);
    const coachLabel = createFloatingLabel('💪 元气教练 · 欢迎锻炼!');
    coachLabel.scale.set(3.2, 0.8, 1);
    coachLabel.position.set(0, 2.55, -3.7);
    root.add(coachLabel);

    // 1. Treadmill (left)
    const treadmill = new THREE.Group();
    treadmill.position.set(-4.0, 0, -1.2);
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.25, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x2b2d42 })
    );
    belt.position.y = 0.14;
    const consolePost = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 1.45, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x457b9d })
    );
    consolePost.position.set(0, 0.85, -1.1);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.45, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x90e0ef, emissive: 0x48cae4, emissiveIntensity: 0.4 })
    );
    screen.position.set(0, 1.45, -0.95);
    treadmill.add(belt, consolePost, screen);
    const tmLabel = createFloatingLabel('🏃‍♀️ 跑步机慢跑');
    tmLabel.scale.set(2.6, 0.7, 1);
    tmLabel.position.set(0, 2.35, 0);
    treadmill.add(tmLabel);
    root.add(treadmill);

    // 2. Dumbbell Station (right back)
    const dbArea = new THREE.Group();
    dbArea.position.set(4.0, 0, -2.2);
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.9, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x495057 })
    );
    rack.position.y = 0.45;
    for (let i = -1; i <= 1; i++) {
      const db = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.55, 10),
        new THREE.MeshStandardMaterial({ color: 0xff758f })
      );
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

    // 3. Yoga Mat (right front)
    const yogaMat = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.06, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x95d5b2 })
    );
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
      {
        id: 'gym_treadmill',
        type: 'action',
        action: 'gym_treadmill',
        x: -2.6,
        z: -1.0,
        radius: 2.3,
        label: '开始【跑步机元气慢跑】',
      },
      {
        id: 'gym_dumbbells',
        type: 'action',
        action: 'gym_dumbbells',
        x: 3.4,
        z: -1.0,
        radius: 2.2,
        label: '开始【粉色小哑铃训练】',
      },
      {
        id: 'gym_yoga',
        type: 'action',
        action: 'gym_yoga',
        x: 3.6,
        z: 1.4,
        radius: 2.1,
        label: '开始【阳光拉伸瑜伽】',
      },
      {
        id: 'exit_room',
        type: 'exit',
        x: 0,
        z: 4.5,
        radius: 2.0,
        label: '走出活力健身房',
      }
    );

    return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.1 } };
  }

  // Default: townhall (小镇管理处)
  const shell = createRoomShell({
    floorColor: 0xede0d4,
    wallColor: 0xfffaf0,
    trimColor: 0xd4a373,
  });
  const root = shell.group;

  // Mayor desk
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.1, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x9c6644 })
  );
  desk.position.set(0, 0.55, -2.8);
  desk.castShadow = true;
  root.add(desk);

  const mayor = createNPC({ shirtColor: 0x3d5a80, hairColor: 0xd9d9d9, hatColor: 0x293241 });
  mayor.position.set(0, 0, -4.0);
  root.add(mayor);

  const mayorLabel = createFloatingLabel('🏛️ 镇长办公桌 · 经营与分红');
  mayorLabel.scale.set(3.6, 0.85, 1);
  mayorLabel.position.set(0, 2.8, -3.1);
  root.add(mayorLabel);

  // Miniature town model table in center
  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.4, 0.9, 18),
    new THREE.MeshStandardMaterial({ color: 0xd4a373 })
  );
  table.position.set(0, 0.45, 0.6);
  const miniGrass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.45, 0.1, 18),
    new THREE.MeshStandardMaterial({ color: 0x8ac968 })
  );
  miniGrass.position.set(0, 0.94, 0.6);
  const miniHouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.4, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xe76f51 })
  );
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
    {
      id: 'townhall_mayor',
      type: 'action',
      action: 'townhall_manage',
      x: 0,
      z: -1.3,
      radius: 2.4,
      label: '打开小镇经营中心（建筑升级与分红）',
    },
    {
      id: 'townhall_decor',
      type: 'action',
      action: 'townhall_decor',
      x: 0,
      z: 2.4,
      radius: 2.4,
      label: '打开小镇风景建设沙盘',
    },
    {
      id: 'exit_room',
      type: 'exit',
      x: 0,
      z: 4.5,
      radius: 2.0,
      label: '走出小镇管理处',
    }
  );

  return { root, bounds: shell.bounds, colliders, interactables, spawn: { x: 0, z: 3.3 } };
}
