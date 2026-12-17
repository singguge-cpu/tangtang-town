import * as THREE from 'three';
import { OUTFITS } from './data.js';

function createFaceTexture(blinking = false, skinHex = '#ffdfc8') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm peach skin base
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 512, 512);

  // Soft warm forehead/chin shading
  const grad = ctx.createRadialGradient(256, 260, 40, 256, 260, 250);
  grad.addColorStop(0, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(225,165,135,0.16)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Face center on sphere UV (u=0.5 -> x=256, v=0.5 -> y=256)
  const cx = 256;
  const cy = 268;

  // Airbrushed rosy cheeks
  [-62, 62].forEach((ox) => {
    const cg = ctx.createRadialGradient(cx + ox, cy + 32, 4, cx + ox, cy + 32, 28);
    cg.addColorStop(0, 'rgba(255, 128, 152, 0.55)');
    cg.addColorStop(1, 'rgba(255, 128, 152, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx + ox, cy + 32, 28, 0, Math.PI * 2);
    ctx.fill();
  });

  // Expressive Eyes (Open or Happy Blink)
  [-42, 42].forEach((ox) => {
    const ex = cx + ox;
    const ey = cy + 2;

    // Eyebrows
    ctx.strokeStyle = '#4a2c1d';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ex, ey - 22, 18, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();

    if (blinking) {
      // Cute happy curved closed eyes
      ctx.strokeStyle = '#2d1a14';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(ex, ey + 8, 17, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      // White sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 20, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rich layered amber-chestnut iris
      const irisGrad = ctx.createLinearGradient(ex, ey - 18, ex, ey + 18);
      irisGrad.addColorStop(0, '#2c1610');
      irisGrad.addColorStop(0.55, '#6e3b23');
      irisGrad.addColorStop(1, '#d48a4e');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 2, 15, 19, 0, 0, Math.PI * 2);
      ctx.fill();

      // Deep pupil
      ctx.fillStyle = '#1b0e0a';
      ctx.beginPath();
      ctx.ellipse(ex, ey + 2, 8, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp upper eyelash arch
      ctx.strokeStyle = '#23130f';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.ellipse(ex, ey - 2, 21, 21, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();

      // Dual luminous specular sparkles
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 6, ey - 7, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 6, ey + 8, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Delicate tiny nose highlight
  ctx.fillStyle = 'rgba(185, 118, 92, 0.45)';
  ctx.beginPath();
  ctx.arc(cx, cy + 22, 3, 0, Math.PI * 2);
  ctx.fill();

  // Sweet smiling mouth
  ctx.strokeStyle = '#c85a64';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy + 36, 13, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBow3D(mat, scale = 1) {
  const bow = new THREE.Group();
  const loopGeo = new THREE.SphereGeometry(0.085, 10, 8);
  loopGeo.scale(1.45, 0.85, 0.55);

  const lLoop = new THREE.Mesh(loopGeo, mat);
  lLoop.position.set(-0.09, 0.02, 0);
  lLoop.rotation.z = 0.28;
  const rLoop = new THREE.Mesh(loopGeo, mat);
  rLoop.position.set(0.09, 0.02, 0);
  rLoop.rotation.z = -0.28;

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), mat);

  const tailGeo = new THREE.BoxGeometry(0.045, 0.14, 0.02);
  const lTail = new THREE.Mesh(tailGeo, mat);
  lTail.position.set(-0.045, -0.09, 0);
  lTail.rotation.z = -0.25;
  const rTail = new THREE.Mesh(tailGeo, mat);
  rTail.position.set(0.045, -0.09, 0);
  rTail.rotation.z = 0.25;

  bow.add(lLoop, rLoop, knot, lTail, rTail);
  bow.scale.setScalar(scale);
  return bow;
}

export function createTangtang(outfitId = 'strawberry') {
  const group = new THREE.Group();
  group.name = 'Tangtang';

  const outfit = OUTFITS[outfitId] || OUTFITS.strawberry;

  const openFaceTex = createFaceTexture(false);
  const blinkFaceTex = createFaceTexture(true);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdfc8, roughness: 0.68 });
  const faceMat = new THREE.MeshStandardMaterial({ map: openFaceTex, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3d251e, roughness: 0.52, metalness: 0.08 });
  const dressMat = new THREE.MeshStandardMaterial({ color: outfit.dressColor, roughness: 0.6 });
  const trimMat = new THREE.MeshStandardMaterial({ color: outfit.trimColor, roughness: 0.68 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: outfit.ribbonColor, roughness: 0.42 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: outfit.shoeColor, roughness: 0.45 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.55, roughness: 0.28 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xd98a4e, roughness: 0.65 });
  const bagFlapMat = new THREE.MeshStandardMaterial({ color: 0xb86b35, roughness: 0.68 });

  // Soft grounded contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.48, 24),
    new THREE.MeshBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.24, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  // === ARTICULATED LEGS WITH KNEE-HIGH SOCKS & MARY JANE SHOES ===
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.135, 0.52, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.135, 0.52, 0);

  [leftLegPivot, rightLegPivot].forEach((pivot) => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.2, 12), skinMat);
    thigh.position.y = -0.1;
    thigh.castShadow = true;

    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.064, 0.2, 12), sockMat);
    sock.position.y = -0.29;
    sock.castShadow = true;

    const sockStripe = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 16), ribbonMat);
    sockStripe.rotation.x = Math.PI / 2;
    sockStripe.position.y = -0.2;

    const shoeGeo = new THREE.SphereGeometry(0.105, 12, 10);
    shoeGeo.scale(0.92, 0.62, 1.38);
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.43, 0.045);
    shoe.castShadow = true;

    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.05), shoeMat);
    strap.position.set(0, -0.37, 0.04);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), goldMat);
    buckle.position.set(0.075, -0.37, 0.05);

    pivot.add(thigh, sock, sockStripe, shoe, strap, buckle);
  });
  bodyRoot.add(leftLegPivot, rightLegPivot);

  // === TAILORED MULTI-TIER PRINCESS DRESS ===
  // Inner ruffled white lace petticoat
  const petticoat = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.36, 22), trimMat);
  petticoat.position.y = 0.56;
  bodyRoot.add(petticoat);

  // Outer pleated dress skirt
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.46, 20), dressMat);
  skirt.position.y = 0.64;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  bodyRoot.add(skirt);

  // Fitted upper bodice
  const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.36, 16), dressMat);
  bodice.position.y = 0.96;
  bodice.castShadow = true;
  bodyRoot.add(bodice);

  // Waist satin sash belt + front bow + big back bow!
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.038, 10, 22), ribbonMat);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 0.82;
  bodyRoot.add(sash);

  const frontBow = createBow3D(ribbonMat, 0.72);
  frontBow.position.set(0, 1.07, 0.2);
  bodyRoot.add(frontBow);

  const backBow = createBow3D(ribbonMat, 1.15);
  backBow.position.set(0, 0.8, -0.27);
  backBow.rotation.y = Math.PI;
  bodyRoot.add(backBow);

  // Peter Pan white lace collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.048, 10, 18), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.12;
  bodyRoot.add(collar);

  // Detailed 3D Leather Satchel Backpack
  const satchel = new THREE.Group();
  satchel.position.set(0, 0.94, -0.26);
  const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.16), bagMat);
  bagBody.castShadow = true;
  const bagFlap = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.14, 0.18), bagFlapMat);
  bagFlap.position.set(0, 0.09, -0.01);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), goldMat);
  clasp.position.set(0, 0.02, -0.1);
  satchel.add(bagBody, bagFlap, clasp);
  bodyRoot.add(satchel);

  // === ARTICULATED ARMS WITH PUFFED SLEEVES & RUFFLED CUFFS ===
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.25, 1.06, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.25, 1.06, 0);

  [
    { p: leftArmPivot, sign: 1 },
    { p: rightArmPivot, sign: -1 },
  ].forEach(({ p, sign }) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), dressMat);
    puff.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 14), trimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.1;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.25, 10), skinMat);
    forearm.position.y = -0.22;
    forearm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), skinMat);
    hand.position.y = -0.36;
    p.add(puff, cuff, forearm, hand);
    p.rotation.z = sign * 0.2;
  });
  bodyRoot.add(leftArmPivot, rightArmPivot);

  // === SCULPTED HEAD WITH EXPRESSIVE BLINKING ANIME FACE & LAYERED HAIR ===
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.46, 0);
  bodyRoot.add(headGroup);

  // Head sphere oriented so UV center (u=0.5) faces +Z
  const headGeo = new THREE.SphereGeometry(0.35, 24, 20);
  const head = new THREE.Mesh(headGeo, faceMat);
  head.rotation.y = -Math.PI / 2;
  head.castShadow = true;
  headGroup.add(head);

  // Cute ears
  [-0.34, 0.34].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    ear.position.set(ex, -0.02, 0);
    headGroup.add(ear);
  });

  // Volumetric Hair Crown
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.378, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.65),
    hairMat
  );
  hairCap.position.set(0, 0.03, -0.02);
  hairCap.rotation.x = -0.22;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  // Back hair volume
  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.355, 18, 14), hairMat);
  backHair.position.set(0, -0.04, -0.1);
  headGroup.add(backHair);

  // 7 Layered Curved Front Bangs + Cheek-Framing Side Locks
  const bangOffsets = [
    [-0.24, 0.14, 0.25, 0.095, 0.25],
    [-0.14, 0.18, 0.31, 0.105, 0.1],
    [0, 0.2, 0.33, 0.115, 0],
    [0.14, 0.18, 0.31, 0.105, -0.1],
    [0.24, 0.14, 0.25, 0.095, -0.25],
  ];
  bangOffsets.forEach(([bx, by, bz, r, rz]) => {
    const lock = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), hairMat);
    lock.scale.set(0.95, 1.35, 0.55);
    lock.position.set(bx, by, bz);
    lock.rotation.z = rz;
    headGroup.add(lock);
  });

  // Side cheek-framing locks
  [-0.31, 0.31].forEach((sx) => {
    const sideLock = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.38, 10), hairMat);
    sideLock.position.set(sx, -0.08, 0.16);
    sideLock.rotation.x = Math.PI;
    headGroup.add(sideLock);
  });

  // Cute Golden Star Hairclip!
  const starClip = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), goldMat);
  starClip.position.set(0.22, 0.21, 0.31);
  headGroup.add(starClip);

  // === MULTI-SEGMENT FLOWING TWIN-TAILS WITH 3D SATIN BOWS ===
  const leftTailPivot = new THREE.Group();
  leftTailPivot.position.set(-0.36, 0.12, -0.05);
  const rightTailPivot = new THREE.Group();
  rightTailPivot.position.set(0.36, 0.12, -0.05);

  [
    { p: leftTailPivot, sign: -1 },
    { p: rightTailPivot, sign: 1 },
  ].forEach(({ p, sign }) => {
    const bow = createBow3D(ribbonMat, 1.1);
    bow.rotation.y = sign * (Math.PI / 2 - 0.3);
    p.add(bow);

    // 3-segment sculpted tapered ponytail!
    const seg1 = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), hairMat);
    seg1.scale.set(0.9, 1.35, 0.9);
    seg1.position.set(sign * 0.1, -0.13, -0.03);
    seg1.rotation.z = sign * 0.32;
    seg1.castShadow = true;

    const seg2 = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), hairMat);
    seg2.scale.set(0.85, 1.4, 0.85);
    seg2.position.set(sign * 0.16, -0.32, -0.05);
    seg2.rotation.z = sign * 0.18;
    seg2.castShadow = true;

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 10), hairMat);
    tip.rotation.x = Math.PI;
    tip.position.set(sign * 0.18, -0.5, -0.06);
    p.add(seg1, seg2, tip);
  });
  headGroup.add(leftTailPivot, rightTailPivot);

  let walkPhase = 0;
  let blinkTimer = 2.8;
  let isBlinking = false;

  return {
    group,
    applyOutfit(newOutfitId) {
      const o = OUTFITS[newOutfitId] || OUTFITS.strawberry;
      dressMat.color.setHex(o.dressColor);
      trimMat.color.setHex(o.trimColor);
      ribbonMat.color.setHex(o.ribbonColor);
      shoeMat.color.setHex(o.shoeColor);
    },
    update(dt, speedRatio) {
      // Natural eye blinking!
      blinkTimer -= dt;
      if (!isBlinking && blinkTimer <= 0) {
        isBlinking = true;
        faceMat.map = blinkFaceTex;
        blinkTimer = 0.14;
      } else if (isBlinking && blinkTimer <= 0) {
        isBlinking = false;
        faceMat.map = openFaceTex;
        blinkTimer = 2.6 + Math.random() * 2.4;
      }

      if (speedRatio > 0.05) {
        walkPhase += dt * (9.5 + speedRatio * 4.5);
        const swing = Math.sin(walkPhase) * 0.65 * Math.min(1, speedRatio);
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.85;
        rightArmPivot.rotation.x = swing * 0.85;
        bodyRoot.position.y = Math.abs(Math.sin(walkPhase)) * 0.08;
        leftTailPivot.rotation.z = Math.sin(walkPhase * 2) * 0.16;
        rightTailPivot.rotation.z = -Math.sin(walkPhase * 2) * 0.16;
        headGroup.rotation.z = Math.sin(walkPhase) * 0.045;
      } else {
        walkPhase += dt * 2.2;
        leftLegPivot.rotation.x *= 0.85;
        rightLegPivot.rotation.x *= 0.85;
        leftArmPivot.rotation.x *= 0.85;
        rightArmPivot.rotation.x *= 0.85;
        bodyRoot.position.y = Math.sin(walkPhase) * 0.025;
        leftTailPivot.rotation.z = Math.sin(walkPhase * 0.8) * 0.04;
        rightTailPivot.rotation.z = -Math.sin(walkPhase * 0.8) * 0.04;
        headGroup.rotation.z = Math.sin(walkPhase * 0.7) * 0.03;
      }
    },
  };
}

let sharedNpcFaceTex = null;

export function createNPC({
  shirtColor = 0x2a9d8f,
  hairColor = 0x5c4033,
  hatColor = null,
  scale = 1.05,
}) {
  if (!sharedNpcFaceTex) sharedNpcFaceTex = createFaceTexture(false, '#fad7bd');

  const group = new THREE.Group();
  const faceMat = new THREE.MeshStandardMaterial({ map: sharedNpcFaceTex, roughness: 0.66 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.6 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3d405b, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.65 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.76, 16), shirtMat);
  body.position.y = 0.78;
  body.castShadow = true;
  group.add(body);

  // Cute front apron & collar
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.08), apronMat);
  apron.position.set(0, 0.7, 0.25);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16), apronMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.13;
  group.add(apron, collar);

  [-0.12, 0.12].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.4, 10), pantsMat);
    leg.position.set(x, 0.22, 0);
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), shoeMat);
    shoe.scale.set(1, 0.65, 1.35);
    shoe.position.set(x, 0.06, 0.04);
    group.add(leg, shoe);
  });

  [-0.31, 0.31].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.42, 10), shirtMat);
    arm.position.set(x, 0.88, 0);
    arm.rotation.z = x < 0 ? 0.24 : -0.24;
    arm.castShadow = true;
    group.add(arm);
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 16), faceMat);
  head.position.y = 1.42;
  head.rotation.y = -Math.PI / 2;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.335, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.position.set(0, 1.46, -0.02);
  hair.rotation.x = -0.18;
  group.add(hair);

  if (hatColor) {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.44, 0.05, 18),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.6 })
    );
    brim.position.y = 1.66;
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.29, 0.24, 18),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.6 })
    );
    crown.position.y = 1.79;
    group.add(brim, crown);
  }

  group.scale.setScalar(scale);
  return group;
}
