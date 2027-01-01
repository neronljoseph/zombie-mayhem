/* classes.js [C1]: the class choice in Customize character, the Athlete's speed burst and what tells them apart.
   Class rules live in CLS (state.js). Plug points for later pieces: CLS.id (mine), rps.get(peer).cls (teammates),
   CLS.extra and CLS.noDown (quest reward: an ability from another class, and no downside). */
const CLASSES=[
 ['','No class','No bonuses and no downside.'],
 ['officer','Officer','3 guns, reload 20% faster, ammo 25% cheaper. Sprint 10% slower.'],
 ['student','Student','Wall guns and ammo 25% cheaper, and your map shows what you can buy. 90 health instead of 100.'],
 ['builder','Builder','120 health, doors 10% cheaper, $75 a board, rebuild faster. Reload 10% slower.'],
 ['athlete','Athlete','Higher jumps, longer slides, speed burst. Carries 25% less spare ammo.']];
// the remembered pick
const classStore={read(){try{return localStorage.getItem('wm-class')||''}catch(e){return''}},write(v){try{localStorage.setItem('wm-class',v)}catch(e){}}};
{const v=classStore.read();if(CLASSES.some(c=>c[0]===v))CLS.pick=v}
{const st=document.createElement('style');st.textContent='@media(max-width:480px){#lookp .ltabs button{padding-left:4px;padding-right:4px;font-size:13px}} #lclass{display:flex;flex-direction:column;gap:8px}#ov #lclass button{display:block;width:100%;margin:0;text-align:left;padding:8px 14px}#lclass button b{display:block;font-size:21px;font-weight:400}#lclass button span{display:block;font-size:15px;line-height:1.25}'+
  '#burst{position:absolute;left:20px;top:46%;background:#f4ecd8;color:#22223b;border:3px solid #22223b;border-radius:8px;padding:8px 12px;font-size:16px;display:none}#burst.on{background:#f2b632}#burst.wait{opacity:.6}';document.head.appendChild(st)}
// [C4] picked in Customize character (Neron), as the Class tab. Each saved character remembers its own (profile.js)
if(typeof DRESS!=='undefined'){const sec=document.createElement('section');sec.className='lrow';sec.dataset.tab='cls';sec.style.display='none';sec.innerHTML='<h3>Class (Zombies)</h3><div id="lclass"></div>';
  $('lookp').querySelector('.llist').prepend(sec);
  const box=sec.querySelector('#lclass');let was=CLS.pick;
  const draw=()=>[...box.children].forEach((b,i)=>{const on=CLASSES[i][0]===CLS.pick;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const set=id=>{if(id===CLS.pick)return;CLS.pick=id;classStore.write(id);if(CLS.saved)CLS.saved();draw();DRESS.redo()};
  for(const[id,name,text]of CLASSES){const b=document.createElement('button');b.type='button';b.className='lopt';b.innerHTML='<b></b><span></span>';b.firstChild.textContent=name;b.lastChild.textContent=text;b.addEventListener('click',()=>set(id));box.appendChild(b)}
  DRESS.hooks.show=()=>{was=CLS.pick;draw()};DRESS.hooks.undo=()=>set(was);draw()}
// Athlete: speed burst, set off by sprinting; the HUD box only shows whether it is ready
function speedBurst(){if(state!=='play'||!CLS.has('athlete')||P.dead||P.down||CLS.wait>0)return;CLS.burst=3;CLS.wait=23;sfx('slide',{dry:true});callout('SPEED BURST!','#ffd166')}
{const b=document.createElement('div');b.id='burst';$('hud').appendChild(b);
  CLS.draw=dt=>{rewardTick(dt||0);miniTick(dt||0);const on=CLS.has('athlete');b.style.display=on?'block':'none';if(!on)return;
    const t=CLS.burst>0?'Speed burst!':CLS.wait>0?'Burst in '+Math.ceil(CLS.wait)+'s':'Sprint to burst';
    if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',CLS.burst>0);b.classList.toggle('wait',CLS.burst<=0&&CLS.wait>0)}}
// quest reward [C3]: whoever wins the radio quest (obj.champ, rounds.js) picks another class's bonuses and loses their own downside
const EXTRAS={officer:'3 guns, faster reload, cheaper ammo',student:'Cheaper wall guns and ammo',builder:'120 health, cheaper doors, better rebuilding',athlete:'Higher jumps, longer slides, speed burst'};
const REW={t:0,done:false,ids:[],el:null};
function rewardPick(i){
  const id=REW.ids[i];if(REW.t<=0||!id)return false;
  const r=CLS.reload();CLS.extra=id;CLS.noDown=true;MOD.reload*=CLS.reload()/r;MOD.maxHp=CLS.hp()+(perksOwned.tough?80:0);if(!P.down&&!P.dead)P.hp=MOD.maxHp;
  REW.t=0;callout(CLASSES.find(c=>c[0]===id)[1].toUpperCase()+' BONUS IS YOURS!','#ffd166');popup(CLS.id?'And your class downside is gone':EXTRAS[id],'#b5e48c');sfx('m_bell',{ui:true,r:2,j:0});hud();return true}
function rewardTick(dt){
  if(!obj.champ){REW.done=false;REW.t=0}
  else if(!REW.done&&mode==='zombie'&&obj.champ===(NET?NET.me:'solo')){REW.done=true;REW.t=30;REW.ids=Object.keys(EXTRAS).filter(id=>id!==CLS.id)}
  if(REW.t>0){REW.t-=dt;if(REW.t<=0){REW.t=1;rewardPick(Math.floor(Math.random()*REW.ids.length))}}   // nobody chose: one at random
  if(REW.t<=0){if(REW.el){REW.el.remove();REW.el=null}return}
  if(!REW.el){const el=REW.el=document.createElement('div');el.id='reward';el.style.cssText='position:absolute;right:20px;top:34%;max-width:300px;background:#f4ecd8;color:#22223b;border:3px solid #22223b;border-radius:8px;padding:10px 14px;font-size:15px;pointer-events:auto;z-index:5';
    const head=document.createElement('b');el.appendChild(head);
    REW.ids.forEach((id,i)=>{const b=document.createElement('div');b.textContent=(i+1)+'.  '+CLASSES.find(c=>c[0]===id)[1]+': '+EXTRAS[id];b.style.cssText='cursor:pointer;margin-top:6px';for(const ev of['touchstart','mousedown'])b.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();rewardPick(i)},{passive:false});el.appendChild(b)});$('hud').appendChild(el)}
  const t='Your reward: pick a bonus ('+Math.ceil(REW.t)+'s)';if(REW.el.firstChild.textContent!==t)REW.el.firstChild.textContent=t}
// The map [C5, Z78]: an item you scroll to after your guns. Everyone gets it and sees their teammates, up or down. The Student
// also sees everything that can be bought or used except doors, and power-ups on the ground. 30 s of battery each round, used only while held.
const MINI={held:false,t:0,wave:0,c:null,bg:null,at:0,box:null,r:null};
const mapCan=()=>mode==='zombie'&&!P.dead&&!P.down;
function mapHold(on){
  if(on===MINI.held||on&&!mapCan())return;MINI.held=on;
  if(on){reloading=false;burstN=0;MINI.at=0;gun.visible=false}else{gun.visible=true;if(MINI.box)MINI.box.style.display='none';swapT=.2;hud()}
  sfx('swap',{dry:true})}
// called first by switchTo (weapons.js): the map sits after the last gun. true = handled here
function mapSwitch(i,dir){
  if(state!=='play')return false;
  if(MINI.held){
    const have=ORDER.filter(k=>owned[k]),to=dir?have[dir>0?0:have.length-1]:((i%WEAPONS.length)+WEAPONS.length)%WEAPONS.length;
    if(!owned[to])return true;mapHold(false);if(to!==cw)switchTo(to);return true}
  if(!dir||!mapCan())return false;
  const have=ORDER.filter(k=>owned[k]);if(cw!==have[dir>0?have.length-1:0])return false;mapHold(true);return true}
// the map key, one entry per type: letter on the marker, name, colour
const MAPK={box:['?','Mystery box','#b197fc'],power:['P','Power switch','#ffd166'],perk:['+','Perk machines','#ff8fab'],gun:['G','Wall guns','#74c0fc'],ammo:['A','Ammo','#c0a46b'],bench:['U','Upgrade bench','#ff922b'],part:['R','Radio parts','#8ce99a'],radio:['R','Radio','#8ce99a'],exit:['E','Exit','#8ce99a'],drop:['\u2605','Power-ups','#f8f9fa']};
function miniItems(){
  const out=[];if(!CLS.has('student'))return out;const add=(t,x,z,y)=>out.push([t,x,z,y]);
  if(ZB&&ZB.site>=0){const b=SITES.box[ZB.site];add('box',b[1],b[2],b[4])}
  add('power',PSW.at[0],PSW.at[1],PSW.at[3]);
  for(const p of PERKS)add('perk',p.at[0],p.at[1],p.at[3]);
  for(const w of WALLBUYS)add('gun',w.at[0],w.at[1],w.at[3]);
  {const a=SCHOOL?SCHOOL.AMMO:[64.5,MAP==='mall'?0:3];add('ammo',a[0],a[1],0)}
  add('bench',SITES.bench[0],SITES.bench[1],SITES.bench[3]);
  if(obj.step===0&&obj.g)obj.g.forEach((o,i)=>{if(!(obj.mask>>i&1))add('part',o.position.x,o.position.z,o.position.y-.5)});
  if(obj.step===1||obj.step===2)add('radio',SITES.radio[0],SITES.radio[1],SITES.radio[3]);
  if(obj.step===3)add('exit',SITES.exit[1],SITES.exit[2],SITES.exit[3]);
  for(const d of drops)add('drop',d.x,d.z,d.y);
  return out}
const miniMates=()=>NET?[...rps.values()].filter(r=>!r.dead):[];
function miniHud(){$('ammoname').textContent='Map';$('ammotxt').textContent=Math.ceil(MINI.t)+'s';$('ammosub').textContent='battery'}
// hud() writes the gun's name and ammo back whenever anything changes: put the map's text back at once, or the two flash
{const h=hud;hud=()=>{h();if(MINI.held)miniHud()}}
function miniTick(dt){
  const can=mapCan();if(!can&&MINI.held)mapHold(false);
  if(mode!=='zombie'||wave<1){mapHold(false);MINI.wave=0;MINI.t=0;return}
  if(wave!==MINI.wave){MINI.wave=wave;MINI.t=30;MINI.at=0;popup('Map charged: press 3 or scroll to it','#b5e48c')}
  if(!MINI.held)return;
  if(!MINI.box){const d=MINI.box=document.createElement('div');d.id='mini';d.innerHTML='<canvas></canvas><div></div><p><i><u></u></i><b></b></p>';$('hud').appendChild(d);
    const st=document.createElement('style');st.textContent='#mini{position:absolute;left:50%;bottom:14px;transform:translateX(-50%) rotate(-1deg);width:min(390px,44vw,60vh);background:#22223b;border:8px solid #3d405b;outline:3px solid #14152b;border-radius:16px;padding:8px;font-size:14px;font-weight:700;color:#f4ecd8;text-align:center}#mini canvas{display:block;width:100%}#mini .mkey{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 10px}#mini .mkey b{display:inline-block;min-width:1.3em;margin-right:4px;border-radius:50%;color:#14152b;line-height:1.3em}#mini p{display:flex;align-items:center;justify-content:center;gap:8px;margin:5px 0 0}#mini p i{position:relative;width:90px;height:14px;border:2px solid #f4ecd8;border-radius:3px;padding:2px}#mini p i:after{content:"";position:absolute;right:-6px;top:3px;width:4px;height:8px;background:#f4ecd8;border-radius:0 2px 2px 0}#mini p u{display:block;height:100%}#mini p b{min-width:34px;text-align:left}';document.head.appendChild(st);MINI.c=d.firstChild;MINI.bg=document.createElement('canvas')}
  MINI.box.style.display='block';gun.visible=false;MINI.t=Math.max(0,MINI.t-dt);
  miniHud();
  {const p=MINI.box.lastChild,f=p.firstChild.firstChild,k=MINI.t/30;f.style.width=(k*100).toFixed(1)+'%';f.style.background=k>.5?'#8ce99a':k>.2?'#ffd166':'#ff5d73';p.lastChild.textContent=Math.ceil(MINI.t)+'s'}
  // the part of the grid the map uses, on any floor
  if(!MINI.r){let a=GW,b=GH,c=0,e=0;for(let n=0;n<WALK.length;n++)if(WALK[n]){const k=n%GN,i=k%GW,j=k/GW|0;a=Math.min(a,i);c=Math.max(c,i);b=Math.min(b,j);e=Math.max(e,j)}MINI.r=[a-1,b-1,c-a+3,e-b+3]}
  const[ri,rj,rw,rh]=MINI.r,S=4,c=MINI.c,g=c.getContext('2d'),l=c.nextSibling;
  if(c.width!==rw*S){c.width=MINI.bg.width=rw*S;c.height=MINI.bg.height=rh*S;MINI.at=0}
  g.clearRect(0,0,c.width,c.height);const u=c.width/300;
  if(MINI.t<=0){g.fillStyle='#8d90b8';g.font='bold '+16*u+'px system-ui';g.textAlign='center';g.fillText('Battery empty until next round',c.width/2,c.height/2);l.dataset.k='';l.textContent='';return}
  MINI.at-=dt;if(MINI.at<=0){MINI.at=.5;const q=MINI.bg.getContext('2d');q.clearRect(0,0,rw*S,rh*S);q.fillStyle='#8d90b8';
    for(let n=0;n<WALK.length;n++)if(WALK[n]&&Math.abs(SY[n]-P.y)<2.2){const k=n%GN;q.fillRect((k%GW-ri)*S,((k/GW|0)-rj)*S,S,S)}}
  g.drawImage(MINI.bg,0,0);
  const X=x=>(x-GX0-ri)*S,Z=z=>(z-GZ0-rj)*S,items=miniItems(),mates=miniMates(),off=y=>Math.abs(y-P.y)>2.2?(y>P.y?'\u25b2':'\u25bc'):'';
  g.textAlign='center';g.textBaseline='middle';
  const dot=(x,y,r,fill,text,ink)=>{g.fillStyle=fill;g.strokeStyle='#14152b';g.lineWidth=2*u;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.fillStyle=ink||'#14152b';g.font='bold '+r*1.5+'px system-ui';g.fillText(text,x,y+.5*u)};
  // a small arrow beside a marker means it is on the floor above or below
  const tag=(t,x,y)=>{g.font='bold '+11*u+'px system-ui';g.lineWidth=3*u;g.strokeStyle='#14152b';g.strokeText(t,x,y);g.fillStyle='#fff';g.fillText(t,x,y)};
  for(const[t,x,z,y]of items){const k=MAPK[t];dot(X(x),Z(z),6.5*u,k[2],k[0]);if(off(y))tag(off(y),X(x)+9*u,Z(z))}
  for(const r of mates){const x=X(r.x),y=Z(r.z),col=NET.teams&&r.tm>=0?TEAM_COL[r.tm&1]:PCOL[r.ci];
    if(r.down){g.strokeStyle='#ff3b3b';g.lineWidth=3*u;g.beginPath();g.arc(x,y,(11+2*Math.sin(performance.now()/180))*u,0,7);g.stroke()}
    dot(x,y,7*u,r.down?'#ff3b3b':col,r.down?'!':(r.name||'?')[0].toUpperCase(),'#fff');
    tag((r.down?'DOWN ':'')+(r.name||'')+(off(r.y)?' '+off(r.y):''),x,y+15*u)}
  g.save();g.translate(X(P.x),Z(P.z));g.rotate(-P.yaw);g.fillStyle='#fff';g.strokeStyle='#14152b';g.lineWidth=2*u;g.beginPath();g.moveTo(0,-9*u);g.lineTo(6*u,7*u);g.lineTo(0,3*u);g.lineTo(-6*u,7*u);g.closePath();g.fill();g.stroke();g.restore();
  const types=Object.keys(MAPK).filter(t=>items.some(i=>i[0]===t)),key=types.join()+'|'+mates.length+mates.filter(r=>r.down).length;
  if(l.dataset.k!==key){l.dataset.k=key;
    const ent=(mark,name,col)=>{const e=document.createElement('span'),b=document.createElement('b');b.textContent=mark;b.style.background=col;e.append(b,name);return e};
    l.className='mkey';l.replaceChildren(...types.map(t=>ent(MAPK[t][0],MAPK[t][1],MAPK[t][2])),
      ...(mates.length?[ent('\u25cf','Teammates','#74c0fc')]:[]),...(mates.some(r=>r.down)?[ent('!','Down','#ff3b3b')]:[]))}}
// the weapon animations show the gun every frame, so hide it again after them
{const t=WA.tick;WA.tick=dt=>{t(dt);if(MINI.held)gun.visible=false}}

