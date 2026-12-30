import { BLOCKS as B, BLOCK_DATA } from '../utils/config.js?v=37';

function canvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c.getContext('2d');
}

class Textures {
  tiles = {};
  icons = {};
  generateAll() {
    const atlas = canvas(256);
    const tile = (id, base, range = 20, detail = () => {}) => {
      const c = canvas(16);
      const rect = (color, x, y, w = 1, h = 1) => {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
      };
      if (base) {
        const rgb = base.replace('#', '').match(/../g).map((v) => parseInt(v, 16));
        for (let y = 0; y < 16; y++)
          for (let x = 0; x < 16; x++) {
            const shift = Math.round((Math.random() - 0.5) * range);
            rect('rgb(' + rgb.map((v) => v + shift).join(',') + ')', x, y);
          }
      }
      detail(rect, c);
      this.tiles[id] = c.canvas;
      const x = (id % 8) * 32 + 8,
        y = Math.floor(id / 8) * 32 + 8;
      // Edge padding prevents texture bleed across mipmap levels.
      atlas.imageSmoothingEnabled = false;
      atlas.drawImage(c.canvas, x - 8, y - 8, 32, 32);
      atlas.clearRect(x, y, 16, 16);
      atlas.drawImage(c.canvas, x, y);
    };
    tile(B.DIRT, '996443', 40);
    tile(B.GRASS, '79b63d', 33, (r) => {
      for (let i = 0; i < 14; i++) r('#aad851', (Math.random() * 16) | 0, (Math.random() * 16) | 0, 2);
    });
    tile(31, '976041', 38, (r, c) => {
      for (let i = 0; i < 16; i++) {
        const d = 3 + Math.floor(Math.random() * 4);
        r('#567936', i, 0, 1, d + 1);
        c.drawImage(this.tiles[B.GRASS], i, 0, 1, d, i, 0, 1, d);
      }
    });
    tile(B.SNOW_GRASS, 'ecf7ff', 14);
    tile(B.STONE, '949398', 24);
    tile(B.SAND, 'f6d99c', 22);
    tile(B.GRAVEL, '78777c', 58);
    tile(B.BEDROCK, '353447', 65);
    tile(B.OAK_LOG, '805135', 32, (r) => {
      for (let i = 0; i < 40; i++)
        r(i % 2 ? '#633723' : '#945d36', (Math.random() * 16) | 0, (Math.random() * 16) | 0, 1, 6);
    });
    tile(32, 'dda963', 24, (r, c) => {
      c.strokeStyle = '#935a31';
      for (let i = 0.5; i < 8; i += 3) c.strokeRect(i, i, 16 - i * 2, 16 - i * 2);
    });
    tile(B.LEAVES, '449338', 54, (r) => {
      for (let i = 0; i < 54; i++)
        r(i % 2 ? '#72b43c' : '#347633', (Math.random() * 16) | 0, (Math.random() * 16) | 0, 2, 2);
    });
    const masonry = (color, height, width) => (r) => {
      for (let i = 0; i < 16; i += height) {
        r(color, 0, i, 16, 1);
        for (let x = (((i / height) % 2) * width) / 2; x < 16; x += width) r(color, x, i, 1, height);
      }
    };
    tile(B.WOOD_PLANKS, 'd69c5a', 22, masonry('#996237', 4, 16));
    tile(B.BRICKS, 'bf5740', 34, masonry('#e7b99a', 4, 8));
    tile(B.COBBLESTONE, '878389', 45, masonry('#595664', 4, 8));
    tile(B.CRAFTING_TABLE, 'ad6f39', 20, masonry('#592e22', 4, 4));
    tile(B.FURNACE, '7d7a80', 26, (r) => {
      masonry('#4c4a52', 4, 8)(r);
      r('#2b2b30', 4, 6, 8, 6);
      r('#ff8c2e', 5, 9, 6, 2);
      r('#ffd23e', 6, 8, 4, 1);
      r('#17171b', 4, 5, 8, 1);
    });
    tile(B.CACTUS, '3e8f3a', 24, (r) => {
      for (let x = 2; x < 16; x += 4) r('#2c6b29', x, 0, 1, 16);
      for (let i = 0; i < 18; i++) r('#cfe8b8', (Math.random() * 16) | 0, (Math.random() * 16) | 0);
    });
    for (const [i, color] of ['#343239', '#eab69c', '#ffdf59', '#49ffef'].entries()) {
      tile(10 + i, '89888b', 28, (r) => {
        for (let j = 0; j < 8; j++) r(color, (Math.random() * 14) | 0, (Math.random() * 14) | 0, 2, 2);
      });
    }
    tile(B.WATER, '36b7c8');
    tile(B.LAVA, 'ff7516', 100);
    tile(B.GLASS, null, 0, (r, c) => {
      c.strokeStyle = '#defdff';
      c.strokeRect(0.5, 0.5, 15, 15);
      r('#b6ebff55', 1, 1, 14, 14);
      for (let i = 2; i < 6; i++) r('#ffffffbf', i, 7 - i);
    });
    tile(B.TORCH, null, 0, (r) => {
      r('#784329', 7, 8, 2, 8);
      r('#ff9b27', 6, 5, 4, 5);
      r('#fffa9f', 7, 4, 2, 4);
    });
    for (const id of [B.FLOWER_RED, B.FLOWER_YELLOW, B.TALL_GRASS]) {
      tile(id, null, 0, (r) => {
        if (id === B.TALL_GRASS) {
          for (let i = 1; i < 16; i += 2)
            r(i % 3 ? '#76ad31' : '#98cc42', i, (7 + Math.random() * 7) | 0, 2, 10);
        } else {
          r('#45862c', 7, 8, 2, 8);
          r('#86c137', 4, 11, 4, 2);
          r('#7cb930', 9, 10, 3, 2);
          const color = id === B.FLOWER_RED ? '#ff3e2d' : '#ffcb21';
          r(color, 4, 4, 8, 4);
          r(color, 6, 2, 4, 8);
          r('#fff5bc', 7, 5, 2, 2);
        }
      });
    }
    tile(B.APPLE, null, 0, (r) => {
      r('#7a4a21', 7, 1, 2, 3); r('#3e8f3a', 9, 1, 4, 2);
      r('#e8322a', 4, 4, 8, 9); r('#ff7a6b', 5, 5, 2, 3);
    });
    tile(B.CARROT, null, 0, (r) => {
      r('#3e8f3a', 7, 1, 2, 5); r('#57b34a', 4, 2, 3, 2); r('#57b34a', 10, 2, 3, 2);
      r('#f07f13', 5, 6, 6, 4); r('#f07f13', 6, 10, 4, 3); r('#f07f13', 7, 13, 2, 2);
    });
    tile(B.PUMPKIN, 'e07b16', 22, (r) => {
      for (let x = 3; x < 16; x += 4) r('#b85c0d', x, 0, 1, 16);
      r('#4a7a2e', 7, 0, 2, 2);
    });
    tile(B.WHEAT, null, 0, (r) => {
      for (const x of [3, 7, 11]) { r('#c9a227', x, 6, 2, 10); r('#e8c84a', x - 1, 2, 4, 5); }
    });
    tile(B.TOMATO, null, 0, (r) => {
      r('#3e8f3a', 7, 0, 2, 16); r('#57b34a', 2, 4, 5, 2); r('#57b34a', 10, 8, 5, 2);
      r('#e8322a', 3, 7, 4, 4); r('#e8322a', 10, 11, 4, 4); r('#ff7a6b', 4, 8, 1, 1);
    });
    tile(B.FENCE, null, 0, (r) => {
      r('#8a5a2b', 1, 0, 3, 16); r('#8a5a2b', 12, 0, 3, 16);
      r('#8a5a2b', 0, 3, 16, 3); r('#8a5a2b', 0, 10, 16, 3);
      r('#a06a35', 1, 0, 1, 16); r('#a06a35', 12, 0, 1, 16);
      r('#a06a35', 0, 3, 16, 1); r('#a06a35', 0, 10, 16, 1);
    });
    tile(B.CORN, null, 0, (r) => {
      r('#3e8f3a', 7, 0, 2, 16); r('#57b34a', 2, 9, 5, 2); r('#57b34a', 10, 12, 5, 2);
      r('#f2c53d', 5, 4, 5, 8); r('#d9a41f', 6, 5, 1, 6); r('#d9a41f', 8, 5, 1, 6);
    });
    tile(B.CHAIR, '#fff3d6', 8, (r) => { r('#7a4a21', 2, 1, 3, 10); r('#c98a4b', 2, 8, 12, 3); r('#7a4a21', 3, 11, 2, 5); r('#7a4a21', 11, 11, 2, 5); });
    tile(B.TABLE, '#e8f4ff', 8, (r) => { r('#8a5a2b', 1, 5, 14, 3); r('#6b4423', 2, 8, 2, 8); r('#6b4423', 12, 8, 2, 8); });
    tile(B.LAMP, '#5a4a3a', 4, (r) => { r('#ffd94d', 5, 2, 6, 6); r('#fff3a0', 6, 3, 4, 4); r('#333333', 7, 8, 2, 6); r('#333333', 5, 14, 6, 2); });
    tile(B.BED, '#e84a6b', 10, (r) => { r('#ffffff', 1, 4, 6, 5); r('#c22a4a', 1, 9, 14, 4); r('#7a4a21', 1, 13, 2, 3); r('#7a4a21', 13, 13, 2, 3); });
    tile(B.BOOKSHELF, '#8a5a2b', 6, (r) => { r('#e84a4a', 2, 2, 3, 5); r('#3a7bd5', 6, 2, 3, 5); r('#57b34a', 10, 2, 3, 5); r('#6b4423', 1, 7, 14, 2); r('#f2c53d', 2, 10, 3, 5); r('#9b6bc3', 6, 10, 3, 5); r('#e8e8e8', 10, 10, 3, 5); });
    const map = new THREE.CanvasTexture(atlas.canvas);
    map.magFilter = THREE.NearestFilter;
    map.minFilter = THREE.NearestMipmapLinearFilter;
    this.solid = new THREE.MeshLambertMaterial({
      map,
      vertexColors: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });
    this.glass = new THREE.MeshLambertMaterial({
      map,
      vertexColors: true,
      transparent: true,
      side: THREE.DoubleSide,
    });
    this.water = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      uniforms: {
        time: { value: 0 },
        sun: { value: new THREE.Vector3() },
        sky: { value: new THREE.Color() },
        day: { value: 1 },
        far: { value: 80 },
      },
      vertexShader: `
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader: `
        uniform float time, day, far;
        uniform sampler2D reflection;
        uniform mat4 reflectView;
        uniform bool useReflection;
        uniform vec3 sun, sky;
        varying vec3 world;
        void main(){
          vec3 view=normalize(cameraPosition-world);
          vec2 p=world.xz;
          p+=.35*vec2(sin(p.y*2.4+time),cos(p.x*1.3+time));
          float a=sin(p.x*3.+sin(p.y*4.+time)+time*1.2);
          float b=sin(p.y*5.+cos(p.x*2.+time*.7)-time*1.4);
          vec3 n=normalize(vec3(.046*a,1.,.059*b+.034*sin(p.x*12.+p.y*7.+time)));
          float f=pow(1.-clamp(dot(view,n),0.,1.),3.);
          float glint=pow(max(dot(reflect(-view,n),sun),0.),120.);
          vec3 reflected=sky;
          if(useReflection){
            vec4 proj=reflectView*vec4(world,1.);
            vec2 uv=(proj.xy/proj.w)*.5+.5+n.xz*vec2(.09,.24);
            reflected=texture2D(reflection,clamp(uv,.001,.999)).rgb;
          }
          vec3 water=mix(vec3(.008,.51,.63)*day,reflected,.25+.7*f);
          water+=day*(vec3(1.,.92,.64)*glint*1.5+.08*pow(abs(a*b),8.));
          float fog=smoothstep(far*.45,far,length(cameraPosition-world));
          gl_FragColor=vec4(mix(water,sky,fog),.76+.24*max(f,fog));
        }`,
    });
  }

  tileFor(id, face) {
    if (id === B.GRASS) return face === 2 ? id : face === 3 ? B.DIRT : 31;
    if (id === B.OAK_LOG && (face === 2 || face === 3)) return 32;
    return id;
  }
  getMaterial(id) {
    if (!this.particles) this.particles = {};
    if (!this.particles[id]) {
      const map = new THREE.CanvasTexture(this.tiles[id]);
      map.magFilter = THREE.NearestFilter;
      this.particles[id] = new THREE.MeshLambertMaterial({ map });
    }
    return this.particles[id];
  }
  icon(id) {
    if (!this.icons[id]) {
      const c = canvas(64);
      c.imageSmoothingEnabled = false;
      if (BLOCK_DATA[id]?.plant || id === B.TORCH || (id >= 36 && id <= 40)) c.drawImage(this.tiles[id] || this.tiles[B.STONE], 0, 0, 64, 64);
      else {
        const draw = (face, shade, ...matrix) => {
          c.setTransform(...matrix);
          c.drawImage(this.tiles[this.tileFor(id, face)] || this.tiles[B.STONE], 0, 0);
          c.fillStyle = 'rgba(0,10,28,' + shade + ')';
          c.fillRect(0, 0, 16, 16);
        };
        draw(2, 0, 1.87, 0.88, -1.87, 0.88, 32, 1);
        draw(0, 0.13, 1.87, 0.88, 0, 2, 2, 15);
        draw(1, 0.36, 1.87, -0.88, 0, 2, 32, 29);
      }
      this.icons[id] = c.canvas.toDataURL();
    }
    return this.icons[id];
  }
}
export const textureGenerator = new Textures();
