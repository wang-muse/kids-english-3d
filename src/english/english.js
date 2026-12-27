/**
 * 英语跟读层：第一次挖到新方块弹单词卡跟读解锁图鉴；
 * 合成时读全称，读对才成功；试3次不过放行不给星。
 */
import { BLOCKS } from '../utils/config.js';
import { textureGenerator } from '../render/textures.js';

// 词库数据：以后加词只加这里
export const WORDS = {
  [BLOCKS.GRASS]: { en: 'grass block', cn: '草方块', ex: 'I see a grass block.' },
  [BLOCKS.DIRT]: { en: 'dirt', cn: '泥土', ex: 'I dig the dirt.' },
  [BLOCKS.STONE]: { en: 'stone', cn: '石头', ex: 'I need stone.' },
  [BLOCKS.COBBLESTONE]: { en: 'cobblestone', cn: '圆石', ex: 'I build with cobblestone.' },
  [BLOCKS.SAND]: { en: 'sand', cn: '沙子', ex: 'Sand is soft.' },
  [BLOCKS.GRAVEL]: { en: 'gravel', cn: '沙砾', ex: 'I walk on gravel.' },
  [BLOCKS.OAK_LOG]: { en: 'oak log', cn: '橡木原木', ex: 'I cut an oak log.' },
  [BLOCKS.LEAVES]: { en: 'leaves', cn: '树叶', ex: 'Leaves are green.' },
  [BLOCKS.WOOD_PLANKS]: { en: 'oak planks', cn: '橡木木板', ex: 'I make oak planks.' },
  [BLOCKS.COAL_ORE]: { en: 'coal ore', cn: '煤矿石', ex: 'I found coal ore.' },
  [BLOCKS.IRON_ORE]: { en: 'iron ore', cn: '铁矿石', ex: 'I found iron ore.' },
  [BLOCKS.GOLD_ORE]: { en: 'gold ore', cn: '金矿石', ex: 'Gold ore is shiny.' },
  [BLOCKS.DIAMOND_ORE]: { en: 'diamond ore', cn: '钻石矿石', ex: 'I want diamond ore.' },
  [BLOCKS.GLASS]: { en: 'glass', cn: '玻璃', ex: 'Glass is clear.' },
  [BLOCKS.BRICKS]: { en: 'bricks', cn: '砖块', ex: 'I build with bricks.' },
  [BLOCKS.CRAFTING_TABLE]: { en: 'crafting table', cn: '合成台', ex: 'I use a crafting table.' },
  [BLOCKS.FURNACE]: { en: 'furnace', cn: '熔炉', ex: 'The furnace is hot.' },
  [BLOCKS.TORCH]: { en: 'torch', cn: '火把', ex: 'A torch is bright.' },
  [BLOCKS.FLOWER_RED]: { en: 'red flower', cn: '红花', ex: 'A red flower.' },
  [BLOCKS.FLOWER_YELLOW]: { en: 'yellow flower', cn: '黄花', ex: 'A yellow flower.' },
  [BLOCKS.TALL_GRASS]: { en: 'tall grass', cn: '高草', ex: 'Tall grass is green.' },
  [BLOCKS.SNOW_GRASS]: { en: 'snowy grass', cn: '雪草方块', ex: 'Snowy grass is white.' },
  [BLOCKS.CACTUS]: { en: 'cactus', cn: '仙人掌', ex: 'A cactus is sharp.' },
};
export const wordOf = (id) => WORDS[id] || null;
export const itemLabel = (id) => {
  const w = WORDS[id];
  return w ? w.en + ' ' + w.cn : '';
};

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const normalize = (s) => (s || '').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
function heardRight(heard, target) {
  const h = normalize(heard), t = normalize(target);
  if (!h) return false;
  if (h === t || h.includes(t)) return true;
  const hw = h.split(' ');
  return t.split(' ').every((w) => hw.some((x) => x === w || (w.length > 3 && x.startsWith(w.slice(0, 3)))));
}
export function speak(text) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.8;
    const v = speechSynthesis.getVoices().find((v) => /en[-_]US/i.test(v.lang)) ||
      speechSynthesis.getVoices().find((v) => /^en/i.test(v.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) {}
}

export class EnglishLayer {
  constructor(game) {
    this.game = game;
    this.isOpen = false;
    this.card = null;
    try {
      this.learned = new Set(JSON.parse(localStorage.getItem('kidsEnglish3d.learned') || '[]'));
      this.stars = Number(localStorage.getItem('kidsEnglish3d.stars') || 0);
    } catch (e) { this.learned = new Set(); this.stars = 0; }
    const el = document.createElement('div');
    el.id = 'wordCard';
    el.hidden = true;
    el.innerHTML =
      '<button id="wcClose" aria-label="关闭">✕</button>' +
      '<div id="wcTitle"></div>' +
      '<div id="wcMain"><img id="wcPic" alt=""><div><div id="wcWord"></div>' +
      '<div id="wcCn"></div><div id="wcEx"></div></div></div>' +
      '<div id="wcMsg"></div>' +
      '<div id="wcBtns"><button id="wcSpeak">🔊 听一听</button>' +
      '<button id="wcMic">🎤 我来读</button>' +
      '<button id="wcTap">我读好了</button></div>';
    document.body.append(el);
    this.el = el;
    el.querySelector('#wcSpeak').onclick = () => this.card && speak(this.card.word.en);
    el.querySelector('#wcTap').onclick = () => this.pass(true);
    el.querySelector('#wcMic').onclick = () => this.listen();
    el.querySelector('#wcClose').onclick = () => this.close(false);
    this.updateStars();
  }
  save() {
    try {
      localStorage.setItem('kidsEnglish3d.learned', JSON.stringify([...this.learned]));
      localStorage.setItem('kidsEnglish3d.stars', String(this.stars));
    } catch (e) {}
  }
  updateStars() {
    const el = document.querySelector('#starCount');
    if (el) el.textContent = '⭐ ' + this.stars;
  }
  // 第一次挖到新方块：弹卡，读对解锁+星，3次不过解锁不给星，挖过的永不弹
  onMined(blockId) {
    const word = wordOf(blockId);
    if (!word || this.learned.has(blockId) || this.isOpen) return;
    this.open({
      word, blockId, title: '✨ 新方块！读一读，解锁图鉴',
      onPass: (withStar) => {
        this.learned.add(blockId);
        if (withStar) { this.stars++; this.starBurst(); }
        this.save(); this.updateStars();
        this.game.ui.toast('图鉴解锁：' + word.en + ' ' + word.cn + (withStar ? ' ⭐' : ''));
      },
      onClose: null,
    });
  }
  // 合成：读全称，读对才成功，3次不过放行不给星
  gateCraft(blockId, doCraft, onCancel) {
    const word = wordOf(blockId);
    if (!word) { doCraft(); return; }
    this.open({
      word, blockId, title: '🔨 读对全称，才能合成',
      onPass: (withStar) => {
        if (withStar) { this.stars++; this.starBurst(); this.save(); this.updateStars(); }
        this.learned.add(blockId); this.save();
        doCraft();
      },
      onClose: onCancel,
    });
  }
  open(card) {
    this.card = { ...card, attempts: 0 };
    this.isOpen = true;
    const el = this.el;
    el.querySelector('#wcTitle').textContent = card.title;
    el.querySelector('#wcWord').textContent = card.word.en;
    el.querySelector('#wcCn').textContent = card.word.cn;
    el.querySelector('#wcEx').textContent = card.word.ex;
    el.querySelector('#wcMsg').textContent = '听一听，再大声读出来！';
    const pic = el.querySelector('#wcPic');
    try { pic.src = textureGenerator.icon(card.blockId); pic.hidden = false; }
    catch (e) { pic.hidden = true; }
    el.hidden = false;
    if (document.pointerLockElement) document.exitPointerLock();
    setTimeout(() => this.card && speak(card.word.en), 350);
  }
  close(passed, withStar) {
    const card = this.card;
    this.card = null;
    this.isOpen = false;
    this.el.hidden = true;
    this.stopMic();
    if (!card) return;
    if (passed) card.onPass(withStar);
    else if (card.onClose) card.onClose();
  }
  pass(withStar) {
    if (!this.card) return;
    this.el.querySelector('#wcMsg').textContent = withStar ? '读得好！⭐' : '没关系，这次也算你过啦！';
    setTimeout(() => this.close(true, withStar), 550);
  }
  wrong() {
    if (!this.card) return;
    this.card.attempts++;
    if (this.card.attempts >= 3) { this.pass(false); return; }
    this.el.querySelector('#wcMsg').textContent = '差一点点，再听一遍，慢慢读～';
    setTimeout(() => this.card && speak(this.card.word.en), 500);
  }
  stopMic() {
    if (this.recog) { try { this.recog.stop(); } catch (e) {} this.recog = null; }
    const b = this.el.querySelector('#wcMic');
    b.classList.remove('listening');
    b.textContent = '🎤 我来读';
  }
  listen() {
    if (!this.card) return;
    const msg = this.el.querySelector('#wcMsg');
    if (!SR) { msg.textContent = '这个浏览器听不见声音，点「我读好了」也能玩！'; return; }
    this.stopMic();
    const r = new SR();
    this.recog = r;
    r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 5;
    const b = this.el.querySelector('#wcMic');
    b.classList.add('listening');
    b.textContent = '👂 在听你读…';
    let done = false;
    r.onresult = (e) => {
      done = true;
      const alts = [...e.results[0]].map((x) => x.transcript);
      this.stopMic();
      if (alts.some((a) => heardRight(a, this.card.word.en))) this.pass(true);
      else this.wrong();
    };
    r.onerror = (e) => {
      this.stopMic();
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed')
        msg.textContent = '麦克风没打开，点「我读好了」也能玩！';
      else if (!done) this.wrong();
    };
    r.onend = () => { if (this.recog) this.stopMic(); };
    try { r.start(); } catch (e) { this.stopMic(); }
  }
  starBurst() {
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('div');
      s.className = 'starp';
      s.textContent = '⭐';
      s.style.left = 50 + (Math.random() - 0.5) * 30 + 'vw';
      s.style.top = '62vh';
      s.style.setProperty('--dx', (Math.random() - 0.5) * 320 + 'px');
      s.style.setProperty('--dy', -(120 + Math.random() * 220) + 'px');
      document.body.append(s);
      setTimeout(() => s.remove(), 1100);
    }
  }
  // 图鉴界面 HTML（解锁亮着带发音，没解锁灰着打问号）
  collectionHTML() {
    const ids = Object.keys(WORDS).map(Number);
    const got = ids.filter((id) => this.learned.has(id)).length;
    let html = '<p class="big-note">⭐ 星星 ' + this.stars + ' 颗 · 已解锁 ' + got + ' / ' + ids.length + '</p><div class="collection">';
    for (const id of ids) {
      const w = WORDS[id];
      if (this.learned.has(id)) {
        let icon = '';
        try { icon = textureGenerator.icon(id); } catch (e) {}
        html += '<div class="col-item"><img alt="" src="' + icon + '">' +
          '<div class="col-en">' + w.en + '</div><div class="col-cn">' + w.cn + '</div>' +
          '<button class="glass col-speak" data-speak="' + w.en + '">🔊</button></div>';
      } else {
        html += '<div class="col-item locked"><div class="col-q">?</div>' +
          '<div class="col-en">???</div><div class="col-cn">还没挖到</div></div>';
      }
    }
    return html + '</div>';
  }
}
