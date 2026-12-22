import {
  CROPS,
  CONSUMABLES,
  RECIPES,
  OUTFITS,
  GYM_EXERCISES,
  TOWN_DECORATIONS,
  BUILDING_UPGRADES,
  BUILDINGS,
  FISH_TYPES,
  CAFE_MENU,
  LIBRARY_BOOKS,
  CINEMA_MOVIES,
  BARNS,
  ANIMAL_PRODUCTS,
} from '../game/data.js';
import { getItemInfo } from '../game/state.js';
import { VEHICLE_DEFS, PET_DEFS } from '../game/vehicles.js';
import {
  auth,
  signInWithGoogle,
  signOutGoogle,
  observeAuth,
  saveTownToCloud,
  loadTownFromCloud,
  fetchLeaderboard,
} from '../game/cloud.js';
import { sound } from '../game/audio.js';

export class TownUI {
  constructor(gameState, engine) {
    this.gs = gameState;
    this.engine = engine;
    this.currentModal = null;
    this.miniGameLoopId = null;

    this.els = {
      welcomeOverlay: document.getElementById('welcome-overlay'),
      btnStartGame: document.getElementById('btn-start-game'),
      hudTop: document.getElementById('hud-top'),
      hudBottom: document.getElementById('hud-bottom'),
      questPanel: document.getElementById('quest-panel'),
      questList: document.getElementById('quest-list'),
      btnToggleQuests: document.getElementById('btn-toggle-quests'),
      hudLevel: document.getElementById('hud-level'),
      hudDay: document.getElementById('hud-day'),
      hudStaminaBar: document.getElementById('hud-stamina-bar'),
      hudStaminaText: document.getElementById('hud-stamina-text'),
      hudXpBar: document.getElementById('hud-xp-bar'),
      hudXpText: document.getElementById('hud-xp-text'),
      hudCoins: document.getElementById('hud-coins'),
      hudCash: document.getElementById('hud-cash'),
      hudPop: document.getElementById('hud-pop'),
      hudProsperity: document.getElementById('hud-prosperity'),
      hudFitness: document.getElementById('hud-fitness'),
      hudLocationText: document.getElementById('hud-location-text'),
      hudJuiceCount: document.getElementById('hud-juice-count'),
      hotbarSeeds: document.getElementById('hotbar-seeds'),
      interactPrompt: document.getElementById('interact-prompt'),
      interactPromptText: document.getElementById('interact-prompt-text'),
      btnExitRoom: document.getElementById('btn-exit-room'),
      btnToggleCam: document.getElementById('btn-toggle-cam'),
      btnQuickMap: document.getElementById('btn-quick-map'),
      btnOpenMapDock: document.getElementById('btn-open-map-dock'),
      btnOpenBag: document.getElementById('btn-open-bag'),
      btnUseJuice: document.getElementById('btn-use-juice'),
      btnToggleAudio: document.getElementById('btn-toggle-audio'),
      btnOpenHelp: document.getElementById('btn-open-help'),
      townshipDock: document.getElementById('township-dock'),
      btnOpenDollhouse: document.getElementById('btn-open-dollhouse'),
      btnOpenGarage: document.getElementById('btn-open-garage'),
      btnOpenHeli: document.getElementById('btn-open-heli'),
      btnOpenTrain: document.getElementById('btn-open-train'),
      btnOpenBarns: document.getElementById('btn-open-barns'),
      btnOpenFactory: document.getElementById('btn-open-factory'),
      btnOpenPets: document.getElementById('btn-open-pets'),
      btnOpenCloud: document.getElementById('btn-open-cloud'),
      btnWeather: document.getElementById('btn-weather'),
      badgeHeli: document.getElementById('badge-heli'),
      badgeTrain: document.getElementById('badge-train'),
      badgeBarns: document.getElementById('badge-barns'),
      vehicleHud: document.getElementById('vehicle-hud'),
      vhEmoji: document.getElementById('vh-emoji'),
      vhName: document.getElementById('vh-name'),
      vhSpeed: document.getElementById('vh-speed'),
      vhAlt: document.getElementById('vh-alt'),
      btnVhSwitch: document.getElementById('btn-vh-switch'),
      btnVhUp: document.getElementById('btn-vh-up'),
      btnVhDown: document.getElementById('btn-vh-down'),
      btnVhHorn: document.getElementById('btn-vh-horn'),
      btnVhExit: document.getElementById('btn-vh-exit'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalIcon: document.getElementById('modal-icon'),
      modalTitle: document.getElementById('modal-title'),
      modalSubtitle: document.getElementById('modal-subtitle'),
      modalBody: document.getElementById('modal-body'),
      btnCloseModal: document.getElementById('btn-close-modal'),
      transition: document.getElementById('scene-transition'),
      transitionText: document.getElementById('transition-text'),
      toasts: document.getElementById('floating-toasts'),
    };

    this.currentPromptItem = null;
    this.bindEvents();
    this.renderHUD();
    setInterval(() => {
      if (this.els.hudDay) {
        const t = this.gs.getFormattedTime().split(' ')[1] || '09:00';
        this.els.hudDay.textContent = `D${this.gs.state.day} ${t}`;
      }
      this.refreshStatusBadge();
      this.updateDockBadges();
    }, 500);
  }

  bindEvents() {
    this.els.btnStartGame.addEventListener('click', () => {
      sound.playHarvest();
      this.els.welcomeOverlay.classList.add('hidden');
      this.els.hudTop.classList.remove('hidden');
      this.els.hudBottom.classList.remove('hidden');
      this.els.questPanel.classList.remove('hidden');
      this.els.townshipDock.classList.remove('hidden');
      this.engine.setPaused(false);
      this.showToast('欢迎来到《棠棠的小镇》！点左侧【🎀 娃娃屋】回家，点【🚗 载具】开火车/工程车/直升机！', 'success');
    });

    this.els.btnToggleCam.addEventListener('click', () => {
      sound.playClick();
      const mode = this.engine.toggleCameraMode();
      this.updateCameraButton(mode);
    });

    this.els.btnWeather.addEventListener('click', () => {
      const modes = ['auto', 'sunny', 'sakura', 'sunset', 'night'];
      const labels = { auto: '🌤️ 自动昼夜', sunny: '☀️ 晴朗阳光', sakura: '🌸 浪漫樱花雨', sunset: '🌅 金色日落', night: '🌌 璀璨星夜萤火' };
      const icons = { auto: '🌤️', sunny: '☀️', sakura: '🌸', sunset: '🌅', night: '🌌' };
      const cur = this.gs.state.weatherMode || 'auto';
      const next = modes[(modes.indexOf(cur) + 1) % modes.length];
      this.gs.state.weatherMode = next;
      this.els.btnWeather.textContent = icons[next];
      sound.playClick();
      this.showToast(`氛围已切换：${labels[next]}`, 'success');
    });

    this.els.btnOpenDollhouse?.addEventListener('click', () => {
      sound.playDoor();
      this.engine.enterBuilding('dollhouse');
    });
    this.els.btnOpenGarage.addEventListener('click', () => this.openGarageModal());
    this.els.btnOpenHeli.addEventListener('click', () => this.openHeliOrdersModal());
    this.els.btnOpenTrain.addEventListener('click', () => this.openTrainStationModal());
    this.els.btnOpenBarns.addEventListener('click', () => this.openBarnsModal());
    this.els.btnOpenFactory.addEventListener('click', () => this.openFactoryModal());
    this.els.btnOpenPets.addEventListener('click', () => this.openPetsAndWheelModal());
    this.els.btnOpenCloud.addEventListener('click', () => this.openCloudModal());

    observeAuth((user) => {
      if (this.els.btnOpenCloud) {
        this.els.btnOpenCloud.textContent = user ? '☁️' : '☁️';
        this.els.btnOpenCloud.title = user
          ? `已登录 ${user.displayName || 'Google 账号'} · 点击云存档与排行榜`
          : '登录 Google 开启跨设备云存档与全镇排行榜';
      }
    });

    // Vehicle HUD buttons (support press-and-hold for helicopter/crane ascend/descend!)
    this.els.btnVhSwitch?.addEventListener('click', () => this.engine.switchTrainRoute());
    this.els.btnVhUp.addEventListener('pointerdown', () => (this.engine.holdAscend = true));
    this.els.btnVhUp.addEventListener('pointerup', () => (this.engine.holdAscend = false));
    this.els.btnVhUp.addEventListener('pointerleave', () => (this.engine.holdAscend = false));
    this.els.btnVhDown.addEventListener('pointerdown', () => (this.engine.holdDescend = true));
    this.els.btnVhDown.addEventListener('pointerup', () => (this.engine.holdDescend = false));
    this.els.btnVhDown.addEventListener('pointerleave', () => (this.engine.holdDescend = false));
    this.els.btnVhHorn.addEventListener('click', () => this.engine.triggerVehicleHorn());
    this.els.btnVhExit.addEventListener('click', () => this.engine.exitVehicle());

    this.els.interactPrompt.addEventListener('click', () => {
      if (this.currentPromptItem) {
        this.engine.triggerInteraction(this.currentPromptItem);
      }
    });

    this.els.btnExitRoom.addEventListener('click', () => {
      sound.playDoor();
      this.engine.exitToTown();
    });

    this.els.btnToggleAudio.addEventListener('click', () => {
      const on = sound.toggle();
      this.els.btnToggleAudio.textContent = on ? '🔊' : '🔇';
      this.showToast(on ? '音效已开启' : '音效已静音');
    });

    this.els.btnToggleQuests.addEventListener('click', () => {
      const collapsed = this.els.questList.classList.toggle('hidden');
      this.els.btnToggleQuests.textContent = collapsed ? '+' : '−';
    });

    this.els.btnOpenBag.addEventListener('click', () => this.openBagModal());
    this.els.btnQuickMap.addEventListener('click', () => this.openMapModal());
    this.els.btnOpenMapDock.addEventListener('click', () => this.openMapModal());
    this.els.btnOpenHelp.addEventListener('click', () => this.openHelpModal());

    this.els.btnUseJuice.addEventListener('click', () => {
      const s = this.gs.state;
      if ((s.consumables.tonic || 0) > 0 && s.stamina <= s.maxStamina - 60) {
        s.consumables.tonic -= 1;
        this.gs.restoreStamina(CONSUMABLES.tonic.staminaRestore);
        sound.playWater();
        this.showToast(`喝了超级能量饮，体力 +${CONSUMABLES.tonic.staminaRestore} ⚡`, 'success');
        return;
      }
      if ((s.consumables.juice || 0) <= 0) {
        this.showToast('背包里没有元气果汁了，去暖暖杂货铺或猫猫咖啡馆补充吧 🧃');
        return;
      }
      if (s.stamina >= s.maxStamina) {
        this.showToast('棠棠现在体力满满，继续逛小镇吧 ⚡');
        return;
      }
      s.consumables.juice -= 1;
      this.gs.restoreStamina(CONSUMABLES.juice.staminaRestore);
      sound.playWater();
      this.showToast(`喝了元气果汁，体力 +${CONSUMABLES.juice.staminaRestore} ⚡`, 'success');
    });

    this.els.btnCloseModal.addEventListener('click', () => this.closeModal());
    this.els.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.els.modalBackdrop) this.closeModal();
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.currentModal) {
        this.closeModal();
        return;
      }
      if (!this.currentModal && !this.els.welcomeOverlay.classList.contains('hidden')) return;
      if (this.currentModal) return;
      if (e.code === 'KeyB') this.openBagModal();
      if (e.code === 'KeyM') this.openMapModal();
      if (e.code === 'KeyV') this.openGarageModal();
    });
  }

  updateVehicleHUD(vehicleDef) {
    if (!vehicleDef) {
      this.els.vehicleHud.classList.add('hidden');
      this.refreshStatusBadge();
      return;
    }
    this.els.vhEmoji.textContent = vehicleDef.emoji;
    this.els.vhName.textContent = vehicleDef.name;
    const isAir = vehicleDef.type === 'air';
    const isRail = vehicleDef.type === 'rail';
    const isCrane = vehicleDef.type === 'crane';
    const isFerris = vehicleDef.type === 'ferris';

    this.els.vhAlt.classList.toggle('hidden', !isAir && !isCrane && !isFerris);
    this.els.btnVhSwitch?.classList.toggle('hidden', !isRail);
    this.els.btnVhUp.classList.toggle('hidden', !isAir && !isCrane);
    this.els.btnVhDown.classList.toggle('hidden', !isAir && !isCrane);
    this.els.btnVhUp.textContent = isCrane ? '⬆️ 收钩' : '⬆️ 上升';
    this.els.btnVhDown.textContent = isCrane ? '⬇️ 放钩' : '⬇️ 下降';

    if (vehicleDef.id === 'police') this.els.btnVhHorn.textContent = '🚨 警灯/警笛';
    else if (isAir) this.els.btnVhHorn.textContent = '📡 呼叫塔台';
    else if (isRail) this.els.btnVhHorn.textContent = '🚂 蒸汽鸣笛';
    else if (isCrane) this.els.btnVhHorn.textContent = '🏗️ 吊装建材';
    else if (isFerris) this.els.btnVhHorn.textContent = '📸 高空拍照';
    else if (vehicleDef.id === 'excavator') this.els.btnVhHorn.textContent = '🚜 挥臂挖掘';
    else if (vehicleDef.id === 'dumptruck') this.els.btnVhHorn.textContent = '🚚 举斗卸货';
    else if (vehicleDef.id === 'roller') this.els.btnVhHorn.textContent = '🚧 平整道路';
    else this.els.btnVhHorn.textContent = '📢 鸣笛';

    this.els.btnVhExit.textContent = isAir
      ? '🛬 自由降落'
      : isRail
      ? '🚶 下火车'
      : isCrane
      ? '🚶 离开塔吊'
      : isFerris
      ? '🎡 下摩天轮'
      : '🚶 下车';
    this.els.vehicleHud.classList.remove('hidden');
    this.refreshStatusBadge();
  }

  updateVehicleTelemetry({ speedKmh, altitude, isAir }) {
    this.els.vhSpeed.textContent = `${speedKmh} km/h`;
    if (isAir) this.els.vhAlt.textContent = `高度 ${altitude}m`;
  }

  refreshStatusBadge() {
    if (!this.els.hudLocationText || !this.engine) return;
    if (this.engine.currentLocation !== 'outdoor') {
      const b = BUILDINGS[this.engine.currentLocation];
      if (b) this.els.hudLocationText.textContent = `${b.emoji} ${b.name} · 室内`;
      return;
    }
    if (this.engine.ridingFerris) {
      this.els.hudLocationText.textContent = '🎡 乘坐中 · 湖畔摩天轮';
      return;
    }
    if (this.engine.operatingCrane) {
      this.els.hudLocationText.textContent = '🏗️ 操控中 · 巨型塔吊';
      return;
    }
    if (this.engine.activeVehicleId) {
      if (this.engine.activeVehicleId === 'train') {
        const rt = this.engine.townWorld.scenicTrain?.route === 'excursion' ? '出镇跨海线' : '环镇观光线';
        this.els.hudLocationText.textContent = `🚂 驾驶中 · 蒸汽火车(${rt})`;
        return;
      }
      const vDef = VEHICLE_DEFS[this.engine.activeVehicleId];
      if (vDef) {
        this.els.hudLocationText.textContent = `${vDef.emoji} 驾驶中 · ${vDef.name}`;
        return;
      }
    }
    const zone = this.engine.getOutdoorZoneLabel ? this.engine.getOutdoorZoneLabel() : '⛲ 阳光中心广场';
    this.els.hudLocationText.textContent = `👧 步行 · ${zone}`;
  }

  showTransition(text, onMidpoint) {
    sound.playDoor();
    this.els.transitionText.textContent = text;
    this.els.transition.classList.add('active');
    setTimeout(() => {
      onMidpoint();
      setTimeout(() => {
        this.els.transition.classList.remove('active');
      }, 220);
    }, 240);
  }

  showToast(message, variant = '') {
    const el = document.createElement('div');
    el.className = `toast-item ${variant}`;
    el.textContent = message;
    this.els.toasts.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2900);
  }

  updateLocation(locId, firstVisit = false) {
    if (locId === 'outdoor') {
      this.els.btnExitRoom.classList.add('hidden');
      this.refreshStatusBadge();
    } else {
      const b = BUILDINGS[locId];
      this.els.hudLocationText.textContent = `${b.emoji} ${b.name} · 室内`;
      this.els.btnExitRoom.classList.remove('hidden');
      if (firstVisit) {
        this.showToast(`✨ 首次探索【${b.name}】！小镇繁荣度 +2（已探索 ${this.gs.state.roomsVisited.length}/13）`, 'gold');
      }
    }
  }

  updatePrompt(promptData) {
    if (!promptData || this.currentModal) {
      this.els.interactPrompt.classList.add('hidden');
      this.currentPromptItem = null;
      return;
    }
    this.currentPromptItem = promptData.item;
    this.els.interactPromptText.textContent = promptData.text;
    this.els.interactPrompt.classList.remove('hidden');
  }

  updateCameraButton(mode) {
    if (!this.els.btnToggleCam) return;
    this.els.btnToggleCam.textContent = mode === 'overview' ? '👧 跟随' : '🔭 全景';
  }

  updateDockBadges() {
    const s = this.gs.state;
    const readyHeli = this.gs.getReadyHeliOrderCount();
    if (this.els.badgeHeli) {
      this.els.badgeHeli.textContent = readyHeli;
      this.els.badgeHeli.classList.toggle('hidden', readyHeli === 0);
    }
    if (this.els.badgeTrain) {
      if (s.train.status === 'away') {
        this.els.badgeTrain.textContent = `${Math.ceil(s.train.returnTimer)}s`;
      } else {
        const filled = s.train.cars.filter((c) => c.filled).length;
        this.els.badgeTrain.textContent = `${filled}/3`;
      }
    }
    if (this.els.badgeBarns) {
      const anyReady = Object.values(s.barns).some((b) => b.state === 'ready');
      this.els.badgeBarns.classList.toggle('hidden', !anyReady);
    }
  }

  renderHUD() {
    const s = this.gs.state;
    this.els.hudLevel.textContent = `Lv.${s.level}`;
    const tStr = this.gs.getFormattedTime().split(' ')[1] || '09:00';
    this.els.hudDay.textContent = `D${s.day} ${tStr}`;
    this.els.hudStaminaText.textContent = `${Math.round(s.stamina)}`;
    this.els.hudStaminaBar.style.width = `${Math.min(100, (s.stamina / s.maxStamina) * 100)}%`;
    const xpPct = Math.min(100, Math.round((s.xp / s.xpToNext) * 100));
    this.els.hudXpText.textContent = `${xpPct}%`;
    this.els.hudXpBar.style.width = `${xpPct}%`;
    this.els.hudCoins.textContent = s.coins;
    if (this.els.hudCash) this.els.hudCash.textContent = s.cash;
    if (this.els.hudPop) this.els.hudPop.textContent = s.population;
    this.els.hudProsperity.textContent = s.prosperity;
    this.els.hudFitness.textContent = `${s.fitnessLevel}`;
    this.els.hudJuiceCount.textContent = (s.consumables.juice || 0) + (s.consumables.tonic || 0);
    this.updateDockBadges();

    this.els.hotbarSeeds.innerHTML = '';
    Object.values(CROPS).forEach((crop) => {
      const isFree = crop.seedCost === 0;
      const count = isFree ? '∞' : s.seeds[crop.id] || 0;
      const btn = document.createElement('button');
      btn.className = `seed-slot ${s.selectedSeed === crop.id ? 'active' : ''} ${!isFree && count === 0 ? 'empty' : ''}`;
      btn.innerHTML = `
        <span class="seed-count">${count}</span>
        <span class="seed-emoji">${crop.emoji}</span>
        <span class="seed-name">${crop.name.slice(-2)}</span>
      `;
      btn.title = `${crop.name}种子（${isFree ? '免费无限' : `剩余 ${count}`}）`;
      btn.addEventListener('click', () => {
        sound.playClick();
        s.selectedSeed = crop.id;
        this.renderHUD();
      });
      this.els.hotbarSeeds.appendChild(btn);
    });

    const activeQuests = this.gs.getActiveQuests();
    this.els.questList.innerHTML = '';
    if (activeQuests.length === 0) {
      this.els.questList.innerHTML = `<div class="quest-item"><div class="quest-title-row">🎉 全部小镇主线已完成！</div><p class="quest-desc">继续享受你的 12 房间梦想小镇吧！</p></div>`;
    } else {
      activeQuests.forEach((q) => {
        const prog = this.gs.getQuestProgress(q);
        const done = prog >= q.target;
        const card = document.createElement('div');
        card.className = `quest-item ${done ? 'ready' : ''}`;
        card.innerHTML = `
          ${q.chapter ? `<div style="font-size:0.68rem;font-weight:800;color:var(--mint);margin-bottom:2px;">${q.chapter}</div>` : ''}
          <div class="quest-title-row">
            <span>${done ? '✅' : '📌'} ${q.title}</span>
            <span>${prog}/${q.target}</span>
          </div>
          <p class="quest-desc">${q.desc}</p>
          <div class="quest-reward-row">
            <span>🪙+${q.rewardCoins} ⭐+${q.rewardXp} 🌸+${q.rewardProsperity}</span>
            ${done ? `<button class="btn-claim" data-qid="${q.id}">领取奖励</button>` : ''}
          </div>
        `;
        const claimBtn = card.querySelector('.btn-claim');
        if (claimBtn) {
          claimBtn.addEventListener('click', () => {
            if (this.gs.claimQuest(q.id)) {
              sound.playLevelUp();
              this.showToast(`任务【${q.title}】完成！获得 ${q.rewardCoins} 金币 🎉`, 'gold');
            }
          });
        }
        this.els.questList.appendChild(card);
      });
    }
  }

  openModal(icon, title, subtitle, renderFn, modalId = 'generic') {
    this.stopMiniGameLoop();
    this.currentModal = modalId;
    this.engine.setPaused(true);
    this.els.interactPrompt.classList.add('hidden');
    this.els.modalIcon.textContent = icon;
    this.els.modalTitle.textContent = title;
    this.els.modalSubtitle.textContent = subtitle;
    this.els.modalBody.innerHTML = '';
    renderFn(this.els.modalBody);
    this.els.modalBackdrop.classList.remove('hidden');
  }

  closeModal() {
    this.stopMiniGameLoop();
    this.currentModal = null;
    this.els.modalBackdrop.classList.add('hidden');
    this.engine.setPaused(false);
    this.renderHUD();
  }

  stopMiniGameLoop() {
    if (this.miniGameLoopId) {
      cancelAnimationFrame(this.miniGameLoopId);
      this.miniGameLoopId = null;
    }
  }

  // === SHOP MODAL ===
  openShopModal(initialTab = 'buy') {
    let tab = initialTab;
    const render = (body) => {
      const s = this.gs.state;
      const hotCrop = CROPS[s.dailyHotCrop];
      body.innerHTML = `
        <div class="hot-banner">
          <span>🔥 今日热卖：<strong>${hotCrop.emoji} ${hotCrop.name}</strong>（收购价 +30%）</span>
          <span>当前金币：🪙 <strong>${s.coins}</strong></span>
        </div>
        <div class="tab-bar">
          <button class="tab-btn ${tab === 'buy' ? 'active' : ''}" data-tab="buy">🌱 买种子</button>
          <button class="tab-btn ${tab === 'sell' ? 'active' : ''}" data-tab="sell">💰 卖农产/甜点/渔获</button>
          <button class="tab-btn ${tab === 'supplies' ? 'active' : ''}" data-tab="supplies">🧃 买体力与化肥</button>
        </div>
        <div id="shop-content"></div>
      `;

      body.querySelectorAll('.tab-btn').forEach((b) => {
        b.addEventListener('click', () => {
          sound.playClick();
          tab = b.dataset.tab;
          render(body);
        });
      });

      const content = body.querySelector('#shop-content');

      if (tab === 'buy') {
        const grid = document.createElement('div');
        grid.className = 'card-grid';
        Object.values(CROPS).forEach((c) => {
          const locked = s.level < c.unlockLevel;
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-card-top">
              <div class="item-emoji-box">${c.emoji}</div>
              <div class="item-info">
                <h3>${c.name}种子</h3>
                <p>${c.desc}</p>
                <div class="item-meta">生长约 ${c.growTime}s · 预估售价 🪙${c.sellPrice} · 已拥有 ${s.seeds[c.id] || 0}</div>
              </div>
            </div>
            <div class="item-card-footer">
              <span class="price-tag">🪙 ${c.seedCost} / 颗</span>
              <div style="display:flex;gap:6px;">
                <button class="btn-mint" data-buy="1" ${locked || s.coins < c.seedCost ? 'disabled' : ''}>
                  ${locked ? `Lv.${c.unlockLevel}解锁` : '买 1 颗'}
                </button>
                ${!locked ? `<button class="btn-secondary" data-buy="5" ${s.coins < c.seedCost * 5 ? 'disabled' : ''}>买 5 颗</button>` : ''}
              </div>
            </div>
          `;
          card.querySelectorAll('[data-buy]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const qty = Number(btn.dataset.buy);
              const total = c.seedCost * qty;
              if (s.coins < total) return;
              s.coins -= total;
              s.seeds[c.id] = (s.seeds[c.id] || 0) + qty;
              s.selectedSeed = c.id;
              sound.playCoin();
              this.gs.emit('change');
              this.showToast(`购买了 ${qty} 颗 ${c.emoji} ${c.name}种子！`, 'success');
              render(body);
            });
          });
          grid.appendChild(card);
        });
        content.appendChild(grid);
      } else if (tab === 'sell') {
        const sellables = [];
        Object.values(CROPS).forEach((c) => {
          const count = s.harvest[c.id] || 0;
          if (count > 0) {
            const unitPrice = Math.round(c.sellPrice * this.gs.getShopSellMultiplier(c.id));
            sellables.push({ kind: 'harvest', id: c.id, name: c.name, emoji: c.emoji, count, unitPrice, isHot: c.id === s.dailyHotCrop });
          }
        });
        Object.values(RECIPES).forEach((r) => {
          const count = s.baked[r.id] || 0;
          if (count > 0) {
            const unitPrice = Math.round(r.sellPrice * this.gs.getShopSellMultiplier(r.id));
            sellables.push({ kind: 'baked', id: r.id, name: r.name, emoji: r.emoji, count, unitPrice, isHot: false });
          }
        });
        FISH_TYPES.forEach((f) => {
          const count = s.fish[f.id] || 0;
          if (count > 0) {
            const unitPrice = Math.round(f.sellPrice * this.gs.getShopSellMultiplier(f.id));
            sellables.push({ kind: 'fish', id: f.id, name: f.name, emoji: f.emoji, count, unitPrice, isHot: false });
          }
        });

        if (sellables.length === 0) {
          content.innerHTML = `<p style="text-align:center;padding:28px 0;color:var(--text-muted);font-weight:700;">目前背包里没有可出售的商品，去农场收获、烘焙甜点或去湖畔钓鱼吧！🍓</p>`;
          return;
        }

        const totalAll = sellables.reduce((acc, it) => acc + it.count * it.unitPrice, 0);
        const topBar = document.createElement('div');
        topBar.style.cssText = 'display:flex;justify-content:flex-end;margin-bottom:12px;';
        topBar.innerHTML = `<button class="btn-primary" id="btn-sell-all">✨ 一键全部卖出（共得 🪙 ${totalAll}）</button>`;
        topBar.querySelector('#btn-sell-all').addEventListener('click', () => {
          let soldCount = 0;
          sellables.forEach((it) => {
            if (it.kind === 'harvest') s.harvest[it.id] = 0;
            else if (it.kind === 'baked') s.baked[it.id] = 0;
            else s.fish[it.id] = 0;
            soldCount += it.count;
          });
          s.coins += totalAll;
          s.stats.sold += soldCount;
          this.gs.addXp(soldCount * 10);
          sound.playCoin();
          this.showToast(`全部卖出成功！收入 🪙 ${totalAll} 金币！`, 'gold');
          render(body);
        });
        content.appendChild(topBar);

        const grid = document.createElement('div');
        grid.className = 'card-grid';
        sellables.forEach((it) => {
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-card-top">
              <div class="item-emoji-box">${it.emoji}</div>
              <div class="item-info">
                <h3>${it.name} ${it.isHot ? '🔥' : ''}</h3>
                <p>背包库存：<strong>${it.count}</strong> 份</p>
                <div class="item-meta">单价 🪙 ${it.unitPrice}</div>
              </div>
            </div>
            <div class="item-card-footer">
              <span class="price-tag">总价 🪙 ${it.unitPrice * it.count}</span>
              <button class="btn-mint">全部卖出</button>
            </div>
          `;
          card.querySelector('button').addEventListener('click', () => {
            const earn = it.unitPrice * it.count;
            if (it.kind === 'harvest') s.harvest[it.id] = 0;
            else if (it.kind === 'baked') s.baked[it.id] = 0;
            else s.fish[it.id] = 0;
            s.coins += earn;
            s.stats.sold += it.count;
            this.gs.addXp(it.count * 10);
            sound.playCoin();
            this.showToast(`卖出 ${it.count} 份 ${it.name}，获得 🪙 ${earn}！`, 'gold');
            render(body);
          });
          grid.appendChild(card);
        });
        content.appendChild(grid);
      } else {
        const grid = document.createElement('div');
        grid.className = 'card-grid';
        ['juice', 'fertilizer'].forEach((id) => {
          const item = CONSUMABLES[id];
          const owned = s.consumables[item.id] || 0;
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-card-top">
              <div class="item-emoji-box">${item.emoji}</div>
              <div class="item-info">
                <h3>${item.name}</h3>
                <p>${item.desc}</p>
                <div class="item-meta">背包已有：${owned}</div>
              </div>
            </div>
            <div class="item-card-footer">
              <span class="price-tag">🪙 ${item.cost}</span>
              <button class="btn-mint" ${s.coins < item.cost ? 'disabled' : ''}>购买 1 份</button>
            </div>
          `;
          card.querySelector('button').addEventListener('click', () => {
            if (s.coins < item.cost) return;
            s.coins -= item.cost;
            s.consumables[item.id] = (s.consumables[item.id] || 0) + 1;
            sound.playCoin();
            this.gs.emit('change');
            this.showToast(`购买了 ${item.emoji} ${item.name}！`, 'success');
            render(body);
          });
          grid.appendChild(card);
        });
        content.appendChild(grid);
      }
    };
    this.openModal('🏪', '暖暖杂货铺', '阿花阿姨热情地招呼着棠棠：买种子、卖收成都在这里！', render, 'shop');
  }

  // === BAKERY MODAL (NEW) ===
  openBakeryModal() {
    const render = (body) => {
      const s = this.gs.state;
      const bakedList = ['strawberry_cake', 'blueberry_jam', 'pumpkin_pie'];
      body.innerHTML = `
        <div class="hot-banner">
          <span>🍰 烘焙坊专卖特权：在这里出售甜点可享 <strong>+25% 额外高价</strong>！</span>
          <span>金币：🪙 <strong>${s.coins}</strong></span>
        </div>
        <div class="card-grid" id="bakery-grid"></div>
      `;
      const grid = body.querySelector('#bakery-grid');
      bakedList.forEach((id) => {
        const r = RECIPES[id];
        const count = s.baked[id] || 0;
        const sellUnit = Math.round(r.sellPrice * this.gs.getShopSellMultiplier(id, 0.25));
        let canMake = s.stamina >= r.staminaCost;
        const ingText = Object.entries(r.ingredients)
          .map(([cid, need]) => {
            const have = s.harvest[cid] || 0;
            if (have < need) canMake = false;
            return `${CROPS[cid].emoji}${have}/${need}`;
          })
          .join(' + ');

        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${r.emoji}</div>
            <div class="item-info">
              <h3>${r.name} (已有 ${count})</h3>
              <p>原料：${ingText} · 体力 -${r.staminaCost}</p>
              <div class="item-meta">烘焙坊收购价：🪙 ${sellUnit} / 份</div>
            </div>
          </div>
          <div class="item-card-footer">
            <button class="btn-secondary" data-bake ${canMake ? '' : 'disabled'}>现场烘焙</button>
            <button class="btn-primary" data-sell ${count > 0 ? '' : 'disabled'}>卖出全部 (${count * sellUnit})</button>
          </div>
        `;
        card.querySelector('[data-bake]').addEventListener('click', () => {
          if (!this.gs.consumeStamina(r.staminaCost)) return;
          Object.entries(r.ingredients).forEach(([cid, need]) => {
            s.harvest[cid] -= need;
          });
          s.baked[id] = (s.baked[id] || 0) + 1;
          s.stats.baked += 1;
          this.gs.addXp(r.xp);
          sound.playHarvest();
          this.showToast(`在烘焙坊烤出了香喷喷的 ${r.emoji} ${r.name}！`, 'success');
          render(body);
        });
        card.querySelector('[data-sell]').addEventListener('click', () => {
          if (count <= 0) return;
          const earn = count * sellUnit;
          s.baked[id] = 0;
          s.coins += earn;
          s.stats.sold += count;
          this.gs.addXp(count * 14);
          sound.playCoin();
          this.showToast(`在甜蜜烘焙坊高价卖出 ${count} 份 ${r.name}，赚得 🪙 ${earn}！`, 'gold');
          render(body);
        });
        grid.appendChild(card);
      });
    };
    this.openModal('🍰', '甜蜜烘焙坊', '可可姐姐的甜品屋：高价收购手工甜点，也可以借用大烤炉！', render, 'bakery');
  }

  // === CAT CAFE MODAL (NEW) ===
  openCafeModal() {
    const render = (body) => {
      const s = this.gs.state;
      body.innerHTML = `
        <div class="hot-banner">
          <span>☕ 欢迎来到湖畔猫猫咖啡馆！既能喝咖啡回体力，也能兼职当咖啡师赚钱！</span>
          <button class="btn-primary" id="btn-barista-shift">💼 咖啡师兼职（体力-12 → 🪙+58）</button>
        </div>
        <div class="card-grid" id="cafe-grid"></div>
      `;

      body.querySelector('#btn-barista-shift').addEventListener('click', () => {
        if (!this.gs.consumeStamina(12)) {
          this.showToast('体力不足啦，先喝杯猫爪拿铁吧 ☕');
          return;
        }
        s.coins += 58;
        s.stats.cafeVisits += 1;
        this.gs.addXp(26);
        sound.playCoin();
        this.showToast('兼职咖啡师大获好评！赚取 🪙 58 金币 + ⭐26 经验！', 'gold');
        render(body);
      });

      const grid = body.querySelector('#cafe-grid');
      CAFE_MENU.forEach((m) => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${m.emoji}</div>
            <div class="item-info">
              <h3>${m.name}</h3>
              <p>${m.desc}</p>
              <div class="item-meta">恢复 ⚡+${m.stamina} · 经验 ⭐+${m.xp}</div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">🪙 ${m.cost}</span>
            <button class="btn-mint" ${s.coins < m.cost ? 'disabled' : ''}>立刻品尝</button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (s.coins < m.cost) return;
          s.coins -= m.cost;
          s.stats.cafeVisits += 1;
          this.gs.restoreStamina(m.stamina);
          this.gs.addXp(m.xp);
          sound.playHarvest();
          this.showToast(`品尝了 ${m.emoji} ${m.name}，体力满满！`, 'success');
          render(body);
        });
        grid.appendChild(card);
      });
    };
    this.openModal('☕', '湖畔猫猫咖啡馆', '一边撸着软绵绵的小猫，一边享受午后咖啡时光', render, 'cafe');
  }

  // === FLORIST MODAL (NEW) ===
  openFloristModal() {
    const render = (body) => {
      const s = this.gs.state;
      const flowerRecipes = ['sunflower_bouquet', 'tulip_giftbox'];
      const grid = document.createElement('div');
      grid.className = 'card-grid';

      flowerRecipes.forEach((id) => {
        const r = RECIPES[id];
        const count = s.baked[id] || 0;
        const sellUnit = Math.round(r.sellPrice * this.gs.getShopSellMultiplier(id));
        let canMake = s.stamina >= r.staminaCost;
        const ingText = Object.entries(r.ingredients)
          .map(([cid, need]) => {
            const have = s.harvest[cid] || 0;
            if (have < need) canMake = false;
            return `${CROPS[cid].emoji}${CROPS[cid].name} ${have}/${need}`;
          })
          .join(' + ');

        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${r.emoji}</div>
            <div class="item-info">
              <h3>${r.name} (已有 ${count})</h3>
              <p>${r.desc}</p>
              <div class="item-meta">花材：${ingText} · 售价 🪙 ${sellUnit}</div>
            </div>
          </div>
          <div class="item-card-footer">
            <button class="btn-mint" data-craft ${canMake ? '' : 'disabled'}>包装花束</button>
            <button class="btn-primary" data-sell ${count > 0 ? '' : 'disabled'}>出售全部</button>
          </div>
        `;
        card.querySelector('[data-craft]').addEventListener('click', () => {
          if (!this.gs.consumeStamina(r.staminaCost)) return;
          Object.entries(r.ingredients).forEach(([cid, need]) => {
            s.harvest[cid] -= need;
          });
          s.baked[id] = (s.baked[id] || 0) + 1;
          s.stats.baked += 1;
          s.prosperity += 3;
          this.gs.addXp(r.xp);
          sound.playHarvest();
          this.showToast(`包装好了精美的 ${r.emoji} ${r.name}！小镇繁荣度 +3 🌸`, 'gold');
          render(body);
        });
        card.querySelector('[data-sell]').addEventListener('click', () => {
          if (count <= 0) return;
          const earn = count * sellUnit;
          s.baked[id] = 0;
          s.coins += earn;
          s.stats.sold += count;
          sound.playCoin();
          this.showToast(`花束大卖！收入 🪙 ${earn} 金币！`, 'gold');
          render(body);
        });
        grid.appendChild(card);
      });
      body.innerHTML = '';
      body.appendChild(grid);
    };
    this.openModal('💐', '馥郁花店', '花花姐姐帮你把农场种出的鲜花变成高价定制花束！', render, 'florist');
  }

  // === LIBRARY MODAL (NEW) ===
  openLibraryModal() {
    const render = (body) => {
      const s = this.gs.state;
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      LIBRARY_BOOKS.forEach((b) => {
        const learned = s.booksRead.includes(b.id);
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${b.emoji}</div>
            <div class="item-info">
              <h3>${b.name}</h3>
              <p>${b.desc}</p>
              <div class="item-meta">${learned ? '✅ 已研读生效（永久加成）' : `研读需消耗 ⚡${b.stamina} 体力`}</div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">${learned ? '已掌握' : `🪙 ${b.cost}`}</span>
            <button class="${learned ? 'btn-secondary' : 'btn-mint'}" ${learned || s.coins < b.cost ? 'disabled' : ''}>
              ${learned ? '已读完' : '借阅并研读'}
            </button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (learned || s.coins < b.cost) return;
          if (!this.gs.consumeStamina(b.stamina)) {
            this.showToast('有点犯困啦，补充点体力再来读书吧 ⚡');
            return;
          }
          s.coins -= b.cost;
          s.booksRead.push(b.id);
          s.stats.booksRead = s.booksRead.length;
          if (b.id === 'book_fitness') {
            s.maxStamina += 25;
            s.stamina = Math.min(s.maxStamina, s.stamina + 25);
          }
          s.prosperity += 10;
          this.gs.addXp(65);
          sound.playLevelUp();
          this.showToast(`研读完成 ${b.name}！获得永久能力加成！📚`, 'gold');
          render(body);
        });
        grid.appendChild(card);
      });
      body.innerHTML = '';
      body.appendChild(grid);
    };
    this.openModal('📚', '静谧小镇图书馆', '研读小镇典藏秘籍，永久强化种植、经营与体能属性！', render, 'library');
  }

  // === CLINIC MODAL (NEW) ===
  openClinicModal() {
    const render = (body) => {
      const s = this.gs.state;
      const tonic = CONSUMABLES.tonic;
      body.innerHTML = `
        <div class="card-grid">
          <div class="item-card">
            <div class="item-card-top">
              <div class="item-emoji-box">💆‍♀️</div>
              <div class="item-info">
                <h3>元气舒缓理疗</h3>
                <p>白衣姐姐提供温和放松理疗，立刻将棠棠的体力恢复至 100% 满格！</p>
                <div class="item-meta">当前体力：${Math.round(s.stamina)}/${s.maxStamina}</div>
              </div>
            </div>
            <div class="item-card-footer">
              <span class="price-tag">🪙 30</span>
              <button class="btn-mint" id="btn-clinic-heal" ${s.coins < 30 || s.stamina >= s.maxStamina ? 'disabled' : ''}>
                ${s.stamina >= s.maxStamina ? '体力已满' : '立即回满体力'}
              </button>
            </div>
          </div>
          <div class="item-card">
            <div class="item-card-top">
              <div class="item-emoji-box">${tonic.emoji}</div>
              <div class="item-info">
                <h3>${tonic.name}</h3>
                <p>${tonic.desc}</p>
                <div class="item-meta">背包已有：${s.consumables.tonic || 0} 瓶</div>
              </div>
            </div>
            <div class="item-card-footer">
              <span class="price-tag">🪙 ${tonic.cost}</span>
              <button class="btn-primary" id="btn-buy-tonic" ${s.coins < tonic.cost ? 'disabled' : ''}>购买 1 瓶</button>
            </div>
          </div>
        </div>
      `;
      body.querySelector('#btn-clinic-heal').addEventListener('click', () => {
        if (s.coins < 30) return;
        s.coins -= 30;
        this.gs.restoreStamina(s.maxStamina);
        sound.playHarvest();
        this.showToast('做完活力理疗，棠棠瞬间元气满满！⚡', 'success');
        render(body);
      });
      body.querySelector('#btn-buy-tonic').addEventListener('click', () => {
        if (s.coins < tonic.cost) return;
        s.coins -= tonic.cost;
        s.consumables.tonic = (s.consumables.tonic || 0) + 1;
        sound.playCoin();
        this.gs.emit('change');
        this.showToast('购买了超级能量饮 🧪！', 'success');
        render(body);
      });
    };
    this.openModal('🏥', '仁心小诊所', '逛累了就来理疗休息，随时补充元气！', render, 'clinic');
  }

  // === CINEMA MODAL (NEW) ===
  openCinemaModal() {
    const render = (body) => {
      const s = this.gs.state;
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      CINEMA_MOVIES.forEach((m) => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${m.emoji}</div>
            <div class="item-info">
              <h3>${m.name}</h3>
              <p>${m.desc}</p>
              <div class="item-meta">观影收获：⭐+${m.xp} · 🌸繁荣度+${m.prosperity}</div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">🎟️ 🪙 ${m.cost}</span>
            <button class="btn-primary" ${s.coins < m.cost ? 'disabled' : ''}>购票观影</button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (s.coins < m.cost) return;
          s.coins -= m.cost;
          s.prosperity += m.prosperity;
          s.stats.moviesWatched += 1;
          this.gs.addXp(m.xp);
          sound.playLevelUp();
          this.showToast(`看完电影 ${m.name}，灵感爆棚！⭐+${m.xp} 🌸+${m.prosperity}`, 'gold');
          render(body);
        });
        grid.appendChild(card);
      });
      body.innerHTML = '';
      body.appendChild(grid);
    };
    this.openModal('🎬', '星光小影院', '捧着香甜爆米花看一场治愈电影，放松身心！', render, 'cinema');
  }

  // === AQUARIUM & FISHING MINI-GAME MODAL (NEW) ===
  openAquariumModal() {
    let pos = 15;
    let dir = 1;
    let fishing = false;

    const render = (body) => {
      const s = this.gs.state;
      const fishTotalVal = FISH_TYPES.reduce(
        (acc, f) => acc + (s.fish[f.id] || 0) * Math.round(f.sellPrice * this.gs.getShopSellMultiplier(f.id)),
        0
      );
      const fishCount = FISH_TYPES.reduce((acc, f) => acc + (s.fish[f.id] || 0), 0);

      body.innerHTML = `
        <div class="hot-banner">
          <span>🎣 当前渔获：<strong>${fishCount} 条</strong>（总价值 🪙 ${fishTotalVal}）</span>
          <button class="btn-mint" id="btn-sell-fish" ${fishCount === 0 ? 'disabled' : ''}>一键卖出全部渔获</button>
        </div>
        <div class="gym-box">
          <p style="font-size:0.9rem;color:var(--text-muted);font-weight:600;">
            抛竿后等待浮漂滑入<strong>蓝色咬钩区</strong>时立刻提竿！每次消耗 8 体力，有机会钓起黄金锦鲤与月光珍珠贝！
          </p>
          <div class="rhythm-track" style="background:#d8f3ff;border-color:#90e0ef;">
            <div class="rhythm-zone" style="background:linear-gradient(90deg,#48cae4,#0096c7,#48cae4);"></div>
            <div class="rhythm-cursor" id="fish-cursor" style="left: 15%"></div>
          </div>
          <div class="gym-feedback" id="fish-feedback">点击下方抛竿开始湖畔垂钓！</div>
          <button class="btn-primary btn-large" id="btn-fish-action">🎣 抛竿垂钓（消耗 8 体力）</button>
        </div>
      `;

      body.querySelector('#btn-sell-fish').addEventListener('click', () => {
        if (fishCount === 0) return;
        FISH_TYPES.forEach((f) => {
          s.fish[f.id] = 0;
        });
        s.coins += fishTotalVal;
        s.stats.sold += fishCount;
        sound.playCoin();
        this.gs.emit('change');
        this.showToast(`卖出 ${fishCount} 条湖畔渔获，收入 🪙 ${fishTotalVal} 金币！`, 'gold');
        render(body);
      });

      const cursor = body.querySelector('#fish-cursor');
      const feedback = body.querySelector('#fish-feedback');
      const btn = body.querySelector('#btn-fish-action');

      const loop = () => {
        if (!fishing) return;
        pos += dir * 1.65;
        if (pos >= 94) {
          pos = 94;
          dir = -1;
        } else if (pos <= 6) {
          pos = 6;
          dir = 1;
        }
        cursor.style.left = `${pos}%`;
        this.miniGameLoopId = requestAnimationFrame(loop);
      };

      btn.addEventListener('click', () => {
        if (!fishing) {
          if (!this.gs.consumeStamina(8)) {
            this.showToast('体力不足啦，喝杯果汁或去诊所休息一下 ⚡');
            return;
          }
          fishing = true;
          btn.textContent = '🐟 鱼咬钩了！立刻提竿！';
          feedback.textContent = '瞄准蓝色区域点击提竿！';
          sound.playWater();
          this.miniGameLoopId = requestAnimationFrame(loop);
          return;
        }

        fishing = false;
        this.stopMiniGameLoop();
        const inZone = pos >= 36 && pos <= 64;
        // Pick fish (higher chance of rare fish when hitting sweet spot!)
        let roll = Math.random() * 100;
        if (inZone) roll += 28;
        const caught =
          roll > 92 ? FISH_TYPES[3] : roll > 72 ? FISH_TYPES[2] : roll > 42 ? FISH_TYPES[1] : FISH_TYPES[0];

        s.fish[caught.id] = (s.fish[caught.id] || 0) + 1;
        s.stats.fishCaught += 1;
        this.gs.addXp(caught.xp);
        sound.playHarvest();
        this.showToast(`🎉 钓到了【${caught.rarity}】${caught.emoji} ${caught.name}！`, 'gold');
        render(body);
      });
    };

    this.openModal('🎣', '湖畔水族与渔具馆', '老海爷爷的私家钓点与观赏水族馆！', render, 'aquarium');
  }

  // === GYM RHYTHM WORKOUT MODAL ===
  openGymModal(exerciseId) {
    const ex = GYM_EXERCISES[exerciseId] || GYM_EXERCISES.treadmill;
    const s = this.gs.state;
    const gymLvl = s.buildingLevels.gym || 1;
    const staminaCost = gymLvl >= 3 ? Math.round(ex.staminaCost * 0.8) : ex.staminaCost;
    const bonusMult = gymLvl >= 3 ? 1.65 : gymLvl >= 2 ? 1.3 : 1.0;

    let pos = 10;
    let dir = 1;
    let reps = 0;
    let perfects = 0;
    const totalReps = 5;
    let running = false;

    this.openModal(
      ex.emoji,
      ex.name,
      ex.desc,
      (body) => {
        body.innerHTML = `
          <div class="gym-box">
            <div class="gym-stats-row">
              <span class="gym-pill">⚡ 体力消耗：${staminaCost}</span>
              <span class="gym-pill">💪 当前体能：Lv.${s.fitnessLevel}</span>
              <span class="gym-pill">🏃 移速加成：+${Math.round((s.fitnessLevel - 1) * 7)}%</span>
            </div>
            <p style="font-size:0.9rem;color:var(--text-muted);font-weight:600;">
              当红色节拍点滑入<strong>绿色能量区</strong>时点击按钮（完成 ${totalReps} 次即可打卡成功！）
            </p>
            <div class="rhythm-track">
              <div class="rhythm-zone"></div>
              <div class="rhythm-cursor" id="gym-cursor" style="left: 10%"></div>
            </div>
            <div class="gym-feedback" id="gym-feedback">准备好了吗？点击下方开始锻炼！</div>
            <button class="btn-primary btn-large" id="gym-action-btn">开始锻炼（消耗 ${staminaCost} 体力）</button>
          </div>
        `;

        const cursor = body.querySelector('#gym-cursor');
        const feedback = body.querySelector('#gym-feedback');
        const btn = body.querySelector('#gym-action-btn');

        const stepLoop = () => {
          if (!running) return;
          const speed = exerciseId === 'treadmill' ? 1.55 : exerciseId === 'dumbbells' ? 1.28 : 0.98;
          pos += dir * speed;
          if (pos >= 94) {
            pos = 94;
            dir = -1;
          } else if (pos <= 6) {
            pos = 6;
            dir = 1;
          }
          cursor.style.left = `${pos}%`;
          this.miniGameLoopId = requestAnimationFrame(stepLoop);
        };

        btn.addEventListener('click', () => {
          if (!running) {
            if (!this.gs.consumeStamina(staminaCost)) {
              this.showToast('体力不足啦！喝瓶元气果汁或去诊所理疗吧 ⚡');
              return;
            }
            running = true;
            reps = 0;
            perfects = 0;
            btn.textContent = `💥 节拍发力！(0/${totalReps})`;
            feedback.textContent = '瞄准绿色区域点击！';
            sound.playClick();
            this.miniGameLoopId = requestAnimationFrame(stepLoop);
            return;
          }

          reps += 1;
          if (pos >= 36 && pos <= 64) {
            perfects += 1;
            sound.playWorkoutHit();
            feedback.style.color = '#2a9d8f';
            feedback.textContent = `✨ 完美发力！(${reps}/${totalReps})`;
          } else {
            sound.playWorkoutMiss();
            feedback.style.color = '#e76f51';
            feedback.textContent = `💪 加油跟上节奏！(${reps}/${totalReps})`;
          }

          if (reps >= totalReps) {
            running = false;
            this.stopMiniGameLoop();
            const scoreBonus = 1 + perfects * 0.14;
            const gainFit = Math.round(ex.fitnessXp * bonusMult * scoreBonus);
            const gainCoins = Math.round(ex.rewardCoins * bonusMult * scoreBonus);
            const gainXp = Math.round(ex.playerXp * scoreBonus);

            s.coins += gainCoins;
            s.stats.workouts += 1;
            const fitUp = this.gs.addFitnessXp(gainFit);
            this.gs.addXp(gainXp);
            sound.playLevelUp();

            feedback.style.color = '#2a9d8f';
            feedback.textContent = `🎉 锻炼完成！完美节拍 ${perfects}/${totalReps}`;
            btn.textContent = `再次锻炼（消耗 ${staminaCost} 体力）`;
            this.showToast(
              `健身收获：💪体能+${gainFit} · 🪙+${gainCoins} 金币${fitUp ? ' · 体能升级！最大体力+15！' : ''}`,
              'gold'
            );
          } else {
            btn.textContent = `💥 节拍发力！(${reps}/${totalReps})`;
          }
        });
      },
      'gym'
    );
  }

  // === HOME WARDROBE & BOUTIQUE MODAL (8 OUTFITS!) ===
  openWardrobeModal() {
    const render = (body) => {
      const s = this.gs.state;
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      Object.values(OUTFITS).forEach((o) => {
        const owned = s.ownedOutfits.includes(o.id);
        const wearing = s.outfit === o.id;
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${o.emoji}</div>
            <div class="item-info">
              <h3>${o.name}</h3>
              <p>${o.desc}</p>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">${owned ? '已拥有' : `🪙 ${o.cost}`}</span>
            <button class="${wearing ? 'btn-secondary' : 'btn-mint'}" ${wearing || (!owned && s.coins < o.cost) ? 'disabled' : ''}>
              ${wearing ? '穿着中' : owned ? '换上裙子' : '购买并穿上'}
            </button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (!owned) {
            if (s.coins < o.cost) return;
            s.coins -= o.cost;
            s.ownedOutfits.push(o.id);
            sound.playCoin();
          } else {
            sound.playHarvest();
          }
          s.outfit = o.id;
          this.engine.applyOutfit(o.id);
          this.gs.emit('change');
          this.showToast(`棠棠换上了【${o.name}】！超可爱！✨`, 'success');
          render(body);
        });
        grid.appendChild(card);
      });
      body.innerHTML = '';
      body.appendChild(grid);
    };
    this.openModal('👗', '时尚裙装衣橱（共 8 套）', '挑选喜欢的裙子，3D 棠棠会立刻换上新装哦！', render, 'wardrobe');
  }

  // === HOME BAKING MODAL ===
  openBakeModal() {
    const render = (body) => {
      const s = this.gs.state;
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      ['strawberry_cake', 'blueberry_jam', 'pumpkin_pie'].forEach((id) => {
        const r = RECIPES[id];
        let canMake = s.stamina >= r.staminaCost;
        const ingText = Object.entries(r.ingredients)
          .map(([cid, need]) => {
            const have = s.harvest[cid] || 0;
            if (have < need) canMake = false;
            return `${CROPS[cid].emoji}${CROPS[cid].name} ${have}/${need}`;
          })
          .join(' + ');

        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${r.emoji}</div>
            <div class="item-info">
              <h3>${r.name}</h3>
              <p>${r.desc}</p>
              <div class="item-meta">原料：${ingText} · 体力 -${r.staminaCost}</div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">基础售价 🪙 ${r.sellPrice}</span>
            <button class="btn-primary" ${canMake ? '' : 'disabled'}>开始烘焙</button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (!this.gs.consumeStamina(r.staminaCost)) return;
          Object.entries(r.ingredients).forEach(([cid, need]) => {
            s.harvest[cid] -= need;
          });
          s.baked[r.id] = (s.baked[r.id] || 0) + 1;
          s.stats.baked += 1;
          this.gs.addXp(r.xp);
          sound.playHarvest();
          this.showToast(`香喷喷的 ${r.emoji} ${r.name} 出炉啦！去甜蜜烘焙坊卖还能 +25% 哦！`, 'gold');
          render(body);
        });
        grid.appendChild(card);
      });
      body.innerHTML = '';
      body.appendChild(grid);
    };
    this.openModal('🍰', '甜品烘焙台', '把收获的农作物加工成精致甜点，收益翻倍！', render, 'bake');
  }

  // === HOME SLEEP MODAL ===
  openSleepModal() {
    this.openModal(
      '🛏️',
      '休息睡觉',
      '逛了一整天小镇，美美睡一觉迎接新清晨！',
      (body) => {
        body.innerHTML = `
          <div style="text-align:center;padding:12px 0;">
            <p style="font-size:1rem;line-height:1.7;margin-bottom:20px;">
              睡觉进入 <strong>第 ${this.gs.state.day + 1} 天 清晨 08:00</strong> 将会：<br/>
              ⚡ 恢复棠棠的<strong>全部体力</strong><br/>
              🌱 农田里的作物夜间自动<strong>大幅成长</strong><br/>
              🔥 刷新杂货铺<strong>今日热卖农产品</strong>与每日繁荣分红
            </p>
            <button class="btn-primary btn-large" id="btn-confirm-sleep">🌙 盖好被子睡觉</button>
          </div>
        `;
        body.querySelector('#btn-confirm-sleep').addEventListener('click', () => {
          this.closeModal();
          this.showTransition(`🌙 晚安棠棠... 迎接第 ${this.gs.state.day + 1} 天！`, () => {
            this.gs.sleepNextDay();
            this.engine.syncWorld();
            const hot = CROPS[this.gs.state.dailyHotCrop];
            this.showToast(`☀️ 早安！第 ${this.gs.state.day} 天开始，今日热卖：${hot.emoji}${hot.name}`, 'gold');
          });
        });
      },
      'sleep'
    );
  }

  // === TOWN HALL MODAL ===
  openTownHallModal(initialTab = 'upgrades') {
    let tab = initialTab;
    const render = (body) => {
      const s = this.gs.state;
      const canDividend = s.dividendClaimedDay < s.day;
      const divAmount = this.gs.getDailyDividend();

      body.innerHTML = `
        <div class="hot-banner">
          <span>🌸 小镇繁荣度：<strong>${s.prosperity}</strong> · 每日繁荣分红：🪙 <strong>${divAmount}</strong></span>
          <button class="btn-mint" id="btn-claim-div" ${canDividend ? '' : 'disabled'}>
            ${canDividend ? '领取今日分红' : '今日已领取'}
          </button>
        </div>
        <div class="tab-bar">
          <button class="tab-btn ${tab === 'upgrades' ? 'active' : ''}" data-tab="upgrades">🏗️ 建筑升级</button>
          <button class="tab-btn ${tab === 'decor' ? 'active' : ''}" data-tab="decor">🎡 小镇风景建设</button>
        </div>
        <div id="th-content"></div>
      `;

      const divBtn = body.querySelector('#btn-claim-div');
      if (divBtn && canDividend) {
        divBtn.addEventListener('click', () => {
          const amt = this.gs.claimDailyDividend();
          if (amt > 0) {
            sound.playCoin();
            this.showToast(`领取小镇每日繁荣分红 +🪙 ${amt} 金币！`, 'gold');
            render(body);
          }
        });
      }

      body.querySelectorAll('.tab-btn').forEach((b) => {
        b.addEventListener('click', () => {
          sound.playClick();
          tab = b.dataset.tab;
          render(body);
        });
      });

      const content = body.querySelector('#th-content');
      const grid = document.createElement('div');
      grid.className = 'card-grid';

      if (tab === 'upgrades') {
        Object.values(BUILDING_UPGRADES).forEach((u) => {
          const curLvl = s.buildingLevels[u.id] || 1;
          const isMax = curLvl >= u.maxLevel;
          const cost = isMax ? 0 : u.costs[curLvl];
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-card-top">
              <div class="item-emoji-box">${u.emoji}</div>
              <div class="item-info">
                <h3>${u.name} (Lv.${curLvl}/${u.maxLevel})</h3>
                <p>当前效果：${u.benefits[curLvl - 1]}</p>
                ${!isMax ? `<div class="item-meta">下级效果：${u.benefits[curLvl]}</div>` : '<div class="item-meta">✨ 已达最高等级</div>'}
              </div>
            </div>
            <div class="item-card-footer">
              <span class="price-tag">${isMax ? '满级' : `🪙 ${cost}`}</span>
              <button class="btn-primary" ${isMax || s.coins < cost ? 'disabled' : ''}>${isMax ? '已满级' : '立即升级'}</button>
            </div>
          `;
          card.querySelector('button').addEventListener('click', () => {
            const res = this.gs.upgradeBuilding(u.id);
            if (res.ok) {
              sound.playLevelUp();
              this.showToast(`🎉 ${u.name} 升级至 Lv.${res.level}！繁荣度 +20！`, 'gold');
              render(body);
            }
          });
          grid.appendChild(card);
        });
      } else {
        Object.values(TOWN_DECORATIONS).forEach((d) => {
          const built = Boolean(s.decorations[d.id]);
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-card-top">
              <div class="item-emoji-box">${d.emoji}</div>
              <div class="item-info">
                <h3>${d.name}</h3>
                <p>${d.desc}</p>
                <div class="item-meta">小镇繁荣度 +${d.prosperity} 🌸</div>
              </div>
            </div>
            <div class="item-card-footer">
              <span class="price-tag">${built ? '已建成' : `🪙 ${d.cost}`}</span>
              <button class="${built ? 'btn-secondary' : 'btn-mint'}" ${built || s.coins < d.cost ? 'disabled' : ''}>
                ${built ? '已矗立在小镇中' : '立即建造'}
              </button>
            </div>
          `;
          card.querySelector('button').addEventListener('click', () => {
            if (built || s.coins < d.cost) return;
            s.coins -= d.cost;
            s.decorations[d.id] = true;
            s.prosperity += d.prosperity;
            s.stats.decorationsBuilt += 1;
            this.gs.addXp(75);
            this.engine.syncWorld();
            sound.playLevelUp();
            this.showToast(`🎡 【${d.name}】建造完成！走出管理处就能在 3D 小镇看到它啦！`, 'gold');
            render(body);
          });
          grid.appendChild(card);
        });
      }
      content.appendChild(grid);
    };
    this.openModal('🏛️', '小镇管理处', '升级设施、装扮 3D 小镇风景，让棠棠的小镇越来越繁荣！', render, 'townhall');
  }

  // === BACKPACK MODAL ===
  openBagModal() {
    this.openModal(
      '🎒',
      '棠棠的小背包',
      '查看已收获的农作物、甜点花束、湖畔渔获与补给品',
      (body) => {
        const s = this.gs.state;
        const rows = [];
        Object.values(CROPS).forEach((c) => {
          if ((s.harvest[c.id] || 0) > 0) rows.push(`${c.emoji} ${c.name} × ${s.harvest[c.id]}`);
        });
        Object.values(RECIPES).forEach((r) => {
          if ((s.baked[r.id] || 0) > 0) rows.push(`${r.emoji} ${r.name} × ${s.baked[r.id]}`);
        });
        FISH_TYPES.forEach((f) => {
          if ((s.fish[f.id] || 0) > 0) rows.push(`${f.emoji} ${f.name} × ${s.fish[f.id]}`);
        });
        Object.values(CONSUMABLES).forEach((c) => {
          if ((s.consumables[c.id] || 0) > 0) rows.push(`${c.emoji} ${c.name} × ${s.consumables[c.id]}`);
        });

        body.innerHTML =
          rows.length === 0
            ? `<p style="text-align:center;padding:24px;color:var(--text-muted);font-weight:700;">背包空空的，快去开心农场种植或去湖畔钓鱼吧 🌱</p>`
            : `<div class="card-grid">${rows
                .map((txt) => `<div class="item-card"><strong style="font-size:1.02rem;">${txt}</strong></div>`)
                .join('')}</div>`;
      },
      'bag'
    );
  }

  // === GRAND 13-ROOM DISTRICT MAP MODAL ===
  openMapModal() {
    const s = this.gs.state;
    let filterDistrict = '全部';
    const districts = ['全部', '东侧商业街', '北侧文化区', '南侧湖畔区', '西侧田园区'];

    const render = (body) => {
      body.innerHTML = `
        <div class="hot-banner" style="flex-wrap:wrap;gap:8px;">
          <span>🗺️ 探索进度：已走进 <strong>${s.roomsVisited.length} / 13</strong> 个小镇房间</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn-secondary" id="btn-go-construction">🏗️ 建筑工地</button>
            <button class="btn-secondary" id="btn-go-ferris">🎡 摩天轮</button>
            <button class="btn-secondary" id="btn-go-farm">🌱 开心农场</button>
            <button class="btn-secondary" id="btn-go-plaza">⛲ 中心广场</button>
          </div>
        </div>
        <div class="tab-bar" id="map-tabs">
          ${districts
            .map((d) => `<button class="tab-btn ${filterDistrict === d ? 'active' : ''}" data-dist="${d}">${d}</button>`)
            .join('')}
        </div>
        <div class="card-grid" id="map-grid"></div>
      `;

      body.querySelector('#btn-go-construction').addEventListener('click', () => {
        this.closeModal();
        this.engine.teleportOutdoor(-30.5, 22, '🏗️ 小镇建筑工地（塔吊与工程车）');
      });
      body.querySelector('#btn-go-ferris').addEventListener('click', () => {
        this.closeModal();
        this.engine.teleportOutdoor(34, 37.5, '🎡 湖畔摩天轮售票亭');
      });
      body.querySelector('#btn-go-farm').addEventListener('click', () => {
        this.closeModal();
        this.engine.teleportOutdoor(-19, 12, '🌱 开心农场');
      });
      body.querySelector('#btn-go-plaza').addEventListener('click', () => {
        this.closeModal();
        this.engine.teleportOutdoor(0, 6.5, '⛲ 阳光中心广场');
      });

      body.querySelectorAll('[data-dist]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.playClick();
          filterDistrict = b.dataset.dist;
          render(body);
        });
      });

      const grid = body.querySelector('#map-grid');
      Object.values(BUILDINGS)
        .filter((b) => filterDistrict === '全部' || b.district === filterDistrict)
        .forEach((b) => {
          const visited = s.roomsVisited.includes(b.id);
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-card-top">
              <div class="item-emoji-box">${b.emoji}</div>
              <div class="item-info">
                <h3>${b.name}</h3>
                <p>${b.desc}</p>
                <div class="item-meta">${b.district} · ${visited ? '✅ 已探索' : '✨ 未探索'}</div>
              </div>
            </div>
            <div class="item-card-footer">
              <button class="btn-secondary" data-walk>走到门口</button>
              <button class="btn-mint" data-enter>直接进门</button>
            </div>
          `;
          card.querySelector('[data-walk]').addEventListener('click', () => {
            this.closeModal();
            this.engine.teleportOutdoor(b.doorPos.x, b.doorPos.z + 1.5, `${b.emoji} ${b.name}门口`);
          });
          card.querySelector('[data-enter]').addEventListener('click', () => {
            this.closeModal();
            this.engine.enterBuilding(b.id);
          });
          grid.appendChild(card);
        });
    };

    this.openModal('🗺️', '棠棠的小镇全景地图（13 栋建筑）', '含棠棠的梦幻娃娃屋、建筑工地与湖畔摩天轮，一键直达！', render, 'map');
  }

  // === TOWNSHIP HELICOPTER ORDERS MODAL ===
  openHeliOrdersModal() {
    const render = (body) => {
      const s = this.gs.state;
      body.innerHTML = `
        <div class="hot-banner">
          <span>🚁 派出 3D 直升机为小镇居民送货，赚取高额金币、经验与梦想绿钞！</span>
          <span>已发货：<strong>${s.stats.heliOrders}</strong> 单</span>
        </div>
        <div class="card-grid" id="heli-grid"></div>
      `;
      const grid = body.querySelector('#heli-grid');
      s.heliOrders.forEach((order) => {
        const canShip = this.gs.canFulfillOrder(order);
        const chips = order.items
          .map((req) => {
            const info = getItemInfo(req.itemId);
            const have = this.gs.getItemCount(req.itemId);
            const ok = have >= req.qty;
            return `<span class="req-chip ${ok ? 'ok' : 'miss'}">${info?.emoji || '📦'} ${info?.name || req.itemId} ${have}/${req.qty}</span>`;
          })
          .join('');
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${order.customerEmoji}</div>
            <div class="item-info">
              <h3>${order.customerName} 的订单</h3>
              <p>${order.quote}</p>
              <div style="margin-top:6px;">${chips}</div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">🪙${order.rewardCoins} ⭐${order.rewardXp}${order.rewardCash ? ` 💵+${order.rewardCash}` : ''}</span>
            <div style="display:flex;gap:6px;">
              <button class="btn-secondary" data-refresh title="换一个新订单">🔄</button>
              <button class="btn-primary" data-ship ${canShip ? '' : 'disabled'}>🚁 派直升机</button>
            </div>
          </div>
        `;
        card.querySelector('[data-refresh]').addEventListener('click', () => {
          sound.playClick();
          this.gs.refreshHeliOrder(order.id);
          render(body);
        });
        card.querySelector('[data-ship]').addEventListener('click', () => {
          const res = this.gs.fulfillHeliOrder(order.id);
          if (res) {
            sound.playLevelUp();
            this.engine.launchHelicopter();
            this.showToast(`🚁 直升机起飞发货！收入 🪙${res.coins} ⭐+${res.xp}${res.cash ? ` 💵+${res.cash}` : ''}！`, 'gold');
            render(body);
          }
        });
        grid.appendChild(card);
      });
    };
    this.openModal('🚁', '直升机居民订单板', '梦想城镇核心玩法：满足居民需求，看 3D 直升机腾空发货！', render, 'heli');
  }

  // === TOWNSHIP TRAIN STATION CARGO MODAL ===
  openTrainStationModal() {
    const render = (body) => {
      const s = this.gs.state;
      const t = s.train;
      const allFilled = t.cars.every((c) => c.filled);

      body.innerHTML = `
        <div class="hot-banner">
          <span>🧱 建材库存：红砖 <strong>${s.materials.bricks}</strong> · 玻璃 <strong>${s.materials.glass}</strong> · 木板 <strong>${s.materials.planks}</strong></span>
          <span>已发车：<strong>${s.stats.trainsSent}</strong> 趟</span>
        </div>
        <div id="train-content"></div>
      `;
      const content = body.querySelector('#train-content');
      if (t.status === 'away') {
        content.innerHTML = `
          <div style="text-align:center;padding:30px 10px;">
            <div style="font-size:3rem;margin-bottom:10px;">🚂💨</div>
            <h3>梦想小火车正在满载返程中！</h3>
            <p style="color:var(--text-muted);margin-top:8px;">预计 <strong>${Math.ceil(t.returnTimer)} 秒</strong> 后驶入北侧火车站，为你带回红砖、玻璃和木板建材！</p>
          </div>
        `;
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'card-grid';
      t.cars.forEach((car, idx) => {
        const info = getItemInfo(car.itemId);
        const have = this.gs.getItemCount(car.itemId);
        const ok = have >= car.qty;
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${info?.emoji || '📦'}</div>
            <div class="item-info">
              <h3>第 ${idx + 1} 号货运车厢</h3>
              <p>需要：<strong>${info?.name} × ${car.qty}</strong>（库存 ${have}）</p>
              <div class="item-meta">${car.filled ? '✅ 已装车完毕' : '等待装货'}</div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">${car.filled ? '已装满' : '装货 +🪙30'}</span>
            <button class="btn-mint" ${car.filled || !ok ? 'disabled' : ''}>${car.filled ? '已装满' : '装满车厢'}</button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (this.gs.fillTrainCar(idx)) {
            sound.playCoin();
            render(body);
          }
        });
        grid.appendChild(card);
      });
      content.appendChild(grid);

      const footer = document.createElement('div');
      footer.style.cssText = 'text-align:center;margin-top:18px;';
      footer.innerHTML = `<button class="btn-primary btn-large" id="btn-send-train" ${allFilled ? '' : 'disabled'}>🚂 鸣笛发车！（+🪙120 · +👥12人口 · 带回建材）</button>`;
      footer.querySelector('#btn-send-train').addEventListener('click', () => {
        if (this.gs.sendTrain()) {
          sound.playLevelUp();
          this.showToast('🚂 呜——！梦想小火车满载启程，很快就会带回建材！', 'gold');
          render(body);
        }
      });
      content.appendChild(footer);
    };
    this.openModal('🚂', '梦想小火车货运站', '装满 3 节车厢发出 3D 蒸汽小火车，换取稀有建筑建材！', render, 'train');
  }

  // === TOWNSHIP LIVESTOCK BARNS MODAL ===
  openBarnsModal() {
    const render = (body) => {
      const s = this.gs.state;
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      Object.values(BARNS).forEach((def) => {
        const b = s.barns[def.id];
        const prod = ANIMAL_PRODUCTS[def.productId];
        const feed = CROPS[def.feedItem];
        const haveFeed = this.gs.getItemCount(def.feedItem);
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${def.emoji}</div>
            <div class="item-info">
              <h3>${def.name}</h3>
              <p>${def.desc}</p>
              <div class="item-meta">
                ${
                  b.state === 'ready'
                    ? `✨ 已产好 ${def.yieldQty} 份 ${prod.emoji}${prod.name}！`
                    : b.state === 'producing'
                    ? `⏳ 生产中 ${Math.round(b.progress * 100)}%`
                    : `饲料库存：${feed.emoji}${feed.name} ${haveFeed}/${def.feedQty}`
                }
              </div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">${prod.emoji} 库存 ${s.animal[def.productId] || 0}</span>
            <button class="${b.state === 'ready' ? 'btn-primary' : 'btn-mint'}" ${
              b.state === 'producing' || (b.state === 'idle' && haveFeed < def.feedQty) ? 'disabled' : ''
            }>
              ${b.state === 'ready' ? '立即收获' : b.state === 'producing' ? '生产中...' : '投喂饲料'}
            </button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (b.state === 'ready') {
            const res = this.gs.collectBarn(def.id);
            if (res) {
              sound.playHarvest();
              this.engine.syncWorld();
              this.showToast(`收获 ${res.qty} 份 ${res.prod.emoji} ${res.prod.name}！`, 'gold');
              render(body);
            }
          } else if (b.state === 'idle') {
            const res = this.gs.feedBarn(def.id);
            if (res.ok) {
              sound.playPlant();
              this.showToast(`给 ${def.name} 投喂了饲料，马上就能收获！`, 'success');
              render(body);
            } else {
              this.showToast(res.msg);
            }
          }
        });
        grid.appendChild(card);
      });
      body.innerHTML = '';
      body.appendChild(grid);
    };
    this.openModal('🐄', '阳光畜牧养殖场', '投喂农场收获的小麦/玉米/胡萝卜，生产鲜牛奶、土鸡蛋和软绵羊毛！', render, 'barns');
  }

  // === TOWNSHIP PRODUCTION FACTORY MODAL ===
  openFactoryModal() {
    const render = (body) => {
      const s = this.gs.state;
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      Object.values(RECIPES).forEach((r) => {
        let canMake = s.stamina >= r.staminaCost;
        const chips = Object.entries(r.ingredients)
          .map(([id, need]) => {
            const info = getItemInfo(id);
            const have = this.gs.getItemCount(id);
            if (have < need) canMake = false;
            return `<span class="req-chip ${have >= need ? 'ok' : 'miss'}">${info?.emoji}${have}/${need}</span>`;
          })
          .join('');
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${r.emoji}</div>
            <div class="item-info">
              <h3>${r.name} (库存 ${s.baked[r.id] || 0})</h3>
              <p>${r.desc}</p>
              <div style="margin-top:4px;">${chips}</div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">价值 🪙${r.sellPrice}</span>
            <button class="btn-primary" ${canMake ? '' : 'disabled'}>立即加工 (-⚡${r.staminaCost})</button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (!this.gs.consumeStamina(r.staminaCost)) return;
          Object.entries(r.ingredients).forEach(([id, need]) => this.gs.consumeItem(id, need));
          s.baked[r.id] = (s.baked[r.id] || 0) + 1;
          s.stats.baked += 1;
          this.gs.addXp(r.xp);
          sound.playHarvest();
          this.showToast(`加工完成 ${r.emoji} ${r.name} ×1！可用于直升机订单与火车装货！`, 'gold');
          render(body);
        });
        grid.appendChild(card);
      });
      body.innerHTML = '';
      body.appendChild(grid);
    };
    this.openModal('🏭', '小镇综合加工厂', '把农作物和鲜奶鸡蛋加工成高价值商品，供应直升机与小火车！', render, 'factory');
  }

  // === VEHICLE GARAGE & SUMMON MODAL (NEW) ===
  openGarageModal() {
    const render = (body) => {
      const s = this.gs.state;
      body.innerHTML = `
        <div class="hot-banner">
          <span>🚗 9 款 3D 载具（含蒸汽火车、直升机与 3 款工地工程车），支持随时<strong>一键召唤驾驶</strong>！</span>
          <span>金币：🪙 <strong>${s.coins}</strong></span>
        </div>
        <div class="card-grid" id="garage-grid"></div>
      `;
      const grid = body.querySelector('#garage-grid');
      Object.values(VEHICLE_DEFS).forEach((v) => {
        const owned = s.ownedVehicles.includes(v.id);
        const active = this.engine.activeVehicleId === v.id;
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${v.emoji}</div>
            <div class="item-info">
              <h3>${v.name}</h3>
              <p>${v.desc}</p>
              <div class="item-meta">${
                v.type === 'air'
                  ? '✈️ 自由 3D 飞行与任意降落'
                  : v.type === 'rail'
                  ? '🚂 环镇铁轨 + 驶出小镇跨海线'
                  : `⚡ 极速 ${Math.round(v.speed * 3.2)} km/h`
              }</div>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">${owned ? '已拥有' : `🪙 ${v.cost}`}</span>
            <button class="${active ? 'btn-secondary' : owned ? 'btn-primary' : 'btn-mint'}" ${!owned && s.coins < v.cost ? 'disabled' : ''}>
              ${
                active
                  ? '正在驾驶中'
                  : owned
                  ? v.type === 'air'
                    ? '🚁 立即登机起飞'
                    : v.type === 'rail'
                    ? '🚂 登上火车出发'
                    : '🚗 一键召唤驾驶'
                  : '购买并驾驶'
              }
            </button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (active) {
            this.closeModal();
            return;
          }
          if (!owned) {
            if (s.coins < v.cost) return;
            s.coins -= v.cost;
            s.ownedVehicles.push(v.id);
            s.prosperity += 12;
            sound.playCoin();
            this.gs.emit('change');
          } else {
            sound.playHarvest();
          }
          this.closeModal();
          this.engine.boardVehicle(v.id, true);
        });
        grid.appendChild(card);
      });
    };
    this.openModal('🚗', '棠棠的梦想车库（5 款可驾驶 3D 载具）', '自行车、敞篷车、观光公交、巡逻警车与自由飞行直升机！', render, 'garage');
  }

  // === PET COMPANION & DAILY LUCKY WHEEL MODAL (NEW) ===
  openPetsAndWheelModal() {
    const render = (body) => {
      const s = this.gs.state;
      const canSpin = s.wheelSpinDay < s.day;
      body.innerHTML = `
        <div class="hot-banner">
          <span>🎰 每日幸运转盘：每天免费抽一次大奖（金币 / 梦想绿钞 / 神奇化肥）！</span>
          <button class="btn-primary" id="btn-spin-wheel" ${canSpin ? '' : 'disabled'}>
            ${canSpin ? '🎁 免费抽奖' : '今日已抽取'}
          </button>
        </div>
        <h3 style="margin:6px 0 12px;font-size:1rem;">🐾 选择你的 3D 随行小宠物（会在小镇里一直跟着棠棠！）</h3>
        <div class="card-grid" id="pet-grid"></div>
      `;

      const spinBtn = body.querySelector('#btn-spin-wheel');
      if (spinBtn && canSpin) {
        spinBtn.addEventListener('click', () => {
          s.wheelSpinDay = s.day;
          const prizes = [
            { label: '🪙 150 金币大礼包', fn: () => (s.coins += 150) },
            { label: '💵 5 张梦想绿钞', fn: () => (s.cash += 5) },
            { label: '✨ 3 份神奇加速肥', fn: () => (s.consumables.fertilizer += 3) },
            { label: '🪙 100 金币 + 🌸10 繁荣度', fn: () => { s.coins += 100; s.prosperity += 10; } },
          ];
          const win = prizes[Math.floor(Math.random() * prizes.length)];
          win.fn();
          this.gs.save(true);
          this.gs.emit('change');
          sound.playLevelUp();
          this.showToast(`🎰 幸运转盘抽中：${win.label}！`, 'gold');
          render(body);
        });
      }

      const grid = body.querySelector('#pet-grid');
      Object.values(PET_DEFS).forEach((p) => {
        const owned = s.ownedPets.includes(p.id);
        const active = s.activePet === p.id;
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div class="item-emoji-box">${p.emoji}</div>
            <div class="item-info">
              <h3>${p.name}</h3>
              <p>${p.desc}</p>
            </div>
          </div>
          <div class="item-card-footer">
            <span class="price-tag">${owned ? '已领养' : `🪙 ${p.cost}`}</span>
            <button class="${active ? 'btn-secondary' : 'btn-mint'}" ${active || (!owned && s.coins < p.cost) ? 'disabled' : ''}>
              ${active ? '同行中' : owned ? '带上散步' : '领养并同行'}
            </button>
          </div>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (!owned) {
            if (s.coins < p.cost) return;
            s.coins -= p.cost;
            s.ownedPets.push(p.id);
            sound.playCoin();
          } else {
            sound.playHarvest();
          }
          s.activePet = p.id;
          this.engine.setPet(p.id);
          this.gs.emit('change');
          this.showToast(p.id === 'none' ? '让小宠物先回小屋休息啦' : `${p.emoji} ${p.name} 开心地跟在棠棠身后啦！`, 'success');
          render(body);
        });
        grid.appendChild(card);
      });
    };
    this.openModal('🐾', '萌宠同行与幸运转盘', '领养可爱 3D 小宠物陪伴漫步，每天还能免费抽幸运转盘！', render, 'pets');
  }

  // === PLAYABLE 8-KEY HOME PIANO MODAL ===
  openPianoModal() {
    const notes = [
      { label: 'Do', freq: 523.25, color: '#ff758f' },
      { label: 'Re', freq: 587.33, color: '#ff9f1c' },
      { label: 'Mi', freq: 659.25, color: '#ffd166' },
      { label: 'Fa', freq: 698.46, color: '#52b788' },
      { label: 'Sol', freq: 783.99, color: '#4ea8de' },
      { label: 'La', freq: 880.0, color: '#7b61ff' },
      { label: 'Si', freq: 987.77, color: '#e84393' },
      { label: 'Do+', freq: 1046.5, color: '#ff6b7a' },
    ];
    this.openModal(
      '🎹',
      '棠棠的小屋钢琴',
      '点击琴键自由弹奏悠扬旋律，舒缓心情还能恢复一点体力哦！',
      (body) => {
        body.innerHTML = `
          <div style="display:flex;gap:8px;justify-content:center;padding:16px 0;flex-wrap:wrap;" id="piano-keys"></div>
          <p style="text-align:center;color:var(--text-muted);font-size:0.86rem;margin-top:8px;">✨ 试试弹一段《小星星》：Do Do Sol Sol La La Sol ～</p>
        `;
        const row = body.querySelector('#piano-keys');
        notes.forEach((n) => {
          const k = document.createElement('button');
          k.style.cssText = `width:64px;height:140px;border-radius:14px;border:2px solid #e6ccb2;background:#fff;box-shadow:0 6px 14px rgba(0,0,0,0.1);font-weight:900;font-size:0.95rem;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:14px;border-bottom:8px solid ${n.color};transition:transform 0.08s;`;
          k.textContent = n.label;
          k.addEventListener('pointerdown', () => {
            k.style.transform = 'translateY(4px)';
            sound.playTone(n.freq, 0.35, 'triangle', 0.16, 0);
            this.gs.restoreStamina(1);
          });
          k.addEventListener('pointerup', () => (k.style.transform = ''));
          k.addEventListener('pointerleave', () => (k.style.transform = ''));
          row.appendChild(k);
        });
      },
      'piano'
    );
  }

  // === CAT CAFE MEMORY CARD MATCH MINI-GAME ===
  openMemoryGameModal() {
    const emojis = ['🐱', '🍓', '🍰', '🌻', '🚁', '🚂'];
    const deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matched = new Set();
    let locked = false;

    this.openModal(
      '🃏',
      '猫咖萌宠翻翻乐',
      '翻开相同图案配对！全部配对成功立得 🪙 120 金币 + 💵 2 绿钞！',
      (body) => {
        const grid = document.createElement('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:380px;margin:8px auto;';
        deck.forEach((em, idx) => {
          const btn = document.createElement('button');
          btn.style.cssText =
            'height:76px;border-radius:16px;border:2px solid #e6ccb2;background:#fff5e6;font-size:1.9rem;cursor:pointer;font-weight:900;transition:transform 0.15s;';
          btn.textContent = '🐾';
          btn.addEventListener('click', () => {
            if (locked || matched.has(idx) || flipped.some((f) => f.idx === idx)) return;
            sound.playClick();
            btn.textContent = em;
            btn.style.background = '#fff';
            flipped.push({ idx, em, btn });

            if (flipped.length === 2) {
              locked = true;
              const [a, b] = flipped;
              if (a.em === b.em) {
                matched.add(a.idx);
                matched.add(b.idx);
                a.btn.style.borderColor = '#2a9d8f';
                b.btn.style.borderColor = '#2a9d8f';
                sound.playHarvest();
                flipped = [];
                locked = false;
                if (matched.size === deck.length) {
                  this.gs.state.coins += 120;
                  this.gs.state.cash += 2;
                  this.gs.state.stats.cafeVisits += 1;
                  this.gs.addXp(45);
                  sound.playLevelUp();
                  this.showToast('🎉 翻翻乐通关！获得 🪙120 金币 + 💵2 绿钞 + ⭐45！', 'gold');
                  setTimeout(() => this.closeModal(), 900);
                }
              } else {
                setTimeout(() => {
                  a.btn.textContent = '🐾';
                  b.btn.textContent = '🐾';
                  a.btn.style.background = '#fff5e6';
                  b.btn.style.background = '#fff5e6';
                  flipped = [];
                  locked = false;
                }, 650);
              }
            }
          });
          grid.appendChild(btn);
        });
        body.appendChild(grid);
      },
      'memory'
    );
  }

  // === LIBRARY TRIVIA QUIZ MINI-GAME ===
  openTriviaModal() {
    const questions = [
      { q: '在《棠棠的小镇》中，哪种农作物种子可以免费无限播种？', opts: ['金色小麦 🌾', '彩虹郁金香 🌷', '黄金南瓜 🎃'], ans: 0 },
      { q: '想要把牛奶加工成黄金奶酪，应该去哪里操作？', opts: ['活力健身房 🏋️', '小镇加工厂 / 烘焙坊 🏭', '星光小影院 🎬'], ans: 1 },
      { q: '驾驶梦想观光直升机升空后，穿过高空什么物体能拿特技奖励？', opts: ['金色光环 ✨', '红绿灯 🚦', '路边花坛 🌺'], ans: 0 },
      { q: '北侧的梦想小火车发车返站后，会为你带回什么稀有物资？', opts: ['红砖、玻璃与木板建材 🧱', '电影票 🎟️', '哑铃 🏋️'], ans: 0 },
    ];
    const picked = questions[Math.floor(Math.random() * questions.length)];
    this.openModal(
      '🧠',
      '小镇百科知识竞答',
      '答对题目立刻赢取 🪙 90 金币 + 💵 2 绿钞 + ⭐ 40 经验！',
      (body) => {
        body.innerHTML = `
          <h3 style="font-size:1.08rem;line-height:1.6;margin-bottom:16px;">${picked.q}</h3>
          <div style="display:flex;flex-direction:column;gap:10px;" id="quiz-opts"></div>
        `;
        const wrap = body.querySelector('#quiz-opts');
        picked.opts.forEach((opt, idx) => {
          const btn = document.createElement('button');
          btn.className = 'btn-secondary';
          btn.style.cssText = 'text-align:left;padding:13px 16px;font-size:0.95rem;';
          btn.textContent = opt;
          btn.addEventListener('click', () => {
            if (idx === picked.ans) {
              this.gs.state.coins += 90;
              this.gs.state.cash += 2;
              this.gs.state.stats.booksRead = Math.max(1, this.gs.state.stats.booksRead + 1);
              this.gs.addXp(40);
              sound.playLevelUp();
              this.showToast('🎉 回答正确！博学爷爷奖励你 🪙90 金币 + 💵2 绿钞！', 'gold');
              this.closeModal();
            } else {
              sound.playWorkoutMiss();
              this.showToast('哎呀答错啦，再仔细想想看哦～');
            }
          });
          wrap.appendChild(btn);
        });
      },
      'trivia'
    );
  }

  // === SHOP MYSTERY BLIND BOX MODAL ===
  openMysteryBoxModal() {
    const render = (body) => {
      const s = this.gs.state;
      body.innerHTML = `
        <div style="text-align:center;padding:16px 6px;">
          <div style="font-size:3.6rem;margin-bottom:10px;">🎁</div>
          <h3>暖暖杂货铺 · 神秘惊喜盲盒机</h3>
          <p style="color:var(--text-muted);margin:8px 0 20px;">每次仅需 🪙 50 金币，随机开出高额金币、梦想绿钞、神奇化肥或稀有红砖建材！</p>
          <button class="btn-primary btn-large" id="btn-pull-gacha" ${s.coins < 50 ? 'disabled' : ''}>🎲 扭一个盲盒（🪙 50）</button>
        </div>
      `;
      body.querySelector('#btn-pull-gacha').addEventListener('click', () => {
        if (s.coins < 50) return;
        s.coins -= 50;
        const pool = [
          { msg: '🪙 120 金币暴击大奖！', fn: () => (s.coins += 120) },
          { msg: '💵 4 张梦想绿钞！', fn: () => (s.cash += 4) },
          { msg: '✨ 3 份神奇加速肥！', fn: () => (s.consumables.fertilizer += 3) },
          { msg: '🧱 2 块红砖 + 🪟 2 块玻璃建材！', fn: () => { s.materials.bricks += 2; s.materials.glass += 2; } },
        ];
        const win = pool[Math.floor(Math.random() * pool.length)];
        win.fn();
        this.gs.addXp(25);
        sound.playLevelUp();
        this.showToast(`🎁 盲盒开出：${win.msg}`, 'gold');
        render(body);
      });
    };
    this.openModal('🎁', '神秘惊喜盲盒机', '试试手气，开出小镇稀有好礼！', render, 'gacha');
  }

  // === GOOGLE CLOUD SAVE & TOWN PROSPERITY LEADERBOARD MODAL ===
  openCloudModal() {
    const render = async (body) => {
      const user = auth.currentUser;
      const standaloneUrl = new URL(window.location.href);
      if (standaloneUrl.hostname === '127.0.0.1') standaloneUrl.hostname = 'localhost';

      if (!user) {
        body.innerHTML = `
          <div style="text-align:center;padding:18px 8px;">
            <div style="font-size:3.2rem;margin-bottom:10px;">☁️</div>
            <h3>Google Cloud 云存档 & 全镇繁荣排行榜</h3>
            <p style="color:var(--text-muted);margin:10px 0 22px;line-height:1.6;">
              使用你的 Google 账号一键登录，即可把《棠棠的小镇》进度安全同步到 <strong>Firestore 云数据库</strong>（跨电脑/手机永不丢失），并登上全镇镇长繁荣度排行榜！
            </p>
            <button class="btn-primary btn-large" id="btn-google-signin">🔐 使用 Google 账号登录</button>
            <div id="auth-fallback" style="margin-top:14px;font-size:0.84rem;color:var(--text-muted);"></div>
          </div>
        `;
        body.querySelector('#btn-google-signin').addEventListener('click', async () => {
          try {
            const u = await signInWithGoogle();
            if (!u) return;
            sound.playLevelUp();
            this.showToast(`🎉 欢迎回来，${u.displayName || '镇长'}！已连接 Google 云存档`, 'gold');
            render(body);
          } catch (err) {
            const code = err?.code || '';
            const fb = body.querySelector('#auth-fallback');
            if (
              window.self !== window.top ||
              code === 'auth/popup-blocked' ||
              code === 'auth/popup-closed-by-user' ||
              code === 'auth/cancelled-popup-request' ||
              code === 'auth/unauthorized-domain'
            ) {
              fb.innerHTML = `弹窗被拦截或处于嵌入式预览中，请 <a href="${standaloneUrl.toString()}" target="_blank" rel="noopener noreferrer" style="color:var(--coral-deep);font-weight:800;">Open in Browser to Sign In</a>`;
            } else {
              fb.textContent = `登录遇到问题：${err?.message || code}`;
            }
          }
        });
        return;
      }

      body.innerHTML = `
        <div class="hot-banner">
          <span>👤 已登录：<strong>${user.displayName || '阳光镇长'}</strong>（Google Cloud Firestore）</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn-mint" id="btn-cloud-save">☁️ 保存到云端</button>
            <button class="btn-secondary" id="btn-cloud-load">⬇️ 读取云存档</button>
            <button class="btn-secondary" id="btn-google-signout">退出</button>
          </div>
        </div>
        <h3 style="margin:6px 0 10px;font-size:1rem;">🏆 全镇镇长繁荣度排行榜（Firestore 实时同步）</h3>
        <div id="lb-list" style="display:flex;flex-direction:column;gap:8px;">
          <p style="color:var(--text-muted);font-size:0.86rem;">正在加载排行榜...</p>
        </div>
      `;

      body.querySelector('#btn-cloud-save').addEventListener('click', async () => {
        try {
          await saveTownToCloud(this.gs.state);
          sound.playLevelUp();
          this.showToast('☁️ 小镇进度已安全同步至 Google Cloud Firestore 并更新排行榜！', 'gold');
          render(body);
        } catch (err) {
          this.showToast(`云存档保存失败：${err.message}`);
        }
      });

      body.querySelector('#btn-cloud-load').addEventListener('click', async () => {
        try {
          const remote = await loadTownFromCloud();
          if (!remote) {
            this.showToast('云端还没有存档哦，先点击“保存到云端”吧！');
            return;
          }
          this.gs.applyCloudState(remote);
          this.engine.applyOutfit(this.gs.state.outfit);
          this.engine.setPet(this.gs.state.activePet);
          this.engine.syncWorld();
          sound.playHarvest();
          this.showToast('☁️ 已从 Google Cloud 恢复你的小镇存档！', 'success');
          render(body);
        } catch (err) {
          this.showToast(`读取云存档失败：${err.message}`);
        }
      });

      body.querySelector('#btn-google-signout').addEventListener('click', async () => {
        await signOutGoogle();
        sound.playClick();
        this.showToast('已退出 Google 账号');
        render(body);
      });

      try {
        const list = await fetchLeaderboard();
        const lbEl = body.querySelector('#lb-list');
        if (!lbEl) return;
        if (list.length === 0) {
          lbEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.86rem;">还没有镇长上榜，快点击上方【☁️ 保存到云端】成为第 1 名！</p>`;
        } else {
          lbEl.innerHTML = list
            .map(
              (item, i) => `
              <div class="item-card" style="flex-direction:row;align-items:center;padding:10px 14px;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <strong style="font-size:1.1rem;min-width:28px;">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</strong>
                  <div>
                    <strong>${item.displayName}</strong>
                    <div style="font-size:0.78rem;color:var(--text-muted);">Lv.${item.level} · 探索 ${item.roomsVisited}/12 建筑</div>
                  </div>
                </div>
                <div style="font-weight:900;color:#a62c4e;">🌸 ${item.prosperity} · 👥 ${item.population}</div>
              </div>
            `
            )
            .join('');
        }
      } catch (err) {
        const lbEl = body.querySelector('#lb-list');
        if (lbEl) lbEl.innerHTML = `<p style="color:var(--coral-deep);font-size:0.84rem;">排行榜加载失败：${err.message}</p>`;
      }
    };

    this.openModal('☁️', 'Google Cloud 云存档与排行榜', '由 Firebase Auth + Firestore Enterprise 驱动', render, 'cloud');
  }

  // === HELP & SAVE MODAL ===
  openHelpModal() {
    this.openModal(
      '❓',
      '操作指南与存档',
      '游戏会自动保存进度至浏览器本地',
      (body) => {
        body.innerHTML = `
          <div style="line-height:1.9;font-size:0.94rem;">
            <p><strong>🚶 移动：</strong>按 <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 或方向键行走（按住 <kbd>Shift</kbd> 奔跑），也可以直接 <strong>鼠标左键点击地面</strong> 自动寻路。</p>
            <p><strong>🎥 视角：</strong>按住 <strong>鼠标右键拖拽</strong> 旋转 3D 视角，滚轮缩放远近。</p>
            <p><strong>✨ 交互：</strong>靠近农田、建筑大门、小镇居民或室内家具时，按 <kbd>E</kbd>（或 <kbd>Space</kbd> / 点击底部提示条）进行交互。</p>
            <p><strong>🌅 昼夜变化：</strong>随着逛小镇的时间流逝，天空会从清晨过渡到金黄傍晚和亮起路灯的温馨夜晚，回小屋睡觉即可迎接下一天！</p>
            <p><strong>🎒 快捷键：</strong><kbd>B</kbd> 打开背包 · <kbd>M</kbd> 打开 12 建筑全景地图。</p>
            <hr style="margin:18px 0;border:none;border-top:1px solid #eadbc8;" />
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="color:var(--text-muted);font-size:0.84rem;">想重新开始一段小镇旅程？</span>
              <button class="btn-secondary" id="btn-reset-save">🗑️ 重置存档</button>
            </div>
          </div>
        `;
        body.querySelector('#btn-reset-save').addEventListener('click', () => {
          if (confirm('确定要重置《棠棠的小镇》的全部存档进度吗？')) {
            this.gs.reset();
            this.engine.applyOutfit(this.gs.state.outfit);
            this.engine.syncWorld();
            this.closeModal();
            this.showToast('存档已重置，开启全新小镇生活！🌻');
          }
        });
      },
      'help'
    );
  }
}
