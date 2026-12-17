import './styles/main.css';
import { gameState } from './game/state.js';
import { TownEngine } from './game/engine.js';
import { TownUI } from './ui/hud.js';
import { CROPS, VILLAGER_GREETINGS } from './game/data.js';
import { sound } from './game/audio.js';

const container = document.getElementById('canvas-container');

let ui = null;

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
    ui?.showToast(mode === 'overview' ? '🔭 已切换【梦想城镇全景俯视视角】' : '👧 已切换【跟随棠棠漫步视角】');
  },
  onPromptUpdate(promptData) {
    ui?.updatePrompt(promptData);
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
