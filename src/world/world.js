import { Chunk } from '../chunks/chunk.js?v=53';
import { biome } from '../terrain/biomes.js?v=53';
import { TerrainNoise } from '../terrain/noise.js?v=53';
import { BLOCKS as B,HOUSE_PLOTS, CONFIG } from '../utils/config.js?v=53';

const { CHUNK_SIZE: S, CHUNK_HEIGHT: H, WATER_LEVEL: W } = CONFIG;
export class World {
  constructor(scene, seed, changes = []) {
    this.scene = scene;
    this.seed = seed;
    this.noise = new TerrainNoise(seed);
    this.chunks = new Map();
    this.edits = new Map(changes.map(([key, blocks]) => [key, new Map(blocks)]));
    this.renderDistance = CONFIG.DEFAULT_RENDER_DISTANCE;
    this.queue = [];
    this.torch = new THREE.PointLight(0xffac54, 0, 10, 1.4);
    scene.add(this.torch);
  }

  updateTorch(pos) {
    let nearest = 100;
    this.torch.intensity = 0;
    const cx = Math.floor(pos.x / S),
      cz = Math.floor(pos.z / S);
    for (let x = cx - 1; x <= cx + 1; x++)
      for (let z = cz - 1; z <= cz + 1; z++) {
        const chunk = this.chunks.get(x + ',' + z);
        if (!chunk) continue;
        for (const source of chunk.lights) {
          const d = source.distanceToSquared(pos);
          if (d >= nearest) continue;
          nearest = d;
          this.torch.position.copy(source);
          this.torch.intensity = 1.8;
        }
      }
  }

  serialize() {
    return Array.from(this.edits, ([key, blocks]) => [key, [...blocks]]);
  }

  dispose() {
    for (const chunk of this.chunks.values()) {
      this.scene.remove(chunk.meshGroup);
      chunk.dispose();
    }
    this.chunks.clear();
    this.scene.remove(this.torch);
  }

  getBlock(x, y, z) {
    if (y < 0 || y >= H) return B.AIR;
    const cx = Math.floor(x / S),
      cz = Math.floor(z / S);
    return this.chunks.get(cx + ',' + cz)?.getBlock(x - cx * S, y, z - cz * S) ?? B.AIR;
  }

  isPlayerPlaced(x, y, z, id) { const cx = Math.floor(x / S), cz = Math.floor(z / S), chunk = this.chunks.get(cx + ',' + cz); return !!id && !!chunk && this.edits.get(cx + ',' + cz)?.get(chunk.getBlockIndex(x - cx * S, y, z - cz * S)) === id; } setBlock(x, y, z, id) {
    if (y <= 0 || y >= H) return false;
    const cx = Math.floor(x / S),
      cz = Math.floor(z / S),
      key = cx + ',' + cz;
    const chunk = this.chunks.get(key);
    if (!chunk) return false;
    const lx = x - cx * S,
      lz = z - cz * S;
    chunk.setBlock(lx, y, lz, id);
    if (!this.edits.has(key)) this.edits.set(key, new Map());
    this.edits.get(key).set(chunk.getBlockIndex(lx, y, lz), id);
    chunk.buildMesh();
    const rebuild = (a, b) => this.chunks.get(a + ',' + b)?.buildMesh();
    if (lx === 0) rebuild(cx - 1, cz);
    if (lx === S - 1) rebuild(cx + 1, cz);
    if (lz === 0) rebuild(cx, cz - 1);
    if (lz === S - 1) rebuild(cx, cz + 1);
    return true;
  }

  // Load a data-only border for face culling and ambient occlusion.
  ensure(cx, cz) {
    const key = cx + ',' + cz;
    if (!this.chunks.has(key)) this.chunks.set(key, this.generateChunk(cx, cz));
    return this.chunks.get(key);
  }

  update(pos, initial = false) {
    const cx = Math.floor(pos.x / S),
      cz = Math.floor(pos.z / S),
      r = this.renderDistance;
    const center = [cx, cz, r].join();
    if (center !== this.center) {
      this.center = center;
      this.queue = [];
      for (let dx = -r; dx <= r; dx++)
        for (let dz = -r; dz <= r; dz++) {
          const dist = Math.hypot(dx, dz);
          if (dist > r + 0.5) continue;
          const x = cx + dx,
            z = cz + dz;
          if (!this.chunks.get(x + ',' + z)?.meshGroup.parent) this.queue.push({ x, z, dist });
        }
      this.queue.sort((a, b) => a.dist - b.dist);
      for (const [key, chunk] of this.chunks) {
        const d = Math.hypot(cx - chunk.cx, cz - chunk.cz);
        if (d > r + 0.5 && chunk.meshGroup.parent) {
          this.scene.remove(chunk.meshGroup);
          chunk.dispose();
        }
        if (d > r + 2) this.chunks.delete(key);
      }
    }
    const end = performance.now() + 5;
    while (this.queue.length) {
      const { x, z } = this.queue.shift();
      for (let a = x - 1; a <= x + 1; a++) for (let b = z - 1; b <= z + 1; b++) this.ensure(a, b);
      const chunk = this.ensure(x, z);
      chunk.buildMesh();
      this.scene.add(chunk.meshGroup);
      if (initial ? this.queue[0]?.dist > 2.5 : performance.now() > end) break;
    }
  }

  biomeAt(x, z) {
    return biome(this.noise.getElevation(x, z), this.noise.getBiomeNoise(x, z));
  }

  generateChunk(cx, cz) {
    const chunk = new Chunk(cx, cz, this);
    const ox = cx * S,
      oz = cz * S,
      noise = this.noise;
    const trees = [];
    for (let x = -2; x < S + 2; x++)
      for (let z = -2; z < S + 2; z++) {
        const u = ox + x,
          v = oz + z;
        const farm = this.seed === 'Farm';
        const h = farm ? 24 : noise.getElevation(u, v),
          zone = farm ? { surface: B.GRASS, trees: 0 } : biome(h, noise.getBiomeNoise(u, v));
        const chance = noise.random(u, v);
        const tree = chance < zone.trees && (Math.abs(u) > 7 || v > 3 || v < -32);
        if (tree) trees.push([x, z, h + 1, noise.random(u, v, 77)]);
        if (x < 0 || x >= S || z < 0 || z >= S) continue;
        chunk.setBlock(x, 0, z, B.BEDROCK);
        for (let y = 1; y <= Math.max(W, h); y++) {
          let id;
          if (y > h) id = B.WATER;
          else if (y === h) id = zone.surface;
          else if (y >= h - 3) id = zone.surface === B.SAND ? B.SAND : B.DIRT;
          else if (y > 3 && noise.getCaveNoise(u, y, v) > 0.6) id = y <= 5 ? B.LAVA : B.AIR;
          else {
            const ore = noise.random(u, v, y);
            id =
              y < 12 && ore < 0.01
                ? B.DIAMOND_ORE
                : y < 20 && ore < 0.016
                  ? B.GOLD_ORE
                  : y < 30 && ore < 0.025
                    ? B.IRON_ORE
                    : ore < 0.04
                      ? B.COAL_ORE
                      : B.STONE;
          }
          chunk.setBlock(x, y, z, id);
        }
        if (farm && x >= 0 && x < S && z >= 0 && z < S) this.farmDecor(chunk, x, z, u, v);
        if (!tree && zone.trees && chance < 0.18 && (u || v)) {
          const pick = noise.random(u, v, 81);
          chunk.setBlock(
            x,
            h + 1,
            z,
            pick < 0.07 ? B.FLOWER_RED : pick < 0.14 ? B.FLOWER_YELLOW : B.TALL_GRASS,
          );
        }
      }
    for (const [x, z, y, t] of trees) {
      const pine = t > 0.56 || y > 32,
        trunk = pine ? 7 : 4 + Math.floor(4 * t);
      for (let j = 0; j < trunk; j++) chunk.setBlock(x, y + j, z, B.OAK_LOG);
      for (let j = pine ? -4 : -2; j <= (pine ? 1 : 0); j++) {
        const radius = pine ? [2, 1, 2, 1, 1, 0][j + 4] : j === 0 ? 1 : 2;
        for (let a = -radius; a <= radius; a++)
          for (let b = -radius; b <= radius; b++) {
            if (a * a + b * b > radius * radius + 1) continue;
            const top = y + trunk + j;
            if (!chunk.getBlock(x + a, top, z + b)) chunk.setBlock(x + a, top, z + b, B.LEAVES);
          }
      }
    }
    for (const [i, id] of this.edits.get(cx + ',' + cz) || []) chunk.blocks[i] = id;
    return chunk;
  }

  farmDecor(chunk, x, z, u, v) {
    const y = 25;
    const put = (id, dy = 0) => chunk.setBlock(x, y + dy, z, id);const _plot=HOUSE_PLOTS.find(p=>u>=p.x0&&u<=p.x1&&v>=p.z0&&v<=p.z1);if(_plot){const _b=u===_plot.x0||u===_plot.x1||v===_plot.z0||v===_plot.z1;put(_b?B.FENCE:B.GRASS,0);for(let dy=-1;dy>=-6;dy--)put(B.DIRT,dy);for(let dy=1;dy<=15;dy++)put(B.AIR,dy);return;}
    if (v > 24 && v < 56 && Math.abs(u) < 28) {
      const ground = (id) => chunk.setBlock(x, 24, z, id);
      if (v >= 38 && v <= 40) ground(B.GRAVEL);
      if (Math.abs(u) <= 1 && v <= 44) ground(B.GRAVEL);
      if (Math.abs(u) <= 4 && v >= 42 && v <= 47) ground(B.GRAVEL);
      const fd = Math.max(Math.abs(u), Math.abs(v - 44));
      if (fd === 2) put(B.COBBLESTONE);
      if (fd < 2) { ground(B.WATER); if (u === 0 && v === 44) { put(B.COBBLESTONE); put(B.COBBLESTONE, 1); put(B.TORCH, 2); } }
      if ((u === -6 || u === 6 || u === -18 || u === 18) && (v === 37 || v === 41)) { put(B.FENCE); put(B.TORCH, 1); }
      const houses = [[-20, 49, B.BRICKS, -1], [-11, 49, B.COBBLESTONE, -1], [11, 49, B.WOOD_PLANKS, -1], [20, 49, B.BRICKS, -1], [-14, 31, B.BRICKS, 1], [14, 31, B.WOOD_PLANKS, 1]];
      for (const [cx, cz, wall, front] of houses) {
        const du = u - cx, dv = v - cz;
        if (Math.abs(du) > 3 || Math.abs(dv) > 3) continue;
        ground(B.WOOD_PLANKS);
        const perim = Math.abs(du) === 3 || Math.abs(dv) === 3;
        const door = du === 0 && dv === front * 3;
        if (perim && !door) for (let dy = 0; dy < 3; dy++) put(dy === 1 && Math.abs(du) === 2 && dv === front * 3 ? B.GLASS : wall, dy);
        if (perim && door) put(wall, 2);
        put(B.WOOD_PLANKS, 3);
        if (Math.abs(du) <= 2 && Math.abs(dv) <= 2) put(B.WOOD_PLANKS, 4);
        if (Math.abs(du) <= 1 && dv === 0) put(B.WOOD_PLANKS, 5);
        if (!perim && du === -2 && dv === -2) { put(B.CRAFTING_TABLE); put(B.TORCH, 1); }
        return;
      }
      if (v >= 36) return;
    }
    if (Math.abs(u) <= 1 && v >= -20 && v <= 22) chunk.setBlock(x, 24, z, B.GRAVEL);
    const fence = (Math.abs(u) === 24 && Math.abs(v) <= 24) || (Math.abs(v) === 24 && Math.abs(u) <= 24);
    if (fence && !(v === 24 && Math.abs(u) <= 1)) { put(B.FENCE); return; }
    if (u >= -20 && u <= -5 && v >= -16 && v <= 8) {
      if ((v + 16) % 6 === 5) return;
      chunk.setBlock(x, 24, z, B.DIRT);
      const row = Math.floor((v + 16) / 6);
      put([B.CARROT, B.TOMATO, B.WHEAT, B.CORN][row] || B.CARROT);
      return;
    }
    if (u >= -20 && u <= -6 && v >= 12 && v <= 20 && u % 3 === 0 && v % 3 === 0) { put(B.PUMPKIN); return; }
    if (u >= 12 && u <= 20 && v >= 10 && v <= 18) { chunk.setBlock(x, 24, z, B.WATER); return; }
    if (u >= 8 && u <= 16 && v >= -18 && v <= -10) {
      const wall = u === 8 || u === 16 || v === -18 || v === -10;
      if (wall && !(v === -10 && u >= 11 && u <= 12)) { put(B.BRICKS); put(B.BRICKS, 1); put(B.BRICKS, 2); }
      if (u >= 7 && u <= 17 && v >= -19 && v <= -9) put(B.WOOD_PLANKS, 3);
      return;
    }
    for (const [tx, tz] of [[10, -2], [16, 4], [6, 8], [18, -6], [-8, -20]]) {
      const dx = u - tx, dz = v - tz;
      if (dx === 0 && dz === 0) { for (let j = 0; j < 4; j++) put(B.OAK_LOG, j); return; }
      if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2 && dx * dx + dz * dz <= 5) {
        put(B.LEAVES, 4); put(B.LEAVES, 5);
        if ((Math.abs(dx) === 2 || Math.abs(dz) === 2) && (u + v) % 2 === 0) put(B.APPLE, 3);
        return;
      }
    }
    const r = this.noise.random(u, v, 99);
    if (Math.abs(u) < 23 && Math.abs(v) < 23 && r < 0.06)
      put(r < 0.02 ? B.FLOWER_RED : r < 0.04 ? B.FLOWER_YELLOW : B.TALL_GRASS);
  }

  findSafeSpawn() {
    this.ensure(0, 0);
    for (let y = H - 3; y > 0; y--) {
      if (this.getBlock(0, y, 0)) return { x: 0.5, y: y + 1, z: 0.5 };
    }
    return { x: 0.5, y: 32, z: 0.5 };
  }
}
