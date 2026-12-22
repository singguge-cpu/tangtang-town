import * as THREE from 'three';

export const VEHICLE_DEFS = {
  bicycle: {
    id: 'bicycle',
    name: '复古薄荷自行车',
    emoji: '🚲',
    type: 'ground',
    speed: 14.5,
    turnSpeed: 3.2,
    cost: 0, // Free starter vehicle!
    spawn: { x: -11.5, z: -13.5 },
    seatOffset: { x: 0, y: 0.42, z: -0.05 },
    desc: '轻巧优雅的复古单车，自带鲜花前车筐，随时免费骑行！',
  },
  car: {
    id: 'car',
    name: '草莓敞篷小汽车',
    emoji: '🚗',
    type: 'ground',
    speed: 20.5,
    turnSpeed: 2.7,
    cost: 0, // Free to try right away!
    spawn: { x: 14.5, z: 3.0 },
    seatOffset: { x: 0, y: 0.35, z: -0.1 },
    desc: '浪漫草莓色敞篷跑车，驰骋在小镇商业大道上超拉风！',
  },
  bus: {
    id: 'bus',
    name: '阳光双层观光公交车',
    emoji: '🚌',
    type: 'ground',
    speed: 17.5,
    turnSpeed: 2.1,
    cost: 160,
    spawn: { x: 5.8, z: 10.2 },
    seatOffset: { x: 0, y: 0.65, z: 1.1 },
    desc: '明黄色小镇观光巴士！鸣笛（H键）还能吸引乘客打赏金币！',
  },
  police: {
    id: 'police',
    name: '小镇巡逻警车',
    emoji: '🚓',
    type: 'ground',
    speed: 24.0,
    turnSpeed: 2.9,
    cost: 220,
    spawn: { x: -6.8, z: -14.5 },
    seatOffset: { x: 0, y: 0.38, z: -0.05 },
    desc: '酷炫红蓝爆闪警灯（按 H 开关警笛与爆闪），全镇最快巡逻车！',
  },
  helicopter: {
    id: 'helicopter',
    name: '梦想观光直升机',
    emoji: '🚁',
    type: 'air',
    speed: 22.0,
    turnSpeed: 2.4,
    cost: 0,
    spawn: { x: 11.5, z: -10.5 },
    seatOffset: { x: 0, y: 0.72, z: 0.25 },
    desc: '亲自驾驶直升机升空！Space 爬升、Shift 下降，穿过空中金色光环赢大奖，随时随地自由降落！',
  },
  train: {
    id: 'train',
    name: '梦想观光蒸汽小火车',
    emoji: '🚂',
    type: 'rail',
    speed: 22.0,
    turnSpeed: 0,
    cost: 0,
    spawn: { x: 0, z: -46 },
    seatOffset: { x: 0, y: 1.55, z: 2.2 },
    desc: '亲自驾驶蒸汽火车环绕整座小镇，按 A/D 或按钮还能切换岔道驶出小镇、穿越跨海森林大桥！',
  },
  excavator: {
    id: 'excavator',
    name: '黄色履带挖掘机',
    emoji: '🚜',
    type: 'ground',
    speed: 13.5,
    turnSpeed: 2.4,
    cost: 0,
    spawn: { x: -35.0, z: 18.5 },
    seatOffset: { x: 0, y: 1.15, z: -0.1 },
    desc: '工地明星挖掘机！按 H 键挥动液压机械臂挖掘建材，赚取红砖 🧱 与工地奖金！',
  },
  dumptruck: {
    id: 'dumptruck',
    name: '重型自卸翻斗卡车',
    emoji: '🚚',
    type: 'ground',
    speed: 17.5,
    turnSpeed: 2.2,
    cost: 0,
    spawn: { x: -35.5, z: 24.0 },
    seatOffset: { x: 0, y: 1.05, z: 1.1 },
    desc: '满载红砖与沙土的大翻斗卡车！按 H 键升起翻斗倾倒建材并获得运输奖励！',
  },
  roller: {
    id: 'roller',
    name: '重型滚筒压路机',
    emoji: '🚧',
    type: 'ground',
    speed: 12.5,
    turnSpeed: 2.3,
    cost: 0,
    spawn: { x: -34.5, z: 29.5 },
    seatOffset: { x: 0, y: 1.1, z: -0.4 },
    desc: '超大钢轮滚筒压路机！开过工地道路压平路面，按 H 鸣笛领取修路补贴！',
  },
};

export const PET_DEFS = {
  none: { id: 'none', name: '暂不携带', emoji: '✨', cost: 0, desc: '让小宠物在小屋休息。' },
  orange_cat: { id: 'orange_cat', name: '橘猫布丁', emoji: '🐱', cost: 0, color: 0xf4a261, desc: '软萌黏人的小橘猫，一直跟在棠棠身后散步！' },
  corgi: { id: 'corgi', name: '短腿柯基旺财', emoji: '🐶', cost: 150, color: 0xe09f3e, desc: '摇着小尾巴的元气柯基，陪你逛遍小镇每个角落！' },
};

function makeWheel(radius = 0.36, width = 0.22) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 16),
    new THREE.MeshStandardMaterial({ color: 0x222228, roughness: 0.85 })
  );
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 12),
    new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.4, roughness: 0.3 })
  );
  rim.rotation.z = Math.PI / 2;
  g.add(tire, rim);
  return g;
}

export function createVehicleMesh(id) {
  const group = new THREE.Group();
  const wheels = [];
  let mainRotor = null;
  let tailRotor = null;
  let redLight = null;
  let blueLight = null;
  let armPivot = null;
  let dumpBed = null;
  let rollerDrum = null;

  if (id === 'bicycle') {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x64dfdf, roughness: 0.35, metalness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x3b261d, roughness: 0.7 });

    const frontW = makeWheel(0.38, 0.1);
    frontW.position.set(0, 0.38, 0.68);
    const backW = makeWheel(0.38, 0.1);
    backW.position.set(0, 0.38, -0.68);
    wheels.push(frontW, backW);
    group.add(frontW, backW);

    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.35), frameMat);
    bar.position.set(0, 0.65, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 8), frameMat);
    stem.position.set(0, 0.82, 0.52);
    stem.rotation.x = -0.22;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.78, 8), darkMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 1.15, 0.44);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.38), darkMat);
    seat.position.set(0, 0.92, -0.22);
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.3, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.9 })
    );
    basket.position.set(0, 0.96, 0.74);
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xff758f })
    );
    flower.position.set(0, 1.16, 0.74);
    group.add(bar, stem, handle, seat, basket, flower);
  } else if (id === 'car') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff6b7a, roughness: 0.3, metalness: 0.18 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff3e6, roughness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xcaf0f8, transparent: true, opacity: 0.75, roughness: 0.15 });
    const lightMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffd166, emissiveIntensity: 0.6 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.68, 3.5), bodyMat);
    chassis.position.y = 0.62;
    chassis.castShadow = true;
    const interior = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.25, 1.6), creamMat);
    interior.position.set(0, 0.92, -0.15);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.56, 0.12), glassMat);
    windshield.position.set(0, 1.18, 0.65);
    windshield.rotation.x = -0.35;
    group.add(chassis, interior, windshield);

    [-0.65, 0.65].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lightMat);
      hl.position.set(hx, 0.68, 1.74);
      group.add(hl);
    });

    [
      [-0.98, 1.05],
      [0.98, 1.05],
      [-0.98, -1.05],
      [0.98, -1.05],
    ].forEach(([wx, wz]) => {
      const w = makeWheel(0.38, 0.24);
      w.position.set(wx, 0.38, wz);
      wheels.push(w);
      group.add(w);
    });
  } else if (id === 'bus') {
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xffc300, roughness: 0.4, metalness: 0.1 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x90e0ef, roughness: 0.18, metalness: 0.2 });

    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.35, 5.2), yellowMat);
    lower.position.y = 1.05;
    lower.castShadow = true;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 5.0), creamMat);
    upper.position.y = 2.25;
    upper.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.18, 5.15), yellowMat);
    roof.position.y = 2.9;

    const frontWin = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.85, 0.12), glassMat);
    frontWin.position.set(0, 1.35, 2.58);
    const upperWin = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.72, 0.12), glassMat);
    upperWin.position.set(0, 2.32, 2.48);

    // Side panoramic windows
    [-1.18, 1.18].forEach((sx) => {
      const sw1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 4.1), glassMat);
      sw1.position.set(sx, 1.35, 0);
      const sw2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 4.1), glassMat);
      sw2.position.set(sx, 2.32, 0);
      group.add(sw1, sw2);
    });

    group.add(lower, upper, roof, frontWin, upperWin);

    [
      [-1.18, 1.6],
      [1.18, 1.6],
      [-1.18, -1.6],
      [1.18, -1.6],
    ].forEach(([wx, wz]) => {
      const w = makeWheel(0.46, 0.28);
      w.position.set(wx, 0.46, wz);
      wheels.push(w);
      group.add(w);
    });
  } else if (id === 'police') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.35, metalness: 0.2 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xa8dadc, roughness: 0.15 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.72, 3.8), navyMat);
    chassis.position.y = 0.64;
    chassis.castShadow = true;
    const doors = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.66, 1.65), whiteMat);
    doors.position.y = 0.66;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.68, 1.75), whiteMat);
    cabin.position.set(0, 1.32, -0.1);
    cabin.castShadow = true;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 1.82), glassMat);
    windshield.position.set(0, 1.32, -0.1);

    // Flashing Red/Blue Police Lightbar!
    const redMat = new THREE.MeshStandardMaterial({ color: 0xff2a4b, emissive: 0xff2a4b, emissiveIntensity: 0.8 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x2a7fff, emissive: 0x2a7fff, emissiveIntensity: 0.8 });
    redLight = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.2, 0.28), redMat);
    redLight.position.set(-0.28, 1.76, -0.05);
    blueLight = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.2, 0.28), blueMat);
    blueLight.position.set(0.28, 1.76, -0.05);

    group.add(chassis, doors, cabin, windshield, redLight, blueLight);

    [
      [-0.98, 1.15],
      [0.98, 1.15],
      [-0.98, -1.15],
      [0.98, -1.15],
    ].forEach(([wx, wz]) => {
      const w = makeWheel(0.38, 0.24);
      w.position.set(wx, 0.38, wz);
      wheels.push(w);
      group.add(w);
    });
  } else if (id === 'helicopter') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.35, metalness: 0.15 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xcaf0f8, transparent: true, opacity: 0.72, roughness: 0.12 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.6 });

    // Skids
    [-0.95, 0.95].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 8), darkMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.1, 0);
      const strut1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6), darkMat);
      strut1.position.set(sx * 0.8, 0.45, 0.6);
      const strut2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6), darkMat);
      strut2.position.set(sx * 0.8, 0.45, -0.6);
      group.add(skid, strut1, strut2);
    });

    const cabin = new THREE.Mesh(new THREE.SphereGeometry(1.18, 16, 14), bodyMat);
    cabin.scale.set(0.95, 0.9, 1.42);
    cabin.position.set(0, 1.25, 0);
    cabin.castShadow = true;

    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 12), glassMat);
    canopy.position.set(0, 1.38, 0.78);

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 2.8, 10), accentMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.set(0, 1.38, -2.35);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.55), bodyMat);
    fin.position.set(0, 1.72, -3.55);

    tailRotor = new THREE.Group();
    tailRotor.position.set(0.16, 1.72, -3.55);
    const trBlade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.12), darkMat);
    tailRotor.add(trBlade);

    mainRotor = new THREE.Group();
    mainRotor.position.set(0, 2.42, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.35, 8), darkMat);
    mast.position.y = -0.15;
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.07, 0.24), darkMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 4.8), darkMat);
    mainRotor.add(mast, b1, b2);

    group.add(cabin, canopy, tail, fin, tailRotor, mainRotor);
  } else if (id === 'excavator') {
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.42, metalness: 0.15 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.8 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xa8dadc, transparent: true, opacity: 0.75 });

    // Heavy caterpillar tracks
    [-0.88, 0.88].forEach((tx) => {
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 2.75), darkMat);
      track.position.set(tx, 0.28, 0);
      track.castShadow = true;
      group.add(track);
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 2.1), yellowMat);
    base.position.set(0, 0.72, -0.1);
    base.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.15, 1.35), yellowMat);
    cab.position.set(-0.15, 1.48, -0.15);
    cab.castShadow = true;
    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.72, 0.95), glassMat);
    cabWin.position.set(-0.15, 1.56, 0.05);

    // Articulated hydraulic boom & digging bucket!
    armPivot = new THREE.Group();
    armPivot.position.set(0.45, 1.05, 0.55);
    const boom1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 2.1), yellowMat);
    boom1.position.set(0, 0.65, 0.75);
    boom1.rotation.x = -0.65;
    boom1.castShadow = true;
    const boom2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 1.7), yellowMat);
    boom2.position.set(0, 0.68, 2.05);
    boom2.rotation.x = 0.75;
    const bucket = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.75), darkMat);
    bucket.position.set(0, 0.05, 2.65);
    bucket.rotation.x = 0.4;
    bucket.castShadow = true;
    armPivot.add(boom1, boom2, bucket);

    group.add(base, cab, cabWin, armPivot);
  } else if (id === 'dumptruck') {
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.45 });
    const cabMat = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.4 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.8 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xa8dadc, roughness: 0.2 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 4.3), darkMat);
    chassis.position.set(0, 0.56, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.35, 1.45), cabMat);
    cab.position.set(0, 1.38, 1.25);
    cab.castShadow = true;
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 0.14), glassMat);
    win.position.set(0, 1.55, 1.98);

    // Tilting Dump Bed!
    dumpBed = new THREE.Group();
    dumpBed.position.set(0, 0.85, -1.65);
    const bedBox = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 2.6), yellowMat);
    bedBox.position.set(0, 0.55, 1.0);
    bedBox.castShadow = true;
    const cargo = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.9, 0),
      new THREE.MeshStandardMaterial({ color: 0xc97b5d, roughness: 0.95 })
    );
    cargo.scale.set(1.1, 0.55, 1.3);
    cargo.position.set(0, 1.08, 1.0);
    dumpBed.add(bedBox, cargo);

    group.add(chassis, cab, win, dumpBed);
    [
      [-1.08, 1.3],
      [1.08, 1.3],
      [-1.08, -1.2],
      [1.08, -1.2],
    ].forEach(([wx, wz]) => {
      const w = makeWheel(0.48, 0.3);
      w.position.set(wx, 0.48, wz);
      wheels.push(w);
      group.add(w);
    });
  } else if (id === 'roller') {
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xffc300, roughness: 0.4 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xadb5bd, metalness: 0.65, roughness: 0.32 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.7 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.95, 2.2), yellowMat);
    body.position.set(0, 0.98, -0.65);
    body.castShadow = true;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 1.45), darkMat);
    canopy.position.set(0, 2.25, -0.65);
    [-0.65, 0.65].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), darkMat);
      post.position.set(px, 1.82, -1.2);
      group.add(post);
    });
    const fork = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.25, 1.3), yellowMat);
    fork.position.set(0, 0.75, 0.95);

    // Giant spinning steel roller drum!
    rollerDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.05, 20), steelMat);
    rollerDrum.rotation.z = Math.PI / 2;
    rollerDrum.position.set(0, 0.62, 1.25);
    rollerDrum.castShadow = true;

    group.add(body, canopy, fork, rollerDrum);
    [-0.85, 0.85].forEach((wx) => {
      const w = makeWheel(0.52, 0.34);
      w.position.set(wx, 0.52, -1.25);
      wheels.push(w);
      group.add(w);
    });
  }

  return {
    group,
    wheels,
    mainRotor,
    tailRotor,
    redLight,
    blueLight,
    armPivot,
    dumpBed,
    rollerDrum,
  };
}

export function createPetMesh(petId) {
  const def = PET_DEFS[petId];
  if (!def || petId === 'none') return null;
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.78 });
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const eye = new THREE.MeshStandardMaterial({ color: 0x1d1616 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), mat);
  body.scale.set(0.95, 0.82, 1.35);
  body.position.y = 0.26;
  body.castShadow = true;

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), white);
  belly.position.set(0, 0.2, 0.15);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), mat);
  head.position.set(0, 0.44, 0.26);

  const earGeo = new THREE.ConeGeometry(0.08, 0.18, 6);
  const lEar = new THREE.Mesh(earGeo, mat);
  lEar.position.set(-0.12, 0.64, 0.25);
  const rEar = new THREE.Mesh(earGeo, mat);
  rEar.position.set(0.12, 0.64, 0.25);

  [-0.08, 0.08].forEach((ex) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), eye);
    e.position.set(ex, 0.46, 0.45);
    g.add(e);
  });

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.32, 8), mat);
  tail.position.set(0, 0.36, -0.35);
  tail.rotation.x = -0.65;

  g.add(body, belly, head, lEar, rEar, tail);
  return { group: g, tail };
}
