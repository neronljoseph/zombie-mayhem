/* menus.js: gamepad and touch, map screen, menu scene, settings page, keyboard and mouse input. */
/* ---------- [Z27] gamepad and touch ---------- */
/* [Z58] controller buttons can be changed in Settings. PADBINDS: name, action, default button (standard layout). Start (9) always pauses */
const PADBINDS=[['Fire','KeyF',7],['Aim','ads',6],['Jump','Space',0],['Crouch','KeyC',1],['Reload','KeyR',2],['Use / buy','KeyE',12],['Sprint','ShiftLeft',10],['Melee','KeyV',4],['Grenade','KeyG',5],['Monkey Bomb','KeyT',13],['Last weapon / wheel','KeyX',3],['Flashlight','KeyZ',11],['Fire mode','KeyB',8],['Next weapon','next',15],['Previous weapon','prev',14]];
const PADNAME=['A','B','X','Y','Left bumper','Right bumper','Left trigger','Right trigger','View','Start','Left stick click','Right stick click','D-pad up','D-pad down','D-pad left','D-pad right'];
let padSet={},padWait=null,PADKEYS={};
try{const v=JSON.parse(localStorage.getItem('wm-pad')||'{}');for(const[,c]of PADBINDS)if(Number.isInteger(v[c])&&v[c]>=-1&&v[c]<32)padSet[c]=v[c]}catch(e){}
const padBtn=c=>c in padSet?padSet[c]:PADBINDS.find(b=>b[1]===c)[2],padName=c=>{const i=padBtn(c);return i<0?'Not set':PADNAME[i]||'Button '+(i+1)};
function buildPad(){PADKEYS={};for(const[,c]of PADBINDS)if(c.length>4||c.startsWith('Key'))if(padBtn(c)>=0)PADKEYS[padBtn(c)]=c}
buildPad();
const pad={on:false,b:[],x:0,y:0,foc:0},padAt=c=>padBtn(c),touch={on:false,mx:0,my:0};
/* [Z71] controller aim assist, zombies only (never in deathmatch): the look stick slows on or near a zombie, the aim
   follows a moving one a little while a stick is in use, and pressing aim nudges toward the chest. Within 25 m and only with
   a clear line from the eye. SET.aa turns it off; SET.aas (25 to 150 %) is how strong it is */
const AA={e:null,yaw:0,pitch:0,ads:false,los:0,clear:false,ray:new THREE.Raycaster(),v:new THREE.Vector3(),d:new THREE.Vector3()};
const aaWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function aaPoint(e){                                  // the chest: between the feet and the head, wherever the head is (crawlers, dogs)
  const h=AA.head;h.set(e.x,e.y+1.2,e.z);const m=(e.hits||[]).find(p=>p.userData.head);if(m){h.setFromMatrixPosition(m.matrixWorld);h.set(e.x+(h.x-e.x)*.6,e.y+(h.y-e.y)*.72,e.z+(h.z-e.z)*.6)}return h}
AA.head=new THREE.Vector3();
function aaFind(){                                    // the zombie nearest the crosshair: angles to it, and how wide it looks
  let best=null,bs=1e9;const c=camera.position;
  for(const e of enemies){if(!e.zombie||e.dead||e.hp<=0)continue;const p=aaPoint(e),dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z,d=Math.hypot(dx,dy,dz);if(d>25||d<.3)continue;
    const yaw=Math.atan2(-dx,-dz),pitch=Math.asin(dy/d),ox=aaWrap(yaw-P.yaw),oy=pitch-P.pitch,off=Math.hypot(ox,oy),size=Math.atan(.55/d);
    if(off>size+.1||off-size>=bs)continue;bs=off-size;best={e,yaw,pitch,off,size,d}}
  return best}
function aaClear(t){AA.d.copy(aaPoint(t.e)).sub(camera.position);const L=AA.d.length();AA.ray.set(camera.position,AA.d.divideScalar(L));AA.ray.far=L;return !AA.ray.intersectObjects(shootables,false).length}
// lx, ly: the look stick; moving: the move stick is in use. Gives back the factor for the look speed
function aimAssist(dt,lx,ly,moving){
  const press=adsHeld&&!AA.ads;AA.ads=adsHeld;
  const off=!SET.aa||!document.body.classList.contains('padding')||mode!=='zombie'||(NET&&NET.mode!=='zombie')||P.dead||P.down||WHL.open||netFrozen();
  const t=off?null:aaFind();
  if(!t){AA.e=null;return 1}
  AA.los-=dt;if(t.e!==AA.e||AA.los<=0||press){AA.los=.1;AA.clear=aaClear(t)}
  if(!AA.clear){AA.e=null;return 1}
  const s=SET.aas/100,using=lx||ly||moving;
  if(t.e===AA.e&&using){                             // follow: part of how far the zombie itself moved across the view
    const dy=aaWrap(t.yaw-AA.yaw),dp=t.pitch-AA.pitch,k=Math.min(.75,.5*s);
    if(Math.abs(dy)<.08&&Math.abs(dp)<.08&&t.off<t.size+.05){P.yaw+=dy*k;P.pitch=clamp(P.pitch+dp*k,-1.45,1.45)}}
  if(press){                                          // aim snap: toward the chest, 4 degrees at most
    const ox=aaWrap(t.yaw-P.yaw),oy=t.pitch-P.pitch,o=Math.hypot(ox,oy),max=4*Math.PI/180*Math.min(1,s);if(o>0){const k=Math.min(o,max)/o;P.yaw+=ox*k;P.pitch=clamp(P.pitch+oy*k,-1.45,1.45)}}
  AA.e=t.e;AA.yaw=t.yaw;AA.pitch=t.pitch;
  return t.off<t.size+.05?1-Math.min(.65,.4*s):1}
function pollPad(dt){
  let gp=null;try{gp=[...(navigator.getGamepads?navigator.getGamepads():[])].find(g=>g&&g.connected)}catch(e){}
  if(!gp){if(pad.on){pad.on=false;pad.x=pad.y=0;document.body.classList.remove('padding');for(const k in PADKEYS)if(pad.b[k])release(PADKEYS[k]);pad.b=[];adsHeld=false}return}
  pad.on=true;const dz=v=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84,ax=gp.axes,now=gp.buttons.map(b=>b.pressed||b.value>.4),hit=i=>now[i]&&!pad.b[i];
  if(now.some(Boolean)||ax.some(v=>Math.abs(v)>.3))document.body.classList.add('padding');
  if(state==='play')padChoose(now,hit);
  if(padWait){const i=now.findIndex((v,k)=>v&&!pad.b[k]);if(state!=='play'&&$('ov').classList.contains('set')){if(i>=0)setPad(padWait,i===9?null:i);pad.b=now;return}padWait=null}
  if(state==='play'){pad.x=dz(ax[0]||0);pad.y=dz(ax[1]||0);const lx=dz(ax[2]||0),ly=dz(ax[3]||0),k=(3.4*SENS/5)*(camera.fov/75)*dt*aimAssist(dt,lx,ly,pad.x||pad.y);if(WHL.open){if(Math.hypot(lx,ly)>.4)wheelPoint(lx,ly)}else P.yaw-=lx*Math.abs(lx)*k;if(!WHL.open)P.pitch=clamp(P.pitch-ly*Math.abs(ly)*k*.75*(SET.inv?-1:1),-1.45,1.45);
    for(const i in PADKEYS){if(now[i]&&!pad.b[i])press(PADKEYS[i],false);else if(!now[i]&&pad.b[i])release(PADKEYS[i])}
    const a=padAt('ads'),nx=padAt('next'),pv=padAt('prev');if(a>=0&&now[a]!==pad.b[a])adsHeld=!!now[a];if(nx>=0&&hit(nx))switchTo(cw,1);if(pv>=0&&hit(pv))switchTo(cw,-1);if(hit(9))press('KeyP',false)}
  else{pad.x=pad.y=0;const sy=dz(ax[3]||0);if(sy){const a=$('acc'),c=$('ov').classList;     // the right stick scrolls whatever is long
      (a&&a.style.display==='flex'?a.firstElementChild:c.contains('notes')?$('noteslist'):c.contains('look')?document.querySelector('#lookp .llist'):$('ov')).scrollTop+=sy*900*dt}
    padMenu(gp,now,hit,dt)
    if(hit(9)&&state==='paused')beginPlay()}
  pad.b=now}
/* [Z67] controller in menus: the left stick or D-pad moves the highlight the way it is pushed, left and right change a
   slider or a list, A presses, B goes back, the bumpers turn the tabs in Customize character */
const padShown=e=>e.getClientRects().length>0&&!e.disabled&&e.type!=='hidden'&&getComputedStyle(e).visibility!=='hidden';
function padMark(e){const o=document.querySelector('.padfoc');if(o&&o!==e)o.classList.remove('padfoc');if(e)e.classList.add('padfoc')}
function padGo(e,still){e.focus({preventScroll:true});if(!still)e.scrollIntoView({block:'nearest',inline:'nearest'});padMark(e)}
// sideways: the nearest thing on the same line. Up and down: the next line that has anything, then the closest thing on it,
// staying inside the character panel while there is somewhere to go in it
function padNear(list,at,dx,dy){const r=at.getBoundingClientRect(),mid=q=>[(q.left+q.right)/2,(q.top+q.bottom)/2],[cx,cy]=mid(r);
  let c=list.filter(e=>e!==at).map(e=>{const q=e.getBoundingClientRect(),[x,y]=mid(q);return{e,q,ahead:dx?(x-cx)*dx:(y-cy)*dy,side:Math.abs(x-cx)}}).filter(o=>o.ahead>4);
  if(dx){c=c.filter(o=>Math.max(o.q.top-r.bottom,r.top-o.q.bottom)<=0);c.sort((a,b)=>a.ahead-b.ahead)}
  else{const P=at.closest('#lookp');if(P&&c.some(o=>P.contains(o.e)))c=c.filter(o=>P.contains(o.e));
    const near=Math.min(...c.map(o=>o.ahead));c=c.filter(o=>o.ahead<=near+18);c.sort((a,b)=>a.side-b.side)}
  return c.length?c[0].e:null}
function padMenu(gp,now,hit,dt){
  const acc=$('acc'),root=$('bench-res')||$('gate')||(acc&&acc.style.display==='flex'?acc:$('ov')),list=[...root.querySelectorAll('button,input,select')].filter(padShown);
  const x=gp.axes[0]||0,y=gp.axes[1]||0;let dx=now[15]?1:now[14]?-1:0,dy=now[13]?1:now[12]?-1:0;
  if(!dx&&!dy&&Math.max(Math.abs(x),Math.abs(y))>.5){if(Math.abs(x)>Math.abs(y))dx=Math.sign(x);else dy=Math.sign(y)}
  // one step per push, then repeat while it is held
  const d=dx+','+dy;let step=false;if(d!==pad.dir){pad.dir=d;pad.rep=.4;step=!!(dx||dy)}else if(dx||dy){pad.rep-=dt;if(pad.rep<=0){pad.rep=.14;step=true}}
  if(!list.length)return;let at=list.includes(document.activeElement)?document.activeElement:null;
  if(!at&&document.body.classList.contains('padding')){at=list.find(e=>e.tagName==='BUTTON')||list[0];padGo(at,true);step=false}
  else if(at&&document.body.classList.contains('padding'))padMark(at);
  if(step&&at){
    if(dx&&at.type==='range'){const lo=+at.min||0,hi=at.max===''?100:+at.max,s=+at.step||1,v=+at.value+dx*Math.max(s,Math.round((hi-lo)/20/s)*s);at.value=Math.min(hi,Math.max(lo,v));for(const t of['input','change'])at.dispatchEvent(new Event(t,{bubbles:true}))}
    else if(dx&&at.tagName==='SELECT'){const i=Math.min(at.options.length-1,Math.max(0,at.selectedIndex+dx));if(i!==at.selectedIndex){at.selectedIndex=i;for(const t of['input','change'])at.dispatchEvent(new Event(t,{bubbles:true}))}}
    else{let n=padNear(list,at,dx,dy);if(!n&&dy)n=list[(list.indexOf(at)+dy+list.length)%list.length];if(n)padGo(n)}}
  if(hit(0)&&at)at.click();
  if((hit(4)||hit(5))&&$('ov').classList.contains('look')){const t=[...document.querySelectorAll('#lookp .ltab')].filter(padShown),i=t.findIndex(b=>b.classList.contains('on'));if(i>=0){const n=t[(i+(hit(5)?1:-1)+t.length)%t.length];n.click();padGo(n)}}
  if(hit(1)){const back=list.find(b=>b.hasAttribute('data-back'))||list.find(b=>b.id==='map-change');if(back)back.click()}}   // [Z45] B goes back
// the reward and vote boxes shown during a match: D-pad up and down picks a line, A takes it
let padLine=0;
function padChoose(now,hit){const box=$('reward')||$('vote');if(!box||box.children.length<2){padLine=0;return}
  const n=box.children.length-1,mv=(hit(13)?1:0)-(hit(12)?1:0);padLine=((padLine+mv)%n+n)%n;
  [...box.children].forEach((c,i)=>{if(i)c.style.outline=i-1===padLine&&document.body.classList.contains('padding')?'3px solid #2f6b8c':''});
  if(hit(0)){const c=box.children[padLine+1];c.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));if(box.id==='vote')c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}
  for(const i of[0,12,13]){pad.b[i]=now[i];}}
function enableTouch(){if(touch.on)return;touch.on=true;$('touch').style.display='block';document.body.classList.add('touching');tip()}
/* [Z68] a phone or tablet browser (finger as the main pointer): the phone layout is on from the start, so it is right even
   when only a controller is used. A home-screen tip on iPhone, where a web page cannot go full screen by itself */
const MOBILE=navigator.maxTouchPoints>0&&(matchMedia('(pointer:coarse)').matches||/iPhone|iPad|iPod|Android/.test(navigator.userAgent));
if(MOBILE){document.body.classList.add('mobile');LOADED.then(enableTouch);
  addEventListener('gesturestart',e=>e.preventDefault());                                        // no pinch zoom
  addEventListener('focusout',()=>setTimeout(()=>{if(!/INPUT|SELECT/.test(document.activeElement.tagName))scrollTo(0,0)},60));  // the keyboard can leave the page shifted
  if(/iPhone|iPod/.test(navigator.userAgent)&&!navigator.standalone&&/github\.io$/.test(location.hostname)){const p=document.createElement('p');p.id='a2hs';
    p.textContent='For a full screen that stays put: tap Share, then Add to Home Screen. Log in with your player code there to bring your progress.';$('ov-more').after(p)}}
addEventListener('mousemove',e=>{if(!MOBILE&&(e.movementX||e.movementY))document.body.classList.remove('padding')});
/* [Z66] touch: the left 35% moves; the rest shoots and aims (dragging off a button aims too) (tap: one shot, drag: aim, tap twice and hold: keep firing);
   four buttons and pause; tap the ammo box to swap guns, hold it for the wheel. The knife has its own button */
{const T=$('touch'),st=$('tstick'),nub=$('tnub'),TAP=300,SLOP=12,B={};T.querySelectorAll('[data-b]').forEach(b=>B[b.dataset.b]=b);
 let ammoAt=null,lastTap=null,mid=null,cx=0,cy=0,lookId=null,ammoId=null;const R=new Map(),held={};
 const later=f=>requestAnimationFrame(()=>requestAnimationFrame(f));                    // after the game loop has seen the press
 const down=c=>{held[c]=true;press(c,false)},up=c=>{if(held[c]){held[c]=false;release(c)}};
 const firing=()=>[...R.values()].some(f=>f.fire);
 const fireStart=f=>{if(state!=='play')return;f.fire=true;down('KeyF')};
 const tap=()=>{if(held.KeyF)return;down('KeyF');later(()=>{if(!firing())up('KeyF')})};
 const onAmmo=t=>{const r=$('ammo').getBoundingClientRect();return t.clientX>r.left-80&&t.clientX<r.right+8&&t.clientY>r.top-30&&t.clientY<r.bottom+30};
 const stickHome=()=>{mid=null;touch.mx=touch.my=0;keys.ShiftLeft=false;nub.style.transform='';st.classList.remove('live');st.style.left=st.style.top=st.style.bottom=''};
 addEventListener('touchstart',enableTouch,{once:true,passive:true});
 addEventListener('touchstart',()=>{document.body.classList.remove('padding');padMark(null)},{capture:true,passive:true});   // a touch brings the buttons back after using a controller
 T.addEventListener('touchstart',e=>{e.preventDefault();if(state!=='play')return;for(const t of e.changedTouches){const x=t.clientX,y=t.clientY;
   if(ammoId===null&&onAmmo(t)){ammoId=t.identifier;ammoAt={x,y};WHL.hold=setTimeout(()=>{WHL.hold=0;wheelOpen()},280)}
   else if(x<innerWidth*.35){if(mid!==null)continue;mid=t.identifier;cx=x;cy=y;const h=st.offsetWidth/2;st.classList.add('live');st.style.left=x-h+'px';st.style.top=y-h+'px';st.style.bottom='auto'}
   else{const L=lastTap,f={sx:x,sy:y,x,y,ts:e.timeStamp,moved:false,fire:false};R.set(t.identifier,f);if(lookId===null)lookId=t.identifier;
     if(L&&e.timeStamp-L.ts<TAP&&Math.hypot(x-L.x,y-L.y)<90)fireStart(f)}}},{passive:false});
 const look=(id,f,t)=>{if(lookId===null)lookId=id;if(id===lookId&&!WHL.open){const k=SENS*.0011*(camera.fov/75);P.yaw-=(t.clientX-f.x)*k;P.pitch=clamp(P.pitch-(t.clientY-f.y)*k*(SET.inv?-1:1),-1.45,1.45)}f.x=t.clientX;f.y=t.clientY};
 T.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===mid){let dx=(t.clientX-cx)/52,dy=(t.clientY-cy)/52;const l=Math.hypot(dx,dy);keys.ShiftLeft=l>1.35&&dy<-.8;if(l>1){dx/=l;dy/=l}touch.mx=dx;touch.my=dy;nub.style.transform='translate('+dx*36+'px,'+dy*36+'px)';continue}
   if(t.identifier===ammoId&&!WHL.open&&Math.hypot(t.clientX-ammoAt.x,t.clientY-ammoAt.y)>SLOP){clearTimeout(WHL.hold);WHL.hold=0;ammoId=null;R.set(t.identifier,{sx:ammoAt.x,sy:ammoAt.y,x:ammoAt.x,y:ammoAt.y,ts:0,moved:true,fire:false})}
   const f=R.get(t.identifier);if(!f)continue;if(!f.moved&&Math.hypot(t.clientX-f.sx,t.clientY-f.sy)>SLOP)f.moved=true;
   look(t.identifier,f,t)}},{passive:false});
 const end=e=>{for(const t of e.changedTouches){const id=t.identifier;if(id===mid)stickHome();
   if(id===ammoId){ammoId=null;if(WHL.hold){clearTimeout(WHL.hold);WHL.hold=0;if(e.type==='touchend')switchTo(cw,1)}}
   const f=R.get(id);if(!f)continue;R.delete(id);if(lookId===id)lookId=null;
   const quick=e.type==='touchend'&&!f.moved&&e.timeStamp-f.ts<TAP;lastTap=quick?{ts:e.timeStamp,x:f.sx,y:f.sy}:null;
   if(f.fire){later(()=>{if(!firing())up('KeyF')})}else if(quick&&state==='play')tap()}};
 T.addEventListener('touchend',end);T.addEventListener('touchcancel',end);
 // the buttons. Each follows its own finger: it does its job on the press, and dragging that finger aims
 const btn=(el,start,stop,drag)=>{let id=null,f=null;const find=e=>[...e.changedTouches].find(t=>t.identifier===id),eat=e=>{e.preventDefault();e.stopPropagation()};
   el.addEventListener('touchstart',e=>{eat(e);if(state!=='play'||id!==null)return;const t=e.changedTouches[0];id=t.identifier;f={sx:t.clientX,sy:t.clientY,x:t.clientX,y:t.clientY,moved:false};start()},{passive:false});
   el.addEventListener('touchmove',e=>{eat(e);const t=find(e);if(!t||state!=='play')return;if(!f.moved){if(Math.hypot(t.clientX-f.sx,t.clientY-f.sy)<=SLOP)return;f.moved=true;if(drag)drag()}look(id,f,t)},{passive:false});
   const fin=e=>{eat(e);if(find(e)){if(lookId===id)lookId=null;id=null;if(stop)stop(e.type==='touchend')}};el.addEventListener('touchend',fin,{passive:false});el.addEventListener('touchcancel',fin,{passive:false})};
 btn(B.aim,()=>{adsHeld=!adsHeld;B.aim.classList.toggle('on',adsHeld)});
 // jump: a tap (or a drag) jumps; holding it still ducks, or slides while sprinting
 {let how=null,tm=0;btn(B.jump,()=>{how=null;tm=setTimeout(()=>{how='duck';down('KeyC')},250)},
   ok=>{clearTimeout(tm);if(!how&&ok){down('Space');later(()=>up('Space'))}else{up('Space');up('KeyC')}},
   ()=>{if(!how){clearTimeout(tm);how='jump';down('Space')}})}
 btn(B.nade,()=>down('KeyG'),ok=>{if(!ok)NA.on=false;up('KeyG')});                  // hold shows the path, drag to aim it, let go to throw
 btn(B.knife,()=>{press('KeyV',false);release('KeyV')});
 btn(B.monk,()=>{press('KeyT',false);release('KeyT')});
 const act=()=>curInteract||nearDown?'use':!reloading&&ammo<magOf(cw)&&reserve[cw]>0?'reload':typeof toggleFlashlight==='function'?'light':'none';
 btn(B.act,()=>{const a=act();if(a==='use')down('KeyE');else if(a==='reload'){press('KeyR',false);release('KeyR')}else if(a==='light')toggleFlashlight()},()=>up('KeyE'));
 btn(B.pause,()=>{press('KeyP',false);release('KeyP')});
 let told=false;
 LOADED.then(()=>setInterval(()=>{if(firing()&&!WEAPONS[cw].auto&&cd<=0&&!burstN&&!reloading)firePrev=false},50));   // holding keeps a pistol or shotgun shooting too
 LOADED.then(()=>setInterval(()=>{if(!touch.on)return;
   if(state!=='play'){if(mid!==null)stickHome();R.clear();lastTap=null;lookId=ammoId=null;for(const c in held)up(c);return}
   
   const a=act(),A=B.act;if(A.dataset.a!==a)A.dataset.a=a;B.aim.classList.toggle('on',adsHeld);
   B.monk.classList.toggle('has',P.monk>0);const mk=P.monk>0?String(P.monk):'';if($('tmk').textContent!==mk)$('tmk').textContent=mk;
   if(!told){told=true;try{if(!localStorage.getItem('wm-touchtip')){localStorage.setItem('wm-touchtip','1');popup('Right side: tap to shoot, double tap and hold to keep firing','#fff')}}catch(e){}}},100))}

// a zombie that has made no headway for 1.5 s squeezes through with a slim body for a moment, so nobody jams in a doorway
function slimR(e,dt){if(e.slim>0){e.slim-=dt;return .5}e.pt=(e.pt||0)+dt;if(e.pt>1.5){if(e.px!==undefined&&Math.hypot(e.x-e.px,e.z-e.pz)<(e.speed<1?.3:.7)&&TP&&Math.hypot(TP.x-e.x,TP.z-e.z)>3&&!(e.slamT>0)){e.jam=Math.min((e.jam||0)+1,5);e.slim=3*e.jam}e.px=e.x;e.pz=e.z;e.pt=0}return e.rad||.8*e.s}
function switchMap(m){try{localStorage.setItem('wm-map',m)}catch(e){}location.reload()}
/* [Z29] pick a mode, then a map. The other map needs a page reload, so the choice is kept and waits behind a Start button */
let mapPick='solo';
const pickName=()=>mapPick==='solo'?'Play solo':mapPick==='dev'?'Developer mode, round '+$('dev-round').value:'Host '+MODE_NAME[mapPick].toLowerCase(),pickHost=()=>mapPick!=='solo'&&mapPick!=='dev';
function openMaps(k,ready){mapPick=k;$('mapp').classList.toggle('ready',!!ready);openSub('maps',ready?MAP_NAME[MAP]:'Choose a map');renderPick();const f=ready?$('map-start'):document.querySelector('#maps [data-map="'+MAP+'"]');f.focus({preventScroll:true})}
function renderPick(){const wait=pickHost()&&!ROOM;$('mapfor').textContent=wait&&roomState!=='wait'?'You are not connected to multiplayer, so this match cannot be hosted.':pickName();$('map-start').disabled=wait;$('map-start').textContent=wait&&roomState==='wait'?'Connecting…':'Start'}
function goPick(){if(mapPick==='dev')devGo();else if(mapPick==='solo')startGame('zombie');else netHost(mapPick)}
document.querySelectorAll('#maps .mapb').forEach(b=>{b.querySelector('i').style.backgroundImage='url('+THUMB[b.dataset.map]+')';b.addEventListener('click',()=>{if(b.dataset.map===MAP)return goPick();try{localStorage.setItem('wm-start',JSON.stringify({k:mapPick,t:Date.now()}))}catch(e){}switchMap(b.dataset.map)})});
document.querySelector('#mapgo i').style.backgroundImage='url('+THUMB[MAP]+')';
$('map-start').addEventListener('click',goPick);$('map-change').addEventListener('click',()=>{closeCtrl();openMaps(mapPick)});
LOADED.then(()=>{try{const v=JSON.parse(localStorage.getItem('wm-start')||'null');localStorage.removeItem('wm-start');if(v&&Date.now()-v.t<60000&&(v.k==='solo'||v.k==='dev'||MODE_NAME[v.k])&&state==='menu')openMaps(v.k,true)}catch(e){}});
$('m-zombie').addEventListener('click',()=>openMaps('solo'));
$('ov-keep').addEventListener('click',()=>beginPlay());
$('ov-btn').addEventListener('click',()=>{if(state==='paused')beginPlay();else if(NET){if(NET.host)netRestartLocal(true)}else startGame(mode)});
document.querySelectorAll('[data-host]').forEach(b=>b.addEventListener('click',()=>openMaps(b.dataset.host)));
$('ov-menu').addEventListener('click',showMenu);
/* ---------- [Z28] menu scene, settings page ---------- */
const menuZ=[];
/* [Z73] the start screen (Neron): one still, gloomy shot under a failing light. Your character waits by a lit vending machine
   no zombies (Neron). The set is its own small room far outside every map, so it looks the same on all of them */
const SHOT={x:600,z:0,lights:[],pool:null,fov:40};
function shotSet(){
  const g=new THREE.Group();g.position.set(SHOT.x,0,SHOT.z);scene.add(g);
  const tex=(w,h,fn)=>{return drawnTex(w,h,fn,4)};
  const rnd=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(7);
  const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
  const box=(w,h,d,c,x,y,z,p,edge=true)=>{const o=add(new THREE.BoxGeometry(w,h,d),toon(c),x,y,z,p);if(edge)o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry),new THREE.LineBasicMaterial({color:0x0d0b10})));return o};
  const flat=(w,h,map,x,y,z,p=g,o={})=>add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,...o}),x,y,z,p);
  // wall tiles and floor, stained
  const tiles=(base,line,step,rx,ry)=>{const t=tex(256,256,(c,w)=>{c.fillStyle=base;c.fillRect(0,0,w,w);for(let y=0;y<w;y+=step)for(let x=0;x<w;x+=step){c.fillStyle='rgba(0,0,0,'+(rnd()*.22).toFixed(2)+')';c.fillRect(x,y,step,step)}
      c.strokeStyle=line;c.lineWidth=3;for(let v=0;v<=w;v+=step){c.beginPath();c.moveTo(v,0);c.lineTo(v,w);c.moveTo(0,v);c.lineTo(w,v);c.stroke()}
      for(let i=0;i<14;i++){const x=rnd()*w,y=rnd()*w,r=8+rnd()*30,q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(10,8,6,.45)');q.addColorStop(1,'rgba(10,8,6,0)');c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)}});
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return new THREE.MeshToonMaterial({map:t,gradientMap:grad})};
  add(new THREE.PlaneGeometry(16,14),tiles('#5b5f66','#2c2e33',128,8,7),0,0,-2).rotation.x=-Math.PI/2;
  add(new THREE.PlaneGeometry(16,5),tiles('#5d7370','#2b3937',64,8,2.5),0,2.5,-5.7);
  box(16,.14,.1,0x2b2a30,0,.07,-5.65);box(16,.09,.06,0x8a3a32,0,1.12,-5.66);
  // the vending machine
  const v=new THREE.Group();v.position.set(1.5,0,-3.95);v.rotation.y=-.34;g.add(v);
  box(1.3,2.2,.7,0x9a2f2c,0,1.13,0,v);box(1.36,.08,.74,0x3a1a1c,0,.04,0,v);box(1.36,.07,.74,0x3a1a1c,0,2.26,0,v);
  flat(1.14,.34,tex(512,152,(c,w,h)=>{c.fillStyle='#f4efe2';c.fillRect(0,0,w,h);c.fillStyle='#d8323a';c.fillRect(0,h-26,w,26);c.font='900 100px Impact,"Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#d8323a';c.fillText('SODA',w/2,62)}),0,1.99,.356,v,{fog:false,color:0xd8d4cc});
  flat(.82,1.3,tex(256,408,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#e8fbff');q.addColorStop(1,'#6fb7c9');c.fillStyle=q;c.fillRect(0,0,w,h);
      const col=['#d8323a','#f2b134','#2f8f5b','#3767c4','#e8752f','#7a48a8'];
      for(let r=0;r<5;r++){const y=14+r*78;for(let i=0;i<5;i++){if(rnd()<.14)continue;const x=12+i*48,k=col[(rnd()*col.length)|0];c.fillStyle=k;c.fillRect(x,y+8,36,54);c.fillStyle='#c9d2d6';c.fillRect(x+4,y+2,28,8);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x+5,y+10,7,50);c.fillStyle='#fff';c.fillRect(x,y+30,36,10)}
        c.fillStyle='#24333a';c.fillRect(0,y+63,w,9)}
      c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=16;c.beginPath();c.moveTo(30,h);c.lineTo(170,0);c.stroke()}),-.17,1.05,.356,v,{fog:false,color:0xc4d4d8});
  box(.3,1.3,.03,0x2a2a31,.44,1.05,.36,v);for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(.055,.055,.02,0xd8d4c8,.36+j*.08,1.34-i*.08,.385,v,false);
  box(.16,.09,.02,0x0f1c14,.44,1.55,.385,v,false);box(.05,.14,.02,0xb9b9c2,.44,.86,.385,v,false);box(.82,.2,.04,0x141418,-.17,.27,.36,v);
  // a bin, a poster, spilled cans
  add(new THREE.CylinderGeometry(.24,.2,.7,14),toon(0x3d4650),.55,.35,-5.3);
  const post=flat(.62,.84,tex(192,260,(c,w,h)=>{c.fillStyle='#d9cfb4';c.fillRect(0,0,w,h);c.fillStyle='#2b2320';c.textAlign='center';c.font='900 40px Impact,"Arial Black",sans-serif';c.fillText('MISSING',w/2,48);c.fillRect(46,70,100,110);c.fillStyle='#d9cfb4';c.beginPath();c.arc(96,108,24,0,7);c.fill();c.fillRect(64,134,64,46);
      c.fillStyle='#2b2320';for(let i=0;i<4;i++)c.fillRect(30,196+i*13,132-(i%2)*30,5)}),1.02,1.85,-5.64,g,{color:0x77736a});post.rotation.z=.07;
  for(const[x,z,a,k]of[[.55,-2.6,.6,0x8e2a30],[-.62,-2.9,2.2,0x29457c],[1.45,-2.75,1.2,0x23603f]]){const c=add(new THREE.CylinderGeometry(.055,.055,.17,10),toon(k),x,.055,z);c.rotation.set(Math.PI/2,0,a)}
  // the failing tube above, and the light it throws
  box(1.5,.08,.22,0x34363c,-.1,2.52,-3.3);const tube=add(new THREE.BoxGeometry(1.36,.05,.13),new THREE.MeshBasicMaterial({color:0xfff6da,fog:false}),-.1,2.46,-3.3);
  for(const x of[-.66,.46])add(new THREE.CylinderGeometry(.008,.008,1.6,4),toon(0x222228),x,3.34,-3.3);
  // the pool of light it leaves on the floor and wall
  const glow=tex(128,128,(c,w)=>{const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,226,170,1)');q.addColorStop(.55,'rgba(255,216,150,.35)');q.addColorStop(1,'rgba(255,210,140,0)');c.fillStyle=q;c.fillRect(0,0,w,w)});
  const pm=new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  add(new THREE.PlaneGeometry(4.2,3),pm,0,.012,-3).rotation.x=-Math.PI/2;add(new THREE.PlaneGeometry(3.6,3.4),pm,-.1,1.9,-5.62);
  SHOT.tube=tube;SHOT.group=g;SHOT.glow=pm;
  // dark corners, and the whole picture drops with the tube
  SHOT.shade=document.createElement('div');SHOT.shade.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse 62% 78% at 62% 50%,rgba(3,4,10,0) 35%,rgba(3,4,10,.82) 100%)';
  SHOT.dim=document.createElement('div');SHOT.dim.style.cssText='position:fixed;inset:0;pointer-events:none;background:#04050b;opacity:0';$('ov').before(SHOT.shade,SHOT.dim);
  // the game keeps a few lamp lights that follow the camera; for this shot they are placed by hand just before drawing
  SHOT.pool=scene.children.filter(o=>o.isPointLight&&o.decay===1.2);
  const draw=renderer.render.bind(renderer);
  renderer.render=function(sc,cam){if(sc!==scene||cam!==camera||!SHOT.on||state!=='menu')return draw(sc,cam);
    const fog=scene.fog,bg=scene.background,had=[hemi.intensity,sun.intensity,torch.intensity,hemi.color.getHex()],f=[fog.color.getHex(),fog.near,fog.far],b=bg&&bg.isColor?bg.getHex():null,k=SHOT.flick;
    const keep=SHOT.pool.map(l=>[l,l.position.clone(),l.color.getHex(),l.intensity,l.distance]);
    // light: tube above, cold glow from the machine, a little red spill, a blue rim from behind, a soft fill on the face
    const L=[[-.1,2.6,-2.4,0xffe6bc,1.15*k,7.5],[.9,1.3,-2.95,0xc4ecf6,.62,3.4],[2.5,2.1,-3.2,0xff7a66,.35,3],[-2.4,2.2,-4.6,0x6478d0,1.0,5],[-.7,1.7,-.7,0xd8d4e0,.42,4.5]];
    SHOT.pool.forEach((l,i)=>{const q=L[i];if(!q){l.intensity=0;return}l.position.set(SHOT.x+q[0],q[1],SHOT.z+q[2]);l.color.setHex(q[3]);l.intensity=q[4];l.distance=q[5]});
    hemi.intensity=.05+.11*k;hemi.color.setHex(0x8290b8);sun.intensity=.03;torch.intensity=.3+.65*k;fog.color.setHex(0x07070d);fog.near=4.6;fog.far=11.5;if(b!==null)bg.setHex(0x07070d);
    draw(sc,cam);
    hemi.intensity=had[0];sun.intensity=had[1];torch.intensity=had[2];hemi.color.setHex(had[3]);fog.color.setHex(f[0]);fog.near=f[1];fog.far=f[2];if(b!==null)bg.setHex(b);
    for(const[l,p,c,n,d]of keep){l.position.copy(p);l.color.setHex(c);l.intensity=n;l.distance=d}};
}
// away from the start screen (playing, or dressing up) the shot is put away
function chaseIdle(){if(menuZ.man)menuZ.man.root.visible=false;if(SHOT.on){SHOT.on=false;SHOT.group.visible=false;SHOT.shade.hidden=SHOT.dim.hidden=true;camera.fov=SET.fov;camera.clearViewOffset();camera.updateProjectionMatrix();SHOT.shift=0}}
function chaseSnap(){}
function chaseMan(){const look=LOOK.mine||LOOK.PRE[0][1],key=(SV?1:0)+(HEROES()?1:0)+LOOK.encode(look)+CLS.pick;if(menuZ.key===key)return menuZ.man;
  const old=menuZ.man,h=HUMAN({...look,cls:CLS.pick});if(old){scene.remove(old.root);old.free()}scene.add(h.root);menuZ.key=key;return menuZ.man=h}
// the tube holds, stutters and drops out; fixed times so it never strobes fast
function flicker(t){const c=t%7.3;return c<5.1?1-.04*Math.sin(t*31):c<5.22?.25:c<5.4?.95:c<5.52?.15:c<6.3?.85:c<6.75?.3:1}
// the set shown and lit; k is how bright the tube is (1 = steady)
function shotLive(k){if(!SHOT.group)shotSet();
  if(!SHOT.on){SHOT.on=true;SHOT.group.visible=true;SHOT.shade.hidden=SHOT.dim.hidden=false}
  SHOT.flick=k;SHOT.tube.material.color.setHex(0xfff6da).multiplyScalar(.2+.8*k);SHOT.glow.opacity=.2*k;SHOT.dim.style.opacity=(1-k)*.55}
/* [Z74] Customize character uses the same room on every map (Neron). Says where to stand the character; the tube only wavers
   here, so colours can still be judged. The dresser frames the camera itself */
function shotRoom(now){shotLive(.84+.16*flicker(now/1000));if(menuZ.man)menuZ.man.root.visible=false;SHOT.shift=-1;return[SHOT.x+.6,SHOT.z-2.5]}
function updateMenu(now){
  const t=now/1000,wide=innerWidth>900||innerWidth>innerHeight*1.4;
  shotLive(flicker(t));gun.visible=false;
  if(Math.abs(camera.fov-SHOT.fov)>.01){camera.fov=SHOT.fov;camera.updateProjectionMatrix()}
  // the menu sits on the left, so the subjects are framed right of centre; on a tall screen they are centred and further off
  const X=SHOT.x,Z=SHOT.z;camera.position.set(X+(wide?-.58:.65),1.36,Z+(wide?.95:2.4));camera.lookAt(X+(wide?-.38:.65),1.04,Z-3.6);
  // a phone on its side has a wider menu, so the whole picture slides right until you clear the buttons
  if(wide&&!$('ov').classList.contains('sub')){const m=$('modes').getBoundingClientRect(),r=m.width?m.right/innerWidth:0,s=clamp(r-.41,0,.22);SHOT.fov=r>.65?46:40;   // a small phone also steps back a little
    if(Math.abs(s-(SHOT.shift||0))>.005){SHOT.shift=s;if(s)camera.setViewOffset(1000*camera.aspect,1000,-s*1000*camera.aspect,0,1000*camera.aspect,1000);else camera.clearViewOffset()}}
  const h=chaseMan();h.root.visible=true;h.root.rotation.y=.32;h.root.position.set(X-.08,0,Z-2.35);
  // standing easy: arms a little out from the sides, head turned to the machine
  for(let i=0;i<2;i++){const s=i?1:-1;h.arms[i].rotation.set(-.06,0,s*.16);h.elbows[i].rotation.set(-.22,0,0)}h.head.rotation.set(.02,.12,0);h.legs[1].rotation.z=.04;h.legs[0].rotation.z=-.03}
/* the dark wash behind the menu, so the shot stays gloomy and the title still reads */
{const st=document.createElement('style');st.textContent='#ov.menu:not(.sub){background:linear-gradient(90deg,rgba(6,6,11,.92) 0,rgba(6,6,11,.66) 30%,rgba(6,6,11,0) 52%)!important}#ov.menu:not(.sub) h1#ov-title,#ov.menu:not(.sub) #pcount,#ov.menu:not(.sub) #ov-msg,#ov.menu:not(.sub) #meta,#ov.menu:not(.sub) #meta *,#ov.menu:not(.sub) #dev{color:#efe7d6!important}';document.head.appendChild(st)}
function openSub(k,title){closeCtrl();if(k==='set'){showSet('visuals');showBinds(pad.on?'pad':'keys')}$('ov').classList.add('sub',k);ctrlTitle=$('ov-title').textContent;$('ov-title').textContent=title;$('ov').scrollTop=0}
function closeCtrl(){if(!$('ov').classList.contains('sub'))return false;$('ov').classList.remove('sub','ctrl','set','maps','notes','mode','join','lobby');$('ov-title').textContent=ctrlTitle;waitBind=null;renderBinds();if(NET&&NET.lobby)netLeave();return true} // backing out of a lobby leaves the match
let ctrlTitle='',waitBind=null;
/* host: mode screen, then the map screen. join: the list also updates once a second; Refresh reads the room again at once */
function openModes(){openSub('mode','Choose a game mode');document.querySelector('#modep [data-host]').focus({preventScroll:true})}
$('m-host').addEventListener('click',openModes);
$('join-btn').addEventListener('click',()=>{openSub('join','Join a match');mpRender();$('mp-refresh').focus({preventScroll:true})});
$('mp-refresh').addEventListener('click',()=>{if(NET&&ROOM)netPush();mpRender();const b=$('mp-refresh');b.textContent='Refreshed';setTimeout(()=>b.textContent='Refresh',900)});
LOADED.then(()=>{if(joinWant&&state==='menu')$('join-btn').click()}); // the page reloaded for the match's map: show the list again
$('lob-start').addEventListener('click',lobbyStart);
$('ctrl-btn').addEventListener('click',()=>openSub('ctrl','Controls'));$('set-btn').addEventListener('click',()=>openSub('set','Settings'));
/* [Z62] each entry shows when it went live, in the player's own time zone (n.at is UTC; n.date stands in without it) */
const when=n=>{const d=new Date(n.at||NaN);return isNaN(d)?n.date:d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})+' at '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})};
/* [Z42] patch notes; the text is in notes.js. The New tag shows until the newest entry has been opened on this device */
{let seen='';try{seen=localStorage.getItem('wm-notes')||''}catch(e){}
 $('notes-new').style.display=seen===NOTES[0].id?'none':'';
 $('noteslist').innerHTML=NOTES.map(n=>'<section><h3>'+esc(n.title)+'</h3><small>'+esc(when(n))+'</small><ul>'+n.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul></section>').join('');
 $('notes-btn').addEventListener('click',()=>{openSub('notes','Patch notes');const l=$('noteslist');l.scrollTop=0;l.focus({preventScroll:true});$('notes-new').style.display='none';try{localStorage.setItem('wm-notes',NOTES[0].id)}catch(e){}})}
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',closeCtrl));
$('map-back').addEventListener('click',()=>{if(pickHost())openModes()}); // back from a host's map screen returns to the modes
const keyName=c=>c==='none'?'Not set':c.replace(/^Key|^Digit/,'').replace('ShiftLeft','Left Shift').replace('ShiftRight','Right Shift').replace('ControlLeft','Left Ctrl').replace(/^Arrow(.*)/,'$1 arrow');
function renderBinds(){$('binds').innerHTML=BINDS.map(([n,c])=>'<div class="srow"><span>'+n+'</span><button data-c="'+c+'" class="'+(waitBind===c?'wait':'')+'">'+(waitBind===c?'Press a key':esc(keyName(SET.binds[c]||c)))+'</button></div>').join('');
  $('binds').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{waitBind=b.dataset.c;renderBinds()}))}
function setBind(c,k){if(k!=='Escape'){for(const[,o]of BINDS)if(o!==c&&(SET.binds[o]||o)===k)SET.binds[o]=SET.binds[c]||c;SET.binds[c]=k;for(const o in SET.binds)if(SET.binds[o]===o)delete SET.binds[o];buildKM();saveSet()}waitBind=null;renderBinds()}
const padBox=document.createElement('div');$('binds').after(padBox);
function renderPad(){padBox.innerHTML=PADBINDS.map(([n,c])=>'<div class="srow"><span>'+n+'</span><button data-p="'+c+'" class="'+(padWait===c?'wait':'')+'">'+(padWait===c?'Press a button':esc(padName(c)))+'</button></div>').join('');
  padBox.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{padWait=b.dataset.p;renderPad();const n=padBox.querySelector('[data-p="'+padWait+'"]');if(n)n.focus({preventScroll:true})}))}
// the button the action had goes to whatever held the new one, so no two actions share a button
function setPad(c,i){if(i!==null){const old=padBtn(c);for(const[,o]of PADBINDS)if(o!==c&&padBtn(o)===i)padSet[o]=old;padSet[c]=i;buildPad();try{localStorage.setItem('wm-pad',JSON.stringify(padSet))}catch(e){}}
  padWait=null;renderPad();const n=padBox.querySelector('[data-p="'+c+'"]');if(n)n.focus({preventScroll:true})}
/* [Z59] one scheme at a time: a Keyboard / Controller selector above the list; Reset only resets the one shown */
const bindHead=$('binds').previousElementSibling,bindTabs=document.createElement('div');let bindTab='keys';
bindTabs.style.cssText='display:flex;gap:8px;margin:0 0 6px';bindHead.textContent='Controls';bindHead.after(bindTabs);
for(const[k,n]of[['keys','Keyboard'],['pad','Controller']]){const b=document.createElement('button');b.className='btn';b.style.margin='0';b.dataset.tab=k;b.textContent=n;b.addEventListener('click',()=>showBinds(k));bindTabs.appendChild(b)}
function showBinds(k){bindTab=k;waitBind=padWait=null;renderBinds();renderPad();$('binds').style.display=k==='keys'?'':'none';padBox.style.display=k==='pad'?'':'none';$('s-reset').textContent=k==='keys'?'Reset keys':'Reset buttons';
  for(const b of bindTabs.children){const on=b.dataset.tab===k;b.classList.toggle('alt',!on);b.setAttribute('aria-pressed',on)}}
$('s-reset').addEventListener('click',()=>{if(bindTab==='pad'){padSet={};buildPad();try{localStorage.removeItem('wm-pad')}catch(e){}}else{SET.binds={};buildKM();saveSet()}showBinds(bindTab)});showBinds('keys');
/* [Z60] Settings is three tabs: Visuals, Sound, and Controls (aiming and the key or button lists) */
const setTabs=document.createElement('div'),setPages={};setTabs.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 10px';
{const root=$('setp'),reset=$('s-reset'),back=reset.previousElementSibling,kids=[...root.children].filter(n=>n!==reset&&n!==back);
 for(const[k,n]of[['visuals','Visuals'],['sound','Sound'],['controls','Controls']]){const b=document.createElement('button');b.className='btn';b.style.margin='0';b.dataset.set=k;b.textContent=n;b.addEventListener('click',()=>showSet(k));setTabs.appendChild(b);setPages[k]=document.createElement('div')}
 let page=setPages.controls;for(const n of kids){if(n.tagName==='H3'){const t=n.textContent;page=setPages[t==='Sound'?'sound':t==='Visuals'?'visuals':'controls'];if(page!==setPages.controls)continue}page.appendChild(n)}
 for(const n of kids)if(n.parentNode===root)n.remove();
 root.prepend(setTabs,...Object.values(setPages))}
function showSet(k){waitBind=padWait=null;renderBinds();renderPad();for(const p in setPages)setPages[p].style.display=p===k?'':'none';$('s-reset').style.display=k==='controls'?'':'none';
  for(const b of setTabs.children){const on=b.dataset.set===k;b.classList.toggle('alt',!on);b.setAttribute('aria-pressed',on)}}
showSet('visuals');
function applySet(){if(master)master.gain.value=muted?0:SET.vol/100;renderer.setPixelRatio(pixRatio());if(state!=='play'){camera.fov=SET.fov;camera.updateProjectionMatrix()}}
for(const[id,k,u]of[['s-vol','vol','%'],['s-mus','mus','%'],['s-fov','fov','°'],['s-afov','afov','%'],['s-aas','aas','%'],['s-mb','mb','%']]){const e=$(id),o=e.nextElementSibling;e.value=SET[k];o.textContent=SET[k]+u;e.addEventListener('input',()=>{SET[k]=+e.value;o.textContent=e.value+u;saveSet();applySet()})}
{const o=document.createElement('option');o.value='ultra';o.textContent=MOBILE?'Very High (strong phones)':'Very High (strong PCs)';$('s-q').appendChild(o);$('s-q').title='Very High steps down to High by itself if the game runs below 36 frames a second'}
$('s-q').value=SET.q;$('s-q').addEventListener('change',()=>{SET.q=$('s-q').value;saveSet();applySet()});/* [Z70] full screen during a round (a setting, off unless switched on: Neron).
   Saved as fs, so that the old on-by-default choice is forgotten. Browsers only allow it from a click, tap or key, never from
   a controller button, so any of those during a match brings it back. iPhone browsers have no full screen for web pages */
function goFull(){const d=document,el=d.documentElement;if(!SET.fs||d.fullscreenElement||!el.requestFullscreen)return;
  try{const r=el.requestFullscreen({navigationUI:'hide'});if(r)r.then(()=>window.screen.orientation&&window.screen.orientation.lock&&touch.on&&window.screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
for(const ev of['pointerup','touchend','keydown'])addEventListener(ev,e=>{if(state==='play'&&e.key!=='Escape')goFull()},{capture:true,passive:true});
if(!document.documentElement.requestFullscreen)$('s-full-row').style.display='none';
/* [Z75] frame rate counter (Neron), off by default. Frames are counted over each half second; the text is the only thing
   touched, and nothing runs while it is off. The quality shown is the one being drawn, which visuals.js may have lowered */
{const el=document.createElement('div');el.id='fps';el.style.cssText='position:fixed;z-index:60;pointer-events:none;font:700 13px/1.3 monospace;color:#fff;background:rgba(10,10,16,.75);padding:2px 8px;border-radius:5px;white-space:pre';el.hidden=true;document.body.appendChild(el);
 const Q=['Low','Medium','High','Very High'];let n=0,t0=0,id=0;
 // [Z80] which graphics card the browser is drawing with, on a second line
 const GPU=(()=>{try{const g=renderer.getContext(),x=g.getExtension('WEBGL_debug_renderer_info'),r=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');
   if(/swiftshader|llvmpipe|software|basic render/i.test(r))return 'no graphics card in use (software drawing)';
   const m=r.match(/^ANGLE \([^,]*, (.*?)(?: \(0x[0-9a-f]+\))?(?: Direct3D.*| OpenGL.*|, [^,]*)?\)$/i);return (m?m[1]:r).replace(/^ANGLE Metal Renderer: /,'').slice(0,60)}catch(e){return ''}})();
 if(!['tl','tr','bl','br'].includes(SET.fpsc))SET.fpsc='tl';
 /* sits in the chosen corner, then steps down (or up) past whatever is already there: HUD boxes, touch buttons, menu buttons */
 const BUSY='#hud [id],#touch *,#ov h1,#ov #ov-msg,#ov #pcount,#ov #meta,#ov #dev,#ov label,#ov input,#ov.sub #card,button,.btn';
 const place=()=>{if(el.hidden)return;const top=SET.fpsc[0]==='t',left=SET.fpsc[1]==='l',side=left?'left':'right';
   el.style.left=el.style.right=el.style.top=el.style.bottom='';el.style[side]='max(12px,env(safe-area-inset-'+side+'))';el.style[top?'top':'bottom']='max(12px,env(safe-area-inset-'+(top?'top':'bottom')+'))';
   const W=innerWidth,H=innerHeight,m=el.getBoundingClientRect(),boxes=[];
   for(const o of document.querySelectorAll(BUSY)){if(o===el)continue;const r=o.getBoundingClientRect();
     if(r.width&&r.height&&r.width*r.height<W*H*.6&&(!o.checkVisibility||o.checkVisibility({opacityProperty:true,visibilityProperty:true})))boxes.push(r)}
   // distances are counted from the chosen corner: the closest free spot beside or below whatever is in the way
   const B=boxes.map(r=>[left?r.left:W-r.right,left?r.right:W-r.left,top?r.top:H-r.bottom,top?r.bottom:H-r.top]),w=m.width,h=m.height,x0=left?m.left:W-m.right,y0=top?m.top:H-m.bottom;
   const free=(x,y)=>x+w<W-4&&y+h<H-4&&!B.some(b=>b[1]>x-4&&b[0]<x+w+4&&b[3]>y-4&&b[2]<y+h+4),xs=[x0,...B.map(b=>b[1]+6)],ys=[y0,...B.map(b=>b[3]+6)];
   let best=null,bd=1e9;for(const x of xs)for(const y of ys){const d=(x-x0)+(y-y0);if(x>=x0&&y>=y0&&d<bd&&free(x,y)){bd=d;best=[x,y]}}
   if(best&&bd){el.style[side]=best[0]+'px';el.style[top?'top':'bottom']=best[1]+'px'}};
 const tick=now=>{id=requestAnimationFrame(tick);if(!t0||document.hidden){t0=now;n=0;return}n++;if(now-t0<500)return;
   const q=Q[VIS.tier]||'';el.textContent=Math.round(n*1000/(now-t0))+' fps'+(q?' \u00b7 '+q:'')+(GQ.cut&&q?' (lowered to keep up)':'')+(GPU?'\n'+GPU:'');place();t0=now;n=0};
 const show=()=>{el.hidden=!SET.fps;if(SET.fps&&!id){t0=0;el.textContent='Measuring';place();id=requestAnimationFrame(tick)}else if(!SET.fps&&id){cancelAnimationFrame(id);id=0}};
 $('s-fps').checked=SET.fps;$('s-fps').addEventListener('change',()=>{SET.fps=$('s-fps').checked;saveSet();show()});
 $('s-fpsc').value=SET.fpsc;$('s-fpsc').addEventListener('change',()=>{SET.fpsc=$('s-fpsc').value;saveSet();place()});LOADED.then(show)}
$('s-full').checked=SET.fs;$('s-full').addEventListener('change',()=>{SET.fs=$('s-full').checked;saveSet();if(!SET.fs&&document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})});
// Android with only a controller: say that one tap is needed
LOADED.then(()=>{let told=false;setInterval(()=>{if(told||!MOBILE||state!=='play'||!SET.fs||document.fullscreenElement||!document.documentElement.requestFullscreen||!document.body.classList.contains('padding'))return;told=true;popup('Tap the screen once for full screen','#fff')},1000)});
$('s-mb-row').title='0% is off. Used on High and Very High';   // [V37] visuals.js
$('s-aa').checked=SET.aa;$('s-aa').addEventListener('change',()=>{SET.aa=$('s-aa').checked;saveSet()});$('s-inv').checked=SET.inv;$('s-inv').addEventListener('change',()=>{SET.inv=$('s-inv').checked;saveSet()});
applySet();
document.addEventListener('pointerlockerror',()=>{fallback=true;tip()});
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas){lockedOnce=true;mouseDown=false;adsHeld=false}   // [M1] the click that grabs the mouse does not shoot
  else if(state==='play'&&lockedOnce)pauseGame()
  tip();
});

/* ---------- input ---------- */
addEventListener('keydown',e=>{
  if(waitBind){e.preventDefault();setBind(waitBind,e.code);return}
  if(state!=='play'&&e.target&&/^(INPUT|SELECT)$/.test(e.target.tagName)&&e.code!=='Escape')return;
  if(e.code==='Tab'&&NET&&state==='play')e.preventDefault();
  if(state==='play'&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  press(mapKey(e.code),e.repeat);
});
function press(code,rep){
  if(state==='play'&&netFrozen()&&!['Tab','KeyM','KeyP','Escape'].includes(code))return;
  if(REW.t>0&&/^Digit[1-4]$/.test(code)&&rewardPick(+code.slice(5)-1))return;
  if(obj.vt>0&&/^Digit[1-8]$/.test(code)&&castVote(+code.slice(5)-1))return;              // [Z57] number keys vote while the vote card is open
  keys[code]=true;if(code==='Tab'&&NET)renderPList();
  if(code==='KeyR')reload();
  if(code==='KeyZ'&&!rep)toggleFlashlight();if(code==='KeyB'&&!rep)toggleFireMode();
  if(code==='KeyE')useInteract(rep);
  if(code==='KeyG'&&!rep)nadeHold();if(code==='KeyT'&&!rep)ARS.toss();
  if((code==='KeyV'||code==='KeyQ')&&!rep)melee();
  if(code==='KeyC'&&!rep&&state==='play'&&!P.air&&Math.hypot(P.vx,P.vz)>8.5&&P.slideT<=0){const a=CLS.has('athlete'),b=a&&CLS.burst>0;P.slideT=b?1.15:a?.95:.75;const v=Math.hypot(P.vx,P.vz),s=(b?17:a?15:13)/v;P.vx*=s;P.vz*=s;sfx('slide',{dry:true})}
  if(state==='draft'&&code>='Digit1'&&code<='Digit3'){pickUpgrade(+code.slice(5)-1);return}
  if(code==='Escape'&&closeCtrl())return;
  if(state==='play'&&(code==='KeyP'||(code==='Escape'&&!document.pointerLockElement)))pauseGame()
  if(code==='KeyM'){muted=!muted;applySet();popup(muted?'Sound off':'Sound on','#fff')}
  if(code==='KeyX')wheelKey(true,rep);
  if(code==='Digit3'&&mapCan()&&gunList().length<3){mapHold(true);return}
  {const k=code>='Digit1'&&code<='Digit9'?+code.slice(5)-1:['Digit0','Minus','Equal'].indexOf(code)+9;if(k!==8||code==='Digit9'){const g=slotGun(k);if(g!==undefined)switchTo(g);else if(k===3&&gunList().length===3)mapHold(true)}}
}
function release(code){keys[code]=false;if(code==='KeyG')nadeRelease();if(code==='KeyX')wheelKey(false);if(code==='Tab'&&NET)renderPList()}
addEventListener('keyup',e=>release(mapKey(e.code)));
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseDown=false;adsHeld=false;WHL.downAt=0;wheelClose(false)});
canvas.addEventListener('mousedown',e=>{if(netFrozen())return;if(e.button===0)mouseDown=true;if(e.button===2)adsHeld=true});
addEventListener('mouseup',e=>{if(e.button===0)mouseDown=false;if(e.button===2)adsHeld=false});
// [M1] the cursor is showing over the game: the next mouse click takes the mouse again. A browser can refuse the first try, e.g. resuming straight after Esc.
addEventListener('pointerdown',e=>{if(state==='play'&&e.pointerType==='mouse'&&document.pointerLockElement!==canvas&&!(e.target.closest&&e.target.closest('button,input,select')))lock()});
addEventListener('contextmenu',e=>{if(state==='play'||e.target===canvas)e.preventDefault()});
let SENS=5;try{SENS=+localStorage.getItem('mm-sens')||5}catch(e){}
let swX=0,swY=0;
addEventListener('mousemove',e=>{
  if(state!=='play'||netFrozen())return;
  const locked=document.pointerLockElement===canvas;
  if((!locked&&!mouseDown)||touch.on&&!locked)return;
  const mx=e.movementX||0,my=e.movementY||0;
  if(Math.abs(mx)>350||Math.abs(my)>350)return; // drop browser pointer-lock spikes
  if(WHL.open){wheelMouse(mx,my);return}
  const k=SENS*.00042*(locked?1:1.6)*(camera.fov/75);
  P.yaw-=mx*k;P.pitch=clamp(P.pitch-my*k*(SET.inv?-1:1),-1.45,1.45);
  swX=clamp(swX+mx*.00025,-.05,.05);swY=clamp(swY+my*.00025,-.04,.04);
});
{const se=$('sens');se.value=SENS;$('sensv').textContent=SENS;
 
 se.addEventListener('input',()=>{SENS=+se.value;$('sensv').textContent=SENS;try{localStorage.setItem('mm-sens',SENS)}catch(e){}})}
let wheelT=0;
addEventListener('wheel',e=>{
  if(state!=='play')return;e.preventDefault();if(netFrozen())return;
  const n=performance.now();if(n-wheelT<110)return;wheelT=n;
  {const d=e.deltaY>0?1:-1;if(WHL.open){const n=WHL.items.length,p=WHL.items.findIndex(q=>q.i===WHL.sel);wheelPick(WHL.items[(p+d+n)%n].i)}else switchTo(cw,d)}
},{passive:false});
/* [T3] the 3D view fills the screen. CSS sizes the canvas; the drawing size follows it. Checked on a timer too, because a phone
   turned on its side can report the old size when the resize event fires, or send none */
let fitW=0,fitH=0;
function fitView(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;if(w===fitW&&h===fitH)return;fitW=w;fitH=h;
  renderer.setSize(w,h,false);canvas.style.width=canvas.style.height='';camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',fitView);addEventListener('orientationchange',fitView);LOADED.then(()=>{fitView();setInterval(fitView,250)});

/* [Z63] pause menu: one column, Resume, Controls, Settings, Main menu. The buttons are moved, not just restyled, so a
   controller steps through them in the order shown; the main and end screens get them back where they were */
{const s0=screen;screen=function(kind,title,msg){s0(kind,title,msg);const p=kind==='pause',b=$('ov-btns'),m=$('ov-more');
   if(p)b.append($('ov-btn'),$('ctrl-btn'),$('set-btn'),$('ov-menu'));else{b.append($('ov-btn'),$('ov-keep'),$('ov-menu'));m.prepend($('set-btn'),$('ctrl-btn'))}
   $('ov').classList.toggle('pause',p)}}
/* [Z32] menu bits in the same ink style */
{const st=document.createElement('style');st.textContent="#mapgo i{border:3px solid var(--inkc)!important;border-radius:6px 9px 5px 10px!important;box-shadow:4px 5px 0 rgba(23,23,31,.55)}\n#ov #maps .mapb{display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch}\n#maps .mapb i{border-bottom:3px solid var(--inkc)}\n#ov #maps .mapb{font-size:23px!important}#ov #maps .mapb small{font-size:17px!important;opacity:1}\n#ov.menu.sub #card{margin:auto!important;min-height:0!important}\n@media(max-width:560px){.srow{flex-wrap:nowrap!important}.srow label{flex:1}.srow input[type=range]{width:44vw!important;max-width:170px;min-width:0}}";document.head.appendChild(st)}
