export class InputController {
  constructor(game) {
    this.game = game;
    this.clear();
    const canvas = game.canvas;
    window.addEventListener('keydown', (e) => {
      if (e.altKey || e.metaKey) return;
      if (e.repeat) {
        if (game.state === 'playing' && !e.ctrlKey) e.preventDefault();
        return;
      }
      if (game.state === 'inventory' && e.code === 'KeyE') return game.resume();
      if (game.state !== 'playing') return;
      this.keys[e.code] = true;
      if (e.code === 'Escape' || e.code === 'KeyP') return game.ui.open('pause');
      if (e.code === 'KeyE') game.ui.open('inventory');
      if (e.code === 'KeyB') game.english.toggleBuildMode();
      if (e.code === 'KeyG') game.ui.open('collection');
      if (e.code === 'KeyF') game.english.readFlash();
      if (e.code === 'Space') this.jump();
      if (/^Digit[1-9]$/.test(e.code)) game.select(+e.code[5] - 1);
      if (e.code === 'KeyQ') game.mineTargetBlock();
      if (e.code === 'KeyR') game.placeSelectedBlock();
      if (!e.ctrlKey) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
    window.addEventListener('blur', () => {
      this.clear();
      if (game.state === 'playing' && !game.english?.isOpen && !game.english?.overlayOpen && !game.english?.buildMode) game.ui.open('pause');
    });
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === canvas) {
        if (game.state !== 'playing') document.exitPointerLock();
        else this.locked = true;
      } else if (this.locked) {
        this.locked = false;
        if (game.state === 'playing' && !game.english?.isOpen && !game.english?.overlayOpen && !game.english?.buildMode) game.ui.open('pause');
      }
    });
    document.addEventListener('mousemove', (e) => {
      if (this.locked) this.look(e.movementX, e.movementY);
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (game.state !== 'playing') return;
      if (!this.locked && (e.pointerType === 'touch' || e.button === 0)) {
        canvas.setPointerCapture(e.pointerId);
        this.drag = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          moved: false,
          touch: e.pointerType === 'touch',
        };
      } else if (e.button === 0) this.action('mine');
      else if (e.button === 2) this.action('place');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (this.drag?.id !== e.pointerId) return;
      const dx = e.clientX - this.drag.x,
        dy = e.clientY - this.drag.y;
      if (this.drag.moved || Math.hypot(dx, dy) > 2) {
        this.look(dx, dy, this.drag.touch ? 2 : 1);
        Object.assign(this.drag, { x: e.clientX, y: e.clientY, moved: true });
      }
    });
    window.addEventListener('pointerup', (e) => {
      if (e.pointerId === this.drag?.id) {
        if (!this.drag.moved && !this.drag.touch && game.state === 'playing') { const s = game.player.inventory.getSlot(game.player.selectedSlot); const t = game.targetBlock; const tb = t ? game.world.getBlock(t.x, t.y, t.z) : 0; if (s && s.id >= 36 && s.id <= 40 && !(tb >= 36 && tb <= 40)) game.placeSelectedBlock(); else game.mineTargetBlock(); }
        this.drag = null;
      }
      if (e.pointerType === 'mouse') this.keys.mine = this.keys.place = false;
    });
    window.addEventListener('wheel', (e) => {
      if (game.state === 'playing') game.select(game.player.selectedSlot + Math.sign(e.deltaY));
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.touch();
  }
  action(key) {
    this.keys[key] = true;
    if (key === 'mine') this.game.mineTargetBlock();
    if (key === 'place') this.game.placeSelectedBlock();
    if (key === 'Space') this.jump();
  }
  jump() {
    this.lastSpace = performance.now();
  }
  clear() {
    this.keys = {};
    this.drag = null;
    this.lastSpace = -Infinity;
  }
  look(dx, dy, scale = 1) {
    if (this.game.state !== 'playing') return;
    const cam = this.game.camera,
      speed = this.game.settings.sensitivity * 0.0004 * scale;
    cam.yaw -= dx * speed;
    cam.pitch = THREE.MathUtils.clamp(cam.pitch - dy * speed, -1.55, 1.55);
  }
  requestPointerLock() {
    if (matchMedia('(pointer:coarse)').matches) return;
    const fallback = () => this.game.ui.toast('Drag to look · Click to mine · Right-click to build');
    try {
      if (!this.game.canvas.requestPointerLock) return fallback();
      this.game.canvas.requestPointerLock()?.catch(fallback);
    } catch {
      fallback();
    }
  }
  isKeyPressed(code) {
    return !!this.keys[code];
  }
  touch() {
    const stick = document.querySelector('#stick');
    const move = (e) => {
      if (!stick.hasPointerCapture(e.pointerId)) return;
      const rect = stick.getBoundingClientRect();
      const dx = e.clientX - rect.left - rect.width / 2,
        dy = e.clientY - rect.top - rect.height / 2;
      const k = Math.max(1, Math.hypot(dx, dy) / 34);
      stick.firstChild.style.transform = 'translate(' + dx / k + 'px,' + dy / k + 'px)';
      Object.assign(this.keys, {
        KeyW: dy < -10,
        KeyS: dy > 10,
        KeyA: dx < -10,
        KeyD: dx > 10,
        ControlLeft: dy < -44,
      });
    };
    stick.onpointerdown = (e) => {
      stick.setPointerCapture(e.pointerId);
      move(e);
    };
    stick.onpointermove = move;
    stick.onlostpointercapture = () => {
      Object.assign(this.keys, {
        KeyW: false,
        KeyS: false,
        KeyA: false,
        KeyD: false,
        ControlLeft: false,
      });
      stick.firstChild.style.transform = '';
    };
    for (const button of document.querySelectorAll('[data-key]')) {
      button.onpointerdown = (e) => {
        button.setPointerCapture(e.pointerId);
        this.action(button.dataset.key);
      };
      button.onlostpointercapture = () => (this.keys[button.dataset.key] = false);
    }
  }
}
