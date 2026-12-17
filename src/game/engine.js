import * as THREE from 'three';
import { createTangtang } from './character.js';
import { buildTownWorld } from './townWorld.js';
import { buildInterior } from './interiors.js';
import { BUILDINGS, CROPS, BARNS, ANIMAL_PRODUCTS } from './data.js';

export class TownEngine {
  constructor(container, gameState, callbacks) {
    this.container = container;
    this.gameState = gameState;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9be2ff);
    this.scene.fog = new THREE.Fog(0x9be2ff, 50, 130);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 210);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    container.appendChild(this.renderer.domElement);

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xfffbe8, 0x7cb56b, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4d6, 1.35);
    this.sunLight.position.set(28, 42, 24);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 140;
    const d = 52;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    // Protagonist: Tangtang
    this.tangtang = createTangtang(this.gameState.state.outfit);
    this.scene.add(this.tangtang.group);

    // Worlds
    this.townWorld = buildTownWorld(this.gameState.state);
    this.scene.add(this.townWorld.root);
    this.activeInterior = null;
    this.currentLocation = 'outdoor'; // 'outdoor' | 'home' | 'shop' | 'gym' | 'townhall'
    this.savedOutdoorPos = { x: 0, z: 5.5 };

    this.tangtang.group.position.set(0, 0, 5.5);

    // Click-to-walk target marker
    this.targetMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.45, 20),
      new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    this.targetMarker.rotation.x = -Math.PI / 2;
    this.targetMarker.position.y = 0.08;
    this.targetMarker.visible = false;
    this.scene.add(this.targetMarker);

    // Particle burst pool
    this.particles = [];

    // Input state
    this.keys = new Set();
    this.walkTarget = null;
    this.cameraMode = 'follow'; // 'follow' | 'overview'
    this.panTarget = { x: 0, z: 2 };
    this.cameraYaw = 0;
    this.cameraDistance = 17.5;
    this.cameraPitch = 0.72;
    this.isDraggingCamera = false;
    this.lastPointer = { x: 0, y: 0 };
    this.paused = false;
    this.nearestInteractable = null;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.bindEvents();
    this.animate = this.animate.bind(this);
  }

  start() {
    this.animate();
  }

  toggleCameraMode() {
    if (this.currentLocation !== 'outdoor') {
      this.cameraMode = 'follow';
      return this.cameraMode;
    }
    this.cameraMode = this.cameraMode === 'follow' ? 'overview' : 'follow';
    if (this.cameraMode === 'overview') {
      this.panTarget = { x: this.tangtang.group.position.x, z: this.tangtang.group.position.z };
      this.cameraDistance = 42;
      this.cameraPitch = 0.92;
    } else {
      this.cameraDistance = 17.5;
      this.cameraPitch = 0.72;
    }
    return this.cameraMode;
  }

  launchHelicopter() {
    this.townWorld.launchHelicopter();
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });

    window.addEventListener('keydown', (e) => {
      if (this.paused) return;
      const code = e.code;
      this.keys.add(code);
      if (code === 'Tab') {
        e.preventDefault();
        const mode = this.toggleCameraMode();
        this.callbacks.onCameraModeChange?.(mode);
        return;
      }
      if (code === 'KeyE' || code === 'Space') {
        if (this.nearestInteractable) {
          e.preventDefault();
          this.triggerInteraction(this.nearestInteractable);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    const dom = this.renderer.domElement;
    dom.addEventListener('contextmenu', (e) => e.preventDefault());

    dom.addEventListener('pointerdown', (e) => {
      if (this.paused) return;
      if (e.button === 2) {
        this.isDraggingCamera = true;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        return;
      }
      if (e.button === 0) {
        this.handleGroundClick(e);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDraggingCamera) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.cameraYaw -= dx * 0.007;
      this.cameraPitch = Math.max(0.38, Math.min(1.18, this.cameraPitch + dy * 0.005));
    });

    window.addEventListener('pointerup', () => {
      this.isDraggingCamera = false;
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        if (this.paused) return;
        this.cameraDistance = Math.max(8, Math.min(58, this.cameraDistance + e.deltaY * 0.018));
      },
      { passive: true }
    );
  }

  handleGroundClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    const activeRoot = this.currentLocation === 'outdoor' ? this.townWorld.root : this.activeInterior.root;
    const hits = this.raycaster.intersectObjects(activeRoot.children, true);
    if (hits.length > 0) {
      const hitPoint = hits[0].point;
      this.walkTarget = { x: hitPoint.x, z: hitPoint.z };
      this.targetMarker.position.set(hitPoint.x, 0.08, hitPoint.z);
      this.targetMarker.visible = true;
    }
  }

  setPaused(flag) {
    this.paused = flag;
    if (flag) {
      this.keys.clear();
      this.walkTarget = null;
      this.targetMarker.visible = false;
    }
  }

  applyOutfit(outfitId) {
    this.tangtang.applyOutfit(outfitId);
  }

  syncWorld() {
    this.townWorld.syncWithState(this.gameState.state);
  }

  spawnParticles(x, y, z, color = 0xffd166, count = 12) {
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 6, 6),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })
      );
      p.position.set(x, y, z);
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.2;
      this.scene.add(p);
      this.particles.push({
        mesh: p,
        vx: Math.cos(angle) * speed,
        vy: 2.2 + Math.random() * 2.4,
        vz: Math.sin(angle) * speed,
        life: 0.75 + Math.random() * 0.35,
        age: 0,
      });
    }
  }

  enterBuilding(buildingId) {
    const def = BUILDINGS[buildingId];
    if (!def) return;
    this.callbacks.onTransition(`正在进入 ${def.emoji} ${def.name}...`, () => {
      if (this.currentLocation === 'outdoor') {
        this.savedOutdoorPos = {
          x: this.tangtang.group.position.x,
          z: this.tangtang.group.position.z,
        };
      }
      this.townWorld.root.visible = false;
      if (this.activeInterior) {
        this.scene.remove(this.activeInterior.root);
      }
      this.activeInterior = buildInterior(buildingId);
      this.scene.add(this.activeInterior.root);
      this.currentLocation = buildingId;
      this.scene.background.setHex(0x2d2424);
      this.scene.fog.near = 40;
      this.scene.fog.far = 110;

      this.tangtang.group.position.set(this.activeInterior.spawn.x, 0, this.activeInterior.spawn.z);
      this.tangtang.group.rotation.y = Math.PI;
      this.cameraYaw = 0;
      this.cameraDistance = 11.5;
      this.walkTarget = null;
      this.targetMarker.visible = false;
      const firstVisit = this.gameState.recordRoomVisit(buildingId);
      this.callbacks.onLocationChange(buildingId, firstVisit);
    });
  }

  exitToTown(customPos = null) {
    if (this.currentLocation === 'outdoor') return;
    const prevDef = BUILDINGS[this.currentLocation];
    this.callbacks.onTransition('正在回到 🌻 棠棠的小镇...', () => {
      if (this.activeInterior) {
        this.scene.remove(this.activeInterior.root);
        this.activeInterior = null;
      }
      this.townWorld.root.visible = true;
      this.currentLocation = 'outdoor';
      this.scene.fog.near = 50;
      this.scene.fog.far = 130;

      const pos = customPos || (prevDef ? { x: prevDef.doorPos.x, z: prevDef.doorPos.z + 1.4 } : this.savedOutdoorPos);
      this.tangtang.group.position.set(pos.x, 0, pos.z);
      this.tangtang.group.rotation.y = 0;
      this.cameraDistance = 16.5;
      this.walkTarget = null;
      this.targetMarker.visible = false;
      this.townWorld.syncWithState(this.gameState.state);
      this.callbacks.onLocationChange('outdoor', false);
    });
  }

  teleportOutdoor(x, z, label) {
    if (this.currentLocation !== 'outdoor') {
      this.exitToTown({ x, z });
      return;
    }
    this.callbacks.onTransition(`前往 ${label}...`, () => {
      this.tangtang.group.position.set(x, 0, z);
      this.walkTarget = null;
      this.targetMarker.visible = false;
    });
  }

  triggerInteraction(item) {
    if (!item) return;
    if (item.type === 'building') {
      this.enterBuilding(item.buildingId);
    } else if (item.type === 'exit') {
      this.exitToTown();
    } else if (item.type === 'plot') {
      this.callbacks.onPlotInteract(item.plotIndex, item.x, item.z);
    } else if (item.type === 'barn') {
      this.callbacks.onBarnInteract?.(item.barnId, item.x, item.z);
    } else if (item.type === 'villager') {
      this.callbacks.onVillagerTalk?.(item.villagerIndex);
    } else if (item.type === 'action') {
      this.callbacks.onInteriorAction(item.action);
    }
  }

  getActiveColliders() {
    return this.currentLocation === 'outdoor' ? this.townWorld.colliders : this.activeInterior.colliders;
  }

  getActiveInteractables() {
    return this.currentLocation === 'outdoor'
      ? this.townWorld.interactables
      : this.activeInterior.interactables;
  }

  isBlocked(x, z) {
    if (this.currentLocation === 'outdoor') {
      if (Math.hypot(x, z) > 54) return true;
    } else if (this.activeInterior) {
      const b = this.activeInterior.bounds;
      if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return true;
    }

    const r = 0.42;
    for (const c of this.getActiveColliders()) {
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  updateMovement(dt) {
    if (this.paused) return;

    // Camera yaw rotate with Q/R if desired
    if (this.keys.has('KeyQ')) this.cameraYaw += dt * 1.8;

    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

    const sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 1.38 : 1.0;
    const baseSpeed = this.gameState.getWalkSpeed();
    let speedRatio = 0;

    const pos = this.tangtang.group.position;

    if (moveX !== 0 || moveZ !== 0) {
      // Cancel click-to-walk if keyboard used
      this.walkTarget = null;
      this.targetMarker.visible = false;

      const len = Math.hypot(moveX, moveZ);
      moveX /= len;
      moveZ /= len;

      // Rotate movement vector by cameraYaw
      const cos = Math.cos(this.cameraYaw);
      const sin = Math.sin(this.cameraYaw);
      const wx = moveX * cos + moveZ * sin;
      const wz = -moveX * sin + moveZ * cos;

      const step = baseSpeed * sprint * dt;
      const nextX = pos.x + wx * step;
      const nextZ = pos.z + wz * step;

      if (!this.isBlocked(nextX, pos.z)) pos.x = nextX;
      if (!this.isBlocked(pos.x, nextZ)) pos.z = nextZ;

      const targetAngle = Math.atan2(wx, wz);
      let diff = targetAngle - this.tangtang.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.tangtang.group.rotation.y += diff * Math.min(1, dt * 12);
      speedRatio = sprint;
    } else if (this.walkTarget) {
      const dx = this.walkTarget.x - pos.x;
      const dz = this.walkTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.35) {
        this.walkTarget = null;
        this.targetMarker.visible = false;
      } else {
        const wx = dx / dist;
        const wz = dz / dist;
        const step = Math.min(dist, baseSpeed * dt);
        const nextX = pos.x + wx * step;
        const nextZ = pos.z + wz * step;
        let moved = false;
        if (!this.isBlocked(nextX, pos.z)) {
          pos.x = nextX;
          moved = true;
        }
        if (!this.isBlocked(pos.x, nextZ)) {
          pos.z = nextZ;
          moved = true;
        }
        if (!moved) {
          this.walkTarget = null;
          this.targetMarker.visible = false;
        } else {
          const targetAngle = Math.atan2(wx, wz);
          let diff = targetAngle - this.tangtang.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.tangtang.group.rotation.y += diff * Math.min(1, dt * 12);
          speedRatio = 1.0;
        }
      }
    }

    this.tangtang.update(dt, speedRatio);
  }

  updateInteractables() {
    const pos = this.tangtang.group.position;
    let best = null;
    let bestDist = Infinity;

    for (const item of this.getActiveInteractables()) {
      const d = Math.hypot(pos.x - item.x, pos.z - item.z);
      if (d <= item.radius && d < bestDist) {
        bestDist = d;
        best = item;
      }
    }

    this.nearestInteractable = best;

    if (!best) {
      this.callbacks.onPromptUpdate(null);
      return;
    }

    if (best.type === 'barn') {
      const def = BARNS[best.barnId];
      const b = this.gameState.state.barns[best.barnId];
      const prod = ANIMAL_PRODUCTS[def.productId];
      const feed = CROPS[def.feedItem];
      let text = '';
      if (b.state === 'ready') {
        text = `收获 ${def.yieldQty} 份 ${prod.emoji} ${prod.name}！`;
      } else if (b.state === 'idle') {
        text = `投喂 ${def.feedQty} 份 ${feed.emoji} ${feed.name} 给 ${def.emoji} ${def.name}`;
      } else {
        text = `${def.emoji} ${def.name} 生产中（${Math.round(b.progress * 100)}%）`;
      }
      this.callbacks.onPromptUpdate({ text, item: best });
      return;
    }

    if (best.type === 'plot') {
      const plot = this.gameState.state.farmPlots[best.plotIndex];
      let text = '';
      if (!plot.unlocked) {
        text = `开垦新农田（消耗 ${plot.unlockCost} 金币）`;
      } else if (!plot.cropId) {
        const seed = CROPS[this.gameState.state.selectedSeed];
        const count = seed.seedCost === 0 ? '无限' : this.gameState.state.seeds[seed.id] || 0;
        text =
          seed.seedCost === 0 || count > 0
            ? `种下 ${seed.emoji} ${seed.name}（${seed.seedCost === 0 ? '免费' : `剩余 ${count}`}）`
            : `${seed.name}种子不足，去杂货铺买吧`;
      } else if (plot.ready) {
        const crop = CROPS[plot.cropId];
        text = `收获成熟的 ${crop.emoji} ${crop.name}！`;
      } else if (!plot.watered) {
        const crop = CROPS[plot.cropId];
        text = `给 ${crop.emoji} ${crop.name} 浇水（${Math.round(plot.progress * 100)}%）`;
      } else {
        const crop = CROPS[plot.cropId];
        const fert = this.gameState.state.consumables.fertilizer || 0;
        text =
          fert > 0
            ? `使用神奇加速肥让 ${crop.emoji} 瞬间成熟（剩余 ${fert}）`
            : `${crop.emoji} ${crop.name} 生长中（${Math.round(plot.progress * 100)}%）`;
      }
      this.callbacks.onPromptUpdate({ text, item: best });
    } else {
      this.callbacks.onPromptUpdate({ text: best.label, item: best });
    }
  }

  updateCamera(dt) {
    const pos = this.tangtang.group.position;
    let targetX = pos.x;
    let targetZ = pos.z;

    if (this.cameraMode === 'overview' && this.currentLocation === 'outdoor') {
      targetX = pos.x * 0.5 + this.panTarget.x * 0.5;
      targetZ = pos.z * 0.5 + this.panTarget.z * 0.5;
    }

    const horiz = Math.cos(this.cameraPitch) * this.cameraDistance;
    const vert = Math.sin(this.cameraPitch) * this.cameraDistance;

    const desiredX = targetX + Math.sin(this.cameraYaw) * horiz;
    const desiredY = pos.y + vert;
    const desiredZ = targetZ + Math.cos(this.cameraYaw) * horiz;

    const lerpFactor = Math.min(1, dt * 7);
    this.camera.position.x += (desiredX - this.camera.position.x) * lerpFactor;
    this.camera.position.y += (desiredY - this.camera.position.y) * lerpFactor;
    this.camera.position.z += (desiredZ - this.camera.position.z) * lerpFactor;
    this.camera.lookAt(targetX, pos.y + 1.0, targetZ);
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      } else {
        p.vy -= 7.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.material.opacity = 1 - p.age / p.life;
      }
    }
  }

  updateDayNightLighting() {
    if (this.currentLocation !== 'outdoor') {
      this.sunLight.color.setHex(0xfff4e0);
      this.sunLight.intensity = 1.25;
      this.hemiLight.intensity = 0.9;
      return;
    }
    const h = this.gameState.state.timeOfDay;
    if (h < 16.5) {
      this.scene.background.setHex(0x9be2ff);
      this.scene.fog.color.setHex(0x9be2ff);
      this.sunLight.color.setHex(0xfff4d6);
      this.sunLight.intensity = 1.35;
      this.hemiLight.intensity = 0.88;
      this.townWorld.setLampGlow(0.15);
    } else if (h < 19.2) {
      this.scene.background.setHex(0xffbe86);
      this.scene.fog.color.setHex(0xffbe86);
      this.sunLight.color.setHex(0xff9f68);
      this.sunLight.intensity = 1.15;
      this.hemiLight.intensity = 0.72;
      this.townWorld.setLampGlow(0.85);
    } else {
      this.scene.background.setHex(0x283655);
      this.scene.fog.color.setHex(0x283655);
      this.sunLight.color.setHex(0x8ecae6);
      this.sunLight.intensity = 0.65;
      this.hemiLight.intensity = 0.55;
      this.townWorld.setLampGlow(1.6);
    }
  }

  animate() {
    requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;

    if (!this.paused) {
      const changed = this.gameState.tickSimulation(dt);
      if (changed && this.currentLocation === 'outdoor') {
        this.townWorld.syncWithState(this.gameState.state);
      }
    }

    this.updateMovement(dt);
    this.updateInteractables();
    this.updateCamera(dt);
    this.updateParticles(dt);
    this.updateDayNightLighting();

    if (this.currentLocation === 'outdoor') {
      this.townWorld.update(this.elapsed, dt);
    }

    if (this.targetMarker.visible) {
      this.targetMarker.scale.setScalar(0.9 + Math.sin(this.elapsed * 6) * 0.12);
    }

    this.renderer.render(this.scene, this.camera);
  }
}
