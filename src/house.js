import { BLOCKS as B,HOUSE_PLOTS as PLOTS } from './utils/config.js?v=52';
// House tiers 1-4: chief shop, expanding land, blueprint/prefab, placement.
let panelOpen=false;function anyDialog(){return [...document.querySelectorAll('dialog[open]')].some(d=>{const c=getComputedStyle(d);return c.display!=='none'&&c.visibility!=='hidden'});}export const LAND=PLOTS[0];export {PLOTS};export const plotOf=t=>PLOTS.find(p=>p.key===(t&&t.key||t));export const plotAt=(x,z)=>PLOTS.find(p=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)||null;
export const HOUSE_BP=306,HOUSE_ITEM=307;
const MATDEF=[[B.WOOD_PLANKS,'oak planks','橡木木板'],[B.COBBLESTONE,'cobblestone','圆石'],[B.SAND,'sand','沙']];
const TIERS=[
{key:'small',bp:306,item:307,size:10,land:14,bpPrice:30,prePrice:120,mats:[20,10,4],en:'small house',cn:'小房子',word:'house',wordCn:'房子',sent:'I want a house.',sentCn:'我想要一栋房子。',h:8},
{key:'medium',bp:308,item:309,size:20,land:24,bpPrice:80,prePrice:300,mats:[60,30,12],en:'medium house',cn:'中等房子',word:'medium',wordCn:'中等的',sent:'I want a medium house.',sentCn:'我想要一栋中等房子。',h:13},
{key:'large',bp:310,item:311,size:30,land:34,bpPrice:180,prePrice:700,mats:[140,70,30],en:'large house',cn:'大房子',word:'large',wordCn:'大的',sent:'I want a large house.',sentCn:'我想要一栋大房子。',h:18},
{key:'mansion',bp:312,item:313,size:40,land:44,bpPrice:400,prePrice:1500,mats:[300,150,60],en:'mansion',cn:'豪宅',word:'mansion',wordCn:'豪宅',sent:'I want a mansion.',sentCn:'我想要一栋豪宅。',h:19}];
const tierByItem=id=>TIERS.find(t=>t.item===id),tierByBp=id=>TIERS.find(t=>t.bp===id);
const WORDS={house:'房子',medium:'中等的',large:'大的',mansion:'豪宅',blueprint:'图纸',roof:'屋顶',door:'门',window:'窗户',wall:'墙',floor:'地板',garden:'花园',chimney:'烟囱',balcony:'阳台',garage:'车库',pool:'游泳池',fountain:'喷泉',stairs:'楼梯'};
const simp=s=>window.__simp?window.__simp(s):s;
function speak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=0.85;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function labelSprite(en,cn,scale=1,word){const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.fillStyle='rgba(255,248,220,0.94)';g.beginPath();g.roundRect(6,6,500,148,26);g.fill();g.strokeStyle='#8a5a2b';g.lineWidth=8;g.stroke();g.textAlign='center';g.fillStyle='#333';g.font='bold 54px system-ui,sans-serif';g.fillText(en,256,72);g.font='bold 46px system-ui,sans-serif';g.fillText(cn,256,130);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));sp.scale.set(4.4*scale,1.38*scale,1);if(word)sp.userData.word=word;return sp;}
function houseIcon(tier,bp){const n=tier.size/10;let s='';const cols=['#e2574c','#3e9b4f','#4a7fc9','#b8860b'];const c=cols[TIERS.indexOf(tier)];
 if(bp){s='<rect x="8" y="6" width="48" height="52" rx="4" fill="#d9b380" stroke="#8a5a2b" stroke-width="3"/><path d="M16 38 L32 20 L48 38" fill="none" stroke="#5b3a1a" stroke-width="3"/><rect x="21" y="38" width="22" height="14" fill="none" stroke="#5b3a1a" stroke-width="3"/><rect x="29" y="43" width="6" height="9" fill="#5b3a1a"/>';if(n>=2)s+='<rect x="24" y="30" width="5" height="5" fill="#7ec8e3"/><rect x="36" y="30" width="5" height="5" fill="#7ec8e3"/>';if(n>=3)s+='<path d="M14 52 L50 52" stroke="#5b3a1a" stroke-width="2"/><circle cx="32" cy="15" r="3" fill="'+c+'"/>';if(n>=4)s+='<path d="M18 38 L18 52 M46 38 L46 52" stroke="#5b3a1a" stroke-width="2"/>';}
 else{s='<path d="M6 34 L32 10 L58 34" fill="'+c+'"/><rect x="13" y="34" width="38" height="24" fill="#fff3d6" stroke="#8a5a2b" stroke-width="3"/><rect x="28" y="44" width="8" height="14" fill="#8a5a2b"/><rect x="17" y="38" width="7" height="7" fill="#7ec8e3"/><rect x="40" y="38" width="7" height="7" fill="#7ec8e3"/>';if(n>=2)s+='<rect x="24" y="24" width="16" height="10" fill="#fff3d6" stroke="#8a5a2b"/><path d="M20 42 L44 42" stroke="#8a5a2b" stroke-width="3"/>';if(n>=3)s+='<rect x="46" y="40" width="12" height="18" fill="#d8d8d8" stroke="#666"/><path d="M46 46 L58 46 M46 52 L58 52" stroke="#666"/>';if(n>=4)s+='<path d="M16 34 L16 58 M24 34 L24 58 M40 34 L40 58 M48 34 L48 58" stroke="#c9a86a" stroke-width="3"/><ellipse cx="32" cy="61" rx="14" ry="3" fill="#57b7e8"/>';}
 return '<svg width="56" height="56" style="width:56px;height:56px;flex:none" viewBox="0 0 64 64">'+s+'</svg>';}
export function initHouse(game){
let V=null,world=null,sceneReady=false,panelOpen=false,checklistTimer=0,landSize=14,landApplied=0,lastLand=0,visualsBuilt=0,recoverUnlocked=0;
const village=()=>{V=window.__village||V;return V;};
const slots=()=>{const inv=game.player&&game.player.inventory;if(inv&&Array.isArray(inv.slots))return inv.slots;const v=village();return v&&v.inv&&Array.isArray(v.inv.slots)?v.inv.slots:[];};
const count=id=>slots().reduce((n,s)=>n+((s&&s.id===id)?(s.count||1):0),0);
const selected=()=>{try{const s=slots()[game.player.selectedSlot];return s?s.id:null;}catch(e){return null;}};
function addIt(id,n){village();if(V&&V.give&&id>=306){V.give(id,n);return;}const inv=game.player&&game.player.inventory;if(inv&&inv.addItem)inv.addItem(id,n);else if(V&&V.inv&&V.inv.addItem)V.inv.addItem(id,n);}
function removeIt(id,n){let left=n;for(const s of slots()){if(left<=0)break;if(s&&s.id===id){const take=Math.min(left,s.count||1);s.count=(s.count||1)-take;left-=take;if(s.count<=0){s.id=null;s.count=0;}}}}
const refresh=()=>{try{game.ui&&game.ui.refreshInventory&&game.ui.refreshInventory();}catch(e){}try{game.inventoryUI&&game.inventoryUI.refresh&&game.inventoryUI.refresh();}catch(e){}};
const toast=m=>{let el=document.getElementById('house-toast');if(!el){el=document.createElement('div');el.id='house-toast';el.style.cssText='position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:9999;background:rgba(20,30,20,.92);color:#fff;padding:10px 18px;border-radius:12px;font:700 18px sans-serif;pointer-events:none;max-width:90vw;text-align:center';document.body.appendChild(el);}el.textContent=simp(m);el.style.display='block';clearTimeout(el._t);el._t=setTimeout(()=>el.style.display='none',2800);};
let placed={};try{placed=JSON.parse(localStorage.getItem('ke3d_houses')||'{}')||{};}catch(e){placed={};}
if(!placed.small){try{const old=JSON.parse(localStorage.getItem('ke3d_house')||'null');if(old&&typeof old.x==='number')placed.small=old;}catch(e){}}
const savePlaced=()=>{try{localStorage.setItem('ke3d_houses',JSON.stringify(placed));if(placed.small)localStorage.setItem('ke3d_house',JSON.stringify(placed.small));else localStorage.removeItem('ke3d_house');}catch(e){}};
let rot=0,ghost=null,ghostTier=null,labels=new THREE.Group(),landGroup=new THREE.Group();
const sign=labelSprite('my land','我的土地',1.25);labels.add(sign);
const chiefSign=labelSprite('Village Chief','村长',1.1);chiefSign.position.set(20,31.5,44);labels.add(chiefSign);
function desiredLand(){return 44;}
function inPlacedFootprint(x,z){for(const t of TIERS){const p=placed[t.key];if(p&&x>=p.x&&x<p.x+t.size&&z>=p.z&&z<p.z+t.size)return true;}return false;}
function setB(x,y,z,id){if(world&&world.getBlock(x,y,z)!==id)world.setBlock(x,y,z,id,{record:false});}
function applyLand(force){
 if(!world)return;
 if(!force&&landApplied)return;
 landApplied=true;landSize=44;
 let anyWork=false;for(const plot of PLOTS){
  let flat=true;for(let sx=plot.x0;sx<=plot.x1;sx+=2)for(let sz=plot.z0;sz<=plot.z1;sz+=2){const b=(sx===plot.x0||sx===plot.x1||sz===plot.z0||sz===plot.z1)?B.FENCE:B.GRASS;if((world.getBlock(sx,plot.y,sz)!==b||(world.getBlock(sx,plot.y+1,sz)!==B.AIR&&!structureSet().has(sx+","+(plot.y+1)+","+sz)))&&!inPlacedFootprint(sx,sz))flat=false;}
  if(flat)continue;anyWork=true;
  for(let x=plot.x0;x<=plot.x1;x++)for(let z=plot.z0;z<=plot.z1;z++){
   if(inPlacedFootprint(x,z))continue;
   const border=x===plot.x0||x===plot.x1||z===plot.z0||z===plot.z1;
   setB(x,plot.y,z,border?B.FENCE:B.GRASS);
   setB(x,plot.y-1,z,B.DIRT);
   for(let y=plot.y-2;y>=plot.y-6;y--){const c=world.getBlock(x,y,z);if(c===B.AIR||c===B.WATER)setB(x,y,z,B.DIRT);}
   for(let y=plot.y+1;y<=plot.y+15;y++){const c=world.getBlock(x,y,z);if(c!==B.AIR&&!structureSet().has(x+','+y+','+z))setB(x,y,z,B.AIR);}
  }
 }
 if(anyWork||!visualsBuilt){buildLandVisuals();visualsBuilt=1;}
}
function buildLandVisuals(){
 landGroup.clear();
 const cols=[0x7ee787,0x79c0ff,0xffa657,0xd2a8ff];
 PLOTS.forEach((plot,i)=>{
  const pts=[[plot.x0,plot.z0],[plot.x1+1,plot.z0],[plot.x1+1,plot.z1+1],[plot.x0,plot.z1+1],[plot.x0,plot.z0]].map(q=>new THREE.Vector3(q[0],plot.y+1.15,q[1]));
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:cols[i],transparent:true,opacity:.95}));
  landGroup.add(line);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(plot.size,plot.size),new THREE.MeshBasicMaterial({color:cols[i],transparent:true,opacity:.10,side:THREE.DoubleSide,depthWrite:false}));
  glow.rotation.x=-Math.PI/2;glow.position.set(plot.x0+plot.size/2,plot.y+1.02,plot.z0+plot.size/2);landGroup.add(glow);
  for(const q of [[plot.x0,plot.z0],[plot.x1,plot.z0],[plot.x0,plot.z1],[plot.x1,plot.z1]]){
   const beam=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,7,6),new THREE.MeshBasicMaterial({color:cols[i],transparent:true,opacity:.55}));
   beam.position.set(q[0]+.5,plot.y+4.5,q[1]+.5);landGroup.add(beam);}
  const sign=labelSprite(plot.en,plot.cn,1.15);
  sign.position.set(plot.x0+plot.size/2,plot.y+3.4,plot.z0+.5);landGroup.add(sign);
 });
}
const css=document.createElement('style');css.textContent='#housePanel{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.45);z-index:12000}#housePanel .card{background:#fff8e6;border:4px solid #8a5a2b;border-radius:20px;padding:20px;max-width:620px;width:92vw;max-height:88vh;overflow-y:auto;text-align:center;font-family:system-ui,sans-serif;color:#333;box-sizing:border-box}#housePanel h2{margin:4px 0 8px;font-size:28px}#housePanel .row{display:flex;align-items:center;gap:14px;background:#fff;border:2px solid #e3c98f;border-radius:14px;padding:10px 14px;margin:10px 0;text-align:left}#housePanel button{background:#4caf50;color:#fff;border:0;border-radius:12px;padding:12px 20px;font-size:19px;font-weight:700;cursor:pointer;margin:6px}#housePanel button:disabled{background:#bbb}#houseHud{position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:50;display:none;gap:10px}#houseHud button{background:rgba(255,248,230,.95);border:3px solid #8a5a2b;border-radius:999px;padding:10px 18px;font-size:18px;font-weight:700;cursor:pointer}#houseBubble{position:fixed;left:50%;transform:translateX(-50%);top:84px;z-index:50;display:none;background:#fff;border:3px solid #8a5a2b;border-radius:16px;padding:10px 18px;font-size:20px;font-weight:700;text-align:center}';document.head.appendChild(css);
const panel=document.createElement('div');panel.id='housePanel';document.body.appendChild(panel);
const hud=document.createElement('div');hud.id='houseHud';document.body.appendChild(hud);
const bubble=document.createElement('div');bubble.id='houseBubble';document.body.appendChild(bubble);
function restoreLook(){panelOpen=false;game.overlayOpen=false;if(game.english)game.english.overlayOpen=false;if(window.__village)window.__village.panelOpen=false;try{document.activeElement&&document.activeElement.blur()}catch(e){}if(game.state==='playing'&&!document.pointerLockElement&&matchMedia('(pointer:fine)').matches&&!document.querySelector('dialog[open]')){const c=document.querySelector('canvas');try{const r=c&&c.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}} function closePanel(){try{panel.style.display='none';panel.innerHTML='';panelOpen=false;if(checklistTimer){clearInterval(checklistTimer);checklistTimer=0;}if(window.__village)window.__village.panelOpen=false;if(game.english)game.english.overlayOpen=false;const h=document.getElementById('houseGuideBar');if(h)h.dataset.closed='1';setTimeout(restoreLook,50);setTimeout(()=>{document.querySelectorAll('dialog[open]').forEach(d=>{try{if(d.textContent.includes('继续游戏')||d.textContent.includes('暫停')||d.textContent.includes('暂停'))d.close();}catch(e){}});},200);}catch(e){}}
function openPanel(html){document.querySelectorAll('#bp-choose,#bp-craft,#bp-color,#bp-read').forEach(x=>x.remove());document.querySelectorAll('dialog[open]').forEach(d=>{try{if(d.textContent.includes('继续游戏')||d.textContent.includes('暫停')||d.textContent.includes('暂停'))d.close();}catch(e){}});panel.innerHTML='<div class="card">'+simp(html)+'</div>';panel.style.display='flex';panelOpen=true;panel.dataset.t=Date.now();if(window.__village)window.__village.panelOpen=false;if(game.english)game.english.overlayOpen=true;if(document.pointerLockElement)document.exitPointerLock();}
panel.addEventListener('mousedown',e=>e.stopPropagation());hud.addEventListener('mousedown',e=>e.stopPropagation());panel.addEventListener('mousedown',e=>{if(e.target===panel&&Date.now()-(+panel.dataset.t||0)>400)closePanel();});
const coins=()=>{const v=village();return v?v.coins():0;};
document.addEventListener('keydown',e=>{if(panelOpen&&panel.style.display!=='none'&&(e.key==='Escape'||e.key==='Esc')){e.preventDefault();e.stopPropagation();closePanel();}},true);
function buyGate(tier,isBp){try{buyGateInner(tier,isBp);}catch(e){closePanel();toast('出了点问题，请再试一次。');}}
function buyGateInner(tier,isBp){if(Date.now()-(window.__lastBuy||0)<1200)return;window.__lastBuy=Date.now();
 const item=isBp?tier.bp:tier.item,price=isBp?tier.bpPrice:tier.prePrice;
 const en=isBp?tier.en+' blueprint':'prefab '+tier.en,cn=isBp?tier.cn+'图纸':'成品'+tier.cn;
 if(coins()<price){toast('金币不够！需要 '+price+'，你有 '+coins()+'。Not enough coins!');openChief();return;}
 panel.style.display='none';panel.innerHTML='';panelOpen=false;if(window.__village)window.__village.panelOpen=false;if(game.english)game.english.overlayOpen=true;
 const word=isBp?'blueprint':tier.word,wordCn=isBp?'图纸':tier.wordCn;
 const cancelBuy=()=>{closePanel();toast('已取消购买。');};
 if(V&&V.floatText)V.floatText(tier.sent,tier.sentCn);else toast(tier.sent+' '+tier.sentCn);
 speak(tier.sent);
 setTimeout(()=>{if(V&&V.readingGate)V.readingGate(word,wordCn,()=>{closePanel();finishBuy(tier,item,price,en,cn);},{force:true,onCancel:cancelBuy});else cancelBuy();},1500);
}
function finishBuy(tier,item,price,en,cn){
 if(coins()<price){toast('金币不够！需要 '+price+'，你有 '+coins()+'。');return;}
 V.addCoins(-price);addIt(item,1);refresh();applyLand(false);
 toast('买到了 '+en+' '+cn+'！- '+price+' 金币');speak('Great!');learn(tier.word);
}
function openChief(){try{openChiefInner();}catch(e){closePanel();toast('出了点问题，请再试一次。');}}
function openChiefInner(){village();let rows='';
 for(const t of TIERS){
  rows+='<div class="row"><div>'+houseIcon(t,true)+'</div><div style="flex:1"><b>'+t.en+' blueprint '+t.cn+'图纸</b><br>集齐材料合成 '+t.size+'x'+t.size+' 房子</div><button data-buy="bp:'+t.key+'">🪙 '+t.bpPrice+'</button></div>';
  rows+='<div class="row"><div>'+houseIcon(t,false)+'</div><div style="flex:1"><b>prefab '+t.en+' 成品'+t.cn+'</b><br>直接放置 '+t.size+'x'+t.size+'</div><button data-buy="pre:'+t.key+'">🪙 '+t.prePrice+'</button></div>';}
 openPanel('<h2>🏠 Village Chief 村长</h2><p>Welcome! 欢迎！Build your house! 盖你的房子吧！</p><p>🪙 金币 coins: <b>'+coins()+'</b></p>'+rows+'<button id="hClose">关闭 Close</button>');
 panel.querySelector('#hClose').onmousedown=closePanel;
 panel.querySelectorAll('[data-buy]').forEach(b=>b.onmousedown=()=>{const [kind,key]=b.dataset.buy.split(':');buyGate(TIERS.find(t=>t.key===key),kind==='bp');});
}
function openChecklist(tier){tier=tier||TIERS[0];village();if(checklistTimer){clearInterval(checklistTimer);checklistTimer=0;}
 const render=()=>{const rows=tier.mats.map((n,i)=>{const m=MATDEF[i],have=count(m[0]),ok=have>=n;return '<div class="row"><div style="font-size:34px">'+(ok?'✅':'⬜')+'</div><div style="flex:1"><b>'+m[1]+' '+m[2]+'</b></div><div style="font-size:22px;font-weight:700;color:'+(ok?'#2e7d32':'#c62828')+'">'+have+' / '+n+'</div></div>';}).join('');
 const ready=tier.mats.every((n,i)=>count(MATDEF[i][0])>=n);
 openPanel('<h2>'+tier.en+' blueprint '+tier.cn+'图纸</h2><p>集齐材料就能合成'+tier.cn+'。</p>'+rows+'<button id="hCraft" '+(ready?'':'disabled')+'>合成 Craft '+tier.en+'</button><button id="hClose2">关闭 Close</button>');
 panel.querySelector('#hClose2').onmousedown=closePanel;
 const cb=panel.querySelector('#hCraft');if(cb)cb.onmousedown=()=>{if(count(tier.bp)<1)return;if(!tier.mats.every((n,i)=>count(MATDEF[i][0])>=n))return;tier.mats.forEach((n,i)=>removeIt(MATDEF[i][0],n));removeIt(tier.bp,1);addIt(tier.item,1);refresh();applyLand(false);closePanel();toast('合成成功！'+tier.cn+'已放入背包，选中它到土地上放置。');speak('You made it!');learn(tier.word);};};
 let lastSig='';const renderIf=()=>{const sig=tier.mats.map((n,i)=>count(MATDEF[i][0])).join(',');if(sig!==lastSig){lastSig=sig;render();}};renderIf();checklistTimer=setInterval(()=>{if(panel.style.display==='none'){clearInterval(checklistTimer);checklistTimer=0;return;}renderIf();},800);
}
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.slot');if(s){const t=tierByBp(Number(s.dataset.id||s.dataset.item));if(t)setTimeout(()=>openChecklist(t),50);}},true);
const PLANK=B.WOOD_PLANKS,LOG=B.OAK_LOG||B.WOOD_LOG||B.WOOD_PLANKS,COB=B.COBBLESTONE,GLS=B.GLASS,BRK=B.BRICK||B.BRICKS||B.COBBLESTONE,SB=B.STONE_BRICKS||B.COBBLESTONE,SS=B.SANDSTONE||B.SAND,QTZ=B.QUARTZ_BLOCK||B.QUARTZ||B.SANDSTONE||B.SAND,WTR=B.WATER||B.GLASS,FEN=B.FENCE||B.WOOD_PLANKS,LEAF=B.LEAVES||B.GRASS,GRV=B.GRAVEL||B.COBBLESTONE,FLR=B.FLOWER_RED||B.TALL_GRASS||B.GRASS,FLY=B.FLOWER_YELLOW||FLR;
const cellsCache={};function cells(tier){if(cellsCache[tier.key])return cellsCache[tier.key];const result=buildCells(tier);cellsCache[tier.key]=result;return result;}function buildCells(tier){
 const map=new Map(),N=tier.size;
 const put=(x,y,z,b)=>{if(x>=0&&x<N&&z>=0&&z<N&&y>=0)map.set(x+','+y+','+z,[x,y,z,b]);};
 const del=(x,y,z)=>map.delete(x+','+y+','+z);
 const box=(x0,x1,y0,y1,z0,z1,b)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)put(x,y,z,b);};
 const floor=(x0,x1,z0,z1,y,b)=>box(x0,x1,y,y,z0,z1,b);
 function tree(x,z,s=1){box(x,x,1,3*s,z,z,LOG);box(x-1,x+1,3*s,4*s,z-1,z+1,LEAF);put(x,4*s+1,z,LEAF);}
 function fenceRect(x0,x1,z0,z1,gateX){for(let x=x0;x<=x1;x++){if(Math.abs(x-gateX)>1){put(x,1,z0,FEN);put(x,1,z1,FEN);}}for(let z=z0;z<=z1;z++){put(x0,1,z,FEN);put(x1,1,z,FEN);}}
 function stairs(x,zStart,baseY,dir){for(let i=0;i<5;i++){const z=zStart+dir*i;box(x,x+1,baseY+i,baseY+i,z,z,PLANK);box(x,x+1,baseY+i+1,baseY+i+3,z,z,B.AIR);for(let y=baseY+i+1;y<=baseY+i+3;y++){del(x,y,z);del(x+1,y,z);}}}
 function main(o){
  const {x0,x1,z0,z1,floors,doorX}=o,wall=o.wall||PLANK,roofY=floors*5;
  floor(x0,x1,z0,z1,0,COB);floor(x0+1,x1-1,z0+1,z1-1,0,o.floorMat||PLANK);
  for(let f=0;f<floors;f++){const y0=f*5+1,y1=f*5+4;
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){put(x,y,z0,wall);put(x,y,z1,wall);}
   for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){put(x0,y,z,wall);put(x1,y,z,wall);}
   for(const cx of [x0,x1])for(const cz of [z0,z1])box(cx,cx,y0,y1,cz,cz,LOG);
   const wy=[y0+1,y0+2];
   for(let x=x0+2;x<=x1-2;x+=3){if(Math.abs(x-doorX)>2)for(const y of wy){put(x,y,z0,GLS);put(x,y,z1,GLS);}}
   for(let z=z0+2;z<=z1-2;z+=3)for(const y of wy){put(x0,y,z,GLS);put(x1,y,z,GLS);}
   if(f<floors-1)floor(x0,x1,z0,z1,(f+1)*5,PLANK);
  }
  for(let y=1;y<=3;y++){del(doorX,y,z1);del(doorX+1,y,z1);}
  box(doorX-1,doorX-1,1,4,z1,z1,LOG);box(doorX+2,doorX+2,1,4,z1,z1,LOG);box(doorX-1,doorX+2,4,4,z1,z1,LOG);
  if(floors>1){stairs(x0+1,z1-2,1,-1);for(let z=z1-6;z<=z1-2;z++){del(x0+1,5,z);del(x0+2,5,z);}put(x0+1,5,z1-6,PLANK);put(x0+2,5,z1-6,PLANK);}
  if(floors>2){stairs(x1-2,z0+2,6,1);for(let z=z0+2;z<=z0+6;z++){del(x1-2,10,z);del(x1-1,10,z);}put(x1-2,10,z0+6,PLANK);put(x1-1,10,z0+6,PLANK);}
  if(o.balcony&&floors>1){const bx0=doorX-3,bx1=doorX+4;floor(bx0,bx1,z1+1,z1+2,5,PLANK);
   for(let x=bx0;x<=bx1;x++)put(x,6,z1+2,FEN);for(let z=z1+1;z<=z1+2;z++){put(bx0,6,z,FEN);put(bx1,6,z,FEN);}
   box(bx0,bx0,1,4,z1+2,z1+2,LOG);box(bx1,bx1,1,4,z1+2,z1+2,LOG);
   for(let y=6;y<=8;y++){del(doorX,y,z1);del(doorX+1,y,z1);}}
  if(o.hip){const cap=o.roofCap||5;for(let i=0;i<=cap;i++)floor(x0-1+i,x1+1-i,z0-1+i,z1+1-i,roofY+i,o.roofMat||BRK);}
  else{const cap=o.roofCap||4;for(let z=z0-1;z<=z1+1;z++){const d=Math.min(z-(z0-1),(z1+1)-z),y=roofY+Math.min(d,cap);for(let x=x0-1;x<=x1+1;x++)put(x,y,z,o.roofMat||BRK);}
   for(const gx of [x0,x1])for(let z=z0;z<=z1;z++){const d=Math.min(z-(z0-1),(z1+1)-z),top=roofY+Math.min(d,cap)-1;for(let y=roofY;y<=top;y++)put(gx,y,z,wall);}}
  if(o.chimney)for(const [cx,cz] of o.chimney)box(cx,cx,roofY,roofY+5,cz,cz,COB);
  return {roofY};
 }
 function garage(x0,x1,z0,z1){floor(x0,x1,z0,z1,0,COB);for(let y=1;y<=4;y++){for(let x=x0;x<=x1;x++){put(x,y,z0,SB);put(x,y,z1,SB);}for(let z=z0;z<=z1;z++){put(x0,y,z,SB);put(x1,y,z,SB);}}
  const gx=Math.floor((x0+x1)/2);for(let y=1;y<=4;y++)for(let x=gx-2;x<=gx+1;x++)del(x,y,z1);
  for(let x=gx-2;x<=gx+1;x++){put(x,4,z1,LOG);}floor(x0-0,x1,z0,z1,5,BRK);floor(x0+1,x1-1,z0+1,z1-1,0,GRV);}
 if(tier.key==='small'){main({x0:1,x1:8,z0:1,z1:7,floors:1,doorX:4,roofCap:3,chimney:[[7,2]]});floor(4,5,8,9,0,GRV);fenceRect(0,9,0,9,4);put(1,1,8,FLR);put(8,1,8,FLY);put(2,1,9,FLY);put(7,1,9,FLR);}
 if(tier.key==='medium'){main({x0:2,x1:17,z0:2,z1:14,floors:2,doorX:9,balcony:true,roofCap:4,chimney:[[15,4]]});floor(9,10,15,19,0,GRV);fenceRect(0,19,0,19,9);tree(18,17,1);tree(1,17,1);for(const [x,z] of [[3,16],[5,18],[14,16],[16,18],[7,17],[12,17]])put(x,1,z,(x+z)%2?FLR:FLY);box(2,6,1,1,17,17,LEAF);box(13,17,1,1,17,17,LEAF);}
 if(tier.key==='large'){main({x0:2,x1:20,z0:2,z1:19,floors:3,doorX:10,balcony:true,roofCap:5,chimney:[[18,4]],wall:SS});garage(21,28,9,19);floor(10,11,20,29,0,GRV);floor(22,27,20,29,0,GRV);fenceRect(0,29,0,29,10);tree(27,4,2);tree(3,25,2);tree(18,26,1);for(let x=3;x<=18;x+=3)put(x,1,22,x%2?FLR:FLY);box(2,8,1,1,24,24,LEAF);box(14,19,1,1,24,24,LEAF);}
 if(tier.key==='mansion'){main({x0:9,x1:30,z0:5,z1:25,floors:3,doorX:19,hip:true,roofCap:5,chimney:[[12,8],[27,8]],wall:QTZ,floorMat:SB});
  floor(12,27,26,28,5,QTZ);for(const px of [12,16,20,24,27])box(px,px,1,4,28,28,QTZ);for(let x=12;x<=27;x++)put(x,6,28,FEN);for(let y=6;y<=8;y++){del(19,y,25);del(20,y,25);}
  garage(1,7,14,25);floor(19,20,26,39,0,GRV);floor(2,6,26,39,0,GRV);
  floor(32,38,14,24,0,COB);floor(33,37,15,23,0,WTR);for(let x=32;x<=38;x++){put(x,1,14,SB);put(x,1,24,SB);}for(let z=14;z<=24;z++){put(32,1,z,SB);put(38,1,z,SB);}
  box(18,21,0,0,31,34,COB);floor(19,20,32,33,0,WTR);box(19,20,1,3,32,33,SB);put(19,4,32,WTR);put(20,4,33,WTR);
  fenceRect(0,39,0,39,19);tree(35,5,2);tree(4,5,2);tree(35,32,2);tree(5,35,1);
  for(let x=10;x<=29;x+=3)put(x,1,30,x%2?FLR:FLY);box(9,16,1,1,36,36,LEAF);box(23,30,1,1,36,36,LEAF);}
 return [...map.values()].filter(c=>c[3]!==B.AIR);
}
function rotPt(x,z,N,r){if(r===1)return [N-1-z,x];if(r===2)return [N-1-x,N-1-z];if(r===3)return [z,N-1-x];return [x,z];}
function worldCells(tier,ox,oz,r){return cells(tier).map(([x,y,z,b])=>{const [rx,rz]=rotPt(x,z,tier.size,r);return [ox+rx,LAND.y+y,oz+rz,b];});}
let structCache=null,structKey='';function structureSet(){const k=JSON.stringify(placed);if(structCache&&structKey===k)return structCache;const s=new Set();for(const t of TIERS){const p=placed[t.key];if(p)for(const [x,y,z] of worldCells(t,p.x,p.z,p.rot||0))s.add(x+','+y+','+z);}structCache=s;structKey=k;return s;}
function inOwnPlot(tier,ox,oz){const p=plotOf(tier);return ox>p.x0&&oz>p.z0&&ox+tier.size-1<p.x1&&oz+tier.size-1<p.z1;}
function validPlace(tier,ox,oz){if(placed[tier.key]||!inOwnPlot(tier,ox,oz))return false;for(const t of TIERS){const p=placed[t.key];if(p&&ox<p.x+t.size&&ox+tier.size>p.x&&oz<p.z+t.size&&oz+tier.size>p.z)return false;}if(!world)return true;return !worldCells(tier,ox,oz,rot).some(c=>{const cur=world.getBlock(c[0],c[1],c[2]);if(cur===c[3]||structureSet().has(c[0]+','+c[1]+','+c[2]))return false;return c[1]===LAND.y?![B.AIR,B.GRASS,B.DIRT,GRV,FLR,FLY,B.TALL_GRASS].includes(cur):![B.AIR,FLR,FLY,B.TALL_GRASS,B.BUSH,B.MUSHROOM,B.FLOWER_RED,B.FLOWER_YELLOW,B.FLOWER_PINK].includes(cur);});}
function migratePlaced(){let changed=false;for(const t of TIERS){const p=placed[t.key];if(!p||inOwnPlot(t,p.x,p.z))continue;const plot=plotOf(t);for(const c of worldCells(t,p.x,p.z,p.rot||0))setB(c[0],c[1],c[2],c[1]===LAND.y?B.GRASS:B.AIR);p.x=plot.x0+2;p.z=plot.z0+2;changed=true;}if(changed)savePlaced();}
function placeHouse(tier,ox,oz,r,silent){if(typeof tier==='number')tier=TIERS[0];r=r||0;for(const [x,y,z,b] of worldCells(tier,ox,oz,r))setB(x,y,z,b);placed[tier.key]={x:ox,z:oz,rot:r};savePlaced();buildLabels();}
function recoverHouse(tier){tier=tier||TIERS.find(t=>placed[t.key]);if(!tier||!placed[tier.key])return;const p=placed[tier.key];for(const [x,y,z] of worldCells(tier,p.x,p.z,p.rot||0))setB(x,y,z,y===LAND.y?B.GRASS:B.AIR);delete placed[tier.key];savePlaced();addIt(tier.item,1);refresh();buildLabels();applyLand(true);toast(tier.cn+'已回收到背包。');speak('House back in your backpack!');}
function buildLabels(){while(labels.children.length>2)labels.remove(labels.children[2]);
 for(const t of TIERS){const p=placed[t.key];if(!p)continue;const cx=p.x+t.size/2,cz=p.z+t.size/2;
  const words=[[t.en,t.cn,t.word,0,t.h+2,0],['roof','屋顶','roof',0,t.h,0],['door','门','door',0,4,t.size/2],['window','窗户','window',-t.size/4,4,t.size/2],['garden','花园','garden',t.size/4,2,t.size/2]];
  if(t.key!=='small')words.push(['balcony','阳台','balcony',0,8,t.size/2],['stairs','楼梯','stairs',-t.size/4,4,0]);
  if(t.key==='large'||t.key==='mansion')words.push(['garage','车库','garage',t.size/3,4,t.size/3]);
  if(t.key==='mansion')words.push(['pool','游泳池','pool',t.size/3,3,0],['fountain','喷泉','fountain',0,4,t.size/2-4]);
  for(const [en,cn,w,dx,dy,dz] of words){const s=labelSprite(en,cn,0.6,w);s.position.set(cx+dx,LAND.y+dy,cz+dz);labels.add(s);}}}
function centerOrigin(tier){const plot=plotOf(tier);return[plot.x0+2,plot.z0+2];}
function aimOrigin(tier){return centerOrigin(tier);}
const DISTRICT={x0:26,x1:158,z0:34,z1:85};
function inDistrict(x,z){return x>=DISTRICT.x0&&x<=DISTRICT.x1&&z>=DISTRICT.z0&&z<=DISTRICT.z1;}
function signPos(tier){const plot=plotOf(tier);return{x:plot.x0+plot.size/2,z:plot.z0+0.5,plot};}
function nearSignTier(maxD=6.5){if(!game.player||!game.player.position)return null;const p=game.player.position;let best=null,bd=maxD;for(const t of TIERS){const s=signPos(t),d=Math.hypot(p.x-s.x,p.z-s.z);if(d<bd){bd=d;best=t;}}return best;}
function placeAtSign(tier){if(!tier||game.state!=='playing')return false;if(placed[tier.key]){toast('♻️ '+tier.cn+'已经放好了，可以回收它');return false;}if(count(tier.item)<1){toast('先去村长那里买/做'+tier.cn);speak('Go to the village chief first.');return false;}rot=0;const o=centerOrigin(tier);if(!validPlace(tier,o[0],o[1])){toast('🏠 这里被挡住了，先清走挡路的东西哦');return false;}placeHouse(tier,o[0],o[1],0);removeIt(tier.item,1);refresh();toast('🎉 '+tier.cn+'放好啦！ '+tier.en+' placed!');speak(tier.sent);learn(tier.word);restoreLook();return true;}
let lastSignAct=0;function signAction(tier){if(!tier)return false;const now=performance.now();if(now-lastSignAct<700)return true;lastSignAct=now;if(placed[tier.key]){recoverHouse(tier);return true;}return placeAtSign(tier);}
function makeGhost(tier){if(ghost&&ghostTier===tier)return;if(ghost&&ghost.parent)ghost.parent.remove(ghost);ghostTier=tier;ghost=new THREE.Group();
 const box=new THREE.Mesh(new THREE.BoxGeometry(tier.size,tier.h,tier.size),new THREE.MeshBasicMaterial({color:0x7cfc00,transparent:true,opacity:0.22,depthWrite:false}));box.position.y=tier.h/2;ghost.add(box);
 const edges=new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry),new THREE.LineBasicMaterial({color:0xffffff}));edges.position.y=tier.h/2;ghost.add(edges);ghost.userData.box=box;ghost.visible=false;
 if(game.renderer&&game.renderer.scene)game.renderer.scene.add(ghost);}
document.addEventListener('keydown',e=>{if(game.state!=='playing'||panelOpen||e.repeat)return;const st=nearSignTier();if(!st)return;if(e.code==='KeyF'){e.preventDefault();e.stopPropagation();if(placed[st.key])toast('♻️ '+st.cn+'已经放好了，按 H 回收');else placeAtSign(st);}else if(e.code==='KeyH'&&placed[st.key]){e.preventDefault();e.stopPropagation();recoverHouse(st);}},true);
let mineTimer=null;
let pressAt=0,pressDown=false;
function wrongPlotToast(tier,o){
 const mine=plotOf(tier),other=plotAt(o[0]+tier.size/2,o[1]+tier.size/2)||PLOTS.find(p=>o[0]<=p.x1&&o[0]+tier.size-1>=p.x0&&o[1]<=p.z1&&o[1]+tier.size-1>=p.z0);
 if(other&&other.key!==tier.key)toast('这是'+other.cn+'，去'+mine.cn+'放'+tier.cn+'！');
 else if(other)toast(tier.cn+'要完整放在'+mine.cn+'里面，换个位置试试！');
 else toast('这里不是'+mine.cn+'，去'+mine.cn+'放'+tier.cn+'！');}
function onPress(e){
 if(e.button!==0||game.state!=='playing'||panelOpen)return;
 if(e.target&&e.target.closest&&e.target.closest('button'))return;
 const now=performance.now();if(now-pressAt<250)return;pressAt=now;pressDown=true;
 const tier=tierByItem(selected());
const tb0=game.targetBlock;
const signTier=tb0?TIERS.find(t=>{const s=signPos(t);return Math.abs(tb0.x+0.5-s.x)<=3&&Math.abs(tb0.z+0.5-s.z)<=2&&tb0.y>=s.plot.y&&tb0.y<=s.plot.y+3;}):null;
if(signTier){e.preventDefault();e.stopPropagation();signAction(signTier);return;}
if(tier){e.preventDefault();e.stopPropagation();return;}
 const tb=game.targetBlock;if(!tb)return;const key=tb.x+','+tb.y+','+tb.z;
 for(const t of TIERS){const p=placed[t.key];if(p&&worldCells(t,p.x,p.z,p.rot||0).some(c=>c[0]+','+c[1]+','+c[2]===key)){
  e.preventDefault();e.stopPropagation();toast('长按回收'+t.cn+'…');
  clearTimeout(mineTimer);mineTimer=setTimeout(()=>{if(pressDown)recoverHouse(t);},650);return;}}
}
// Capture pointerdown too: controls starts mining on pointerdown, so a
// mousedown-only intercept let it mine the aimed block first; the target
// then changed and the hold-to-recover timer cancelled itself.
document.addEventListener('pointerdown',onPress,true);
document.addEventListener('mousedown',onPress,true);
for(const ev of ['pointerup','mouseup','pointercancel'])document.addEventListener(ev,()=>{pressDown=false;clearTimeout(mineTimer);},true);
document.addEventListener('keydown',e=>{if(game.state!=='playing'||panelOpen||e.repeat||e.code!=='KeyH')return;const p=game.player.position;let best=null,bd=1e9;for(const t of TIERS){const pl=placed[t.key];if(!pl)continue;const d=Math.hypot(p.x-(pl.x+t.size/2),p.z-(pl.z+t.size/2));if(d<bd){bd=d;best=t;}}if(best&&bd<best.size/2+9)recoverHouse(best);});
function learn(w){const eng=game.english;if(eng&&eng.learned){eng.learned.add(w);eng.save&&eng.save();}}
let lastChief=0,lineIdx=0;
const LINES=[['Welcome!','欢迎！'],['Build your house!','盖你的房子吧！'],['Your land is over there.','你的土地在那边。']];
function tick(){requestAnimationFrame(tick);try{const vw=(village()&&V.world)||game.world;if(vw&&world!==vw){world=vw;landApplied=false;sceneReady=false;}if(!world)world=game.world||(village()&&V.world);if(!sceneReady&&game.renderer&&game.renderer.scene){game.renderer.scene.add(labels);game.renderer.scene.add(landGroup);sceneReady=true;migratePlaced();applyLand(true);for(const t of TIERS){const p=placed[t.key];if(p)placeHouse(t,p.x,p.z,p.rot||0,true);}buildLabels();}}catch(e){}
 if(!game.player||!game.player.position)return;applyLand(false);
 const p=game.player.position;if(performance.now()-lastLand>1500&&PLOTS.some(pl=>Math.hypot(p.x-(pl.x0+pl.size/2),p.z-(pl.z0+pl.size/2))<100)){lastLand=performance.now();try{applyLand(true);}catch(e){}}const selTier=tierByItem(selected());
 if(selTier&&game.state==='playing'){rot=0;makeGhost(selTier);const o=aimOrigin(selTier);ghost.visible=true;ghost.position.set(o[0]+selTier.size/2,LAND.y+0.5,o[1]+selTier.size/2);ghost.userData.box.material.color.set(validPlace(selTier,o[0],o[1])?0x7cfc00:0xff4444);}else if(ghost)ghost.visible=false;
 const dc=Math.hypot(p.x-20,p.z-43.6);
 if(dc<6&&game.state==='playing'){bubble.style.display='block';const L=LINES[lineIdx%LINES.length];bubble.innerHTML=simp(L[0]+'<br>'+L[1]);if(Date.now()-lastChief>6000){lastChief=Date.now();speak(L[0]);lineIdx++;}}else bubble.style.display='none';
 const btns=[];if(panelOpen||anyDialog()){hud.style.display='none';return;}
 if(game.state==='playing')for(const t of TIERS)if(count(t.bp)>0)btns.push(['📜 '+t.cn+'图纸 blueprint',()=>openChecklist(t)]);
 if(game.state==='playing')for(const t of TIERS){if(nearSignTier()&&nearSignTier().key===t.key)continue;const pl=placed[t.key];if(pl&&Math.hypot(p.x-(pl.x+t.size/2),p.z-(pl.z+t.size/2))<t.size/2+8)btns.push(['♻️ 回收'+t.cn+' Recover (H)',()=>recoverHouse(t)]);}
 const st=game.state==='playing'?nearSignTier():null;if(st){if(placed[st.key])btns.push(['♻️ 回收'+st.cn+' Recover (H)',()=>recoverHouse(st)]);else if(count(st.item)>0)btns.push(['🏠 放'+st.cn+' Place '+st.en+' (F)',()=>placeAtSign(st)]);else btns.push(['先去村长那里买/做'+st.cn,()=>{toast('先去村长那里买/做'+st.cn);speak('Go to the village chief first.');}]);}
let near=null,nd=1e9;labels.children.forEach(s=>{if(s.userData.word){const d=s.position.distanceTo(p);if(d<nd){nd=d;near=s;}}});
 if(near&&nd<7&&game.state==='playing')btns.push(['🔊 '+near.userData.word+' '+simp(WORDS[near.userData.word]||''),()=>{speak(near.userData.word);learn(near.userData.word);toast(near.userData.word+' '+(WORDS[near.userData.word]||''));}]);
 const key=btns.map(b=>b[0]).join('|');if((nearSignTier()||btns.some(b=>b[0].includes('Recover')))){if(document.pointerLockElement&&!recoverUnlocked){recoverUnlocked=1;}}else recoverUnlocked=0;
 if(hud.dataset.key!==key){hud.dataset.key=key;hud.innerHTML='';btns.forEach(b=>{const btn=document.createElement('button');btn.textContent=simp(b[0]);if(b[1]){let last=0;const fn=e=>{e.preventDefault();e.stopPropagation();const n=performance.now();if(n-last<400)return;last=n;b[1]();};btn.addEventListener('pointerdown',fn);btn.onmousedown=fn;btn.onclick=fn;}hud.appendChild(btn);});hud.style.display=btns.length?'flex':'none';}
buildLabels();}tick();
if(new URLSearchParams(location.search).has('seedtest')){let seedDone=0;const seedTimer=setInterval(()=>{if(seedDone||game.state!=='playing')return;seedDone=1;clearInterval(seedTimer);const q=new URLSearchParams(location.search),tk=q.get('tier')||'medium',T=TIERS.find(t=>t.key===tk);TIERS.forEach(t=>{if(placed[t.key])recoverHouse(t)});const inv=game.player.inventory;TIERS.forEach(t=>{if(!inv.slots.some(s=>s&&s.id===t.item))addIt(t.item,1)});const s=signPos(T);game.player.position.set(s.x,26.2,s.z-4);game.player.yaw=0;game.player.pitch=-0.1;const d=document.createElement('div');d.id='seedState';d.style.cssText='position:fixed;left:8px;top:120px;z-index:999;background:#000c;color:#0f0;padding:8px;font:16px monospace;pointer-events:none';document.body.appendChild(d);setInterval(()=>{const p=game.player.position;d.textContent='SEED '+tk+' pos='+p.x.toFixed(1)+','+p.y.toFixed(1)+','+p.z.toFixed(1)+' yaw='+(game.player.yaw||0).toFixed(2)+' lock='+!!document.pointerLockElement+' overlay='+!!game.overlayOpen+' panel='+panelOpen+' placed='+TIERS.filter(t=>placed[t.key]).map(t=>t.key).join('/')+' hud='+(document.getElementById('houseHud')?.textContent||'')},200)},300)}
window.__house={openChief,openChecklist,placeHouse,recoverHouse,validPlace,TIERS,PLOTS,plotOf,plotAt,applyLand,inDistrict,placeAtSign,nearSignTier,signPos,signAction,get LAND(){return LAND;},inLand:(x,y,z)=>!!plotAt(x,z)&&y>=24,isStructure:(x,y,z)=>structureSet().has(x+','+y+','+z),get placed(){return placed;},get landSize(){return landSize;}};
}
export function initHouseGuide(game){if(__guideStarted)return;__guideStarted=true;
 const bar=document.createElement('div');bar.id='houseGuideBar';bar.style.cssText='position:fixed;left:50%;bottom:170px;transform:translateX(-50%);z-index:40;display:none;align-items:center;gap:12px;background:rgba(20,60,25,.93);color:#fff;font:700 22px system-ui,sans-serif;padding:12px 22px;border-radius:999px;border:3px solid #ffd54f;box-shadow:0 4px 18px rgba(0,0,0,.45);pointer-events:none;white-space:nowrap;max-width:96vw';
 bar.innerHTML='<span id="hgArrow" style="display:inline-block;font-size:34px;line-height:1;color:#ffd54f;transition:transform .15s">⬆</span><span id="hgText"></span><span id="hgDist" style="background:#ffd54f;color:#333;border-radius:999px;padding:2px 12px;font-size:20px"></span>';document.body.appendChild(bar);
 const arrow=bar.querySelector('#hgArrow'),txt=bar.querySelector('#hgText'),dist=bar.querySelector('#hgDist');
 function update(){requestAnimationFrame(update);try{const H=window.__house;if(!H||!game.player||!game.player.position){bar.style.display='none';return;}
  const slots=(game.player.inventory&&game.player.inventory.slots)||[];const sel=slots[game.player.selectedSlot];const tier=(sel?TIERS.find(t=>t.item===sel.id):null)||TIERS.find(t=>slots.some(s=>s&&s.id===t.item&&s.count>0));
  if(!tier||game.state!=='playing'){bar.style.display='none';return;}
  const L=H.plotOf(tier),cx=(L.x0+L.x1+1)/2,cz=L.z0+0.5,p=game.player.position;
  const inside=p.x>=L.x0&&p.x<=L.x1+1&&p.z>=L.z0&&p.z<=L.z1+1;
  const d=Math.max(0,Math.round(Math.hypot(p.x-cx,p.z-cz)));
  const yaw=game.player.yaw!==undefined?game.player.yaw:0;const ang=Math.atan2(cx-p.x,cz-p.z);
  arrow.style.transform='rotate('+Math.round(-(ang-Math.atan2(-Math.sin(yaw),-Math.cos(yaw)))*180/Math.PI)+'deg)';
  txt.textContent=simp(d<=6?'在'+L.cn+'上！去牌子那里放'+tier.cn+'，按 F 放':'去'+L.cn+'牌子那里放'+tier.cn);
  dist.textContent=d<=6?'🏠':d+' 米';bar.style.display='flex';}catch(e){bar.style.display='none';}}
 update();}
