/**
 * 英语跟读层：第一次挖到新方块弹单词卡跟读解锁图鉴；
 * 合成时读全称，读对才成功；试3次不过放行不给星。
 */
import { BLOCKS, ITEMS } from '../utils/config.js?v=50';
import { TOOL_ICONS } from './toolIcons.js?v=50';
import { textureGenerator } from '../render/textures.js?v=50';

// 词库数据：以后加词只加这里
export const WORDS = { 306:{en:'small house blueprint',cn:'小房子图纸',ex:'I want a blueprint.'},307:{en:'small house',cn:'成品小房子',ex:'I want a house.'},308:{en:'medium house blueprint',cn:'中等房子图纸',ex:'I want a medium house.'},309:{en:'medium house',cn:'成品中等房子',ex:'I want a medium house.'},310:{en:'large house blueprint',cn:'大房子图纸',ex:'I want a large house.'},311:{en:'large house',cn:'成品大房子',ex:'I want a large house.'},312:{en:'mansion blueprint',cn:'豪宅图纸',ex:'I want a mansion.'},313:{en:'mansion',cn:'成品豪宅',ex:'I want a mansion.'},medium:{en:'medium',cn:'中等的',ex:'The house is medium.'},large:{en:'large',cn:'大的',ex:'The house is large.'},mansion:{en:'mansion',cn:'豪宅',ex:'I want a mansion.'},balcony:{en:'balcony',cn:'阳台',ex:'I stand on the balcony.'},garage:{en:'garage',cn:'车库',ex:'The car is in the garage.'},pool:{en:'pool',cn:'游泳池',ex:'I swim in the pool.'},fountain:{en:'fountain',cn:'喷泉',ex:'The fountain is pretty.'},stairs:{en:'stairs',cn:'楼梯',ex:'Go up the stairs.'},house:{en:'house',cn:'房子',ex:'My house is small.'},roof:{en:'roof',cn:'屋顶',ex:'The roof is red.'},door:{en:'door',cn:'门',ex:'Open the door.'},window:{en:'window',cn:'窗户',ex:'Look out the window.'},wall:{en:'wall',cn:'墙',ex:'The wall is white.'},floor:{en:'floor',cn:'地板',ex:'The floor is wood.'},garden:{en:'garden',cn:'花园',ex:'Flowers are in the garden.'},chimney:{en:'chimney',cn:'烟囱',ex:'Smoke comes from the chimney.'},blueprint:{en:'blueprint',cn:'图纸',ex:'I want a blueprint.'},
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
  [BLOCKS.FLOWER_RED]: { en: 'red flower', cn: '红花', ex: 'I see a red flower.' },
  [BLOCKS.FLOWER_YELLOW]: { en: 'yellow flower', cn: '黄花', ex: 'I see a yellow flower.' },
  [BLOCKS.TALL_GRASS]: { en: 'tall grass', cn: '高草', ex: 'Tall grass is green.' },
  [BLOCKS.SNOW_GRASS]: { en: 'snowy grass', cn: '雪草方块', ex: 'Snowy grass is white.' },
  [BLOCKS.CACTUS]: { en: 'cactus', cn: '仙人掌', ex: 'A cactus is sharp.' },
  [BLOCKS.APPLE]: { en: 'apple', cn: '苹果', ex: 'I eat an apple.' },
  [BLOCKS.CARROT]: { en: 'carrot', cn: '胡萝卜', ex: 'A carrot is orange.' },
  [BLOCKS.PUMPKIN]: { en: 'pumpkin', cn: '南瓜', ex: 'A pumpkin is big.' },
  [BLOCKS.WHEAT]: { en: 'wheat', cn: '小麦', ex: 'Wheat is yellow.' },
  [BLOCKS.TOMATO]: { en: 'tomato', cn: '西红柿', ex: 'A tomato is red.' },
  [BLOCKS.CORN]: { en: 'corn', cn: '玉米', ex: 'I like corn.' },
  36: { en: 'chair', cn: '椅子', ex: 'Sit on the chair.' },
  37: { en: 'table', cn: '桌子', ex: 'The table is big.' },
  38: { en: 'lamp', cn: '灯', ex: 'The lamp is bright.' },
  39: { en: 'bed', cn: '床', ex: 'I sleep in bed.' },
  40: { en: 'bookshelf', cn: '书架', ex: 'The books are on the bookshelf.' },
  201: { en: 'cat', cn: '猫', ex: 'The cat is cute.' },
  202: { en: 'kite', cn: '风筝', ex: 'My kite can fly.' },   301: { en: 'chair blueprint', cn: '椅子图纸', ex: 'I have a chair blueprint.' },   302: { en: 'table blueprint', cn: '桌子图纸', ex: 'I have a table blueprint.' },   303: { en: 'lamp blueprint', cn: '台灯图纸', ex: 'I have a lamp blueprint.' },   304: { en: 'bed blueprint', cn: '床图纸', ex: 'I have a bed blueprint.' },   305: { en: 'bookshelf blueprint', cn: '书架图纸', ex: 'I have a bookshelf blueprint.' },
};
Object.assign(WORDS, {
  [ITEMS.STICK]: { en: 'stick', cn: '木棍', ex: 'I have a stick.' },
  [ITEMS.COAL]: { en: 'coal', cn: '煤', ex: 'Coal is black.' },
  [ITEMS.IRON_INGOT]: { en: 'iron ingot', cn: '铁锭', ex: 'I made an iron ingot.' },
  [ITEMS.GOLD_INGOT]: { en: 'gold ingot', cn: '金锭', ex: 'A gold ingot shines.' },
  [ITEMS.DIAMOND]: { en: 'diamond', cn: '钻石', ex: 'I want a diamond.' },
  [ITEMS.WOOD_PICKAXE]: { en: 'wooden pickaxe', cn: '木镐', ex: 'I need a wooden pickaxe.' },
  [ITEMS.STONE_PICKAXE]: { en: 'stone pickaxe', cn: '石镐', ex: 'I need a stone pickaxe.' },
  [ITEMS.IRON_PICKAXE]: { en: 'iron pickaxe', cn: '铁镐', ex: 'I need an iron pickaxe.' },
  [ITEMS.GOLD_PICKAXE]: { en: 'golden pickaxe', cn: '金镐', ex: 'A golden pickaxe shines.' },
  [ITEMS.DIAMOND_PICKAXE]: { en: 'diamond pickaxe', cn: '钻石镐', ex: 'A diamond pickaxe is strong.' },
  [ITEMS.STONE_AXE]: { en: 'stone axe', cn: '石斧', ex: 'I cut with a stone axe.' },
  [ITEMS.IRON_AXE]: { en: 'iron axe', cn: '铁斧', ex: 'I cut with an iron axe.' },
  cow: { en: 'cow', cn: '奶牛', ex: 'The cow says moo.' },
  pig: { en: 'pig', cn: '小猪', ex: 'The pig is pink.' },
  chicken: { en: 'chicken', cn: '小鸡', ex: 'The chicken lays eggs.' },
  egg: { en: 'egg', cn: '鸡蛋', ex: 'I see an egg.' },
  milk: { en: 'milk', cn: '牛奶', ex: 'I drink milk.' },
  fish: { en: 'fish', cn: '鱼', ex: 'The fish can swim.' },
});
export const wordOf = (id) => WORDS[id] || null;
const _iconCache = {};
function iconForRaw(id) {
  if (TOOL_ICONS[id]) return TOOL_ICONS[id];
  if (typeof id === 'number') return textureGenerator.icon(id);
  if (_iconCache[id]) return _iconCache[id];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const poly = (pts, fill) => { x.fillStyle = fill; x.beginPath();
    pts.forEach(([a,b],i)=> i?x.lineTo(a,b):x.moveTo(a,b)); x.closePath(); x.fill(); };
  if (id === 'stick') { x.strokeStyle='#8a5a2b'; x.lineWidth=9; x.lineCap='round';
    x.beginPath(); x.moveTo(14,54); x.lineTo(50,12); x.stroke();
    x.strokeStyle='#a9743a'; x.lineWidth=4; x.beginPath(); x.moveTo(20,50); x.lineTo(50,16); x.stroke(); }
  else if (id === 'coal') { poly([[14,44],[24,20],[44,14],[54,34],[46,52],[22,54]],'#26262b');
    poly([[24,34],[34,22],[42,30],[34,42]],'#4a4a55'); }
  else if (id === 'iron_ingot' || id === 'gold_ingot') {
    const main = id==='iron_ingot' ? '#cfd4da' : '#f2c53d', dark = id==='iron_ingot' ? '#9aa1ab' : '#c9961a';
    poly([[10,42],[20,26],[44,26],[54,42]],main); poly([[10,42],[54,42],[50,52],[14,52]],dark);
    x.fillStyle='rgba(255,255,255,.7)'; x.fillRect(22,30,16,4); }
  else if (id === 'diamond') { poly([[18,14],[46,14],[56,28],[32,54],[8,28]],'#54d8e8');
    poly([[18,14],[32,28],[8,28]],'#9beef7'); poly([[46,14],[56,28],[32,28]],'#2fb3c9'); }
  else if (id === 'egg') { x.fillStyle = '#fff8ee'; x.strokeStyle = '#d8c49a'; x.lineWidth = 3; x.beginPath(); x.ellipse(32, 34, 16, 21, 0, 0, 7); x.fill(); x.stroke(); }
  else if (id === 'milk') { x.fillStyle = '#ffffff'; x.fillRect(20, 20, 24, 36); poly([[20,20],[32,10],[44,20]], '#e8f2ff'); x.fillStyle = '#4a90d9'; x.fillRect(20, 30, 24, 8); x.fillRect(20, 46, 24, 5); }
  else if (id === 'fish') { poly([[44,32],[60,18],[60,46]], '#e8762b'); x.fillStyle = '#f59a3c'; x.beginPath(); x.ellipse(30, 32, 20, 13, 0, 0, 7); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(20, 28, 3, 0, 7); x.fill(); }
  else if (id === 'cow' || id === 'pig' || id === 'chicken') {
    const face = id === 'cow' ? '#f5f0e8' : id === 'pig' ? '#f4a7b9' : '#ffffff';
    x.fillStyle = face; x.fillRect(14, 16, 36, 34);
    if (id === 'cow') { x.fillStyle = '#5a4632'; x.fillRect(14, 16, 14, 12); x.fillRect(38, 34, 12, 12);
      x.fillStyle = '#e8dcc8'; x.fillRect(8, 10, 8, 6); x.fillRect(48, 10, 8, 6);
      x.fillStyle = '#f4b8c4'; x.fillRect(22, 38, 20, 12); }
    if (id === 'pig') { x.fillStyle = '#e87f9c'; x.fillRect(24, 34, 16, 12);
      x.fillStyle = '#c65b7d'; x.fillRect(28, 38, 3, 5); x.fillRect(34, 38, 3, 5); }
    if (id === 'chicken') { x.fillStyle = '#e8322a'; x.fillRect(26, 6, 12, 10);
      x.fillStyle = '#f2a81d'; poly([[26,36],[38,36],[32,46]], '#f2a81d'); }
    x.fillStyle = '#222'; x.fillRect(21, 27, 5, 6); x.fillRect(38, 27, 5, 6);
  }
  return (_iconCache[id] = c.toDataURL());
}
export const PLACEHOLDER_ICON='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="12" fill="#ffe9b8"/><text x="32" y="46" font-size="38" text-anchor="middle" fill="#8a5a2b">?</text></svg>'); export function iconFor(id){try{if(id>=306&&id<=313){const bp=id%2===0;const tier=(id-306)>>1;const roofC=['#b3543f','#3e9b4f','#4a7fc9','#b8860b'][tier];return 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 48 48">'+(bp?'<rect x="5" y="3" width="38" height="42" rx="3" fill="#d9b878" stroke="#8a6a3b" stroke-width="2"/>':'')+'<path d="M10 25 L24 12 L38 25" fill="none" stroke="'+(bp?'#6b4a24':roofC)+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 23 V39 H34 V23" fill="'+(bp?'none':'#f3e2c2')+'" stroke="'+(bp?'#6b4a24':'#8a6a3b')+'" stroke-width="3" stroke-linejoin="round"/><rect x="21" y="30" width="6" height="9" fill="'+(bp?'none':'#8a5a34')+'" stroke="#6b4a24" stroke-width="2"/><rect x="16.5" y="26" width="5" height="5" fill="'+(bp?'none':'#bfe3f2')+'" stroke="#6b4a24" stroke-width="1.6"/></svg>');}if(id>=301&&id<=305)return 'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="12" fill="#bbdefb"/><text x="32" y="46" font-size="36" text-anchor="middle">📐</text></svg>');return iconForRaw(id)||PLACEHOLDER_ICON;}catch(e){console.warn('iconFor fallback',id,e);return PLACEHOLDER_ICON;}} export const itemLabel = (id) => {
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
export function speak(text) { const home = document.querySelector('#home'); if (document.body.classList.contains('on-title') || (home && !home.hidden)) return;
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
    this.initFeatures();
  }
  save() {
    try {
      localStorage.setItem('kidsEnglish3d.learned', JSON.stringify([...this.learned]));
      localStorage.setItem('kidsEnglish3d.stars', String(this.stars));
    } catch (e) {}
  }
  updateStars() {
    const el = document.querySelector('#starCount');
    if (el) el.textContent = '🪙 ' + this.stars;
  }
  // 第一次挖到新方块：弹卡，读对解锁+星，3次不过解锁不给星，挖过的永不弹
  onMined(blockId) {
    const word = wordOf(blockId);
    if (!word || this.isOpen) return;
    const crops = [BLOCKS.APPLE, BLOCKS.CARROT, BLOCKS.PUMPKIN, BLOCKS.WHEAT, BLOCKS.TOMATO, BLOCKS.CORN];
    if (this.game.seed === 'Farm' && crops.includes(blockId)) {
      this.dailyCount('pick', 3);
      if (this.learned.has(blockId) && !this.dailyState().done['crop:' + blockId]) {
        this.open({ word, blockId, title: '📅 每日复习！读一读', onPass: (withStar) => { this.dailyDone('crop:' + blockId); if (withStar) { this.stars += 2; this.starBurst(); } this.save(); this.updateStars(); }, onClose: null });
        return;
      }
    }
    if (this.learned.has(blockId)) return;
    this.open({
      word, blockId, title: '✨ 新方块！读一读，解锁图鉴',
      onPass: (withStar) => {
        this.learned.add(blockId);
        if (withStar) { this.stars += 2; this.starBurst(); }
        this.save(); this.updateStars();
        this.game.ui.toast('图鉴解锁：' + word.en + ' ' + word.cn + (withStar ? ' 🪙' : ''));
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
        if (withStar) { this.stars += 2; this.starBurst(); this.save(); this.updateStars(); }
        this.learned.add(blockId); this.save();
        doCraft();
      },
      onClose: onCancel,
    });
  }
  addCoins(n) { this.stars += n; this.updateStars(); this.save(); }
  open(card) { if (Date.now() - (this.lastReadAt || 0) < 60000) { this.game.ui.toast('👀 ' + (card.word?.en || '') + ' ' + (card.word?.cn || '')); if (card.word?.en) speak(card.word.en); card.onPass?.(false); card.onClose?.(); return; } this.lastReadAt = Date.now();
    this.card = { ...card, attempts: 0 };
    this.isOpen = true;
    const el = this.el;
    el.querySelector('#wcTitle').textContent = card.title;
    el.querySelector('#wcWord').textContent = card.word.en;
    el.querySelector('#wcCn').textContent = card.word.cn;
    el.querySelector('#wcEx').textContent = card.word.ex;
    el.querySelector('#wcMsg').textContent = '听一听，再大声读出来！';
    const pic = el.querySelector('#wcPic');
    try { pic.src = iconFor(card.blockId); pic.hidden = false; }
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
    this.el.querySelector('#wcMsg').textContent = withStar ? '读得好！🪙+2' : '没关系，这次也算你过啦！';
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
      s.textContent = '🪙';
      s.style.left = 50 + (Math.random() - 0.5) * 30 + 'vw';
      s.style.top = '62vh';
      s.style.setProperty('--dx', (Math.random() - 0.5) * 320 + 'px');
      s.style.setProperty('--dy', -(120 + Math.random() * 220) + 'px');
      document.body.append(s);
      setTimeout(() => s.remove(), 1100);
    }
  }
  // ===== 任务线 =====
  initFeatures() {
    this.quests = [
      { cn: '砍3块橡木原木', en: 'Chop 3 oak logs', ev: 'mine:' + BLOCKS.OAK_LOG, need: 3 },
      { cn: '做一个合成台', en: 'Make a crafting table', ev: 'craft:' + BLOCKS.CRAFTING_TABLE, need: 1 },
      { cn: '做一把木镐', en: 'Make a wooden pickaxe', ev: 'craft:' + ITEMS.WOOD_PICKAXE, need: 1 },
      { cn: '挖3块石头', en: 'Mine 3 stones', ev: 'mine:' + BLOCKS.STONE, need: 3 },
      { cn: '做一把石镐', en: 'Make a stone pickaxe', ev: 'craft:' + ITEMS.STONE_PICKAXE, need: 1 },
      { cn: '挖3块铁矿石', en: 'Mine 3 blocks of iron ore', ev: 'mine:' + BLOCKS.IRON_ORE, need: 3 },
      { cn: '熔3块铁锭', en: 'Smelt 3 iron ingots', ev: 'smelt:' + ITEMS.IRON_INGOT, need: 3 },
      { cn: '做一把铁镐', en: 'Make an iron pickaxe', ev: 'craft:' + ITEMS.IRON_PICKAXE, need: 1 },
      { cn: '挖1块钻石矿石', en: 'Mine a diamond ore', ev: 'mine:' + BLOCKS.DIAMOND_ORE, need: 1 },
      { cn: '去农场摘3个苹果', en: 'Pick 3 apples', ev: 'mine:' + BLOCKS.APPLE, need: 3 },
      { cn: '拔3根胡萝卜', en: 'Pick 3 carrots', ev: 'mine:' + BLOCKS.CARROT, need: 3 },
      { cn: '摘2个西红柿', en: 'Pick 2 tomatoes', ev: 'mine:' + BLOCKS.TOMATO, need: 2 },
      { cn: '收3穗小麦', en: 'Pick 3 wheat', ev: 'mine:' + BLOCKS.WHEAT, need: 3 },
      { cn: '掰2根玉米', en: 'Pick 2 corn', ev: 'mine:' + BLOCKS.CORN, need: 2 },
      { cn: '抱1个大南瓜', en: 'Pick a pumpkin', ev: 'mine:' + BLOCKS.PUMPKIN, need: 1 },
      { cn: '认识奶牛', en: 'Meet a cow', ev: 'animal:cow', need: 1 },
      { cn: '认识小猪', en: 'Meet a pig', ev: 'animal:pig', need: 1 },
      { cn: '认识小鸡', en: 'Meet a chicken', ev: 'animal:chicken', need: 1 },
      { cn: '喂奶牛吃小麦', en: 'Feed the cow', ev: 'feed:cow', need: 1 },
      { cn: '喂小猪吃胡萝卜', en: 'Feed the pig', ev: 'feed:pig', need: 1 },
      { cn: '喂小鸡吃玉米', en: 'Feed the chicken', ev: 'feed:chicken', need: 1 },
    ];
    try {
      const q = JSON.parse(localStorage.getItem('kidsEnglish3d.quest') || '{}');
      this.questIdx = q.idx || 0; this.questProg = q.prog || 0;
      this.buildUnlocked = new Set(JSON.parse(localStorage.getItem('kidsEnglish3d.build') || '[]'));
      this.houseName = localStorage.getItem('kidsEnglish3d.houseName') || '';
      this.fed = new Set(JSON.parse(localStorage.getItem('kidsEnglish3d.fed') || '[]'));
    } catch (e) { this.questIdx = 0; this.questProg = 0; this.buildUnlocked = new Set(); this.houseName = ''; this.fed = new Set(); }
    this.buildMode = false;
    this.flash = new Map(); // "x,y,z" -> {id, sprite, double}
    this.blueprint = null;
    // DOM
    const bar = document.createElement('div');
    bar.id = 'questBar'; document.body.append(bar); this.questBar = bar;
    const fb = document.createElement('button');
    fb.id = 'flashBtn'; fb.hidden = true;
    fb.textContent = '✨ 闪光方块！读对单词，双倍掉落';
    fb.onclick = () => this.readFlash();
    document.body.append(fb); this.flashBtn = fb;
    const mb = document.createElement('button');
    mb.id = 'modeBtn'; mb.textContent = ''; mb.hidden = true; mb.style.display = 'none';
    mb.onclick = () => this.toggleBuildMode();
    document.body.append(mb); this.modeBtn = mb;
    const farm = document.createElement('button');
    farm.id = 'farmBtn'; farm.hidden = true;
    farm.onclick = () => {
      const toFarm = this.game.seed !== 'Farm';
      this.game.portalTo(toFarm ? 'Farm' : 'Sunlit Valley');
      this.game.ui.toast(toFarm ? '🚜 到农场啦！摘苹果、拔胡萝卜吧' : '⛏ 回到矿场啦');
      if (toFarm) speak('Welcome to the farm!');
    };
    document.body.append(farm); this.farmBtn = farm;
    const ab = document.createElement('button');
    ab.id = 'animalBtn'; ab.hidden = true;
    ab.onclick = () => this.talkAnimal();
    document.body.append(ab); this.animalBtn = ab;
    this.animals = [];
    const dp = document.createElement('div');
    dp.id = 'dailyPanel'; dp.hidden = true;
    document.body.append(dp); this.dailyPanel = dp;
    const panel = document.createElement('div');
    panel.id = 'buildPanel'; panel.hidden = true;
    document.body.append(panel); this.buildPanel = panel;
    const bp = document.createElement('div');
    bp.id = 'bpBar'; bp.hidden = true;
    document.body.append(bp); this.bpBar = bp;
    this.updateQuestBar();
    this.checkQuestAuto();
  setInterval(() => this.scanFlash(), 2600);
    setInterval(() => this.pulseFlash(), 120);
  }
  saveQuest() {
    try { localStorage.setItem('kidsEnglish3d.quest',
      JSON.stringify({ idx: this.questIdx, prog: this.questProg })); } catch (e) {}
  }
  updateQuestBar() {
    const q = this.quests[this.questIdx];
    this.questBar.innerHTML = q
      ? '🎯 任务：<b>' + q.cn + '</b> <span>' + q.en + '</span>（' + this.questProg + '/' + q.need + '）'
      : '🏆 任务全部完成！你太棒了 All quests done!';
  }
  checkQuestAuto() {
    let q = this.quests[this.questIdx];
    while (q && ((q.ev.startsWith('animal:') && this.learned.has(q.ev.slice(7))) ||
      (q.ev.startsWith('feed:') && this.fed && this.fed.has(q.ev.slice(5))))) {
      this.questIdx++; this.questProg = 0;
      this.stars += 5; this.save(); this.updateStars();
      q = this.quests[this.questIdx];
    }
    this.saveQuest(); this.updateQuestBar();
  }
  questEvent(ev) {
    const q = this.quests[this.questIdx];
    if (!q || q.ev !== ev) return;
    this.questProg++;
    if (this.questProg >= q.need) {
      this.questIdx++; this.questProg = 0;
      this.stars += 5; this.save(); this.updateStars(); this.starBurst();
      const next = this.quests[this.questIdx];
      this.game.ui.toast('🎉 任务完成！🪙+5' + (next ? ' 新任务：' + next.cn : ' 全部完成！'));
      if (next) speak(next.en);
    }
    this.saveQuest(); this.updateQuestBar();
  this.checkQuestAuto();
  }
  // ===== 闪光方块 =====
  scanFlash() {
    const g = this.game;
    if (!g.world || g.state !== 'playing' || this.buildMode) return;
    const p = g.player.position;
    const learnedBlocks = [...this.learned].filter((id) => typeof id === 'number');
    if (!learnedBlocks.length) return;
    // 清理远的
    for (const [key, f] of this.flash) {
      const [x, y, z] = key.split(',').map(Number);
      if (Math.abs(x - p.x) > 20 || Math.abs(z - p.z) > 20) {
        g.renderer.scene.remove(f.sprite); this.flash.delete(key);
      }
    }
    if (this.flash.size >= 3) return;
    for (let tries = 0; tries < 60 && this.flash.size < 3; tries++) {
      const x = Math.floor(p.x) + Math.floor((Math.random() - 0.5) * 24);
      const z = Math.floor(p.z) + Math.floor((Math.random() - 0.5) * 24);
      for (let y = Math.floor(p.y) + 6; y > Math.floor(p.y) - 8; y--) {
        const id = g.world.getBlock(x, y, z);
        if (!learnedBlocks.includes(id)) continue;
        if (g.world.getBlock(x, y + 1, z)) continue; // 只挑露在外面的
        const key = x + ',' + y + ',' + z;
        if (this.flash.has(key)) break;
        const c = document.createElement('canvas'); c.width = c.height = 64;
        const ctx = c.getContext('2d');
        ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.fillText('✨', 32, 50);
        const spr = new THREE.Sprite(new THREE.SpriteMaterial({
          map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
        spr.position.set(x + 0.5, y + 1.15, z + 0.5);
        spr.scale.set(0.9, 0.9, 1);
        g.renderer.scene.add(spr);
        this.flash.set(key, { id, sprite: spr, double: false });
        break;
      }
    }
  }
  pulseFlash() {
    const playing = this.game.state === 'playing';
    this.questBar.hidden = !playing;
    this.modeBtn.hidden = true; this.modeBtn.style.display = 'none';
    const farmOpen = this.questIdx >= 9 || this.game.seed === 'Farm';
    this.farmBtn.hidden = !(playing && farmOpen);
    this.farmBtn.textContent = this.game.seed === 'Farm' ? '⛏ 回矿场' : '🚜 去农场';
    if (!playing) { this.buildPanel.hidden = true; this.flashBtn.hidden = true; this.bpBar.hidden = true; }
    else { if (this.blueprint) this.bpBar.hidden = false; }
    if (playing && this.buildMode) {
      this.buildPanel.hidden = false;
      if (!this.buildPanel.querySelector('[data-pal]')) this.renderPalette();
    }
    this.tickAnimals();
    const t = performance.now() / 300;
    for (const f of this.flash.values()) {
      const s = 0.85 + Math.sin(t) * 0.22;
      f.sprite.scale.set(s, s, 1);
    }
    // 瞄准闪光方块时显示读词按钮
    const tb = this.game.targetBlock;
    const key = tb ? tb.x + ',' + tb.y + ',' + tb.z : null;
    const f = key && this.flash.get(key);
    this.flashBtn.hidden = !(f && !f.double && !this.isOpen);
    this.flashTarget = f ? key : null;
  }
  readFlash() {
    const key = this.flashTarget;
    const f = key && this.flash.get(key);
    if (!f) return;
    const word = wordOf(f.id);
    this.open({
      word, blockId: f.id, title: '✨ 读对它，挖的时候双倍掉落！',
      onPass: (withStar) => {
        if (withStar) {
          f.double = true;
          this.game.ui.toast('✨ 双倍准备好啦，快挖它！');
        } else this.game.ui.toast('没读对也没关系，照样能挖，就是没有双倍');
      },
      onClose: null,
    });
  }
  flashDropBonus(x, y, z) {
    const key = x + ',' + y + ',' + z;
    const f = this.flash.get(key);
    if (!f) return 0;
    this.game.renderer.scene.remove(f.sprite);
    this.flash.delete(key);
    return f.double ? 1 : 0;
  }
  // ===== 建造模式 + 调色板读词解锁 =====
  toggleBuildMode() {
    this.buildMode = false; return;
    this.modeBtn.textContent = this.buildMode ? '⛏ 采集模式' : '🏠 建造模式';
    this.buildPanel.hidden = !this.buildMode;
    if (this.buildMode) {
      this.renderPalette();
      if (document.pointerLockElement) document.exitPointerLock();
    } else this.game.controls.requestPointerLock();
    this.game.ui.toast(this.buildMode
      ? '建造模式：方块无限，读对单词解锁调色板（按B切换）' : '采集模式：挖方块收集材料（按B切换）');
  }
  paletteIds() {
    return [BLOCKS.GRASS, BLOCKS.DIRT, BLOCKS.STONE, BLOCKS.COBBLESTONE, BLOCKS.SAND,
      BLOCKS.OAK_LOG, BLOCKS.WOOD_PLANKS, BLOCKS.LEAVES, BLOCKS.GLASS, BLOCKS.BRICKS,
      BLOCKS.CRAFTING_TABLE, BLOCKS.FURNACE, BLOCKS.TORCH, BLOCKS.FLOWER_RED,
      BLOCKS.FLOWER_YELLOW, BLOCKS.GRAVEL, 36, 37, 38, 39, 40];
  }
  renderPalette() {
    const bp = this.blueprint;
    let html = '<div class="bp-title">🎨 调色板（读对单词解锁，方块无限）</div><div class="palette">';
    for (const id of this.paletteIds()) {
      const w = wordOf(id) || { en: 'block', cn: '方块' };
      const unlocked = this.buildUnlocked.has(id) || this.learned.has(id);
      let icon = '';
      try { icon = iconFor(id); } catch (e) {} const _em = ({306:'📜🏠',307:'🏠',308:'📜🏡',309:'🏡',310:'📜🏘️',311:'🏘️',312:'📜🏰',313:'🏰',medium:'🏡',large:'🏘️',mansion:'🏰',house:'🏠',roof:'🏠',door:'🚪',window:'🪟',wall:'🧱',floor:'🟫',garden:'🌻',chimney:'🏭',blueprint:'📜',201:'🐱',202:'🪁',36:'🪑',37:'🪵',38:'💡',39:'🛏️',40:'📚'})[id]; if (_em) icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" font-size="64"><text y="64">' + _em + '</text></svg>');
      html += '<button class="pal-item' + (unlocked ? '' : ' locked') + '" data-pal="' + id + '">' +
        (icon ? '<img alt="" src="' + icon + '">' : '') +
        '<span>' + (unlocked ? w.en : '🔒 ' + w.en) + '</span><small>' + w.cn + '</small></button>';
    }
    html += '</div>';
    html += bp
      ? '<button class="glass bp-btn" id="bpStop">停下蓝图</button>'
      : '<button class="glass bp-btn" id="bpStart">🏡 小木屋蓝图</button>';
    if (this.houseName) html += '<div class="bp-title">🏠 ' + this.houseName + '</div>';
    this.buildPanel.innerHTML = html;
    this.buildPanel.querySelectorAll('[data-pal]').forEach((el) => {
      el.onclick = () => this.pickPalette(Number(el.dataset.pal));
    });
    const start = this.buildPanel.querySelector('#bpStart');
    if (start) start.onclick = () => this.startBlueprint();
    const stop = this.buildPanel.querySelector('#bpStop');
    if (stop) stop.onclick = () => { this.blueprint = null; this.bpBar.hidden = true; this.renderPalette(); };
  }
  pickPalette(id) {
    const unlocked = this.buildUnlocked.has(id) || this.learned.has(id);
    const give = () => {
      const p = this.game.player;
      p.inventory.slots[p.selectedSlot] = { id, count: 64 };
      this.game.ui.updateHotbar();
      this.game.ui.toast(itemLabel(id) + ' 拿好啦，点右键放方块');
    };
    if (unlocked) { give(); return; }
    const word = wordOf(id);
    this.open({
      word, blockId: id, title: '🔒 读对单词，解锁这个方块',
      onPass: (withStar) => {
        this.buildUnlocked.add(id); this.learned.add(id);
        if (withStar) { this.stars += 2; this.starBurst(); }
        this.save(); this.updateStars();
        try { localStorage.setItem('kidsEnglish3d.build',
          JSON.stringify([...this.buildUnlocked])); } catch (e) {}
        this.renderPalette(); give();
      },
      onClose: null,
    });
  }
  // ===== 小木屋蓝图 =====
  startBlueprint() {
    this.blueprint = {
      step: 0, placed: 0,
      steps: [
        { cn: '铺地板', en: 'floor', say: 'I build the floor.', need: 12 },
        { cn: '砌墙', en: 'wall', say: 'I build the wall.', need: 20 },
        { cn: '装门', en: 'door', say: 'I make the door.', need: 2 },
        { cn: '盖屋顶', en: 'roof', say: 'I build the roof.', need: 12 },
      ],
    };
    this.renderPalette();
    this.blueprintStepCard();
  }
  blueprintStepCard() {
    const bp = this.blueprint, st = bp.steps[bp.step];
    bp.placed = 0;
    this.updateBpBar();
    this.open({
      word: { en: st.say, cn: st.cn + '（' + st.en + '）', ex: '读对这句话，开始这一步' },
      blockId: BLOCKS.WOOD_PLANKS,
      title: '🏡 小木屋蓝图 第' + (bp.step + 1) + '步：' + st.cn,
      onPass: (withStar) => {
        if (withStar) { this.stars += 2; this.save(); this.updateStars(); }
        this.game.ui.toast('开始' + st.cn + '：放 ' + st.need + ' 块方块');
      },
      onClose: null,
    });
  }
  updateBpBar() {
    const bp = this.blueprint;
    if (!bp) { this.bpBar.hidden = true; return; }
    const st = bp.steps[bp.step];
    this.bpBar.hidden = false;
    this.bpBar.innerHTML = '🏡 蓝图：<b>' + st.cn + '</b> <span>' + st.en + '</span> ' +
      bp.placed + '/' + st.need + ' 块';
  }
  onPlaced() {
    const bp = this.blueprint;
    if (!bp || !this.buildMode) return;
    bp.placed++;
    const st = bp.steps[bp.step];
    if (bp.placed >= st.need) {
      bp.step++;
      this.stars += 2; this.save(); this.updateStars(); this.starBurst();
      if (bp.step >= bp.steps.length) {
        this.blueprint = null; this.bpBar.hidden = true;
        this.game.ui.toast('🎉 小木屋盖完啦！给它起个英文名字吧');
        this.renderPalette();
        setTimeout(() => this.namingPanel(), 700);
        return;
      }
      this.blueprintStepCard();
      return;
    }
    this.updateBpBar();
  }
  // ===== 英文命名挂牌 =====
  namingPanel() {
    const learnedWords = new Set(['my', 'little', 'big', 'happy', 'sunny', 'house', 'home']);
    for (const id of this.learned) {
      const w = wordOf(id);
      if (w) w.en.split(' ').forEach((x) => learnedWords.add(x));
    }
    const chips = [...learnedWords].slice(0, 28);
    const chosen = [];
    const el = document.createElement('div');
    el.id = 'namePanel';
    const render = () => {
      el.innerHTML =
        '<div class="bp-title">🏠 给小木屋起英文名字（点词块拼，最多4个词）</div>' +
        '<div id="nameShow">' + (chosen.join(' ') || '…') + '</div>' +
        '<div class="chips">' + chips.map((c) =>
          '<button class="chip" data-chip="' + c + '">' + c + '</button>').join('') + '</div>' +
        '<div id="wcBtns"><button id="nameUndo">删一个</button>' +
        '<button id="nameDone">✅ 拼好了，读出来挂牌</button></div>';
      el.querySelectorAll('[data-chip]').forEach((b) => {
        b.onclick = () => {
          if (chosen.length < 4) { chosen.push(b.dataset.chip); speak(b.dataset.chip); render(); }
        };
      });
      el.querySelector('#nameUndo').onclick = () => { chosen.pop(); render(); };
      el.querySelector('#nameDone').onclick = () => {
        if (!chosen.length) return;
        const name = chosen.join(' ');
        el.remove();
        this.open({
          word: { en: name, cn: '大声读出小木屋的名字', ex: '读对了就挂牌！' },
          blockId: BLOCKS.WOOD_PLANKS, title: '🏠 读对名字，才能挂牌',
          onPass: (withStar) => {
            this.houseName = name;
            try { localStorage.setItem('kidsEnglish3d.houseName', name); } catch (e) {}
            if (withStar) { this.stars += 2; this.save(); this.updateStars(); }
            this.starBurst();
            this.game.ui.toast('🏠 挂牌成功：' + name);
            speak(name);
            this.renderPalette();
          },
          onClose: () => this.namingPanel(),
        });
      };
    };
    render();
    document.body.append(el);
  }
  dailyTasks() { return [
    { key: 'read:cow', cn: '读一读奶牛', en: 'cow' },
    { key: 'read:pig', cn: '读一读小猪', en: 'pig' },
    { key: 'read:chicken', cn: '读一读小鸡', en: 'chicken' },
    { key: 'feed', cn: '喂3次小动物', en: 'feed', need: 3 },
    { key: 'pick', cn: '采摘3个作物', en: 'pick', need: 3 },
    { key: 'egg', cn: '收1个鸡蛋', en: 'egg' },
    { key: 'milk', cn: '挤1次牛奶', en: 'milk' },
    { key: 'fish', cn: '捕1条鱼', en: 'fish' },
  ]; }
  dailyState() {
    const today = new Date().toDateString(); let s = null;
    try { s = JSON.parse(localStorage.getItem('kidsEnglish3d.daily') || 'null'); } catch (e) {}
    if (!s || s.date !== today) { s = { date: today, done: {}, counts: {} }; this.saveDaily(s); }
    return s;
  }
  saveDaily(s) { try { localStorage.setItem('kidsEnglish3d.daily', JSON.stringify(s)); } catch (e) {} }
  dailyDone(key) {
    const s = this.dailyState(); if (s.done[key]) return;
    s.done[key] = true; this.saveDaily(s); const rw = key.startsWith('read:') ? 2 : 5; this.stars += rw; this.updateStars(); this.game.ui.toast('🪙 +' + rw);
    if (this.dailyTasks().every((t) => s.done[t.key])) {
      this.stars += 10; this.save(); this.updateStars(); this.starBurst();
      this.game.ui.toast('🏆 今日任务全部完成！🪙+10'); speak('Great job!');
    }
  }
  dailyCount(key, need) {
    const s = this.dailyState(); if (s.done[key]) return;
    s.counts[key] = (s.counts[key] || 0) + 1; this.saveDaily(s);
    if (s.counts[key] >= need) this.dailyDone(key);
  }
  showDaily() {
    if (!this.dailyPanel) return;
    const s = this.dailyState();
    const rows = this.dailyTasks().map((t) => {
      const prog = t.need ? ' (' + Math.min(s.counts[t.key] || 0, t.need) + '/' + t.need + ')' : '';
      return '<div class="dailyRow">' + (s.done[t.key] ? '✅' : '⬜') + ' ' + t.cn + ' <span>' + t.en + '</span>' + prog + ' 🪙+' + (t.key.startsWith('read:') ? 2 : 5) + '</div>';
    }).join('');
    this.dailyPanel.innerHTML = '<div class="dailyCard"><h2>📅 每日任务 · 全部完成 🪙+10</h2>' + rows + '<button id="dailyClose">返回游戏</button></div>';
    this.dailyPanel.hidden = false;
    this.dailyPanel.querySelector('#dailyClose').onclick = () => { this.dailyPanel.hidden = true; };
  }
  bubbleSprite(emoji) {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(48, 42, 34, 0, 7); x.fill();
    x.beginPath(); x.moveTo(38, 70); x.lineTo(58, 70); x.lineTo(48, 92); x.closePath(); x.fill();
    x.font = '42px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(emoji, 48, 44);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(0.95, 0.95, 1); return sp;
  }
  setBubble(a, emoji) {
    if (a.bubbleEmoji === emoji) return;
    a.bubbleEmoji = emoji;
    if (a.bubble) { a.group.remove(a.bubble); a.bubble = null; }
    if (!emoji) return;
    const sp = this.bubbleSprite(emoji); sp.position.set(0, 2.1, 0);
    a.group.add(sp); a.bubble = sp;
  }
  collectWord(id, cn, dailyKey, onDone) {
    const give = () => { this.game.player.inventory.addItem(id, 1); this.game.ui.updateHotbar?.(); this.game.ui.toast('🎒 得到 ' + cn + ' ' + id + '！'); this.dailyDone(dailyKey); if (onDone) onDone(); };
    if (!this.learned.has(id) || !this.dailyState().done[dailyKey]) {
      this.open({ word: wordOf(id), blockId: id, title: this.learned.has(id) ? '📅 每日复习！读一读' : '🎉 读一读，收下它！', onPass: (withStar) => { this.learned.add(id); if (withStar) { this.stars += 2; this.starBurst(); } this.save(); this.updateStars(); give(); }, onClose: null });
    } else give();
  }
  animalFood(id) {
    return { cow: BLOCKS.WHEAT, pig: BLOCKS.CARROT, chicken: BLOCKS.CORN }[id];
  }
  makeAnimal(kind, x, z) {
    const g = new THREE.Group();
    const box = (w, h, d, color, px, py, pz) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
        new THREE.MeshLambertMaterial({ color }));
      m.position.set(px, py, pz); g.add(m); return m;
    };
    const legs = [];
    if (kind === 'cow') {
      box(0.9, 0.7, 1.3, 0xf5f0e8, 0, 0.85, 0);
      box(0.5, 0.5, 0.35, 0x5a4632, 0.25, 1.0, -0.2);
      box(0.55, 0.55, 0.55, 0xf5f0e8, 0, 1.15, 0.9);
      box(0.4, 0.3, 0.2, 0xf4b8c4, 0, 1.0, 1.22);
      box(0.12, 0.12, 0.12, 0xe8dcc8, -0.35, 1.5, 0.85);
      box(0.12, 0.12, 0.12, 0xe8dcc8, 0.35, 1.5, 0.85);
      box(0.08, 0.6, 0.08, 0x5a4632, 0, 0.9, -0.72);
      for (const [lx, lz] of [[-0.3, 0.45], [0.3, 0.45], [-0.3, -0.45], [0.3, -0.45]])
        legs.push(box(0.2, 0.55, 0.2, 0xe8e0d0, lx, 0.28, lz));
    } else if (kind === 'pig') {
      box(0.8, 0.65, 1.1, 0xf4a7b9, 0, 0.65, 0);
      box(0.55, 0.5, 0.5, 0xf4a7b9, 0, 0.8, 0.75);
      box(0.34, 0.26, 0.16, 0xe87f9c, 0, 0.72, 1.05);
      box(0.16, 0.2, 0.08, 0xe87f9c, -0.22, 1.12, 0.7);
      box(0.16, 0.2, 0.08, 0xe87f9c, 0.22, 1.12, 0.7);
      for (const [lx, lz] of [[-0.26, 0.36], [0.26, 0.36], [-0.26, -0.36], [0.26, -0.36]])
        legs.push(box(0.18, 0.36, 0.18, 0xe87f9c, lx, 0.18, lz));
    } else {
      box(0.5, 0.5, 0.65, 0xffffff, 0, 0.5, 0);
      box(0.34, 0.34, 0.34, 0xffffff, 0, 0.88, 0.42);
      box(0.2, 0.14, 0.22, 0xf2a81d, 0, 0.8, 0.68);
      box(0.12, 0.18, 0.24, 0xe8322a, 0, 1.14, 0.42);
      box(0.4, 0.34, 0.14, 0xf0ead8, 0, 0.72, -0.4);
      for (const lx of [-0.14, 0.14]) legs.push(box(0.08, 0.28, 0.08, 0xf2a81d, lx, 0.14, 0));
    }
    g.position.set(x, 25, z);
    this.game.renderer.scene.add(g);
    return { kind, group: g, legs, tx: x, tz: z, wait: Math.random() * 3, phase: Math.random() * 6, hungryIn: 45 + Math.random() * 45, eggIn: 40 + Math.random() * 40, hasEgg: false, milkReady: false, bubble: null, bubbleEmoji: null };
  }
  spawnFish() {
    this.fish = [];
    for (let i = 0; i < 3; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.2), new THREE.MeshLambertMaterial({ color: 0xf59a3c }));
      grp.add(body);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.08), new THREE.MeshLambertMaterial({ color: 0xe8762b }));
      tail.position.x = -0.36; grp.add(tail);
      const cx = 14 + i * 2.5, cz = 12 + i * 2;
      grp.position.set(cx, 24.75, cz);
      this.game.renderer.scene.add(grp);
      this.fish.push({ group: grp, cx, cz, r: 1.6 + i * 0.5, phase: i * 2.1, hiddenUntil: 0 });
    }
  }
  spawnAnimals() {
    const spots = [['cow', 4, -6], ['cow', -2, 14], ['pig', 6, 2], ['pig', -4, -12],
      ['chicken', 2, 6], ['chicken', 8, 14], ['chicken', -6, 18]];
    this.animals = spots.map(([k, x, z]) => this.makeAnimal(k, x, z));
    this.spawnFish();
  }
  clearAnimals() {
    for (const a of this.animals) this.game.renderer.scene.remove(a.group);
    this.animals = [];
    for (const f of this.fish || []) this.game.renderer.scene.remove(f.group);
    this.fish = []; this.nearFish = null;
    this.nearAnimal = null;
    if (this.animalBtn) this.animalBtn.hidden = true;
  }
  tickAnimals() {
    const g = this.game;
    if (!g.renderer || !g.player) return;
    if (g.seed !== 'Farm') { if (this.animals.length) this.clearAnimals(); return; }
    if (!this.animals.length) this.spawnAnimals();
    const p = g.player.position;
    let near = null, nearD = 4;
    for (const a of this.animals) {
      const pos = a.group.position;
      const dx = a.tx - pos.x, dz = a.tz - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.4) {
        a.wait -= 0.12;
        if (a.wait <= 0) {
          for (let tries = 0; tries < 12; tries++) {
            a.tx = -20 + Math.random() * 40;
          a.tz = -20 + Math.random() * 40;
            const inPond = a.tx >= 11 && a.tx <= 21 && a.tz >= 9 && a.tz <= 19;
            const inCrops = a.tx >= -21 && a.tx <= -4 && a.tz >= -17 && a.tz <= 9;
            const inBarn = a.tx >= 7 && a.tx <= 17 && a.tz >= -19 && a.tz <= -9;
            if (!inPond && !inCrops && !inBarn) break;
          }
          a.wait = 2 + Math.random() * 4;
        }
      } else {
        const speed = a.kind === 'chicken' ? 0.055 : 0.035;
        pos.x += (dx / dist) * speed;
        pos.z += (dz / dist) * speed;
        a.group.rotation.y = Math.atan2(dx, dz);
        a.phase += 0.35;
        a.legs.forEach((leg, i) => (leg.rotation.x = Math.sin(a.phase + (i % 2) * Math.PI) * 0.5));
      }
      a.hungryIn -= 0.12;
      if (a.kind === 'chicken' && !a.hasEgg) { a.eggIn -= 0.12; if (a.eggIn <= 0) a.hasEgg = true; }
      this.setBubble(a, a.hasEgg ? '🥚' : a.milkReady ? '🥛' : a.hungryIn <= 0 ? (a.kind === 'cow' ? '🌾' : a.kind === 'pig' ? '🥕' : '🌽') : null);
      const d = Math.hypot(pos.x - p.x, pos.z - p.z);
      if (d < nearD) { nearD = d; near = a; }
    }
    let nearFish = null, nearFishD = 4.5;
    const nowMs = Date.now();
    for (const f of this.fish || []) {
      const hidden = nowMs < f.hiddenUntil;
      f.group.visible = !hidden;
      if (hidden) continue;
      f.phase += 0.03;
      const fx = f.cx + Math.cos(f.phase) * f.r, fz = f.cz + Math.sin(f.phase) * f.r * 0.7;
      f.group.position.set(fx, 24.75 + Math.sin(f.phase * 2) * 0.06, fz);
      f.group.rotation.y = -f.phase;
      const fd = Math.hypot(fx - p.x, fz - p.z);
      if (fd < nearFishD) { nearFishD = fd; nearFish = f; }
    }
    this.nearFish = nearFish;
    this.nearAnimal = near;
    if ((!near && !this.nearFish) || g.state !== 'playing' || this.isOpen) { this.animalBtn.hidden = true; return; }
    if (!near) { this.animalBtn.hidden = false; this.animalBtn.textContent = '🎣 捕鱼！读一读 fish'; return; }
    const w = wordOf(near.kind);
    const held = g.player.inventory.getSlot(g.player.selectedSlot);
    const food = this.animalFood(near.kind);
    const foodWord = wordOf(food);
    this.animalBtn.hidden = false;
    this.animalBtn.textContent = near.hasEgg ? '🥚 收鸡蛋！读一读 egg' : near.milkReady ? '🥛 挤牛奶！读一读 milk' : !this.learned.has(near.kind)
      ? '👋 这是' + w.cn + '！读一读 ' + w.en
      : held && held.id === food
        ? '💛 喂' + w.cn + '吃' + foodWord.cn + ' Feed the ' + w.en
        : '🐾 ' + w.en + ' ' + w.cn + '（拿' + foodWord.cn + '喂它）';
  }
  talkAnimal() {
    const a = this.nearAnimal;
    if (this.isOpen) return;
    if (!a) { if (this.nearFish) { const f = this.nearFish; this.collectWord('fish', '鱼', 'fish', () => { f.hiddenUntil = Date.now() + 30000; f.group.visible = false; }); } return; }
    if (a.hasEgg) { this.collectWord('egg', '鸡蛋', 'egg', () => { a.hasEgg = false; a.eggIn = 60 + Math.random() * 60; }); return; }
    if (a.milkReady) { this.collectWord('milk', '牛奶', 'milk', () => { a.milkReady = false; }); return; }
    const w = wordOf(a.kind);
    const g = this.game;
    if (!this.learned.has(a.kind)) {
      this.open({
        word: w, blockId: a.kind, title: '🐾 新朋友！读一读它的名字',
        onPass: (withStar) => {
          this.learned.add(a.kind);
          if (withStar) { this.stars += 2; this.starBurst(); }
          this.save(); this.updateStars();
          this.questEvent('animal:' + a.kind); this.dailyDone('read:' + a.kind);
          g.ui.toast('图鉴解锁：' + w.en + ' ' + w.cn);
          speak(w.ex);
        },
        onClose: null,
      });
      return;
    }
    this.questEvent('animal:' + a.kind); this.dailyDone('read:' + a.kind);
  const held = g.player.inventory.getSlot(g.player.selectedSlot);
    const food = this.animalFood(a.kind);
    if (!(held && held.id === food) && !this.dailyState().done['read:' + a.kind]) {
      this.open({ word: w, blockId: a.kind, title: '📅 每日复习！读一读', onPass: (withStar) => { this.dailyDone('read:' + a.kind); if (withStar) { this.stars += 2; this.starBurst(); } this.save(); this.updateStars(); }, onClose: null });
      return;
    }
    if (held && held.id === food) {
      this.fed.add(a.kind);
      try { localStorage.setItem('kidsEnglish3d.fed', JSON.stringify([...this.fed])); } catch (e) {}
      g.player.inventory.removeItem(g.player.selectedSlot);
      g.ui.updateHotbar();
      this.stars += 2; this.save(); this.updateStars(); this.starBurst();
      this.questEvent('feed:' + a.kind); this.dailyDone('read:' + a.kind); this.dailyCount('feed', 3); this.addCoins(1); this.game.ui.toast('🪙 +1'); a.hungryIn = 90 + Math.random() * 60; if (a.kind === 'cow') a.milkReady = true;
      g.ui.toast('💛 ' + w.cn + '吃得好香！🪙+1');
      speak('Yum! Thank you!');
      a.group.position.y = 25.45;
      setTimeout(() => (a.group.position.y = 25), 260);
    } else {
      speak(w.en + '. ' + w.ex);
      g.ui.toast(w.en + ' ' + w.cn + '：拿' + wordOf(food).cn + ' ' + wordOf(food).en + ' 喂它');
    }
  }
  showNeedTool(cn, en) {
    let el = document.querySelector('#needTool');
    if (!el) { el = document.createElement('div'); el.id = 'needTool'; document.body.append(el); }
    el.innerHTML = '<div class="need-cn">' + cn + '</div><div class="need-en">' + en + '</div>';
    el.hidden = false;
    clearTimeout(this.needTimer);
    this.needTimer = setTimeout(() => (el.hidden = true), 2400);
    speak(en);
  }
  showMineProgress(ratio) {
    let el = document.querySelector('#mineBar');
    if (!el) { el = document.createElement('div'); el.id = 'mineBar';
      el.innerHTML = '<i></i>'; document.body.append(el); }
    el.hidden = !ratio || ratio >= 1;
    el.firstChild.style.width = Math.round((ratio || 0) * 100) + '%';
  }
  showCollection() {
    let el = document.querySelector('#collectionPanel');
    if (!el) {
      el = document.createElement('div');
      el.id = 'collectionPanel';
      document.body.append(el);
    }
    el.innerHTML =
      '<div class="col-head"><h2>📖 图鉴</h2>' +
      '<button id="colX" aria-label="关闭">✕</button></div>' +
      this.collectionHTML() +
      '<button id="colBack">返回游戏</button>';
    el.hidden = false;
    this.overlayOpen = true;
    if (document.pointerLockElement) document.exitPointerLock();
    const hide = () => {
      el.hidden = true;
      this.overlayOpen = false;
      this.game.ui.toast('点一下画面，继续玩');
    };
    el.querySelector('#colX').onclick = hide;
    el.querySelector('#colBack').onclick = hide;
    el.querySelectorAll('[data-speak]').forEach((b) => {
      b.onclick = () => speak(b.dataset.speak);
    });
  }
  // 图鉴界面 HTML（解锁亮着带发音，没解锁灰着打问号）
  collectionHTML() {
    const ids = Object.keys(WORDS).map((k) => (isNaN(Number(k)) ? k : Number(k)));
    const got = ids.filter((id) => this.learned.has(id)).length;
    let html = '<p class="big-note">🪙 金币 ' + this.stars + ' 枚 · 已解锁 ' + got + ' / ' + ids.length + '</p><div class="collection">';
    for (const id of ids) {
      const w = WORDS[id];
      const _got = this.learned.has(id); if (true) {
        let icon = '';
        try { icon = iconFor(id); } catch (e) {} const _em = ({306:'📜🏠',307:'🏠',308:'📜🏡',309:'🏡',310:'📜🏘️',311:'🏘️',312:'📜🏰',313:'🏰',medium:'🏡',large:'🏘️',mansion:'🏰',house:'🏠',roof:'🏠',door:'🚪',window:'🪟',wall:'🧱',floor:'🟫',garden:'🌻',chimney:'🏭',blueprint:'📜',201:'🐱',202:'🪁',36:'🪑',37:'🪵',38:'💡',39:'🛏️',40:'📚'})[id]; if (_em) icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" font-size="64"><text y="64">' + _em + '</text></svg>');
        html += '<div class="col-item' + (_got ? '' : ' locked') + '"><img alt="" src="' + icon + '">' +
          '<div class="col-en">' + w.en + '</div><div class="col-cn">' + w.cn + '</div>' +
          (_got ? '<button class="glass col-speak" data-speak="' + w.en + '">🔊</button>' : '') + '</div>';
      }
    }
    return html + '</div>';
  }
}
