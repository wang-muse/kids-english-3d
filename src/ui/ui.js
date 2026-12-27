import { soundSystem } from '../audio/audio.js';
import { Music, scores } from '../audio/music.js';
import { icon } from './icons.js';
import { BLOCK_DATA } from '../utils/config.js';
import { textureGenerator } from '../render/textures.js';
import { RECIPES } from '../crafting/crafting.js';

const $ = (s) => document.querySelector(s);
const button = (name, label, primary = false) =>
  '<button class="glass ' +
  (primary ? 'primary' : '') +
  '" data-action="' +
  name +
  '">' +
  label +
  '</button>';
const stack = (items) => '<div class="stack">' + items.map((row) => button(...row)).join('') + '</div>';

export class UIController {
  constructor(game) {
    this.game = game;
    this.panel = $('#panel');
    this.content = $('#content');
    this.music = new Music(soundSystem, () => this.audioState());
    document.querySelectorAll('[data-icon]').forEach((el) => icon(el, el.dataset.icon));
    for (let n = 0; n < 27; n++) {
      const dot = document.createElement('i');
      dot.style.cssText =
        'top:' +
        Math.random() * 115 +
        '%;left:' +
        Math.random() * 100 +
        '%;animation-delay:-' +
        Math.random() * 10 +
        's';
      $('#motes').append(dot);
    }
    document.addEventListener('click', (e) => {
      const el = e.target.closest('button');
      if (!el) return;
      soundSystem.init();
      soundSystem.resumeCtx();
      const action = el.dataset.action;
      if (action !== 'music' && action !== 'skip' && game.settings.music && !this.music.playing)
        this.music.play();
      soundSystem.playUIClick();
      if (action) this.action(action);
    });
    this.panel.oncancel = (e) => {
      e.preventDefault();
      this.close();
    };
    this.panel.onclick = (e) => {
      if (e.target !== this.panel) return;
      const rect = this.panel.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
        this.close();
    };
    document.addEventListener('fullscreenchange', () => {
      const full = !!document.fullscreenElement;
      icon(
        $('[data-action=screen]'),
        full ? 'shrink' : 'expand',
        full ? 'Exit fullscreen' : 'Enter fullscreen',
      );
    });
  }

  toast(text) {
    const toast = $('#toast');
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (toast.hidden = true), 2400);
  }

  audioState() {
    const mute = !this.game.settings.volume;
    icon($('[data-action=sound]'), mute ? 'mute' : 'sound', mute ? 'Enable sound' : 'Mute sound');
    icon(
      $('[data-action=music]'),
      this.music.playing ? 'pause' : 'note',
      this.music.playing ? 'Pause music' : 'Play music',
    );
    $('.music').classList.toggle('playing', this.music.playing);
    $('#track').textContent = this.music.title;
  }

  async action(action) {
    const g = this.game,
      s = g.settings;
    switch (action) {
      case 'play':
        return g.start();
      case 'resume':
        return g.resume();
      case 'close':
        return this.close();
      case 'home':
        g.save();
        this.panel.close();
        g.state = 'home';
        $('#home').hidden = false;
        return;
      case 'sound':
        if (s.volume) {
          this.lastVolume = s.volume;
          s.volume = 0;
        } else s.volume = this.lastVolume || 65;
        return g.applySettings();
      case 'music':
      case 'skip':
        if (action === 'music' && this.music.playing) this.music.stop();
        else {
          if (!s.volume) s.volume = 65;
          this.music.play(action === 'skip');
        }
        s.music = this.music.playing;
        g.applySettings();
        if (g.state === 'settings') this.settings();
        return;
      case 'screen':
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          this.toast('Fullscreen is unavailable in this browser');
        }
        return;
      case 'create': {
        const seed = $('#seed').value.trim() || 'Valley ' + Math.random().toString(36).slice(2, 8);
        return g.start(seed);
      }
      case 'mode':
        g.toggleMode();
        return this.open('pause');
      case 'flight':
        g.toggleFlight();
        return g.resume();
      default:
        this.open(action);
    }
  }

  open(page) {
    const g = this.game;
    if (g.state === 'playing') {
      cancelAnimationFrame(g.frame);
      g.controls.clear();
      g.save();
    }
    g.state = page;
    if (document.pointerLockElement) document.exitPointerLock();
    $('#hud').hidden = true;
    $('#toast').hidden = true;
    const titles = {
      pause: 'Paused',
      controls: 'Controls',
      settings: 'Settings',
      credits: 'Credits',
      worlds: 'Worlds',
      inventory: 'Inventory',
    };
    $('#heading').textContent = titles[page];
    this.panel.className = 'glass ' + page;
    this[page]();
    if (!this.panel.open) this.panel.showModal();
    this.panel.scrollTop = 0;
    if (this.panel.contains(document.activeElement) === false)
      this.panel.querySelector('header button').focus({ preventScroll: true });
  }

  close() {
    const g = this.game;
    if (!$('#home').hidden) {
      this.panel.close();
      g.state = 'home';
    } else if (g.state === 'pause' || g.state === 'inventory') g.resume();
    else this.open('pause');
  }

  pause() {
    const p = this.game.player;
    const actions = [
      ['resume', 'Resume', true],
      ['worlds', 'Worlds'],
      ['mode', 'Mode · ' + (p.isCreative ? 'Creative' : 'Gather')],
    ];
    if (p.isCreative) actions.push(['flight', p.isFlying ? 'Stop flying' : 'Start flying']);
    actions.push(['settings', 'Settings'], ['controls', 'Controls'], ['home', 'Save and quit']);
    this.content.innerHTML = stack(actions);
  }

  worlds() {
    this.content.innerHTML =
      '<label>World name and seed<input id="seed" type="text" maxlength="48" placeholder="Random world"></label>' +
      button('create', 'Create or open world', true) +
      '<p>Saved in this browser</p><div class="stack"></div>';
    for (const seed of this.game.worlds) {
      const el = document.createElement('button');
      el.className = 'glass';
      el.style.overflowWrap = 'anywhere';
      el.textContent = seed;
      el.onclick = () => this.game.start(seed);
      this.content.lastChild.append(el);
    }
    $('#seed').onkeydown = (e) => {
      if (e.key === 'Enter') this.action('create');
    };
  }

  controls() {
    const rows = [
      ['Move', 'W A S D'],
      ['Look', 'Mouse or drag'],
      ['Jump or swim up', 'Space'],
      ['Sprint / sneak', 'Z / Shift'],
      ['Mine / place', 'Left / right click'],
      ['Keyboard mine / place', 'Q / R'],
      ['Select block', '1–9 or scroll'],
      ['Inventory', 'E'],
      ['Creative / gather', 'C'],
      ['Flight in creative', 'F or double Space'],
      ['Fly up / down', 'Space / Shift'],
      ['Pause or switch worlds', 'Esc or P'],
    ];
    this.content.innerHTML =
      rows.map(([a, b]) => '<div class="row">' + a + '<kbd>' + b + '</kbd></div>').join('') +
      '<p>On touchscreens, move with the stick and drag to look. Double-tap the up arrow to fly.</p>';
  }

  settings() {
    const s = this.game.settings;
    const sliders = [
      ['sensitivity', 'Look sensitivity', 1, 12],
      ['distance', 'View distance in chunks', 3, 10],
      ['volume', 'Sound volume', 0, 100],
    ];
    this.content.innerHTML =
      sliders
        .map(
          ([key, label, min, max]) =>
            '<label><output>' +
            s[key] +
            '</output>' +
            label +
            '<input type="range" data-opt="' +
            key +
            '" min="' +
            min +
            '" max="' +
            max +
            '" value="' +
            s[key] +
            '"></label>',
        )
        .join('') +
      '<label class="row">Graphics<select><option>Low</option><option>Balanced</option><option>High</option></select></label>' +
      stack([
        ['music', this.music.playing ? 'Pause music' : 'Play music'],
        ['screen', 'Toggle fullscreen'],
        ['close', 'Done', true],
      ]);
    this.content.querySelectorAll('input').forEach(
      (el) =>
        (el.oninput = () => {
          s[el.dataset.opt] = Number(el.value);
          el.previousElementSibling.value = el.value;
          this.game.applySettings();
        }),
    );
    const select = $('select');
    select.value = s.quality;
    select.onchange = () => {
      s.quality = select.value;
      this.game.applySettings();
    };
  }

  credits() {
    this.content.innerHTML =
      '<img src="assets/block.svg" alt=""><h2>YourCraft</h2>' +
      '<p>Created by <a href="https://github.com/wyzuk" target="_blank" rel="noopener">Wyzuk</a></p>' +
      '<p>Browser edition rebuilt with OpenAI Codex. Title artwork created with OpenAI Imagegen.</p>' +
      '<p>Original music</p><div id="songs"></div>' +
      '<p>Built with <a href="assets/vendor/three.txt" target="_blank">Three.js</a>, <a href="assets/vendor/simplex-noise.txt" target="_blank">Simplex Noise</a> and <a href="assets/vendor/nunito.txt" target="_blank">Nunito Sans</a>.</p>' +
      button('close', 'Back', true);
    for (const score of scores) {
      const row = document.createElement('div');
      row.className = 'row';
      row.textContent = score.title;
      const link = document.createElement('a');
      link.href = 'assets/music/' + score.title.toLowerCase().replaceAll(' ', '-') + '.mp3';
      link.download = score.title + '.mp3';
      link.textContent = 'MP3';
      icon(link, 'download', 'Download ' + score.title + ' as MP3');
      row.append(link);
      $('#songs').append(row);
    }
  }

  slot(item, active, numbered = false) {
    const el = document.createElement('button');
    el.className = 'slot' + (active ? ' active' : '');
    el.title = item ? BLOCK_DATA[item.id].name : 'Empty';
    el.setAttribute('aria-label', el.title);
    if (item)
      el.innerHTML =
        '<img alt="" draggable="false" src="' +
        textureGenerator.icon(item.id) +
        '">' +
        (numbered ? '<small>' + item.count + '</small>' : '');
    return el;
  }
  inventory() {
    const p = this.game.player,
      inv = p.inventory;
    this.content.innerHTML =
      '<p>Choose a hotbar slot, then select a block below.</p><div class="grid"></div><p>' +
      (p.isCreative ? 'Block palette' : 'Backpack') +
      '</p><div class="grid"></div>';
    const [bar, grid] = this.content.querySelectorAll('.grid');
    inv.slots.slice(0, 9).forEach((item, i) => {
      const el = this.slot(item, i === p.selectedSlot, !p.isCreative);
      el.onclick = () => {
        p.selectedSlot = i;
        this.inventory();
      };
      bar.append(el);
    });
    const items = p.isCreative
      ? Object.keys(textureGenerator.tiles)
          .map(Number)
          .filter((id) => id < 30 && ![14, 15, 16].includes(id))
          .map((id) => ({ id, count: 64 }))
      : inv.slots.slice(9);
    items.forEach((item, i) => {
      const el = this.slot(item, false, !p.isCreative);
      el.onclick = () => {
        if (!p.isCreative) inv.slots[i + 9] = inv.getSlot(p.selectedSlot);
        inv.slots[p.selectedSlot] = item;
        this.inventory();
      };
      grid.append(el);
    });
    if (!p.isCreative) {
      for (const recipe of RECIPES.filter((r) => typeof r.output.id === 'number')) {
        const inputs = recipe.input.flat();
        const needs = [...new Set(inputs)].map((id) => ({
          id,
          count: inputs.filter((input) => input === id).length,
          available: inv.slots.reduce((sum, it) => sum + (it?.id === id ? it.count : 0), 0),
        }));
        const el = document.createElement('button');
        el.className = 'glass';
        el.textContent =
          'Craft ' +
          recipe.output.count +
          ' ' +
          BLOCK_DATA[recipe.output.id].name +
          (recipe.output.id === 21 ? 'es' : '') +
          ' · ' +
          needs.map((n) => n.count + ' ' + BLOCK_DATA[n.id].name).join(' + ');
        el.disabled = needs.some((n) => n.available < n.count);
        el.onclick = () => {
          const before = inv.slots.map((it) => (it ? { ...it } : null));
          for (const ingredient of inputs)
            inv.removeItem(inv.slots.findIndex((it) => it?.id === ingredient));
          if (inv.addItem(recipe.output.id, recipe.output.count)) inv.slots = before;
          this.inventory();
        };
        this.content.append(el);
      }
    }
  }
  updateHotbar() {
    const p = this.game.player;
    $('#hotbar').replaceChildren(
      ...p.inventory.slots.slice(0, 9).map((item, i) => {
        const el = this.slot(item, i === p.selectedSlot, !p.isCreative);
        el.onclick = () => this.game.select(i);
        return el;
      }),
    );
  }
  updateHUD() {
    const p = this.game.player,
      pos = p.position;
    const zone = this.game.world.biomeAt(pos.x, pos.z);
    const name =
      (pos.y < 16 ? 'Caverns' : zone.name) +
      ' · ' +
      (p.isFlying ? 'Flying' : p.isCreative ? 'Creative' : 'Gather');
    if ($('#status').textContent !== name) $('#status').textContent = name;
  }
}
