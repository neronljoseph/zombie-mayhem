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
const MINI={held:false,t:0,wave:0,c:null,bg:null,at:0,r:null};
const mapCan=()=>mode==='zombie'&&!P.dead&&!P.down&&!(P.koT>0);
function mapHold(on){
  if(on===MINI.held||on&&!mapCan())return;MINI.held=on;
  document.body.classList.toggle('map',on);
  if(on){reloading=false;burstN=0;MINI.at=0;PAD.now();gun.visible=false}else{gun.visible=true;swapT=.2;hud()}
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
  if(SHUTTLE)PODQ.marks(add);else{
  if(obj.step===0&&obj.g)obj.g.forEach((o,i)=>{if(!(obj.mask>>i&1))add('part',o.position.x,o.position.z,o.position.y-.5)});
  if(obj.step===1||obj.step===2)add('radio',SITES.radio[0],SITES.radio[1],SITES.radio[3]);
  if(obj.step===3)add('exit',SITES.exit[1],SITES.exit[2],SITES.exit[3]);}
  for(const d of drops)add('drop',d.x,d.z,d.y);
  return out}
const miniMates=()=>NET?[...rps.values()].filter(r=>!r.dead):[];
function miniHud(){$('ammoname').textContent='Map';$('ammotxt').textContent=Math.ceil(MINI.t)+'s';$('ammosub').textContent='battery'}
// hud() writes the gun's name and ammo back whenever anything changes: put the map's text back at once, or the two flash
{const h=hud;hud=()=>{h();if(MINI.held)miniHud()}}
/* [V49] the map is a tablet held in both hands. PAD.scr is its screen, drawn as a picture 15 times a second while it is up; the group hangs under the camera like the gun does */
const PAD=(()=>{
  const g=new THREE.Group(),W=.262,H=.186,c=document.createElement('canvas');c.width=1024;c.height=704;const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;
  const slab=(w,h,r,d,bv)=>{const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const q=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:2,curveSegments:5});return q};
  const add=(geo,m,x,y,z,o)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=false;g.add(q);if(o){const k=new THREE.Mesh(geo,outlineMat);k.scale.set(1+.0044/W,1+.0044/H,1.1);k.position.z=-.0006;q.add(k)}return q};
  const shell=toon(0x3d405b),face=toon(0x14152b),grip=toon(0xff922b);
  add(slab(W-.006,H-.006,.016,.009,.003),shell,0,0,-.0135,1);                       // body
  add(slab(W-.018,H-.016,.010,.001,.0006),face,0,0,-.0015);                            // glass
  for(const sx of[-1,1])for(const sy of[-1,1])add(slab(.030,.030,.011,.013,.0025),grip,sx*(W/2-.014),sy*(H/2-.014),-.0155,0); // rubber corners
  add(slab(W-.03,H-.03,.008,.0012,.0006),face,0,0,-.0005);                             // glass again, over the corners' inner edges
  const scr=add(new THREE.PlaneGeometry(W-.040,(W-.040)*704/1024),new THREE.MeshBasicMaterial({map:tx,fog:false}),0,.0,.0022);
  add(new THREE.CylinderGeometry(.0022,.0022,.0006,10).rotateX(Math.PI/2),toon(0x74c0fc),0,H/2-.0115,.0017);
  const R=WA.arm(g,1),L=WA.arm(g,-1);camera.add(g);g.visible=false;let k=0,at=0;
  const hands=()=>{R.pose([W/2+.001,-.034,.0015],[0,0,0],'pad',[.30,-.40,.02],[.9,-.35,.25]);L.pose([-W/2-.001,-.034,.0015],[0,0,0],'pad',[-.30,-.40,.02],[-.9,-.35,.25])};hands();
  return{g,c,tx,get up(){return k},tick(dt){const on=MINI.held&&state==='play';k=clamp(k+(on?dt/.26:-dt/.14),0,1);if(state!=='play'&&state!=='paused')k=0;g.visible=k>0;if(!k)return;
    const e=1-(1-k)*(1-k),d=Math.tan(37.5*Math.PI/180)/Math.tan(camera.fov*Math.PI/360)*Math.max(1,.92/camera.aspect),b=Math.sin(P.bob)*.004,b2=Math.abs(Math.cos(P.bob))*.003;
    g.position.set(b,-.118-.30*(1-e)+b2,-.285*d);g.rotation.set(-.30-.9*(1-e),0,.02*Math.sin(P.bob)+.25*(1-e));hands();
    at-=dt;if(MINI.held&&at<=0){at=1/15;miniDraw();tx.needsUpdate=true}},now(){at=0}}})();
function miniTick(dt){
  const can=mapCan();if(!can&&MINI.held)mapHold(false);
  if(mode!=='zombie'||wave<1){mapHold(false);MINI.wave=0;MINI.t=0;return}
  if(wave!==MINI.wave){MINI.wave=wave;MINI.t=30;MINI.at=0;popup('Map charged: press 3 or scroll to it','#b5e48c')}
  if(!MINI.held)return;
  gun.visible=false;MINI.t=Math.max(0,MINI.t-dt);MINI.at-=dt;miniHud()}
function miniDraw(){
  if(!MINI.c){MINI.c=document.createElement('canvas');MINI.bg=document.createElement('canvas')}
  // the part of the grid the map uses, on any floor
  if(!MINI.r){let a=GW,b=GH,c=0,e=0;for(let n=0;n<WALK.length;n++)if(WALK[n]){const k=n%GN,i=k%GW,j=k/GW|0;a=Math.min(a,i);c=Math.max(c,i);b=Math.min(b,j);e=Math.max(e,j)}MINI.r=[a-1,b-1,c-a+3,e-b+3]}
  const[ri,rj,rw,rh]=MINI.r,c=MINI.c,g=c.getContext('2d'),s=PAD.c.getContext('2d'),F="Fredoka, system-ui, sans-serif",items=miniItems(),mates=miniMates();
  // the screen: a bar on top, the map, and the key beside it when there is something to explain
  const types=Object.keys(MAPK).filter(t=>items.some(i=>i[0]===t)),key=types.map(t=>MAPK[t]);if(mates.length)key.push(['\u25cf','Teammates','#74c0fc']);if(mates.some(r=>r.down))key.push(['!','Down','#ff3b3b']);
  const n=key.length,side=n?292:0,rows=Math.ceil(n/4)*50,below=Math.min(992/rw,(608-rows)/rh)>Math.min((992-side)/rw,608/rh),kw=below?0:side,aw=992-kw,ah=608-(below?rows:0);   // the key goes under a wide map, beside a tall one
  s.fillStyle='#22223b';s.fillRect(0,0,1024,704);s.fillStyle='#3d405b';s.fillRect(0,0,1024,60);s.textBaseline='middle';s.textAlign='left';s.fillStyle='#f4ecd8';s.font='700 36px '+F;s.fillText('TEAM MAP',24,32);
  {const k=MINI.t/30,x=880;s.textAlign='right';s.fillText(Math.ceil(MINI.t)+'s',x-16,32);s.strokeStyle='#f4ecd8';s.lineWidth=4;s.strokeRect(x,16,108,30);s.fillStyle='#f4ecd8';s.fillRect(x+111,24,7,14);s.fillStyle=k>.5?'#8ce99a':k>.2?'#ffd166':'#ff5d73';s.fillRect(x+6,22,96*k,18)}
  if(MINI.t<=0){s.fillStyle='#b9bbdc';s.textAlign='center';s.font='700 46px '+F;s.fillText('Battery empty',512,350);s.font='600 34px '+F;s.fillText('It charges again next round',512,406);return}
  const fit=Math.min(aw/rw,ah/rh),S=Math.max(2,fit),M=16,w=Math.round(rw*S)+2*M,h=Math.round(rh*S)+2*M,u=S*rw/Math.max(300,rw*S/2.4);
  if(c.width!==w||c.height!==h){c.width=MINI.bg.width=w;c.height=MINI.bg.height=h;MINI.at=0}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
  if(MINI.at<=0){MINI.at=.5;const q=MINI.bg.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.translate(M,M);q.fillStyle='#8d90b8';
    for(let n=0;n<WALK.length;n++)if(WALK[n]&&Math.abs(SY[n]-P.y)<2.2){const k=n%GN,x=Math.round((k%GW-ri)*S),y=Math.round(((k/GW|0)-rj)*S);q.fillRect(x,y,Math.round((k%GW-ri+1)*S)-x,Math.round(((k/GW|0)-rj+1)*S)-y)}}
  g.drawImage(MINI.bg,0,0);g.translate(M,M);
  const X=x=>(x-GX0-ri)*S,Z=z=>(z-GZ0-rj)*S,off=y=>Math.abs(y-P.y)>2.2?(y>P.y?'\u25b2':'\u25bc'):'';
  g.textAlign='center';g.textBaseline='middle';
  const dot=(g,x,y,r,fill,text,ink)=>{g.fillStyle=fill;g.strokeStyle='#14152b';g.lineWidth=r*.3;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.textAlign='center';g.fillStyle=ink||'#14152b';g.font='bold '+r*1.5+'px system-ui';g.fillText(text,x,y+r*.08)};
  // a small arrow beside a marker means it is on the floor above or below
  const tag=(t,x,y)=>{g.textAlign='center';g.font='bold '+11*u+'px system-ui';g.lineWidth=3*u;g.strokeStyle='#14152b';g.strokeText(t,x,y);g.fillStyle='#fff';g.fillText(t,x,y)};
  for(const[t,x,z,y]of items){const k=MAPK[t];dot(g,X(x),Z(z),6.5*u,k[2],k[0]);if(off(y))tag(off(y),X(x)+9*u,Z(z))}
  for(const r of mates){const x=X(r.x),y=Z(r.z),col=NET.teams&&r.tm>=0?TEAM_COL[r.tm&1]:PCOL[r.ci];
    if(r.down){g.strokeStyle='#ff3b3b';g.lineWidth=3*u;g.beginPath();g.arc(x,y,(11+2*Math.sin(performance.now()/180))*u,0,7);g.stroke()}
    dot(g,x,y,7*u,r.down?'#ff3b3b':col,r.down?'!':(r.name||'?')[0].toUpperCase(),'#fff');
    tag((r.down?'DOWN ':'')+(r.name||'')+(off(r.y)?' '+off(r.y):''),x,y+15*u)}
  g.save();g.translate(X(P.x),Z(P.z));g.rotate(-P.yaw);g.fillStyle='#fff';g.strokeStyle='#14152b';g.lineWidth=2*u;g.beginPath();g.moveTo(0,-9*u);g.lineTo(6*u,7*u);g.lineTo(0,3*u);g.lineTo(-6*u,7*u);g.closePath();g.fill();g.stroke();g.restore();
  s.drawImage(c,16+(aw-w)/2,72+(ah-h)/2);
  const st=Math.min(58,ah/Math.max(1,n));key.forEach(([m,n,col],i)=>{const y=below?72+ah+12+50*((i>>2)+.5)-8:72+st*(i+.5),x=below?16+248*(i&3):1024-kw;dot(s,x+22,y,below?19:Math.min(19,st*.36),col,m);s.textAlign='left';s.fillStyle='#f4ecd8';s.font='600 30px '+F;s.fillText(n,x+52,y+1,below?192:236)})}
// the weapon animations show the gun every frame, so hide it again after them
{const t=WA.tick;WA.tick=dt=>{t(dt);if(MINI.held)gun.visible=false;PAD.tick(dt)}}
{const st=document.createElement('style');st.textContent='body.map #prompt{bottom:56%}body.mobile.map #hud #prompt,body.mobile.map #hud #pops{display:none!important}';document.head.appendChild(st)}

