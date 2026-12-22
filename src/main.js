import './styles/main.css';
import { gameState } from './game/state.js';
import { TownEngine } from './game/engine.js';
import { TownUI } from './ui/hud.js';
import { CROPS, VILLAGER_GREETINGS } from './game/data.js';
import { VEHICLE_DEFS } from './game/vehicles.js';
import { sound } from './game/audio.js';

const container = document.getElementById('canvas-container');

let ui = null;
let lastBusTipTime = 0;

const engine = new TownEngine(container, gameState, {
  onTransition(text, midFn) {
    ui?.showTransition(text, midFn);
  },
  onLocationChange(locId, firstVisit) {
    ui?.updateLocation(locId, firstVisit);
    if (locId !== 'outdoor') {
      ui?.updateCameraButton('follow');
    }
  },
  onCameraModeChange(mode) {
    ui?.updateCameraButton(mode);
    ui?.showToast(mode === 'overview' ? '🔭 已切换【全景俯视视角】' : '👧 已切换【跟随棠棠视角】');
  },
  onPromptUpdate(promptData) {
    ui?.updatePrompt(promptData);
  },
  onVehicleBoardRequest(vehicleId) {
    const def = VEHICLE_DEFS[vehicleId];
    if (!def) return;
    if (!gameState.state.ownedVehicles.includes(vehicleId)) {
      ui?.openGarageModal();
      ui?.showToast(`${def.emoji} ${def.name} 需要先在车库解锁（🪙 ${def.cost}）哦！`);
      return;
    }
    sound.playHarvest();
    engine.boardVehicle(vehicleId, false);
  },
  onFerrisRideRequest() {
    const cost = 25;
    if (gameState.state.coins < cost) {
      ui?.showToast(`乘坐湖畔摩天轮需要 🪙 ${cost} 金币哦！先去收获农田或完成订单吧 🎡`);
      return;
    }
    gameState.state.coins -= cost;
    gameState.restoreStamina(35);
    gameState.state.prosperity += 3;
    gameState.addXp(35);
    sound.playLevelUp();
    ui?.showToast(`🎡 购票成功（-🪙${cost}）！欢迎乘坐湖畔摩天轮，高空俯瞰浪漫小镇！（体力+35 · 繁荣+3）`, 'gold');
    engine.startFerrisRide();
  },
  onVehicleChange(vehicleDef) {
    ui?.updateVehicleHUD(vehicleDef);
    if (vehicleDef) {
      if (vehicleDef.type === 'air') {
        ui?.showToast('🚁 已登上梦想观光直升机！按住 Space 升空俯瞰全镇，按 E/G 随时自由降落！', 'gold');
      } else if (vehicleDef.type === 'rail') {
        ui?.showToast('🚂 已登上蒸汽观光小火车！W/S 前进倒车 · A/D 或点【切换岔道】可开出小镇看大海！', 'gold');
      } else if (vehicleDef.type === 'crane') {
        ui?.showToast('🏗️ 已登上工地塔吊！A/D 旋转吊臂 · W/S 滑动小车 · Space/Shift 升降吊钩 · H 吊装赚金币与红砖！', 'gold');
      } else if (vehicleDef.type === 'ferris') {
        ui?.showToast('🎡 摩天轮缓缓升空！右键拖拽自由欣赏 360° 小镇风光，按 H 拍照、按 E 下车！', 'gold');
      } else {
        ui?.showToast(`已驾驶 ${vehicleDef.emoji} ${vehicleDef.name}！WASD 驾驶 · H 鸣笛/作业 · E 下车`, 'success');
      }
    }
  },
  onVehicleTelemetry(data) {
    ui?.updateVehicleTelemetry(data);
  },
  onVehicleToast(msg) {
    ui?.showToast(msg, 'success');
  },
  onVehicleHorn(vehicleDef, sirenOn) {
    const now = performance.now();
    if (vehicleDef.id === 'bicycle') {
      sound.playBell();
      ui?.showToast('🚲 叮铃铃——！路人纷纷向棠棠招手！');
    } else if (vehicleDef.id === 'police') {
      sound.playSiren();
      ui?.showToast(sirenOn ? '🚓 警灯爆闪已开启！小镇安全巡逻中！' : '🚓 警灯已关闭', 'success');
    } else if (vehicleDef.id === 'bus') {
      sound.playHorn();
      if (now - lastBusTipTime > 8000) {
        lastBusTipTime = now;
        gameState.state.coins += 18;
        gameState.emit('change');
        ui?.showToast('🚌 观光巴士鸣笛揽客成功！收到乘客车费 +🪙18！', 'gold');
      } else {
        ui?.showToast('🚌 嘟嘟——！阳光观光巴士经过广场！');
      }
    } else if (vehicleDef.type === 'rail') {
      sound.playTrainWhistle();
      ui?.showToast('🚂 呜——呜——！蒸汽小火车拉响汽笛，穿过小镇与跨海大桥！', 'gold');
    } else if (vehicleDef.type === 'ferris') {
      sound.playHarvest();
      ui?.showToast('📸 咔嚓！在高空摩天轮拍下了一张绝美小镇全景明信片！', 'gold');
    } else if (vehicleDef.type === 'crane') {
      sound.playConstructionWork();
      if (now - lastBusTipTime > 4000) {
        lastBusTipTime = now;
        gameState.state.coins += 45;
        gameState.state.materials.bricks = (gameState.state.materials.bricks || 0) + 1;
        gameState.addXp(25);
        ui?.showToast('🏗️ 塔吊精准吊装建材完成！奖励 +🪙45 · +🧱1红砖 · +⭐25！', 'gold');
      } else {
        ui?.showToast('🏗️ 塔吊吊钩稳稳悬停作业中！');
      }
    } else if (vehicleDef.id === 'excavator') {
      sound.playConstructionWork();
      if (now - lastBusTipTime > 4000) {
        lastBusTipTime = now;
        gameState.state.coins += 35;
        gameState.state.materials.bricks = (gameState.state.materials.bricks || 0) + 1;
        gameState.addXp(18);
        ui?.showToast('🚜 挖掘机挥舞液压铲斗挖出建材！奖励 +🪙35 · +🧱1红砖！', 'gold');
      } else {
        ui?.showToast('🚜 挖掘机液压臂挥舞作业中！');
      }
    } else if (vehicleDef.id === 'dumptruck') {
      sound.playConstructionWork();
      if (now - lastBusTipTime > 4000) {
        lastBusTipTime = now;
        gameState.state.coins += 40;
        gameState.state.materials.planks = (gameState.state.materials.planks || 0) + 1;
        gameState.addXp(20);
        ui?.showToast('🚚 翻斗卡车升斗卸下整车建材！奖励 +🪙40 · +🪵1木板！', 'gold');
      } else {
        ui?.showToast('🚚 翻斗卡车液压翻斗举升中！');
      }
    } else if (vehicleDef.id === 'roller') {
      sound.playHorn();
      if (now - lastBusTipTime > 4000) {
        lastBusTipTime = now;
        gameState.state.coins += 28;
        gameState.state.prosperity += 1;
        gameState.addXp(15);
        ui?.showToast('🚧 压路机把工地道路压得平平整整！奖励 +🪙28 · +🌸1繁荣度！', 'gold');
      } else {
        ui?.showToast('🚧 压路机大钢轮滚压作业中！');
      }
    } else if (vehicleDef.type === 'air') {
      sound.playBell();
      ui?.showToast('🚁 塔台收到！祝棠棠飞行愉快，穿过金色光环有奖励哦！');
    } else {
      sound.playHorn();
      ui?.showToast(`${vehicleDef.emoji} 嘀嘀——！`);
    }
  },
  onSkyRingPass() {
    gameState.state.coins += 60;
    gameState.state.prosperity += 4;
    gameState.state.stats.skyRings += 1;
    gameState.addXp(30);
    sound.playLevelUp();
    ui?.showToast('✨ 穿越空中金色光环！飞行特技奖励 +🪙60 · ⭐+30 · 🌸+4！', 'gold');
  },
  onChestOpen(chest) {
    if (gameState.state.openedChests.includes(chest.id)) return;
    gameState.state.openedChests.push(chest.id);
    gameState.state.coins += chest.coins;
    gameState.state.cash += chest.cash;
    gameState.state.prosperity += 6;
    gameState.state.stats.chestsOpened = gameState.state.openedChests.length;
    gameState.addXp(40);
    engine.spawnParticles(chest.x, 0.8, chest.z, 0xffd166, 24);
    engine.syncWorld();
    sound.playLevelUp();
    ui?.showToast(`🎁 开启神秘金色宝箱！获得 🪙${chest.coins} 金币 + 💵${chest.cash} 绿钞！`, 'gold');
  },
  onVillagerTalk(idx) {
    const v = VILLAGER_GREETINGS[idx] || VILLAGER_GREETINGS[0];
    sound.playHarvest();
    ui?.showToast(`${v.emoji} ${v.name}：「${v.line}」`, 'success');
  },
  onBarnInteract(barnId, x, z) {
    const b = gameState.state.barns[barnId];
    if (!b) return;
    if (b.state === 'ready') {
      const res = gameState.collectBarn(barnId);
      if (res) {
        engine.spawnParticles(x, 1.0, z, 0xffd166, 18);
        engine.syncWorld();
        sound.playHarvest();
        ui?.showToast(`牧场大丰收！收获 ${res.qty} 份 ${res.prod.emoji} ${res.prod.name}！`, 'gold');
      }
    } else if (b.state === 'idle') {
      const res = gameState.feedBarn(barnId);
      if (res.ok) {
        engine.spawnParticles(x, 0.8, z, 0x74c69d, 14);
        sound.playPlant();
        ui?.showToast('投喂饲料成功！动物们开心地吃起来啦 🐾', 'success');
      } else {
        ui?.showToast(res.msg);
      }
    } else {
      ui?.openBarnsModal();
    }
  },
  onPlotInteract(plotIndex, x, z) {
    const s = gameState.state;
    const plot = s.farmPlots[plotIndex];
    if (!plot) return;

    if (!plot.unlocked) {
      if (s.coins < plot.unlockCost) {
        ui.showToast(`金币不足！开垦这块土地需要 🪙 ${plot.unlockCost} 金币`);
        return;
      }
      s.coins -= plot.unlockCost;
      plot.unlocked = true;
      s.stats.plotsUnlocked += 1;
      s.prosperity += 6;
      s.population += 10;
      gameState.addXp(30);
      engine.spawnParticles(x, 0.5, z, 0xffd166, 16);
      engine.syncWorld();
      sound.playLevelUp();
      ui.showToast('🎉 新农田开垦成功！小镇繁荣度 +6 · 人口 +10', 'gold');
      return;
    }

    if (!plot.cropId) {
      const seedId = s.selectedSeed;
      const crop = CROPS[seedId];
      const isFree = crop.seedCost === 0;
      if (!isFree && (s.seeds[seedId] || 0) <= 0) {
        ui.showToast(`${crop.emoji} ${crop.name}种子用完了，去东侧商业街【暖暖杂货铺】进货吧！`);
        return;
      }
      if (!gameState.consumeStamina(3)) {
        ui.showToast('体力不足啦！去猫猫咖啡馆、诊所或回小屋恢复体力 ⚡');
        return;
      }
      if (!isFree) s.seeds[seedId] -= 1;
      plot.cropId = seedId;
      plot.progress = 0;
      plot.watered = false;
      plot.ready = false;
      s.stats.planted += 1;
      gameState.addXp(6);
      engine.spawnParticles(x, 0.4, z, 0x74c69d, 10);
      engine.syncWorld();
      sound.playPlant();
      ui.showToast(`种下了 ${crop.emoji} ${crop.name}！记得浇水加速生长哦 🌱`, 'success');
      return;
    }

    if (plot.ready) {
      const crop = CROPS[plot.cropId];
      s.harvest[crop.id] = (s.harvest[crop.id] || 0) + 1;
      s.stats.harvested += 1;
      let bonusMsg = '';
      if ((s.buildingLevels.farm || 1) >= 3) {
        const bonus = Math.round(crop.sellPrice * 0.15);
        s.coins += bonus;
        bonusMsg = `（满级农场补贴 +🪙${bonus}）`;
      }
      plot.cropId = null;
      plot.progress = 0;
      plot.watered = false;
      plot.ready = false;
      gameState.addXp(crop.xp);
      engine.spawnParticles(x, 0.8, z, crop.color, 18);
      engine.syncWorld();
      sound.playHarvest();
      ui.showToast(`丰收！获得 ${crop.emoji} ${crop.name} ×1 ⭐+${crop.xp}${bonusMsg}`, 'gold');
      return;
    }

    if (!plot.watered) {
      if (!gameState.consumeStamina(2)) {
        ui.showToast('体力不足啦！喝瓶果汁或去诊所休息一下 ⚡');
        return;
      }
      plot.watered = true;
      plot.progress = Math.min(0.95, plot.progress + 0.2);
      s.stats.watered += 1;
      gameState.addXp(5);
      engine.spawnParticles(x, 0.6, z, 0x4cc9f0, 14);
      engine.syncWorld();
      sound.playWater();
      ui.showToast('浇水成功！作物正在加速长大 💧', 'success');
      return;
    }

    if ((s.consumables.fertilizer || 0) > 0) {
      s.consumables.fertilizer -= 1;
      plot.progress = 1;
      plot.ready = true;
      engine.spawnParticles(x, 0.8, z, 0xffd166, 20);
      engine.syncWorld();
      sound.playLevelUp();
      ui.showToast('✨ 使用了神奇加速肥，作物瞬间成熟啦！', 'gold');
    } else {
      const crop = CROPS[plot.cropId];
      ui.showToast(`${crop.emoji} ${crop.name} 已经浇过水啦，再稍等一会儿就能收获！`);
    }
  },
  onInteriorAction(action) {
    if (action === 'heli_orders') ui.openHeliOrdersModal();
    else if (action === 'train_station') ui.openTrainStationModal();
    else if (action === 'shop_market') ui.openShopModal('buy');
    else if (action === 'shop_supplies') ui.openShopModal('supplies');
    else if (action === 'bakery_modal') ui.openBakeryModal();
    else if (action === 'cafe_modal') ui.openCafeModal();
    else if (action === 'pet_cat') {
      sound.playHarvest();
      gameState.restoreStamina(6);
      gameState.state.stats.cafeVisits += 1;
      gameState.emit('change');
      ui.showToast('🐱 橘猫布丁发出呼噜呼噜的声音～ 棠棠心情变好，体力 +6 ⚡', 'success');
    } else if (action === 'florist_modal') ui.openFloristModal();
    else if (action === 'library_modal') ui.openLibraryModal();
    else if (action === 'clinic_modal') ui.openClinicModal();
    else if (action === 'cinema_modal') ui.openCinemaModal();
    else if (action === 'aquarium_modal') ui.openAquariumModal();
    else if (action === 'gym_treadmill') ui.openGymModal('treadmill');
    else if (action === 'gym_dumbbells') ui.openGymModal('dumbbells');
    else if (action === 'gym_yoga') ui.openGymModal('yoga');
    else if (action === 'wardrobe') ui.openWardrobeModal();
    else if (action === 'bake') ui.openBakeModal();
    else if (action === 'sleep') ui.openSleepModal();
    else if (action === 'bubble_bath') {
      sound.playWater();
      gameState.restoreStamina(50);
      gameState.addXp(18);
      ui.showToast('🛁 在玫瑰泡泡浴缸舒舒服服泡了个热水澡！体力 +50⚡ · ⭐+18', 'gold');
    } else if (action === 'dollhouse_tea') {
      sound.playHarvest();
      gameState.restoreStamina(20);
      gameState.state.prosperity += 4;
      gameState.addXp(30);
      ui.showToast('🧸 和泰迪熊与草莓小兔举办了甜蜜下午茶派对！体力+20 · 繁荣+4 · ⭐+30', 'gold');
    } else if (action === 'piano') ui.openPianoModal();
    else if (action === 'mystery_box') ui.openMysteryBoxModal();
    else if (action === 'memory_game') ui.openMemoryGameModal();
    else if (action === 'trivia_game') ui.openTriviaModal();
    else if (action === 'townhall_manage') ui.openTownHallModal('upgrades');
    else if (action === 'townhall_decor') ui.openTownHallModal('decor');
  },
});

engine.setPaused(true);

ui = new TownUI(gameState, engine);
engine.start();

gameState.subscribe((state, event, payload) => {
  ui.renderHUD();
  if (event === 'levelUp') {
    sound.playLevelUp();
    ui.showToast(`🎊 恭喜棠棠升至 Lv.${payload.level}！人口 +25 · 梦想绿钞 +3 💵！`, 'gold');
  } else if (event === 'trainReturned') {
    sound.playLevelUp();
    ui.showToast(
      `🚂 梦想小火车返站啦！带回红砖×${payload.bricks} · 玻璃×${payload.glass} · 木板×${payload.planks}！`,
      'gold'
    );
  } else if (event === 'barnReady') {
    sound.playHarvest();
    ui.showToast('🐄 牧场动物产好新鲜牛奶/鸡蛋/羊毛啦，快去收获吧！', 'success');
  }
});
