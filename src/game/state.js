import { CROPS, QUESTS, BUILDING_UPGRADES } from './data.js';

const SAVE_KEY = 'tangtang_town_save_v1';

function createInitialPlots() {
  const plots = [];
  for (let i = 0; i < 12; i++) {
    plots.push({
      id: i,
      unlocked: i < 6,
      unlockCost: 80 + (i - 6) * 45,
      cropId: null,
      plantedAt: 0,
      progress: 0, // 0 to 1
      watered: false,
      ready: false,
    });
  }
  return plots;
}

function pickDailyHotCrop() {
  const keys = Object.keys(CROPS);
  return keys[Math.floor(Math.random() * keys.length)];
}

export function createDefaultState() {
  return {
    day: 1,
    coins: 180,
    level: 1,
    xp: 0,
    xpToNext: 100,
    stamina: 100,
    maxStamina: 100,
    fitnessLevel: 1,
    fitnessXp: 0,
    fitnessXpToNext: 80,
    prosperity: 10,
    selectedSeed: 'strawberry',
    outfit: 'strawberry',
    ownedOutfits: ['strawberry'],
    dailyHotCrop: 'strawberry',
    dividendClaimedDay: 0,
    seeds: {
      strawberry: 4,
      carrot: 2,
      sunflower: 1,
      blueberry: 0,
      pumpkin: 0,
      tulip: 0,
    },
    harvest: {
      strawberry: 0,
      carrot: 0,
      sunflower: 0,
      blueberry: 0,
      pumpkin: 0,
      tulip: 0,
    },
    baked: {
      strawberry_cake: 0,
      blueberry_jam: 0,
      pumpkin_pie: 0,
    },
    consumables: {
      juice: 2,
      fertilizer: 1,
    },
    farmPlots: createInitialPlots(),
    buildingLevels: {
      farm: 1,
      shop: 1,
      gym: 1,
    },
    decorations: {
      cherry_trees: false,
      flower_arch: false,
      cafe_patio: false,
      windmill: false,
    },
    stats: {
      planted: 0,
      watered: 0,
      harvested: 0,
      sold: 0,
      workouts: 0,
      baked: 0,
      plotsUnlocked: 6,
      decorationsBuilt: 0,
    },
    claimedQuests: [],
  };
}

class GameStateManager {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
    this.lastSaveTime = 0;
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      // Merge safely so future updates don't break existing saves
      return {
        ...base,
        ...parsed,
        seeds: { ...base.seeds, ...(parsed.seeds || {}) },
        harvest: { ...base.harvest, ...(parsed.harvest || {}) },
        baked: { ...base.baked, ...(parsed.baked || {}) },
        consumables: { ...base.consumables, ...(parsed.consumables || {}) },
        buildingLevels: { ...base.buildingLevels, ...(parsed.buildingLevels || {}) },
        decorations: { ...base.decorations, ...(parsed.decorations || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
        farmPlots:
          Array.isArray(parsed.farmPlots) && parsed.farmPlots.length === 12
            ? parsed.farmPlots
            : base.farmPlots,
      };
    } catch {
      return createDefaultState();
    }
  }

  save(force = false) {
    const now = performance.now();
    if (!force && now - this.lastSaveTime < 2500) return;
    this.lastSaveTime = now;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota errors
    }
  }

  reset() {
    this.state = createDefaultState();
    this.save(true);
    this.emit('reset');
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event = 'change', payload = null) {
    this.listeners.forEach((fn) => fn(this.state, event, payload));
    this.save();
  }

  getWalkSpeed() {
    return 6.8 + (this.state.fitnessLevel - 1) * 0.45;
  }

  getFarmSpeedMultiplier() {
    const lvl = this.state.buildingLevels.farm || 1;
    if (lvl === 3) return 1.55;
    if (lvl === 2) return 1.25;
    return 1.0;
  }

  getShopSellMultiplier(itemId) {
    let mult = 1.0;
    const lvl = this.state.buildingLevels.shop || 1;
    if (lvl === 2) mult += 0.15;
    if (lvl === 3) mult += 0.35;
    if (itemId === this.state.dailyHotCrop) mult += 0.3;
    return mult;
  }

  addXp(amount) {
    this.state.xp += amount;
    let leveledUp = false;
    while (this.state.xp >= this.state.xpToNext) {
      this.state.xp -= this.state.xpToNext;
      this.state.level += 1;
      this.state.xpToNext = Math.round(this.state.xpToNext * 1.35);
      this.state.maxStamina += 10;
      this.state.stamina = this.state.maxStamina;
      this.state.prosperity += 10;
      leveledUp = true;
    }
    if (leveledUp) {
      this.emit('levelUp', { level: this.state.level });
    } else {
      this.emit('change');
    }
    return leveledUp;
  }

  addFitnessXp(amount) {
    this.state.fitnessXp += amount;
    let leveledUp = false;
    while (this.state.fitnessXp >= this.state.fitnessXpToNext) {
      this.state.fitnessXp -= this.state.fitnessXpToNext;
      this.state.fitnessLevel += 1;
      this.state.fitnessXpToNext = Math.round(this.state.fitnessXpToNext * 1.4);
      this.state.maxStamina += 15;
      this.state.stamina = Math.min(this.state.maxStamina, this.state.stamina + 25);
      leveledUp = true;
    }
    this.emit(leveledUp ? 'fitnessLevelUp' : 'change', { fitnessLevel: this.state.fitnessLevel });
    return leveledUp;
  }

  consumeStamina(amount) {
    if (this.state.stamina < amount) return false;
    this.state.stamina = Math.max(0, this.state.stamina - amount);
    this.emit('change');
    return true;
  }

  restoreStamina(amount) {
    this.state.stamina = Math.min(this.state.maxStamina, this.state.stamina + amount);
    this.emit('change');
  }

  sleepNextDay() {
    this.state.day += 1;
    this.state.stamina = this.state.maxStamina;
    this.state.dailyHotCrop = pickDailyHotCrop();
    // Grow all planted crops significantly overnight!
    for (const plot of this.state.farmPlots) {
      if (plot.cropId && !plot.ready) {
        plot.progress = Math.min(1, plot.progress + 0.65);
        if (plot.progress >= 1) {
          plot.ready = true;
        }
      }
    }
    this.save(true);
    this.emit('newDay', { day: this.state.day, hotCrop: this.state.dailyHotCrop });
  }

  tickCrops(dt) {
    const farmMult = this.getFarmSpeedMultiplier();
    let anyChanged = false;
    for (const plot of this.state.farmPlots) {
      if (plot.cropId && !plot.ready) {
        const crop = CROPS[plot.cropId];
        if (!crop) continue;
        const waterMult = plot.watered ? 1.75 : 1.0;
        const prevStage = Math.floor(plot.progress * 3);
        plot.progress = Math.min(1, plot.progress + (dt * farmMult * waterMult) / crop.growTime);
        if (plot.progress >= 1) {
          plot.ready = true;
          anyChanged = true;
        } else if (Math.floor(plot.progress * 3) !== prevStage) {
          anyChanged = true;
        }
      }
    }
    return anyChanged;
  }

  getActiveQuests() {
    return QUESTS.filter((q) => !this.state.claimedQuests.includes(q.id)).slice(0, 3);
  }

  getQuestProgress(quest) {
    return Math.min(quest.target, this.state.stats[quest.goalType] || 0);
  }

  claimQuest(questId) {
    const quest = QUESTS.find((q) => q.id === questId);
    if (!quest || this.state.claimedQuests.includes(questId)) return false;
    if (this.getQuestProgress(quest) < quest.target) return false;
    this.state.claimedQuests.push(questId);
    this.state.coins += quest.rewardCoins;
    this.state.prosperity += quest.rewardProsperity;
    this.addXp(quest.rewardXp);
    this.save(true);
    this.emit('questClaimed', quest);
    return true;
  }

  getDailyDividend() {
    const shopBonus = this.state.buildingLevels.shop >= 3 ? 2 : 1;
    return Math.max(25, Math.round(this.state.prosperity * 2.2 * shopBonus));
  }

  claimDailyDividend() {
    if (this.state.dividendClaimedDay >= this.state.day) return 0;
    const amount = this.getDailyDividend();
    this.state.dividendClaimedDay = this.state.day;
    this.state.coins += amount;
    this.save(true);
    this.emit('change');
    return amount;
  }

  upgradeBuilding(buildingId) {
    const info = BUILDING_UPGRADES[buildingId];
    if (!info) return { ok: false, msg: '未知建筑' };
    const current = this.state.buildingLevels[buildingId] || 1;
    if (current >= info.maxLevel) return { ok: false, msg: '已升至满级' };
    const cost = info.costs[current];
    if (this.state.coins < cost) return { ok: false, msg: `金币不足（需要 ${cost} 金币）` };
    this.state.coins -= cost;
    this.state.buildingLevels[buildingId] = current + 1;
    this.state.prosperity += 20;
    this.addXp(50);
    this.save(true);
    this.emit('buildingUpgraded', { buildingId, level: current + 1 });
    return { ok: true, level: current + 1 };
  }
}

export const gameState = new GameStateManager();
