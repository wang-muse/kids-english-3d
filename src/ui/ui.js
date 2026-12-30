import { soundSystem } from '../audio/audio.js?v=49';
import { Music, scores } from '../audio/music.js?v=49';
import { icon } from './icons.js?v=49';
import { BLOCK_DATA } from '../utils/config.js?v=49';
import { textureGenerator } from '../render/textures.js?v=49';
import { RECIPES } from '../crafting/crafting.js?v=49';
import { iconFor, itemLabel, speak, wordOf } from '../english/english.js?v=49';
import { BLOCKS, ITEMS } from '../utils/config.js?v=49';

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
    this.game = game; document.querySelector('[data-action="inventory"]')?.addEventListener('click',()=>{try{this.open('inventory');}catch(e){console.warn(e);}});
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
      if (el.dataset.speak) { speak(el.dataset.speak); return; }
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
        full ? '退出全屏' : '全屏',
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
    icon($('[data-action=sound]'), mute ? 'mute' : 'sound', mute ? '打开声音' : '静音');
    icon(
      $('[data-action=music]'),
      this.music.playing ? 'pause' : 'note',
      this.music.playing ? '暂停音乐' : '播放音乐',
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
          this.toast('这个浏览器不能全屏');
        }
        return;
      case 'create': {
        const seed = $('#seed').value.trim() || 'Valley ' + Math.random().toString(36).slice(2, 8);
        return g.start(seed);
      }
      default:
        this.open(action);
    }
  }

  open(page) {
    const g = this.game;
    if (page === 'collection') { g.english.showCollection(); return; }
    if (page === 'daily') { g.english.showDaily(); return; }
    if (page === 'pause' && performance.now() < (g.suppressPauseUntil || 0)) return;
    if (g.state === 'playing') {
      cancelAnimationFrame(g.frame);
      g.controls.clear();
      g.save();
    }
    g.state = page;
    if (document.pointerLockElement) document.exitPointerLock();
    $('#hud').hidden = true; if (page === 'home') { document.body.classList.add('on-title'); try { speechSynthesis.cancel(); } catch (e) {} document.querySelectorAll('#bp-hud,#bp-choose,#villageBtn,#englishBtn,#questBar,#flashBtn,#modeBtn,#farmBtn,#animalBtn,#buildPanel,#bpBar,#dailyPanel,#namePanel,#needTool,#mineBar,.sentence-bubble').forEach(e => e.style.display = 'none'); }
    $('#toast').hidden = true;
    const titles = {
      pause: '暂停',
      controls: '操作说明',
      settings: '设置',
      credits: '制作人员',
      worlds: '世界',
      inventory: '背包',
      collection: '📖 图鉴',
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
    } else if (['pause', 'inventory', 'collection'].includes(g.state)) g.resume();
    else this.open('pause');
  }

  pause() {
    const actions = [
      ['resume', '继续游戏', true],
      ['collection', '📖 图鉴'],
      ['worlds', '世界'],
      ['settings', '设置'],
      ['controls', '操作说明'],
      ['home', '保存并退出'],
    ];
    this.content.innerHTML = stack(actions);
  }
  collection() {
    this.content.innerHTML = this.game.english.collectionHTML() +
      '<button class="glass" id="colClose" style="width:100%;margin-top:14px;font-size:22px;font-weight:900;padding:16px">返回游戏</button>';
    this.content.querySelector('#colClose').onclick = () => {
      const g = this.game;
      g.suppressPauseUntil = performance.now() + 1500;
      this.panel.close();
      this.panel.removeAttribute('open');
      g.state = 'playing';
      document.querySelector('#hud').hidden = false;
      g.ui.updateHotbar();
      g.lastTime = performance.now();
      g.loop(g.lastTime);
      g.ui.toast('点一下画面，继续玩');
    };
  }

  worlds() {
    this.content.innerHTML =
      '<label>世界名字<input id="seed" type="text" maxlength="48" placeholder="留空随机"></label>' +
      button('create', '创建或打开世界', true) +
      '<p>存档保存在这个浏览器里</p><div class="stack"></div>';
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
      ['移动', 'W A S D'],
      ['转视角', '鼠标或拖动'],
      ['跳 / 游泳上浮', '空格'],
      ['加速跑 / 潜行', 'Z / Shift'],
      ['挖 / 放方块', '左键 / 右键'],
      ['键盘挖 / 放', 'Q / R'],
      ['选装备栏', '1–9 或滚轮'],
      ['背包', 'E'],
      ['图鉴', '点 📖 按钮'],
      ['暂停', 'Esc 或 P'],
    ];
    this.content.innerHTML =
      rows.map(([a, b]) => '<div class="row">' + a + '<kbd>' + b + '</kbd></div>').join('') +
      '<p>平板上：左摇杆移动，拖屏幕转视角，点「挖」「放」按钮。</p>';
  }

  settings() {
    const s = this.game.settings;
    const sliders = [
      ['sensitivity', '视角灵敏度', 1, 12],
      ['distance', '视距（区块）', 3, 10],
      ['volume', '音量', 0, 100],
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
      '<label class="row">画质<select><option>Low</option><option>Balanced</option><option>High</option></select></label>' +
      stack([
        ['music', this.music.playing ? '暂停音乐' : '播放音乐'],
        ['screen', '全屏开关'],
        ['close', '完成', true],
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
      '<img src="assets/block.svg" alt=""><h2>ZJ CRAFT</h2>' +
      '<p>作者 <a href="https://github.com/wyzuk" target="_blank" rel="noopener">Wyzuk</a></p>' +
      '<p>Browser edition rebuilt with OpenAI Codex. Title artwork created with OpenAI Imagegen.</p>' +
      '<p>Original music</p><div id="songs"></div>' +
      '<p>Built with <a href="assets/vendor/three.txt" target="_blank">Three.js</a>, <a href="assets/vendor/simplex-noise.txt" target="_blank">Simplex Noise</a> and <a href="assets/vendor/nunito.txt" target="_blank">Nunito Sans</a>.</p>' +
      button('close', '返回', true);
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
    el.title = item && item.id ? itemLabel(item.id) || (BLOCK_DATA[item.id]?.name || String(item.id)) : '空';
    el.setAttribute('aria-label', el.title); if (item && item.id) el.dataset.itemId = item.id;
    if (item)
      el.innerHTML =
        '<img alt="" draggable="false" src="' +
        iconFor(item.id) +
        '">' +
        (numbered && item.id && item.count>0 ? '<small>' + item.count + '</small>' : '');
    return el;
  }
  furnace(x, y, z) {
    const g = this.game, inv = g.player.inventory;
    const count = (id) => inv.slots.reduce((n, it) => n + (it?.id === id ? it.count : 0), 0);
    const consume = (id) => inv.removeItem(inv.slots.findIndex((it) => it?.id === id));
    if (g.state === 'playing') { cancelAnimationFrame(g.frame); g.controls.clear(); g.save(); }
    g.state = 'inventory';
    if (document.pointerLockElement) document.exitPointerLock();
    document.querySelector('#hud').hidden = true;
    document.querySelector('#heading').textContent = '🔥 熔炉 furnace';
    this.panel.className = 'glass inventory';
    const row = (oreId, ingotId) => {
      const can = count(oreId) > 0 && count(ITEMS.COAL) > 0;
      return '<button class="glass" data-smelt="' + ingotId + '"' + (can ? '' : ' disabled') + '>' +
        (ingotId === ITEMS.DIAMOND ? '提炼' : '熔炼') + ' <b>' + wordOf(ingotId).en + '</b> <small>' + wordOf(ingotId).cn + '</small>' +
        ' · 需要 1 ' + itemLabel(oreId) + '（有' + count(oreId) + '）+ 1 coal 煤（有' +
        count(ITEMS.COAL) + '）</button>';
    };
    this.content.innerHTML =
      '<p class="big-note">放矿石和煤，点熔炼，读对英文出锭。不算燃料，不用等！</p>' +
      row(BLOCKS.IRON_ORE, ITEMS.IRON_INGOT) + row(BLOCKS.GOLD_ORE, ITEMS.GOLD_INGOT) + row(BLOCKS.DIAMOND_ORE, ITEMS.DIAMOND) +
      '<button class="glass" id="furnaceTake">收回熔炉</button>' +
      stack([['close', '返回游戏', true]]);
    this.content.querySelectorAll('[data-smelt]').forEach((el) => {
      el.onclick = () => {
        const ingotId = el.dataset.smelt;
        const oreId = ingotId === ITEMS.IRON_INGOT ? BLOCKS.IRON_ORE : BLOCKS.GOLD_ORE;
        this.panel.close();
        g.english.gateCraft(ingotId, () => {
          consume(oreId); consume(ITEMS.COAL);
          inv.addItem(ingotId, 1);
          g.english.questEvent('smelt:' + ingotId);
          g.ui.updateHotbar();
          this.furnace(x, y, z);
        }, () => this.furnace(x, y, z));
      };
    });
    this.content.querySelector('#furnaceTake').onclick = () => {
      g.world.setBlock(x, y, z, BLOCKS.AIR);
      inv.addItem(BLOCKS.FURNACE, 1);
      g.ui.updateHotbar();
      this.close();
    };
    if (!this.panel.open) this.panel.showModal();
  }
  inventory() { if (this.game.player.inventory.normalize) this.game.player.inventory.normalize();
    const p = this.game.player,
      inv = p.inventory;
    this.content.innerHTML =
      '<p class="big-note">装备栏（点一格选中）</p><div class="grid"></div><p class="big-note">背包</p><div class="grid"></div>';
    const [bar, grid] = this.content.querySelectorAll('.grid');
    inv.slots.slice(0, 9).forEach((item, i) => {
      const el = this.slot(item, i === p.selectedSlot, true);
      el.onclick = () => {
        p.selectedSlot = i;
        this.inventory();
      };
      bar.append(el);
    });
    const items = inv.slots.slice(9);
    items.forEach((item, i) => {
      const el = this.slot(item, false, true);
      el.onclick = () => {
        inv.slots[i + 9] = inv.getSlot(p.selectedSlot);
        inv.slots[p.selectedSlot] = item;
        this.inventory();
      };
      grid.append(el);
    });
    {
      // 熔炼入口也放在背包里，孩子不用先把熔炉放地上才找得到
      const count = (id) => inv.slots.reduce((n, it) => n + (it?.id === id ? it.count : 0), 0);
      const note = document.createElement('p');
      note.className = 'big-note';
      note.textContent = '🔥 熔炼（也可以把熔炉放到地上，点它熔炼）';
      this.content.append(note);
      for (const [oreId, ingotId] of [[BLOCKS.IRON_ORE, ITEMS.IRON_INGOT], [BLOCKS.GOLD_ORE, ITEMS.GOLD_INGOT], [BLOCKS.DIAMOND_ORE, ITEMS.DIAMOND]]) {
        const el = document.createElement('button');
        el.className = 'glass';
        el.innerHTML = (ingotId === ITEMS.DIAMOND ? '提炼' : '熔炼') + ' <b>' + wordOf(ingotId).en + '</b> <small>' + wordOf(ingotId).cn +
          '</small> · 需要 1 ' + itemLabel(oreId) + '（有' + count(oreId) + '）+ 1 coal 煤（有' +
          count(ITEMS.COAL) + '）';
        el.disabled = count(oreId) < 1 || count(ITEMS.COAL) < 1;
        el.onclick = () => {
          this.panel.close();
          this.game.english.gateCraft(ingotId, () => {
            inv.removeItem(inv.slots.findIndex((it) => it?.id === oreId));
            inv.removeItem(inv.slots.findIndex((it) => it?.id === ITEMS.COAL));
            inv.addItem(ingotId, 1);
            this.game.english.questEvent('smelt:' + ingotId);
            this.game.ui.updateHotbar();
            this.game.ui.open('inventory');
          }, () => this.game.ui.open('inventory'));
        };
        this.content.append(el);
      }
      for (const recipe of RECIPES) {
        const inputs = recipe.input.flat().filter((id) => id !== null && id !== undefined);
        const needs = [...new Set(inputs)].map((id) => ({
          id,
          count: inputs.filter((input) => input === id).length,
          available: inv.slots.reduce((sum, it) => sum + (it?.id === id ? it.count : 0), 0),
        }));
        const el = document.createElement('button');
        el.className = 'glass';
        const w = wordOf(recipe.output.id);
        el.innerHTML =
          '合成 <b>' + (w ? w.en : BLOCK_DATA[recipe.output.id].name) + '</b> ' +
          '<small>' + (w ? w.cn : '') + '</small> ×' + recipe.output.count +
          ' · 需要 ' +
          needs.map((n) => n.count + ' ' + itemLabel(n.id) + '（有' + n.available + '）').join(' + ');
        el.disabled = needs.some((n) => n.available < n.count);
        el.onclick = () => {
          const doCraft = () => {
            const before = inv.slots.map((it) => (it ? { ...it } : null));
            for (const ingredient of inputs)
              inv.removeItem(inv.slots.findIndex((it) => it?.id === ingredient));
            if (inv.addItem(recipe.output.id, recipe.output.count)) inv.slots = before;
            this.game.english.questEvent('craft:' + recipe.output.id);
            this.game.ui.open('inventory');
          };
          this.panel.close();
          this.game.english.gateCraft(recipe.output.id, doCraft, () =>
            this.game.ui.open('inventory'));
        };
        this.content.append(el);
      }
    }
  }
  updateHotbar() { if (this.game.player.inventory.normalize) this.game.player.inventory.normalize();
    const p = this.game.player;
    $('#hotbar').replaceChildren(
      ...p.inventory.slots.slice(0, 9).map((item, i) => {
        const el = this.slot(item, i === p.selectedSlot, true);
        el.onclick = () => this.game.select(i);
        return el;
      }),
    );
  }
  updateHUD() {
    const p = this.game.player,
      pos = p.position;
    const zone = this.game.world.biomeAt(pos.x, pos.z);
    const zoneCn = { Shore: '海岸', River: '河边', Snowfields: '雪原', Dunes: '沙丘',
      Woodland: '森林', Meadow: '草原', Highlands: '高地' }[zone.name] || zone.name;
    const name = (pos.y < 16 ? '洞穴' : zoneCn);
    if ($('#status').textContent !== name) $('#status').textContent = name;
  }
}
