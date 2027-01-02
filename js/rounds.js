/* rounds.js: damage markers, zones, upgrades, zombies mode, perks, mystery box, bosses, late-game systems, explosions. */
/* ---------- damage direction + last-enemy markers ---------- */
function showDir(sx,sz){ // light up the screen edge/corner facing the damage source
  const r=Math.atan2(sx-P.x,sz-P.z)-Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw)),rot=-r;
  const dx=Math.sin(rot),dy=-Math.cos(rot),k=1/Math.max(Math.abs(dx),Math.abs(dy),1e-6);
  const x=50+dx*k*50,y=50+dy*k*50,el=document.createElement('div');el.className='dir';
  el.style.background='radial-gradient(ellipse 55% 60% at '+x+'% '+y+'%,rgba(255,25,45,.85) 0%,rgba(255,25,45,.45) 35%,rgba(255,25,45,0) 75%)';
  $('dirs').appendChild(el);setTimeout(()=>el.remove(),1400);if($('dirs').children.length>5)$('dirs').firstChild.remove();
}
const marks=[...document.querySelectorAll('.mark')],mv=new THREE.Vector3();
function updateMarks(dt){
  if(state==='play')for(const e of enemies){if(Math.hypot(e.x-P.x,e.z-P.z)<15&&Math.abs(e.y-P.y)<3)e.farT=0;else e.farT=(e.farT||0)+dt}
  const show=mode==='zombie'&&!NET&&toSpawn===0&&enemies.length>0&&enemies.length<=3&&state==='play';
  const lost=show?enemies.filter(e=>e.farT>120):[];
  marks.forEach((m,i)=>{const e=lost[i];if(!e){m.style.display='none';return}
    mv.set(e.x,e.y+2.4*e.s,e.z).project(camera);const W=innerWidth,H=innerHeight;let x=mv.x,y=mv.y;
    if(mv.z>1){x=-x;y=-y;const l=Math.hypot(x,y)||1;x/=l;y/=l;x*=2;y*=2}
    const onScreen=mv.z<1&&Math.abs(x)<.95&&Math.abs(y)<.9;
    if(!onScreen){const k=Math.max(Math.abs(x)/.92,Math.abs(y)/.85);x/=k;y/=k}
    m.style.display='block';m.style.left=((x+1)/2*W)+'px';m.style.top=((1-y)/2*H)+'px';m.style.opacity=onScreen?.9:.65});
}

/* ---------- environment zones ---------- */
const ENV={in:{bg:0x0b0a12,n:3,f:30,h:.22,s:.05,t:1.5},dark:{bg:0x0b0a12,n:3,f:30,h:.22,s:.05,t:1.5},out:{bg:0x0a1024,n:5,f:46,h:.3,s:.16,t:1.5}};
const envBg=new THREE.Color(0xe9e3d5),envTmp=new THREE.Color();let curArea='';
function zoneOf(){if(SCHOOL)return SCHOOL.env();if(MAP==='mall'){const a=areaName();return P.y<-1.6?'dark':a==='Loading Dock'?'out':'in'}return P.y<-1.6?'dark':P.x>25.5?'out':'in'}
function mallArea(){if(P.y<-1.6)return'Parking Garage';if(P.y>3)return P.z<-10?'North Shops':P.x<0?'Cinema':'Mezzanine';
  if(P.x>34)return'Loading Dock';if(P.z>16)return'Department Store';return P.x<0?'Food Court':'Center Court'}
function areaName(){if(SCHOOL)return SCHOOL.area();if(MAP==='mall')return mallArea();if(P.y<-1.6)return P.x>24.5?'Sewers':'Basement';if(P.x>25.5)return'The Yard';if(P.y>3)return'The Loft';
  if(P.z<-14)return'Offices';if(P.x<-12)return P.z>8?'Back Room':'Storage Room';if(P.x>10&&P.z<4)return'Shelving Aisles';return'Warehouse Floor'}
const HOUND_ENV={in:{bg:0x10122a,n:3,f:26,h:.22,s:.05,t:1.5},dark:{bg:0x10122a,n:3,f:26,h:.22,s:.05,t:1.5},out:{bg:0x10122a,n:4,f:34,h:.26,s:.12,t:1.5}};
function updateEnv(dt){
  const storm=houndRound&&mode==='zombie'&&state==='play'&&(toSpawn>0||enemies.length>0),t=(storm?HOUND_ENV:ENV)[zoneOf()],k=Math.min(1,dt*2.5),lamp=flashOn?t.t:0;
  if(storm){houndFlashT-=dt;if(houndFlashT<=0){houndFlashT=rr(3,7);hemi.intensity=1.6;sfx('thunder',{v:rr(.45,.8),d:rr(.2,.9),pan:rr(-.6,.6),j:.15})}}
  envBg.lerp(envTmp.setHex(t.bg),k);scene.background.copy(envBg);scene.fog.color.copy(envBg);
  scene.fog.near+=(t.n-scene.fog.near)*k;scene.fog.far+=(t.f-scene.fog.far)*k;
  hemi.intensity+=(t.h-hemi.intensity)*k;sun.intensity+=(t.s-sun.intensity)*k;torch.intensity+=(lamp-torch.intensity)*k;
  const a=areaName();if(a!==curArea){curArea=a;const el=$('area');el.textContent=a;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
}

/* ---------- damage vignette ---------- */
// [Z37] health bar: shows once a hit lands, fades out when health is back to full (or the player goes down)
const hpEl=$('hp'),hpFill=hpEl.firstElementChild;let hpLast=1/0,hpOn=false,hpKey='';
function hpBar(){
  const k=clamp(P.hp/MOD.maxHp,0,1);if(P.hp<hpLast-.01)hpOn=true;hpLast=P.hp;if(k>=.999||k<=0||P.down||P.dead)hpOn=false;
  const key=hpOn+'|'+(P.hp<35)+'|'+k.toFixed(3);if(key===hpKey)return;hpKey=key;
  hpEl.classList.toggle('on',hpOn);hpEl.classList.toggle('low',P.hp<35);hpFill.style.transform='scaleX('+k.toFixed(3)+')';
}
const dmgEl=$('dmg');let dmgKey='',beatT=0,pulseT=0;
function dmgFx(dt){
  hpBar();
  const d=clamp(1-P.hp/MOD.maxHp,0,1);pulseT+=dt;
  let a=.62+.33*d,op=Math.pow(d,.6);
  if(P.hp<35&&P.hp>0){op*=.85+.15*Math.sin(pulseT*7);beatT-=dt;if(beatT<=0){sfx('heart',{dry:true,v:clamp(1.2-P.hp/60,.6,1.2),r:1.1});beatT=.85}}
  const inner=Math.round(58-36*d),tint=Math.max(0,d-.55)*.45;
  const key=inner+'|'+a.toFixed(2)+'|'+tint.toFixed(2)+'|'+op.toFixed(2);
  if(key!==dmgKey){dmgKey=key;
    dmgEl.style.background='radial-gradient(ellipse at center,rgba(150,0,15,'+tint.toFixed(2)+') '+inner+'%,rgba(175,0,20,'+a.toFixed(2)+') 100%)';
    dmgEl.style.opacity=op.toFixed(2)}
}

/* ---------- run progression: wave bonuses + upgrade draft ---------- */
const UPGRADES=[
 {id:'dmg',name:'Hollow Points',desc:'+25% weapon damage.',col:'#ff5d73',apply:()=>MOD.dmg*=1.25},
 {id:'reload',name:'Fast Hands',desc:'Reload and swap weapons 30% faster.',col:'#4dabf7',apply:()=>MOD.reload*=.7},
 {id:'mag',name:'Extended Mags',desc:'+50% magazine size.',col:'#ffd166',apply:()=>MOD.mag+=.5},
 {id:'rate',name:'Trigger Happy',desc:'+20% fire rate.',col:'#ff922b',apply:()=>MOD.rate/=1.2},
 {id:'hp',name:'Vitality',desc:'+25 max health.',col:'#06d6a0',apply:()=>MOD.maxHp+=25},
 {id:'regen',name:'Adrenaline',desc:'Health starts regenerating sooner and refills 50% faster.',col:'#b5e48c',apply:()=>{MOD.regenDelay*=.65;MOD.regenRate*=1.5}},
 {id:'vamp',name:'Vampire',desc:'Heal 8 health on every kill.',col:'#c0392b',apply:()=>MOD.vamp+=8},
 {id:'blast',name:'Big Bang',desc:'Explosions are 30% bigger.',col:'#ff3b3b',apply:()=>MOD.blast*=1.3,max:3},
 {id:'aim',name:'Steady Aim',desc:'40% less spread and recoil.',col:'#74c0fc',apply:()=>MOD.spread*=.6,max:2},
 {id:'speed',name:'Fleet Foot',desc:'+12% movement speed.',col:'#b197fc',apply:()=>MOD.speed*=1.12,max:3},
 {id:'volatile',name:'Volatile Foes',desc:'Enemies have a 20% chance to explode when they die.',col:'#ff8fab',apply:()=>MOD.volatile+=.2,max:3},
 {id:'head',name:'Headhunter',desc:'Headshot kills score double and heal 15.',col:'#ffd43b',apply:()=>MOD.headHeal+=15,max:2},
 {id:'barrels',name:'Restock',desc:'Every destroyed red barrel respawns right now.',col:'#e8590c',apply:()=>restockBarrels(),once:true,ok:()=>barrels.some(b=>!b.alive)}
];
let draftOpts=[],pendingDraft=false;
function restockBarrels(){let ch=false;for(const b of barrels)if(!b.alive){b.alive=true;scene.add(b.m);shootables.push(b.m);boxes.push(b.box);buildNav(b.box);ch=true}}
function newRound(){paidBoards=0;placeBox();PACK.n=0;
  if(mode==='zombie'&&wave>1&&stageOf(wave)!==stageOf(wave-1))setTimeout(()=>{if(state!=='play')return;banner(STAGE_NAME[stageOf(wave)]);sfx('sting_boss',{ui:true,j:0,r:.7});sfx('howl',{v:1.2,d:.5,r:.6,gap:0})},1900)}   // [Z47]
function onWaveCleared(){
  const bonus=(mode==='zombie'?50:150)*wave;award(bonus,null,null,false);
  let line='+'+bonus+' wave bonus';
  if(!waveHurt){const f=mode==='zombie'?250:500;award(f,null,null,false);line+='  +'+f+' flawless';setTimeout(()=>callout('FLAWLESS!','#06d6a0'),700)}
  banner(mode==='zombie'?'Round '+wave+' survived':'Wave '+wave+' cleared');popup(line,'#b5e48c');sfx('m_bell',{ui:true,v:.8,r:1.5,j:0});sfx('page',{ui:true,d:.25});
  if(mode==='zombie'&&houndRound&&lastHound&&(!NET||NET.host)){spawnDrop(PU[0],lastHound[0],lastHound[1],lastHound[2],++NID);setTimeout(()=>callout('MAX AMMO DROPPED!','#74c0fc'),900)}else if(mode==='zombie'&&houndRound&&NET)setTimeout(()=>callout('MAX AMMO DROPPED!','#74c0fc'),900);
  if(mode==='base'){waveDelay=99;setTimeout(()=>{if(state==='play')openDraft();else pendingDraft=true},1400)}
  hud();
}
function openDraft(){
  const pool=UPGRADES.filter(u=>(!u.max||(MOD.stacks[u.id]||0)<u.max)&&(!u.ok||u.ok())&&!(NET&&!NET.host&&(u.id==='barrels'||u.id==='volatile')));
  draftOpts=[];while(draftOpts.length<3&&pool.length)draftOpts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  state='draft';if(document.pointerLockElement)document.exitPointerLock();
  $('draft').innerHTML=draftOpts.map((u,i)=>'<button data-i="'+i+'"><div class="cap" style="background:'+u.col+'"></div><h3>'+u.name+'</h3><p>'+u.desc+'</p><p><kbd>'+(i+1)+'</kbd>'+(MOD.stacks[u.id]?' &nbsp;owned x'+MOD.stacks[u.id]:'')+'</p></button>').join('');
  $('draft').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>pickUpgrade(+b.dataset.i)));
  screen('draft','Wave '+wave+' cleared!','Pick an upgrade. Your health refills.');
}
function pickUpgrade(i){
  const u=draftOpts[i];if(!u||state!=='draft')return;
  u.apply();MOD.stacks[u.id]=(MOD.stacks[u.id]||0)+1;P.hp=MOD.maxHp;waveDelay=2.5;
  renderPerks();hud();beginPlay();setTimeout(()=>callout(u.name.toUpperCase(),u.col),200);
}
function renderPerks(){
  const items=mode==='zombie'?PERKS.filter(p=>perksOwned[p.id]).map(p=>({c:p.css,t:p.short,n:p.name}))
    :UPGRADES.filter(u=>MOD.stacks[u.id]&&!u.once).map(u=>({c:u.col,t:u.name.split(' ').map(w=>w[0]).join('')+(MOD.stacks[u.id]>1?'×'+MOD.stacks[u.id]:''),n:u.name}));
  $('perks').innerHTML=items.map(i=>'<div class="perk" title="'+i.n+'" style="background:'+i.c+'">'+i.t+'</div>').join('');
}
let hudKey='';
function updateRunHud(){
  const on=combo>=2,cEl=$('combo');if(on!==cEl.classList.contains('on'))cEl.classList.toggle('on',on);
  if(on){const t='x'+Math.min(combo,5);if($('combox').textContent!==t)$('combox').textContent=t;$('combon').textContent=combo+' KILL STREAK';$('combofill').style.width=clamp(comboT/3.5,0,1)*100+'%'}
  const pk=Math.ceil(pu.insta)+'|'+Math.ceil(pu.dbl)+'|'+Math.ceil(pu.sale);
  if(pk!==hudKey){hudKey=pk;$('pups').innerHTML=(pu.insta>0?'<div class="pup" style="color:#ff5d73">INSTA-KILL '+Math.ceil(pu.insta)+'</div>':'')+(pu.dbl>0?'<div class="pup" style="color:#ffd166">DOUBLE POINTS '+Math.ceil(pu.dbl)+'</div>':'')+(pu.sale>0?'<div class="pup" style="color:#d0bfff">$750 BOX '+Math.ceil(pu.sale)+'</div>':'')}
  updateInteract();
}

/* ---------- zombies mode: wall-buys, debris doors, perk machines, power-ups ---------- */
/* perk machines: one vending machine in each perk's colour (shapes pm, pn, pb, pl in propart.js) with a round badge on top. Lights, bottles and signs go dark without power */
const PERKICON={
  tough:g=>{g.moveTo(0,52);g.bezierCurveTo(-78,6,-62,-58,-26,-52);g.quadraticCurveTo(-8,-50,0,-30);g.quadraticCurveTo(8,-50,26,-52);g.bezierCurveTo(62,-58,78,6,0,52)},
  quick:g=>{for(const k of[0,Math.PI]){const q=(r,a)=>[Math.cos(a+k)*r,Math.sin(a+k)*r];g.moveTo(...q(50,.15));g.arc(0,0,50,k+.15,k+1.95);g.lineTo(...q(64,1.95));g.lineTo(...q(37,2.75));g.lineTo(...q(12,1.95));g.lineTo(...q(27,1.95));g.arc(0,0,27,k+1.95,k+.15,true);g.closePath()}},
  rapid:g=>{for(const x of[-34,0,34]){g.moveTo(x-12,46);g.lineTo(x-12,-18);g.quadraticCurveTo(x-11,-42,x,-54);g.quadraticCurveTo(x+11,-42,x+12,-18);g.lineTo(x+12,46);g.closePath()}},
  wind:g=>{g.moveTo(-54,30);g.quadraticCurveTo(-40,-50,56,-50);g.quadraticCurveTo(44,-32,26,-26);g.lineTo(42,-22);g.quadraticCurveTo(28,-4,8,0);g.lineTo(22,6);g.quadraticCurveTo(4,24,-18,22);g.quadraticCurveTo(-36,26,-42,46);g.closePath()},
  feet:g=>{g.moveTo(14,-58);g.lineTo(-38,10);g.lineTo(-6,10);g.lineTo(-20,58);g.lineTo(38,-14);g.lineTo(6,-14);g.closePath()},
  shield:g=>{g.moveTo(0,-54);g.quadraticCurveTo(24,-38,48,-38);g.quadraticCurveTo(50,28,0,56);g.quadraticCurveTo(-50,28,-48,-38);g.quadraticCurveTo(-24,-38,0,-54)},
  pockets:g=>{g.moveTo(-44,-44);g.lineTo(44,-44);g.lineTo(44,-16);g.lineTo(0,2);g.lineTo(-44,-16);g.closePath();g.moveTo(-42,0);g.lineTo(0,18);g.lineTo(42,0);g.lineTo(38,48);g.lineTo(-38,48);g.closePath()},
  scav:g=>{g.arc(0,0,48,0,6.3);g.closePath()}};
function perkMachine(p,grp){
  const basic=c=>new THREE.MeshBasicMaterial({color:c,fog:false}),pm=PROPS.mesh('pm',6,p.col),pn=PROPS.mesh('pn',6),pb=PROPS.mesh('pb',6),pl=new THREE.Mesh(PROPS.R.pl,basic(p.col));
  const lamp=new THREE.Color(p.col).lerp(new THREE.Color(0xffffff),.45).getHex(),drink=new THREE.Color(p.col).multiplyScalar(.92).getHex();
  pm.material=pm.material.clone();pm.material.color.setHex(p.col);pn.material=pn.material.clone();pb.material=basic(drink);pb.material.map=PROPS.TX[6];for(const m of[pm,pn])m.castShadow=m.receiveShadow=true;
  const ink='#22223b',tex=signTex(384,384,(g,W,H)=>{g.fillStyle='#fff6df';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';g.fillStyle=p.css;g.fillRect(0,0,384,100);g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(0,0);g.lineTo(150,0);g.lineTo(90,100);g.lineTo(0,100);g.fill();
    let f=60;const nm=p.name.toUpperCase();do{g.font='bold '+f+'px Fredoka, sans-serif';f-=2}while(g.measureText(nm).width>350);g.lineJoin='round';g.lineWidth=12;g.strokeStyle=ink;g.strokeText(nm,192,54);g.fillStyle='#fff';g.fillText(nm,192,54);
    g.save();g.beginPath();g.arc(128,248,126,0,7);g.clip();g.fillStyle='#fff6df';g.fillRect(0,110,256,274);g.fillStyle=p.css;g.beginPath();for(let i=0;i<12;i++){const a=i/6*Math.PI;g.moveTo(128,248);g.arc(128,248,140,a,a+.26)}g.globalAlpha=.35;g.fill();g.globalAlpha=1;g.translate(128,248);g.scale(1.42,1.42);g.beginPath();PERKICON[p.id](g);g.lineWidth=13;g.strokeStyle=ink;g.stroke();g.fillStyle=p.css;g.fill();
    if(p.id==='scav'){g.fillStyle=ink;g.font='bold 78px Fredoka, sans-serif';g.fillText('$',0,5)}if(p.id==='tough'){g.fillStyle='#fff';g.fillRect(-7,-24,14,44);g.fillRect(-22,-9,44,14)}if(p.id==='shield'){g.fillStyle='#fff';g.beginPath();for(let i=0;i<16;i++){const a=i/8*Math.PI,q=i%2?13:30;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill()}g.restore();
    g.fillStyle='#1d2a24';g.fillRect(262,112,122,122);g.fillStyle='#8dffb0';g.font='bold 42px Fredoka, sans-serif';g.fillText('$'+p.price,323,176);g.textBaseline='alphabetic'});
  const P3=[],U3=[],I3=[],pane=(x,y,z,w,h,u0,v0,u1,v1)=>{const o=P3.length/3;P3.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z);U3.push(u0,1-v1,u1,1-v1,u1,1-v0,u0,1-v0);I3.push(o,o+1,o+2,o,o+2,o+3)},q=1/384;
  pane(0,1.9975,.3775,.862,.226,0,0,1,100*q);pane(.345,1.56,.359,.162,.166,262*q,112*q,1,234*q);
  {const o=P3.length/3;P3.push(0,2.375,.108);U3.push(128*q,1-248*q);for(let i=0;i<=28;i++){const a=i/28*Math.PI*2;P3.push(Math.cos(a)*.226,2.375+Math.sin(a)*.226,.108);U3.push((128+Math.cos(a)*125)*q,1-(248-Math.sin(a)*125)*q);if(i)I3.push(o,o+i,o+i+1)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U3,2));G.setIndex(I3);const sg=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:tex}));
  pl.material.color.setHex(lamp);grp.add(pm,pn,pb,pl,sg);return[[sg.material,0xffffff],[pl.material,lamp,.2],[pb.material,drink,.3],[pm.material,p.col,.62],[pn.material,0xffffff,.7]]}
const PERKS=[
 {id:'tough',name:'Tough Nut',short:'TN',desc:'+80 max health',price:2500,col:0xff5d73,css:'#ff5d73',apply:()=>{MOD.maxHp=CLS.hp()+80;P.hp=MOD.maxHp},off:()=>{MOD.maxHp=CLS.hp()},at:[-5.1,14.5,Math.PI/2,BASE]},
 {id:'quick',name:'Quick Hands',short:'QH',desc:'reload twice as fast',price:2000,col:0x4dabf7,css:'#4dabf7',apply:()=>MOD.reload*=.5,off:()=>{MOD.reload/=.5},at:[-23.1,-12.8,Math.PI/2,0]},
 {id:'rapid',name:'Rapid Fire',short:'RF',desc:'33% faster fire rate',price:2000,col:0xffd166,css:'#ffd166',apply:()=>MOD.rate*=.75,off:()=>{MOD.rate/=.75},at:[-3.2,-23.1,0,0]},
 {id:'wind',name:'Second Wind',short:'SW',desc:'survive one fatal hit',price:1500,col:0x06d6a0,css:'#06d6a0',apply:()=>{secondWind=true},off:()=>{secondWind=false},at:[-23.1,11,Math.PI/2,0]},
 {id:'feet',name:'Fast Feet',short:'FF',desc:'move 15% faster',price:2000,col:0xb197fc,css:'#b197fc',apply:()=>MOD.speed*=1.15,off:()=>{MOD.speed/=1.15},at:[-23.3,12,Math.PI/2,LOFT]},
 {id:'shield',name:'Blast Shield',short:'BS',desc:'your explosions never hurt you, enemy blasts do half',price:2000,col:0xff922b,css:'#ff922b',apply:()=>{},at:[25.75,8,Math.PI/2,0]},
 {id:'pockets',name:'Deep Pockets',short:'DP',desc:'carry 50% more ammo',price:2500,col:0x2ec4b6,css:'#2ec4b6',apply:()=>{for(let i=0;i<WEAPONS.length;i++)if(owned[i])reserve[i]=resMax(i);hud()},off:()=>{for(let i=0;i<WEAPONS.length;i++)if(owned[i]&&isFinite(reserve[i]))reserve[i]=Math.min(reserve[i],resMax(i))},at:[23.4,21,-Math.PI/2,BASE]},
 {id:'scav',name:'Scavenger',short:'SC',desc:'earn 25% more cash',price:3000,col:0xf783ac,css:'#f783ac',apply:()=>{},at:[-23.3,-10,Math.PI/2,LOFT]}];
/* ---------- [Z46] power and perk loss ---------- */
// POWER: perk machines and the upgrade bench stay dead until someone throws the switch (PSW.at: x, z, facing, floor)
let POWER=false;const psw={dim:[]},PERK_LOSS=true;   // PERK_LOSS false = keep your perks when you go down
const POWER_COST=2500;
const PSW=SCHOOL?{at:SCHOOL.POWER,where:SCHOOL.POWERIN||'Boiler Room'}:MAP==='mall'?{at:[45,30,Math.PI,BASE],where:'Parking Garage'}:{at:[19,4.2,0,BASE],where:'Basement'};
function showPower(){for(const[m,c,k=.28]of psw.dim)m.color.setHex(POWER?c:new THREE.Color(c).multiplyScalar(k).getHex());if(psw.lever){psw.lever.rotation.x=POWER?.6:2.5;psw.lamp.color.setHex(POWER?0x3ddc84:0xff3b3b)}}
function setPower(on){if(POWER===on)return;POWER=on;showPower();if(on){callout('POWER IS ON!','#ffd166');sfx('wrench',{ui:true});sfx('m_bell',{ui:true,d:.25,r:1.5,j:0})}}
function buildPowerSwitch(){
  const[x,z,ry,y]=PSW.at,grp=new THREE.Group();grp.position.set(x,y,z);grp.rotation.y=ry;
  grp.add(deco(0,1.25,0,.9,1.3,.22,0x6c757d,false));
  const lever=new THREE.Group();lever.position.set(0,1.15,.14);const arm=deco(0,0,0,.09,.6,.09,0x343a40,false);arm.position.set(0,.28,.08);const knob=deco(0,0,0,.3,.14,.16,0xe63946,false);knob.position.set(0,.6,.08);lever.add(arm,knob);grp.add(lever);
  const lamp=new THREE.MeshBasicMaterial({color:0xff3b3b,fog:false}),l=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),lamp);l.position.set(0,2.05,.05);grp.add(l);
  face3(sign3('POWER','PERKS AND UPGRADES','#ffd166','#22223b'),1.1,.41,0,2.45,.02,grp);scene.add(grp);solidProp(grp,x,z,y,.9,1.9,.3,ry);psw.lever=lever;psw.lamp=lamp;
  interacts.push({x:x+Math.sin(ry)*.7,z:z+Math.cos(ry)*.7,y,r:2.2,label:()=>'Turn on the power',cost:()=>POWER_COST,can:()=>!POWER,use:()=>objAct('power')})}
function losePerks(){
  if(!PERK_LOSS||mode!=='zombie')return;const had=PERKS.filter(p=>perksOwned[p.id]);if(!had.length)return;
  for(const p of had){delete perksOwned[p.id];if(p.off)p.off()}renderPerks();popup('Perks lost','#ff8fab');hud()}
const NADES=4; // most grenades a player carries; any ammo purchase fills them up [Z40]
const WALLBUYS=[{i:4,price:1500,ammo:750,at:[23.97,6.5,-Math.PI/2,0]},{i:2,price:1500,ammo:500,at:[-11.67,-3,Math.PI/2,0]},{i:3,price:2000,ammo:800,at:[-14.5,7.67,Math.PI,0]},{i:1,price:4000,ammo:1000,at:[2.5,-23.97,0,LOFT]},{i:0,price:0,ammo:250,at:[.6,23.97,Math.PI,0]},
  {i:10,price:1250,ammo:600,at:[-12.33,19.5,-Math.PI/2,0]},{i:8,price:1750,ammo:700,at:[9.67,13.5,-Math.PI/2,BASE]},{i:9,price:2500,ammo:900,at:[44.5,2.72,Math.PI,0]}]; // [Z30]
const DEBRIS=[[-12,-9,false,3,750,'Storage Room',0],[-12,3,false,3,750,'Storage Room',0],[0,-14,true,3.5,1000,'Offices',0],[16,-14,true,3,1000,'Offices',0],[-16,-14,true,3,1000,'Offices',0],
 [-12,16,false,3,1250,'Back Room',0],[-18,8,true,3,1250,'Back Room',0],[-3.4,22.8,false,2.2,1500,'The Loft',.9],[3,11.45,true,2.5,1500,'Basement',0],[23.9,16,false,4.2,2000,'Sewers',BASE],[24.5,0,false,3,1500,'The Yard',0]];
if(MAP==='mall'){ // [Z14] Mayhem Mall layout
  WALLBUYS.length=0;WALLBUYS.push({i:0,price:0,ammo:250,at:[10,-9.67,0,0]},{i:4,price:1500,ammo:750,at:[24,-9.67,0,0]},{i:2,price:1500,ammo:500,at:[-23.97,8,Math.PI/2,0]},
    {i:3,price:2000,ammo:800,at:[10,29.97,Math.PI,0]},{i:1,price:4000,ammo:1000,at:[10,-23.97,0,LOFT]},
    {i:10,price:1250,ammo:600,at:[-18.5,15.67,Math.PI,0]},{i:8,price:1750,ammo:700,at:[52.5,30.17,Math.PI,BASE]},{i:9,price:2500,ammo:900,at:[34.33,-16.5,Math.PI/2,0]});
  DEBRIS.length=0;DEBRIS.push([0,3,false,3,750,'Food Court',0,['Food Court']],[-12,16,true,3,1000,'Department Store',0,['Department Store','Food Court']],
    [34,24,false,3,1250,'Parking Garage',0,['Parking Garage','Department Store']],[63.5,-9.4,true,3,1250,'Loading Dock',BASE,['Loading Dock','Parking Garage']],
    [33.4,-22,false,3,1500,'North Shops',LOFT,['North Shops','Loading Dock']],[-12,-10,true,3,1250,'Cinema',LOFT,['Cinema','North Shops']],
    [0,3,false,3,1000,'Mezzanine',LOFT,['Mezzanine','Cinema']],[7.5,4.6,true,3,1500,'Mezzanine',0,['Mezzanine']]);
  const at={tough:[34.75,0,Math.PI/2,BASE],quick:[-23.4,-3,Math.PI/2,0],rapid:[-3,15.05,Math.PI,LOFT],wind:[33.1,3,-Math.PI/2,LOFT],feet:[10,-10.75,Math.PI,LOFT],shield:[67.6,-5,-Math.PI/2,BASE],pockets:[33.2,28,-Math.PI/2,0],scav:[-1,-4,-Math.PI/2,LOFT]};for(const p of PERKS)p.at=at[p.id];
}
if(SCHOOL){WALLBUYS.splice(0,99,...SCHOOL.WALLBUYS);DEBRIS.splice(0,99,...SCHOOL.DEBRIS);for(const p of PERKS)p.at=SCHOOL.PERKAT[p.id]}
function debrisCeil(x,z,dy){let c=1e9;for(const sl of SLABS)if(sl.y>dy+.5&&sl.y<c&&x>=sl.x0-1.6&&x<=sl.x1+1.6&&z>=sl.z0-1.6&&z<=sl.z1+1.6)c=sl.y;return c-.35} // [Z19]
const zObjs=[],interacts=[];let zBuilt=false;
const FONT='bold 24px Fredoka, system-ui, sans-serif';
function buildZombieProps(){
  zBuilt=true;buildAmmoStation();buildExtras();buildPowerSwitch();if(SHUTTLE)SHUTTLE.props();
  for(const b of BARS)interacts.push({x:b.ix,z:b.iz,y:b.fy,r:2.1,bar:b,label:()=>'Rebuild barrier  '+b.boards+'/6   '+(paidBoards<BUILD_CAP?'(+$'+boardPay()+' per board, '+(BUILD_CAP-paidBoards)+' paid left this round)':'(no more pay this round)'),cost:()=>0,can:()=>b.boards<6&&zoneOpen(b.zone),
    use:()=>{const t=performance.now();if(HAM.t<HAM_T||KNF.t<KNF.end||t-b.rebT<HAM_T*(CLS.has('builder')?675:900))return false;b.rebT=t;rebuildBoard(b,true);if(NET)netSend({t:'hm',i:b.idx,n:b.boards});score+=10;if(paidBoards<BUILD_CAP){paidBoards++;cash+=boardPay();popup('REBUILD +$'+boardPay(),'#b5e48c')}hud();if(NET&&!NET.host)netSend({t:'rb',i:b.idx})}});
  for(const wb of WALLBUYS){const W=WEAPONS[wb.i];
    const art=icon=>signTex(256,150,(g,w,h)=>{g.fillStyle='#2b2d42';g.fillRect(0,0,w,h);g.strokeStyle='#ffd166';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);
      if(icon){g.save();g.translate(64,12);g.scale(2,2);g.strokeStyle='#fff';g.lineWidth=1.5;g.fillStyle='rgba(255,255,255,.15)';
      for(const m of ICONS[wb.i].match(/ d="[^"]+"/g)||[]){const p=new Path2D(m.slice(4,-1));g.fill(p);g.stroke(p)}g.restore()}
      g.textAlign='center';g.font=FONT;g.fillStyle='#fff';g.fillText(W.name.toUpperCase(),w/2,112);g.fillStyle='#b5e48c';g.fillText(wb.price?'$'+wb.price:'AMMO $'+wb.ammo,w/2,138)});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.88),new THREE.MeshBasicMaterial({map:art(true)}));
    const grp=new THREE.Group();grp.add(m);grp.position.set(wb.at[0],wb.at[3]+1.75,wb.at[1]);grp.rotation.y=wb.at[2];scene.add(grp);zObjs.push({grp});
    if(typeof GART!=='undefined')GART.wall(wb.i,grp,()=>{m.material.map.dispose();m.material.map=art(false)});   // the real gun on the board; the drawing stays if its file can't be loaded
    const fx=wb.at[0]+Math.sin(wb.at[2])*.8,fz=wb.at[1]+Math.cos(wb.at[2])*.8;
    interacts.push({x:fx,z:fz,y:wb.at[3],r:2.2,
      ask:()=>!owned[wb.i],
      label:()=>owned[wb.i]?'Refill '+W.name+' ammo and grenades':'Buy '+W.name+swapNote(wb.i),cost:()=>Math.round(owned[wb.i]?wb.ammo*CLS.ammoPrice():wb.price*CLS.gunPrice()),
      can:()=>!owned[wb.i]||P.gren<NADES||reserve[wb.i]<resMax(wb.i)||(wb.i===cw?ammo:ammoW[wb.i])<magOf(wb.i),
      use:()=>{const fresh=!owned[wb.i];reserve[wb.i]=Math.min(resMax(wb.i),(fresh||!isFinite(reserve[wb.i])?0:reserve[wb.i])+Math.ceil(resMax(wb.i)/2));if(wb.i===cw)ammo=magOf(cw);else ammoW[wb.i]=magOf(wb.i);
        if(fresh){takeGun(wb.i);callout(W.name.toUpperCase()+'!','#ffd166')}else{P.gren=NADES;popup('Ammo and grenades refilled','#74c0fc')}hud()}});
  }
  const plankM=[toon(0xb07d4f),toon(0x9c6644),toon(0xc49a6c)];
  for(const[x,z,ax,w,cost,name,dy,zones,sides]of DEBRIS){   // sides: [name on the low x/z side, name on the high side], when each side of the door shows where it leads
    const grp=new THREE.Group();grp.position.set(x,dy,z);
    for(let k=0;k<6;k++){const p=deco(0,0,0,ax?w+.4:.14,.24,ax?.14:w+.4,pick(plankM),false);grp.add(p);p.position.set(ax?0:rr(-.15,.15),.35+k*.5,ax?rr(-.15,.15):0);if(ax)p.rotation.z=rr(-.35,.35);else p.rotation.x=rr(-.35,.35)}
    for(let k=0;k<2;k++){const c=PROPS.put('c'+crateMats.indexOf(pick(crateMats)),0,0,0,0,.8,.8,.8);grp.add(c);c.position.set(ax?(k?.7:-.8):0,.4,ax?0:(k?.7:-.8));c.rotation.y=rr(-.4,.4)}
    const mkT=name=>signTex(256,96,(g,W,H)=>{g.fillStyle='#ffd166';g.fillRect(0,0,W,H);g.fillStyle='#22223b';g.fillRect(0,0,W,10);g.fillRect(0,H-10,W,10);g.textAlign='center';g.font=FONT;g.fillText(name.toUpperCase(),W/2,44,W-16);g.fillText('$'+cost,W/2,76)});
    const tex=sides?0:mkT(name);for(const side of[-1,1]){const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.42),new THREE.MeshBasicMaterial({map:sides?mkT(sides[side<0?1:0]):tex}));sg.position.set(ax?0:side*.2,2.1,ax?side*.2:0);sg.rotation.y=ax?(side>0?0:Math.PI):(side>0?Math.PI/2:-Math.PI/2);grp.add(sg)}
    scene.add(grp);
    const hx=ax?w/2:.45,hz=ax?.45:w/2,box={x,z,hx,hz,y0:dy,y1:Math.min(dy+(name==='Sewers'?3.2:6),debrisCeil(x,z,dy))};
    const hit=new THREE.Mesh(new THREE.BoxGeometry(hx*2,3.2,hz*2),hitMat);hit.position.set(x,dy+1.6,z);scene.add(hit);
    const o={grp,box,hit,debris:true,open:false,name,zones:zones||[name],x,z,dy,idx:DOBJ.length};zObjs.push(o);DOBJ.push(o);
    interacts.push({door:1,x,z,y:dy,r:2.7,label:()=>'Clear debris to '+(sides?sides[(ax?P.z<z:P.x<x)?1:0]:name),cost:()=>Math.round(cost*(CLS.has('builder')?.9:1)),can:()=>!o.open,use:()=>{openDebrisIdx(o.idx);if(NET)netSend({t:'door',i:o.idx})}});
    void(()=>{
      o.open=true;o.grp.visible=false;boxes.splice(boxes.indexOf(o.box),1);shootables.splice(shootables.indexOf(o.hit),1);buildNav(o.box);
      for(const d of zObjs)if(d.debris&&!d.open&&d.name===name&&false){}
      puff(new THREE.Vector3(x,dy+1,z),0xb07d4f,20,6);sfx('debris',{x,z,y:dy});callout(name.toUpperCase()+' OPEN','#ffd166')});
  }
  for(const p of PERKS){
    const grp=new THREE.Group();grp.position.set(p.at[0]+Math.sin(p.at[2])*.05,p.at[3],p.at[1]+Math.cos(p.at[2])*.05);grp.rotation.y=p.at[2];
    const M=perkMachine(p,grp);
    scene.add(grp);
    const box={x:p.at[0],z:p.at[1],hx:.6,hz:.6,y0:p.at[3],y1:p.at[3]+2.2},hit=new THREE.Mesh(new THREE.BoxGeometry(1.2,2.2,1.2),hitMat);hit.position.set(p.at[0],p.at[3]+1.1,p.at[1]);scene.add(hit);
    zObjs.push({grp,box,hit});psw.dim.push(...M);
    interacts.push({power:1,x:p.at[0]+Math.sin(p.at[2])*.9,z:p.at[1]+Math.cos(p.at[2])*.9,y:p.at[3],r:2.1,label:()=>'Buy '+p.name+' ('+p.desc+')',cost:()=>p.price,can:()=>!perksOwned[p.id],
      use:()=>{perksOwned[p.id]=true;p.apply();renderPerks();callout(p.name.toUpperCase()+'!',p.css);sfx('drink',{dry:true});sfx('m_pizz2',{ui:true,d:1,r:1.5,j:0});sfx('m_pizz2',{ui:true,d:1.13,r:2,j:0})}});
  }
}
function buildAmmoStation(){
  const[AX,AZ,AR]=SCHOOL?SCHOOL.AMMO:[64.5,MAP==='mall'?0:3,-Math.PI/2],flat=Math.abs(Math.sin(AR))<.5,grp=new THREE.Group();grp.position.set(AX,0,AZ);grp.rotation.y=AR;
  {const m=PROPS.mesh('am',6);m.castShadow=m.receiveShadow=true;grp.add(m)}
  const tex=signTex(456,196,(g,W,H)=>{g.fillStyle='#2f3a20';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffc933';g.font='bold 104px Fredoka, sans-serif';g.fillText('AMMO',W/2,72);g.fillStyle='#fff6df';g.font='bold 38px Fredoka, sans-serif';g.fillText('ALL WEAPONS $1200',W/2,158);g.textBaseline='alphabetic'});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.52,.65),new THREE.MeshBasicMaterial({map:tex}));sg.position.set(0,1.255,-.496);grp.add(sg);scene.add(grp);
  const box={x:AX,z:AZ,hx:flat?1.1:.6,hz:flat?.6:1.1,y0:0,y1:1.2},hit=new THREE.Mesh(new THREE.BoxGeometry(flat?2.2:1.2,1.2,flat?1.2:2.2),hitMat);hit.position.set(AX,.6,AZ);scene.add(hit);zObjs.push({grp,box,hit});
  interacts.push({x:AX+Math.sin(AR)*1.1,z:AZ+Math.cos(AR)*1.1,y:0,r:2.3,label:()=>'Refill every weapon and grenades',cost:()=>Math.round(1200*CLS.ammoPrice()),can:()=>P.gren<NADES||owned.some((o,i)=>o&&reserve[i]<resMax(i)),
    use:()=>{for(let i=0;i<WEAPONS.length;i++)if(owned[i]){reserve[i]=Math.min(resMax(i),(isFinite(reserve[i])?reserve[i]:0)+Math.ceil(resMax(i)/2));ammoW[i]=magOf(i)}ammo=magOf(cw);reloading=false;P.gren=NADES;popup('All ammo refilled','#74c0fc');hud()}});
}
// one payment opens every pile between the same two areas, and either side of the courtyard opens both into the hallways (Neron). doorArea: which piles go together
const doorArea=o=>SCHOOL&&SCHOOL.doorArea?SCHOOL.doorArea(o):o.zones.includes('Courtyard')?'Courtyard':o.zones.slice().sort().join('|');
function clearDoor(o){o.open=true;o.grp.visible=false;
  const bi=boxes.indexOf(o.box);if(bi>=0)boxes.splice(bi,1);const si=shootables.indexOf(o.hit);if(si>=0)shootables.splice(si,1);buildNav(o.box);
  puff(new THREE.Vector3(o.x,o.dy+1,o.z),0xb07d4f,20,6)}
function openDebrisIdx(i,remote){
  const o=DOBJ[i];if(!o||o.open)return;
  for(const d of DOBJ)if(!d.open&&doorArea(d)===doorArea(o))clearDoor(d);
  sfx('debris',{x:o.x,z:o.z,y:o.dy,v:1.3});callout(o.name.toUpperCase()+' OPEN','#ffd166');
}
function zoneOpen(z){const op=n=>DOBJ.some(o=>o.open&&o.zones.includes(n));return z==='start'||op(z)||((z==='The Yard'||z==='Sewers')&&(op('The Yard')||op('Sewers')))}
function setBoards(b,n){n=clamp(n|0,0,6);b.boards=n;b.planks.forEach((p,i)=>{const on=i<n,k=shootables.indexOf(p);p.visible=on;if(on&&k<0)shootables.push(p);else if(!on&&k>=0)shootables.splice(k,1)})} // boards stop bullets
function tearBoard(b){if(b.boards<=0)return;const p=b.planks[b.boards-1];setBoards(b,b.boards-1);puff(p.position.clone(),0xb07d4f,8,5);sfx('board_break',{x:b.ix,z:b.iz,y:b.fy,j:.1})}
function rebuildBoard(b,mine){if(b.boards>=6)return;setBoards(b,b.boards+1);hammerBoard(b,mine)}
function pickBarrier(){
  const T=spawnTarget(),act=BARS.filter(b=>zoneOpen(b.zone));if(!act.length)return null;
  if(SCHOOL)computeField(T);const way=b=>{const n=snapWalk(b.ix,b.iz,b.fy),d=n===null?-1:T.ND[n];return d<0?999:d*.8};   // many walls: go by the walk to the player, not the straight line
  const dd=b=>(SCHOOL?way(b):Math.hypot(b.ix-T.x,b.iz-T.z)+Math.abs(b.fy-T.y)*3)+enemies.filter(e=>e.bar===b).length*5;act.sort((a,b)=>dd(a)-dd(b));return pick(act.slice(0,3));
}
function barrierSpawn(b){const V=viewers(),ok=b.spawns.filter(sp=>!V.some(v=>seenBy(v,sp[0],b.fy,sp[1])));const sp=pick(ok.length?ok:b.spawns);return[sp[0]+rr(-.3,.3),sp[1]+rr(-.3,.3),b.fy]}
// zombies arriving at a window: walk up, tear boards one by one, climb through
const CLIMB=2.3,SLOTS=[[-1.45,1.25],[1.45,1.25],[0,2.65],[-1.45,2.65],[1.45,2.65]];
// [Z43] everyone but runners (who dive) and crawlers (who haul over) steps through on foot (climb.js); big ones take longer
const winBig=e=>!e.runner&&!e.hound&&e.kind!=='crawl',winTime=e=>winBig(e)?(e.tough||e.bloat||e.boss?WINT:2.5):e.kind==='crawl'?CRAWLT:CLIMB,winClear=e=>winBig(e)?(e.tough||e.bloat||e.boss?.7:.62):e.kind==='crawl'?.75:.34;
function winPos(b,u,lat){return[b.wx+b.nx*u+b.ax*lat,b.wz+b.nz*u+b.az*lat]} // u: distance inward from wall center
const ease=t=>t*t*(3-2*t);
// [Z16] window entry, keyframed over CLIMB seconds: step back + crouch, dive head-first through the opening,
// belly-flop flat on the floor (dust + thud), a twitch, push up on the arms, knees under, stand.
// Channels: u = inward distance from the wall centre, y = height (x zombie scale), th = whole-body pitch (pi/2 = prone),
// lean = torso pitch, hip/knee = legs, sh/el = arms. Keys were checked against the 0.4..2.5 m opening for 0.6 and 1 m walls.
const CK=[0,.28,.42,.6,.75,.82,1.15,1.45,1.75,2.0,2.3],
  CV={y:[0,-.28,.6,1.1,.2,.14,.18,.3,.35,.1,0],th:[0,.05,1.0,1.5,1.57,1.57,1.57,1.15,.55,.15,0],lean:[.16,.25,.05,0,0,0,0,.25,.5,.3,.16],
      hip:[0,-1.05,.15,.3,.12,.05,0,-.7,-1.55,-.55,0],knee:[.16,1.75,.35,.55,.12,.08,.2,1.25,2.05,.8,.2],
      sh:[-1.4,.55,-2.7,-3.05,-2.7,-2.35,-2.45,-1.65,-1.3,-1.05,-1.4],el:[-.3,-.25,-.05,0,-.5,-.95,-.8,-1.3,-.35,-.45,-.3]};
function ckey(a,t){let i=0;while(i<CK.length-2&&t>CK[i+1])i++;const f=clamp((t-CK[i])/(CK[i+1]-CK[i]),0,1);return a[i]+(a[i+1]-a[i])*f*f*(3-2*f)}
function crawlPose(e,b,k){
  const h=b.h,s=e.s,t=k*CLIMB,uo=-(h+.6),uF=h+.25*s,ui=h+1.05;
  const u=ckey([uo,uo-.7,uo-.35,h*.7,uF,uF,uF,uF+.1,uF+.45,ui-.1,ui],t),th=ckey(CV.th,t);
  const p=winPos(b,u,0);e.x=p[0];e.z=p[1];e.y=b.fy+ckey(CV.y,t)*s;e.crawl=Math.max(.001,th/(Math.PI/2));e.g.rotation.x=th;
  e.clp=climbChannels(t);
  if(t>=.74&&!e.landed){e.landed=true;const q=winPos(b,uF+1*s,0);climbLand(e,q[0],b.fy,q[1])}
}
function climbChannels(t){const tw=t>.82&&t<1.15?Math.sin(t*38)*.12*(1.15-t)*3:0;   // twitch while lying
  return{lean:ckey(CV.lean,t),hip:ckey(CV.hip,t),knee:ckey(CV.knee,t),sh:ckey(CV.sh,t),el:ckey(CV.el,t),th:ckey(CV.th,t),tw,t}}
function climbLand(e,x,y,z){puff(new THREE.Vector3(x,y+.15,z),0xbfb3a1,12,4);sfx('fall',{x,z,y,v:1.2})}
function crawlLimbs(e,c){
  if(e.clp&&e.knees){const q=e.clp;if(e.shd)e.shd.visible=q.t>2.1;
    e.body.rotation.x=q.lean;e.body.rotation.z=0;
    e.legs[0].rotation.x=q.hip+q.tw;e.legs[1].rotation.x=q.hip*.9-q.tw+(q.t>1.4&&q.t<1.9?.35:0);  // one knee comes under first
    e.knees[0].rotation.x=q.knee;e.knees[1].rotation.x=q.knee*.92;
    e.arms[0].rotation.x=q.sh-q.tw;e.arms[1].rotation.x=q.sh+q.tw*.8;
    const spl=q.t>.7&&q.t<1.3?.35:0;e.arms[0].rotation.z=-.08-spl;e.arms[1].rotation.z=.08+spl;      // arms splay on impact
    e.elbows[0].rotation.x=q.el;e.elbows[1].rotation.x=q.el*.9;return}
  const t=performance.now()/1000;e.arms[0].rotation.x=-1.4-1.55*c+Math.sin(t*9)*.25*c;e.arms[1].rotation.x=-1.4-1.55*c-Math.sin(t*9)*.25*c;if(e.shd)e.shd.visible=c<.05;
  e.legs[0].rotation.x=Math.sin(t*9)*.25*c;e.legs[1].rotation.x=-Math.sin(t*9)*.25*c}
function climbDone(e){e.clp=null;e.landed=false;if(e.knees){e.knees.forEach((k,i)=>k.rotation.x=e.knee0[i]);e.elbows.forEach((k,i)=>k.rotation.x=e.elbow0[i]);e.arms[0].rotation.z=-.08;e.arms[1].rotation.z=.08}if(e.shd)e.shd.visible=true}
function windowThink(e,dt,d,dx,dz){
  const b=e.bar,faceIn=Math.atan2(b.nx,b.nz);
  if(e.wph==='climb'){e.climbT+=dt/winTime(e);const k=Math.min(1,e.climbT);crawlPose(e,b,k);e.g.rotation.y=faceIn;
    if(k>=1){e.bar=null;e.wph=null;e.y=b.fy;e.crawl=0;e.g.rotation.x=0;e.state='hunt';climbDone(e)}return[0,0,faceIn,0]}
  // one zombie works the window; the next can step up once the climber's legs are clear
  const busy=enemies.some(o=>o!==e&&o.bar===b&&(o.wph==='tear'||(o.wph==='climb'&&o.climbT<winClear(o))));
  if(e.wph!=='tear'){
    const q=enemies.filter(o=>o.bar===b&&o.wph==='approach').sort((p,r)=>p.id-r.id),i=q.indexOf(e);
    let tx,tz;
    if(!busy&&i===0){tx=b.ox;tz=b.oz}else{const sl=SLOTS[Math.min(SLOTS.length-1,busy?i:i-1)];[tx,tz]=winPos(b,-(b.h+sl[1]),sl[0])}
    const wx=tx-e.x,wz=tz-e.z,dw=Math.hypot(wx,wz);
    if(dw>.25)return[wx/dw,wz/dw,Math.atan2(wx,wz),.9];
    if(!busy&&i===0){e.wph='tear';e.tearT=b.boards>0?.7:0}return[0,0,faceIn,0]}
  e.x+=(b.ox-e.x)*Math.min(1,dt*8);e.z+=(b.oz-e.z)*Math.min(1,dt*8);e.y=b.fy;
  const reach=.8*e.s+1.1;
  if(b.boards>0&&d<reach+.3&&Math.abs(TP.y-e.y)<1.3){ // a player right at the window gets clawed through it
    if(e.atkT>0){e.atkT-=dt;if(e.atkT<=0){if(d<reach+.6)hurtTarget(e.boss?40:e.tough?42:e.runner?10:14,e.x,e.z,!!e.boss);e.atkCd=rr(.9,1.2)}}
    else{e.atkCd-=dt;if(e.atkCd<=0)e.atkT=.4}
    return[0,0,Math.atan2(dx,dz),0]}
  e.atkT=Math.max(0,e.atkT-dt);e.tearT-=dt;
  if(e.tearT<=0&&b.boards>0){tearBoard(b);e.tearT=(e.tough?.7:e.runner?.85:1.15)*(e.stage>=3?.65:1);e.atkT=.3}
  if(b.boards<=0&&e.tearT<=0&&!enemies.some(o=>o!==e&&o.bar===b&&o.wph==='climb'&&o.climbT<winClear(o))){e.wph='climb';e.climbT=0;e.atkT=0;e.landed=false}
  return[0,0,faceIn,0];
}
function setZombieProps(on){
  if(on&&!zBuilt){buildZombieProps();for(const o of DOBJ)mergePile(o.grp)}   // [V36] start.js
  for(const o of zObjs){
    if(o.debris)o.open=false;
    o.grp.visible=on;
    if(o.box){const ib=boxes.includes(o.box);if(on&&!ib)boxes.push(o.box);if(!on&&ib)boxes.splice(boxes.indexOf(o.box),1)}
    if(o.hit){const is=shootables.includes(o.hit);if(on&&!is)shootables.push(o.hit);if(!on&&is)shootables.splice(shootables.indexOf(o.hit),1)}
  }
  buildNav();
}
// [V53] no buying or using things through a wall: is a full-height wall between the player and this spot?
function wallBetween(it){
  const y=it.y||0,x1=P.x,z1=P.z,dx=it.x-x1,dz=it.z-z1;
  for(const b of boxes){if(b.see||b.y0>y+.6||b.y1<y+3||Math.abs(it.x-b.x)<b.hx+.1&&Math.abs(it.z-b.z)<b.hz+.1)continue;let t0=0,t1=1;
    for(const[o,d,c,h]of[[x1,dx,b.x,b.hx],[z1,dz,b.z,b.hz]]){if(Math.abs(d)<1e-9){if(Math.abs(o-c)>h)t1=-1}else{const p=(c-h-o)/d,q=(c+h-o)/d;t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q))}}
    if(t0<=t1)return true}
  return false;
}
/* [Z49] buying a gun takes two presses: interacts with ask() true wait for a second press within 3 s (a held key does not count) */
let sure=null;
const sureKey=it=>it.label()+'|'+it.cost(),isSure=it=>!!sure&&sure.it===it&&sure.k===sureKey(it)&&performance.now()-sure.t<3000;
function updateInteract(){
  let best=null,bd=1e9;
  if(mode==='zombie'&&state==='play')for(const it of interacts){if(!it.can())continue;const d=Math.hypot(P.x-it.x,P.z-it.z);if(d<it.r&&d<bd&&Math.abs(P.y-(it.y||0))<1.8&&!(it.door||it.bar)&&wallBetween(it))continue;if(d<it.r&&d<bd&&Math.abs(P.y-(it.y||0))<1.8){bd=d;best=it}}
  curInteract=best;const el=$('prompt');if(sure&&sure.it!==best)sure=null;
  if(best){const off=best.power&&!POWER,c=off?0:best.cost(),t=off?'The power needs to be turned on':'['+(pad.on?padName('KeyE'):touch.on?'Use':keyName(SET.binds.KeyE||'KeyE'))+']  '+(isSure(best)?'Press again to confirm: ':'')+best.label()+(c>0?'   $'+c:'');if(el.textContent!==t)el.textContent=t;el.classList.toggle('poor',cash<c);el.style.display='block'}
  else if(el.style.display!=='none')el.style.display='none';
}
function useInteract(rep){
  if(state!=='play'||nearDown||P.dead||P.down||P.koT>0)return;if(!curInteract){if(touch.on&&!pad.on&&!rep)toggleFlashlight();return}if(curInteract.power&&!POWER){sfx('deny',{ui:true,j:0});return}const c=curInteract.cost();
  if(cash>=c){if(curInteract.ask&&curInteract.ask()){if(rep)return;if(!isSure(curInteract)){sure={it:curInteract,k:sureKey(curInteract),t:performance.now()};sfx('ui_tick',{ui:true,j:0});return}}
    sure=null;if(curInteract.use()===false)return;cash-=c;if(c>0)sfx('cash',{ui:true});hud()}else{sfx('deny',{ui:true,j:0});popup('Not enough cash','#ff8fab')}
}
const PU=[{id:'ammo',name:'MAX AMMO',col:0x4dabf7,css:'#74c0fc',t:'A'},{id:'insta',name:'INSTA-KILL',col:0xff3b3b,css:'#ff5d73',t:'K'},{id:'dbl',name:'DOUBLE POINTS',col:0xffd166,css:'#ffd166',t:'2x'},{id:'nuke',name:'NUKE',col:0x06d6a0,css:'#06d6a0',t:'N'},{id:'carp',name:'CARPENTER',col:0xb07d4f,css:'#e0a96d',t:'C'},{id:'sale',name:'BOX SALE',col:0xb197fc,css:'#b197fc',t:'$'}];
const puTex={};
function maybeDrop(x,z,y=0){
  if(drops.length>=2||Math.random()>.045)return;spawnDrop(pick(PU.filter(p=>p.id!=='sale'||ZB&&ZB.site>=0)),x,z,y,++NID);
}
function spawnDrop(p,x,z,y,id){
  if(!puTex[p.id])puTex[p.id]=signTex(64,64,(c)=>{c.fillStyle=p.css;c.fillRect(0,0,64,64);c.fillStyle='#22223b';c.font='bold 34px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(p.t,32,35)});
  const g=new THREE.Group(),core=outlined(new THREE.Mesh(new THREE.BoxGeometry(.6,.6,.12),new THREE.MeshBasicMaterial({map:puTex[p.id]})),.08);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(.7,12,10),new THREE.MeshBasicMaterial({color:p.col,transparent:true,opacity:.28,depthWrite:false}));
  g.add(core,glow);g.position.set(x,y+1,z);scene.add(g);drops.push({g,p,x,z,y,t:0,id});
}
function updateDrops(dt){
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;d.g.rotation.y+=dt*2.5;d.g.position.y=d.y+1+Math.sin(d.t*3)*.15;d.g.visible=d.t<14||Math.sin(d.t*22)>0;
    if(!d.req&&!P.dead&&Math.hypot(d.x-P.x,d.z-P.z)<1.6&&Math.abs(d.y-P.y)<1.5){if(!NET){scene.remove(d.g);drops.splice(i,1);collectPU(d.p)}else if(NET.host)hostPickup(d.id);else{d.req=1;netSend({t:'pu',id:d.id})}}else if(d.t>20&&(!NET||NET.host)){scene.remove(d.g);drops.splice(i,1)}}
}
function collectPU(p){
  callout(p.name+'!',p.css);sfx('page',{ui:true});announce(p.id,p.id==='nuke'?.7:.35);[0,3,7,12].forEach((n,i)=>sfx('m_pizz2',{ui:true,d:.05+i*.08,r:Math.pow(2,n/12),j:0,v:1.2,gap:0}));if(p.id==='carp')for(let i=0;i<5;i++)sfx('board_fix',{d:.4+i*.17});
  if(p.id==='ammo'){for(let i=0;i<WEAPONS.length;i++)if(owned[i]){reserve[i]=resMax(i);ammoW[i]=magOf(i)}ammo=magOf(cw);reloading=false;P.gren=4;if(P.mkOwn)P.monk=MONKS}
  else if(p.id==='insta')pu.insta=15;else if(p.id==='dbl')pu.dbl=20;else if(p.id==='sale')pu.sale=30;else if(p.id==='carp'){for(const b of BARS)setBoards(b,6);cash+=200}
  else if(p.id==='nuke'){if(!NET||NET.host)for(const e of enemies.slice())if(e.boss)e.hp=Math.max(1,e.hp-e.maxHp*.2);else killEnemy(e,'nuke');award(400,null,null,false);shake=1;sfx('boom',{r:.75});sfx('thunder',{d:.2,r:.8});const v=$('vig');v.style.background='rgba(255,255,255,.8)';v.classList.add('on');setTimeout(()=>{v.classList.remove('on');v.style.background=''},120)}
  hud();
}

/* ---------- [Z21-Z24] late-game systems: tougher rounds, special zombies, boss, mystery box, upgrades, escape ---------- */
const LATE=15;                                                   // from this round headshots and explosions stop being instant kills
const BUILD_CAP=10,boardPay=()=>CLS.has('builder')?75:50;let paidBoards=0;                             // boards that pay cash, per player per round
const nPlayers=()=>NET&&NET.coop?1+[...rps.values()].filter(r=>r.lt).length:1;
function zCount(w){const ease=1-.33*Math.max(0,(10-w)/9);   // fewer in the early rounds: a third less in round 1, back to full by round 10
  return Math.min(120,Math.round((w<=13?6+w*3:45+(w-13)*2.5)*ease*(1+.35*(nPlayers()-1))))}
const zHurt=n=>Math.round(n*clamp(1+(wave-12)*.03,1,1.75));
const upg=[],UPCOST=[5000,10000,15000],UPDMG=[1,2,3.5,6],UPCOL=[0,0x3a1466,0x0b4a5c,0x6b3a00];
const dmgOf=i=>WEAPONS[i].dmg*UPDMG[upg[i]||0];
const resMax=i=>Math.round(RESMAX[i]*(upg[i]?1.5:1)*(perksOwned.pockets?1.5:1)*(CLS.flaw('athlete')?.75:1));
const gunName=i=>upg[i]?UPL[i].n+['','',' II',' III'][upg[i]]:WEAPONS[i].name;                       // [W8] upgraded guns have names of their own (arsenal.js)
function tintGun(i){guns[i].traverse(o=>{if(!o.isMesh||!o.material.emissive)return;if(!o.userData.m0)o.userData.m0=o.material;const t=upg[i]||0;
  if(!t){o.material=o.userData.m0;return}o.material=o.userData.m0.clone();o.material.emissive.setHex(UPCOL[t])})}
function giveGun(i){const fresh=!owned[i];reserve[i]=resMax(i);if(i===cw)ammo=magOf(i);else ammoW[i]=magOf(i);if(i===cw)reloading=false;if(fresh)takeGun(i);callout(gunName(i).toUpperCase()+'!','#ffd166');hud()}

/* zapper bolts */
const zapGeo=new THREE.SphereGeometry(.13,12,10),zapM=new THREE.MeshBasicMaterial({color:0x5dff9a,fog:false});
function spawnZap(pos,v,k,vis){const g=new THREE.Group();g.add(new THREE.Mesh(zapGeo,zapM));const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x5dff9a,fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(1.1);g.add(s);
  g.position.copy(pos);scene.add(g);arrows.push({m:g,v,dmg:0,life:2.2,vis,zap:true,k});return arrows[arrows.length-1]}
function fireZap(){
  const W=WEAPONS[cw];if(P.dead||state!=='play'||reloading||cd>0||swapT>0)return;if(ammo<=0){reload();return}
  ammo--;cd=W.rate*MOD.rate;recoil=W.kick;flash=.06;sfx('g_zap');
  const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion),pos=camera.position.clone().addScaledVector(dir,.6);pos.y-=.08;const v=dir.multiplyScalar(48);
  spawnZap(pos,v.clone(),UPDMG[upg[cw]||0]*MOD.dmg).eye=camera.position.clone();if(NET)netSend({t:'pj',k:2,p:[R1(pos.x),R1(pos.y),R1(pos.z)],v:[R1(v.x),R1(v.y),R1(v.z)]});
  if(ammo===0)reload();else hud();
}

/* acid, slams and bloater bursts: everyone simulates them, and each player only ever hurts themselves */
const acids=[],puddles=[],slams=[];
/* [Z48] boomer: a bloater near its target swells (e.fuse 0 to 1), blows itself up and leaves poison gas. Everyone simulates the cloud and only hurts themselves */
const gases=[],GAS_R=3,GAS_T=8,FUSE_T=1.3,gasM=new THREE.MeshBasicMaterial({color:0x8be02a,transparent:true,opacity:.2,depthWrite:false});
function lightFuse(e){sfx('bloat',{x:e.x,z:e.z,y:e.y,v:1.6,r:1.35})}
function startGas(x,y,z){const q={x,y,z,t:GAS_T,hit:.4,m:null};
  if(typeof VFX!=='undefined'&&VFX.gas)VFX.gas(x,y,z,GAS_R,GAS_T);                        // visuals.js draws it; the discs below are a fallback
  else{q.m=new THREE.Group();for(const[dx,dz,r]of[[0,0,1],[.5,.3,.7],[-.4,-.5,.65]]){const b=new THREE.Mesh(new THREE.SphereGeometry(GAS_R*r,14,10),gasM);b.scale.y=.45;b.position.set(dx*GAS_R*.6,.6,dz*GAS_R*.6);q.m.add(b)}q.m.position.set(x,y,z);scene.add(q.m)}
  gases.push(q);sfx('sizzle',{x,z,y,v:1.4})}
const acidM=new THREE.MeshBasicMaterial({color:0xa6ff3d,fog:false}),pudM=new THREE.MeshBasicMaterial({color:0x8be02a,transparent:true,opacity:.55,depthWrite:false}),slamM=new THREE.MeshBasicMaterial({color:0xff3b3b,transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide});
function spitAcid(a,b){const m=new THREE.Mesh(zapGeo,acidM);m.scale.setScalar(1.3);m.position.set(a[0],a[1],a[2]);scene.add(m);acids.push({m,a,b,t:0,T:clamp(Math.hypot(b[0]-a[0],b[2]-a[2])/11,.45,1.3)});if(typeof VFX!=='undefined'&&VFX.gas)VFX.gas(a[0],a[1],a[2],.6,.6,'mouth');sfx('spit',{x:a[0],z:a[2],y:a[1]-1.7})}
function shielded(n){return perksOwned.shield?n*.5:n}
function startSlam(x,y,z,id,T=.9){const R=id?MG.r:6,m=new THREE.Mesh(new THREE.RingGeometry(.94,1,40),slamM.clone()),f=new THREE.Mesh(new THREE.CircleGeometry(1,40),slamM.clone());f.material.opacity=.18;
  for(const q of[m,f]){q.rotation.x=-Math.PI/2;q.position.set(x,y+.05,z);q.scale.setScalar(R);scene.add(q)}slams.push({m,f,x,y,z,t:0,R,T,id:id||0});sfx('slam_up',{x,z,y,j:0})}   // id: the mega that is in the air, whose death calls it off
function bloatPop(e){const x=e.x,z=e.z,y=e.y;puff(new THREE.Vector3(x,y+1.1,z),0xa6ff3d,26,8);puff(new THREE.Vector3(x,y+1.1,z),0x6a994e,14,6);sfx('pop_guts',{x,z,y});
  const d=Math.hypot(P.x-x,P.z-z);if(d<3.4&&Math.abs(P.y-y)<1.8)damage(Math.round(shielded(30*(1-d/5))),x,z);
  if(!NET||NET.host)pendingBooms.push({bl:[x,y,z],t:.12})}
function updateHazards(dt){
  for(let i=gases.length-1;i>=0;i--){const q=gases[i];q.t-=dt;q.hit-=dt;
    if(q.hit<=0&&Math.hypot(P.x-q.x,P.z-q.z)<GAS_R&&P.y-q.y<1.8&&q.y-P.y<1){q.hit=.5;damage(4,q.x,q.z)}
    if(q.t<=0){if(q.m)scene.remove(q.m);gases.splice(i,1)}}
  for(let i=acids.length-1;i>=0;i--){const q=acids[i];q.t+=dt;const k=Math.min(1,q.t/q.T);
    q.m.position.set(q.a[0]+(q.b[0]-q.a[0])*k,q.a[1]+(q.b[1]-q.a[1])*k+Math.sin(k*Math.PI)*1.6,q.a[2]+(q.b[2]-q.a[2])*k);
    if(k>=1){scene.remove(q.m);acids.splice(i,1);const[x,y,z]=q.b;puff(new THREE.Vector3(x,y+.2,z),0xa6ff3d,12,4);sfx('splat',{x,z,y});sfx('sizzle',{x,z,y,d:.1});
      const m=new THREE.Mesh(new THREE.CircleGeometry(1.4,20),pudM.clone());m.rotation.x=-Math.PI/2;m.position.set(x,y+.03,z);scene.add(m);puddles.push({m,x,y,z,t:4,hit:.5});if(typeof VFX!=='undefined'&&VFX.gas)VFX.gas(x,y,z,1.4,4,'spit');
      if(Math.hypot(P.x-x,P.z-z)<1.6&&Math.abs(P.y-y)<1.5){damage(zHurt(12),x,z);P.slowT=1.2}}}
  for(let i=puddles.length-1;i>=0;i--){const q=puddles[i];q.t-=dt;q.m.material.opacity=.55*Math.min(1,q.t);q.hit-=dt;
    if(q.hit<=0&&Math.hypot(P.x-q.x,P.z-q.z)<1.4&&Math.abs(P.y-q.y)<.5){q.hit=.5;damage(5,q.x,q.z);P.slowT=.6}
    if(q.t<=0){scene.remove(q.m);puddles.splice(i,1)}}
  for(let i=slams.length-1;i>=0;i--){const q=slams[i];q.t+=dt;if(q.id&&!q.hit&&!enemyById(q.id)){scene.remove(q.m,q.f);slams.splice(i,1);continue}
    if(q.t<q.T){q.m.material.opacity=.35+.5*Math.abs(Math.sin(q.t*16));continue}
    if(!q.hit){q.hit=true;sfx('slam',{x:q.x,z:q.z,y:q.y});const d=Math.hypot(P.x-q.x,P.z-q.z);shake=Math.max(shake,clamp(1.1-d/16,0,1));puff(new THREE.Vector3(q.x,q.y+.2,q.z),0xbfb3a1,24,9);if(q.id){scorchMark(q.x,q.y,q.z,2.3);for(let a=0;a<6;a++)puff(new THREE.Vector3(q.x+Math.cos(a*1.05)*2.2,q.y+.15,q.z+Math.sin(a*1.05)*2.2),0xbfb3a1,5,4)}
      if(d<q.R&&Math.abs(P.y-q.y)<1.5&&!P.air){damage(Math.round(shielded(q.id?Math.min(70,zHurt(55-20*d/q.R)):40)),q.x,q.z);P.slowT=1.4}}   // jump to dodge it
    const k=(q.t-q.T)/.35;q.m.scale.setScalar(q.R+k*q.R*.5);q.m.material.opacity=Math.max(0,.7*(1-k));q.f.visible=false;if(k>=1){scene.remove(q.m,q.f);slams.splice(i,1)}}
}
function clearHazards(){for(const q of gases)if(q.m)scene.remove(q.m);gases.length=0;for(const q of acids)scene.remove(q.m);for(const q of puddles)scene.remove(q.m);for(const q of slams)scene.remove(q.m,q.f);acids.length=puddles.length=slams.length=0}

/* boss */
let bossDue=false;
const theBoss=()=>enemies.find(e=>e.boss);
function bossHud(){const b=mode==='zombie'?theBoss():null,el=$('boss');if(!b){if(el.style.display!=='none'){el.style.display='none';$('pups').style.top='96px'}return}
  el.style.display='block';$('pups').style.top='136px';$('bossfill').style.width=clamp(b.hp/b.maxHp,0,1)*100+'%'}
function bossDown(e){cash+=1500;popup('BOSS BOUNTY +$1500','#ffd166');setTimeout(()=>callout('THE FOREMAN IS DOWN!','#ffd166'),250);shake=1;sfx('boss',{v:1.2,r:.8});sfx('slam',{d:.6});sfx('sting_round',{ui:true,d:.8,j:0});
  if(!NET||NET.host){spawnDrop(PU[0],e.x,e.z,e.y,++NID);const n=snapWalk(e.x+2,e.z,e.y);if(n!==null)spawnDrop(PU[2],cellX(n%GN),cellZ(n%GN),SY[n],++NID)}}

/* mystery box, upgrade bench, radio, parts, extraction point */
const SITES=SCHOOL?SCHOOL.SITES:MAP==='mall'?{
  box:[['Food Court',-3.5,-5.75,0,0],['Loading Dock',42.5,-19.75,0,0],['Department Store',-8,29.35,Math.PI,0],['Parking Garage',51,-23.3,0,BASE],['North Shops',-11,-23.3,0,LOFT],['Cinema',-12,15.05,Math.PI,LOFT]],
  bench:[58.5,29.3,Math.PI,0],radio:[15,-9.2,0,0],exit:['Loading Dock',52,-7,0],
  parts:[['Food Court',-16,8,0],['Department Store',0,22,0],['Parking Garage',62,16,BASE],['Loading Dock',50,12,0],['North Shops',-20,-14,LOFT],['Cinema',-5,10,LOFT]]}:{
  box:[['Storage Room',-17.25,-5.5,-Math.PI/2,0],['Back Room',-15.5,21.25,0,0],['Sewers',30.25,17.5,Math.PI,BASE],['Offices',22.9,-17,-Math.PI/2,0],['The Loft',18,-23.3,0,LOFT],['Basement',-2,4.7,0,BASE],['The Yard',48,-18.6,0,0]],
  bench:[69.2,10,-Math.PI/2,0],radio:[7.5,-13.1,0,0],exit:['The Yard',50,12,0],
  parts:[['Offices',-20,-17,0],['Storage Room',-14,-1,0],['Back Room',-19,19,0],['The Loft',-17,20,LOFT],['Basement',15,22,BASE],['The Yard',62,-10,0]]};
let ZB=null,beamMat=null;
const obj={step:0,mask:0,t:0,picks:[0,2,4],hp:100,idle:0,who:[],vt:0,cand:[],votes:{},champ:''};      // step 0 find parts, 1 use the radio, 2 hold out, 3 get to the exit, 4 done
const PART=['Antenna','Battery','Circuit board'],HOLD=90,partsGot=()=>[0,1,2].filter(i=>obj.mask>>i&1).length,CAGE=1500;     // obj.mask bits: 1 antenna, 2 battery, 4 board, 8 board cage open
/* [Z57] quest catches: antenna upstairs, the battery drains if its carrier goes down, the board is locked in a paid cage; zombies chew the radio during the hold out */
function radioFor(e){return obj.step===2&&obj.hp>0&&obj.rt&&e.zombie&&!e.boss&&e.id%2===0&&Math.hypot(obj.rt.x-e.x,obj.rt.z-e.z)<30?obj.rt:null}
function lightBeam(col,h=5,r=.35){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.position.y=h/2;return m}
function solidProp(grp,x,z,y,w,h,d,ry){const t=Math.abs(Math.sin(ry))>.5,o={grp,box:{x,z,hx:(t?d:w)/2,hz:(t?w:d)/2,y0:y,y1:y+h},hit:new THREE.Mesh(new THREE.BoxGeometry(t?d:w,h,t?w:d),hitMat)};o.hit.position.set(x,y+h/2,z);scene.add(o.hit);zObjs.push(o);return o}
function sign3(txt,sub,bg,fg){return signTex(256,96,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.font='bold 26px Fredoka, sans-serif';g.fillText(txt,W/2,42,W-20);g.font='bold 22px Fredoka, sans-serif';g.fillText(sub,W/2,76,W-20)})}
const face3=(tex,w,h,x,y,z,par)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);par.add(m);return m};
const iconTex={};
function gunTex(i){return iconTex[i]||(iconTex[i]=signTex(256,150,(g,w,h)=>{g.fillStyle='#1a1b33';g.fillRect(0,0,w,h);g.strokeStyle='#5ee7ff';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);g.save();g.translate(48,12);g.scale(2.5,2.5);g.strokeStyle='#fff';g.lineWidth=1.4;g.fillStyle='rgba(255,255,255,.2)';
  for(const m of(i===MONK_I?MONK_ICON:ICONS[i]).match(/ d="[^"]+"/g)||[]){const p=new Path2D(m.slice(4,-1));g.fill(p);g.stroke(p)}g.restore();g.fillStyle='#ffd166';g.textAlign='center';g.font=FONT;g.fillText(boxName(i).toUpperCase(),w/2,132)}))}
/* what comes out of the mystery box: the real gun (or the toy monkey), floating and glowing. Blue while the box is still choosing, gold once it has stopped.
   The glow is a copy of the shape pushed outwards and drawn with added light, in two layers, and a soft round light behind it */
const BOXGUN=(()=>{const M={},U={uC:{value:new THREE.Color(0x35c8ff)}},GL=[.020,.052].map((w,k)=>{const m=new THREE.ShaderMaterial({uniforms:{uC:U.uC,uA:{value:k?.20:.55}},vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*'+w.toFixed(3)+';gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 uC;uniform float uA;void main(){gl_FragColor=vec4(uC,uA);}',side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});return m});
  let par=null,halo=null,turn=0;const o={i:0,
  make(i){const g=new THREE.Group(),ms=[];
    if(i===MONK_I){const m=ARS.toy().g;const b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),k=.62/Math.max(s.x,s.y,s.z);m.scale.multiplyScalar(k);m.position.copy(c).multiplyScalar(-k);g.add(m)}
    else{const w=GART.baked(i);if(w){const m=new THREE.Mesh(w.G,w.mat),k=Math.max(1,Math.min(1.75,.78/(w.size[0]*w.size[3])));m.scale.setScalar(k);m.position.z=-w.size[2]*w.size[3]*k/2;g.add(m)}
      else{const c=CARRY.model(i);if(!c)return null;const t=new THREE.Group();t.add(c);t.rotation.y=-Math.PI/2;t.updateMatrixWorld(true);const s=new THREE.Box3().setFromObject(t).getSize(new THREE.Vector3());t.scale.setScalar(Math.min(1.7,1.15/s.x,.55/s.y));g.add(t)}}
    g.traverse(m=>{if(m.isMesh&&!m.material.transparent&&m.visible&&m.material.side!==THREE.BackSide)ms.push(m)});for(const m of ms){m.castShadow=false;for(const gm of GL){const h=new THREE.Mesh(m.geometry,gm);h.renderOrder=3;m.add(h)}}
    return g},
  into(p){par=p;const t=signTex(128,128,(g,W)=>{const r=g.createRadialGradient(W/2,W/2,0,W/2,W/2,W/2);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.35,'rgba(255,255,255,.28)');r.addColorStop(1,'rgba(255,255,255,0)');g.clearRect(0,0,W,W);g.fillStyle=r;g.fillRect(0,0,W,W)});
    halo=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));halo.scale.set(1.9,1.2,1);halo.renderOrder=2;p.add(halo);for(const gm of GL){const d=new THREE.Mesh(new THREE.PlaneGeometry(.001,.001),gm);p.add(d)}},
  set(i,won){o.i=i;if(!M[i]){M[i]=o.make(i);if(M[i])par.add(M[i])}for(const k in M)if(M[k])M[k].visible=+k===i;U.uC.value.setHex(won?0xffb020:0x35c8ff);halo.material.color.setHex(won?0xffc04a:0x49cfff);if(won)turn=0},
  tick(dt){if(!ZB.st)return;const k=ZB.st===2?1:1-Math.pow(clamp(ZB.t/3,0,1),2),n=performance.now();turn+=dt;par.position.y=.75+.80*k+Math.sin(n/300)*.04;par.rotation.y=ZB.st===2?Math.sin(turn*.9)*.75:Math.sin(n/260)*.18;GL[0].uniforms.uA.value=.50+.14*Math.sin(n/190);halo.material.opacity=.75+.2*Math.sin(n/190)}};return o})();
const BOX_WAVE=3;
const boxCost=()=>pu.sale>0?750:levelInfo(xp).lv>=15?1200:1500;
function buildExtras(){
  { // mystery box: from round 3, no power needed, moves every round, always behind a door that is still shut
    const grp=new THREE.Group();const lid=new THREE.Group(),gold=new THREE.MeshBasicMaterial({color:0xffd75e,fog:false});lid.position.set(0,.92,-.42);
    for(const[n,to]of[['mb',grp],['ml',lid]]){const m=PROPS.mesh(n,6);m.castShadow=m.receiveShadow=true;to.add(m)}grp.add(new THREE.Mesh(PROPS.R.mq,gold));lid.add(new THREE.Mesh(PROPS.R.mk,gold));grp.add(lid);
    const beam=lightBeam(0xb197fc,4);grp.add(beam);
    const show=new THREE.Group();show.visible=false;grp.add(show);BOXGUN.into(show);scene.add(grp);
    const o=solidProp(grp,0,0,0,1.7,1,.85,0);
    ZB={grp,lid,show,o,site:-1,st:0,t:0,gun:0,it:{x:0,z:0,y:0,r:2.2,label:()=>ZB.st===2?'Take the '+boxName(ZB.gun)+(ZB.gun===MONK_I?'':swapNote(ZB.gun)):'Open the mystery box',cost:()=>ZB.st===2?0:boxCost(),can:()=>ZB.site>=0&&ZB.st!==1,use:useBox,ask:()=>ZB.st===0||ZB.gun!==MONK_I&&!!swapNote(ZB.gun)}};interacts.push(ZB.it)}
  { // upgrade bench
    const[x,z,ry,y]=SITES.bench,grp=new THREE.Group();grp.position.set(x,y,z);grp.rotation.y=ry;grp.add(deco(0,.5,0,2,1,.9,0x343a40,false));grp.add(deco(0,1.6,-.36,2,1.2,.14,0x495057,false));
    const c=new THREE.Mesh(new THREE.TorusGeometry(.3,.06,8,24),new THREE.MeshBasicMaterial({color:0xff922b,fog:false}));c.position.set(0,1.25,.05);c.rotation.x=Math.PI/2;grp.add(c);
    face3(sign3('OVERCLOCK BENCH','UPGRADES YOUR GUN','#ff922b','#22223b'),1.7,.62,0,1.75,-.27,grp);grp.add(lightBeam(0xff922b,4,.3));scene.add(grp);solidProp(grp,x,z,y,2,1.1,.9,ry);
    interacts.push({x:x+Math.sin(ry)*.9,z:z+Math.cos(ry)*.9,y,r:2.3,label:()=>upg[cw]?'Upgrade '+gunName(cw)+' (damage x'+UPDMG[upg[cw]+1]+', stronger effect)':'Turn the '+WEAPONS[cw].name+' into the '+UPL[cw].n+' ('+UPL[cw].d+', damage x'+UPDMG[1]+')',cost:()=>UPCOST[upg[cw]||0],can:()=>(upg[cw]||0)<3&&ZB.gunLock!==1,
      use:()=>{upg[cw]=(upg[cw]||0)+1;tintGun(cw);reserve[cw]=resMax(cw);ammo=magOf(cw);reloading=false;callout(gunName(cw).toUpperCase()+' UPGRADED!','#ff922b');sfx('wrench',{dry:true});sfx('bolt',{d:1.2});hud()}})
    interacts[interacts.length-1].power=1;}   /* [Z46] the bench needs power */
  if(!SHUTTLE){ // radio, its parts and the way out (the shuttle has the escape pod instead)
    const[x,z,ry,y]=SITES.radio,grp=new THREE.Group();grp.position.set(x,y,z);grp.rotation.y=ry;const J=(n,px=0,py=0,pz=0)=>{const m=PROPS.mesh('j-'+n,7);m.position.set(px,py,pz);return m},lit=new THREE.Mesh(PROPS.R['j-rl'],new THREE.MeshBasicMaterial({color:0x6b5a3a}));grp.add(J('ro'),lit);
    obj.fit=[J('pa',.4,1.41,-.12),J('pb_',0,.385,0),J('pc',-.27,1.44,-.04)];obj.fit.forEach(m=>{m.visible=false;grp.add(m)});obj.lit=lit;   // [V42] found parts are seen on the radio
    face3(sign3('RADIO','NEEDS 3 PARTS','#22223b','#b5e48c'),.56,.21,0,.7,.33,grp);scene.add(grp);solidProp(grp,x,z,y,1.4,1.4,.7,ry);
    interacts.push({x:x+Math.sin(ry)*.8,z:z+Math.cos(ry)*.8,y,r:2,label:()=>'Fix the radio and call for rescue',cost:()=>0,can:()=>obj.step===1,use:()=>objAct('radio')});interacts[interacts.length-1].power=1;   /* [Z56] the radio needs power */
    obj.rt={x:x+Math.sin(ry)*.8,z:z+Math.cos(ry)*.8,y,vx:0,vz:0,ND:new Int16Array(GN*NL).fill(-1)};
    interacts.push({x:obj.rt.x,z:obj.rt.z,y,r:2,label:()=>'Repair the radio',cost:()=>0,can:()=>obj.step===2&&obj.hp<60,use:()=>objAct('mend')})}
  if(!SHUTTLE)obj.g=[0,1,2].map(i=>{const g=new THREE.Group(),add=(geo,col,x,y,z,line=true)=>{const m=new THREE.Mesh(geo,toon(col));if(line)outlined(m,.08);m.position.set(x,y,z);g.add(m);return m},B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
    {const m=PROPS.mesh('j-'+['pa','pb_','pc'][i],7);m.position.y=i?0:-.38;if(i===2)m.rotation.x=.5;g.add(m)}
    const l=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),acidM);l.position.set(.16,.2,.1);g.add(l);const bm=lightBeam(0xb5e48c,2.6,.18);bm.position.y=.9;g.add(bm);scene.add(g);
    interacts.push({get x(){return g.position.x},get z(){return g.position.z},get y(){return g.position.y-.5},r:2,label:()=>'Pick up the '+PART[i].toLowerCase(),cost:()=>0,can:()=>obj.step===0&&!(obj.mask>>i&1)&&(i<2||!!(obj.mask&8)),use:()=>objAct('part',i)});return g});
  if(!SHUTTLE){ const c=new THREE.Group(),bar=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),toon(0x6c757d));m.position.set(x,y,z);c.add(m)};
    for(const x of[-.45,-.15,.15,.45])for(const z of[-.45,.45]){bar(.04,1,.04,x,0,z);bar(.04,1,.04,z,0,x)}for(const y of[-.5,.5]){for(const z of[-.45,.45]){bar(.94,.05,.05,0,y,z);bar(.05,.05,.94,z,y,0)}}scene.add(c);obj.cage=c;
    interacts.push({get x(){return c.position.x},get z(){return c.position.z},get y(){return c.position.y-.5},r:2,label:()=>'Unlock the circuit board cage',cost:()=>CAGE,can:()=>obj.step===0&&!(obj.mask&12),use:()=>objAct('cage')})}
  if(!SHUTTLE){const g=new THREE.Group(),n=snapWalk(SITES.exit[1],SITES.exit[2],SITES.exit[3]);g.position.set(cellX(n%GN),SY[n],cellZ(n%GN));const r=new THREE.Mesh(new THREE.CircleGeometry(2.4,30),new THREE.MeshBasicMaterial({color:0x06d6a0,transparent:true,opacity:.35,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(r,lightBeam(0x06d6a0,30,1.2));scene.add(g);g.visible=false;obj.exit=g;
    interacts.push({x:g.position.x,z:g.position.z,y:g.position.y,r:2.4,label:()=>'Escape and end the match',cost:()=>0,can:()=>obj.step===3,ask:()=>true,use:()=>objAct('exit')})}
}
function useBox(){
  if(ZB.st===2){if(ZB.gun===MONK_I)ARS.give();else giveGun(ZB.gun);ZB.st=0;ZB.t=0;ZB.show.visible=false;placeBox();return true}
  const free=WEAPONS.map((w,i)=>i).filter(i=>!owned[i]);const bag=[];for(const i of free.length?free:WEAPONS.map((w,i)=>i))for(let k=0;k<(i===7||i===11||WEAPONS[i].won?1:2);k++)bag.push(i);if((P.monk||0)<MONKS)bag.push(MONK_I,MONK_I);
  ZB.gun=pick(bag);ZB.st=1;ZB.t=3;ZB.sw=0;ZB.show.visible=true;sfx('a_creak',{v:9});sfx('drumroll',{ui:true,d:.5,j:0});return true}
// a spot counts once it can be walked to from where players start, through whatever doors are open
function boxReachable(b){const T={x:b[1]+Math.sin(b[3])*.9,z:b[2]+Math.cos(b[3])*.9,y:b[4],ND:new Int16Array(GN*NL).fill(-1)};computeField(T);const n=snapWalk(START[0],START[1],0);return n!==null&&T.ND[n]>=0}
// spots for a new box: behind a shut door, and one door away when there is such a spot, so that one purchase reaches it. All spots once no door hides one
function boxSpots(){
  const all=SITES.box.map((b,i)=>i),shut=all.filter(i=>!boxReachable(SITES.box[i])),one=new Set();
  if(!shut.length)return all;
  for(const a of new Set(DOBJ.filter(d=>!d.open).map(doorArea))){const ds=DOBJ.filter(d=>!d.open&&doorArea(d)===a&&boxes.includes(d.box));
    for(const d of ds){boxes.splice(boxes.indexOf(d.box),1);buildNav(d.box)}
    for(const i of shut)if(!one.has(i)&&boxReachable(SITES.box[i]))one.add(i);
    for(const d of ds){boxes.push(d.box);buildNav(d.box)}}
  return one.size?[...one]:shut}
// put the box at SITES.box[i], or take it off the map with i=-1
function boxShow(i){
  const o=ZB.o,ob={...o.box},had=ZB.site>=0,bi=boxes.indexOf(o.box),si=shootables.indexOf(o.hit),moved=i!==ZB.site;ZB.site=i;ZB.grp.visible=i>=0&&mode==='zombie';
  if(i<0){if(bi>=0)boxes.splice(bi,1);if(si>=0)shootables.splice(si,1);buildNav(ob);return}
  const s=SITES.box[i],[,x0,z0,ry,y]=s,x=x0+Math.sin(ry)*.22,z=z0+Math.cos(ry)*.22,t=Math.abs(Math.sin(ry))>.5;
  Object.assign(o.box,{x,z,hx:t?.425:.85,hz:t?.85:.425,y0:y,y1:y+1});o.hit.position.set(x,y+.5,z);o.hit.rotation.y=ry;o.hit.updateMatrixWorld();ZB.grp.position.set(x,y,z);ZB.grp.rotation.y=ry;
  if(bi<0)boxes.push(o.box);if(si<0)shootables.push(o.hit);
  ZB.it.x=x+Math.sin(ry)*.9;ZB.it.z=z+Math.cos(ry)*.9;ZB.it.y=y;buildNav(ob);buildNav(o.box);if(moved&&state==='play')popup('The mystery box '+(had?'moved: ':'appeared: ')+(s[5]||s[0]),'#b197fc')}
// host or solo picks the spot; co-op clients follow the host's snapshot (net.js)
function placeBox(reset){
  if(!ZB)return;if(reset){ZB.wave=-1;boxShow(-1)}
  if(wave<BOX_WAVE||mode!=='zombie'||(NET&&!NET.host)||ZB.st||(ZB.wave===wave&&ZB.site>=0))return;
  const spots=boxSpots(),other=spots.filter(i=>i!==ZB.site);
  ZB.wave=wave;boxShow(pick(other.length?other:spots))}
function boxSync(i){if(ZB&&!ZB.st&&i!==ZB.site&&(i<0||SITES.box[i]))boxShow(i)}
/* escape objective: the host owns it, everyone sees it through the snapshot */
function objAct(a,i){if(NET&&!NET.host)netSend({t:'ob',a,i});else objDo(a,i);return true}
function objDo(a,i,from){
  const by=from||(NET?NET.me:'');                                                        // host only: who asked
  if(a==='power'){setPower(true);return}
  if(a==='part'&&i<3&&obj.step===0&&!(obj.mask>>i&1)&&(i<2||obj.mask&8)){obj.who[i]=by;obj.who.last=by;const m=obj.mask|(1<<i);objSet(m,(m&7)===7?1:0)}
  else if(a==='cage'&&obj.step===0){objSet(obj.mask|8,0)}
  else if(a==='drain'&&obj.step<2&&obj.mask&2&&obj.who[1]===by){objSet(obj.mask&~2,0)}
  else if(a==='mend'&&obj.step===2){obj.hp=100}
  else if(a==='vote'&&obj.vt>0&&obj.cand[i]){obj.votes[by]=i}
  else if(a==='radio'&&obj.step===1){obj.t=HOLD;obj.hp=100;obj.fitter=by;objSet(obj.mask,2)}
  else if(a==='exit'&&obj.step===3){objSet(obj.mask,4)}}
function objSet(mask,step){
  const pm=obj.mask,ps=obj.step;obj.mask=mask;obj.step=step;if(pm===mask&&ps===step)return;
  if(mask&~pm&7){callout('RADIO PART '+partsGot()+' / 3','#b5e48c');sfx('bolt',{ui:true});sfx('m_bell',{ui:true,r:2,j:0})}
  if(pm&~mask&2){callout('THE BATTERY DRAINED! IT IS BACK WHERE YOU FOUND IT','#ff5d73');sfx('deny',{ui:true,j:0})}
  if(mask&~pm&8){popup('The cage is open','#b5e48c');sfx('wrench',{ui:true})}
  if(step!==ps){if(step===2){callout('HOLD OUT FOR RESCUE!','#ff922b');sfx('sting_boss',{ui:true,j:0})}if(step===3){obj.rev=true;callout('RESCUE IS HERE! ESCAPE OR STAY','#06d6a0');popup('Everyone gets one self-revive','#b5e48c');sfx('sting_round',{ui:true,j:0})}if(step===4)objWin()}
  objShow()}
function objShow(){if(!obj.g)return;const z=mode==='zombie';obj.g.forEach((g,i)=>{const s=SITES.parts[obj.picks[i]],n=snapWalk(s[1],s[2],s[3]);if(n!==null)g.position.set(cellX(n%GN),SY[n]+.5,cellZ(n%GN));g.visible=z&&obj.step===0&&!(obj.mask>>i&1)});if(obj.fit){obj.fit.forEach((m,i)=>m.visible=z&&!!(obj.step||obj.mask>>i&1));obj.lit.material.color.setHex(z&&obj.step>1?0xffc65c:0x6b5a3a)}if(obj.cage){obj.cage.position.copy(obj.g[2].position);obj.cage.visible=z&&obj.step===0&&!(obj.mask&12)}obj.exit.visible=z&&obj.step===3}
function objWin(){state='over';[0,4,7,12,16].forEach((n,i)=>sfx('m_pizz2',{ui:true,d:i*.13,r:Math.pow(2,n/12),j:0,v:1.4,gap:0}));if(document.pointerLockElement)document.exitPointerLock();const gain=Math.round(score/10)+wave*25+1500,before=levelInfo(xp).lv;addXp(gain);saveBest();const after=levelInfo(xp).lv;
  screen('over','You escaped!','Rescued on round '+wave+' with '+kills+' kills.<br>Score <b>'+score+'</b><br><b style="color:#2b8a3e">+'+gain+' XP</b> (includes a 1500 escape bonus)'+(after>before?' &middot; <b style="color:#ff5d73">LEVEL UP! Level '+after+'</b>':''));
  $('ov-keep').style.display=NET?'none':''}
/* [Z57] team vote: only when the parts were split in co-op. The host counts; the winner is kept in obj.champ for the class reward (classes.js) */
function voteStart(){
  if(!NET){obj.champ='solo';return}if(!NET.coop)return;
  const here=[NET.me,...rps.keys()],got=[...new Set(obj.who.slice(0,3))].filter(id=>here.includes(id));obj.cand=[];
  if(got.length<2){obj.champ=got[0]||(here.includes(obj.fitter)?obj.fitter:NET.me);return}      // one collector: the reward is theirs, no vote
  obj.cand=[NET.me,...rps.keys()].slice(0,8).map(id=>[id,obj.who.slice(0,3).filter(w=>w===id).length]);obj.votes={};obj.champ='';obj.vt=10}
const pName=id=>id===(NET&&NET.me)?'You':(rps.get(id)||{}).name||'Teammate';
function castVote(i){if(!(obj.vt>0)||obj.voted!==undefined||!obj.cand[i])return false;obj.voted=i;objAct('vote',i);return true}
function voteTick(dt,sim){
  if(obj.vt>0){obj.vt=Math.max(0,obj.vt-dt);
    if(sim){const n=[NET.me,...rps.keys()].length;if(obj.vt<=0||Object.keys(obj.votes).length>=n){const c=obj.cand.map(()=>0);for(const k in obj.votes)c[obj.votes[k]]++;const top=Math.max(...c),tied=obj.cand.filter((_,i)=>c[i]===top).map(x=>x[0]);
        obj.champ=tied.includes(obj.fitter)?obj.fitter:tied.includes(obj.who.last)?obj.who.last:tied[0];obj.vt=0}}}
  if(obj.champ&&obj.champ!==obj.said){obj.said=obj.champ;callout(!NET?'RESCUE REWARD EARNED':obj.cand.length?(obj.champ===NET.me?'YOU WIN':pName(obj.champ).toUpperCase()+' WINS')+' THE VOTE':(obj.champ===NET.me?'YOU GET':pName(obj.champ).toUpperCase()+' GETS')+' THE REWARD','#ffd166')}
  let el=$('vote');const open=obj.vt>0&&!!NET;if(!open){if(el)el.remove();if(!(obj.vt>0))obj.voted=undefined;return}
  const key=Math.ceil(obj.vt)+'|'+obj.voted+'|'+obj.cand.length;if(el&&el.dataset.k===key)return;
  if(!el){el=document.createElement('div');el.id='vote';el.style.cssText='position:absolute;right:20px;top:34%;background:#f4ecd8;color:#22223b;border:3px solid #22223b;border-radius:8px;padding:10px 14px;font-size:15px;pointer-events:auto;z-index:5';$('hud').appendChild(el)}
  el.dataset.k=key;const head=document.createElement('b');head.textContent='Who gets the extra reward? '+Math.ceil(obj.vt)+'s';
  el.replaceChildren(head,...obj.cand.map(([id,parts],i)=>{const r=document.createElement('div');r.textContent=(i+1)+'.  '+pName(id)+' ('+parts+(parts===1?' part)':' parts)')+(obj.voted===i?'  \u2713':'');r.style.cssText='cursor:pointer;margin-top:4px';r.addEventListener('pointerdown',()=>castVote(i));return r}))}
let objKey='';
function updateObj(dt,sim){
  if(SHUTTLE)SHUTTLE.tick(dt,sim);
  if(mode!=='zombie'){if(objKey){objKey='';$('objective').textContent=''}return}
  if(!SHUTTLE&&sim&&obj.step===2&&wave>0){const T=obj.rt,near=r=>Math.hypot(r.x-T.x,r.z-T.z)<8&&Math.abs(r.y-T.y)<2.5;
    const chew=enemies.filter(e=>e.zombie&&Math.hypot(e.x-T.x,e.z-T.z)<2.6&&Math.abs(e.y-T.y)<1.5).length;obj.hp=Math.max(0,obj.hp-Math.min(chew,4)*3*dt);
    obj.idle=obj.hp<=0?1:(!P.down&&!P.dead&&near(P))||(NET&&[...rps.values()].some(r=>!r.down&&!r.dead&&r.lt&&near(r)))?0:2;   // the clock only runs with the radio working and someone near it
    if(!obj.idle)obj.t-=dt;if(!waveDone&&enemies.length+toSpawn<14){toSpawn+=4;waveTotal+=4}if(obj.t<=0){objSet(obj.mask,3);voteStart()}}
  else if(!sim&&obj.step===2&&!obj.idle)obj.t=Math.max(0,obj.t-dt);
  if(sim&&NET&&obj.step<2&&obj.who[1]&&obj.who[1]!==NET.me&&!rps.has(obj.who[1]))objDo('drain',0,obj.who[1]);
  if(obj.step===2&&obj.hp<=0){if(!obj.broke){obj.broke=true;callout('RADIO DAMAGED! REPAIR IT','#ff5d73');sfx('deny',{ui:true,j:0})}}else obj.broke=false;
  voteTick(dt,sim);
  if(obj.g){for(const g of obj.g)g.rotation.y+=dt*1.6}
  const t=SHUTTLE?PODQ.task():obj.step===0?'Escape: find radio parts '+partsGot()+'/3':obj.step===1?'Escape: fix the radio '+(SITES.radioAt||(MAP==='mall'?'in Center Court':'on the Warehouse Floor')):obj.step===2?(obj.hp<=0?'Radio damaged! Repair it ('+Math.ceil(obj.t)+'s left)':(obj.idle===2?'Get back to the radio: ':'Hold out: ')+Math.ceil(obj.t)+'s, radio '+Math.ceil(obj.hp)+'%'):obj.step===3?'Escape at the green light ('+SITES.exit[0]+'), or stay and keep playing':'';
  const pw='Turn on the power',all=obj.step+'|'+obj.mask+'|'+t+'|'+POWER+'|'+obj.rev;          // [Z53] tasks: finished ones stay, crossed out; the power has its own line
  if(all!==objKey){objKey=all;const el=$('objective'),line=(text,done)=>{const n=document.createElement(done?'s':'span');n.textContent=text;n.style.cssText='display:block'+(done?';opacity:.65;text-decoration-thickness:2px':'');return n};
    const past=(SHUTTLE?PODQ.past():['Escape: find radio parts 3/3','Escape: fix the radio','Escape: hold out for rescue'].slice(0,Math.min(obj.step,3))).map(x=>line(x,true));
    const now=line(t,obj.step>3);
    if(obj.step===0&&!SHUTTLE){now.append(' (');[0,1,2].forEach(i=>{const n=document.createElement(obj.mask>>i&1?'s':'span');n.textContent=PART[i]+': '+SITES.parts[obj.picks[i]][0]+(i===2&&!(obj.mask&12)?' (locked)':'');if(obj.mask>>i&1)n.style.cssText='opacity:.65;text-decoration-thickness:2px';now.append(i?', ':'',n)});now.append(')')}   // [Z55] each part crosses off as it is found
    el.replaceChildren(...past,now,line(pw,POWER),...(obj.rev?[line('Self-revive ready')]:[]))}
  // mystery box
  if(ZB){if(ZB.st===1){ZB.t-=dt;ZB.sw-=dt;if(ZB.sw<=0){ZB.sw=.09+(3-ZB.t)*.06;BOXGUN.set((BOXGUN.i+1+Math.floor(Math.random()*(WEAPONS.length-1)))%WEAPONS.length);sfx('tick',{x:ZB.o.box.x,z:ZB.o.box.z,v:1.3})}if(ZB.t<=0){ZB.st=2;ZB.t=10;BOXGUN.set(ZB.gun,true);sfx('stamp',{x:ZB.o.box.x,z:ZB.o.box.z,v:1.5});sfx('m_pizz2',{ui:true,j:0});sfx('m_pizz2',{ui:true,d:.1,r:1.5,j:0})}}
    else if(ZB.st===2){ZB.t-=dt;if(ZB.t<=0){ZB.st=0;ZB.show.visible=false;placeBox()}}
    const w=ZB.st?-1.5:0;ZB.lid.rotation.x+=(w-ZB.lid.rotation.x)*Math.min(1,dt*8);BOXGUN.tick(dt)}
}
function resetExtras(){
  upg.length=0;for(let i=0;i<guns.length;i++)tintGun(i);paidBoards=0;bossDue=false;POWER=false;showPower();clearHazards();obj.step=0;obj.mask=0;obj.t=0;obj.sent=false;obj.rev=false;obj.hp=100;obj.idle=0;obj.who=[];obj.fitter='';obj.vt=0;obj.cand=[];obj.champ=obj.said='';
  const a=[0,1,2,3,4,5],take=list=>a.splice(a.indexOf(list[Math.floor(Math.random()*list.length)]),1)[0],hi=a.filter(i=>SITES.parts[i][3]>.5);   // the antenna is always upstairs
  obj.picks=[take(hi.length?hi:a),take(a),take(a)];if(ZB){ZB.st=0;ZB.show.visible=false;if(mode==='zombie')placeBox(true);else ZB.site=-1}objShow()}
/* level rewards */
const REWARDS=[[2,'+$250 starting cash in Zombies'],[3,'Start with an extra grenade'],[5,'+$250 more starting cash'],[7,'Start Zombies with the Magnum'],[9,'Health regenerates 20% faster'],[12,'Start Zombies with a random perk'],[15,'Mystery box costs $1200']];
function addXp(n){xp+=n;try{localStorage.setItem('wm-xp',xp)}catch(e){}}
function saveBest(){const nb=score>bests[mode];if(nb){bests[mode]=score;try{localStorage.setItem(BEST_KEY[mode],score)}catch(e){}}if(wave>bestWave[mode]){bestWave[mode]=wave;try{localStorage.setItem('wm-bestwave-'+mode,wave)}catch(e){}}return nb}
let rewardSay='';   // [V48] what the level gives, said once as the match starts
function rewardShow(t){const e=document.createElement('div');e.textContent=t;e.style.cssText='position:absolute;left:25%;right:25%;bottom:16%;text-align:center;font-size:clamp(15px,2.3vw,24px);line-height:1.2;font-weight:700;color:#ffd166;-webkit-text-stroke:2px var(--ink);paint-order:stroke fill;pointer-events:none';$('hud').appendChild(e);e.animate([{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.85},{opacity:0}],4500).onfinish=()=>e.remove()}
function applyRewards(){const L=levelInfo(xp).lv;rewardSay='';if(mode==='dm')return;if(L>=3)P.gren++;if(L>=9)MOD.regenRate*=1.2;
  if(mode==='zombie'){cash+=(L>=2?250:0)+(L>=5?250:0);if(L>=7){owned[5]=true;reserve[5]=24;ammoW[5]=magOf(5);cw=5;ammo=ammoW[5];wheelReset()}let pk='';if(L>=12){const p=pick(PERKS);perksOwned[p.id]=true;p.apply();renderPerks();pk=p.name}
    if(L>=2)rewardSay='Level '+L+' rewards: '+[L>=7?'Magnum':'',pk?pk+' perk':'',L>=5?'+$500':'+$250',L>=3?'+1 grenade':'',L>=9?'faster healing':'',L>=15?'cheaper mystery box':''].filter(Boolean).join(', ')}}

/* ---------- explosions ---------- */
const pendingBooms=[],booms=[],scorches=[];let shake=0;
const fireM=[0xff5d2e,0xff9f1c,0xfff3b0];
// [G3] blast marks are thin drawn cracks: a round dark patch read as a stray shadow
const scorchM=new THREE.MeshBasicMaterial({map:canvasTex(256,g=>{g.strokeStyle='#1b1b26';g.lineCap=g.lineJoin='round';
  const run=(x,y,a,len,w)=>{for(let i=0;i<4;i++){const nx=x+Math.cos(a)*len/4,ny=y+Math.sin(a)*len/4;g.lineWidth=w*(1-i*.2);g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;if(i===1&&w>4)run(x,y,a+rr(.6,1)*(Math.random()<.5?-1:1),len*.4,w*.5);a+=rr(-.6,.6)}};
  for(let i=0;i<7;i++)run(128,128,i*.9+rr(-.25,.25),rr(70,118),rr(5,7.5))}),transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function addMark(x,y,z,size){const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),scorchM);m.position.set(x,y,z);scene.add(m);scorches.push(m);if(scorches.length>(ULTRA()?140:40))scene.remove(scorches.shift());return m}
function scorchMark(x,fy,z,r){const m=addMark(x,fy+.018+scorches.length*.0002,z,r*2);m.rotation.set(-Math.PI/2,0,rr(0,6.3))}
// cracks on the walls next to a blast: only solid map boxes, never doors, barrels or anything that can go away
const markRay=new THREE.Raycaster();
function wallMarks(c,sc){const solid=shootables.filter(o=>{const q=o.geometry&&o.geometry.parameters;return q&&o.geometry.type==='BoxGeometry'&&o.material.isMeshToonMaterial&&q.height>=2&&Math.max(q.width,q.depth)>=2});
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){markRay.set(c,new THREE.Vector3(dx,0,dz));markRay.far=1.8*sc;const h=markRay.intersectObjects(solid,false)[0];if(!h||!h.face)continue;
    const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(Math.abs(n.y)>.3)continue;
    const p=h.point.clone().addScaledVector(n,.02+scorches.length*.0002),m=addMark(p.x,p.y+.2,p.z,1.5*sc);m.lookAt(m.position.clone().add(n));m.rotateZ(rr(0,6.3))}}
function queueBoom(b,delay=0,by){if(b&&b.alive&&!pendingBooms.some(p=>p.b===b)){if(NET&&by===undefined){by=NET.me;netSend({t:'br',i:barrels.indexOf(b)})}pendingBooms.push({b,t:delay,by})}}
function blast(x,y,z,sc,o,by,k=1){sc*=Math.sqrt(MOD.blast);const R=MOD.blast;
  const c=new THREE.Vector3(x,y,z);
  fireM.forEach((col,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:col,transparent:true,depthWrite:false}));
    m.position.set(x+rr(-.4,.4)*sc,y+.1+i*.25*sc,z+rr(-.4,.4)*sc);m.scale.setScalar(.1);scene.add(m);booms.push({m,t:-i*.04,max:(3.3-i*.7)*sc})});
  puff(c,0xff922b,Math.round(22*sc),9*sc);puff(c,0xffd166,Math.round(14*sc),7*sc);puff(c,0x495057,Math.round(12*sc),5*sc);
  {const fy=heightAt(x,z,y);if(y-fy<1.5){scorchMark(x,fy,z,1.3*sc);wallMarks(c,sc)}}
  const dP=Math.hypot(P.x-x,P.y+1.1-y,P.z-z);
  shake=Math.max(shake,clamp((1.2-dP/15)*sc,0,1));{const q={x,z,y,j:.08};if(o===PRESET.zap)sfx('zapboom',q);else sfx(sc>.7?'boom':'bang',{...q,v:clamp(sc*1.25,.5,1.2)});gunDuck(.35)}
  if(dP<o.pHurt&&(!NET||by===undefined||by===NET.me||NET.mode==='dm'))damage(perksOwned.shield&&by===(NET?NET.me:undefined)?0:dP<o.pKill?999:Math.round(o.pMin+(o.pMax-o.pMin)*(1-(dP-o.pKill)/(o.pHurt-o.pKill))),x,z,by);
  const mg=o.mega===undefined?.5:o.mega;                                               // [W2] share of a mega's health a close blast takes
  if(!NET||NET.host)for(const e of enemies.slice()){const dE=Math.hypot(e.x-x,e.y+1-y,e.z-z);
    if(e.boss){if(dE<o.eHurt*R+1){e.flash=.15;e.hp-=(o.eDmg||30)*2*k;if(e.hp<=0)killEnemy(e,'boom',by)}}
    else if(e.tough&&e.zombie&&dE<o.eKill*R){e.flash=.15;e.hp-=pu.insta>0?9999:Math.max((o.eDmg||30)*k,e.maxHp*mg*1.001*k);if(e.hp<=0)killEnemy(e,'boom',by)}
    else if(dE<o.eKill*R&&wave>=LATE&&e.zombie){e.flash=.15;e.hp-=pu.insta>0?9999:(o.eDmg?26:80)*k;if(e.hp<=0)killEnemy(e,'boom',by)}
    else if(dE<o.eKill*R){killEnemy(e,'boom',by)}
    else if(dE<o.eHurt*R){e.flash=.15;if(o.eDmg){e.hp-=pu.insta>0?9999:o.eDmg*k;if(e.hp<=0){killEnemy(e,'boom',by);continue}}if(!e.zombie)e.forceCover=true}}
  for(const b of barrels)if(b.alive&&Math.hypot(b.x-x,b.z-z)<o.chain*R)queueBoom(b,rr(.15,.3),by===undefined&&NET?NET.me:by);
  hud();
}
function explode(b,by){
  if(!b.alive)return;b.alive=false;b.deadAt=performance.now();
  scene.remove(b.m);shootables.splice(shootables.indexOf(b.m),1);boxes.splice(boxes.indexOf(b.box),1);buildNav(b.box);
  blast(b.x,(b.y||0)+.7,b.z,1,{mega:.75,pKill:3,pHurt:5.5,pMin:15,pMax:75,eKill:5,eHurt:7,eDmg:0,bonus:75,chain:5},by);
}
function boltBlast(p,a){if(a&&a.gl){netBoom('gl',p.x,p.y,p.z,.8,a.k);return}netBoom(a&&a.zap?'zap':'bolt',p.x,p.y,p.z,a&&a.zap?.55:.6,a?a.k:1)}
function updateBooms(dt){
  for(let i=pendingBooms.length-1;i>=0;i--){const p=pendingBooms[i];p.t-=dt;if(p.t<=0){pendingBooms.splice(i,1);if(p.bl){const[x,y,z]=p.bl;for(const e of enemies.slice())if(!e.boss&&Math.hypot(e.x-x,e.z-z)<3.2&&Math.abs(e.y-y)<2){e.hp-=10+wave;e.flash=.15;if(e.hp<=0)killEnemy(e,'boom',p.by)}}
    else if(p.v)blast(p.v[0],p.v[2]+.9,p.v[1],.55,{pKill:0,pHurt:0,pMin:0,pMax:0,eKill:2.4,eHurt:4,eDmg:2,bonus:0,chain:2.5});else explode(p.b,p.by)}}
}
function updateBoomFx(dt){
  for(let i=booms.length-1;i>=0;i--){const f=booms[i];f.t+=dt;const k=clamp(f.t/.4,0,1);
    f.m.scale.setScalar(.1+f.max*Math.sqrt(k));f.m.material.opacity=k<.5?1:1-(k-.5)*2;f.m.position.y+=dt*1.5;
    if(k>=1){scene.remove(f.m);f.m.material.dispose();booms.splice(i,1)}}
}
