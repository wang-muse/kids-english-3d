/**
 * YOURCRAFT - WebGL Renderer
 * Handles Three.js WebGLRenderer, particle systems, selection outline, and render pipeline
 */

import { CONFIG } from '../utils/config.js?v=35';
import { textureGenerator } from './textures.js?v=35';

export class WorldRenderer {
  constructor(canvas, camera) {
    this.canvas = canvas;
    this.camera = camera;
    this.scene = new THREE.Scene();

    /* Chromium (Mac Chrome/Brave) can refuse antialias+high-performance while Safari accepts it. Retry safer attrs, each on a FRESH canvas: a failed canvas keeps its context mode, so reusing it / retrying Start on it can never succeed. ?glfallback=1 forces attempt 1 to fail to prove fallback. */ const safe = { antialias: false, alpha: false, stencil: false, depth: true, failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false }; const attempts = [{ type: 'webgl2', attrs: { antialias: true, alpha: false, stencil: true, depth: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false } }, { type: 'webgl2', attrs: { ...safe, powerPreference: 'default' } }, { type: 'webgl2', attrs: { ...safe, powerPreference: 'low-power' } }, { type: 'webgl', attrs: { ...safe, powerPreference: 'default' } }, { type: 'experimental-webgl', attrs: { ...safe, powerPreference: 'default' } }]; const forceFailFirst = new URLSearchParams(location.search).has('glfallback'); let lastError = null; this.renderer = null; for (let i = 0; i < attempts.length && !this.renderer; i++) { const { type, attrs } = attempts[i]; const fresh = this.canvas.cloneNode(false); fresh.removeAttribute('width'); fresh.removeAttribute('height'); if (this.canvas.parentNode) this.canvas.parentNode.replaceChild(fresh, this.canvas); this.canvas = fresh; try { if (i === 0 && forceFailFirst) throw new Error('Error creating WebGL context. (forced by ?glfallback)'); const context = fresh.getContext(type, attrs); if (!context) throw new Error('Error creating WebGL context. (' + type + ')'); this.renderer = new THREE.WebGLRenderer({ canvas: fresh, context, antialias: attrs.antialias, alpha: false, stencil: attrs.stencil, powerPreference: attrs.powerPreference, failIfMajorPerformanceCaveat: false }); this.contextType = type; this.contextAttrs = attrs; } catch (e) { lastError = e; this.renderer = null; console.warn('[WebGL] attempt failed:', type, attrs, e); } } if (!this.renderer) throw lastError || new Error('Error creating WebGL context.'); window.__zjWebGL = { type: this.contextType, attrs: this.contextAttrs };
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.mirror = new THREE.PerspectiveCamera();
    this.reflection = new THREE.WebGLRenderTarget(512, 320);
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -CONFIG.WATER_LEVEL - 0.865);
    this.quality('Balanced');

    // Selection box outline for target block
    const selGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.006, 1.006, 1.006));
    const selMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
    this.selectionBox = new THREE.LineSegments(selGeo, selMat);
    this.selectionBox.visible = false;
    this.scene.add(this.selectionBox);

    this.particles = [];

    window.addEventListener('resize', () => this.onResize());
  }

  spawnBlockBreakParticles(x, y, z, blockId) {
    const mat = textureGenerator.getMaterial(blockId);
    const count = 10;

    for (let i = 0; i < count; i++) {
      const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
      const mesh = new THREE.Mesh(geo, Array.isArray(mat) ? mat[0] : mat);

      mesh.position.set(
        x + 0.5 + (Math.random() - 0.5) * 0.4,
        y + 0.5 + (Math.random() - 0.5) * 0.4,
        z + 0.5 + (Math.random() - 0.5) * 0.4,
      );

      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        Math.random() * 3 + 1,
        (Math.random() - 0.5) * 3,
      );

      this.scene.add(mesh);
      this.particles.push({ mesh, velocity, life: 0.5 });
    }
  }

  updateParticles(delta) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;
      p.mesh.position.addScaledVector(p.velocity, delta);
      p.velocity.y -= 14 * delta;

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        this.particles.splice(i, 1);
      }
    }
  }

  setTargetBlock(blockPos) {
    if (blockPos) {
      this.selectionBox.position.set(blockPos.x + 0.5, blockPos.y + 0.5, blockPos.z + 0.5);
      this.selectionBox.visible = true;
    } else {
      this.selectionBox.visible = false;
    }
  }

  quality(mode) {
    this.mode = mode;
    this.lastMirror = -Infinity;
    this.renderer.shadowMap.enabled = mode !== 'Low';
    const pixelRatio = { Low: 0.75, Balanced: 1, High: 1.75 }[mode];
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatio));
    if (textureGenerator.solid) textureGenerator.solid.needsUpdate = true;
  }

  onResize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  render() {
    const cam = this.camera.threeCamera;
    const u = textureGenerator.water.uniforms;
    const waterline = CONFIG.WATER_LEVEL + 0.87;
    u.useReflection.value = this.mode !== 'Low' && cam.position.y > waterline;
    const interval = this.mode === 'High' ? 0 : 60;
    if (u.useReflection.value && performance.now() - this.lastMirror >= interval) {
      // Keep the reflected projection with its texture between updates.
      this.lastMirror = performance.now();
      this.mirror.copy(cam);
      this.mirror.position.y = 2 * waterline - cam.position.y;
      this.mirror.rotation.set(-this.camera.pitch, this.camera.yaw, 0, 'YXZ');
      this.mirror.updateMatrixWorld();
      u.reflectView.value.multiplyMatrices(this.mirror.projectionMatrix, this.mirror.matrixWorldInverse);
      u.reflection.value = this.reflection.texture;
      textureGenerator.water.visible = false;
      const selected = this.selectionBox.visible;
      this.selectionBox.visible = false;
      this.renderer.shadowMap.autoUpdate = false;
      this.renderer.clippingPlanes = [this.plane];
      this.renderer.setRenderTarget(this.reflection);
      this.renderer.render(this.scene, this.mirror);
      this.renderer.setRenderTarget(null);
      this.renderer.clippingPlanes = [];
      this.renderer.shadowMap.autoUpdate = true;
      textureGenerator.water.visible = true;
      this.selectionBox.visible = selected;
    }
    this.renderer.render(this.scene, cam);
  }
}
