import * as THREE from 'three';
import { OUTFITS } from './data.js';

export function createTangtang(outfitId = 'strawberry') {
  const group = new THREE.Group();
  group.name = 'Tangtang';

  const outfit = OUTFITS[outfitId] || OUTFITS.strawberry;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdcc4, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b261d, roughness: 0.78 });
  const dressMat = new THREE.MeshStandardMaterial({ color: outfit.dressColor, roughness: 0.65 });
  const trimMat = new THREE.MeshStandardMaterial({ color: outfit.trimColor, roughness: 0.7 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: outfit.ribbonColor, roughness: 0.5 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: outfit.shoeColor, roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1d1616, roughness: 0.2 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xff8fa3, roughness: 0.8 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.7 });

  // Soft shadow disc under feet
  const shadowGeo = new THREE.CircleGeometry(0.46, 20);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x1e293b,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  // Body root (for bounce)
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  // Legs
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.48, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.48, 0);

  const legGeo = new THREE.CylinderGeometry(0.075, 0.065, 0.36, 10);
  const shoeGeo = new THREE.SphereGeometry(0.1, 10, 8);
  shoeGeo.scale(0.95, 0.65, 1.35);

  const leftLeg = new THREE.Mesh(legGeo, skinMat);
  leftLeg.position.y = -0.18;
  leftLeg.castShadow = true;
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.38, 0.04);
  leftShoe.castShadow = true;
  leftLegPivot.add(leftLeg, leftShoe);

  const rightLeg = new THREE.Mesh(legGeo, skinMat);
  rightLeg.position.y = -0.18;
  rightLeg.castShadow = true;
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.38, 0.04);
  rightShoe.castShadow = true;
  rightLegPivot.add(rightLeg, rightShoe);

  bodyRoot.add(leftLegPivot, rightLegPivot);

  // Dress (cute flared cone)
  const dressGeo = new THREE.ConeGeometry(0.4, 0.74, 16);
  const dress = new THREE.Mesh(dressGeo, dressMat);
  dress.position.y = 0.76;
  dress.castShadow = true;
  dress.receiveShadow = true;
  bodyRoot.add(dress);

  // Dress hem trim
  const hemGeo = new THREE.TorusGeometry(0.38, 0.04, 8, 20);
  const hem = new THREE.Mesh(hemGeo, trimMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.41;
  bodyRoot.add(hem);

  // Collar
  const collarGeo = new THREE.TorusGeometry(0.17, 0.042, 8, 16);
  const collar = new THREE.Mesh(collarGeo, trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.07;
  bodyRoot.add(collar);

  // Backpack
  const bagGeo = new THREE.BoxGeometry(0.32, 0.34, 0.18);
  const bag = new THREE.Mesh(bagGeo, bagMat);
  bag.position.set(0, 0.86, -0.24);
  bag.castShadow = true;
  bodyRoot.add(bag);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.26, 1.0, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.26, 1.0, 0);

  const sleeveGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const armGeo = new THREE.CylinderGeometry(0.055, 0.05, 0.3, 10);
  const handGeo = new THREE.SphereGeometry(0.065, 8, 8);

  const lSleeve = new THREE.Mesh(sleeveGeo, dressMat);
  const lArm = new THREE.Mesh(armGeo, skinMat);
  lArm.position.y = -0.17;
  lArm.castShadow = true;
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.33;
  leftArmPivot.add(lSleeve, lArm, lHand);
  leftArmPivot.rotation.z = 0.22;

  const rSleeve = new THREE.Mesh(sleeveGeo, dressMat);
  const rArm = new THREE.Mesh(armGeo, skinMat);
  rArm.position.y = -0.17;
  rArm.castShadow = true;
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.33;
  rightArmPivot.add(rSleeve, rArm, rHand);
  rightArmPivot.rotation.z = -0.22;

  bodyRoot.add(leftArmPivot, rightArmPivot);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.4, 0);
  bodyRoot.add(headGroup);

  const headGeo = new THREE.SphereGeometry(0.34, 18, 16);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Hair cap
  const hairCapGeo = new THREE.SphereGeometry(0.365, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
  hairCap.position.y = 0.03;
  hairCap.rotation.x = -0.18;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  // Front bangs
  for (let i = -1; i <= 1; i++) {
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hairMat);
    bang.scale.set(1.15, 0.85, 0.65);
    bang.position.set(i * 0.13, 0.17, 0.29);
    headGroup.add(bang);
  }

  // Cute Twin-tails (pigtails) with ribbons!
  const leftTailPivot = new THREE.Group();
  leftTailPivot.position.set(-0.34, 0.1, -0.04);
  const rightTailPivot = new THREE.Group();
  rightTailPivot.position.set(0.34, 0.1, -0.04);

  const tailGeo = new THREE.SphereGeometry(0.16, 12, 10);
  tailGeo.scale(0.85, 1.45, 0.85);
  const ribbonGeo = new THREE.TorusGeometry(0.08, 0.032, 8, 12);

  const lTail = new THREE.Mesh(tailGeo, hairMat);
  lTail.position.set(-0.08, -0.14, -0.02);
  lTail.rotation.z = -0.35;
  lTail.castShadow = true;
  const lRibbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  lRibbon.rotation.y = Math.PI / 2;
  leftTailPivot.add(lTail, lRibbon);

  const rTail = new THREE.Mesh(tailGeo, hairMat);
  rTail.position.set(0.08, -0.14, -0.02);
  rTail.rotation.z = 0.35;
  rTail.castShadow = true;
  const rRibbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  rRibbon.rotation.y = Math.PI / 2;
  rightTailPivot.add(rTail, rRibbon);

  headGroup.add(leftTailPivot, rightTailPivot);

  // Eyes + sparkle highlights
  const eyeGeo = new THREE.SphereGeometry(0.042, 10, 8);
  const highlightGeo = new THREE.SphereGeometry(0.015, 6, 6);

  [-0.12, 0.12].forEach((x) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(x, -0.01, 0.31);
    headGroup.add(eye);

    const hl = new THREE.Mesh(highlightGeo, whiteMat);
    hl.position.set(x + 0.015, 0.01, 0.345);
    headGroup.add(hl);
  });

  // Rosy cheeks
  const cheekGeo = new THREE.CircleGeometry(0.055, 10);
  [-0.19, 0.19].forEach((x) => {
    const cheek = new THREE.Mesh(cheekGeo, blushMat);
    cheek.position.set(x, -0.07, 0.305);
    cheek.rotation.y = x < 0 ? -0.35 : 0.35;
    headGroup.add(cheek);
  });

  let walkPhase = 0;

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
      if (speedRatio > 0.05) {
        walkPhase += dt * (9.5 + speedRatio * 4.5);
        const swing = Math.sin(walkPhase) * 0.65 * Math.min(1, speedRatio);
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.85;
        rightArmPivot.rotation.x = swing * 0.85;
        bodyRoot.position.y = Math.abs(Math.sin(walkPhase)) * 0.08;
        leftTailPivot.rotation.z = Math.sin(walkPhase * 2) * 0.12;
        rightTailPivot.rotation.z = -Math.sin(walkPhase * 2) * 0.12;
        headGroup.rotation.z = Math.sin(walkPhase) * 0.04;
      } else {
        walkPhase += dt * 2.2;
        leftLegPivot.rotation.x *= 0.85;
        rightLegPivot.rotation.x *= 0.85;
        leftArmPivot.rotation.x *= 0.85;
        rightArmPivot.rotation.x *= 0.85;
        bodyRoot.position.y = Math.sin(walkPhase) * 0.025;
        headGroup.rotation.z = Math.sin(walkPhase * 0.7) * 0.03;
      }
    },
  };
}

export function createNPC({
  shirtColor = 0x2a9d8f,
  hairColor = 0x5c4033,
  hatColor = null,
  scale = 1.05,
}) {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfad7bd, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x3d405b, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1d1616, roughness: 0.2 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.72, 12), shirtMat);
  body.position.y = 0.76;
  body.castShadow = true;
  group.add(body);

  [-0.12, 0.12].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.42, 10), pantsMat);
    leg.position.set(x, 0.21, 0);
    leg.castShadow = true;
    group.add(leg);
  });

  [-0.31, 0.31].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.4, 8), shirtMat);
    arm.position.set(x, 0.85, 0);
    arm.rotation.z = x < 0 ? 0.25 : -0.25;
    arm.castShadow = true;
    group.add(arm);
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 14), skinMat);
  head.position.y = 1.38;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.set(0, 1.42, -0.02);
  group.add(hair);

  if (hatColor) {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.6 })
    );
    brim.position.y = 1.62;
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.6 })
    );
    crown.position.y = 1.74;
    group.add(brim, crown);
  }

  [-0.1, 0.1].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
    eye.position.set(x, 1.38, 0.27);
    group.add(eye);
  });

  group.scale.setScalar(scale);
  return group;
}
