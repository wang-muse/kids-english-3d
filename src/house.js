import { BLOCKS as B } from './utils/config.js?v=49';
// Stage 1 house system: village chief shop, child's land, small house blueprint/prefab.
export const LAND={x0:30,x1:43,z0:38,z1:51,y:25};
export const HOUSE_BP=306, HOUSE_ITEM=307;
const MATS=[{id:B.WOOD_PLANKS,n:20,en:'oak planks',cn:'橡木木板'},{id:B.COBBLESTONE,n:10,en:'cobblestone',cn:'圆石'},{id:B.SAND,n:4,en:'sand',cn:'沙'}];
const WORDS={house:'房子',roof:'屋顶',door:'门',window:'窗户',wall:'墙',floor:'地板',garden:'花园',chimney:'烟囱'};
const simp=s=>window.__simp?window.__simp(s):s;
function speak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=0.85;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function labelSprite(en,cn,scale=1){const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.fillStyle='rgba(255,248,220,0.94)';g.beginPath();g.roundRect(6,6,500,148,28);g.fill();g.strokeStyle='#8a5a2b';g.lineWidth=8;g.stroke();g.textAlign='center';g.fillStyle='#3b2a16';g.font='bold 58px system-ui';g.fillText(en,256,72);g.font='bold 46px system-ui';g.fillText(simp(cn),256,132);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));sp.scale.set(3.2*scale,1*scale,1);sp.renderOrder=99;return sp;}

export function initHouse(game){
 let V=null,world=null,sceneReady=false,panelOpen=false,checklistTimer=0; const village=()=>{V=window.__village||V;return V;}; const slots=()=>{const inv=game.player&&game.player.inventory;if(inv&&Array.isArray(inv.slots))return inv.slots;const v=village();return v&&v.inv&&Array.isArray(v.inv.slots)?v.inv.slots:[];}; const count=id=>slots().reduce((a,s)=>a+(s&&Number(s.id)===Number(id)?Number(s.count)||0:0),0); const removeIt=(id,n)=>{let left=n;for(const s of slots()){if(left<=0)break;if(s&&Number(s.id)===Number(id)&&(Number(s.count)||0)>0){const take=Math.min(left,Number(s.count)||0);s.count-=take;left-=take;if(s.count<=0){s.id=null;s.count=0;}}}refresh();return left===0;}; const addIt=(id,n)=>{game.player.inventory.addItem(id,n);}; const selected=()=>{const s=game.player.inventory.getSlot(game.player.selectedSlot);return s?s.id:null;}; const refresh=()=>game.ui&&game.ui.updateHotbar&&game.ui.updateHotbar();
 const toast=m=>game.ui&&game.ui.toast(simp(m));
 let placed=null; try{placed=JSON.parse(localStorage.getItem('ke3d_house')||'null');}catch(e){}
 let rot=0, ghost=null, labels=new THREE.Group(); 
 // land sign + corner posts are generated in world.js; floating sign here
 const sign=labelSprite('my land','我的土地',1.25); sign.position.set(29.5,28.2,44.5); labels.add(sign);
 const chiefSign=labelSprite('Village Chief','村长',1.1); chiefSign.position.set(20,31.5,44); labels.add(chiefSign);
 // ---- DOM panels ----
 const css=document.createElement('style');css.textContent='#housePanel{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.45);z-index:12000}#housePanel .card{background:#fff8e6;border:4px solid #8a5a2b;border-radius:20px;padding:20px;width:min(560px,92vw);max-height:88vh;overflow:auto;font-family:system-ui;color:#3b2a16}#housePanel h2{margin:0 0 6px}#housePanel .row{display:flex;gap:12px;align-items:center;background:#fff;border:2px solid #e3c98f;border-radius:14px;padding:12px;margin:10px 0}#housePanel button{background:#ffb703;border:0;border-radius:12px;padding:10px 16px;font-size:17px;font-weight:700;cursor:pointer}#housePanel button:disabled{opacity:.45}#houseHud{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:40;display:none;gap:8px}#houseHud button{background:rgba(255,248,220,.96);border:3px solid #8a5a2b;border-radius:14px;padding:9px 14px;font-size:16px;font-weight:700;cursor:pointer}#houseBubble{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:59;display:none;background:#fff8e6;border:3px solid #8a5a2b;border-radius:16px;padding:10px 18px;font:700 20px system-ui;color:#3b2a16;text-align:center}';document.head.appendChild(css);
 const panel=document.createElement('div');panel.id='housePanel';document.body.appendChild(panel);
 const hud=document.createElement('div');hud.id='houseHud';document.body.appendChild(hud);
 const bubble=document.createElement('div');bubble.id='houseBubble';document.body.appendChild(bubble);
 function closePanel(){try{panel.style.display='none';panel.innerHTML='';if(window.__village)window.__village.panelOpen=false;if(game.english)game.english.overlayOpen=false;const h=document.getElementById('hud');if(h)h.style.display='';panelOpen=false;if(checklistTimer){clearInterval(checklistTimer);checklistTimer=0;}if(game.resume)game.resume();else game.state='playing';}catch(e){panelOpen=false;if(checklistTimer){clearInterval(checklistTimer);checklistTimer=0;}panel.style.display='none';panel.innerHTML='';try{if(game.resume)game.resume();}catch(_){game.state='playing';}}}
 function openPanel(html){document.querySelectorAll('#bp-choose,#bp-craft,#bp-color,#bp-read').forEach(x=>x.remove());document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}});panel.dataset.t=Date.now();panel.innerHTML='<div class="card">'+simp(html)+'</div>';panel.style.display='flex';panelOpen=true;village();if(game.state!=='paused'){game.state='paused';try{cancelAnimationFrame(game.frame);}catch(e){}}if(window.__village)window.__village.panelOpen=true;if(game.english)game.english.overlayOpen=true;try{document.exitPointerLock&&document.exitPointerLock();}catch(e){}}
 panel.addEventListener('click',e=>{if(e.target===panel&&Date.now()-(+panel.dataset.t||0)>400)closePanel();});
 const coins=()=>{const v=village();return v?v.coins():0;};document.addEventListener('keydown',e=>{if(panelOpen&&panel.style.display!=='none'&&(e.key==='Escape'||e.key==='Esc')){e.preventDefault();e.stopPropagation();closePanel();}},true);
 // Word reading uses the standard village readingGate card (same as chair).
 function buyGate(item,price,en,cn,sentence,sentenceCn,word){try{buyGateInner(item,price,en,cn,sentence,sentenceCn,word);}catch(e){closePanel();toast('出了点问题，请再试一次。');}}function buyGateInner(item,price,en,cn,sentence,sentenceCn,word){
   if(coins()<price){toast('金币不够！需要 '+price+'，你有 '+coins()+'。Not enough coins!');openChief();return;}
   panel.style.display='none';panel.innerHTML='';if(window.__village)window.__village.panelOpen=true;if(game.english)game.english.overlayOpen=true;if(V&&V.floatText)V.floatText(sentence,sentenceCn);else toast(sentence+' '+sentenceCn);
   const wordCn=word==='blueprint'?'图纸':'房子';
   const cancelBuy=()=>{closePanel();toast('已取消购买。');};
   speak(sentence);
   setTimeout(()=>{if(V&&V.readingGate)V.readingGate(word,wordCn,()=>{closePanel();finishBuy(item,price,en,cn);},{force:true,onCancel:cancelBuy});else cancelBuy();},1500);
 }
 function finishBuy(item,price,en,cn){
   if(coins()<price){toast('金币不够！需要 '+price+'，你有 '+coins()+'。');return;}
   V.addCoins(-price); addIt(item,1); refresh();
   toast('买到了 '+en+' '+cn+'！- '+price+' 金币'); speak('Great! You got a '+en+'!');
 }
 function openChief(){try{openChiefInner();}catch(e){closePanel();toast('出了点问题，请再试一次。');}}function openChiefInner(){V=window.__village;
   openPanel('<h2>🏠 Village Chief 村长</h2><p>Welcome! 欢迎！Build your house! 盖你的房子吧！</p><p>🪙 金币 coins: <b>'+coins()+'</b></p>'
   +'<div class="row"><div style="font-size:44px">📜🏠</div><div style="flex:1"><b>small house blueprint 小房子图纸</b><br>材料：橡木木板 oak planks ×20、圆石 cobblestone ×10、沙 sand ×4<br><small>玻璃无法采集，所以用沙代替玻璃。</small></div><button id="hBp">30 🪙 买</button></div>'
   +'<div class="row"><div style="font-size:44px">🏠</div><div style="flex:1"><b>prefab small house 成品小房子</b><br>买了就能直接放到自己的土地上。</div><button id="hPre">120 🪙 买</button></div>'
   +'<button id="hClose">关闭 Close</button>');
   panel.querySelector('#hClose').onclick=closePanel;
   panel.querySelector('#hBp').onclick=()=>buyGate(HOUSE_BP,30,'small house blueprint','小房子图纸','I want a blueprint.','我想要一张图纸。','blueprint');
   panel.querySelector('#hPre').onclick=()=>buyGate(HOUSE_ITEM,120,'small house','成品小房子','I want a house.','我想要一栋房子。','house');
 }
 // ---- blueprint checklist / craft ----
 function openChecklist(){village();if(checklistTimer){clearInterval(checklistTimer);checklistTimer=0;}const sig=MATS.map(m=>count(m.id)).join(',');checklistTimer=setInterval(()=>{if(!panelOpen||!panel.querySelector('#hClose2')){clearInterval(checklistTimer);checklistTimer=0;return;}if(MATS.map(m=>count(m.id)).join(',')!==sig)openChecklist();},500);
   const rows=MATS.map(m=>{const have=count(m.id);const ok=have>=m.n;return '<div class="row"><div style="flex:1"><b>'+m.en+' '+m.cn+'</b></div><div>需要 '+m.n+' / 有 '+have+' '+(ok?'✅':'❌')+'</div></div>';}).join('');
   const ready=MATS.every(m=>(count(m.id))>=m.n);
   openPanel('<h2>📜🏠 small house blueprint 小房子图纸</h2><p>集齐材料就能合成小房子。</p>'+rows+'<button id="hCraft" '+(ready?'':'disabled')+'>合成 Craft 小房子</button> <button id="hClose2">关闭 Close</button>'+(ready?'':'<p>材料还不够，去采集吧！</p>'));
   panel.querySelector('#hClose2').onclick=closePanel;
   const cb=panel.querySelector('#hCraft'); if(cb)cb.onclick=()=>{
     if(!MATS.every(m=>count(m.id)>=m.n))return;
     MATS.forEach(m=>removeIt(m.id,m.n)); removeIt(HOUSE_BP,1); addIt(HOUSE_ITEM,1);
     refresh(); closePanel(); toast('合成成功！小房子已放入背包，选中它到土地上放置。'); speak('You made a small house!');
   };
 }
 document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.slot');if(s&&(Number(s.dataset&&s.dataset.itemId)===306||(!Number(s.dataset&&s.dataset.itemId)&&/^small house blueprint /.test(s.title||'')))){e.stopImmediatePropagation();e.stopPropagation();e.preventDefault();openChecklist();}},true);
 // ---- house structure (10x10) ----
 function cells(ox,oz,r){ // local [dx,dy,dz,block]; door on dz=9 side before rotation
   const out=[];const put=(x,y,z,b)=>out.push([x,y,z,b]);
   for(let x=0;x<10;x++)for(let z=0;z<10;z++)put(x,0,z,B.WOOD_PLANKS); // floor 地板 (y=25)
   for(let y=1;y<=3;y++)for(let i=0;i<10;i++){
     const win=(y===2&&(i===2||i===7));
     put(i,y,0,win?B.GLASS:B.WOOD_PLANKS); put(i,y,9,(i===4||i===5)?(y<=2?B.AIR:B.WOOD_LOG):(win?B.GLASS:B.WOOD_PLANKS));
     put(0,y,i,win?B.GLASS:B.WOOD_PLANKS); put(9,y,i,win?B.GLASS:B.WOOD_PLANKS);
   }
   for(let i=0;i<10;i++){put(i,1,0,B.COBBLESTONE);put(i,1,9,(i===4||i===5)?B.AIR:B.COBBLESTONE);put(0,1,i,B.COBBLESTONE);put(9,1,i,B.COBBLESTONE);}
   [[0,0],[9,0],[0,9],[9,9]].forEach(c=>{for(let y=1;y<=4;y++)put(c[0],y,c[1],B.WOOD_LOG);});
   // pitched roof 屋顶: ridge along x at z=4..5
   for(let x=-1;x<=10;x++){put(x,4,0,B.BRICKS);put(x,4,9,B.BRICKS);put(x,5,1,B.BRICKS);put(x,5,8,B.BRICKS);put(x,6,2,B.BRICKS);put(x,6,7,B.BRICKS);put(x,7,3,B.BRICKS);put(x,7,6,B.BRICKS);put(x,8,4,B.BRICKS);put(x,8,5,B.BRICKS);}
   for(let z=1;z<=8;z++){const y=z<5?4+z:13-z;put(0,y,z,B.WOOD_PLANKS);put(9,y,z,B.WOOD_PLANKS);}
   for(let y=8;y<=10;y++)put(8,y,2,B.BRICKS); put(8,11,2,B.COBBLESTONE); // chimney 烟囱
   // garden 花园 + path in front (dz=10..11 handled inside footprint edge rows replaced visually by flowers on floor edge)
   put(4,0,9,B.GRAVEL);put(5,0,9,B.GRAVEL);
   const rotPt=(x,z)=>r===0?[x,z]:r===1?[9-z,x]:r===2?[9-x,9-z]:[z,9-x];
   return out.map(c=>{const p=rotPt(c[0],c[2]);return [ox+p[0],LAND.y+c[1],oz+p[1],c[3]];});
 }
 function structureSet(){return placed?new Set(cells(placed.x,placed.z,placed.rot).map(c=>c[0]+','+c[1]+','+c[2])):new Set();}
 function ensureLand(){for(let x=LAND.x0;x<=LAND.x1;x++)for(let z=LAND.z0;z<=LAND.z1;z++){const edge=x===LAND.x0||x===LAND.x1||z===LAND.z0||z===LAND.z1;if(edge)world.setBlock(x,LAND.y-1,z,B.COBBLESTONE);const b=world.getBlock(x,LAND.y,z);if(!placed&&(b===B.FLOWER_RED||b===B.FLOWER_YELLOW))world.setBlock(x,LAND.y,z,B.AIR);}[[LAND.x0,LAND.z0],[LAND.x1,LAND.z0],[LAND.x0,LAND.z1],[LAND.x1,LAND.z1]].forEach(c=>{world.setBlock(c[0],LAND.y,c[1],B.WOOD_LOG);world.setBlock(c[0],LAND.y+1,c[1],B.WOOD_LOG);});} function buildLabels(){
   while(labels.children.length>2)labels.remove(labels.children[2]);
   if(!placed)return;
   const cx=placed.x+4.5,cz=placed.z+4.5;
   const pts={house:[cx,36,cz],roof:[cx,34.5,cz],chimney:[placed.x+8.5,37,placed.z+2.5],wall:[placed.x+0.5,28,cz],floor:[cx,26.6,cz],window:[placed.x+2.5,28.4,placed.z+0.5],door:[cx,28.2,placed.z+10.3],garden:[placed.x+1.5,27,placed.z+10.3]};
   // rotate door/garden/window/chimney roughly around centre
   const rotP=p=>{let dx=p[0]-cx,dz=p[2]-cz;for(let i=0;i<placed.rot;i++){const t=dx;dx=-dz;dz=t;}return [cx+dx,p[1],cz+dz];};
   Object.keys(WORDS).forEach(k=>{const p=rotP(pts[k]);const s=labelSprite(k,WORDS[k],0.72);s.position.set(p[0],p[1],p[2]);s.userData.word=k;labels.add(s);});
 }
 function placeHouse(ox,oz,r){
   cells(ox,oz,r).forEach(c=>world.setBlock(c[0],c[1],c[2],c[3]));
   // garden flowers + path just outside door, still inside land (checked by caller margin)
   const d=[[4,10],[5,10],[4,11],[5,11],[2,10],[7,10]];
   d.forEach((p,i)=>{let x=p[0],z=p[1];for(let k=0;k<r;k++){const t=x;x=9-z;z=t;}const wx=ox+x,wz=oz+z;if(wx>=LAND.x0&&wx<=LAND.x1&&wz>=LAND.z0&&wz<=LAND.z1){if(i<4)world.setBlock(wx,LAND.y-1,wz,B.GRAVEL);else world.setBlock(wx,LAND.y,wz,i===4?B.FLOWER_RED:B.FLOWER_YELLOW);}});
   placed={x:ox,z:oz,rot:r};localStorage.setItem('ke3d_house',JSON.stringify(placed));buildLabels();
 }
 function recoverHouse(){
   if(!placed)return;
   cells(placed.x,placed.z,placed.rot).forEach(c=>world.setBlock(c[0],c[1],c[2],c[1]===LAND.y?B.GRASS:B.AIR));
   for(let x=placed.x-1;x<=placed.x+10;x++)for(let z=placed.z-1;z<=placed.z+11;z++){if(x>=LAND.x0&&x<=LAND.x1&&z>=LAND.z0&&z<=LAND.z1){const b=world.getBlock(x,LAND.y,z);if(b===B.FLOWER_RED||b===B.FLOWER_YELLOW)world.setBlock(x,LAND.y,z,B.AIR);if(world.getBlock(x,LAND.y-1,z)===B.GRAVEL)world.setBlock(x,LAND.y-1,z,B.GRASS);}}
   placed=null;localStorage.removeItem('ke3d_house');addIt(HOUSE_ITEM,1);refresh();buildLabels();toast('小房子已回收到背包。');speak('House recovered!');
 }
 function validPlace(ox,oz){
   if(ox<LAND.x0||oz<LAND.z0||ox+9>LAND.x1||oz+9>LAND.z1)return false;
   if(placed)return false;
   for(let x=ox;x<ox+10;x++)for(let z=oz;z<oz+10;z++)for(let y=LAND.y+1;y<LAND.y+9;y++){const b=world.getBlock(x,y,z);if(b!==B.AIR&&b!==B.FLOWER_RED&&b!==B.FLOWER_YELLOW)return false;}
   return true;
 }
 // ghost preview
 ghost=new THREE.Mesh(new THREE.BoxGeometry(10,7,10),new THREE.MeshBasicMaterial({color:0x7CFC00,transparent:true,opacity:0.28,depthWrite:false}));ghost.visible=false;
 function aimOrigin(){
   const p0=game.player.position,nearLand=p0.x>LAND.x0-7&&p0.x<LAND.x1+7&&p0.z>LAND.z0-7&&p0.z<LAND.z1+7,cl=(x,z)=>nearLand?[Math.max(LAND.x0,Math.min(LAND.x1-9,x)),Math.max(LAND.z0,Math.min(LAND.z1-9,z))]:[x,z]; const t=game.targetBlock; if(t)return cl(Math.round(t.x)-4,Math.round(t.z)-4);
   const p=game.player.position;return cl(Math.round(p.x)-4,Math.round(p.z)+2);
 }
 document.addEventListener('keydown',e=>{if((e.key==='r'||e.key==='R')&&selected()===HOUSE_ITEM){rot=(rot+1)%4;toast('旋转 Rotate：门朝向 '+(rot+1)+'/4');}});
 let mineTimer=null;
 document.addEventListener('mousedown',e=>{
   if(game.state!=='playing'||e.button!==0)return; if(e.target&&e.target.tagName!=='CANVAS')return;
   const sel=selected();
   if(sel===HOUSE_ITEM){
     e.preventDefault();e.stopPropagation();const o=aimOrigin();
     if(!validPlace(o[0],o[1])){toast('违建！只能建在自己的土地上');speak('Build on your land!');return;}
     removeIt(HOUSE_ITEM,1);placeHouse(o[0],o[1],rot);refresh();
     toast('小房子建好了！My house!');speak('My house!');learn('house');return;
   }
   const t=game.targetBlock;
   if(placed&&t&&structureSet().has(Math.floor(t.x)+','+Math.floor(t.y)+','+Math.floor(t.z))){
     e.preventDefault();e.stopPropagation();toast('按住挖掘回收小房子…');
     mineTimer=setTimeout(()=>recoverHouse(),700);
   }
 },true);
 document.addEventListener('mouseup',()=>{if(mineTimer){clearTimeout(mineTimer);mineTimer=null;}});
 function learn(w){const eng=game.english;if(eng&&eng.learned){eng.learned.add(w);eng.save&&eng.save();}}
 // HUD buttons + proximity speech + floating word listen
 let lastChief=0,lineIdx=0;
 const LINES=[['Welcome!','欢迎！'],['Build your house!','盖你的房子吧！'],['Your land is over there.','你的土地在那边。']];
 function tick(){
   requestAnimationFrame(tick); try{if(!world)world=game.world||(village()&&V.world); if(!sceneReady&&game.renderer&&game.renderer.scene){game.renderer.scene.add(labels);if(ghost)game.renderer.scene.add(ghost);sceneReady=true;}}catch(e){}
   if(!game.player||!game.player.position)return;
   const p=game.player.position, sel=selected();
   const placing=sel===HOUSE_ITEM&&game.state==='playing';
   ghost.visible=!!placing;
   if(placing){const o=aimOrigin();ghost.position.set(o[0]+4.5,LAND.y+3.5,o[1]+4.5);ghost.material.color.set(validPlace(o[0],o[1])?0x7CFC00:0xff4444);}
   // chief proximity speech (listen-only)
   const dc=Math.hypot(p.x-20,p.z-43.6);
   if(dc<6&&game.state==='playing'){bubble.style.display='block';const L=LINES[lineIdx%LINES.length];bubble.innerHTML=simp(L[0]+'<br>'+L[1]);if(Date.now()-lastChief>6000){lastChief=Date.now();speak(L[0]);lineIdx++;}}
   else bubble.style.display='none';
   // HUD: blueprint / recover / nearest word
   const btns=[];
   if(count(HOUSE_BP)>0&&game.state==='playing')btns.push(['📜 小房子图纸 blueprint',openChecklist]);
   if(placed&&Math.hypot(p.x-(placed.x+4.5),p.z-(placed.z+4.5))<12&&game.state==='playing')btns.push(['♻️ 回收小房子 Recover house',recoverHouse]);
   let near=null,nd=1e9;
   labels.children.forEach(s=>{if(s.userData.word){const d=s.position.distanceTo(p);if(d<nd){nd=d;near=s;}}});
   if(near&&nd<7&&game.state==='playing')btns.push(['🔊 '+near.userData.word+' '+simp(WORDS[near.userData.word]),()=>{speak(near.userData.word);learn(near.userData.word);toast(near.userData.word+' '+WORDS[near.userData.word]);}]);
   const key=btns.map(b=>b[0]).join('|');
   if(hud.dataset.key!==key){hud.dataset.key=key;hud.innerHTML='';btns.forEach(b=>{const btn=document.createElement('button');btn.textContent=simp(b[0]);btn.onclick=b[1];hud.appendChild(btn);});hud.style.display=btns.length?'flex':'none';}
 }
 buildLabels(); tick();
 window.__house={openChief,openChecklist,placeHouse,recoverHouse,validPlace,LAND,inLand:(x,y,z)=>x>=LAND.x0&&x<=LAND.x1&&z>=LAND.z0&&z<=LAND.z1&&y>=LAND.y-1,isStructure:(x,y,z)=>structureSet().has(x+','+y+','+z),get placed(){return placed;}};
}

// v49 house placement guidance: hint bar + direction arrow + land beacon/sign
let __guideStarted=false;
export function initHouseGuide(game){
 if(__guideStarted)return; __guideStarted=true;
 const L={x0:30,x1:43,z0:38,z1:51,cx:36.5,cz:44.5};
 const bar=document.createElement('div');bar.id='houseGuideBar';
 bar.style.cssText='position:fixed;left:50%;bottom:170px;transform:translateX(-50%);z-index:40;display:none;align-items:center;gap:12px;background:rgba(20,60,25,.93);color:#fff;font:700 22px system-ui,sans-serif;padding:12px 22px;border-radius:999px;border:3px solid #ffd54f;box-shadow:0 4px 18px rgba(0,0,0,.45);pointer-events:none;white-space:nowrap;max-width:96vw';
 bar.innerHTML='<span id="hgArrow" style="display:inline-block;font-size:34px;line-height:1;color:#ffd54f;transition:transform .15s">\u2B06</span><span id="hgText"></span><span id="hgDist" style="background:#ffd54f;color:#333;border-radius:999px;padding:2px 12px;font-size:20px"></span>';
 document.body.appendChild(bar);
 const arrow=bar.querySelector('#hgArrow'),txt=bar.querySelector('#hgText'),dist=bar.querySelector('#hgDist');
 const toast=m=>{try{game.ui.toast(m);}catch(e){}};
 const slots=()=>{try{const inv=game.player.inventory;if(inv&&Array.isArray(inv.slots))return inv.slots;const v=window.__village&&window.__village();return v&&v.inv&&Array.isArray(v.inv.slots)?v.inv.slots:[];}catch(e){return[];}};
 const countHouse=()=>slots().reduce((n,s)=>n+(s&&s.id===307?(s.count||1):0),0);
 const selectedId=()=>{try{const s=slots()[game.player.selectedSlot];return s?s.id:null;}catch(e){return null;}};
 let prevCount=null,prevPlaced=undefined,visuals=null,pulse=0;
 function makeVisuals(){
  const scene=game.renderer&&game.renderer.scene,T=window.THREE;
  if(!scene||!T||visuals)return;
  const g=new T.Group();
  const cv=document.createElement('canvas');cv.width=1024;cv.height=300;const c=cv.getContext('2d');
  c.fillStyle='rgba(20,80,30,0.95)';c.beginPath();c.roundRect(8,8,1008,284,48);c.fill();
  c.strokeStyle='#ffd54f';c.lineWidth=14;c.stroke();c.textAlign='center';
  c.fillStyle='#fff';c.font='900 112px system-ui,sans-serif';c.fillText('\uD83C\uDFE0 my land',512,138);
  c.fillStyle='#ffe082';c.font='900 104px system-ui,sans-serif';c.fillText('\u6211\u7684\u571F\u5730',512,262);
  const sign=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),depthTest:false,transparent:true}));
  sign.scale.set(10,2.9,1);sign.position.set(L.cx,35,L.cz);sign.renderOrder=99;g.add(sign);
  const beamMat=new T.MeshBasicMaterial({color:0xffd54f,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false});
  const beam=new T.Mesh(new T.CylinderGeometry(1.4,2.6,36,24,1,true),beamMat);beam.position.set(L.cx,44,L.cz);g.add(beam);
  const edgeMat=new T.MeshBasicMaterial({color:0xffeb3b,transparent:true,opacity:.95});
  const mk=(w,d,x,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,.4,d),edgeMat);m.position.set(x,26.3,z);g.add(m);};
  mk(14,.45,L.cx,L.z0);mk(14,.45,L.cx,L.z1);mk(.45,14,L.x0,L.cz);mk(.45,14,L.x1,L.cz);
  [[L.x0,L.z0],[L.x1,L.z0],[L.x0,L.z1],[L.x1,L.z1]].forEach(pt=>{const s=new T.Mesh(new T.SphereGeometry(.65,16,12),edgeMat);s.position.set(pt[0],27,pt[1]);g.add(s);});
  const glow=new T.Mesh(new T.PlaneGeometry(13.6,13.6),new T.MeshBasicMaterial({color:0xffd54f,transparent:true,opacity:.07,depthWrite:false}));
  glow.rotation.x=-Math.PI/2;glow.position.set(L.cx,26.08,L.cz);g.add(glow);
  scene.add(g);visuals={beamMat,edgeMat,sign};
 }
 function update(){
  try{
   makeVisuals();
   if(visuals){pulse+=.18;visuals.beamMat.opacity=.2+.1*Math.sin(pulse);visuals.edgeMat.opacity=.75+.25*Math.sin(pulse);visuals.sign.position.y=35+.35*Math.sin(pulse*.7);}
   const n=countHouse();
   if(prevCount===null&&game.state==='playing')prevCount=n;
   else if(prevCount!==null&&n>prevCount){
    const i=slots().findIndex((s,idx)=>idx<9&&s&&s.id===307);
    if(i>=0)game.player.selectedSlot=i;
    toast('\u5C0F\u623F\u5B50\u505A\u597D\u4E86\uFF01\u53BB\u6751\u5E84\u4E1C\u8FB9\u7684\u6211\u7684\u571F\u5730 my land \u653E\u623F\u5B50');
    speak('Your small house is ready! Go to my land, east of the village, and place your house.');
   }
   if(prevCount!==null)prevCount=n;
   let placed=null;try{placed=localStorage.getItem('ke3d_house');}catch(e){}
   if(prevPlaced===undefined)prevPlaced=placed;
   else if(placed&&placed!==prevPlaced){
    toast('\uD83C\uDF89 \u592A\u597D\u4E86\uFF01\u5C0F\u623F\u5B50\u653E\u597D\u4E86\uFF01 house \u623F\u5B50 \u00B7 roof \u5C4B\u9876 \u00B7 door \u95E8 \u00B7 window \u7A97\u6237');
    speak('Great job! This is my house. House, roof, door, window.');
   }
   prevPlaced=placed;
   const p=game.player&&game.player.position;
   if(selectedId()!==307||game.state!=='playing'||!p){bar.style.display='none';return;}
   const onLand=p.x>=L.x0&&p.x<=L.x1&&p.z>=L.z0&&p.z<=L.z1;
   const nx=Math.max(L.x0,Math.min(L.x1,p.x)),nz=Math.max(L.z0,Math.min(L.z1,p.z));
   bar.style.display='flex';
   if(onLand){txt.textContent='\uD83C\uDFE0 \u70B9\u5730\u9762\u653E\u623F\u5B50\uFF0CR\u65CB\u8F6C';dist.textContent='my land \u6211\u7684\u571F\u5730';arrow.style.transform='rotate(180deg)';}
   else{
    txt.textContent='\uD83C\uDFE0 \u53BB\u6211\u7684\u571F\u5730 my land\uFF0C\u70B9\u5730\u9762\u653E\u5C0F\u623F\u5B50\uFF0CR\u65CB\u8F6C';
    dist.textContent=Math.max(1,Math.round(Math.hypot(nx-p.x,nz-p.z)))+' m';
    let fx=0,fz=-1;try{const f=game.player.camera.getForwardVector();fx=f.x;fz=f.z;}catch(e){}
    const dx=nx-p.x,dz=nz-p.z;
    const ang=Math.atan2(dx*(-fz)+dz*fx,dx*fx+dz*fz)*180/Math.PI;
    arrow.style.transform='rotate('+ang.toFixed(0)+'deg)';
   }
  }catch(e){}
 }
 setInterval(update,120);update();window.__houseGuide={bar,L};
}
