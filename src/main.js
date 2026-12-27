/**
 * YOURCRAFT - Main Application Coordinator (ES6 Entry Point)
 * Developer: Wyzuk (https://github.com/wyzuk)
 */

import { soundSystem } from './audio/audio.js';
import { GameCamera } from './camera/camera.js';
import { InputController } from './controls/controls.js';
import { Physics } from './physics/physics.js';
import { Player } from './player/player.js';
import { WorldRenderer } from './render/renderer.js';
import { SkySystem } from './render/sky.js';
import { textureGenerator } from './render/textures.js';
import { UIController } from './ui/ui.js';
import { BLOCK_DATA, BLOCKS, CONFIG } from './utils/config.js';
import { World } from './world/world.js';

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('yc.' + key)) ?? fallback;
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
    this.controls = new InputController(this);
    this.applySettings();
    window.addEventListener('pagehide', () => this.save());
    setInterval(() => {
      if (this.state === 'playing') this.save();
    }, 10000);
  }

  store(key, value) {
    try {
      localStorage.setItem('yc.' + key, JSON.stringify(value));
      return true;
    } catch {
      this.ui.toast('Storage unavailable. Changes may be lost on reload.');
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
    if (!this.renderer) {
      try {
        textureGenerator.generateAll();
        this.camera = new GameCamera();
        this.renderer = new WorldRenderer(this.canvas, this.camera);
        this.sky = new SkySystem(this.renderer.scene);
      } catch (error) {
        console.error(error);
        this.ui.toast('WebGL could not start. Check browser hardware acceleration.');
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
      this.camera.pitch = saved?.pitch ?? -0.24;
      this.camera.yaw = saved?.yaw ?? 0;
      this.sky.dayTime = saved?.time ?? 0.079;
      if (saved) {
        this.player.inventory.slots = saved.slots;
        this.player.selectedSlot = saved.slot;
        this.player.isCreative = saved.creative;
        this.player.isFlying = saved.flying;
      }
      this.player.spawn(...(saved?.position ?? [spawn.x, spawn.y, spawn.z]));
      this.world.update(this.player.position, true);
      this.save();
    }
    this.resume();
    this.ui.toast(
      matchMedia('(pointer:coarse)').matches
        ? 'Drag to look · Double-tap ↑ to fly'
        : 'WASD to move · E inventory · Esc pause',
    );
  }

  resume() {
    this.ui.panel.close();
    this.state = 'playing';
    document.querySelector('#home').hidden = true;
    document.querySelector('#hud').hidden = false;
    document.activeElement?.blur();
    this.ui.updateHotbar();
    this.controls.requestPointerLock();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  select(index) {
    this.player.selectedSlot = (index + 9) % 9;
    this.ui.updateHotbar();
    const item = this.player.inventory.getSlot(this.player.selectedSlot);
    if (item) this.ui.toast(BLOCK_DATA[item.id].name);
  }
  toggleMode() {
    const p = this.player;
    p.isCreative = !p.isCreative;
    if (!p.isCreative) p.isFlying = false;
    this.ui.updateHotbar();
    this.ui.toast(p.isCreative ? 'Creative · Unlimited blocks' : 'Gather · Mine blocks to build');
  }
  toggleFlight() {
    if (!this.player.isCreative) return;
    this.player.isFlying = !this.player.isFlying;
    this.ui.toast(this.player.isFlying ? 'Flying · Space up · Shift down' : 'Walking');
  }

  loop(now) {
    if (this.state !== 'playing') return;
    const dt = Math.min(0.08, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const p = this.player,
      pos = p.position;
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
    if (!this.targetBlock) return;
    const now = performance.now();
    if (now - this.lastMineTime < this.actionCooldownMs) return;
    this.lastMineTime = now;

    const x = this.targetBlock.x;
    const y = this.targetBlock.y;
    const z = this.targetBlock.z;

    const blockId = this.world.getBlock(x, y, z);
    const data = BLOCK_DATA[blockId];

    if (!y || !blockId || !data || data.hardness < 0) return;

    this.renderer.spawnBlockBreakParticles(x, y, z, blockId);
    soundSystem.playMine(blockId);

    this.world.setBlock(x, y, z, BLOCKS.AIR);
    const above = this.world.getBlock(x, y + 1, z);
    if (BLOCK_DATA[above].plant) this.world.setBlock(x, y + 1, z, BLOCKS.AIR);
    this.targetBlock = null;

    if (!this.player.isCreative && data.drop) {
      this.player.inventory.addItem(data.drop, 1);
      this.ui.updateHotbar();
    }
  }

  placeSelectedBlock() {
    if (!this.targetBlock || !this.targetFaceNormal) return;
    const now = performance.now();
    if (now - this.lastPlaceTime < this.actionCooldownMs) return;
    this.lastPlaceTime = now;

    const activeSlot = this.player.inventory.getSlot(this.player.selectedSlot);
    if (!activeSlot || typeof activeSlot.id !== 'number') return;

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

    if (!this.player.isCreative) {
      this.player.inventory.removeItem(this.player.selectedSlot, 1);
      this.ui.updateHotbar();
    }
  }
}

window.game = new Game();
