/**
 * YOURCRAFT - Main Application Coordinator (ES6 Entry Point)
 * Developer: Wyzuk (https://github.com/wyzuk)
 */

import { soundSystem } from './audio/audio.js?v=52';
import { GameCamera } from './camera/camera.js?v=52';
import { InputController } from './controls/controls.js?v=52';
import { Physics } from './physics/physics.js?v=52';
import { Player } from './player/player.js?v=52';
import { WorldRenderer, runGlTest } from './render/renderer.js?v=52';
import { SkySystem } from './render/sky.js?v=52';
import { textureGenerator } from './render/textures.js?v=52';
import { UIController } from './ui/ui.js?v=52';
import { BLOCK_DATA, BLOCKS, CONFIG, ITEM_DATA } from './utils/config.js?v=52';
import { World } from './world/world.js?v=52';
import { EnglishLayer, itemLabel } from './english/english.js?v=52';
import { Village } from './village.js?v=52'; import { initBlueprint } from './blueprint.js?v=52';
import { initHouse, initHouseGuide} from './house.js?v=52';

// ?gltest=1: show WebGL diagnostics only; do not start the game.
if (new URLSearchParams(location.search).get('gltest') === '1') {
  const panel = document.createElement('pre');
  panel.id = 'gl-diagnostic';
  panel.textContent = runGlTest(document.getElementById('render-canvas'));
  panel.style.cssText = 'position:fixed;inset:16px;z-index:99999;overflow:auto;white-space:pre-wrap;word-break:break-word;background:#111;color:#fff;padding:16px;font:14px/1.5 monospace;border-radius:12px;margin:0';
  document.body.append(panel);
}

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('yc2.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
};

class Game {
  constructor() {
    this.state = 'home';
    this.settings = {
      sensitivity: 5,
      distance: matchMedia('(pointer:coarse)').matches ? 4 : 6,
      quality: matchMedia('(pointer:coarse)').matches ? 'Low' : 'Balanced',
      volume: 65,
      music: true,
      ...read('options', {}),
    };
    this.canvas = document.getElementById('render-canvas');
    this.seed = read('current', 'Sunlit Valley');
    this.worlds = read('worlds', []);
    this.actionCooldownMs = 220;
    this.lastMineTime = this.lastPlaceTime = 0;
    this.ui = new UIController(this);
    try { this.english = new EnglishLayer(this); } catch (e) { console.error(e); setTimeout(() => console.error('English error: ' + e.message), 800); }    try { this.village = new Village(this); } catch (e) { console.error(e); setTimeout(() => console.error('Village error: ' + e.message), 800); }
    try { initBlueprint(this); initHouse(this); initHouseGuide(this); } catch (e) { console.error(e); } this.controls = new InputController(this);
    this.applySettings();
    window.addEventListener('pagehide', () => this.save());
    setInterval(() => {
      if (this.state === 'playing') this.save();
    }, 10000);
  }

  store(key, value) {
    try {
      localStorage.setItem('yc2.' + key, JSON.stringify(value));
      return true;
    } catch {
      this.ui.toast('存档不可用，刷新后进度可能丢失');
      return false;
    }
  }

  save() {
    if (!this.world) return;
    const p = this.player;
    const state = {
      position: p.position.toArray(),
      yaw: this.camera.yaw,
      pitch: this.camera.pitch,
      slots: p.inventory.slots,
      slot: p.selectedSlot,
      creative: p.isCreative,
      flying: p.isFlying,
      time: this.sky.dayTime,
      edits: this.world.serialize(),
    };
    if (this.store('world.' + this.seed, state)) {
      this.worlds = [this.seed, ...this.worlds.filter((w) => w !== this.seed)];
      this.store('worlds', this.worlds);
      this.store('current', this.seed);
    }
  }

  applySettings() {
    const { volume, distance, quality } = this.settings;
    soundSystem.setVolume(volume / 100);
    if (this.world) this.world.renderDistance = distance;
    if (this.renderer && quality !== this.quality) {
      this.quality = quality;
      this.renderer.quality(quality);
    }
    this.store('options', this.settings);
    this.ui.audioState();
  }

  start(seed = this.seed) {
    if (this.starting) return; this.starting = true; if (!this.renderer || !this.sky) {
      try {
        if (!textureGenerator.solid) textureGenerator.generateAll();
        this.camera = new GameCamera();
        if (!this.renderer) this.renderer = new WorldRenderer(document.getElementById('render-canvas'), this.camera); this.canvas = document.getElementById('render-canvas');
        if (!this.sky) this.sky = new SkySystem(this.renderer.scene); if (!this.contextGuard) { this.contextGuard = true; this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.starting = false; this.ui.toast('WebGL 上下文已丢失，请重新加载页面再试'); }); window.addEventListener('pagehide', () => { try { /* Do not forceContextLoss on pagehide: Chromium bfcache restore would keep a dead context. */ } catch (err) {} }); }
      } catch (error) {
        console.error(error);
        this.starting = false; this.ui.toast('WebGL 启动失败: ' + (error && error.message ? error.message : error));
        return;
      }
    }
    if (!this.world || seed !== this.seed) {
      this.save();
      this.world?.dispose();
      this.seed = seed;
      const saved = read('world.' + seed, null);
      this.world = new World(this.renderer.scene, seed, saved?.edits);
      this.applySettings();
      this.player = new Player(this.camera, new Physics(this.world));
      const spawn = this.world.findSafeSpawn();
      this.camera.pitch = -0.24;
      this.camera.yaw = saved?.yaw ?? 0;
      this.sky.dayTime = saved?.time ?? 0.079;
      if (saved) {
        this.player.inventory.slots = saved.slots; this.player.inventory.normalize();
        this.player.selectedSlot = saved.slot;
        this.player.isCreative = false;
        this.player.isFlying = false;
      }
      this.player.spawn(...(saved?.position ?? [spawn.x, spawn.y, spawn.z]));
      this.world.update(this.player.position, true);
      this.save();
    }
    this.resume();
    this.ui.toast(
      matchMedia('(pointer:coarse)').matches
        ? '拖动屏幕转视角 · 左摇杆移动'
        : 'W A S D 移动 · E 背包 · Esc 暂停',
    );
  }

  portalTo(seed) {
    const slots = this.player ? this.player.inventory.slots.map((it) => (it ? { ...it } : null)) : null;
    const selected = this.player ? this.player.selectedSlot : 0;
    this.start(seed);
    if (slots && this.player) {
      this.player.inventory.slots = slots; this.player.inventory.normalize();
      this.player.selectedSlot = selected;
      this.ui.updateHotbar();
      this.save();
    }
  }

  resume() {
    this.ui.panel.close();
    this.state = 'playing'; this.starting = false; document.body.classList.remove('on-title'); if (this.player && this.player.inventory.normalize) this.player.inventory.normalize();
    document.querySelector('#home').hidden = true;
    document.querySelector('#hud').hidden = false;
    document.activeElement?.blur();
    this.ui.updateHotbar();
    try { cancelAnimationFrame(this.frame); } catch (e) {}
    try { const p = this.controls.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  select(index) {
    this.player.selectedSlot = (index + 9) % 9;
    this.ui.updateHotbar();
    const item = this.player.inventory.getSlot(this.player.selectedSlot);
    if (item) this.ui.toast(itemLabel(item.id) || BLOCK_DATA[item.id]?.name);
  }

  loop(now) {
    if (this.state !== 'playing') return;
    const dt = Math.min(0.08, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const p = this.player,
      pos = p.position;
    if (this.english?.isOpen || this.english?.overlayOpen) {
      this.renderer.render();
      this.frame = requestAnimationFrame((t) => this.loop(t));
      return;
    }
    p.update(dt, this.controls);
    if (pos.y < -5 || p.inLava) {
      const spawn = this.world.findSafeSpawn();
      p.spawn(spawn.x, spawn.y, spawn.z);
      p.inLava = false;
      this.world.update(pos, true);
    }
    this.world.update(pos);
    this.raycastTargetBlock();
    if (this.controls.keys.mine) this.mineTargetBlock();
    if (this.controls.keys.place) this.placeSelectedBlock();
    const underwater =
      this.world.getBlock(
        Math.floor(pos.x),
        Math.floor(pos.y + CONFIG.PLAYER_EYE_HEIGHT),
        Math.floor(pos.z),
      ) === BLOCKS.WATER;
    this.sky.update(dt, pos, this.world.renderDistance, underwater);
    this.world.updateTorch(pos);
    this.renderer.updateParticles(dt);
    this.renderer.render();
    this.ui.updateHUD();
    this.frame = requestAnimationFrame((t) => this.loop(t));
  }

  raycastTargetBlock() {
    this.camera.threeCamera.updateMatrixWorld();
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera.threeCamera);
    raycaster.far = CONFIG.REACH_DISTANCE;

    const origin = raycaster.ray.origin;
    const dir = raycaster.ray.direction;

    let currX = Math.floor(origin.x);
    let currY = Math.floor(origin.y);
    let currZ = Math.floor(origin.z);

    const stepX = dir.x >= 0 ? 1 : -1;
    const stepY = dir.y >= 0 ? 1 : -1;
    const stepZ = dir.z >= 0 ? 1 : -1;

    let tMaxX = (currX + (stepX > 0 ? 1 : 0) - origin.x) / dir.x;
    let tMaxY = (currY + (stepY > 0 ? 1 : 0) - origin.y) / dir.y;
    let tMaxZ = (currZ + (stepZ > 0 ? 1 : 0) - origin.z) / dir.z;

    const tDeltaX = Math.abs(1 / dir.x);
    const tDeltaY = Math.abs(1 / dir.y);
    const tDeltaZ = Math.abs(1 / dir.z);

    let distance = 0;
    let faceNormal = new THREE.Vector3();

    while (distance < CONFIG.REACH_DISTANCE) {
      const blockId = this.world.getBlock(currX, currY, currZ);
      const data = BLOCK_DATA[blockId];

      if (data && (data.solid || data.plant || blockId === BLOCKS.TORCH)) {
        this.targetBlock = new THREE.Vector3(currX, currY, currZ);
        this.targetFaceNormal = faceNormal;
        this.renderer.setTargetBlock(this.targetBlock);
        return;
      }

      if (tMaxX < tMaxY) {
        if (tMaxX < tMaxZ) {
          currX += stepX;
          distance = tMaxX;
          tMaxX += tDeltaX;
          faceNormal.set(-stepX, 0, 0);
        } else {
          currZ += stepZ;
          distance = tMaxZ;
          tMaxZ += tDeltaZ;
          faceNormal.set(0, 0, -stepZ);
        }
      } else {
        if (tMaxY < tMaxZ) {
          currY += stepY;
          distance = tMaxY;
          tMaxY += tDeltaY;
          faceNormal.set(0, -stepY, 0);
        } else {
          currZ += stepZ;
          distance = tMaxZ;
          tMaxZ += tDeltaZ;
          faceNormal.set(0, 0, -stepZ);
        }
      }
    }

    this.targetBlock = null;
    this.targetFaceNormal = null;
    this.renderer.setTargetBlock(null);
  }

  mineTargetBlock() {
    if (!this.targetBlock || this.english.isOpen) return;
    const now = performance.now();
    if (now - this.lastMineTime < this.actionCooldownMs) return;
    this.lastMineTime = now;
    const x = this.targetBlock.x, y = this.targetBlock.y, z = this.targetBlock.z;
    const blockId = this.world.getBlock(x, y, z);
    const data = BLOCK_DATA[blockId];
    if (!y || !blockId || !data || data.hardness < 0) return;
    const playerPlaced = this.world.isPlayerPlaced(x, y, z, blockId); if(this.seed==='Farm'&&window.__house&&window.__house.inDistrict&&window.__house.inDistrict(x,z)&&!window.__house.isStructure(x,y,z)&&!(playerPlaced&&y>25)){const now=performance.now();if(!this._landToast||now-this._landToast>1500){this._landToast=now;this.ui.toast('🏠 土地要爱护哦');}return;} if (!playerPlaced && this.seed === 'Farm' && ![BLOCKS.CHAIR, BLOCKS.TABLE, BLOCKS.LAMP, BLOCKS.BED, BLOCKS.BOOKSHELF, BLOCKS.APPLE, BLOCKS.CARROT, BLOCKS.PUMPKIN, BLOCKS.WHEAT,
      BLOCKS.TOMATO, BLOCKS.CORN, BLOCKS.FLOWER_RED, BLOCKS.FLOWER_YELLOW, BLOCKS.TALL_GRASS, 36, 37, 38, 39, 40].includes(blockId)) {
      this.ui.toast('🌻 农场要爱护哦，去菜地采摘吧');
      return;
    }
    // 点熔炉打开熔炼（建造模式下可挖掉）
    if (blockId === BLOCKS.FURNACE && !this.english.buildMode) {
      this.ui.furnace(x, y, z);
      return;
    }
    // 工具等级：徒手土木沙，木镐石头煤，石镐铁，铁镐金钻
    const reqTier = { [BLOCKS.STONE]: 1, [BLOCKS.COBBLESTONE]: 1, [BLOCKS.COAL_ORE]: 1,
      [BLOCKS.BRICKS]: 1, [BLOCKS.FURNACE]: 1, [BLOCKS.IRON_ORE]: 2,
      [BLOCKS.GOLD_ORE]: 3, [BLOCKS.DIAMOND_ORE]: 3 }[blockId] || 0;
    const held = this.player.inventory.getSlot(this.player.selectedSlot);
    const heldData = held ? ITEM_DATA[held.id] : null;
    const pickTier = heldData?.toolType === 'pickaxe' ? heldData.tier : 0;
    if (!playerPlaced && reqTier && pickTier < reqTier && !this.english.buildMode) {
      const need = ['', 'wooden pickaxe', 'stone pickaxe', 'iron pickaxe'][reqTier];
      const needCn = ['', '需要木镐', '需要石镐', '需要铁镐'][reqTier];
      this.english.showNeedTool(needCn, need);
      return;
    }
    // 硬度：要敲几下
    const speed = heldData && data.tool && heldData.toolType === data.tool
      ? heldData.speed / 2 : 1;
    const hits = this.english.buildMode ? 1
      : Math.max(1, Math.round((data.hardness * 1.4) / speed));
    const key = x + ',' + y + ',' + z;
    if (this.mineKey !== key) { this.mineKey = key; this.mineHits = 0; }
    this.mineHits++;
    soundSystem.playMine(blockId);
    this.english.showMineProgress(this.mineHits / hits);
    if (this.mineHits < hits) return;
    this.mineKey = null; this.mineHits = 0;
    this.english.showMineProgress(0);
    this.renderer.spawnBlockBreakParticles(x, y, z, blockId);
    this.world.setBlock(x, y, z, BLOCKS.AIR);
    const above = this.world.getBlock(x, y + 1, z);
    if (BLOCK_DATA[above].plant) this.world.setBlock(x, y + 1, z, BLOCKS.AIR);
    this.targetBlock = null;
    const farmCrop = [BLOCKS.CHAIR, BLOCKS.TABLE, BLOCKS.LAMP, BLOCKS.BED, BLOCKS.BOOKSHELF, BLOCKS.APPLE, BLOCKS.CARROT, BLOCKS.PUMPKIN, BLOCKS.WHEAT, BLOCKS.TOMATO, BLOCKS.CORN].includes(blockId);
    if ((!this.english.buildMode || farmCrop || playerPlaced) && data.drop) {
      const bonus = this.english.flashDropBonus(x, y, z);
      this.player.inventory.addItem(data.drop, 1 + bonus);
      if (bonus) this.ui.toast('✨ 双倍掉落！');
      this.ui.updateHotbar();
    } else this.english.flashDropBonus(x, y, z);
    this.english.questEvent('mine:' + blockId);
    this.english.onMined(blockId);
    if (this.seed === 'Farm' && [BLOCKS.APPLE, BLOCKS.CARROT, BLOCKS.WHEAT, BLOCKS.TOMATO, BLOCKS.CORN].includes(blockId)) {
      setTimeout(() => {
        if (this.seed === 'Farm' && !this.world.getBlock(x, y, z)) this.world.setBlock(x, y, z, blockId);
      }, 60000);
    }
  }

  placeSelectedBlock() {
    if (!this.targetBlock || !this.targetFaceNormal) return;
    const now = performance.now();
    if (now - this.lastPlaceTime < this.actionCooldownMs) return;
    this.lastPlaceTime = now;

    const activeSlot = this.player.inventory.getSlot(this.player.selectedSlot);
    if (!activeSlot || typeof activeSlot.id !== 'number' || activeSlot.id >= 306) return;

    const placeX = this.targetBlock.x + this.targetFaceNormal.x;
    const placeY = this.targetBlock.y + this.targetFaceNormal.y;
    const placeZ = this.targetBlock.z + this.targetFaceNormal.z;

    const halfW = CONFIG.PLAYER_WIDTH / 2;
    const playerMinX = this.player.position.x - halfW;
    const playerMaxX = this.player.position.x + halfW;
    const playerMinY = this.player.position.y;
    const playerMaxY = this.player.position.y + CONFIG.PLAYER_HEIGHT;
    const playerMinZ = this.player.position.z - halfW;
    const playerMaxZ = this.player.position.z + halfW;

    if (
      playerMaxX > placeX &&
      playerMinX < placeX + 1 &&
      playerMaxY > placeY &&
      playerMinY < placeY + 1 &&
      playerMaxZ > placeZ &&
      playerMinZ < placeZ + 1
    ) {
      return;
    }

    if (BLOCK_DATA[this.world.getBlock(placeX, placeY, placeZ)].solid) return;
    if (
      BLOCK_DATA[activeSlot.id].plant &&
      !BLOCK_DATA[this.world.getBlock(placeX, placeY - 1, placeZ)].solid
    )
      return;
    if (!this.world.setBlock(placeX, placeY, placeZ, activeSlot.id)) return;
    this.targetBlock = null;
    soundSystem.playPlace();

    if (!this.english.buildMode || (activeSlot.id >= 36 && activeSlot.id <= 40)) {
      this.player.inventory.removeItem(this.player.selectedSlot, 1);
      this.ui.updateHotbar();
    }
    this.english.onPlaced();
  }
}

window.game = new Game();
