import { BLOCKS as B } from './utils/config.js?v=45';
// Stage 1 house system: village chief shop, child's land, small house blueprint/prefab.
export const LAND={x0:30,x1:43,z0:38,z1:51,y:25};
export const HOUSE_BP=306, HOUSE_ITEM=307;
const MATS=[{id:B.WOOD_PLANKS,n:20,en:'oak planks',cn:'橡木木板'},{id:B.COBBLESTONE,n:10,en:'cobblestone',cn:'圆石'},{id:B.SAND,n:4,en:'sand',cn:'沙'}];
const WORDS={house:'房子',roof:'屋顶',door:'门',window:'窗户',wall:'墙',floor:'地板',garden:'花园',chimney:'烟囱'};
const simp=s=>window.__simp?window.__simp(s):s;
function speak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=0.85;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function labelSprite(en,cn,scale=1){const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.fillStyle='rgba(255,248,220,0.94)';g.beginPath();g.roundRect(6,6,500,148,28);g.fill();g.strokeStyle='#8a5a2b';g.lineWidth=8;g.stroke();g.textAlign='center';g.fillStyle='#3b2a16';g.font='bold 58px system-ui';g.fillText(en,256,72);g.font='bold 46px system-ui';g.fillText(simp(cn),256,132);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));sp.scale.set(3.2*scale,1*scale,1);sp.renderOrder=99;return sp;}

export function initHouse(game){
 let V=null,world=null,sceneReady=false; const count=id=>V?V.count(id):0; const removeIt=(id,n)=>V&&V.remove(id,n); const addIt=(id,n)=>{game.player.inventory.addItem(id,n);}; const selected=()=>{const s=game.player.inventory.getSlot(game.player.selectedSlot);return s?s.id:null;}; const refresh=()=>game.ui&&game.ui.updateHotbar&&game.ui.updateHotbar();
 const toast=m=>game.ui&&game.ui.toast(simp(m));
 let placed=null; try{placed=JSON.parse(localStorage.getItem('ke3d_house')||'null');}catch(e){}
 let rot=0, ghost=null, labels=new THREE.Group(); 
 // land sign + corner posts are generated in world.js; floating sign here
 const sign=labelSprite('my land','我的土地',1.25); sign.position.set(29.5,28.2,44.5); labels.add(sign);
 const chiefSign=labelSprite('Village Chief','村长',1.1); chiefSign.position.set(20,31.5,44); labels.add(chiefSign);
 // ---- DOM panels ----
 const css=document.createElement('style');css.textContent='#housePanel{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.45);z-index:12000}#housePanel .card{background:#fff8e6;border:4px solid #8a5a2b;border-radius:20px;padding:20px;width:min(560px,92vw);max-height:88vh;overflow:auto;font-family:system-ui;color:#3b2a16}#housePanel h2{margin:0 0 6px}#housePanel .row{display:flex;gap:12px;align-items:center;background:#fff;border:2px solid #e3c98f;border-radius:14px;padding:12px;margin:10px 0}#housePanel button{background:#ffb703;border:0;border-radius:12px;padding:10px 16px;font-size:17px;font-weight:700;cursor:pointer}#housePanel button:disabled{opacity:.45}#houseHud{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:60;display:none;gap:8px}#houseHud button{background:rgba(255,248,220,.96);border:3px solid #8a5a2b;border-radius:14px;padding:9px 14px;font-size:16px;font-weight:700;cursor:pointer}#houseBubble{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:59;display:none;background:#fff8e6;border:3px solid #8a5a2b;border-radius:16px;padding:10px 18px;font:700 20px system-ui;color:#3b2a16;text-align:center}';document.head.appendChild(css);
 const panel=document.createElement('div');panel.id='housePanel';document.body.appendChild(panel);
 const hud=document.createElement('div');hud.id='houseHud';document.body.appendChild(hud);
 const bubble=document.createElement('div');bubble.id='houseBubble';document.body.appendChild(bubble);
 function closePanel(){try{panel.style.display='none';panel.innerHTML='';if(window.__village)window.__village.panelOpen=false;if(game.english)game.english.overlayOpen=false;const h=document.getElementById('hud');if(h)h.style.display='';if(game.state==='paused'||game.state==='playing'){if(game.resume)game.resume();else game.state='playing';}}catch(e){panel.style.display='none';panel.innerHTML='';try{if(game.resume)game.resume();}catch(_){game.state='playing';}}}
 function openPanel(html){panel.dataset.t=Date.now();panel.innerHTML='<div class="card">'+simp(html)+'</div>';panel.style.display='flex';if(game.state==='playing'){game.state='paused';try{cancelAnimationFrame(game.frame);}catch(e){}}if(window.__village)window.__village.panelOpen=true;if(game.english)game.english.overlayOpen=true;try{document.exitPointerLock&&document.exitPointerLock();}catch(e){}}
 panel.addEventListener('click',e=>{if(e.target===panel&&Date.now()-(+panel.dataset.t||0)>400)closePanel();});
 const coins=()=>V?V.coins():0;
 function readWord(word,cn,done){try{readWordInner(word,cn,done);}catch(e){closePanel();toast('出了点问题，请再试一次。');}}function readWordInner(word,cn,done){let tries=0;openPanel('<h2>🎤 '+word+' '+cn+'</h2><p>读这个单词 Read this word</p><button id="hListen2">🔊 '+word+'</button> <button id="hMic">🎤 '+word+'</button> <button id="hCancel2">关闭 Close</button><p id="hMsg2"></p>');const msg=panel.querySelector('#hMsg2');panel.querySelector('#hListen2').onclick=()=>speak(word);panel.querySelector('#hCancel2').onclick=()=>{closePanel();toast('已取消购买。');};speak(word);panel.querySelector('#hMic').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const fail=()=>{tries++;if(tries>=3){closePanel();done();}else msg.textContent='🔁 再试一次 Try again ('+tries+'/3)';};if(!SR){fail();return;}const r=new SR();r.lang='en-US';r.onresult=e=>{const said=(e.results[0][0].transcript||'').toLowerCase();if(said.includes(word)){closePanel();done();}else fail();};r.onerror=fail;try{r.start();}catch(e){fail();}};}
 function buyGate(item,price,en,cn,sentence,sentenceCn,word){try{buyGateInner(item,price,en,cn,sentence,sentenceCn,word);}catch(e){closePanel();toast('出了点问题，请再试一次。');}}function buyGateInner(item,price,en,cn,sentence,sentenceCn,word){
   if(coins()<price){toast('金币不够！需要 '+price+'，你有 '+coins()+'。Not enough coins!');openChief();return;}
   openPanel('<h2>'+en+' '+cn+'</h2><p style="font-size:20px">'+sentence+'<br>'+sentenceCn+'</p><p>先听句子，再读单词：<b style="font-size:26px">'+word+'</b></p><button id="hListen">🔊 听一听 Listen</button> <button id="hRead">🎤 读单词 Read</button> <button id="hCancel">关闭 Close</button><p id="hMsg"></p>');
   panel.querySelector('#hListen').onclick=()=>speak(sentence);
   panel.querySelector('#hCancel').onclick=()=>{closePanel();toast('已取消购买。');};
   speak(sentence);
   let tries=0;panel.querySelector('#hRead').onclick=()=>{const msg=panel.querySelector('#hMsg');const fail=()=>{tries++;if(tries>=3){closePanel();finishBuy(item,price,en,cn);}else if(msg)msg.textContent='再试一次 Try again ('+tries+'/3)';};const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){fail();return;}const r=new SR();r.lang='en-US';r.onresult=e=>{const said=(e.results[0][0].transcript||'').toLowerCase();if(said.includes(word)){closePanel();finishBuy(item,price,en,cn);}else fail();};r.onerror=fail;try{r.start();}catch(e){fail();}};
 }
 function finishBuy(item,price,en,cn){
   if(coins()<price){toast('金币不够！需要 '+price+'，你有 '+coins()+'。');return;}
   V.addCoins(-price); addIt(item,1); refresh();
   toast('买到了 '+en+' '+cn+'！- '+price+' 金币'); speak('Great! You got a '+en+'!');
 }
 function openChief(){try{openChiefInner();}catch(e){closePanel();toast('出了点问题，请再试一次。');}}function openChiefInner(){try{if(location.search.includes('grantcoins')&&!sessionStorage.getItem('gc45')){sessionStorage.setItem('gc45','1');window.__village&&window.__village.addCoins(300);}}catch(e){}V=window.__village;
   openPanel('<h2>🏠 Village Chief 村长</h2><p>Welcome! 欢迎！Build your house! 盖你的房子吧！</p><p>🪙 金币 coins: <b>'+coins()+'</b></p>'
   +'<div class="row"><div style="font-size:44px">📜🏠</div><div style="flex:1"><b>small house blueprint 小房子图纸</b><br>材料：橡木木板 oak planks ×20、圆石 cobblestone ×10、沙 sand ×4<br><small>玻璃无法采集，所以用沙代替玻璃。</small></div><button id="hBp">30 🪙 买</button></div>'
   +'<div class="row"><div style="font-size:44px">🏠</div><div style="flex:1"><b>prefab small house 成品小房子</b><br>买了就能直接放到自己的土地上。</div><button id="hPre">120 🪙 买</button></div>'
   +'<button id="hClose">关闭 Close</button>');
   panel.querySelector('#hClose').onclick=closePanel;
   panel.querySelector('#hBp').onclick=()=>buyGate(HOUSE_BP,30,'small house blueprint','小房子图纸','I want a blueprint.','我想要一张图纸。','blueprint');
   panel.querySelector('#hPre').onclick=()=>buyGate(HOUSE_ITEM,120,'small house','成品小房子','I want a house.','我想要一所房子。','house');
 }
 // ---- blueprint checklist / craft ----
 function openChecklist(){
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
 document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.slot');if(s&&/blueprint|图纸/.test(s.title||'')&&/house|房子/.test(s.title||'')){e.stopPropagation();e.preventDefault();openChecklist();}},true);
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
   for(let x=ox;x<ox+10;x++)for(let z=oz;z<oz+10;z++)for(let y=LAND.y;y<LAND.y+9;y++){const b=world.getBlock(x,y,z);if(b!==B.AIR&&b!==B.FLOWER_RED&&b!==B.FLOWER_YELLOW)return false;}
   return true;
 }
 // ghost preview
 ghost=new THREE.Mesh(new THREE.BoxGeometry(10,7,10),new THREE.MeshBasicMaterial({color:0x7CFC00,transparent:true,opacity:0.28,depthWrite:false}));ghost.visible=false;
 function aimOrigin(){
   const t=game.targetBlock; if(t)return [Math.round(t.x)-4,Math.round(t.z)-4];
   const p=game.player.position;return [Math.round(p.x)-4,Math.round(p.z)+2];
 }
 document.addEventListener('keydown',e=>{if((e.key==='r'||e.key==='R')&&selected()===HOUSE_ITEM){rot=(rot+1)%4;toast('旋转 Rotate：门朝向 '+(rot+1)+'/4');}});
 let mineTimer=null;
 document.addEventListener('mousedown',e=>{
   if(game.state!=='playing'||e.button!==0)return;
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
   requestAnimationFrame(tick);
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
