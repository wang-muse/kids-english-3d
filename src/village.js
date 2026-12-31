// Village: coins, shops, NPCs, quests, furniture blueprints. Passive seeing/listening; reading at most once per 60s.
import { BLOCKS, BLOCK_DATA, ITEM_DATA } from './utils/config.js?v=52';const FARM_SEED = 'Farm';
import { speak } from './english/english.js?v=52';
const KEY='kidsEnglish3d.village';
const NUM=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];
const numWord=n=>NUM[n]||String(n);
const FURN=[{id:36,en:'chair',cn:'椅子',icon:'🪑',price:20,mat:[[9,4]]},{id:37,en:'table',cn:'桌子',icon:'🪵',price:30,mat:[[9,6]]},{id:38,en:'lamp',cn:'灯',icon:'💡',price:25,mat:[[9,2],['coal',1]]},{id:39,en:'bed',cn:'床',icon:'🛏️',price:50,mat:[[9,6],[30,3]]},{id:40,en:'bookshelf',cn:'書架',icon:'📚',price:40,mat:[[9,8]]}];
const GROCERY=[[27,'apple','苹果',2],[28,'carrot','胡萝卜',2],[33,'tomato','西紅柿',2],[30,'wheat','小麦',2],[34,'corn','玉米',2],[29,'pumpkin','南瓜',2],['egg','egg','鸡蛋',3],['milk','milk','牛奶',4],['fish','fish','鱼',5]];
const SMITH=[[7,'oak log','橡木原木',1],[4,'cobblestone','圆石',1],[3,'stone','石头',1],['coal','coal','煤',3],[11,'iron ore','铁矿石',4],[12,'gold ore','金矿石',6],[13,'diamond ore','钻石矿石',8],['diamond','diamond','钻石',15]];
const LINES={chief:[['Welcome!','欢迎！'],['Build your house!','盖你的房子吧！'],['Your land is over there.','你的土地在那边。']],
 grocery:[['Good morning!','早上好！'],['Nice carrots!','胡萝卜真好！'],['Fresh eggs today!','今天有新鮮鸡蛋！'],['Thank you, dear!','謝謝你，親愛的！'],['Come again!','歡迎再來！']],
 blacksmith:[['Strong tools here!','這裡有堅固的工具！'],['Iron is heavy.','鐵很重。'],['Good work!','做得好！'],['Bring me stone.','給我帶來石头。'],['See you soon!','很快再見！']],
 furniture:[['Nice chair!','漂亮的椅子！'],['Wood and paint.','木頭和油漆。'],['Sit down, please.','請坐下。'],['A lamp for you.','一盏灯给你。'],['Lovely home!','可愛的家！']],
 grandma:[['Hello, dear!','你好，親愛的！'],['I need three eggs.','我需要三個鸡蛋。'],['Thank you, dear!','謝謝你，親愛的！'],['My cat is lost.','我的猫走丢了。'],['You are so kind.','你真善良。']],
 tom:[['Hi! I am Tom.','嗨！我是 Tom。'],['I want a diamond.','我想要一顆钻石。'],['My kite! Help!','我的风筝！幫幫我！'],['Wow, cool!','哇，太酷了！'],["Let's play!",'我們一起玩吧！']]};
const NPCS=[
 {id:'grocery',name:'Mrs. Green',cn:'雜貨鋪',x:-20,z:43.6,shirt:0x3da35d,pants:0x6b4a2b,hair:0x5a3a1a,sign:'Grocery 雜貨鋪',sx:-20,sz:47},
 {id:'blacksmith',name:'Mr. Iron',cn:'鐵匠鋪',x:-11,z:43.6,shirt:0x555f6b,pants:0x333333,hair:0x222222,sign:'Blacksmith 鐵匠鋪',sx:-11,sz:47},
 {id:'furniture',name:'Miss Wood',cn:'家具店',x:11,z:43.6,shirt:0xd97742,pants:0x7a4a21,hair:0x8a5a2b,sign:'Furniture 家具店',sx:11,sz:47},
 {id:'grandma',name:'Grandma',cn:'奶奶',x:-14,z:35.6,shirt:0x9b6bc3,pants:0x7a4a8a,hair:0xdddddd,bun:true},
 {id:'tom',name:'Tom',cn:'湯姆',x:14,z:35.6,shirt:0x3a7bd5,pants:0x2b4a7a,hair:0x3a2a1a,small:true},{id:'chief',name:'Village Chief',cn:'村长',x:20,z:43.6,shirt:0x7b2d8b,pants:0x3b2a16,hair:0x222222,sign:'Chief 村长屋',sx:20,sz:47} ];
const GQUESTS=[{type:'item',id:'egg',n:3,en:'three eggs',cn:'3個鸡蛋'},{type:'item',id:'milk',n:2,en:'two milk',cn:'2瓶牛奶'},{type:'item',id:28,n:3,en:'three carrots',cn:'3根胡萝卜'},{type:'cat',en:'find my cat',cn:'找到我的猫'}];
const TQUESTS=[{type:'item',id:'diamond',n:1,en:'one diamond',cn:'1顆钻石'},{type:'item',id:27,n:3,en:'three apples',cn:'3個苹果'},{type:'kite',en:'find my kite',cn:'找到我的风筝'}];
const CAT_SPOTS=[[-24,52],[24,52],[-24,28],[24,28]];
function textSprite(main,sub,scale=1){sub=simp(sub);const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.fillStyle='rgba(60,40,20,0.88)';g.beginPath();g.roundRect(6,6,500,148,24);g.fill();g.strokeStyle='#ffd98a';g.lineWidth=6;g.stroke();g.textAlign='center';g.fillStyle='#fff';g.font='bold 58px sans-serif';g.fillText(main,256,sub?72:98);if(sub){g.fillStyle='#ffe9b0';g.font='bold 40px sans-serif';g.fillText(sub,256,128);}const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.scale.set(6*scale,1.9*scale,1);return s;}
function box(w,h,d,color,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);return m;}
const SIMP_PAIRS='圓圆頭头親亲買买關关閉闭圖图紙纸書书灯灯雜杂貨货鐵铁傢家俬具擺摆嚟来連连續续幫帮邊边門门進进農农場场換换種种麥麦蘿萝蔔卜採采獲获幣币錢钱夠够麼么點点擊击選选擇择開开啟启務务勵励獎奖領领還还沒没這这個个們们來来時时會会過过後后讓让給给賣卖價价餘余庫库倉仓備备裝装牆墙樓楼層层頂顶戶户樂乐歡欢節节氣气溫温熱热濕湿乾干淨净髒脏亂乱齊齐滿满輕轻遠远長长寬宽淺浅綠绿藍蓝黃黄紅红顏颜間间裡里猫猫風风箏筝帶带聽听讀读寫写學学习习練练愛爱護护雙双墜坠搵找雞鸡鴨鸭豬猪鱼鱼蝦虾鹽盐醬酱湯汤餃饺條条櫻樱棗枣蘋苹檸柠麵面飯饭謝谢請请對对錯错壞坏晝昼曉晓陰阴雲云霧雾電电閃闪醫医館馆郵邮銀银廣广園园橋桥莊庄鎮镇鄉乡區区島岛灣湾釣钓獵猎澆浇穫获餵喂撫抚牽牵運运掛挂貼贴畫画說说講讲談谈鎬镐鍬锹鋤锄鐮镰劍剑籃篮鍋锅盤盘壺壶櫃柜墊垫簾帘鏡镜筆笔膠胶繩绳線线針针釘钉鎚锤鉗钳鋸锯鑽钻鋪铺顆颗鮮鲜堅坚固固麼么礦矿曬晒機机撳按俾给佢他啲些嘢物冇没唔不咁这嘅的搵找盞盏丟丢';function simp(s){if(typeof s!=='string')return s;s=s.split('未有圖紙（幫 Tom / Grandma 或連續7日每日任務）').join('还没有图纸（帮 Tom / Grandma 或连续7天每日任务）').split('建造模式擺出嚟').join('建造模式摆出来').split('傢俬').join('家具').split('賣曬').join('全部卖出').split('賣晒').join('全部卖出').split('卖晒').join('全部卖出');let o='';for(const c of s){const i=SIMP_PAIRS.indexOf(c);o+=(i>=0&&i%2===0)?SIMP_PAIRS[i+1]:c;}return o;}export class Village{
 constructor(game){this.game=game;this.en=game.english;this.inv=null;this.state={g:0,t:0,affection:0,blueprints:[],furniture:[],streak:[],catSpot:0,catFound:false,kiteTaken:false,tomBp:0};try{Object.assign(this.state,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
  this.near=null;this.lastSpeak={};this.lineIdx={};this.panelOpen=false;
  window.__village=this;const init=()=>{if(this.ready||!game.world||!game.player||!game.renderer)return;if(game.world.seed!==FARM_SEED&&game.seed!==FARM_SEED)return;this.inv=game.player.inventory;this.ready=true;this.migrateFurniture(false);setTimeout(()=>this.migrateFurniture(false),2500);setTimeout(()=>this.migrateFurniture(true),7000);setInterval(()=>this.migrateFurniture(false),15000);
  this.buildNPCs();this.buildCatKite();this.buildDOM();this.checkStreak();};
  setInterval(()=>{init();this.tick();},250);const loop=()=>{this.animate();requestAnimationFrame(loop);};loop();
  window.__village=this;}
 save(){localStorage.setItem(KEY,JSON.stringify(this.state));}
 coins(){return this.en.stars|0;}
 addCoins(n){if(this.en.addCoins)this.en.addCoins(n);else{this.en.stars+=n;this.en.updateStars?.();this.en.save?.();}}
 count(id){if(this.inv.normalize)this.inv.normalize();return this.inv.slots.reduce((s,x)=>s+(x&&x.id===id?x.count:0),0);}
 remove(id,n){let left=n;for(const s of this.inv.slots){if(s&&s.id===id&&left>0){const t=Math.min(s.count,left);s.count-=t;left-=t;if(s.count<=0){s.id=null;s.count=0;}}}this.game.ui.updateHotbar?.();return left===0;}
 migrateFurniture(final){try{if(this.game.player&&this.game.player.inventory)this.inv=this.game.player.inventory;if(!this.inv||!this.inv.slots)return;this.inv.slots.forEach((s,i)=>{if(s&&(!s.id||!(s.count>0)))this.inv.slots[i]=null;});const owned={};(this.state.furniture||[]).forEach(f=>{const id=f&&typeof f==='object'?+f.id:+f;if(id>=36&&id<=40)owned[id]=(owned[id]||0)+1;});Object.keys(owned).forEach(k=>{const id=+k;if(id<36||id>40)return;let have=this.inv.slots.reduce((a,s)=>a+((s&&s.id===id)?(s.count||0):0),0);try{this.game.world.edits.forEach(m=>m.forEach(v=>{if(v===id)have++;}));}catch(e){}const need=owned[k]-have;if(need>0)this.give(id,need);});this.save();}catch(e){}}give(id,n=1){if(this.game.player&&this.game.player.inventory)this.inv=this.game.player.inventory;let done=false;if(this.inv&&this.inv.slots&&((((id>=36&&id<=40)||(id>=301&&id<=313))&&!this.inv.slots.slice(0,9).some(x=>x&&x.id===id))||(id>=301&&id<=313))&&!this.inv.slots.slice(0,9).some(x=>x&&x.id===id)){let i=this.inv.slots.findIndex((x,idx)=>idx>=9&&x&&x.id===id);if(i<0)i=this.inv.slots.findIndex((x,idx)=>idx>=9&&!x);if(i>=0){if(this.inv.slots[i])this.inv.slots[i].count=Math.min(9999,(this.inv.slots[i].count||0)+n);else this.inv.slots[i]={id:id,count:Math.min(9999,n)};done=true;}}if(!done)this.inv.addItem(id,n);this.game.ui.updateHotbar?.();}
 learn(en){const ids={cat:201,kite:202,chair:36,table:37,lamp:38,bed:39,bookshelf:40};if(ids[en]&&this.en.learned){this.en.learned.add(ids[en]);this.en.save?.();}}
 toast(m){this.game.ui.toast(simp(m));}
 floatText(en,cn){cn=simp(cn);const d=document.createElement('div');d.className='sentence-bubble';d.style.cssText='position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:9999;background:#fff8dc;color:#222222;border:3px solid #d9a441;border-radius:18px;padding:14px 24px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none;max-width:88vw;font-family:sans-serif;';d.innerHTML='<div style="font-size:34px;font-weight:900">'+en+'</div><div>'+(cn||'')+'</div>';d.style.cssText='position:fixed;left:50%;top:32%;transform:translateX(-50%);z-index:90;background:rgba(255,248,220,.95);border:3px solid #e8a33d;border-radius:18px;padding:12px 26px;text-align:center;color:#5a3a1a;pointer-events:none';document.body.appendChild(d);setTimeout(()=>d.remove(),2600);}
 buildNPCs(){const scene=this.game.renderer.scene;this.npcs=NPCS.map(n=>{const g=new THREE.Group();const s=n.small?0.72:1;
   g.add(box(0.34*s,0.7*s,0.34*s,n.pants,-0.2*s,0.35*s,0));g.add(box(0.34*s,0.7*s,0.34*s,n.pants,0.2*s,0.35*s,0));
   g.add(box(0.85*s,0.85*s,0.5*s,n.shirt,0,1.12*s,0));g.add(box(0.28*s,0.75*s,0.28*s,n.shirt,-0.58*s,1.1*s,0));g.add(box(0.28*s,0.75*s,0.28*s,n.shirt,0.58*s,1.1*s,0));
   g.add(box(0.62*s,0.62*s,0.62*s,0xf2c79b,0,1.9*s,0));g.add(box(0.68*s,0.25*s,0.68*s,n.hair,0,2.28*s,0));
   if(n.bun)g.add(box(0.4,0.4,0.4,0xeeeeee,0,2.55,-0.15));
   if(n.id==='grandma')g.add(box(1.0,0.9,0.7,0xb58ad6,0,0.75,0));
   const name=textSprite(n.name,n.cn,0.45);name.position.set(0,3.0*s,0);g.add(name);
   g.position.set(n.x,25,n.z);scene.add(g);
   if(n.sign){const sp=textSprite(n.sign.split(' ')[0],n.sign.split(' ')[1],1.15);sp.position.set(n.sx,32.2,n.sz);scene.add(sp);}
   return {...n,group:g,baseY:25};});}
 buildCatKite(){const scene=this.game.renderer.scene;const c=new THREE.Group();
  c.add(box(0.7,0.45,0.45,0xf2a541,0,0.45,0));c.add(box(0.45,0.45,0.45,0xf2a541,0.5,0.75,0));c.add(box(0.16,0.25,0.08,0xf2a541,0.4,1.1,-0.15));c.add(box(0.16,0.25,0.08,0xf2a541,0.4,1.1,0.15));c.add(box(0.6,0.12,0.12,0xd98a2b,-0.6,0.7,0));
  [[-0.25,-0.15],[0.25,-0.15],[-0.25,0.15],[0.25,0.15]].forEach(p=>c.add(box(0.14,0.35,0.14,0xd98a2b,p[0],0.18,p[1])));
  const cs=textSprite('cat','猫',0.4);cs.position.set(0,1.8,0);c.add(cs);
  const spot=CAT_SPOTS[this.state.catSpot%4];c.position.set(spot[0],25,spot[1]);scene.add(c);this.cat=c;
  const k=new THREE.Group();const diamond=box(0.9,1.2,0.08,0xe84a6b,0,0.8,0);diamond.rotation.z=0.6;k.add(diamond);k.add(box(0.08,0.9,0.08,0xffffff,0,0.1,0));
  const ks=textSprite('kite','风筝',0.4);ks.position.set(0,2.0,0);k.add(ks);k.position.set(3.5,25,46.5);scene.add(k);this.kite=k;}
 buildDOM(){const b=document.createElement('button');b.id='villageBtn';b.style.cssText='position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:65;display:none;font-size:22px;font-weight:800;padding:12px 26px;border-radius:999px;border:3px solid #fff;background:#e8a33d;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer';b.onclick=()=>this.onAction();document.addEventListener('keydown',e=>{if(e.key==='f'||e.key==='F')this.onAction();});document.body.appendChild(b);this.btn=b;
  const bub=document.createElement('div');bub.style.cssText='position:fixed;left:50%;top:86px;transform:translateX(-50%);z-index:64;display:none;background:rgba(255,255,255,.96);border:3px solid #7ab648;border-radius:20px;padding:10px 28px;text-align:center;color:#333;pointer-events:none;max-width:88vw';document.body.appendChild(bub);this.bubble=bub;}
 animate(){if(!this.npcs)return;const t=performance.now()/1000,p=this.game.player.position;this.npcs.forEach((n,i)=>{n.group.position.y=n.baseY+Math.sin(t*2+i)*0.06;const d=Math.hypot(p.x-n.x,p.z-n.z);if(d<7)n.group.rotation.y=Math.atan2(p.x-n.x,p.z-n.z);});
  if(this.state.catFound&&this.cat){const g=this.npcs.find(n=>n.id==='grandma');this.cat.position.x+=(g.x+1.2-this.cat.position.x)*0.02;this.cat.position.z+=(g.z-this.cat.position.z)*0.02;}}
 say(npc){if(this.game.state!=='playing')return;const lines=LINES[npc.id];const i=(this.lineIdx[npc.id]||0)%lines.length;this.lineIdx[npc.id]=i+1;const [en,cn]=lines[i];
  this.bubble.innerHTML='<div style="font-size:30px;font-weight:900">'+en+'</div><div style="font-size:18px;color:#666">'+simp(cn)+'</div>';this.bubble.style.display='block';clearTimeout(this._bt);this._bt=setTimeout(()=>this.bubble.style.display='none',4200);speak(en);}
 questOf(id){return id==='grandma'?GQUESTS[this.state.g%GQUESTS.length]:TQUESTS[this.state.t%TQUESTS.length];}
 questReady(id){const q=this.questOf(id);if(q.type==='item')return this.count(q.id)>=q.n;if(q.type==='cat')return this.state.catFound;if(q.type==='kite')return this.state.kiteTaken;return false;}
 tick(){if(this.game.state!=='playing'){if(this.btn)this.btn.style.display='none';if(this.bubble)this.bubble.style.display='none';return;}if(!this.npcs||this.panelOpen)return;const p=this.game.player.position;let best=null,bd=1e9;
  for(const n of this.npcs){const d=Math.hypot(p.x-n.x,p.z-n.z);if(d<bd){bd=d;best=n;}}
  const catD=this.cat?Math.hypot(p.x-this.cat.position.x,p.z-this.cat.position.z):99;
  const kiteD=this.kite?Math.hypot(p.x-3.5,p.z-46.5):99;
  if(this.questOf('grandma').type==='cat'&&!this.state.catFound&&catD<3.5){this.near={kind:'cat'};this.btn.textContent='🐱 cat! 读一读 cat';this.btn.style.display='block';return;}
  if(this.questOf('tom').type==='kite'&&!this.state.kiteTaken&&kiteD<3.5){this.near={kind:'kite'};this.btn.textContent='🪁 kite! 读一读 kite';this.btn.style.display='block';return;}
  if(best&&bd<4){const now=Date.now();if(this.near?.id!==best.id||now-(this.lastSpeak[best.id]||0)>20000){this.lastSpeak[best.id]=now;this.say(best);}}
  this.near=best&&bd<5?best:null;
  if(this.near){const id=this.near.id;let label;
   if(id==='grocery')label='🛒 Grocery 雜貨鋪 · 卖东西';else if(id==='blacksmith')label='⚒️ Blacksmith 鐵匠鋪 · 卖东西';else if(id==='furniture')label='🪑 Furniture 家具店';
   else{const q=this.questOf(id);label=(id==='grandma'?'👵 Grandma':'👦 Tom')+' · '+q.en+' '+q.cn+(this.questReady(id)?' ✅ Here you are!':'');}
   this.btn.textContent=simp(label);this.btn.style.display='block';}else this.btn.style.display='none';}
 onAction(){if(!this.near)return;if(this.near.kind==='cat'){this.readingGate('cat','猫',()=>{this.state.catFound=true;this.learn('cat');this.save();this.toast('🐱 cat! 带猫回去找 Grandma');speak('cat');});return;}
  if(this.near.kind==='kite'){this.readingGate('kite','风筝',()=>{this.state.kiteTaken=true;this.learn('kite');this.kite.visible=false;this.save();this.toast('🪁 kite! 带风筝回去找 Tom');speak('kite');});return;}
  const id=this.near.id;if(id==='grandma'||id==='tom')this.openQuest(id);else this.openShop(id);}
 readingGate(en,cn,cb,opts){cn=simp(cn);if(en&&en.trim().includes(' ')){speak(en);this.floatText(en,cn);if(cb)cb();return;}const now=Date.now(),last=(this.en.lastReadByWord||{})[en]||0;
  if(!(opts&&opts.force)&&now-last<60000){this.floatText(en,cn);cb();return;}
  this.panelOpen=true;this.en.overlayOpen=true;
  const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center';
  d.innerHTML='<div style="background:#fff8e6;border:4px solid #e8a33d;border-radius:24px;padding:28px 36px;text-align:center;max-width:90vw;color:#333"><div style="font-size:20px">🎤 读一读 Read aloud</div><div style="font-size:60px;line-height:1.1">'+({chair:'🪑',table:'🪵',lamp:'💡',bed:'🛏️',bookshelf:'📚',apple:'🍎',carrot:'🥕',egg:'🥚',milk:'🥛',fish:'🐟',wood:'🪵',stone:'🪨',coal:'⚫',bread:'🍞',cat:'🐱',kite:'🪁',blueprint:'📜',house:'🏠'}[en]||'🔤')+'</div><div style="font-size:44px;font-weight:900;margin:12px 0">'+en+'</div><div style="font-size:20px;color:#666">'+simp(cn)+'</div><div class="msg" style="min-height:28px;margin:8px"></div><button class="listen" style="font-size:20px;padding:10px 20px;border-radius:999px;margin:4px">🔊 听一听</button><button class="mic" style="font-size:20px;padding:10px 20px;border-radius:999px;margin:4px;background:#7ab648;color:#fff;border:0">🎤 我读</button><button class="done" style="font-size:20px;padding:10px 20px;border-radius:999px;margin:4px">✅ 我读好了</button><button class="close" style="font-size:20px;padding:12px 16px;border-radius:16px">×</button></div>';
  document.body.appendChild(d);let tries=0;
  const finish=()=>{d.remove();this.panelOpen=false;this.en.overlayOpen=false;(this.en.lastReadByWord=this.en.lastReadByWord||{})[en]=Date.now();cb();};
  d.querySelector('.close').onclick=()=>{d.remove();this.panelOpen=false;this.en.overlayOpen=false;if(opts&&opts.onCancel)opts.onCancel();else this.toast('取消 Cancelled');};d.querySelector('.listen').onclick=()=>speak(en);
  d.querySelector('.done').onclick=finish;
  d.querySelector('.mic').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const msg=d.querySelector('.msg');if(!SR){msg.textContent='这台设备没有麦克风，读完点 ✅ 就可以了！';return;}
   const r=new SR();r.lang='en-US';r.interimResults=false;msg.textContent='🎤 听着…';
   r.onresult=e=>{const said=(e.results[0][0].transcript||'').toLowerCase();const keys=en.toLowerCase().replace(/[^a-z ]/g,'').split(' ').filter(w=>w.length>2);const hit=keys.some(k=>said.includes(k));tries++;if(hit||tries>=3){if(hit)this.addCoins(2);msg.textContent=hit?'🌟 Great! +2 coins':'🌟 Great!';setTimeout(finish,500);}else msg.textContent='再试一次，你可以的！ ('+said+')';};
   r.onerror=()=>{tries++;msg.textContent=tries>=3?'🌟 Great!':'再试一次，你可以的！';if(tries>=3)setTimeout(finish,500);};
   try{r.start();}catch(e){}};
  speak(en);}
 openPanel(html){html=simp(html);this.closePanel();document.exitPointerLock?.();this.panelOpen=true;this.en.overlayOpen=true;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:94;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center';
  d.innerHTML='<div style="background:#fff8e6;border:4px solid #e8a33d;border-radius:24px;padding:22px 28px;max-width:92vw;max-height:86vh;overflow:auto;color:#4a3018;min-width:min(520px,92vw)">'+html+'<div style="text-align:center;margin-top:14px"><button class="close" style="font-size:20px;padding:10px 28px;border-radius:999px">关闭 Close</button></div></div>';
  document.body.appendChild(d);this.panel=d;d.querySelector('.close').onclick=()=>this.closePanel();return d;}
 closePanel(){if(this.panel){this.panel.remove();this.panel=null;}this.panelOpen=false;if(this.en)this.en.overlayOpen=false;}
 plural(en){return en.endsWith('s')?en:en+'s';}
 openShop(id){if(id==='chief'){if(window.__house)window.__house.openChief();return;}if(id==='furniture')return this.openFurniture();
  const list=id==='grocery'?GROCERY:SMITH;const title=id==='grocery'?'🛒 Grocery 雜貨鋪':'⚒️ Blacksmith 鐵匠鋪';
  let rows=list.map(([iid,en,cn,price])=>{const c=this.count(iid);return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #d9b878"><span style="font-size:22px"><b>'+en+'</b> '+simp(cn)+' × '+c+'</span><span>🪙 '+price+' each</span>'+(c>0?'<button data-sell="'+iid+'" style="font-size:18px;padding:8px 16px;border-radius:999px;background:#7ab648;color:#fff;border:0">卖 Sell 1</button><button data-sellall="'+iid+'" style="font-size:18px;padding:8px 16px;border-radius:999px">全部卖出 Sell all</button>':'<span style="color:#999">没有货</span>')+'</div>';}).join('');
  const d=this.openPanel('<h2 style="text-align:center;margin:4px">'+title+'</h2><div style="text-align:center;font-size:22px">🪙 '+this.coins()+' coins</div>'+rows);
  const doSell=(iid,all)=>{const item=list.find(x=>String(x[0])===String(iid));iid=item[0];const n=all?this.count(iid):1;if(n<=0)return;const total=n*item[3];this.closePanel();
   speak('I want to sell '+this.plural(item[1]));this.readingGate(item[1],item[2],()=>{this.remove(iid,n);this.addCoins(total);const reply=numWord(total)+(total===1?' coin!':' coins!');this.floatText(reply,'🪙 +'+total);this.toast('🪙 +'+total+' · '+reply);speak(reply);});};
  d.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>doSell(b.dataset.sell,false));
  d.querySelectorAll('[data-sellall]').forEach(b=>b.onclick=()=>doSell(b.dataset.sellall,true));}
 ownedList(){if(!this.state.furniture.length)return '<div>还没有家具</div>';return this.state.furniture.map(f=>'<div style="font-size:20px">'+f.icon+' <b>'+f.en+'</b> '+f.cn+' · '+(f.color||'original')+' · '+(f.name||'my furniture')+'</div>').join('');}
 openFurniture(){let rows=FURN.map(f=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #d9b878"><span style="font-size:24px">'+f.icon+' <b>'+f.en+'</b> '+f.cn+'</span><span>🪙 '+f.price+'</span><button data-buy="'+f.id+'" style="font-size:18px;padding:8px 18px;border-radius:999px;background:#e8a33d;color:#fff;border:0">買 Buy</button></div>').join('');
  const bp=this.state.blueprints.length?FURN.filter(f=>this.state.blueprints.includes(f.en)).map(f=>'<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0"><span style="font-size:22px">📐 '+f.icon+' <b>'+f.en+'</b> blueprint 圖紙</span><button data-craft="'+f.id+'" style="font-size:18px;padding:8px 18px;border-radius:999px;background:#7ab648;color:#fff;border:0">整 Craft</button></div>').join(''):'<div>未有圖紙（幫 Tom / Grandma 或連續7日每日任務）</div>';
  const d=this.openPanel('<h2 style="text-align:center;margin:4px">🪑 Furniture 家具店</h2><div style="text-align:center;font-size:22px">🪙 '+this.coins()+' coins</div>'+rows+'<h3>我的家具 My furniture（建造模式擺出嚟）</h3>'+this.ownedList()+'<h3>📐 圖紙 Blueprints</h3>'+bp);
  d.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const f=FURN.find(x=>x.id===+b.dataset.buy);if(this.coins()<f.price){this.toast('🪙 金币不够！先卖些东西吧');speak('More coins, please.');return;}speak('I want a '+f.en+'.');this.readingGate(f.en,f.cn,()=>{this.addCoins(-f.price);this.give(f.id,1);this.state.furniture.push({id:f.id,en:f.en,cn:f.cn,icon:f.icon,color:'original',name:this.en.houseName||'my furniture'});this.learn(f.en);this.save();this.toast(f.icon+' '+f.en+' '+f.cn+' 🪙 -'+f.price);speak(f.en);this.openFurniture();});});
  d.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>this.openCraft(FURN.find(x=>x.id===+b.dataset.craft)));}
 grantBlueprint(en){if(!this.state.blueprints.includes(en)){this.state.blueprints.push(en);this.toast('📐 blueprint! '+en+' 圖紙');this.floatText(en+' blueprint','圖紙');speak(en+' blueprint');}}
 openQuest(id){const q=this.questOf(id);const ready=this.questReady(id);const who=id==='grandma'?'👵 Grandma 奶奶':'👦 Tom';
  const extra=id==='grandma'?'<div>❤️ affection 好感度: '+this.state.affection+' / 5（5 送 bookshelf 圖紙）</div>':'<div>獎勵: 圖紙 + 🪙 10</div>';
  const d=this.openPanel('<h2 style="text-align:center">'+who+'</h2><div style="font-size:30px;text-align:center;font-weight:900">'+q.en+'</div><div style="text-align:center;font-size:20px">'+q.cn+'</div>'+extra+(ready?'<div style="text-align:center;margin-top:14px"><button class="deliver" style="font-size:24px;padding:12px 30px;border-radius:999px;background:#7ab648;color:#fff;border:0">🎁 Here you are! 交给他</button></div>':'<div style="text-align:center;margin-top:12px">未完成，慢慢嚟 💪</div>'));
  const btn=d.querySelector('.deliver');if(btn)btn.onclick=()=>{this.closePanel();this.readingGate('Here you are','给你啦',()=>this.completeQuest(id,q));};}
 completeQuest(id,q){if(q.type==='item')this.remove(q.id,q.n);
  if(id==='grandma'){this.addCoins(15);this.state.affection++;this.toast('👵 Thank you, dear! 🪙 +15 ❤️ '+this.state.affection);speak('Thank you, dear!');if(this.state.affection>=5)this.grantBlueprint('bookshelf');this.state.g++;if(q.type==='cat'){this.state.catFound=false;this.state.catSpot=(this.state.catSpot+1+Math.floor(Math.random()*3))%4;const s=CAT_SPOTS[this.state.catSpot];this.cat.position.set(s[0],25,s[1]);}}
  else{this.addCoins(10);const order=['chair','table','lamp'];this.grantBlueprint(order[this.state.tomBp%3]);this.state.tomBp++;this.toast('👦 Wow, cool! 🪙 +10');speak('Wow, cool!');this.state.t++;if(q.type==='kite'){this.state.kiteTaken=false;this.kite.visible=true;}}
  this.save();}
 openCraft(f){const steps=['wood','nail','paint'];let step=0;
  const matText=f.mat.map(([id,n])=>{return ((BLOCK_DATA[id]||ITEM_DATA[id]||{}).name||id)+' × '+n+' (有 '+this.count(id)+')';}).join('，');
  const d=this.openPanel('<h2 style="text-align:center">📐 '+f.icon+' '+f.en+' '+f.cn+'</h2><div>材料: '+matText+'</div><div class="steps" style="text-align:center;font-size:28px;margin:16px"></div><div style="text-align:center"><button class="step" style="font-size:24px;padding:12px 30px;border-radius:999px;background:#e8a33d;color:#fff;border:0"></button></div><div class="colors" style="text-align:center;margin-top:14px"></div>');
  const stepBtn=d.querySelector('.step'),stepsEl=d.querySelector('.steps'),colorsEl=d.querySelector('.colors');
  const render=()=>{stepsEl.textContent=steps.map((s,i)=>i<step?'✅ '+s:s).join('  →  ');stepBtn.textContent=step<3?'🔨 '+steps[step]:'🎨 揀顏色';stepBtn.style.display=step<3?'inline-block':'none';};render();
  stepBtn.onclick=()=>{if(step===0&&!f.mat.every(([id,n])=>this.count(id)>=n)){this.toast('材料不够，慢慢收集 💪');return;}
   if(step===0)f.mat.forEach(([id,n])=>this.remove(id,n));
   const w=steps[step];this.floatText(w,'');speak(w);step++;render();
   if(step>=3){colorsEl.innerHTML=['red','blue','yellow','green'].map(c=>'<button data-color="'+c+'" style="font-size:22px;padding:10px 22px;border-radius:999px;margin:4px;background:'+c+';color:#fff;border:2px solid #fff">'+c+'</button>').join('');
    colorsEl.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{const color=b.dataset.color;this.closePanel();this.readingGate(color,color,()=>{this.give(f.id,1);this.state.furniture.push({id:f.id,en:f.en,cn:f.cn,icon:f.icon,color:color,name:this.en.houseName||'my furniture'});this.learn(f.en);this.save();this.toast(f.icon+' '+color+' '+f.en+' 整好啦！');speak(color+' '+f.en);});});}};}
 checkStreak(){const today=new Date().toDateString();const check=()=>{try{if(this.en.dailyAllRewarded&&!this.state.streak.includes(today)){this.state.streak.push(today);this.state.streak=this.state.streak.slice(-14);let streak=0;for(let i=0;i<14;i++){const d=new Date(Date.now()-i*864e5).toDateString();if(this.state.streak.includes(d))streak++;else break;}if(streak>=7)this.grantBlueprint('lamp');this.save();}}catch(e){}};check();setInterval(check,30000);}
}
