/* net.js: multiplayer. */
/* ---------- multiplayer: room capability, presence-driven netcode ----------
   Everyone in a match publishes their player state + a short rolling event queue in room presence.
   Co-op: the earliest joiner is the host and simulates enemies/waves; it publishes a world snapshot.
   Deathmatch: no AI; each player is the authority on their own health. */
let ROOM=null,roomState='wait',NET=null,NID=0,TP=P;
const PCOL=['#ff5d73','#4dabf7','#06d6a0','#ffd166','#b197fc','#ff922b','#f783ac','#74c0fc'];
const MODE_NAME={zombie:'Co-op zombies',tdm:'Team deathmatch',dm:'Deathmatch'},MAP_NAME={warehouse:'Warehouse',mall:'Mayhem Mall',school:'Mayhem High'},TEAM_COL=['#ff5d73','#4dabf7'],TEAM_NAME=['Red','Blue'],TDM_GOAL=30;
const DM_GOAL=15,PVP=[20,55,16,25,14,48,24,38,26,90,11,40,0,0]; // shotgun: per pellet, with distance falloff
const DM_SPAWNS=SCHOOL?SCHOOL.DM:MAP==='mall'?[[17,10,0],[2,-8,0],[32,-8,0],[-20,3,0],[-4,13,0],[-20,26,0],[14,23,0],[31,26,0],[46,-20,BASE],[62,18,BASE],[38,6,BASE],[52,-8,0],[48,18,0],[-20,-14,LOFT],[28,-14,LOFT],[-9,3,LOFT],[2,10,LOFT],[32,8,LOFT]]:[[-4,16,0],[18,-8,0],[-18,-19,5],[-20,15,5],[0,8,-4.5],[18,20,-4.5],[60,0,0],[33,24,0],[-20,-6,0],[12,-19,0],[0,-19,5],[14,10,0],[48,-10,0],[30,-5,0]];
const PRESET={gl:{pKill:0,pHurt:4.5,pMin:8,pMax:55,eKill:3,eHurt:4.8,eDmg:4,bonus:0,chain:3},zap:{pKill:0,pHurt:2.2,pMin:3,pMax:12,eKill:0,eHurt:3,eDmg:16,bonus:0,chain:2,late:0},nade:{pKill:1.2,pHurt:5,pMin:10,pMax:60,eKill:3.6,eHurt:5.5,eDmg:4,bonus:0,chain:4},bolt:{pKill:0,pHurt:3.5,pMin:8,pMax:45,eKill:2.2,eHurt:4,eDmg:3,bonus:25,chain:2.5}};
const rps=new Map(),rproj=[];
const R1=v=>Math.round((+v||0)*10)/10,V3=a=>new THREE.Vector3(+a[0]||0,+a[1]||0,+a[2]||0);
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff<>]/g,'').trim().slice(0,14)||'Player';
let myName='';try{myName=cleanName(localStorage.getItem('wm-name')||'')}catch(e){}
if(!myName||myName==='Player')myName='Player'+Math.floor(Math.random()*90+10);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// [Z41] ROOM is set only once this page is really connected. claude.ai does not connect people who are signed out or came by the public link.
function roomLost(){const was=!!NET;ROOM=null;roomState='none';if(was){showMenu();callout('DISCONNECTED FROM THE MATCH','#ff5d73')}mpRender()}
function roomFound(r){if(!r)return roomLost();const on=()=>{if(ROOM)return;ROOM=r;roomState='ok';mpRender()};
  if(typeof r.onConnection!=='function')return on();
  r.onConnection(c=>{if(c)on()},roomLost);setTimeout(()=>{if(roomState==='wait'){roomState='slow';mpRender()}},15000)}
try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('room').then(async r=>{await LOADED;roomFound(r)},async()=>{await LOADED;roomLost()});else roomState='none'}catch(e){roomState='none'}

// [N1] the host's pause stops the match for everyone: the host publishes pz, and every page stops its game while it is set
function netFrozen(){if(!NET)return false;if(NET.host)return state==='paused';const h=rps.get(NET.hostPeer);return !!(h&&h.pz)&&state!=='over'}
function pauseGame(){if(state!=='play')return;state='paused';if(document.pointerLockElement)document.exitPointerLock();
  screen('pause','Paused',!NET?'Round '+Math.max(1,wave):MODE_NAME[NET.md]+' &middot; '+(NET.host?'paused for everyone':'the match keeps going'));
  if(NET&&NET.host&&NET.me)netPush()} // at once: a hidden page stops running before its next frame
addEventListener('visibilitychange',()=>{if(document.hidden&&NET&&NET.host)pauseGame()});
let frozeWas=false;
function frozeTick(){const f=netFrozen();if(f===frozeWas)return f;frozeWas=f;if(f){for(const k in keys)keys[k]=false;mouseDown=false;adsHeld=false;NA.on=false;WHL.downAt=0;wheelClose(false)}
  if(NET&&!NET.host&&state==='play')sfx('page',{ui:true,j:.06});return f}
function netSend(ev){if(!NET)return;ev.q=++NET.seq;NET.evq.push(ev);if(NET.evq.length>22)NET.evq.shift()}
function newNet(code,m,grace=0){return{grace,code,md:m,mode:m==='tdm'?'dm':m,teams:m==='tdm',tm:-1,coop:m==='zombie',host:false,hostPeer:null,me:null,jt:Date.now(),seq:0,evq:[],lastSeq:{},sendT:0,uiT:0,synced:false,dw:0,lastW:null}}
function randCode(){return Math.random().toString(36).slice(2,7)}
function enemyById(id){for(const e of enemies)if(e.id===id)return e;return null}
function typeOf(e){return e.zombie?100*((e.hound?1:e.stage||1)-1)+(KINDS[e.kind]?KINDS[e.kind].ty:e.hound?13:e.boss?16:e.spit?14:e.bloat?15:10+(e.runner?1:e.tough?2:0)):(e.tough?3:e.kind==='sniper'?1:e.kind==='rusher'?2:0)}

/* --- targets for host-side AI --- */
function alivePlayers(){const a=[];if(!P.down&&!P.dead)a.push(P);if(NET&&NET.coop)for(const r of rps.values())if(!r.down&&!r.dead&&r.lt)a.push(r);return a}
function pickTarget(e){
  if(!NET||!NET.coop)return P;
  if(!e.tgt||e.tgt.gone||--e.tgtN<=0||e.tgt.down||e.tgt.dead){const a=alivePlayers();let best=P,bd=1e9;for(const t of a){const d=Math.hypot(t.x-e.x,t.z-e.z)+Math.abs(t.y-e.y)*4;if(d<bd){bd=d;best=t}}e.tgt=best;e.tgtN=45}
  return e.tgt;
}
function spawnTarget(){const a=alivePlayers();return a.length?pick(a):P}
function netFields(){if(!NET||!NET.coop)return;for(const r of rps.values())if(!r.down&&!r.dead&&r.lt)computeField(r)}
function hurtTarget(n,sx,sz,pole){if(TP&&typeof DECOYS!=='undefined'&&DECOYS.includes(TP))return;if(TP&&TP===obj.rt)return;if(TP===P||!TP||!TP.peer){damage(n,sx,sz,undefined,pole);P.slowT=1.4}else netSend({t:'dmg',to:TP.peer,n:Math.round(n),sx:R1(sx),sz:R1(sz),p:pole?1:0})}

/* --- remote players (avatars) --- */
function nameTag(name,col){const t=signTex(256,64,(g,W,H)=>{g.font='bold 34px Fredoka, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#22223b';g.strokeText(name,W/2,H/2);g.fillStyle=col;g.fillText(name,W/2,H/2)});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(1.7,.43,1);return s}
function makeRP(p){
  const pr=p.presence||{},rp={peer:p.peer,name:cleanName(pr.nm),ci:0,x:0,y:0,z:0,tx:0,ty:0,tz:0,yaw:0,tyaw:0,pitch:0,vx:0,vz:0,crouch:0,w:0,hp:100,k:0,d:0,sc:0,dr:0,down:false,dead:false,
    ND:new Int16Array(GN*NL).fill(-1),t:0,lt:0,hits:[]};
  let h=0;for(const c of p.peer)h=(h*31+c.charCodeAt(0))>>>0;rp.ci=h%PCOL.length;
  const col=PCOL[rp.ci],skin=toon(0xffd5b5),shirt=toon(new THREE.Color(col).getHex()),pants=toon(0x343a40),dark=toon(0x22223b);
  const g=new THREE.Group();g.rotation.order='YXZ';const body=new THREE.Group();g.add(body);
  const box=(w,hh,d,m,x,y,z,par)=>{const q=outlined(new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m),.1);q.position.set(x,y,z);(par||body).add(q);return q};
  rp.legs=[];for(const sx of[-1,1]){const pv=new THREE.Group();pv.position.set(sx*.17,.8,0);body.add(pv);rp.hits.push(box(.25,.8,.27,pants,0,-.4,0,pv));box(.27,.14,.38,dark,0,-.76,.06,pv);rp.legs.push(pv)}
  rp.hits.push(box(.64,.76,.36,shirt,0,1.17,0));
  rp.arm=new THREE.Group();rp.arm.position.set(-.4,1.5,0);body.add(rp.arm);box(.17,.62,.17,shirt,0,-.29,0,rp.arm);box(.1,.5,.14,dark,0,-.8,0,rp.arm);rp.arm.rotation.x=-1.45;
  const arm2=new THREE.Group();arm2.position.set(.4,1.5,0);body.add(arm2);box(.17,.62,.17,shirt,0,-.29,0,arm2);arm2.rotation.x=-1.1;arm2.rotation.z=.4;rp.arm2=arm2;
  const head=outlined(new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),skin),.1);head.position.y=1.84;body.add(head);head.userData.head=true;rp.hits.push(head);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.32,12,8,0,Math.PI*2,0,Math.PI*.45),shirt);cap.position.y=1.88;body.add(cap);
  const visor=new THREE.Mesh(new THREE.BoxGeometry(.36,.05,.22),shirt);visor.position.set(0,1.93,.3);body.add(visor);
  for(const sx of[-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0x22223b}));eye.position.set(sx*.12,1.87,.27);body.add(eye)}
  for(const m of rp.hits)m.userData.rp=rp;
  rp.tag=nameTag(rp.name,col);rp.tag.position.y=2.5;g.add(rp.tag);rp.tagName=rp.name;
  rp.g=g;rp.body=body;rp.shirt=shirt;scene.add(g);return rp;
}
function removeRP(rp){rp.gone=true;scene.remove(rp.g)}
function applyRP(rp,pr){
  const s=Array.isArray(pr.s)?pr.s:null,now=performance.now();
  if(s){const nx=+s[0]||0,ny=+s[1]||0,nz=+s[2]||0;
    if(rp.lt){const dts=(now-rp.lt)/1000;if(dts>.02){rp.vx=(nx-rp.tx)/dts;rp.vz=(nz-rp.tz)/dts}}else{rp.x=nx;rp.y=ny;rp.z=nz}
    rp.tx=nx;rp.ty=ny;rp.tz=nz;rp.tyaw=+s[3]||0;rp.pitch=+s[4]||0;rp.crouch=clamp(+s[5]||0,0,1);rp.w=s[6]|0;const f=s[7]|0;rp.down=!!(f&1);rp.dead=!!(f&2);rp.away=!!(f&4);rp.lt=now}
  rp.hp=+pr.hp||0;rp.tm=typeof pr.tm==='number'?pr.tm:-1;if(NET.teams&&rp.tm>=0&&rp.tmS!==rp.tm){rp.tmS=rp.tm;rp.shirt.color.set(TEAM_COL[rp.tm&1]);rp.tagName=''}rp.k=pr.k|0;rp.d=pr.d|0;rp.sc=pr.sc|0;rp.cls=String(pr.cl||'').slice(0,8);rp.dr=pr.dr?1:0;rp.pz=pr.pz?1:0;rp.ko=pr.ko?1:0;
  const nm=cleanName(pr.nm);if(nm!==rp.tagName){rp.name=nm;rp.tagName=nm;rp.g.remove(rp.tag);rp.tag=nameTag(nm,NET.teams&&rp.tm>=0?TEAM_COL[rp.tm&1]:PCOL[rp.ci]);rp.tag.position.y=2.5;rp.g.add(rp.tag)}
}
function updateRPs(dt){
  const k=1-Math.exp(-dt*14);
  for(const rp of rps.values()){
    if(!rp.lt){rp.g.visible=false;continue}
    rp.x+=(rp.tx-rp.x)*k;rp.y+=(rp.ty-rp.y)*k;rp.z+=(rp.tz-rp.z)*k;
    if(Math.hypot(rp.tx-rp.x,rp.tz-rp.z)>8){rp.x=rp.tx;rp.y=rp.ty;rp.z=rp.tz}
    let da=rp.tyaw-rp.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));rp.yaw+=da*k;
    rp.g.visible=!rp.dead;rp.g.position.set(rp.x,rp.y,rp.z);rp.g.rotation.y=rp.yaw+Math.PI;
    const spd=Math.min(1,Math.hypot(rp.vx,rp.vz)/6);rp.t+=dt*8*spd;const w=Math.sin(rp.t)*spd;
    rp.legs[0].rotation.x=w*.7;rp.legs[1].rotation.x=-w*.7;rp.arm.rotation.x=-1.45-rp.pitch*.8;if(rp.ham>0||rp.hamG&&rp.hamG.visible){rp.ham-=dt;if(!rp.hamG){rp.hamG=hammerMesh();rp.hamG.scale.setScalar(1.7);rp.hamG.position.set(0,-.62,0);rp.hamG.rotation.x=Math.PI/2;rp.arm.add(rp.hamG)}const on=rp.ham>0,u=.8-rp.ham,c=t=>Math.max(0,1-Math.abs(u-t)/.12);rp.hamG.visible=on;rp.arm.children[1].visible=!on;if(on)rp.arm.rotation.x=-2.35+1.05*Math.max(c(.32),c(.56))}
    if(rp.knf!==undefined&&rp.knf<9){const u=rp.knf+=dt,T=rp.knfH?.75:.46,out=rp.knfH?.45:.2,A=rp.arm2;if(!rp.knfG){rp.knfG=knifeMesh();rp.knfG.scale.setScalar(2);rp.knfG.position.set(0,-.66,0);rp.knfG.rotation.set(Math.PI,0,0);A.add(rp.knfG)}const on=u<T;rp.knfG.visible=on;A.scale.y=1;A.position.z=0;if(!on){rp.knf=9;A.rotation.x=-1.1;A.rotation.z=.4}else{const c=clamp(u/.075,0,1),f=u<out?Math.pow(clamp((u-.075)/.075,0,1),2):1-clamp((u-out)/.1,0,1),b=1-clamp((u-T+.14)/.14,0,1),k=c*b;A.rotation.x=-1.1+(-.35*(1-f)-.45*f)*k;A.rotation.z=.4-.5*k*f;A.position.z=(-.28*(1-f)+.32*f)*k}}
    rp.body.scale.y=1-.28*rp.crouch;rp.g.rotation.x=rp.down?-1.3:0;rp.body.position.y=rp.down?.3:0;
    rp.tag.position.y=rp.down?.9:2.5-.5*rp.crouch;
  }
}

/* --- world snapshot (co-op host -> everyone) --- */
const DOBJ=[];
function doorMask(){let m=0;DOBJ.forEach((o,i)=>{if(o.open)m|=1<<i});return m}
function barrelMask(){let m=0;barrels.forEach((b,i)=>{if(b.alive)m|=1<<i});return m}
function netSnapshot(){
  return{bx:ZB?ZB.site:-1,hr:houndRound?1:0,nh:nextHound,ob:[obj.step,obj.mask,Math.ceil(obj.t),...obj.picks,POWER?1:0,Math.round(obj.hp),obj.idle,obj.vt>0?[Math.ceil(obj.vt),...obj.cand]:0,obj.champ],wv:wave,ts:toSpawn,wt:waveTotal,dn:doorMask(),bm:barrelMask(),
    e:enemies.slice(0,26).map(e=>[e.id,typeOf(e),Math.round(e.x*10),Math.round(e.y*10),Math.round(e.z*10),Math.round(e.g.rotation.y*100),Math.round(e.hp*10),(e.state==='aim'&&e.los&&e.kind==='sniper'?1:0)|(e.atkT>0?2:0)|(e.fuse>0?4:0)|(e.hound&&e.dashT>0?8:0)|(e.mgP?8<<(e.mgP===1?1:e.mgP+1):e.tough&&e.rushT>0?32:0),Math.round((e.crawl||0)*100),e.clb?0:e.jmp&&e.clp?500+Math.round(e.clp.jp*100):e.clp?Math.round(e.clp.t*100)+1:0,climbPack(e),e.bar?e.bar.idx*4+(e.wph==='tear'?2:e.wph==='climb'?3:1):0]),
    dr:drops.map(d=>[d.id,PU.indexOf(d.p),R1(d.x),R1(d.y),R1(d.z)]),bb:mode==='zombie'?BARS.map(b=>b.boards):null};
}
function removeBarrelQuiet(b){if(!b.alive)return;b.alive=false;b.deadAt=performance.now();scene.remove(b.m);shootables.splice(shootables.indexOf(b.m),1);boxes.splice(boxes.indexOf(b.box),1);buildNav(b.box)}
function applyWorld(W){
  const wv=W.wv|0,list=Array.isArray(W.e)?W.e:[];
  const hr=!!W.hr;nextHound=W.nh|0||nextHound;if(hr&&!houndRound){lastHound=null;setTimeout(()=>{callout('THUNDER HOUNDS!','#74c0fc');sfx('thunder',{v:1.1,j:0});sfx('howl',{v:1.6,d:.9,gap:.5});sfx('howl',{v:1,d:1.7,r:1.18,pan:.6,gap:.5})},500)}houndRound=hr;
  if(Array.isArray(W.ob)){if(W.ob[6])setPower(true);const o=W.ob,first=!NET.synced,pk=o.slice(3,6).map(v=>clamp(v|0,0,5));if(pk.join()!==obj.picks.join()){obj.picks=pk;objShow()}
    if(first){obj.step=Math.min(o[0]|0,3);obj.mask=o[1]|0;objShow()}else objSet(o[1]|0,o[0]|0);if(Math.abs(obj.t-(+o[2]||0))>1.5)obj.t=+o[2]||0;
    if(o.length>7){obj.hp=clamp(+o[7]||0,0,100);obj.idle=o[8]|0;const v=Array.isArray(o[9])?o[9]:null;if(v){obj.cand=v.slice(1,9).map(c=>[String(c[0]),c[1]|0]);if(Math.abs(obj.vt-(v[0]|0))>1.5)obj.vt=clamp(v[0]|0,0,10)}else obj.vt=0;obj.champ=String(o[10]||'')}}
  if(mode==='zombie'&&Number.isInteger(W.bx))boxSync(W.bx);
  if(state==='over')return;
  if(!NET.synced){NET.synced=true;if(mode==='zombie'&&wv>1){cash+=Math.min(wv*250,5000);popup('Late join bonus +$'+Math.min(wv*250,5000),'#b5e48c')}wave=wv;waveDone=(W.ts|0)+list.length===0&&wv>0}
  else if(wv>wave){wave=wv;netWaveStarted()}
  toSpawn=W.ts|0;waveTotal=W.wt|0;
  if(mode==='zombie'){const dm=W.dn|0;DOBJ.forEach((o,i)=>{if((dm>>i)&1&&!o.open)openDebrisIdx(i,true)})}
  {const bm=W.bm|0,now=performance.now();barrels.forEach((b,i)=>{const alive=(bm>>i)&1;
    if(!alive&&b.alive&&!pendingBooms.some(p=>p.b===b))removeBarrelQuiet(b);
    else if(alive&&!b.alive&&now-(b.deadAt||0)>4000){b.alive=true;scene.add(b.m);shootables.push(b.m);boxes.push(b.box);buildNav(b.box)}})}
  const ids=new Set();
  for(const a of list){if(!Array.isArray(a))continue;const id=a[0]|0,ty=a[1]|0;ids.add(id);let e=enemyById(id);
    if(!e){if((mode==='zombie')!==(ty>=10))continue;spawnEnemy({id,ty,x:a[2]/10,y:a[3]/10,z:a[4]/10});e=enemyById(id);if(!e)continue;e.sp=.2}
    e.pnt=e.nt;e.nt=[a[2]/10,a[3]/10,a[4]/10,a[5]/100];e.hp=a[6]/10;if(e.boss)e.maxHp=Math.max(e.maxHp,e.hp);e.nfl=a[7]|0;e.ncr=(a[8]|0)/100;{const f9=a[9]|0;e.nct=f9>0&&f9<500?(f9-1)/100:-1;e.njp=f9>=500?(f9-500)/100:-1}e.ncb=a[10]||0;e.nwb=a[11]|0;e.missN=0}
  for(const e of enemies.slice())if(!ids.has(e.id)){e.missN=(e.missN||0)+1;if(e.missN>8)killEnemy(e,'nuke','~')}
  if(wave>0&&toSpawn+list.length===0&&!waveDone){waveDone=true;onWaveCleared()}
  // power-up drops
  if(Array.isArray(W.bb)){const now=performance.now();W.bb.forEach((n,i)=>{const b=BARS[i];if(!b||now-b.rebT<1200)return;n=n|0;while(b.boards>n)tearBoard(b);if(b.boards<n)setBoards(b,n)})}
  const dids=new Set();for(const a of Array.isArray(W.dr)?W.dr:[]){const id=a[0]|0;dids.add(id);if(!drops.some(d=>d.id===id)&&PU[a[1]|0])spawnDrop(PU[a[1]|0],+a[2],+a[4],+a[3],id)}
  for(let i=drops.length-1;i>=0;i--)if(!dids.has(drops[i].id)){scene.remove(drops[i].g);drops.splice(i,1)}
  hud();
}
function netWaveStarted(){
  if(!NET.host)newRound();waveDone=false;waveHurt=false;P.gren=Math.min(4,(P.gren||0)+1);
  if(mode!=='zombie'){ammoW=WEAPONS.map((w,i)=>magOf(i));ammo=ammoW[cw];reloading=false}
  banner((mode==='zombie'?'Round ':'Wave ')+wave);sfx('sting_round',{ui:true,j:0,gap:2});
  if(P.dead&&NET&&NET.coop){const a=[...rps.values()].filter(r=>!r.down&&!r.dead&&r.lt);const t=a.length?pick(a):null;
    P.dead=false;P.down=false;P.hp=MOD.maxHp;invulnT=2;if(t){P.x=t.x+1;P.z=t.z+1;P.y=t.y}else{[P.x,P.z]=START;P.y=0}P.vy=0;callout('BACK IN THE FIGHT','#06d6a0')}
}
// joined players: draw the host's flash-step once it lands, from where it set off
function houndFlash(e){const on=e.nfl&8;
  if(on){if(!e.dFrom)e.dFrom=e.pnt||e.nt;return}
  const f=e.dFrom;if(!f)return;e.dFrom=null;const dx=e.nt[0]-f[0],dz=e.nt[2]-f[2],d=Math.hypot(dx,dz);if(d>.3&&d<8)houndStreak({g:e.g,x:f[0],y:e.nt[1],z:f[2]},dx/d,dz/d,d)}
function netClientEnemies(dt){
  const k=1-Math.exp(-dt*12);
  for(const e of enemies){
    if(!e.nt)continue;const px=e.x,pz=e.z;
    e.x+=(e.nt[0]-e.x)*k;e.y+=(e.nt[1]-e.y)*k;e.z+=(e.nt[2]-e.z)*k;
    if(Math.hypot(e.nt[0]-e.x,e.nt[2]-e.z)>6){e.x=e.nt[0];e.y=e.nt[1];e.z=e.nt[2]}
    let da=e.nt[3]-e.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));e.g.rotation.y+=da*k;
    const amt=Math.min(1,Math.hypot(e.x-px,e.z-pz)/Math.max(dt,1e-3)/2.5);e.t+=KINDS[e.kind]?KINDS[e.kind].cad*(e.clp?0:Math.min(1,Math.hypot(e.x-px,e.z-pz))):dt*(e.hound?13:e.runner?11:6)*amt;const w=Math.sin(e.t)*amt;
    e.legs[0].rotation.x=w*.7;e.legs[1].rotation.x=-w*.7;
    if(e.hound){if(e.arriveT>0){e.arriveT-=dt;if(e.arriveT<=0)e.g.visible=true}houndAnim(e,amt);houndFlash(e)}else if(e.zombie){const lift=e.nfl&2?.9:0;e.arms[0].rotation.x=-1.4-lift+Math.sin(e.t*.7)*.12;e.arms[1].rotation.x=-1.4-lift-Math.sin(e.t*.7)*.12}else e.arms[0].rotation.x=-w*.6;
    if(e.tough&&!e.boss){const p=e.nfl&16?1:e.nfl&64?2:e.nfl&128?3:0;if(p===1&&e.mgP!==1)roarAt(e);e.mgP=p;e.rushT=e.nfl&32?.1:0}
    if(e.nfl&4){if(!(e.fuse>0))lightFuse(e);e.fuse=Math.min(1,(e.fuse||0)+dt/FUSE_T)}else e.fuse=0;
    if(e.zombie&&climbClient(e,dt)){}else if(e.zombie&&e.knees&&e.njp>=0){                                   // [Z18] same drop-down jump as the host
      e.clp=jumpChannels(e.njp);e.crawl=.001;e.g.rotation.x=e.clp.th;crawlLimbs(e,e.crawl);
      if(e.njp>=1&&!e.jland){e.jland=true;sfx('fall',{x:e.x,z:e.z,y:e.y});puff(new THREE.Vector3(e.x,e.y+.1,e.z),0xbfb3a1,8,3)}}
    else if(e.zombie&&winClient(e,dt)){}
    else if(e.zombie&&e.knees&&e.nct>=0){                              // [Z17] same window dive as the host
      if(e.clT==null||Math.abs(e.clT-e.nct)>.3)e.clT=e.nct;else e.clT=Math.min(CLIMB,e.clT+dt+(e.nct-e.clT)*.1);
      e.clp=climbChannels(e.clT);e.crawl=Math.max(.001,e.clp.th/(Math.PI/2));e.g.rotation.x=e.clp.th;crawlLimbs(e,e.crawl);
      if(e.clT>=.74&&!e.landed){e.landed=true;const ry=e.g.rotation.y;climbLand(e,e.x+Math.sin(ry)*e.s,e.y,e.z+Math.cos(ry)*e.s)}}
    else{if(e.clp){climbDone(e);e.clT=null;e.crawl=0;e.jland=false}
      e.crawl=(e.crawl||0)+((e.ncr||0)-(e.crawl||0))*k;e.g.rotation.x=e.crawl*Math.PI/2;if(e.crawl>.02)crawlLimbs(e,e.crawl)}
    e.sp=Math.min(1,(e.sp||0)+dt*2);e.g.position.set(e.x,e.y+Math.abs(w)*.06*e.s,e.z);e.g.scale.setScalar(e.s);
    e.flash=Math.max(0,e.flash-dt);{const em=e.flash>0?0xffffff:0x000000;for(const m of e.mats)m.emissive.setHex(em)}
    if(e.fl.isMesh){e.flT-=dt;e.fl.visible=e.flT>0}
    if(e.kind==='sniper'){
      if(e.nfl&1){let t=P,bd=1e9;for(const c of[P,...rps.values()]){const d=Math.hypot(c.x-e.x,c.z-e.z);if(d<bd){bd=d;t=c}}
        if(!e.laser){e.laser=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xff2020,transparent:true}));e.laser.frustumCulled=false;scene.add(e.laser)}
        e.muz.getWorldPosition(eMz);const pa=e.laser.geometry.attributes.position;pa.setXYZ(0,eMz.x,eMz.y,eMz.z);pa.setXYZ(1,t.x,t.y+1.35,t.z);pa.needsUpdate=true;
        e.laser.material.opacity=.4+.5*(Math.sin(pulseT*30)*.5+.5);e.laser.visible=true}
      else if(e.laser)e.laser.visible=false}
  }
}
function netBecomeHost(){ // host left: take over the simulation with what we have
  for(const e of enemies){e.state='hunt';e.path=null;e.cover=-1;e.sp=1;e.tgt=null;e.nt=null;
    const b=e.nwb>0&&BARS[(e.nwb-1)>>2],c=(e.nwb-1)&3;if(b){climbDone(e);e.crawl=0;e.g.rotation.x=0;e.bar=b;e.wph=c===1?'tear':c===2?'climb':'approach';e.tearT=.7;e.climbT=0;e.landed=false}} // still outside a window: carry on from there
  waveDelay=mode==='zombie'?8:2.5;popup('You are now hosting the match','#74c0fc');
}

/* --- events --- */
function netHandle(x,from,rp){
  if(!x||typeof x!=='object')return;
  switch(x.t){
    case 's':if(Array.isArray(x.a)&&Array.isArray(x.b)){tracer(V3(x.a),V3(x.b),.06);if((x.w|0)>=0)gunAt((WEAPONS[x.w|0]||WEAPONS[0]).snd||'pistol',+x.a[0],+x.a[2],.85)}break;
    case 'pj':remoteProj(x);break;
    case 'wn':ARS.net(x,from);break;                                                       // wonder guns, upgrade effects, monkey bombs (arsenal.js)
    case 'bl':{const o=PRESET[x.o];if(o)blast(+x.x||0,+x.y||0,+x.z||0,clamp(+x.sc||.6,.2,1.2),o,from,clamp(+x.k||1,.2,12))}break;
    case 'br':{const b=barrels[x.i|0];if(b&&b.alive)queueBoom(b,0,from)}break;
    case 'eh':if(NET.host){const e=enemyById(x.id|0);if(e){if(x.m&&rp){const dx=e.x-rp.x,dz=e.z-rp.z,d=Math.hypot(dx,dz)||1;e.kb=[dx/d*1.6,dz/d*1.6];e.stagT=.6;e.atkT=0;e.atkCd=.6}
      gunHit(e,new THREE.Vector3(e.x,e.y+1.2,e.z),x.h===2?2:!!x.h,clamp(+x.d||1,0,400),from,Number.isInteger(x.w)?x.w:-1,clamp(+x.s||1,0,20))}}break;
    case 'kill':if(!NET.host){const e=enemyById(x.id|0);if(e)killEnemy(e,String(x.how||'shot'),String(x.by||'~'))}break;
    case 'dmg':if(x.to===NET.me){damage(clamp(+x.n||0,0,100),+x.sx,+x.sz,undefined,!!x.p);if(mode==='zombie')P.slowT=1.4}break;
    case 'tr':if(Array.isArray(x.a)&&Array.isArray(x.b)){tracer(V3(x.a),V3(x.b),.08);gunAt('rifle',+x.a[0],+x.a[2],.8)}break;
    case 'ac':if(Array.isArray(x.a)&&Array.isArray(x.b))spitAcid(x.a.map(v=>+v||0),x.b.map(v=>+v||0));break;
    case 'sl':startSlam(+x.x||0,+x.y||0,+x.z||0,x.i|0,clamp(+x.T||.9,.5,2));break;
    case 'boss':callout('THE FOREMAN HAS ARRIVED!','#ff5d73');sfx('sting_boss',{ui:true,j:0});sfx('boss',{v:.8,d:.7});break;
    case 'ob':if(NET.host)objDo(String(x.a),clamp(x.i|0,0,7),from);break;
    case 'door':if(mode==='zombie')openDebrisIdx(x.i|0,true);break;
    case 'ml':if(rp){rp.knf=0;rp.knfH=!!x.h;sfx(SMAP.knife?'knife':'melee',{x:rp.x,y:rp.y,z:rp.z});const e=x.id>=0&&enemyById(x.id|0);if(e){sfx('knife_hit',{x:e.x,y:e.y,z:e.z,d:.15});if(NET.host){e.stagT=.5;e.atkT=0;e.atkCd=Math.max(e.atkCd||0,.6)}}}break; // a teammate stabs
    case 'hm':{if(rp)rp.ham=.8;const b=BARS[x.i|0],n=clamp(x.n|0,1,6);if(b&&!NET.host&&b.boards<n){setBoards(b,n);b.rebT=performance.now();hammerBoard(b)}}break; // a teammate is hammering
    case 'rb':if(NET.host&&BARS[x.i|0])rebuildBoard(BARS[x.i|0]);break;
    case 'pu':if(NET.host)hostPickup(x.id|0);break;
    case 'puOn':applyPU(x.id|0,x.p|0);break;
    case 'ph':if(x.to===NET.me&&NET.mode==='dm'&&!P.dead)damage(clamp(+x.n||0,0,200),rp?rp.x:undefined,rp?rp.z:undefined,from);break;
    case 'died':onDied(from,String(x.by||''),rp);break;
    case 'rev':if(x.to===NET.me)getRevived(rp);break;
    case 'over':if(NET.coop&&state!=='over'&&from===NET.hostPeer)gameOver();break;
    case 'win':if(NET.mode==='dm'&&state!=='over')dmResults(String(x.p||''),x.tm|0);break;
    case 'restart':if(from===NET.hostPeer)netRestartLocal(false);break;
  }
}
function remoteProj(x){
  if(!Array.isArray(x.p)||!Array.isArray(x.v))return;const p=V3(x.p),v=V3(x.v);if(x.k===5){ARS.monk(p,v,true,String(x.id||''));return}
  if(x.k===1){const m=outlined(new THREE.Mesh(nadeGeo,nadeMat),.15),led=new THREE.Mesh(new THREE.SphereGeometry(.03,6,4),nadeLed);led.position.y=.078;m.add(led);m.position.copy(p);scene.add(m);nades.push({m,led,v,t:2.1,vis:true})}
  else{const l=v.length()||1;gunAt(x.k===2?'zap':x.k===3?'launcher':'bow',p.x,p.z);if(x.k===2)spawnZap(p,v,1,true);else if(x.k===3)spawnGL(p,v,1,true);else spawnArrow(p,v.clone().divideScalar(l),l,0,true)}
}
function netBoom(o,x,y,z,sc,k=1){if(NET)netSend({t:'bl',o,x:R1(x),y:R1(y),z:R1(z),sc,k:+k.toFixed(2)});blast(x,y,z,sc,PRESET[o],NET?NET.me:undefined,k)}
function pvpHit(rp,head,dmg,p){
  if(rp.dead||(NET.teams&&rp.tm===NET.tm))return;const n=Math.round(dmg*(head?2:1));netSend({t:'ph',to:rp.peer,n,h:head?1:0});
  if(p){puff(p,0xffffff,4,3);puff(p,0xff5d73,4,3)}
  const h=$('hit');h.classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!h.classList.contains('kill'))h.classList.remove('on')}));sfx('hit',{ui:true,r:head?1.3:1});if(p)sfx('flesh',{x:p.x,z:p.z});
}
function hostPickup(id){const i=drops.findIndex(d=>d.id===id);if(i<0)return;const d=drops[i];netSend({t:'puOn',id,p:PU.indexOf(d.p)});applyPU(id,PU.indexOf(d.p))}
function applyPU(id,pi){const i=drops.findIndex(d=>d.id===id);if(i>=0){scene.remove(drops[i].g);drops.splice(i,1)}if(PU[pi])collectPU(PU[pi])}

/* --- co-op: downed + revive --- */
function goDown(){P.down=true;P.hp=0;P.bleed=30;P.revT=0;callout('DOWN!','#ff5d73');sfx('down',{ui:true,j:0});losePerks()}
function getRevived(rp){if(!P.down)return;P.down=false;P.hp=MOD.maxHp*.5;invulnT=1.5;callout('REVIVED'+(rp?' BY '+rp.name.toUpperCase():''),'#06d6a0');sfx('m_bell',{ui:true,r:1.5,j:0})}
let nearDown=null;
function netRevive(dt){
  nearDown=null;if(!NET||!NET.coop||state!=='play'||P.down||P.dead){P.revT=0;return}
  for(const r of rps.values())if(r.down&&!r.dead&&Math.hypot(r.x-P.x,r.z-P.z)<2.3&&Math.abs(r.y-P.y)<1.4){nearDown=r;break}
  const el=$('prompt');
  if(!nearDown){P.revT=0;return}
  if(keys.KeyE){P.revT=(P.revT||0)+dt;el.textContent='Reviving '+nearDown.name+'… '+Math.min(100,Math.round(P.revT/3*100))+'%';
    if(P.revT>=3){netSend({t:'rev',to:nearDown.peer});award(150,'REVIVE','#06d6a0',false);P.revT=0}}
  else{P.revT=0;el.textContent='[Hold E]  Revive '+nearDown.name}
  el.classList.remove('poor');el.style.display='block';
}

/* --- deathmatch --- */
function dmSpawn(){
  let best=DM_SPAWNS[0],bd=-1;for(const s of DM_SPAWNS){let m=1e9;for(const r of rps.values())if(!r.dead&&r.lt)m=Math.min(m,Math.hypot(r.x-s[0],r.z-s[1])+Math.abs(r.y-s[2])*3);m+=Math.random()*4;if(m>bd){bd=m;best=s}}
  P.x=best[0];P.z=best[1];P.y=best[2];P.vy=0;P.vx=P.vz=0;
}
function dmDie(by){
  P.dead=true;P.hp=0;P.deaths=(P.deaths||0)+1;P.respT=3.5;netSend({t:'died',by:by||''});
  const killer=by&&by!==NET.me?rps.get(by):null;feedMsg(killer?killer.name+'  ▸  '+myName:myName+'  ✕');
  callout(killer?'KILLED BY '+killer.name.toUpperCase():'YOU DIED','#ff5d73');sfx('down',{ui:true,j:0});hud();
}
function dmRespawn(){dmSpawn();P.dead=false;P.hp=100;invulnT=1.6;P.gren=2;ammoW=WEAPONS.map((w,i)=>magOf(i));ammo=ammoW[cw];reloading=false;hud()}
function onDied(from,by,rp){
  const victim=rp?rp.name:'?',killer=by===NET.me?myName:by&&rps.get(by)?rps.get(by).name:null;
  feedMsg(killer&&by!==from?killer+'  ▸  '+victim:victim+'  ✕');
  if(NET.mode==='dm'&&by===NET.me&&from!==NET.me&&state!=='over'){
    P.k=(P.k||0)+1;combo=comboT>0?combo+1:1;comboT=3.5;award(100,'KILLED '+victim.toUpperCase(),'#ff5d73');sfx('stamp',{ui:true});
    const h=$('hit');h.classList.add('kill','on');clearTimeout(h._t);h._t=setTimeout(()=>h.classList.remove('kill','on'),220);
    if(NET.teams?teamKills()[NET.tm]>=TDM_GOAL:P.k>=DM_GOAL){netSend({t:'win',p:NET.me,tm:NET.tm});dmResults(NET.me,NET.tm)}hud()}
}
function teamKills(){const n=[0,0];if(NET.tm>=0)n[NET.tm]+=P.k||0;for(const r of rps.values())if(r.lt&&r.tm>=0)n[r.tm&1]+=r.k||0;return n}
function standings(){const rows=[{tm:NET?NET.tm:-1,name:myName,k:P.k||0,d:P.deaths||0,sc:score,me:true,ci:-1,hp:P.hp,down:P.down,dead:P.dead}];
  for(const r of rps.values())if(r.lt)rows.push({tm:r.tm,name:r.name,k:r.k,d:r.d,sc:r.sc,ci:r.ci,hp:r.hp,down:r.down,dead:r.dead});
  return rows.sort((a,b)=>NET&&NET.mode==='dm'?(NET.teams?a.tm-b.tm:0)||b.k-a.k||a.d-b.d:b.sc-a.sc)}
function dmResults(winner,team){
  state='over';if(document.pointerLockElement)document.exitPointerLock();
  const wName=winner===NET.me?myName:rps.get(winner)?rps.get(winner).name:'Someone';
  const rows=standings().map((r,i)=>'<tr'+(r.me?' class="me"':'')+'><td>'+(i+1)+'</td><td>'+(NET.teams&&r.tm>=0?'<span style="color:'+TEAM_COL[r.tm]+'">'+TEAM_NAME[r.tm]+'</span> ':'')+esc(r.name)+'</td><td>'+r.k+'</td><td>'+r.d+'</td><td>'+kdOf(r.k,r.d)+'</td></tr>').join('');
  const gain=(P.k||0)*30+50;xp+=gain;try{localStorage.setItem('wm-xp',xp)}catch(e){}
  screen('over',NET.teams?(team===NET.tm?'Your team wins!':TEAM_NAME[team&1]+' team wins!'):winner===NET.me?'You win!':wName+' wins!',(NET.teams?'Red <b>'+teamKills()[0]+'</b> &middot; Blue <b>'+teamKills()[1]+'</b>':'')+'<table class="res"><tr><th>#</th><th>Player</th><th>K</th><th>D</th><th>K/D</th></tr>'+rows+'</table><b style="color:#2b8a3e">+'+gain+' XP</b>');
}
function netRestartLocal(isHost){
  resetGame();if(isHost){netSend({t:'restart'});beginPlay()}
  else{state='paused';screen('pause','Match restarted','The host started a new '+MODE_NAME[NET.md]+' match. Jump back in!')}
}

/* --- HUD: player list, kill feed, scoreboard, down message --- */
function feedMsg(t){const el=document.createElement('div');el.className='fi';el.textContent=t;$('feed').prepend(el);setTimeout(()=>el.remove(),6000);while($('feed').children.length>5)$('feed').lastChild.remove()}
function kdOf(k,d){return(d?k/d:k).toFixed(2)}
function renderPList(){
  const el=$('plist'),bd=$('board');if(!NET){el.innerHTML='';bd.style.display='none';return}
  if(NET.mode==='dm')el.innerHTML='<div class="pl hint">Hold <b>Tab</b> for the scoreboard</div>';
  else{const rows=[{name:myName+' (you)',ci:-1,hp:P.hp,down:P.down,dead:P.dead,me:true},...[...rps.values()].filter(r=>r.lt).map(r=>({name:r.name,ci:r.ci,hp:r.hp,down:r.down,dead:r.dead,away:r.away}))];
    el.innerHTML=rows.map(r=>'<div class="pl"><i style="background:'+(r.ci<0?'#fff':PCOL[r.ci])+'"></i><span>'+esc(r.name)+'</span>'+
      (r.dead?'<em>out</em>':r.down?'<em class="dn">DOWN</em>':'<s><u style="width:'+Math.min(100,clamp(r.hp,0,200)/(r.me?MOD.maxHp:100)*100)+'%"></u></s>')+(r.away?'<em>paused</em>':'')+'</div>').join('')}
  if(!keys.Tab||state==='over'){bd.style.display='none';return}
  const sr=standings();bd.className=NET.mode==='dm'?'dm':'';
  if(NET.mode==='dm'){
    const lead=sr.length?sr[0].k:0;
    bd.innerHTML='<h3>'+MODE_NAME[NET.md]+'</h3><div class="sub">First to '+(NET.teams?TDM_GOAL:DM_GOAL)+' kills · '+sr.length+' player'+(sr.length>1?'s':'')+' · match '+esc(NET.code)+'</div>'+
      '<table class="sb"><tr><th>#</th><th>Player</th><th>Kills</th><th>Deaths</th><th>K/D</th><th></th></tr>'+
      sr.map((r,i)=>'<tr class="'+(r.me?'me ':'')+(r.k===lead&&lead>0?'lead':'')+'"><td>'+(i+1)+'</td><td><i style="background:'+(NET.teams&&r.tm>=0?TEAM_COL[r.tm]:r.me?'#fff':PCOL[r.ci])+'"></i>'+esc(r.name)+(r.me?' (you)':'')+'</td><td>'+r.k+'</td><td>'+r.d+'</td><td>'+kdOf(r.k,r.d)+'</td><td class="st">'+(r.dead?'respawning':'')+'</td></tr>').join('')+
      '</table><div class="ft">Release Tab to close</div>';
  }else{
    bd.innerHTML='<h3>'+MODE_NAME[NET.md]+' · match '+esc(NET.code)+'</h3><table class="res"><tr><th>Player</th><th>Score</th></tr>'+
      sr.map(r=>'<tr'+(r.me?' class="me"':'')+'><td>'+esc(r.name)+'</td><td>'+r.sc+'</td></tr>').join('')+'</table>';
  }
  bd.style.display='block';
}
function downMsg(still){
  const el=$('downmsg');let t='';
  if(still&&!NET.host)t=(rps.get(NET.hostPeer)||{name:'The host'}).name+' paused the match';
  else if(NET&&P.down)t='DOWN — a teammate can revive you (hold E) · '+Math.ceil(P.bleed||0)+'s';
  else if(NET&&P.dead)t=NET.mode==='dm'?'Respawning in '+Math.max(0,Math.ceil(P.respT||0))+'…':'You bled out — you’ll respawn next '+(mode==='zombie'?'round':'wave')+SPEC.label();
  if(el.textContent!==t)el.textContent=t;el.style.display=t?'block':'none';
}

/* --- per-frame network tick --- */
// [N2] what the last send to the room said: claude.ai can refuse one, and then nobody sees this player or their match
let netErr='',lastPush=0;
// [C5] the guns on your body: only a real loadout (deathmatch gives everyone everything)
function carriedGuns(){const a=[];owned.forEach((o,i)=>{if(o)a.push(i)});return a.length<4?a.join('.'):''}
function netPush(){
  lastPush=performance.now();
  const s=[R1(P.x),R1(P.y),R1(P.z),+P.yaw.toFixed(2),+P.pitch.toFixed(2),+(+P.crouch||0).toFixed(1),cw,(P.down?1:0)|(P.dead?2:0)|(state!=='play'?4:0)];
  const pr={g:NET.code,md:NET.md,mp:MAP,tm:NET.tm,jt:NET.jt,nm:myName,lk:LOOK.code,cl:CLS.id,cr:carriedGuns(),ko:P.koT>KO_RISE?1:0,s,hp:Math.max(0,Math.round(P.hp)),k:P.k||0,d:P.deaths||0,sc:score,dr:state==='draft'?1:0,pz:NET.host&&state==='paused'?1:0,lb:NET.lobby?1:0,ev:NET.evq,W:NET.host&&NET.coop?netSnapshot():null};
  // claude.ai refuses more than 4 KiB in one go, and then nothing at all gets through: thin out the climbing details first, then old events, then far zombies
  let json=JSON.stringify(pr);const big=n=>json.length+(json.match(/[^\x00-\x7f]/g)||[]).length*2>n;
  if(pr.W&&big(3600)){let n=0;for(const a of pr.W.e)if(a[10]&&++n>5)a[10]=0;json=JSON.stringify(pr)}
  while(big(3700)&&NET.evq.length>4){NET.evq.splice(0,3);pr.ev=NET.evq;json=JSON.stringify(pr)}
  while(big(3950)&&pr.W&&pr.W.e.length>6){pr.W.e=pr.W.e.slice(0,-3);json=JSON.stringify(pr)}
  // a copy goes to the room, so the platform can never lock the live event list
  ROOM.presence(JSON.parse(json)).then(()=>{netErr=''},e=>{const c=String(e&&(e.code||e.message)||'error').slice(0,60);
    if(c!==netErr){netErr=c;console.warn('room presence refused',c,e&&e.message);popup('Others cannot see you: '+c,'#ff5d73')}})}
// keep announcing even when the game loop is not running (a covered or background window)
setInterval(()=>{if(NET&&ROOM&&performance.now()-lastPush>900)netPush()},1000);
function netTick(dt,still){ // still: the host has paused, so nothing in the game may move on
  if(!NET||!ROOM)return;
  const peers=ROOM.peers(),meP=peers.find(p=>p.sameTab);if(meP)NET.me=meP.peer;if(!NET.me)return;
  const mates=peers.filter(p=>!p.sameTab&&p.presence&&p.presence.g===NET.code&&Array.isArray(p.presence.s));
  if(NET.grace>0){NET.grace-=dt;if(!mates.length){NET.host=false;NET.sendT-=dt;if(NET.sendT<=0){NET.sendT=.05;netPush()}return}NET.grace=0}
  let hp={jt:NET.jt,peer:NET.me,me:true};for(const p of mates){const jt=+p.presence.jt||0;if(jt<hp.jt||(jt===hp.jt&&p.peer<hp.peer))hp={jt,peer:p.peer}}
  const was=NET.host;NET.host=!!hp.me;NET.hostPeer=hp.peer;if(NET.host&&!was&&NET.synced&&NET.coop)netBecomeHost();if(NET.host)NET.synced=true;
  if(NET.teams&&NET.tm<0&&NET.split){NET.tm=mates.filter(p=>{const j=+p.presence.jt||0;return j<NET.jt||(j===NET.jt&&p.peer<NET.me)}).length%2;setTimeout(()=>callout('YOU ARE ON '+TEAM_NAME[NET?NET.tm:0].toUpperCase()+' TEAM',TEAM_COL[NET?NET.tm:0]),600)} // started from the lobby: alternate in join order
  if(NET.teams&&NET.tm<0){if(NET.host)NET.tm=0;else{const n=[0,0];for(const p of mates)if(p.presence.tm>=0)n[p.presence.tm&1]++;NET.tm=n[1]<n[0]?1:n[0]<n[1]?0:mates.length%2}setTimeout(()=>callout('YOU ARE ON '+TEAM_NAME[NET?NET.tm:0].toUpperCase()+' TEAM',TEAM_COL[NET?NET.tm:0]),600)}
  const seen=new Set();
  for(const p of mates){
    seen.add(p.peer);let rp=rps.get(p.peer);if(!rp){rp=makeRP(p);rps.set(p.peer,rp);feedMsg(cleanName(p.presence.nm)+' joined')}
    const pr=p.presence;if(pr!==rp.pres){rp.pres=pr;applyRP(rp,pr)}
    const ev=Array.isArray(pr.ev)?pr.ev:[];let last=NET.lastSeq[p.peer];
    if(last===undefined){NET.lastSeq[p.peer]=ev.reduce((m,x)=>Math.max(m,+(x&&x.q)||0),0)}
    else for(const x of ev){const q=+(x&&x.q)||0;if(q>NET.lastSeq[p.peer]){NET.lastSeq[p.peer]=q;try{netHandle(x,p.peer,rp)}catch(err){}}}
    if(!NET.host&&p.peer===NET.hostPeer&&pr.W&&pr.W!==NET.lastW){NET.lastW=pr.W;try{applyWorld(pr.W)}catch(err){}}
  }
  for(const[peer,rp]of rps)if(!seen.has(peer)){removeRP(rp);rps.delete(peer);delete NET.lastSeq[peer];feedMsg(rp.name+' left')}
  updateRPs(dt);
  // timers that run even while paused
  const gd=still?0:dt;
  if(P.down){P.bleed-=gd;if(P.bleed<=0){P.down=false;P.dead=true;callout('BLED OUT','#ff5d73')}}
  if(P.dead&&NET.mode==='dm'&&state!=='over'){P.respT-=gd;if(P.respT<=0)dmRespawn()}
  if(NET.coop&&NET.host&&state!=='over'&&(P.down||P.dead)&&[...rps.values()].every(r=>r.down||r.dead||!r.lt)){netSend({t:'over'});netPush();gameOver()}
  if(!still)netRevive(dt);downMsg(still);
  NET.sendT-=dt;if(NET.sendT<=0){NET.sendT=.05;netPush()}
  NET.uiT-=dt;if(NET.uiT<=0){NET.uiT=keys.Tab?.1:.25;renderPList();if(NET.mode==='dm')hud()}
}
function netWaitDraft(dt){if(!NET||mode!=='base')return false;const any=state==='draft'||[...rps.values()].some(r=>r.dr);if(!any){NET.dw=0;return false}NET.dw+=dt;return NET.dw<25}

/* --- lobby / multiplayer menu --- */
let joinWant='';try{const j=JSON.parse(localStorage.getItem('wm-join')||'null');if(j&&Date.now()-j.t<60000)joinWant=j.c;localStorage.removeItem('wm-join')}catch(e){}
function mpRender(){
  const st=$('mpstat');if(!st)return;
  if(roomState==='wait')st.textContent='Connecting…';
  else if(roomState==='none'||!ROOM)st.textContent=roomState==='slow'?'Still trying to connect. Check your internet connection.':'You are not connected to multiplayer. Reload the page to try again.';
  else st.textContent=joinWant?'The map is loaded. Press Join to jump in.':window.WM_NETFAIL&&Date.now()-window.WM_NETFAIL<60000?'One player could not be reached. Their network or yours may block direct connections. ':'Players connected right now, you included: '+ROOM.peers().length+'.'+(netErr?' Last send was refused: '+netErr+'.':'');
  document.querySelectorAll('[data-host],#m-host').forEach(b=>b.disabled=!ROOM);
  $('host-sub').textContent=ROOM?'Pick a game mode, then a map':roomState==='wait'?'Connecting…':'Not connected to multiplayer';if($('ov').classList.contains('maps'))renderPick();
  const list=$('mplist');if(!ROOM){list.textContent='';return}
  const groups=new Map();
  for(const p of ROOM.peers()){const pr=p.presence;if(!pr||typeof pr.g!=='string'||!Array.isArray(pr.s)||!MODE_NAME[pr.md])continue;
    let g=groups.get(pr.g);if(!g){g={code:pr.g,md:pr.md,mp:MAP_NAME[pr.mp]?pr.mp:'warehouse',n:0,host:'',jt:1e18,lb:false,last:0};groups.set(pr.g,g)}g.n++;const jt=+pr.jt||0;g.last=Math.max(g.last,jt);if(jt<g.jt){g.jt=jt;g.host=cleanName(pr.nm);g.lb=!!pr.lb}}
  $('join-n').textContent=groups.size?groups.size+' open now':'See the open servers';
  if(!groups.size){list.innerHTML='<p class="none">No open matches yet. Anyone connected can host one from the main menu.</p>';return}
  // rebuild only when something changed, so a click is never lost on a button that is being replaced
  const key=JSON.stringify([...groups.values()].map(g=>[g.code,g.md,g.mp,g.host,g.n,g.lb,!!NET&&NET.code===g.code,g.code===joinWant]));if(list.dataset.key===key&&list.querySelector('.mrow'))return;list.dataset.key=key;
  list.innerHTML='';
  for(const g of groups.values()){const row=document.createElement('div');row.className='mrow';
    const t=document.createElement('span');const h=document.createElement('b');h.textContent=g.host+'’s match';const d=document.createElement('small');d.textContent=MODE_NAME[g.md]+' · '+MAP_NAME[g.mp]+' · '+g.n+' player'+(g.n>1?'s':'')+' \u00b7 '+(g.lb?'in lobby':'in progress');t.append(h,d);row.appendChild(t);
    const b=document.createElement('button');b.className='btn';b.textContent=NET&&NET.code===g.code?'Joined':'Join';if(g.code===joinWant)row.style.outline='3px solid #a5d63f';b.disabled=!!(NET&&NET.code===g.code);
    b.addEventListener('click',()=>{if(g.mp!==MAP){try{localStorage.setItem('wm-join',JSON.stringify({c:g.code,t:Date.now()}))}catch(e){}switchMap(g.mp);return}if(g.lb){openSub('lobby','Lobby');NET=newNet(g.code,g.md);NET.lobby=true}else NET=newNet(g.code,g.md,3);
      NET.jt=Math.max(NET.jt,g.last+1); // a slow clock must not make a newcomer the host
      if(g.lb){netPush();lobbyTick()}else startGame(NET.mode)});row.appendChild(b);list.appendChild(row)}
}
/* [N4] lobby: a match waits here until the host starts it, which takes two players */
const LOBBY_MIN=2;
function netHost(m){if(!ROOM)return;openSub('lobby','Lobby');NET=newNet(randCode(),m);NET.host=true;NET.lobby=true;netPush();lobbyTick()}
function lobbyMates(){return ROOM.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.g===NET.code&&Array.isArray(p.presence.s))}
function lobbyStart(){if(!NET||!NET.lobby||!NET.host||lobbyMates().length+1<LOBBY_MIN)return;NET.lobby=false;NET.split=1;closeCtrl();startGame(NET.mode);netPush()}
function lobbyTick(){
  if(!NET||!NET.lobby||!ROOM)return;
  const me=ROOM.peers().find(p=>p.sameTab);if(me)NET.me=me.peer;
  const mates=lobbyMates();let first=null;for(const p of mates)if(!first||(+p.presence.jt||0)<(+first.presence.jt||0))first=p;
  NET.host=!first||NET.jt<(+first.presence.jt||0); // if the host leaves, the next player takes over
  if(!NET.host&&!first.presence.lb){ // the host has started: a click is needed before the game may take the mouse
    NET.lobby=false;NET.split=1;NET.grace=3;closeCtrl();mode=NET.mode;resetGame();state='paused';screen('pause','Match started',MODE_NAME[NET.md]+' on '+MAP_NAME[MAP]);$('ov-btn').textContent='Enter match';return}
  const names=[myName+' (you)'+(NET.host?' \u00b7 host':''),...mates.map(p=>cleanName(p.presence.nm)+(!NET.host&&p===first?' \u00b7 host':''))];
  $('lobinfo').textContent=MODE_NAME[NET.md]+' \u00b7 '+MAP_NAME[MAP];
  const list=$('loblist'),key=JSON.stringify(names);if(list.dataset.key!==key){list.dataset.key=key;list.innerHTML=names.map(n=>'<div class="mrow"><b>'+esc(n)+'</b></div>').join('')}
  const need=LOBBY_MIN-names.length;$('lobstat').textContent=need>0?'Waiting for '+need+' more player. A match needs at least '+LOBBY_MIN+'.':NET.host?'Ready when you are.':'Waiting for the host to start.';
  const b=$('lob-start');b.style.display=NET.host?'':'none';b.disabled=need>0;
}
setInterval(()=>{if(NET&&NET.lobby){netPush();lobbyTick()}},300);
function netLeave(){
  if(!NET)return;
  if(ROOM)ROOM.presence({g:null,mp:null,tm:null,md:null,jt:null,nm:null,s:null,hp:null,k:null,d:null,sc:null,dr:null,pz:null,lb:null,ev:null,W:null,cl:null,cr:null,ko:null}).catch(()=>{});
  for(const rp of rps.values())removeRP(rp);rps.clear();for(const e of enemies)e.nt=null;NET=null;renderPList();$('downmsg').style.display='none';$('board').style.display='none';$('feed').innerHTML='';
}
LOADED.then(()=>setInterval(()=>{if(state==='menu')mpRender()},1000));
