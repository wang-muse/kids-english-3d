// Blueprint system v40: blueprint items in backpack, material checklist HUD,
// choose-furniture panel, craft words (wood/nail/paint) + 9 colour choices.
// English-Chinese pairs audited: chair 椅子, table 桌子, lamp 台灯, bed 床,
// bookshelf 书架, blueprint 图纸, oak planks 橡木木板, coal 煤, wheat 小麦,
// wood 木头, nail 钉子, paint 油漆, red 红色, blue 蓝色, yellow 黄色,
// green 绿色, pink 粉红色, purple 紫色, orange 橙色, white 白色, black 黑色.
import { speak } from './english/english.js?v=48';
const PLANK = { id: 9, en: 'oak planks', cn: '橡木木板', icon: '🪵' };
const FURN = [
  { en: 'chair', cn: '椅子', icon: '🪑', id: 36, bp: 301, mat: [[PLANK, 4]] },
  { en: 'table', cn: '桌子', icon: '🍽️', id: 37, bp: 302, mat: [[PLANK, 6]] },
  { en: 'lamp', cn: '台灯', icon: '💡', id: 38, bp: 303, mat: [[PLANK, 2], [{ id: 'coal', en: 'coal', cn: '煤', icon: '⚫' }, 1]] },
  { en: 'bed', cn: '床', icon: '🛏️', id: 39, bp: 304, mat: [[PLANK, 6], [{ id: 30, en: 'wheat', cn: '小麦', icon: '🌾' }, 3]] },
  { en: 'bookshelf', cn: '书架', icon: '📚', id: 40, bp: 305, mat: [[PLANK, 8]] },
];
const COLORS = [
  ['red', '红色', '#e53935'], ['blue', '蓝色', '#1e88e5'], ['yellow', '黄色', '#fdd835'],
  ['green', '绿色', '#43a047'], ['pink', '粉红色', '#ec407a'], ['purple', '紫色', '#8e24aa'],
  ['orange', '橙色', '#fb8c00'], ['white', '白色', '#ffffff'], ['black', '黑色', '#212121'],
];
const STEPS = [['wood', '木头', '🪵'], ['nail', '钉子', '🔩'], ['paint', '油漆', '🎨']];
const byEn = en => FURN.find(f => f.en === en);
let V = null, game = null;
const count = id => V ? V.count(id) : 0;
const ready = f => f && count(f.bp) > 0 && f.mat.every(([m, n]) => count(m.id) >= n);
function learnBp(f) { try { if (game.english && game.english.learned) { game.english.learned.add(f.bp); game.english.save && game.english.save(); } } catch (e) {} }
function bpBackpackCount(f) { return V.inv.slots.slice(9).reduce((s, x) => s + (x && x.id === f.bp ? x.count : 0), 0); } function moveBpToBackpack(f) { const hot = V.inv.slots.findIndex((x, i) => i < 9 && x && x.id === f.bp); if (hot < 0) return false; const empty = V.inv.slots.findIndex((x, i) => i >= 9 && !x); if (empty >= 0) V.inv.slots[empty] = V.inv.slots[hot]; else V.inv.slots.push(V.inv.slots[hot]); V.inv.slots[hot] = null; return true; } function ensureBp(f) { if (V.inv.normalize) V.inv.normalize(); if (bpBackpackCount(f) < 1 && count(f.bp) >= 1) moveBpToBackpack(f); if (bpBackpackCount(f) < 1) { V.give(f.bp, 1); if (V.inv.normalize) V.inv.normalize(); } if (bpBackpackCount(f) < 1 && count(f.bp) >= 1) moveBpToBackpack(f); if (bpBackpackCount(f) < 1) { const empty = V.inv.slots.findIndex((x, i) => i >= 9 && !x); if (empty >= 0) V.inv.slots[empty] = { id: f.bp, count: 1 }; else V.inv.slots.push({ id: f.bp, count: 1 }); } if (V.state) { V.state.bpDelivered = V.state.bpDelivered || []; if (!V.state.bpDelivered.includes(f.en)) V.state.bpDelivered.push(f.en); } if (V.refreshInv) V.refreshInv(); return bpBackpackCount(f) >= 1; } function giveBp(f) { ensureBp(f); learnBp(f); }
function el(tag, css, html) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; }
const BTN = 'pointer-events:auto;display:inline-block;border:0;border-radius:14px;padding:10px 14px;font-size:17px;font-weight:700;cursor:pointer;background:#ffd54f;color:#4e342e;box-shadow:0 3px 0 #c49000';
function modal(id) { const hp = document.getElementById('housePanel'); if (hp) hp.style.display = 'none'; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {} document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch (e) {} }); closeModal(id);if(game&&game.state!=='paused'){try{cancelAnimationFrame(game.frame)}catch(_){}game.state='paused';}const m = el('div', 'position:fixed;inset:0;z-index:12000;background:rgba(30,20,10,.55);display:flex;align-items:center;justify-content:center;padding:12px'); m.id = id; m.addEventListener('click',e=>{if(e.target===m)closeModal(m);}); document.body.appendChild(m); return m; }
function restoreGame(){if(!game)return;if(['home','menu','title'].includes(game.state))return;document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(_){}});if(typeof game.resume==='function')game.resume();else game.state='playing';document.querySelectorAll('#hud,#hotbar,.hud').forEach(x=>x.style.display='');try{renderHud()}catch(_){}}
let bpClosedAt=0;function closeModal(id){const m=typeof id==='string'?document.getElementById(id):id;if(m){m.remove();bpClosedAt=Date.now();restoreGame();}}
function bpFail(e){console.error('[blueprint]',e);document.querySelectorAll('#bp-choose,#bp-craft,#bp-color,#bp-colors,#bp-read').forEach(x=>x.remove());restoreGame();}
function card(m, title) { const c = el('div', 'background:#fff8e1;border:4px solid #8d6e63;border-radius:22px;max-width:720px;width:100%;max-height:92vh;overflow:auto;padding:18px;font-family:sans-serif;color:#3e2723'); c.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:24px">' + title + '</h2><button id="bp-x" style="' + BTN + '">✖</button></div>'; m.appendChild(c); c.querySelector('#bp-x').onclick = () => closeModal(m); return c; }
function matLine(f) { return f.mat.map(([m, n]) => m.en + ' ' + m.cn + ' 需要' + n + ' 有' + count(m.id) + ' ' + (count(m.id) >= n ? '✓' : '✗')).join('<br>'); }
export function openChoose(){try{openChooseInner()}catch(e){bpFail(e)}}
function openChooseInner() { if (Date.now()-bpClosedAt<700) return;
  if (!V) return; const m = modal('bp-choose'); const c = card(m, '📐 blueprint 图纸 · choose furniture 选择家具');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-top:14px'); c.appendChild(grid);
  for (const f of FURN) {
    const have = count(f.bp);
    const b = el('button', 'display:block;width:100%;text-align:left;border:3px solid ' + (have ? '#66bb6a' : '#bdbdbd') + ';border-radius:18px;padding:12px;background:' + (have ? '#e8f5e9' : '#f5f5f5') + ';cursor:pointer;font-size:16px;color:#3e2723');
    b.innerHTML = '<div style="font-size:34px">' + f.icon + ' 📐</div><b>' + f.en + ' ' + f.cn + '</b><br>' + f.en + ' blueprint ' + f.cn + '图纸 ×' + have + (have ? '' : ' 🔒') + '<hr>' + matLine(f);
    b.onclick = () => { try{V.state.bpGoal=f.en;}catch(_){} closeModal(m); try{V.save();renderHud();speak(f.en+' blueprint');}catch(e){bpFail(e);} };
    grid.appendChild(b);
  }
}
let hudSig = ''; function renderHud() { if (!game || game.state !== 'playing') { const h = document.getElementById('bp-hud'); if (h) h.style.display = 'none'; hudSig = ''; return; } if (!game || game.state !== 'playing') { const h = document.getElementById('bp-hud'); if (h) h.style.display = 'none'; hudSig = ''; return; } const sig = JSON.stringify([V && V.state.bpGoal, FURN.map(f => [count(f.bp), f.mat.map(([m]) => count(m.id))])]); const _h=document.getElementById('bp-hud'); if(sig===hudSig&&_h){_h.style.display='block';return;} hudSig = sig;
  let hud = document.getElementById('bp-hud');
  if (!hud) { hud = el('div', 'position:fixed;right:10px;top:120px;z-index:11000;pointer-events:none;background:rgba(255,248,225,.96);border:3px solid #8d6e63;border-radius:18px;padding:12px;font-family:sans-serif;color:#3e2723;max-width:250px;box-shadow:0 4px 14px rgba(0,0,0,.25)'); hud.id = 'bp-hud'; document.body.appendChild(hud); }
  const f = byEn(V && V.state.bpGoal);
  if (!f) { hud.innerHTML = '<button id="bp-open" style="' + BTN + '">📐 blueprint 图纸</button>'; hud.querySelector('#bp-open').onclick = openChoose; return; }
  const ok = ready(f);
  hud.innerHTML = '<b>我要做 ' + f.en + ' ' + f.cn + '</b><div style="margin:8px 0;line-height:1.8;text-align:left">📐 ' + f.en + ' blueprint ' + f.cn + '图纸 需要1 有' + count(f.bp) + ' ' + (count(f.bp) >= 1 ? '✓' : '✗') + '<br>' + matLine(f) + '</div>' +
    '<button id="bp-craft" ' + (ok ? '' : 'disabled') + ' style="' + BTN + ';display:block;width:100%;margin-bottom:8px;opacity:' + (ok ? 1 : .45) + '">' + (ok ? '合成 craft' : (count(f.bp) < 1 ? '还差图纸' : '材料不够')) + '</button> ' +
    '<button id="bp-switch" style="' + BTN + ';background:#b3e5fc">📐 blueprint 图纸</button> ' +
    '<button id="bp-clear" style="' + BTN + ';background:#eeeeee">✖</button>';
  hud.querySelector('#bp-craft').onclick = () => startCraft(f);
  hud.querySelector('#bp-switch').onclick = openChoose;
  hud.querySelector('#bp-clear').onclick = () => { V.state.bpGoal = null; V.save(); renderHud(); };
}
function bpIcon(en) {
  const draw = {
    chair: '<path d="M22 8v24M42 8v24M22 18h20M16 32h32M20 32v22M44 32v22M20 44h24"/>',
    table: '<path d="M8 22h48M14 22v30M50 22v30M14 34h36"/>',
    lamp: '<path d="M24 8h16l7 18H17zM32 26v24M20 54h24"/>',
    bed: '<path d="M10 14v34M10 34h44v14M10 42h44M54 34v14M16 28h14v6H16z"/>',
    bookshelf: '<path d="M14 6h36v52H14zM14 24h36M14 41h36M22 24V12M30 24V12M38 41V29M45 41V29"/>'
  }[en] || '<path d="M22 8v24M42 8v24M16 32h32M20 32v22M44 32v22"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="5" fill="#c99e67" stroke="#8a6239" stroke-width="2"/><path d="M3 14L14 3M50 61L61 50" stroke="#a67c4a" stroke-width="2" fill="none"/><rect x="7" y="7" width="50" height="50" rx="3" fill="none" stroke="#e3c493" stroke-dasharray="3 3"/><g fill="none" stroke="#5b3a1e" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' + draw + '</g></svg>';
}
function decorate() {
  document.querySelectorAll('[title]').forEach(s => {
    if (s.closest && s.closest('#bp-choose,#bp-craft,#bp-color,#bp-colors,#bp-read,#bp-hud')) return; const t = s.title || ''; const f = FURN.find(x => t.indexOf(x.en + ' blueprint') === 0);
    if (f) {
      s.style.position = 'relative';
      const old = s.querySelector('.bp-label'); if (old) old.remove();
      let d = s.querySelector('.bp-kraft');
      if (!d) { d = el('div', 'position:absolute;inset:0;z-index:10;pointer-events:none;border-radius:8px;overflow:hidden;background:#c99e67'); d.className = 'bp-kraft'; s.appendChild(d); }
      if (d.dataset.en !== f.en) { d.dataset.en = f.en; d.style.background = '#c99e67 url("data:image/svg+xml;utf8,' + encodeURIComponent(bpIcon(f.en)) + '" ) center/cover no-repeat'; }
    }
    const col = V && V.state.furnitureColors && FURN.find(x => t.indexOf(x.en + ' ') === 0 && t.indexOf('blueprint') < 0 && V.state.furnitureColors[x.en]);
    if (col) { const c = COLORS.find(x => x[0] === V.state.furnitureColors[col.en]); if (c) s.style.background = c[2]; }
  });
}
function readColor(color, done){try{readColorInner(color, done)}catch(e){bpFail(e)}}
function readColorInner(color, done) {
  let tries = 0; const m = modal('bp-read'); const c = card(m, '🎨 ' + color[0] + ' ' + color[1]);
  const body = el('div', 'text-align:center;padding:14px'); body.innerHTML = '<div style="width:90px;height:90px;margin:0 auto;border-radius:50%;border:4px solid #8d6e63;background:' + color[2] + '"></div><div style="font-size:34px;font-weight:800;margin:10px">' + color[0] + ' ' + color[1] + '</div><p>🎤 read: ' + color[0] + ' 读一读：' + color[1] + '</p>';
  const listen = el('button', BTN, '🔊 ' + color[0] + ' ' + color[1]); listen.onclick = () => speak(color[0]);
  const mic = el('button', BTN + ';background:#a5d6a7;margin-left:8px', '🎤 ' + color[0]);
  const msg = el('div', 'margin-top:10px;font-size:18px');
  mic.onclick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { tries++; msg.textContent = color[0] + ' ' + color[1] + ' (' + tries + '/3)'; if (tries >= 3) { closeModal(m); done(); } return; }
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false;
    r.onresult = e => { const said = (e.results[0][0].transcript || '').toLowerCase(); tries++; if (said.indexOf(color[0]) >= 0 || tries >= 3) { closeModal(m); done(); } else msg.textContent = '🔁 ' + color[0] + ' ' + color[1] + ' (' + tries + '/3)'; };
    r.onerror = () => { tries++; if (tries >= 3) { closeModal(m); done(); } else msg.textContent = '🔁 ' + color[0] + ' ' + color[1] + ' (' + tries + '/3)'; };
    try { r.start(); } catch (e) { r.onerror(); }
  };
  body.append(listen, mic, msg); c.appendChild(body); speak(color[0]);
}
function openColors(f){try{openColorsInner(f)}catch(e){bpFail(e)}}
function openColorsInner(f) {
  const m = modal('bp-colors'); const c = card(m, '🎨 paint 油漆 · choose a color 选择颜色');
  const grid = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px'); c.appendChild(grid);
  for (const color of COLORS) {
    const b = el('button', 'display:block;width:100%;border:3px solid #8d6e63;border-radius:18px;padding:12px;cursor:pointer;background:#fff;font-size:18px;font-weight:700;color:#3e2723');
    b.innerHTML = '<span style="display:block;width:54px;height:54px;margin:0 auto 6px;border-radius:50%;border:3px solid #8d6e63;background:' + color[2] + '"></span>' + color[0] + ' ' + color[1];
    b.onclick = () => { closeModal(m); readColor(color, () => finishCraft(f, color)); };
    grid.appendChild(b);
  }
}
function finishCraft(f, color){try{finishCraftInner(f, color)}catch(e){bpFail(e)}}
function finishCraftInner(f, color) {
  if (!ready(f)) { renderHud(); return; }
  for (const [mat, n] of f.mat) V.remove(mat.id, n);
  V.remove(f.bp, 1);
  V.state.furnitureColors = V.state.furnitureColors || {}; V.state.furnitureColors[f.en] = color[0];
  V.state.bpGoal = null; V.give(f.id, 1); V.learn && V.learn(f.en); V.save();
  if (game.ui && game.ui.updateHotbar) game.ui.updateHotbar();
  V.toast && V.toast(f.icon + ' ' + color[0] + ' ' + f.en + ' ' + color[1] + f.cn + ' 🎉');
  speak(color[0] + ' ' + f.en); renderHud(); decorate();
}
function startCraft(f){try{startCraftInner(f)}catch(e){bpFail(e)}}
function startCraftInner(f) {
  if (!ready(f)) { V.toast && V.toast('📐 ' + f.en + ' blueprint ' + f.cn + '图纸'); renderHud(); return; }
  let i = 0; const ok=ready(f);const m=modal('bp-craft');const c=card(m,''+(ok ? '合成 craft' : (count(f.bp) < 1 ? '还差图纸' : '材料不够')) + ' · ' + f.en + ' ' + f.cn);
  const body = el('div', 'text-align:center;padding:10px'); c.appendChild(body);
  const show = () => {
    if (i >= STEPS.length) { closeModal(m); openColors(f); return; }
    const [en, cn, icon] = STEPS[i];
    body.innerHTML = '<style>@keyframes bpFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}</style>' +
      '<div style="font-size:64px;animation:bpFloat 1.2s ease-in-out infinite">' + icon + '</div>' +
      '<div style="font-size:42px;font-weight:800;animation:bpFloat 1.2s ease-in-out infinite">' + en + ' ' + cn + '</div>';
    const listen = el('button', BTN, '🔊 ' + en + ' ' + cn); listen.onclick = () => speak(en);
    const next = el('button', BTN + ';background:#a5d6a7;margin-left:8px', '➡️ ' + en + ' ' + cn);
    next.onclick = () => { i++; show(); };
    body.append(listen, next); speak(en); if (V.floatText) V.floatText(en, cn);
  };
  show();
}
function setup() {
  V.state.blueprints = V.state.blueprints || [];
  V.state.furnitureColors = V.state.furnitureColors || {};
  if (V.inv.normalize) V.inv.normalize(); for (const en of V.state.blueprints) { const f = byEn(en); if (f && (!(V.state.bpDelivered || []).includes(f.en) || (count(f.bp) >= 1 && bpBackpackCount(f) < 1))) giveBp(f); } V.save(); if (!V.state.bpMigrated) { V.state.bpMigrated = true; V.save(); }
  else for (const en of V.state.blueprints) { const f = byEn(en); if (f) learnBp(f); }
  const origGrant = V.grantBlueprint.bind(V);
  V.grantBlueprint = en => { const f = byEn(en); const had = f && count(f.bp) > 0; origGrant(en); if (f) giveBp(f); V.save(); renderHud(); decorate(); };
  V.openCraft = f => { const furn = byEn(f && f.en); if (furn) { V.state.bpGoal = furn.en; V.save(); renderHud(); if (ready(furn)) startCraft(furn); else openChoose(); } };
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#bp-choose,#bp-craft,#bp-color,#bp-colors,#bp-read,#bp-hud')) return; const s = e.target.closest && e.target.closest('[title]'); if (s && ((Number(s.dataset && s.dataset.itemId) >= 301 && Number(s.dataset && s.dataset.itemId) <= 305) || (!Number(s.dataset && s.dataset.itemId) && /^(chair|table|lamp|bed|bookshelf) blueprint /.test(s.title || '')))) setTimeout(openChoose, 50); }, true);
  renderHud(); decorate(); setInterval(() => { renderHud(); decorate(); }, 1200); document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = document.querySelector('#bp-choose,#bp-craft,#bp-color,#bp-colors,#bp-read'); if (m) { e.stopPropagation(); closeModal(m); } } }, true);
  window._blueprint = { openChoose, openColors, renderHud, FURN, COLORS };
}
export function initBlueprint(g) {
  game = g; let tries = 0;
  const t = setInterval(() => { tries++; if (window.__village && window.__village.inv) { V = window.__village; clearInterval(t); setup(); } else if (tries > 120) clearInterval(t); }, 500);
}
