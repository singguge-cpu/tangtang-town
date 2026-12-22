import * as THREE from 'three';
import { createTangtang } from './character.js';
import { buildTownWorld } from './townWorld.js';
import { buildInterior } from './interiors.js';
import { BUILDINGS, CROPS, BARNS, ANIMAL_PRODUCTS } from './data.js';
import { createPetMesh } from './vehicles.js';

export class TownEngine {
  constructor(container, gameState, callbacks) {
    this.container = container;
    this.gameState = gameState;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9be2ff);
    this.scene.fog = new THREE.Fog(0x9be2ff, 65, 195);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 320);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    container.appendChild(this.renderer.domElement);

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xfffbe8, 0x7cb56b, 0.88);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4d6, 1.35);
    this.sunLight.position.set(28, 42, 24);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 160;
    const d = 56;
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
    this.currentLocation = 'outdoor';
    this.savedOutdoorPos = { x: 0, z: 5.5 };
    this.tangtang.group.position.set(0, 0, 5.5);

    // Cute always-visible floating locator tag above Tangtang so she is never lost!
    const tagCanvas = document.createElement('canvas');
    tagCanvas.width = 220;
    tagCanvas.height = 68;
    const tCtx = tagCanvas.getContext('2d');
    tCtx.fillStyle = 'rgba(255, 117, 143, 0.92)';
    tCtx.beginPath();
    tCtx.roundRect(14, 6, 192, 44, 22);
    tCtx.fill();
    tCtx.strokeStyle = '#ffffff';
    tCtx.lineWidth = 4;
    tCtx.stroke();
    tCtx.fillStyle = '#ffffff';
    tCtx.beginPath();
    tCtx.moveTo(98, 50);
    tCtx.lineTo(122, 50);
    tCtx.lineTo(110, 64);
    tCtx.closePath();
    tCtx.fill();
    tCtx.font = 'bold 26px "Noto Sans SC", sans-serif';
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.fillText('👧 棠棠', 110, 29);
    const tagTex = new THREE.CanvasTexture(tagCanvas);
    tagTex.colorSpace = THREE.SRGBColorSpace;
    const tagMat = new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthTest: false });
    this.tangtangTag = new THREE.Sprite(tagMat);
    this.tangtangTag.scale.set(1.75, 0.54, 1);
    this.tangtangTag.position.set(0, 2.55, 0);
    this.tangtangTag.renderOrder = 999;
    this.tangtang.group.add(this.tangtangTag);

    // Pet companion
    this.petObj = null;
    this.setPet(this.gameState.state.activePet);

    // Active Vehicle / Ride / Crane state
    this.activeVehicleId = null; // ground/air vehicle id OR 'train'
    this.ridingFerris = false;
    this.operatingCrane = false;
    this.vehicleSpeed = 0;
    this.vehicleAlt = 0;
    this.autoLanding = false;
    this.holdAscend = false;
    this.holdDescend = false;

    // Click-to-walk target marker
    this.targetMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.45, 20),
      new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    this.targetMarker.rotation.x = -Math.PI / 2;
    this.targetMarker.position.y = 0.08;
    this.targetMarker.visible = false;
    this.scene.add(this.targetMarker);

    this.particles = [];

    // Input state
    this.keys = new Set();
    this.walkTarget = null;
    this.cameraMode = 'follow';
    this.panTarget = { x: 0, z: 2 };
    this.cameraYaw = 0;
    this.cameraDistance = 17.5;
    this.cameraPitch = 0.68;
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

  setPet(petId) {
    if (this.petObj) {
      this.scene.remove(this.petObj.group);
      this.petObj = null;
    }
    const created = createPetMesh(petId);
    if (created) {
      this.petObj = created;
      this.petObj.group.position.set(
        this.tangtang.group.position.x - 1.2,
        0,
        this.tangtang.group.position.z + 1.0
      );
      this.scene.add(this.petObj.group);
    }
  }

  toggleCameraMode() {
    if (this.currentLocation !== 'outdoor') {
      this.cameraMode = 'follow';
      return this.cameraMode;
    }
    this.cameraMode = this.cameraMode === 'follow' ? 'overview' : 'follow';
    if (this.cameraMode === 'overview') {
      this.panTarget = { x: this.tangtang.group.position.x, z: this.tangtang.group.position.z };
      this.cameraDistance = 44;
      this.cameraPitch = 0.92;
    } else {
      this.cameraDistance = 17.5;
      this.cameraPitch = 0.68;
    }
    return this.cameraMode;
  }

  launchHelicopter() {
    this.townWorld.launchHelicopter();
  }

  boardVehicle(vehicleId, teleportToPlayer = false) {
    if (this.currentLocation !== 'outdoor') {
      this.exitToTown();
      setTimeout(() => this.boardVehicle(vehicleId, true), 520);
      return;
    }

    if (this.ridingFerris || this.operatingCrane || (this.activeVehicleId && this.activeVehicleId !== vehicleId)) {
      this.exitVehicle(true);
    }

    if (vehicleId === 'train') {
      const tr = this.townWorld.scenicTrain;
      tr.isPiloted = true;
      tr.speed = 0;
      if (tr.cars[0].userData.label) tr.cars[0].userData.label.visible = false;
      this.activeVehicleId = 'train';
      this.walkTarget = null;
      this.targetMarker.visible = false;
      this.cameraDistance = 24;
      this.cameraPitch = 0.62;
      this.callbacks.onVehicleChange?.({
        id: 'train',
        name: tr.route === 'excursion' ? '蒸汽火车 · 出镇跨海线' : '蒸汽火车 · 环镇观光线',
        emoji: '🚂',
        type: 'rail',
      });
      return;
    }

    const v = this.townWorld.vehicles[vehicleId];
    if (!v) return;

    if (teleportToPlayer) {
      const px = this.tangtang.group.position.x;
      const pz = this.tangtang.group.position.z;
      v.group.position.set(px, 0, pz);
      v.interactable.x = px;
      v.interactable.z = pz;
    }

    this.activeVehicleId = vehicleId;
    this.vehicleSpeed = 0;
    this.vehicleAlt = v.group.position.y;
    this.autoLanding = false;
    this.walkTarget = null;
    this.targetMarker.visible = false;
    v.isPiloted = true;
    if (v.label) v.label.visible = false;

    if (v.def.type === 'air') {
      this.cameraDistance = 24;
      this.cameraPitch = 0.62;
    } else {
      this.cameraDistance = 19;
      this.cameraPitch = 0.62;
    }

    this.callbacks.onVehicleChange?.(v.def);
  }

  switchTrainRoute() {
    if (this.activeVehicleId !== 'train') return;
    const tr = this.townWorld.scenicTrain;
    tr.route = tr.route === 'loop' ? 'excursion' : 'loop';
    tr.u = 0.0; // Smoothly switch at the North Station junction!
    this.townWorld.updateScenicTrainVisual();
    this.callbacks.onVehicleChange?.({
      id: 'train',
      name: tr.route === 'excursion' ? '蒸汽火车 · 出镇跨海线' : '蒸汽火车 · 环镇观光线',
      emoji: '🚂',
      type: 'rail',
    });
    this.callbacks.onVehicleToast?.(
      tr.route === 'excursion'
        ? '🚂 已切换至【驶出小镇 · 跨海森林大桥专线】！按 W 加速出镇看海景吧！'
        : '🚂 已切换至【环绕小镇观光环线】！按 W 绕着小镇兜风！'
    );
  }

  startFerrisRide() {
    if (this.currentLocation !== 'outdoor') return;
    if (this.activeVehicleId || this.operatingCrane) this.exitVehicle(true);
    this.ridingFerris = true;
    this.walkTarget = null;
    this.targetMarker.visible = false;
    this.cameraDistance = 18;
    this.cameraPitch = 0.42;
    this.callbacks.onVehicleChange?.({
      id: 'ferris',
      name: '湖畔浪漫摩天轮观景中',
      emoji: '🎡',
      type: 'ferris',
    });
  }

  startCraneMode() {
    if (this.currentLocation !== 'outdoor') return;
    if (this.activeVehicleId || this.ridingFerris) this.exitVehicle(true);
    this.operatingCrane = true;
    this.walkTarget = null;
    this.targetMarker.visible = false;
    this.cameraDistance = 28;
    this.cameraPitch = 0.62;
    this.callbacks.onVehicleChange?.({
      id: 'crane',
      name: '巨型建筑塔吊操控中',
      emoji: '🏗️',
      type: 'crane',
    });
  }

  exitVehicle(instant = false) {
    if (this.ridingFerris) {
      this.ridingFerris = false;
      this.tangtang.group.position.set(34, 0, 36.5);
      this.tangtang.group.rotation.set(0, 0, 0);
      this.cameraDistance = 17.5;
      this.cameraPitch = 0.68;
      this.callbacks.onVehicleChange?.(null);
      return;
    }

    if (this.operatingCrane) {
      this.operatingCrane = false;
      const cp = this.townWorld.towerCrane.root.position;
      this.tangtang.group.position.set(cp.x + 2.6, 0, cp.z + 2.4);
      this.tangtang.group.rotation.set(0, 0, 0);
      this.cameraDistance = 17.5;
      this.cameraPitch = 0.68;
      this.callbacks.onVehicleChange?.(null);
      return;
    }

    if (!this.activeVehicleId) return;

    if (this.activeVehicleId === 'train') {
      const tr = this.townWorld.scenicTrain;
      tr.isPiloted = false;
      tr.speed = 0;
      if (tr.cars[0].userData.label) tr.cars[0].userData.label.visible = true;
      const head = tr.cars[0].position;
      // If out of town on ocean viaduct, safely return Tangtang to North Station platform!
      if (Math.hypot(head.x, head.z) > 54) {
        this.tangtang.group.position.set(0, 0, -42.5);
      } else {
        this.tangtang.group.position.set(head.x * 0.9, 0, head.z * 0.9);
      }
      this.tangtang.group.rotation.set(0, 0, 0);
      this.activeVehicleId = null;
      this.cameraDistance = 17.5;
      this.cameraPitch = 0.68;
      this.callbacks.onVehicleChange?.(null);
      return;
    }

    const v = this.townWorld.vehicles[this.activeVehicleId];
    if (!v) return;

    if (!instant && v.def.type === 'air' && this.vehicleAlt > 0.35) {
      this.autoLanding = true;
      this.callbacks.onVehicleToast?.('🛬 正在平稳降落中，请稍候...');
      return;
    }

    v.isPiloted = false;
    v.group.position.y = 0;
    v.group.rotation.x = 0;
    v.group.rotation.z = 0;
    if (v.label) v.label.visible = true;
    v.interactable.x = v.group.position.x;
    v.interactable.z = v.group.position.z;

    let exitX = v.group.position.x + 2.2;
    let exitZ = v.group.position.z;
    if (this.isBlocked(exitX, exitZ)) {
      exitX = v.group.position.x - 2.2;
      if (this.isBlocked(exitX, exitZ)) {
        exitX = 0;
        exitZ = 6.5;
      }
    }
    this.tangtang.group.position.set(exitX, 0, exitZ);
    this.tangtang.group.rotation.set(0, v.group.rotation.y, 0);

    this.activeVehicleId = null;
    this.vehicleSpeed = 0;
    this.vehicleAlt = 0;
    this.autoLanding = false;
    this.cameraDistance = 17.5;
    this.cameraPitch = 0.68;
    this.callbacks.onVehicleChange?.(null);
  }

  triggerVehicleHorn() {
    if (this.operatingCrane) {
      const hookWorld = new THREE.Vector3();
      this.townWorld.towerCrane.hookGroup.getWorldPosition(hookWorld);
      this.spawnParticles(hookWorld.x, hookWorld.y, hookWorld.z, 0xffd166, 20);
      this.callbacks.onVehicleHorn?.({ id: 'crane', name: '巨型建筑塔吊', emoji: '🏗️', type: 'crane' }, false);
      return;
    }
    if (this.ridingFerris) {
      this.callbacks.onVehicleHorn?.({ id: 'ferris', name: '湖畔摩天轮', emoji: '🎡', type: 'ferris' }, false);
      return;
    }
    if (this.activeVehicleId === 'train') {
      const head = this.townWorld.scenicTrain.cars[0].position;
      this.spawnParticles(head.x, head.y + 2.7, head.z, 0xffffff, 18);
      this.callbacks.onVehicleHorn?.({ id: 'train', name: '梦想观光蒸汽小火车', emoji: '🚂', type: 'rail' }, false);
      return;
    }
    if (!this.activeVehicleId) return;
    const v = this.townWorld.vehicles[this.activeVehicleId];
    if (!v) return;
    if (v.def.id === 'police') {
      v.sirenOn = !v.sirenOn;
    } else if (v.def.id === 'excavator' || v.def.id === 'dumptruck') {
      v.actionAnim = 1.4;
      this.spawnParticles(v.group.position.x, 1.2, v.group.position.z, 0xd4a373, 18);
    }
    this.callbacks.onVehicleHorn?.(v.def, v.sirenOn);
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

      if (this.activeVehicleId || this.ridingFerris || this.operatingCrane) {
        if (code === 'KeyE' || code === 'KeyG') {
          e.preventDefault();
          this.exitVehicle();
        } else if (code === 'KeyH') {
          e.preventDefault();
          this.triggerVehicleHorn();
        } else if (this.activeVehicleId === 'train' && (code === 'KeyA' || code === 'KeyD' || code === 'ArrowLeft' || code === 'ArrowRight')) {
          e.preventDefault();
          this.switchTrainRoute();
        }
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
      if (e.button === 0 && !this.activeVehicleId && !this.ridingFerris && !this.operatingCrane) {
        this.handleGroundClick(e);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDraggingCamera) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.cameraYaw -= dx * 0.007;
      this.cameraPitch = Math.max(0.32, Math.min(1.22, this.cameraPitch + dy * 0.005));
    });

    window.addEventListener('pointerup', () => {
      this.isDraggingCamera = false;
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        if (this.paused) return;
        this.cameraDistance = Math.max(8, Math.min(62, this.cameraDistance + e.deltaY * 0.018));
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
      this.holdAscend = false;
      this.holdDescend = false;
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
        new THREE.SphereGeometry(0.11, 6, 6),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })
      );
      p.position.set(x, y, z);
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 2.4;
      this.scene.add(p);
      this.particles.push({
        mesh: p,
        vx: Math.cos(angle) * speed,
        vy: 2.2 + Math.random() * 2.5,
        vz: Math.sin(angle) * speed,
        life: 0.75 + Math.random() * 0.35,
        age: 0,
      });
    }
  }

  enterBuilding(buildingId) {
    if (this.activeVehicleId || this.ridingFerris || this.operatingCrane) this.exitVehicle(true);
    const def = BUILDINGS[buildingId];
    if (!def) return;
    this.callbacks.onTransition(`正在进入 ${def.emoji} ${def.name}...`, () => {
      if (this.currentLocation === 'outdoor') {
        this.savedOutdoorPos = { x: this.tangtang.group.position.x, z: this.tangtang.group.position.z };
      }
      this.townWorld.root.visible = false;
      if (this.petObj) this.petObj.group.visible = false;
      if (this.activeInterior) this.scene.remove(this.activeInterior.root);
      this.activeInterior = buildInterior(buildingId);
      this.scene.add(this.activeInterior.root);
      this.currentLocation = buildingId;
      this.scene.background.setHex(0x2d2424);
      this.scene.fog.near = 40;
      this.scene.fog.far = 110;

      this.tangtang.group.position.set(this.activeInterior.spawn.x, 0, this.activeInterior.spawn.z);
      this.tangtang.group.rotation.y = Math.PI;
      this.cameraMode = 'follow';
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
      if (this.petObj) this.petObj.group.visible = true;
      this.currentLocation = 'outdoor';
      this.scene.fog.near = 65;
      this.scene.fog.far = 195;

      const pos = customPos || (prevDef ? { x: prevDef.doorPos.x, z: prevDef.doorPos.z + 1.5 } : this.savedOutdoorPos);
      this.tangtang.group.position.set(pos.x, 0, pos.z);
      this.tangtang.group.rotation.y = 0;
      this.cameraDistance = 17.5;
      this.walkTarget = null;
      this.targetMarker.visible = false;
      this.townWorld.syncWithState(this.gameState.state);
      this.callbacks.onLocationChange('outdoor', false);
    });
  }

  teleportOutdoor(x, z, label) {
    if (this.activeVehicleId || this.ridingFerris || this.operatingCrane) this.exitVehicle(true);
    if (this.currentLocation !== 'outdoor') {
      this.exitToTown({ x, z });
      return;
    }
    this.callbacks.onTransition(`前往 ${label}...`, () => {
      this.tangtang.group.position.set(x, 0, z);
      this.tangtang.group.rotation.y = 0;
      this.cameraMode = 'follow';
      this.cameraYaw = 0;
      this.cameraPitch = 0.54;
      this.cameraDistance = 15.5;
      this.walkTarget = null;
      this.targetMarker.visible = false;
      this.callbacks.onCameraModeChange?.('follow');
    });
  }

  getOutdoorZoneLabel() {
    const p = this.tangtang.group.position;
    if (p.x < -27 && p.z > 10 && p.z < 35) return '🏗️ 梦想建筑工地';
    if (p.x < -12 && p.z >= 3 && p.z <= 21) return '🌾 开心农场';
    if (p.x < -25 && p.z >= -8 && p.z < 10) return '🐄 阳光牧场';
    if (p.x > 25 && p.z > 24) return '🎡 湖畔摩天轮区';
    if (p.x < -20 && p.z < -18) return '🎀 娃娃屋花园';
    if (p.x > 13 && p.z > -12 && p.z < 18) return '🏪 东侧商业街';
    if (p.z < -15) return '🏛️ 北侧文化区';
    if (p.z > 13) return '🌊 南侧湖畔区';
    return '⛲ 阳光中心广场';
  }

  triggerInteraction(item) {
    if (!item) return;
    if (item.type === 'building') this.enterBuilding(item.buildingId);
    else if (item.type === 'exit') this.exitToTown();
    else if (item.type === 'plot') this.callbacks.onPlotInteract(item.plotIndex, item.x, item.z);
    else if (item.type === 'barn') this.callbacks.onBarnInteract?.(item.barnId, item.x, item.z);
    else if (item.type === 'villager') this.callbacks.onVillagerTalk?.(item.villagerIndex);
    else if (item.type === 'vehicle') this.callbacks.onVehicleBoardRequest?.(item.vehicleId);
    else if (item.type === 'ferris_ride') this.callbacks.onFerrisRideRequest?.();
    else if (item.type === 'crane') this.startCraneMode();
    else if (item.type === 'chest') this.callbacks.onChestOpen?.(item.chest);
    else if (item.type === 'action') this.callbacks.onInteriorAction(item.action);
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
      if (Math.hypot(x, z) > 58) return true;
    } else if (this.activeInterior) {
      const b = this.activeInterior.bounds;
      if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return true;
    }
    const r = 0.45;
    for (const c of this.getActiveColliders()) {
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
    }
    return false;
  }

  updateVehicleMovement(dt) {
    // 1. Scenic Steam Train driving along perimeter loop or out-of-town viaduct!
    if (this.activeVehicleId === 'train') {
      const tr = this.townWorld.scenicTrain;
      let throttle = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) throttle += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) throttle -= 1;

      const targetSpd = throttle * 22.0;
      tr.speed += (targetSpd - tr.speed) * Math.min(1, dt * 3.5);
      const curve = tr.route === 'excursion' ? tr.excursionCurve : tr.loopCurve;
      const len = curve.getLength();
      tr.u = ((tr.u + (tr.speed * dt) / len) % 1 + 1) % 1;
      this.townWorld.updateScenicTrainVisual();

      const head = tr.cars[0];
      this.tangtang.group.position.set(head.position.x, head.position.y + 1.55, head.position.z);
      this.tangtang.group.rotation.y = head.rotation.y;
      this.tangtang.update(dt, 0);

      if (Math.abs(tr.speed) > 4 && Math.random() < 0.22) {
        this.spawnParticles(head.position.x, head.position.y + 2.6, head.position.z, 0xffffff, 1);
      }

      this.callbacks.onVehicleTelemetry?.({
        speedKmh: Math.round(Math.abs(tr.speed) * 3.5),
        altitude: 0,
        isAir: false,
      });
      return;
    }

    const v = this.townWorld.vehicles[this.activeVehicleId];
    if (!v) return;

    const def = v.def;
    let throttle = 0;
    let steer = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) throttle += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) throttle -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) steer += 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) steer -= 1;

    if (def.type === 'air') {
      const ascend = this.keys.has('Space') || this.keys.has('KeyR') || this.holdAscend;
      const descend = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('KeyF') || this.holdDescend;

      if (this.autoLanding) {
        this.vehicleAlt = Math.max(0, this.vehicleAlt - dt * 9.5);
        this.vehicleSpeed *= 0.9;
        if (this.vehicleAlt <= 0.05) {
          this.exitVehicle(true);
          return;
        }
      } else {
        if (ascend) this.vehicleAlt = Math.min(28, this.vehicleAlt + dt * 11.0);
        if (descend) this.vehicleAlt = Math.max(0, this.vehicleAlt - dt * 11.0);
      }

      v.group.rotation.y += steer * def.turnSpeed * dt;
      const targetSpd = throttle * def.speed;
      this.vehicleSpeed += (targetSpd - this.vehicleSpeed) * Math.min(1, dt * 4.5);

      const fx = Math.sin(v.group.rotation.y);
      const fz = Math.cos(v.group.rotation.y);
      const nextX = v.group.position.x + fx * this.vehicleSpeed * dt;
      const nextZ = v.group.position.z + fz * this.vehicleSpeed * dt;

      if (Math.hypot(nextX, nextZ) < 115) {
        if (this.vehicleAlt > 3.5 || !this.isBlocked(nextX, nextZ)) {
          v.group.position.x = nextX;
          v.group.position.z = nextZ;
        }
      }
      v.group.position.y = this.vehicleAlt;
      v.group.rotation.x = (this.vehicleSpeed / def.speed) * 0.22;
      v.group.rotation.z = steer * 0.18;

      this.townWorld.skyRings.forEach((ring) => {
        if (ring.cooldown > 0) return;
        const dist = v.group.position.distanceTo(ring.mesh.position);
        if (dist < 4.2) {
          ring.cooldown = 35;
          ring.mesh.visible = false;
          this.spawnParticles(ring.mesh.position.x, ring.mesh.position.y, ring.mesh.position.z, 0xffd166, 22);
          this.callbacks.onSkyRingPass?.();
        }
      });
    } else {
      const targetSpd = throttle * def.speed;
      this.vehicleSpeed += (targetSpd - this.vehicleSpeed) * Math.min(1, dt * 5.2);
      const dirSign = this.vehicleSpeed >= -0.2 ? 1 : -1;
      if (Math.abs(this.vehicleSpeed) > 0.35 || steer !== 0) {
        v.group.rotation.y += steer * def.turnSpeed * dt * dirSign;
      }
      const fx = Math.sin(v.group.rotation.y);
      const fz = Math.cos(v.group.rotation.y);
      const nextX = v.group.position.x + fx * this.vehicleSpeed * dt;
      const nextZ = v.group.position.z + fz * this.vehicleSpeed * dt;

      if (!this.isBlocked(nextX, v.group.position.z)) v.group.position.x = nextX;
      else this.vehicleSpeed *= 0.3;
      if (!this.isBlocked(v.group.position.x, nextZ)) v.group.position.z = nextZ;
      else this.vehicleSpeed *= 0.3;

      v.wheels.forEach((w) => {
        w.rotation.x += this.vehicleSpeed * dt * 2.2;
      });
      if (v.rollerDrum) {
        v.rollerDrum.rotation.x += this.vehicleSpeed * dt * 1.8;
      }
      if (v.actionAnim > 0) {
        v.actionAnim = Math.max(0, v.actionAnim - dt);
        const swing = Math.sin((v.actionAnim / 1.4) * Math.PI);
        if (v.armPivot) v.armPivot.rotation.x = swing * 0.55;
        if (v.dumpBed) v.dumpBed.rotation.x = -swing * 0.65;
      } else {
        if (v.armPivot) v.armPivot.rotation.x *= 0.85;
        if (v.dumpBed) v.dumpBed.rotation.x *= 0.85;
      }
    }

    const off = def.seatOffset;
    const cos = Math.cos(v.group.rotation.y);
    const sin = Math.sin(v.group.rotation.y);
    this.tangtang.group.position.set(
      v.group.position.x + off.x * cos + off.z * sin,
      v.group.position.y + off.y,
      v.group.position.z - off.x * sin + off.z * cos
    );
    this.tangtang.group.rotation.y = v.group.rotation.y;
    this.tangtang.update(dt, 0);

    this.callbacks.onVehicleTelemetry?.({
      speedKmh: Math.round(Math.abs(this.vehicleSpeed) * 3.2),
      altitude: Math.round(this.vehicleAlt),
      isAir: def.type === 'air',
    });
  }

  updateMovement(dt) {
    if (this.paused) return;

    // Riding Lakeside Ferris Wheel Gondola!
    if (this.ridingFerris) {
      const gondola = this.townWorld.ferrisRideData.gondolas[0];
      const wp = new THREE.Vector3();
      gondola.getWorldPosition(wp);
      this.tangtang.group.position.set(wp.x, wp.y - 0.35, wp.z);
      this.tangtang.update(dt, 0);
      this.cameraYaw += dt * 0.22;
      this.callbacks.onVehicleTelemetry?.({
        speedKmh: 6,
        altitude: Math.round(Math.max(0, wp.y)),
        isAir: true,
      });
      return;
    }

    // Operating Towering Yellow Construction Tower Crane!
    if (this.operatingCrane) {
      const tc = this.townWorld.towerCrane;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) tc.yaw += dt * 0.95;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) tc.yaw -= dt * 0.95;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) tc.trolleyZ = Math.min(12.2, tc.trolleyZ + dt * 4.5);
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) tc.trolleyZ = Math.max(3.2, tc.trolleyZ - dt * 4.5);
      if (this.keys.has('Space') || this.holdAscend) tc.cableLen = Math.max(2.0, tc.cableLen - dt * 5.0);
      if (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.holdDescend) tc.cableLen = Math.min(14.5, tc.cableLen + dt * 5.0);

      tc.jibPivot.rotation.y = tc.yaw;
      tc.trolley.position.z = tc.trolleyZ;
      tc.cable.scale.y = tc.cableLen;
      tc.cable.position.y = -tc.cableLen / 2;
      tc.hookGroup.position.y = -tc.cableLen;

      const cp = tc.root.position;
      this.tangtang.group.position.set(cp.x, 16.5, cp.z);
      this.tangtang.group.rotation.y = tc.yaw;
      this.callbacks.onVehicleTelemetry?.({
        speedKmh: Math.round(tc.trolleyZ),
        altitude: Math.round(16.8 - tc.cableLen),
        isAir: true,
      });
      return;
    }

    if (this.activeVehicleId) {
      this.updateVehicleMovement(dt);
      return;
    }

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
      this.walkTarget = null;
      this.targetMarker.visible = false;
      const len = Math.hypot(moveX, moveZ);
      moveX /= len;
      moveZ /= len;
      const cos = Math.cos(this.cameraYaw);
      const sin = Math.sin(this.cameraYaw);
      const wx = moveX * cos + moveZ * sin;
      const wz = -moveX * sin + moveZ * cos;

      const step = baseSpeed * sprint * dt;
      if (!this.isBlocked(pos.x + wx * step, pos.z)) pos.x += wx * step;
      if (!this.isBlocked(pos.x, pos.z + wz * step)) pos.z += wz * step;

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
        let moved = false;
        if (!this.isBlocked(pos.x + wx * step, pos.z)) {
          pos.x += wx * step;
          moved = true;
        }
        if (!this.isBlocked(pos.x, pos.z + wz * step)) {
          pos.z += wz * step;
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

  updatePetAndVehiclesAmbient(dt) {
    // Animate helicopter rotors & police flashing lights
    Object.values(this.townWorld.vehicles).forEach((v) => {
      if (v.mainRotor) {
        const spin = v.isPiloted ? 24 : 3.5;
        v.mainRotor.rotation.y += dt * spin;
        if (v.tailRotor) v.tailRotor.rotation.x += dt * spin;
      }
      if (v.redLight && v.blueLight) {
        const active = v.sirenOn;
        const flash = Math.sin(this.elapsed * 16) > 0;
        v.redLight.material.emissiveIntensity = active ? (flash ? 2.2 : 0.1) : 0.2;
        v.blueLight.material.emissiveIntensity = active ? (flash ? 0.1 : 2.2) : 0.2;
      }
    });

    // Pet follows Tangtang smoothly outdoors
    if (this.petObj) {
      const show =
        this.currentLocation === 'outdoor' && !this.activeVehicleId && !this.ridingFerris && !this.operatingCrane;
      this.petObj.group.visible = show;
      if (show) {
        const target = this.tangtang.group.position;
        const pPos = this.petObj.group.position;
        const dx = target.x - pPos.x;
        const dz = target.z - pPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 1.7) {
          const spd = Math.min(dist - 1.4, 7.2 * dt);
          pPos.x += (dx / dist) * spd;
          pPos.z += (dz / dist) * spd;
          pPos.y = Math.abs(Math.sin(this.elapsed * 12)) * 0.12;
          this.petObj.group.rotation.y = Math.atan2(dx, dz);
        } else {
          pPos.y = 0;
        }
        this.petObj.tail.rotation.z = Math.sin(this.elapsed * 9) * 0.35;
      }
    }
  }

  updateInteractables() {
    if (this.activeVehicleId || this.ridingFerris || this.operatingCrane) {
      this.nearestInteractable = null;
      this.callbacks.onPromptUpdate(null);
      return;
    }

    const pos = this.tangtang.group.position;
    let best = null;
    let bestDist = Infinity;

    for (const item of this.getActiveInteractables()) {
      if (item.type === 'chest' && this.gameState.state.openedChests.includes(item.id)) continue;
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
      const text =
        b.state === 'ready'
          ? `收获 ${def.yieldQty} 份 ${prod.emoji} ${prod.name}！`
          : b.state === 'idle'
          ? `投喂 ${def.feedQty} 份 ${feed.emoji} ${feed.name} 给 ${def.emoji} ${def.name}`
          : `${def.emoji} ${def.name} 生产中（${Math.round(b.progress * 100)}%）`;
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
    let targetY = pos.y + 1.0;
    let targetZ = pos.z;

    let dist = this.cameraDistance;
    let pitch = this.cameraPitch;

    if (this.operatingCrane) {
      dist = 28;
      pitch = 0.42;
      targetY = pos.y - 3.5;
    } else if (this.ridingFerris) {
      dist = 20;
      pitch = 0.25;
    } else if (this.activeVehicleId === 'train') {
      dist = 23;
      pitch = 0.48;
    } else if (this.activeVehicleId) {
      const v = this.townWorld.vehicles[this.activeVehicleId];
      if (v && v.def.type === 'air') {
        dist = 24 + this.vehicleAlt * 0.65;
        pitch = 0.56 + Math.min(0.32, this.vehicleAlt * 0.012);
      }
    } else if (this.cameraMode === 'overview' && this.currentLocation === 'outdoor') {
      targetX = pos.x * 0.5 + this.panTarget.x * 0.5;
      targetZ = pos.z * 0.5 + this.panTarget.z * 0.5;
    }

    const horiz = Math.cos(pitch) * dist;
    const vert = Math.sin(pitch) * dist;

    const desiredX = targetX + Math.sin(this.cameraYaw) * horiz;
    const desiredY = pos.y + vert;
    const desiredZ = targetZ + Math.cos(this.cameraYaw) * horiz;

    const lerpFactor = Math.min(1, dt * 7);
    this.camera.position.x += (desiredX - this.camera.position.x) * lerpFactor;
    this.camera.position.y += (desiredY - this.camera.position.y) * lerpFactor;
    this.camera.position.z += (desiredZ - this.camera.position.z) * lerpFactor;
    this.camera.lookAt(targetX, targetY, targetZ);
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
    const mode = this.gameState.state.weatherMode || 'auto';
    const h = this.gameState.state.timeOfDay;
    const phase =
      mode === 'sunny' || mode === 'sakura'
        ? 'day'
        : mode === 'sunset'
        ? 'sunset'
        : mode === 'night'
        ? 'night'
        : h < 16.5
        ? 'day'
        : h < 19.2
        ? 'sunset'
        : 'night';

    if (phase === 'day') {
      this.scene.background.setHex(mode === 'sakura' ? 0xcceeff : 0x9be2ff);
      this.scene.fog.color.setHex(mode === 'sakura' ? 0xcceeff : 0x9be2ff);
      this.sunLight.color.setHex(0xfff4d6);
      this.sunLight.intensity = 1.35;
      this.hemiLight.intensity = 0.88;
      this.townWorld.setLampGlow(0.15);
      this.townWorld.setWeatherEffect(mode === 'sakura' ? 'sakura' : 'none');
    } else if (phase === 'sunset') {
      this.scene.background.setHex(0xffb578);
      this.scene.fog.color.setHex(0xffb578);
      this.sunLight.color.setHex(0xff9a5a);
      this.sunLight.intensity = 1.15;
      this.hemiLight.intensity = 0.72;
      this.townWorld.setLampGlow(0.95);
      this.townWorld.setWeatherEffect('none');
    } else {
      this.scene.background.setHex(0x1f2b47);
      this.scene.fog.color.setHex(0x1f2b47);
      this.sunLight.color.setHex(0x8ecae6);
      this.sunLight.intensity = 0.65;
      this.hemiLight.intensity = 0.55;
      this.townWorld.setLampGlow(1.7);
      this.townWorld.setWeatherEffect('fireflies');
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
    this.updatePetAndVehiclesAmbient(dt);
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
