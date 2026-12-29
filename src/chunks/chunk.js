import { textureGenerator as textures } from '../render/textures.js?v=29';
import { BLOCK_DATA, BLOCKS as B, CONFIG } from '../utils/config.js?v=29';

const { CHUNK_SIZE: S, CHUNK_HEIGHT: H } = CONFIG;
const faces = [
  [
    [1, 0, 0],
    [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
  ],
  [
    [-1, 0, 0],
    [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
  ],
  [
    [0, 1, 0],
    [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  [
    [0, -1, 0],
    [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  ],
  [
    [0, 0, 1],
    [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  ],
  [
    [0, 0, -1],
    [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  ],
  [
    [0, 1, 0],
    [
      [0, 0, 0],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 0],
    ],
  ],
  [
    [0, 1, 0],
    [
      [1, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [1, 1, 0],
    ],
  ],
];

class Batch {
  positions = [];
  normals = [];
  colors = [];
  uv = [];
  indices = [];
  quad(face, x, y, z, id, solid) {
    const [[dx, dy, dz], corners] = faces[face];
    const start = this.positions.length / 3;
    const tile = textures.tileFor(id, face);
    const u = ((tile % 8) * 32 + 8) / 256,
      v = 1 - (Math.floor(tile / 8) * 32 + 24) / 256,
      s = 1 / 16;
    this.uv.push(u, v, u + s, v, u + s, v + s, u, v + s);
    for (const [a, b, c] of corners) {
      if (face >= 6) this.positions.push(x + 0.13 + a * 0.74, y + b * 0.81, z + 0.13 + c * 0.74);
      else this.positions.push(x + a, y + b - (id === B.WATER ? 0.13 * b : 0), z + c);
      this.normals.push(dx, dy, dz);
      let light = 1;
      if (face < 6 && id !== B.WATER && id !== B.LAVA) {
        const i = x + dx,
          j = y + dy,
          k = z + dz;
        const m = dx ? 0 : a * 2 - 1,
          n = dy ? 0 : b * 2 - 1,
          o = dz ? 0 : c * 2 - 1;
        const side1 = dx ? solid(i, j + n, k) : solid(i + m, j, k);
        const side2 = dz ? solid(i, j + n, k) : solid(i, j, k + o);
        light -= 0.13 * (side1 + side2 + solid(i + m, j + n, k + o));
        if (id === B.LEAVES) light *= 0.9 + 0.11 * Math.sin(x * 7 + z * 4 + y);
      }
      this.colors.push(light, light, light);
    }
    this.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  attach(group, material) {
    if (!this.indices.length) return;
    const geo = new THREE.BufferGeometry();
    for (const [name, data] of Object.entries({
      position: this.positions,
      normal: this.normals,
      color: this.colors,
      uv: this.uv,
    })) {
      geo.setAttribute(name, new THREE.Float32BufferAttribute(data, name === 'uv' ? 2 : 3));
    }
    geo.setIndex(this.indices);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = material === textures.solid;
    group.add(mesh);
  }
}

export class Chunk {
  constructor(cx, cz, world) {
    this.lights = [];
    this.cx = cx;
    this.cz = cz;
    this.world = world;
    this.blocks = new Uint8Array(S * S * H);
    this.meshGroup = new THREE.Group();
    this.meshGroup.position.set(cx * S, 0, cz * S);
  }
  getBlockIndex(x, y, z) {
    return x + S * (z + y * S);
  }
  getBlock(x, y, z) {
    if (x < 0 || x >= S || z < 0 || z >= S || y < 0 || y >= H) return 0;
    return this.blocks[this.getBlockIndex(x, y, z)];
  }
  setBlock(x, y, z, id) {
    if (x >= 0 && x < S && z >= 0 && z < S && y >= 0 && y < H)
      this.blocks[this.getBlockIndex(x, y, z)] = id;
  }
  buildMesh() {
    this.dispose();
    this.lights = [];
    const terrain = new Batch(),
      water = new Batch(),
      glass = new Batch();
    const read = (x, y, z) =>
      x >= 0 && x < S && z >= 0 && z < S
        ? this.getBlock(x, y, z)
        : this.world.getBlock(this.cx * S + x, y, this.cz * S + z);
    const solid = (x, y, z) => Number(BLOCK_DATA[read(x, y, z)].solid);
    for (let y = 0; y < H; y++)
      for (let z = 0; z < S; z++)
        for (let x = 0; x < S; x++) {
          const id = this.getBlock(x, y, z);
          if (!id) continue;
          if (id === B.TORCH)
            this.lights.push(new THREE.Vector3(this.cx * S + x + 0.5, y + 0.64, this.cz * S + z + 0.5));
          if (BLOCK_DATA[id].plant || id === B.TORCH) {
            terrain.quad(6, x, y, z, id, solid);
            terrain.quad(7, x, y, z, id, solid);
            continue;
          }
          const batch = id === B.WATER ? water : id === B.GLASS ? glass : terrain;
          for (let f = 0; f < 6; f++) {
            const [a, b, c] = faces[f][0];
            if (y + b < 0) continue;
            const next = read(x + a, y + b, z + c);
            if (next === id || (BLOCK_DATA[next].solid && next !== B.GLASS)) continue;
            batch.quad(f, x, y, z, id, solid);
          }
        }
    terrain.attach(this.meshGroup, textures.solid);
    water.attach(this.meshGroup, textures.water);
    glass.attach(this.meshGroup, textures.glass);
  }
  dispose() {
    for (const child of this.meshGroup.children) child.geometry.dispose();
    this.meshGroup.clear();
  }
}
