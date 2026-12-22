import { CROPS, QUESTS, BUILDING_UPGRADES, BARNS, RECIPES, ANIMAL_PRODUCTS, ORDER_CUSTOMERS } from './data.js';

const SAVE_KEY = 'tangtang_town_save_v3';

function createInitialPlots() {
  const plots = [];
  for (let i = 0; i < 16; i++) {
    plots.push({
      id: i,
      unlocked: i < 8,
      unlockCost: 75 + Math.max(0, i - 8) * 40,
      cropId: i < 2 ? 'wheat' : i === 2 ? 'strawberry' : null,
      progress: i < 2 ? 1 : i === 2 ? 0.5 : 0,
      watered: i === 2,
      ready: i < 2,
    });
  }
  return plots;
}

function createInitialBarns() {
  return {
    cow: { state: 'ready', progress: 1 }, // Start with 1 ready so player can immediately try collecting!
    chicken: { state: 'idle', progress: 0 },
    sheep: { state: 'idle', progress: 0 },
  };
}

export function getItemInfo(itemId) {
  if (CROPS[itemId]) return { ...CROPS[itemId], bucket: 'harvest' };
  if (ANIMAL_PRODUCTS[itemId]) return { ...ANIMAL_PRODUCTS[itemId], bucket: 'animal' };
  if (RECIPES[itemId]) return { ...RECIPES[itemId], bucket: 'baked' };
  return null;
}

function generateHelicopterOrder(level = 1) {
  const pool = ['wheat', 'corn', 'strawberry', 'carrot', 'milk', 'egg', 'bread'];
  if (level >= 2) pool.push('sunflower', 'cream', 'cheese', 'strawberry_cake', 'wool');
  if (level >= 3) pool.push('blueberry', 'pumpkin', 'wool_scarf', 'sunflower_bouquet');

  const numItems = Math.random() < 0.55 ? 2 : 1;
  const chosen = [];
  const used = new Set();
  let baseVal = 0;
  for (let i = 0; i < numItems; i++) {
    const id = pool[Math.floor(Math.random() * pool.length)];
    if (used.has(id)) continue;
    used.add(id);
    const info = getItemInfo(id);
    const qty = id === 'wheat' || id === 'corn' ? 2 : 1;
    chosen.push({ itemId: id, qty });
    baseVal += (info?.sellPrice || 30) * qty;
  }

  const cust = ORDER_CUSTOMERS[Math.floor(Math.random() * ORDER_CUSTOMERS.length)];
  return {
    id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    customerName: cust.name,
    customerEmoji: cust.emoji,
    quote: cust.quote,
    items: chosen,
    rewardCoins: Math.round(baseVal * 1.45) + 35,
    rewardXp: Math.round(baseVal * 0.45) + 25,
    rewardCash: Math.random() < 0.35 ? 1 : 0,
  };
}

function generateTrainCars(level = 1) {
  const pool = ['wheat', 'corn', 'strawberry', 'milk', 'egg', 'bread'];
  if (level >= 2) pool.push('carrot', 'cream', 'strawberry_cake');
  const cars = [];
  for (let i = 0; i < 3; i++) {
    const id = pool[Math.floor(Math.random() * pool.length)];
    const qty = id === 'wheat' ? 3 : id === 'corn' || id === 'strawberry' ? 2 : 1;
    cars.push({ itemId: id, qty, filled: false });
  }
  return cars;
}

function pickDailyHotCrop() {
  const keys = Object.keys(CROPS);
  return keys[Math.floor(Math.random() * keys.length)];
}

export function createDefaultState() {
  return {
    day: 1,
    timeOfDay: 9.0,
    coins: 260,
    cash: 12, // Township green T-Cash!
    population: 120,
    level: 1,
    xp: 0,
    xpToNext: 100,
    stamina: 110,
    maxStamina: 110,
    fitnessLevel: 1,
    fitnessXp: 0,
    fitnessXpToNext: 80,
    prosperity: 20,
    selectedSeed: 'wheat',
    outfit: 'strawberry',
    ownedOutfits: ['strawberry'],
    ownedVehicles: ['bicycle', 'car', 'helicopter', 'train', 'excavator', 'dumptruck', 'roller'],
    activePet: 'orange_cat',
    ownedPets: ['none', 'orange_cat'],
    weatherMode: 'auto', // 'auto' | 'sunny' | 'sakura' | 'sunset' | 'night'
    openedChests: [],
    wheelSpinDay: 0,
    dailyHotCrop: 'strawberry',
    dividendClaimedDay: 0,
    booksRead: [],
    roomsVisited: [],
    materials: {
      bricks: 2,
      glass: 2,
      planks: 2,
    },
    seeds: {
      wheat: 99,
      corn: 4,
      strawberry: 4,
      carrot: 3,
      sunflower: 2,
      blueberry: 0,
      pumpkin: 0,
      tulip: 0,
    },
    harvest: {
      wheat: 4,
      corn: 2,
      strawberry: 2,
      carrot: 1,
      sunflower: 0,
      blueberry: 0,
      pumpkin: 0,
      tulip: 0,
    },
    animal: {
      milk: 2,
      egg: 2,
      wool: 0,
    },
    baked: {
      bread: 1,
      cream: 0,
      cheese: 0,
      strawberry_cake: 0,
      blueberry_jam: 0,
      pumpkin_pie: 0,
      wool_scarf: 0,
      sunflower_bouquet: 0,
      tulip_giftbox: 0,
    },
    fish: {
      carp: 0,
      trout: 0,
      koi: 0,
      pearl_shell: 0,
    },
    consumables: {
      juice: 2,
      fertilizer: 2,
      tonic: 0,
    },
    farmPlots: createInitialPlots(),
    barns: createInitialBarns(),
    craftQueue: [], // [{ id, recipeId, progress, ready }]
    heliOrders: [
      generateHelicopterOrder(1),
      generateHelicopterOrder(1),
      generateHelicopterOrder(1),
      generateHelicopterOrder(1),
    ],
    train: {
      status: 'waiting', // 'waiting' | 'away'
      returnTimer: 0,
      cars: generateTrainCars(1),
    },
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
      plotsUnlocked: 8,
      decorationsBuilt: 0,
      fishCaught: 0,
      cafeVisits: 0,
      booksRead: 0,
      moviesWatched: 0,
      roomsVisitedCount: 0,
      animalsHarvested: 0,
      heliOrders: 0,
      trainsSent: 0,
      skyRings: 0,
      chestsOpened: 0,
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
      return {
        ...base,
        ...parsed,
        seeds: { ...base.seeds, ...(parsed.seeds || {}), wheat: 99 },
        harvest: { ...base.harvest, ...(parsed.harvest || {}) },
        animal: { ...base.animal, ...(parsed.animal || {}) },
        baked: { ...base.baked, ...(parsed.baked || {}) },
        fish: { ...base.fish, ...(parsed.fish || {}) },
        materials: { ...base.materials, ...(parsed.materials || {}) },
        consumables: { ...base.consumables, ...(parsed.consumables || {}) },
        barns: { ...base.barns, ...(parsed.barns || {}) },
        buildingLevels: { ...base.buildingLevels, ...(parsed.buildingLevels || {}) },
        decorations: { ...base.decorations, ...(parsed.decorations || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
        booksRead: Array.isArray(parsed.booksRead) ? parsed.booksRead : [],
        roomsVisited: Array.isArray(parsed.roomsVisited) ? parsed.roomsVisited : [],
        ownedVehicles: Array.isArray(parsed.ownedVehicles)
          ? Array.from(new Set([...parsed.ownedVehicles, 'train', 'excavator', 'dumptruck', 'roller']))
          : base.ownedVehicles,
        ownedPets: Array.isArray(parsed.ownedPets) ? parsed.ownedPets : base.ownedPets,
        openedChests: Array.isArray(parsed.openedChests) ? parsed.openedChests : [],
        craftQueue: Array.isArray(parsed.craftQueue) ? parsed.craftQueue : [],
        heliOrders: Array.isArray(parsed.heliOrders) && parsed.heliOrders.length > 0 ? parsed.heliOrders : base.heliOrders,
        train: parsed.train && Array.isArray(parsed.train.cars) ? parsed.train : base.train,
        farmPlots: Array.isArray(parsed.farmPlots) && parsed.farmPlots.length === 16 ? parsed.farmPlots : base.farmPlots,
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

  applyCloudState(parsed) {
    if (!parsed || typeof parsed !== 'object') return false;
    const base = createDefaultState();
    this.state = {
      ...base,
      ...parsed,
      seeds: { ...base.seeds, ...(parsed.seeds || {}), wheat: 99 },
      harvest: { ...base.harvest, ...(parsed.harvest || {}) },
      animal: { ...base.animal, ...(parsed.animal || {}) },
      baked: { ...base.baked, ...(parsed.baked || {}) },
      fish: { ...base.fish, ...(parsed.fish || {}) },
      materials: { ...base.materials, ...(parsed.materials || {}) },
      consumables: { ...base.consumables, ...(parsed.consumables || {}) },
      barns: { ...base.barns, ...(parsed.barns || {}) },
      buildingLevels: { ...base.buildingLevels, ...(parsed.buildingLevels || {}) },
      decorations: { ...base.decorations, ...(parsed.decorations || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}) },
      booksRead: Array.isArray(parsed.booksRead) ? parsed.booksRead : [],
      roomsVisited: Array.isArray(parsed.roomsVisited) ? parsed.roomsVisited : [],
      ownedVehicles: Array.isArray(parsed.ownedVehicles) ? parsed.ownedVehicles : base.ownedVehicles,
      ownedPets: Array.isArray(parsed.ownedPets) ? parsed.ownedPets : base.ownedPets,
      openedChests: Array.isArray(parsed.openedChests) ? parsed.openedChests : [],
      heliOrders: Array.isArray(parsed.heliOrders) && parsed.heliOrders.length > 0 ? parsed.heliOrders : base.heliOrders,
      train: parsed.train && Array.isArray(parsed.train.cars) ? parsed.train : base.train,
      farmPlots: Array.isArray(parsed.farmPlots) && parsed.farmPlots.length === 16 ? parsed.farmPlots : base.farmPlots,
    };
    this.save(true);
    this.emit('cloudLoaded');
    return true;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event = 'change', payload = null) {
    this.listeners.forEach((fn) => fn(this.state, event, payload));
    this.save();
  }

  getItemCount(itemId) {
    const info = getItemInfo(itemId);
    if (!info) return 0;
    return this.state[info.bucket]?.[itemId] || 0;
  }

  consumeItem(itemId, qty) {
    const info = getItemInfo(itemId);
    if (!info) return false;
    if ((this.state[info.bucket][itemId] || 0) < qty) return false;
    this.state[info.bucket][itemId] -= qty;
    return true;
  }

  canFulfillOrder(order) {
    return order.items.every((req) => this.getItemCount(req.itemId) >= req.qty);
  }

  getReadyHeliOrderCount() {
    return this.state.heliOrders.filter((o) => this.canFulfillOrder(o)).length;
  }

  fulfillHeliOrder(orderId) {
    const idx = this.state.heliOrders.findIndex((o) => o.id === orderId);
    if (idx === -1) return null;
    const order = this.state.heliOrders[idx];
    if (!this.canFulfillOrder(order)) return null;

    order.items.forEach((req) => this.consumeItem(req.itemId, req.qty));
    const mult = this.getShopSellMultiplier('order');
    const finalCoins = Math.round(order.rewardCoins * mult);
    this.state.coins += finalCoins;
    this.state.cash += order.rewardCash;
    this.state.stats.heliOrders += 1;
    this.state.stats.sold += order.items.length;
    this.state.population += 4;
    this.state.heliOrders[idx] = generateHelicopterOrder(this.state.level);
    this.addXp(order.rewardXp);
    this.save(true);
    this.emit('heliDispatched', { coins: finalCoins, xp: order.rewardXp, cash: order.rewardCash });
    return { coins: finalCoins, xp: order.rewardXp, cash: order.rewardCash };
  }

  refreshHeliOrder(orderId) {
    const idx = this.state.heliOrders.findIndex((o) => o.id === orderId);
    if (idx === -1) return;
    this.state.heliOrders[idx] = generateHelicopterOrder(this.state.level);
    this.emit('change');
  }

  fillTrainCar(carIdx) {
    const t = this.state.train;
    if (t.status !== 'waiting') return false;
    const car = t.cars[carIdx];
    if (!car || car.filled) return false;
    if (!this.consumeItem(car.itemId, car.qty)) return false;
    car.filled = true;
    this.state.coins += 30;
    this.addXp(20);
    this.emit('change');
    return true;
  }

  sendTrain() {
    const t = this.state.train;
    if (t.status !== 'waiting' || !t.cars.every((c) => c.filled)) return false;
    t.status = 'away';
    t.returnTimer = 22; // 22 seconds round-trip so it feels lively!
    this.state.stats.trainsSent += 1;
    this.state.coins += 120;
    this.state.population += 12;
    this.addXp(55);
    this.save(true);
    this.emit('trainDeparted');
    return true;
  }

  feedBarn(barnId) {
    const def = BARNS[barnId];
    const b = this.state.barns[barnId];
    if (!def || !b || b.state !== 'idle') return { ok: false, msg: '牧场正在生产中' };
    if (this.getItemCount(def.feedItem) < def.feedQty) {
      const fInfo = CROPS[def.feedItem];
      return { ok: false, msg: `需要 ${def.feedQty} 份 ${fInfo.emoji}${fInfo.name} 作为饲料！` };
    }
    this.consumeItem(def.feedItem, def.feedQty);
    b.state = 'producing';
    b.progress = 0;
    this.emit('change');
    return { ok: true };
  }

  collectBarn(barnId) {
    const def = BARNS[barnId];
    const b = this.state.barns[barnId];
    if (!def || !b || b.state !== 'ready') return null;
    this.state.animal[def.productId] = (this.state.animal[def.productId] || 0) + def.yieldQty;
    this.state.stats.animalsHarvested += 1;
    b.state = 'idle';
    b.progress = 0;
    const prod = ANIMAL_PRODUCTS[def.productId];
    this.addXp(prod.xp);
    this.emit('change');
    return { prod, qty: def.yieldQty };
  }

  recordRoomVisit(roomId) {
    if (!this.state.roomsVisited.includes(roomId)) {
      this.state.roomsVisited.push(roomId);
      this.state.stats.roomsVisitedCount = this.state.roomsVisited.length;
      this.state.prosperity += 3;
      this.state.population += 8;
      this.emit('change');
      return true;
    }
    return false;
  }

  tickSimulation(dt) {
    // 1. Time of day
    this.state.timeOfDay += dt * 0.035;
    if (this.state.timeOfDay > 21.8) this.state.timeOfDay = 21.8;

    // 2. Crops
    const farmMult = this.getFarmSpeedMultiplier();
    let worldVisualChanged = false;
    for (const plot of this.state.farmPlots) {
      if (plot.cropId && !plot.ready) {
        const crop = CROPS[plot.cropId];
        if (!crop) continue;
        const waterMult = plot.watered ? 1.75 : 1.0;
        const prevStage = Math.floor(plot.progress * 3);
        plot.progress = Math.min(1, plot.progress + (dt * farmMult * waterMult) / crop.growTime);
        if (plot.progress >= 1) {
          plot.ready = true;
          worldVisualChanged = true;
        } else if (Math.floor(plot.progress * 3) !== prevStage) {
          worldVisualChanged = true;
        }
      }
    }

    // 3. Livestock Barns
    Object.keys(BARNS).forEach((id) => {
      const b = this.state.barns[id];
      if (b && b.state === 'producing') {
        b.progress = Math.min(1, b.progress + dt / BARNS[id].produceTime);
        if (b.progress >= 1) {
          b.state = 'ready';
          worldVisualChanged = true;
          this.emit('barnReady', id);
        }
      }
    });

    // 4. Train return timer
    const t = this.state.train;
    if (t.status === 'away') {
      t.returnTimer -= dt;
      if (t.returnTimer <= 0) {
        t.status = 'waiting';
        t.returnTimer = 0;
        t.cars = generateTrainCars(this.state.level);
        const bricks = 1 + Math.floor(Math.random() * 2);
        const glass = 1 + Math.floor(Math.random() * 2);
        const planks = 1 + Math.floor(Math.random() * 2);
        this.state.materials.bricks += bricks;
        this.state.materials.glass += glass;
        this.state.materials.planks += planks;
        this.emit('trainReturned', { bricks, glass, planks });
      }
    }

    return worldVisualChanged;
  }

  getFormattedTime() {
    const h = Math.floor(this.state.timeOfDay);
    const m = Math.floor((this.state.timeOfDay - h) * 60);
    const period = h < 11 ? '清晨' : h < 14 ? '正午' : h < 17 ? '午后' : h < 19.5 ? '傍晚' : '夜晚';
    return `${period} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  getWalkSpeed() {
    const bookBonus = this.state.booksRead.includes('book_fitness') ? 0.9 : 0;
    return 7.8 + (this.state.fitnessLevel - 1) * 0.5 + bookBonus;
  }

  getFarmSpeedMultiplier() {
    const lvl = this.state.buildingLevels.farm || 1;
    let mult = lvl === 3 ? 1.55 : lvl === 2 ? 1.25 : 1.0;
    if (this.state.booksRead.includes('book_farm')) mult += 0.2;
    return mult;
  }

  getShopSellMultiplier(itemId, extraBonus = 0) {
    let mult = 1.0 + extraBonus;
    const lvl = this.state.buildingLevels.shop || 1;
    if (lvl === 2) mult += 0.15;
    if (lvl === 3) mult += 0.35;
    if (this.state.booksRead.includes('book_trade')) mult += 0.15;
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
      this.state.prosperity += 12;
      this.state.population += 25;
      this.state.cash += 3;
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
    this.state.timeOfDay = 8.0;
    this.state.stamina = this.state.maxStamina;
    this.state.dailyHotCrop = pickDailyHotCrop();
    for (const plot of this.state.farmPlots) {
      if (plot.cropId && !plot.ready) {
        plot.progress = Math.min(1, plot.progress + 0.65);
        if (plot.progress >= 1) plot.ready = true;
      }
    }
    Object.keys(BARNS).forEach((id) => {
      if (this.state.barns[id].state === 'producing') {
        this.state.barns[id].state = 'ready';
        this.state.barns[id].progress = 1;
      }
    });
    this.save(true);
    this.emit('newDay', { day: this.state.day, hotCrop: this.state.dailyHotCrop });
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
    this.state.population += 15;
    this.addXp(quest.rewardXp);
    this.save(true);
    this.emit('questClaimed', quest);
    return true;
  }

  getDailyDividend() {
    const shopBonus = this.state.buildingLevels.shop >= 3 ? 2 : 1;
    return Math.max(35, Math.round((this.state.prosperity * 2.2 + this.state.population * 0.35) * shopBonus));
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
    this.state.population += 30;
    this.addXp(50);
    this.save(true);
    this.emit('buildingUpgraded', { buildingId, level: current + 1 });
    return { ok: true, level: current + 1 };
  }
}

export const gameState = new GameStateManager();
