/**
 * YOURCRAFT - WebGL Renderer
 * Handles Three.js WebGLRenderer, particle systems, selection outline, and render pipeline
 */

import { CONFIG } from '../utils/config.js?v=41';
import { textureGenerator } from './textures.js?v=41';

// WebGL creation attempts, in order. The first five are the existing v35
// path (unchanged on success). The last four are last-resort minimal
// attempts: raw getContext before three.js, with no attrs at all, a tiny
// 2x2 canvas, and desynchronized:true. A plain context that succeeds is
// passed straight to THREE.WebGLRenderer({ canvas, context }).
const GL_ATTEMPTS = [
  { label: 'webgl2 antialias+high-performance', type: 'webgl2', attrs: { antialias: true, alpha: false, stencil: false, depth: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false } },
  { label: 'webgl2 antialias+default', type: 'webgl2', attrs: { antialias: true, alpha: false, stencil: false, depth: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false } },
  { label: 'webgl2 antialias+low-power', type: 'webgl2', attrs: { antialias: true, alpha: false, stencil: false, depth: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false } },
  { label: 'webgl antialias+default', type: 'webgl', attrs: { antialias: true, alpha: false, stencil: false, depth: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false } },
  { label: 'experimental-webgl antialias+default', type: 'experimental-webgl', attrs: { antialias: true, alpha: false, stencil: false, depth: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: false } },
  { label: 'webgl2 (no attrs)', type: 'webgl2', plain: true },
  { label: 'webgl (no attrs)', type: 'webgl', plain: true },
  { label: 'webgl2 2x2 canvas (no attrs)', type: 'webgl2', plain: true, tiny: true },
  { label: 'webgl2 desynchronized:true', type: 'webgl2', plain: true, attrs: { desynchronized: true } },
];

function glContext(canvas, attempt) {
  return attempt.attrs === undefined ? canvas.getContext(attempt.type) : canvas.getContext(attempt.type, attempt.attrs);
}

function glDiagnosticText(lines, canvas) {
  return ['WebGL diagnostic (?v=41)'].concat(lines, [
    'userAgent: ' + navigator.userAgent,
    'hardwareConcurrency: ' + navigator.hardwareConcurrency,
    'devicePixelRatio: ' + window.devicePixelRatio,
    'canvas size: ' + (canvas ? canvas.width + 'x' + canvas.height : '(none)') + ' client ' + (canvas ? canvas.clientWidth + 'x' + canvas.clientHeight : '(none)') + ' window ' + window.innerWidth + 'x' + window.innerHeight,
  ]).join(String.fromCharCode(10));
}

function showGlDiagnostic(text) {
  const panel = document.createElement('pre');
  panel.id = 'gl-diagnostic';
  panel.textContent = text;
  panel.style.cssText = 'position:fixed;inset:16px;z-index:99999;overflow:auto;white-space:pre-wrap;word-break:break-word;background:#111;color:#fff;padding:16px;font:14px/1.5 monospace;border-radius:12px;margin:0';
  document.body.append(panel);
}

// ?gltest=1: probe every attempt on throwaway canvases, without starting
// the game and without touching the real canvas.
export function runGlTest(canvas) {
  const lines = [];
  GL_ATTEMPTS.forEach((attempt, i) => {
    try {
      const probe = document.createElement('canvas');
      if (attempt.tiny) { probe.width = 2; probe.height = 2; }
      else if (canvas) { probe.width = canvas.width; probe.height = canvas.height; }
      const context = glContext(probe, attempt);
      lines.push((i + 1) + '. ' + attempt.label + ': ' + (context ? 'OK' : 'null'));
      if (context) { const ext = context.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); }
    } catch (e) {
      lines.push((i + 1) + '. ' + attempt.label + ': ERROR ' + (e && e.message ? e.message : e));
    }
  });
  return glDiagnosticText(lines, canvas);
}

function createWebGLRenderer(canvas, onCanvas) {
  const lines = [];
  let lastError = null;
  for (let i = 0; i < GL_ATTEMPTS.length; i++) {
    const attempt = GL_ATTEMPTS[i];
    try {
      const fresh = canvas.cloneNode(false);
      if (attempt.tiny) { fresh.width = 2; fresh.height = 2; }
      const context = glContext(fresh, attempt);
      if (!context) throw new Error('Error creating WebGL context. (' + attempt.type + ') returned null');
      const renderer = attempt.plain
        ? new THREE.WebGLRenderer({ canvas: fresh, context: context })
        : new THREE.WebGLRenderer({ canvas: fresh, context: context, antialias: true, powerPreference: attempt.attrs.powerPreference });
      canvas.replaceWith(fresh);
      onCanvas(fresh);
      return renderer;
    } catch (e) {
      lastError = e;
      lines.push((i + 1) + '. ' + attempt.label + ': ERROR ' + (e && e.message ? e.message : e));
    }
  }
  const text = glDiagnosticText(lines, canvas) + String.fromCharCode(10) + 'Last error: ' + (lastError && lastError.message ? lastError.message : lastError);
  showGlDiagnostic(text);
  throw new Error(text);
}

export class WorldRenderer {
  constructor(canvas, camera) {
    this.canvas = canvas;
    this.camera = camera;
    this.scene = new THREE.Scene();

    this.renderer = createWebGLRenderer(canvas, (fresh) => { this.canvas = fresh; });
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
