import { CONFIG } from '../utils/config.js?v=27';
import { textureGenerator } from './textures.js?v=27';

export class SkySystem {
  constructor(scene) {
    this.dayTime = 0.079;
    this.elapsed = 0;
    this.ambient = new THREE.HemisphereLight(0xd3e9ff, 0xe5c5ac, 0.7);
    this.light = new THREE.DirectionalLight(0xffedce, 0.6);
    this.light.castShadow = true;
    Object.assign(this.light.shadow.camera, {
      left: -34,
      right: 34,
      top: 34,
      bottom: -34,
      near: 0.5,
      far: 160,
    });
    this.light.shadow.mapSize.set(1024, 1024);
    this.light.shadow.bias = -0.00045;
    this.light.shadow.normalBias = 0.035;
    this.fog = scene.fog = new THREE.Fog(0xb4e6ff, 30, 80);
    this.uniforms = {
      sun: { value: new THREE.Vector3() },
      sky: { value: new THREE.Color() },
      time: { value: 0 },
      day: { value: 1 },
      high: { value: new THREE.Color() },
      far: { value: 80 },
      reflection: { value: null },
      reflectView: { value: new THREE.Matrix4() },
      useReflection: { value: false },
    };
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.uniforms,
      vertexShader: `
        varying vec3 dir;
        void main(){
          dir=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec3 dir;
        uniform vec3 sun, sky, high;
        uniform float day,time;
        float hash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.7)))*43758.54);}
        void main(){
          vec3 d=normalize(dir);
          float alignment=max(0.,dot(d,sun));
          vec3 col=mix(sky,high,smoothstep(-.02,.66,d.y));
          col+=vec3(1.,.74,.43)*pow(alignment,12.)*.44;
          col+=vec3(1.,.96,.82)*pow(alignment,260.)*.75;
          if(alignment>.9978) col=vec3(1.,1.,.92);
          if(dot(d,-sun)>.9985) col=vec3(.86,.95,1.);
          if(d.y>.05){
            vec2 p=d.xz/d.y;
            float stars=step(.997,hash(floor(p*90.)))*(1.-day);
            col+=stars;
            vec2 cell=floor(p*vec2(4.,6.)+vec2(time*.08,0.));
            float cloud=hash(floor(cell/4.))*.54+hash(floor(cell/2.))*.29+hash(cell)*.17;
            float amount=smoothstep(.59,.69,cloud)*smoothstep(.05,.27,d.y);
            col=mix(col,mix(sky,vec3(1.,.99,.96)*day,.85),amount*.92);
          }
          gl_FragColor=vec4(col,1.);
        }`,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 18), mat);
    scene.add(this.ambient, this.light, this.light.target, this.dome);
    if (textureGenerator.water) textureGenerator.water.uniforms = this.uniforms;
  }
  update(dt, pos, distance, underwater) {
    this.dayTime = (this.dayTime + dt / CONFIG.DAY_DURATION_SECONDS) % 1;
    const u = this.uniforms,
      angle = this.dayTime * 2 * Math.PI;
    const height = Math.sin(angle);
    const day = THREE.MathUtils.smoothstep(height, -0.18, 0.24);
    const dusk = 1 - THREE.MathUtils.smoothstep(Math.abs(height), 0.02, 0.42);
    u.time.value = this.elapsed += dt;
    u.day.value = 0.24 + 0.76 * day;
    u.sun.value.set(-0.65 * Math.cos(angle), height, -0.96).normalize();
    u.sky.value
      .set(0x303f68)
      .lerp(new THREE.Color(0xaadfff), day)
      .lerp(new THREE.Color(0xffad78), dusk * 0.88);
    u.high.value.set(0x08132d).lerp(new THREE.Color(0x0870de), day);
    this.dome.position.copy(pos);
    this.ambient.intensity = 0.42 + day * 0.25;
    this.ambient.color.set(0x849ce6).lerp(new THREE.Color(0xd1e8ff), day);
    this.light.intensity = 0.12 + 0.57 * day;
    this.light.color.set(0xfff1d4).lerp(new THREE.Color(0xff985c), dusk);
    this.light.target.position.copy(pos).floor();
    this.light.position
      .copy(this.light.target.position)
      .addScaledVector(u.sun.value, height < 0 ? -75 : 75);
    if (underwater) u.sky.value.set(0x167e99);
    this.dome.visible = !underwater;
    this.fog.color.copy(u.sky.value);
    this.fog.far = u.far.value = underwater ? 16 : distance * CONFIG.CHUNK_SIZE - 5;
    this.fog.near = underwater ? 0 : this.fog.far * 0.36;
    this.dome.parent.background = this.fog.color;
  }
}
