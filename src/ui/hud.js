import {
  CROPS,
  CONSUMABLES,
  RECIPES,
  OUTFITS,
  GYM_EXERCISES,
  TOWN_DECORATIONS,
  BUILDING_UPGRADES,
  BUILDINGS,
} from '../game/data.js';
import { sound } from '../game/audio.js';

export class TownUI {
  constructor(gameState, engine) {
    this.gs = gameState;
    this.engine = engine;
    this.currentModal = null;
    this.gymLoopId = null;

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
      hudProsperity: document.getElementById('hud-prosperity'),
      hudFitness: document.getElementById('hud-fitness'),
      hudLocationText: document.getElementById('hud-location-text'),
      hudJuiceCount: document.getElementById('hud-juice-count'),
      hotbarSeeds: document.getElementById('hotbar-seeds'),
      interactPrompt: document.getElementById('interact-prompt'),
      interactPromptText: document.getElementById('interact-prompt-text'),
      btnExitRoom: document.getElementById('btn-exit-room'),
      btnQuickMap: document.getElementById('btn-quick-map'),
      btnOpenMapDock: document.getElementById('btn-open-map-dock'),
      btnOpenBag: document.getElementById('btn-open-bag'),
      btnUseJuice: document.getElementById('btn-use-juice'),
      btnToggleAudio: document.getElementById('btn-toggle-audio'),
      btnOpenHelp: document.getElementById('btn-open-help'),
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
  }

  bindEvents() {
    this.els.btnStartGame.addEventListener('click', () => {
      sound.playHarvest();
      this.els.welcomeOverlay.classList.add('hidden');
      this.els.hudTop.classList.remove('hidden');
      this.els.hudBottom.classList.remove('hidden');
      this.els.questPanel.classList.remove('hidden');
      this.engine.setPaused(false);
      this.showToast('欢迎来到棠棠的小镇！去左下方农场试试种下第一颗草莓吧 🍓', 'success');
    });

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
      if ((s.consumables.juice || 0) <= 0) {
        this.showToast('背包里没有元气果汁了，去暖暖杂货铺买几瓶吧 🧃');
        return;
      }
      if (s.stamina >= s.maxStamina) {
        this.showToast('棠棠现在体力满满，不需要喝果汁哦 ⚡');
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
    });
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
    }, 2600);
  }

  updateLocation(locId) {
    if (locId === 'outdoor') {
      this.els.hudLocationText.textContent = '阳光广场 · 户外小镇';
      this.els.btnExitRoom.classList.add('hidden');
    } else {
      const b = BUILDINGS[locId];
      this.els.hudLocationText.textContent = `${b.emoji} ${b.name} · 室内`;
      this.els.btnExitRoom.classList.remove('hidden');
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

  renderHUD() {
    const s = this.gs.state;
    this.els.hudLevel.textContent = `Lv.${s.level}`;
    this.els.hudDay.textContent = `第 ${s.day} 天 · 晴朗`;
    this.els.hudStaminaText.textContent = `${Math.round(s.stamina)}/${s.maxStamina}`;
    this.els.hudStaminaBar.style.width = `${Math.min(100, (s.stamina / s.maxStamina) * 100)}%`;
    this.els.hudXpText.textContent = `${s.xp}/${s.xpToNext}`;
    this.els.hudXpBar.style.width = `${Math.min(100, (s.xp / s.xpToNext) * 100)}%`;
    this.els.hudCoins.textContent = s.coins;
    this.els.hudProsperity.textContent = s.prosperity;
    this.els.hudFitness.textContent = `Lv.${s.fitnessLevel}`;
    this.els.hudJuiceCount.textContent = s.consumables.juice || 0;

    // Hotbar seeds
    this.els.hotbarSeeds.innerHTML = '';
    Object.values(CROPS).forEach((crop) => {
      const count = s.seeds[crop.id] || 0;
      const btn = document.createElement('button');
      btn.className = `seed-slot ${s.selectedSeed === crop.id ? 'active' : ''} ${count === 0 ? 'empty' : ''}`;
      btn.innerHTML = `
        <span class="seed-count">${count}</span>
        <span class="seed-emoji">${crop.emoji}</span>
        <span class="seed-name">${crop.name.slice(-2)}</span>
      `;
      btn.title = `${crop.name}种子（剩余 ${count}）`;
      btn.addEventListener('click', () => {
        sound.playClick();
        s.selectedSeed = crop.id;
        this.renderHUD();
      });
      this.els.hotbarSeeds.appendChild(btn);
    });

    // Quests
    const activeQuests = this.gs.getActiveQuests();
    this.els.questList.innerHTML = '';
    if (activeQuests.length === 0) {
      this.els.questList.innerHTML = `<div class="quest-item"><div class="quest-title-row">🎉 全部小镇主线已完成！</div><p class="quest-desc">继续经营扩大你的梦想小镇吧！</p></div>`;
    } else {
      activeQuests.forEach((q) => {
        const prog = this.gs.getQuestProgress(q);
        const done = prog >= q.target;
        const card = document.createElement('div');
        card.className = `quest-item ${done ? 'ready' : ''}`;
        card.innerHTML = `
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
    this.stopGymLoop();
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
    this.stopGymLoop();
    this.currentModal = null;
    this.els.modalBackdrop.classList.add('hidden');
    this.engine.setPaused(false);
    this.renderHUD();
  }

  stopGymLoop() {
    if (this.gymLoopId) {
      cancelAnimationFrame(this.gymLoopId);
      this.gymLoopId = null;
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
          <span>🔥 今日热卖农产品：<strong>${hotCrop.emoji} ${hotCrop.name}</strong>（收购价 +30%）</span>
          <span>当前金币：🪙 <strong>${s.coins}</strong></span>
        </div>
        <div class="tab-bar">
          <button class="tab-btn ${tab === 'buy' ? 'active' : ''}" data-tab="buy">🌱 买种子</button>
          <button class="tab-btn ${tab === 'sell' ? 'active' : ''}" data-tab="sell">💰 卖农产品与甜点</button>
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
                ${
                  !locked
                    ? `<button class="btn-secondary" data-buy="5" ${s.coins < c.seedCost * 5 ? 'disabled' : ''}>买 5 颗</button>`
                    : ''
                }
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

        if (sellables.length === 0) {
          content.innerHTML = `<p style="text-align:center;padding:28px 0;color:var(--text-muted);font-weight:700;">目前背包里没有可出售的农产品或甜点，先去开心农场收获或去小屋烘焙吧！🍓</p>`;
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
            else s.baked[it.id] = 0;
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
            else s.baked[it.id] = 0;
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
        Object.values(CONSUMABLES).forEach((item) => {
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
          this.gymLoopId = requestAnimationFrame(stepLoop);
        };

        btn.addEventListener('click', () => {
          if (!running) {
            if (!this.gs.consumeStamina(staminaCost)) {
              this.showToast('体力不足啦！喝瓶元气果汁或回小屋睡觉恢复体力吧 ⚡');
              return;
            }
            running = true;
            reps = 0;
            perfects = 0;
            btn.textContent = `💥 节拍发力！(0/${totalReps})`;
            feedback.textContent = '瞄准绿色区域点击！';
            sound.playClick();
            this.gymLoopId = requestAnimationFrame(stepLoop);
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
            this.stopGymLoop();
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

  // === HOME WARDROBE MODAL ===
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
    this.openModal('👗', '棠棠的换装衣柜', '挑选喜欢的裙子，3D 小女孩会立刻换上新装哦！', render, 'wardrobe');
  }

  // === HOME BAKING MODAL ===
  openBakeModal() {
    const render = (body) => {
      const s = this.gs.state;
      const grid = document.createElement('div');
      grid.className = 'card-grid';
      Object.values(RECIPES).forEach((r) => {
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
            <span class="price-tag">杂货铺售价 🪙 ${r.sellPrice}</span>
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
          this.showToast(`香喷喷的 ${r.emoji} ${r.name} 出炉啦！快拿去杂货铺卖个好价钱！`, 'gold');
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
      '美美睡一觉，迎接阳光明媚的新一天！',
      (body) => {
        body.innerHTML = `
          <div style="text-align:center;padding:12px 0;">
            <p style="font-size:1rem;line-height:1.7;margin-bottom:20px;">
              睡觉进入 <strong>第 ${this.gs.state.day + 1} 天</strong> 将会：<br/>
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
      '查看已收获的农作物、烘焙甜点与随身补给品',
      (body) => {
        const s = this.gs.state;
        const rows = [];
        Object.values(CROPS).forEach((c) => {
          if ((s.harvest[c.id] || 0) > 0) rows.push(`${c.emoji} ${c.name} × ${s.harvest[c.id]}`);
        });
        Object.values(RECIPES).forEach((r) => {
          if ((s.baked[r.id] || 0) > 0) rows.push(`${r.emoji} ${r.name} × ${s.baked[r.id]}`);
        });
        Object.values(CONSUMABLES).forEach((c) => {
          if ((s.consumables[c.id] || 0) > 0) rows.push(`${c.emoji} ${c.name} × ${s.consumables[c.id]}`);
        });

        body.innerHTML =
          rows.length === 0
            ? `<p style="text-align:center;padding:24px;color:var(--text-muted);font-weight:700;">背包空空的，快去开心农场种植收获吧 🌱</p>`
            : `<div class="card-grid">${rows
                .map((txt) => `<div class="item-card"><strong style="font-size:1.02rem;">${txt}</strong></div>`)
                .join('')}</div>`;
      },
      'bag'
    );
  }

  // === QUICK MAP / FAST TRAVEL MODAL ===
  openMapModal() {
    this.openModal(
      '🗺️',
      '小镇导航地图',
      '点击任意地点快速前往，也可以自由漫步探索',
      (body) => {
        const destinations = [
          { emoji: '🌱', name: '开心农场 · 种植园', desc: '播种、浇水、施肥、收获农作物', x: -11.5, z: 10.5 },
          { emoji: '🏡', name: '棠棠的小屋', desc: '休息睡觉、换裙子、烘焙甜点', enter: 'home' },
          { emoji: '🏪', name: '暖暖杂货铺', desc: '购买种子与补给、卖出农产品', enter: 'shop' },
          { emoji: '🏋️', name: '活力健身房', desc: '跑步机、哑铃、瑜伽提升体能', enter: 'gym' },
          { emoji: '🏛️', name: '小镇管理处', desc: '升级建筑、建造风车与樱花树', enter: 'townhall' },
          { emoji: '⛲', name: '阳光中心广场', desc: '小镇中心的喷泉与花坛', x: 0, z: 5.5 },
        ];
        const grid = document.createElement('div');
        grid.className = 'card-grid';
        destinations.forEach((dest) => {
          const card = document.createElement('div');
          card.className = 'item-card';
          card.innerHTML = `
            <div class="item-card-top">
              <div class="item-emoji-box">${dest.emoji}</div>
              <div class="item-info">
                <h3>${dest.name}</h3>
                <p>${dest.desc}</p>
              </div>
            </div>
            <div class="item-card-footer">
              <span></span>
              <button class="btn-mint">${dest.enter ? '直接进入房间' : '前往此处'}</button>
            </div>
          `;
          card.querySelector('button').addEventListener('click', () => {
            this.closeModal();
            if (dest.enter) this.engine.enterBuilding(dest.enter);
            else this.engine.teleportOutdoor(dest.x, dest.z, dest.name);
          });
          grid.appendChild(card);
        });
        body.appendChild(grid);
      },
      'map'
    );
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
            <p><strong>✨ 交互：</strong>靠近农田、建筑大门或室内家具时，按 <kbd>E</kbd>（或 <kbd>Space</kbd> / 点击底部提示条）进行交互。</p>
            <p><strong>🎒 快捷键：</strong><kbd>B</kbd> 打开背包 · <kbd>M</kbd> 打开小镇导航地图。</p>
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
