import { textureGenerator as textures } from '../render/textures.js?v=35';
import { BLOCK_DATA, BLOCKS as B, CONFIG } from '../utils/config.js?v=35';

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

function furniture(batch,x,y,z,id){const C=(x0,y0,z0,x1,y1,z1,c)=>batch.box(x,y,z,x0,y0,z0,x1,y1,z1,25,c[0],c[1],c[2]);const W=[0.58,0.38,0.2],D=[0.36,0.23,0.12],L=[0.8,0.58,0.34];if(id===36){for(const[a,b]of[[0.18,0.18],[0.72,0.18],[0.18,0.72],[0.72,0.72]])C(a,0,b,a+0.11,0.46,b+0.11,D);C(0.12,0.44,0.12,0.88,0.56,0.88,W);C(0.18,0.56,0.24,0.82,0.63,0.82,[0.15,0.65,0.62]);C(0.16,0.56,0.12,0.27,1,0.23,D);C(0.73,0.56,0.12,0.84,1,0.23,D);C(0.16,0.68,0.12,0.84,0.79,0.23,L);C(0.16,0.88,0.12,0.84,0.99,0.23,L);}else if(id===37){for(const[a,b]of[[0.1,0.14],[0.78,0.14],[0.1,0.74],[0.78,0.74]])C(a,0,b,a+0.12,0.62,b+0.12,D);C(0.12,0.5,0.16,0.88,0.62,0.84,W);C(0.03,0.62,0.08,0.97,0.74,0.92,L);}else if(id===38){C(0.3,0,0.3,0.7,0.09,0.7,D);C(0.45,0.09,0.45,0.55,0.64,0.55,[0.25,0.22,0.2]);C(0.2,0.62,0.2,0.8,0.76,0.8,[1.9,1.35,0.62]);C(0.27,0.76,0.27,0.73,0.89,0.73,[2.05,1.5,0.72]);C(0.34,0.89,0.34,0.66,1,0.66,[2.2,1.65,0.85]);}else if(id===39){for(const[a,b]of[[0.08,0.12],[0.82,0.12],[0.08,0.8],[0.82,0.8]])C(a,0,b,a+0.1,0.12,b+0.1,D);C(0.05,0.1,0.08,0.95,0.32,0.94,W);C(0.05,0.32,0.06,0.95,0.88,0.18,D);C(0.1,0.32,0.16,0.9,0.47,0.9,[0.96,0.94,0.88]);C(0.1,0.47,0.44,0.9,0.56,0.9,[0.25,0.45,0.9]);C(0.1,0.47,0.82,0.9,0.6,0.9,[0.95,0.55,0.2]);C(0.2,0.47,0.18,0.8,0.6,0.42,[1,0.98,0.92]);}else if(id===40){C(0.06,0,0.16,0.94,1,0.26,D);C(0.06,0,0.16,0.17,1,0.84,W);C(0.83,0,0.16,0.94,1,0.84,W);C(0.06,0.92,0.16,0.94,1,0.84,L);const cols=[[0.85,0.25,0.25],[0.2,0.55,0.9],[0.25,0.75,0.35],[0.95,0.75,0.2],[0.65,0.35,0.9],[0.95,0.5,0.15]];for(let s=0;s<3;s++){const sy=0.04+s*0.3;C(0.17,sy,0.26,0.83,sy+0.07,0.84,W);for(let i=0;i<6;i++){const bx=0.2+i*0.105;C(bx,sy+0.07,0.36,bx+0.085,sy+0.07+0.17+((i+s)%3)*0.025,0.68,cols[(i+s*2)%6]);}}}} class Batch {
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
  box(x,y,z,x0,y0,z0,x1,y1,z1,tid,r,g,b){for(let face=0;face<6;face++){const[[dx,dy,dz],corners]=faces[face];const start=this.positions.length/3;const tile=textures.tileFor(tid,face);const u=((tile%8)*32+8)/256,v=1-(Math.floor(tile/8)*32+24)/256,s=1/16;this.uv.push(u,v,u+s,v,u+s,v+s,u,v+s);const sh=dy===1?1:dy===-1?0.55:dx?0.82:0.7;for(const[a,b2,c]of corners){this.positions.push(x+x0+a*(x1-x0),y+y0+b2*(y1-y0),z+z0+c*(z1-z0));this.normals.push(dx,dy,dz);this.colors.push(r*sh,g*sh,b*sh);}this.indices.push(start,start+1,start+2,start,start+2,start+3);}} attach(group, material) {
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
          if (id >= 36 && id <= 40) { furniture(terrain, x, y, z, id); continue; } if (BLOCK_DATA[id].plant || id === B.TORCH) {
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
