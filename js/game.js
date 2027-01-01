/* game.js: starting and ending a game, developer mode, the update loop. */
/* ---------- game flow ---------- */
// [C4] the Athlete jumps twice as high, but what a jump can get over or onto is what a normal jump can (1.245 m up), so doors, walls and floors can't be skipped
function jumpFeet(){return P.air&&P.j0!==undefined?Math.min(P.y,P.j0+(lowG(P.x,P.z,P.y)<1?3.1:1.245)):P.y}
function resetGame(){
  if(NET){NET.synced=!!NET.host;NET.lastW=null;NET.dw=0;P.k=0;P.deaths=0}P.down=false;P.dead=false;P.revT=0;
  for(const e of enemies){scene.remove(e.g);if(e.laser)scene.remove(e.laser)}enemies.length=0;
  for(const c of corpses)scene.remove(c.g);corpses.length=0;for(const d of drops)scene.remove(d.g);drops.length=0;
  for(const s of shots)scene.remove(s.m);shots.length=0;
  for(const h of hearts)scene.remove(h.m);hearts.length=0;
  for(const p of parts)scene.remove(p.m);parts.length=0;
  [P.x,P.z]=START;P.y=0;P.vy=0;P.vx=P.vz=0;P.koT=0;koShow(false);P.gren=2;P.crouch=0;P.slideT=0;P.air=false;P.land=0;P.j0=undefined;
  for(const n of nades)scene.remove(n.m);nades.length=0;P.hp=100;P.regenT=0;P.yaw=0;P.pitch=0;
  CLS.start();resetMods();P.hp=MOD.maxHp;setupLoadout();reloading=false;swapT=0;cd=0;camera.fov=SET.fov;camera.updateProjectionMatrix();adsK=0;adsHeld=false;showGun();
  for(const a of arrows)scene.remove(a.m);arrows.length=0;
  pendingBooms.length=0;shake=0;for(const sc of scorches)scene.remove(sc);scorches.length=0;
  restockBarrels();setZombieProps(mode==='zombie');for(const b of BARS)setBoards(b,6);curArea='';houndRound=false;nextHound=5+Math.floor(Math.random()*3);lastHound=null;
  combo=comboT=multiN=multiT=0;cash=mode==='zombie'?500:0;pu.insta=pu.dbl=0;secondWind=false;invulnT=0;waveHurt=false;waveDone=false;pendingDraft=false;for(const k in perksOwned)delete perksOwned[k];renderPerks();curInteract=null;
  score=0;wave=0;waveTotal=0;toSpawn=0;waveDelay=1.5;kills=0;pu.sale=0;resetExtras();if(state!=='menu'||NET&&!NET.lobby)applyRewards();showGun();
  if(NET&&NET.mode==='dm')dmSpawn();
  hud();
}
function renderMeta(){const L=levelInfo(xp),n=REWARDS.find(r=>r[0]>L.lv);$('meta').innerHTML='Level '+L.lv+' &middot; '+L.cur+' / '+L.need+' XP<div id="metabar"><div id="metafill" style="width:'+(L.cur/L.need*100)+'%"></div></div><small>'+(n?'Level '+n[0]+' unlocks: '+n[1]:'Every reward unlocked')+'</small>'}
function screen(kind,title,msg){
  if(kind!=='over')sfx('page',{ui:true,j:.06});
  marks.forEach(m=>m.style.display='none');closeCtrl();const menu=kind==='menu';
  $('ov').className=menu?'menu':'';$('hud').style.visibility=menu?'hidden':'';
  $('ov-title').textContent=title;$('ov-msg').innerHTML=msg;$('ov-msg').style.display=msg?'':'none';
  $('ov-btns').style.display=menu?'none':'';$('ov-btn').disabled=false;$('ov-keep').style.display='none';$('ov-more').style.display=kind==='over'?'none':'';
  $('dev').style.display=(menu||(kind==='pause'&&mode==='zombie'))&&!NET?'':'none';$('dev-go').textContent=kind==='pause'?'Jump to round':'Play';
  $('meta').style.display=menu||kind==='over'?'':'none';renderMeta();
  $('ov-btn').textContent=kind==='pause'?'Resume':'Play again';$('ov-menu').textContent=NET?'Leave match':'Main menu';
  if(kind==='over'&&NET){$('ov-btn').textContent=NET.host?(NET.mode==='dm'?'Rematch':'Restart match'):'Waiting for host…';$('ov-btn').disabled=!NET.host}
  $('best-zombie').textContent=bestWave.zombie?'Best run: round '+bestWave.zombie+', score '+bests.zombie:'Survive the rounds, or fix the radio and escape';if(menu)mpRender();
}
function showMenu(){netLeave();state='menu';resetGame();screen('menu','Zombie Mayhem','')}
function gameOver(){
  sfx('sting_boss',{ui:true,j:0,gap:2});
  state='over';const nb=saveBest();
  const gain=Math.round(score/10)+wave*25,before=levelInfo(xp).lv;xp+=gain;try{localStorage.setItem('wm-xp',xp)}catch(e){}const after=levelInfo(xp).lv;
  if(document.pointerLockElement)document.exitPointerLock();
  screen('over',mode==='zombie'?'Eaten!':'Splat!',(mode==='zombie'?'You survived to round ':'You reached wave ')+wave+' and dropped '+kills+(mode==='zombie'?' zombies':' enemies')+'.<br>Score <b>'+score+'</b>'+(nb?' &middot; <b style="color:#ff5d73">NEW BEST!</b>':' &middot; Best <b>'+bests[mode]+'</b>')+'<br><b style="color:#2b8a3e">+'+gain+' XP</b>'+(after>before?' &middot; <b style="color:#ff5d73">LEVEL UP! Level '+after+'</b>':''));
}
function lock(){
  const plain=()=>{try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{fallback=true;tip()})}catch(e){fallback=true}};
  try{const r=canvas.requestPointerLock({unadjustedMovement:true});if(r&&r.catch)r.catch(plain)}catch(e){plain()}
}
function beginPlay(){
  audioInit();
  state='play';$('ov').classList.add('hide');$('hud').style.visibility='';
  lock();goFull();setTimeout(tip,300);   // the mouse is grabbed first: full screen uses up the click
  if(rewardSay){const t=rewardSay;rewardSay='';setTimeout(()=>{if(state==='play'&&mode==='zombie')rewardShow(t)},1200)}
  if(pendingDraft&&mode==='base'){pendingDraft=false;setTimeout(()=>{if(state==='play')openDraft()},400)}
}
function startGame(m){mode=m;state='play';resetGame();beginPlay()}   // [Z45] state first, so level rewards apply from the menu too
/* ---------- [Z4] developer mode: start Zombies on any round (optionally a hound round) with chosen cash ---------- */
function devJump(N,hound,money){
  for(const e of enemies)scene.remove(e.g);enemies.length=0;
  N=clamp(N|0,1,99);devHeld=0;wave=N-1;toSpawn=0;waveTotal=0;waveDone=true;waveDelay=1.2;houndRound=false;bossDue=false;clearHazards();
  nextHound=hound?N:N+4+Math.floor(Math.random()*3);if(money>=0)cash=money|0;
  hud();callout('DEV: ROUND '+N+(hound?' (HOUNDS)':''),'#b197fc');
}
let devGo=null,devUnlocked=false;
function devGod(){return!NET&&mode==='zombie'&&$('dev-on').checked&&devOpen()}
/* [Z81] developer mode extras (Neron), for walking through a map: no zombies, and every door open. Solo Zombies only, like devGod */
let devHeld=0;
function devWalk(){
  if(!devGod())return;
  if($('dev-doors').checked)for(const o of DOBJ)if(!o.open)clearDoor(o);
  if(!$('dev-noz').checked)return;
  // the round starts as usual (so the mystery box is placed), then its zombies are taken away and it stays on that round
  if(toSpawn>0||enemies.length){for(const e of enemies){scene.remove(e.g);if(e.laser)scene.remove(e.laser)}enemies.length=0;toSpawn=0;waveTotal=0;waveDone=true;bossDue=false;houndRound=false;devHeld=wave;hud()}
  if(wave>0&&devHeld===wave)waveDelay=8}
function devHash(t){let x=2166136261;for(const c of 'wm-dev:'+t)x=Math.imul(x^c.charCodeAt(0),16777619)>>>0;return x}
function devOpen(set){if(set!==undefined){devUnlocked=set;try{sessionStorage.setItem('wm-devok',set?'1':'')}catch(e){}}try{return devUnlocked||sessionStorage.getItem('wm-devok')==='1'}catch(e){return devUnlocked}}
(()=>{const D=$('dev'),on=$('dev-on'),mixL=document.createElement('label'),mix=document.createElement('input');mix.type='checkbox';mix.id='dev-mix';mixL.append(mix,' Merged art style (test)');$('dev-body').insertBefore(mixL,$('dev-go'));
  const tick=(id,text)=>{const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.id=id;l.append(i,' '+text);$('dev-body').insertBefore(l,mixL);return i},noz=tick('dev-noz','No zombies'),doors=tick('dev-doors','All doors open');try{const v=JSON.parse(localStorage.getItem('wm-dev')||'{}');on.checked=!!v.on&&devOpen();if(v.r)$('dev-round').value=v.r;$('dev-hound').checked=!!v.h;mix.checked=!!v.mix;noz.checked=!!v.nz;doors.checked=!!v.od;if(v.c!=null)$('dev-cash').value=v.c}catch(e){}
  const save=()=>{D.classList.toggle('on',on.checked);try{localStorage.setItem('wm-dev',JSON.stringify({on:on.checked,r:+$('dev-round').value,h:$('dev-hound').checked,c:+$('dev-cash').value,mix:mix.checked,nz:noz.checked,od:doors.checked}))}catch(e){}};
  // [Z52] switching developer mode on asks for a password; it stays unlocked until switched off or the tab closes
  const lock=document.createElement('div');lock.style.cssText='display:none;gap:8px;align-items:center;margin-top:8px';
  lock.innerHTML='<input type="password" id="dev-pass" placeholder="Password" autocomplete="off" style="width:120px"><button class="btn" id="dev-unlock" style="margin:0;font-size:15px;padding:5px 14px">Unlock</button><span id="dev-wrong"></span>';
  D.appendChild(lock);const pw=lock.querySelector('#dev-pass'),wrong=lock.querySelector('#dev-wrong');
  const ask=show=>{lock.style.display=show?'flex':'none';pw.value='';wrong.textContent=''};
  const unlock=()=>{if(devHash(pw.value)!==2338285310){wrong.textContent='Wrong password';pw.select();return}devOpen(true);ask(false);on.checked=true;save();if(mix.checked&&!MERGED)location.reload()};
  on.addEventListener('change',()=>{if(on.checked&&!devOpen()){on.checked=false;ask(lock.style.display==='none');if(lock.style.display!=='none')pw.focus()}else{ask(false);if(!on.checked)devOpen(false)}});
  lock.querySelector('#dev-unlock').addEventListener('click',unlock);
  pw.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter')unlock()});
  save();for(const el of[on,noz,doors,$('dev-round'),$('dev-hound'),$('dev-cash')])el.addEventListener('change',save);
  // the style is built while the page loads, so a change starts the game again
  const restyle=()=>{save();const want=on.checked&&mix.checked;if(want!==MERGED&&!NET){if(state==='menu')location.reload();else popup('The style changes the next time you are on the main menu','#b197fc')}};mix.addEventListener('change',restyle);on.addEventListener('change',()=>{if(MERGED&&!on.checked||mix.checked)restyle()});
  $('dev-go').addEventListener('click',()=>{if(state==='menu'){save();openMaps('dev')}else devGo()});
  devGo=(()=>{const N=+$('dev-round').value||1,h=$('dev-hound').checked,c=+$('dev-cash').value;save();
    if(state==='paused'&&mode==='zombie'){devJump(N,h,c);beginPlay()}else{startGame('zombie');devJump(N,h,c)}});
  for(const el of[$('dev-round'),$('dev-cash')])el.addEventListener('keydown',ev=>ev.stopPropagation());})();
/* ---------- update ---------- */
function update(dt){
  if(P.dead){mapHold(false);P.downK=0;if(!SPEC.cam(dt)){camera.position.set(P.x,P.y+2.6,P.z);P.yaw+=dt*.15;camera.rotation.set(-.45,P.yaw,0)}updateArrows(dt);updateNades(dt);updateWorld(dt);return}
  koTick(dt);
  // look via arrows
  if(keys.ArrowLeft)P.yaw+=2*dt;if(keys.ArrowRight)P.yaw-=2*dt;
  if(keys.ArrowUp)P.pitch+=1.5*dt;if(keys.ArrowDown)P.pitch-=1.5*dt;
  P.pitch=clamp(P.pitch,-1.4,1.4);
  // move
  let fx=0,fz=0;
  if(keys.KeyW)fz-=1;if(keys.KeyS)fz+=1;if(keys.KeyA)fx-=1;if(keys.KeyD)fx+=1;
  const ax=pad.x||touch.mx,ay=pad.y||touch.my,an=Math.min(1,Math.hypot(ax,ay));if(an&&!fx&&!fz){fx=ax;fz=ay}
  const crouchWant=keys.KeyC||P.slideT>0||P.down;P.crouch+=((crouchWant?1:0)-P.crouch)*Math.min(1,dt*12);
  const sprinting=!P.down&&(keys.ShiftLeft||keys.ShiftRight)&&adsK<.3&&P.crouch<.5&&fz<0;
  if(sprinting)speedBurst(); // Athlete: sprinting sets off the burst when it is ready, otherwise it is a plain sprint
  const l=Math.hypot(fx,fz)||1,sp=(an&&an<1?an:1)*(sprinting?11*(CLS.flaw('officer')?.9:1):7*(1-.4*adsK)*(1-.45*P.crouch))*(CLS.burst>0?1.35:1)*MOD.speed*(P.down?.35:1)*((P.slowT=Math.max(0,(P.slowT||0)-dt))>0?.6:1)*(P.koT>0?0:1),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
  const tx=(fx*cy+fz*sy)/l*sp*(fx||fz?1:0),tz=(-fx*sy+fz*cy)/l*sp*(fx||fz?1:0);
  if(P.koT>0){if(!P.air){const f=Math.exp(-dt*6);P.vx*=f;P.vz*=f}}   // thrown: carries through the air, then skids to a stop
  else if(P.slideT>0){P.slideT-=dt;const f=Math.exp(-dt*1.6);P.vx*=f;P.vz*=f}
  else{const k=1-Math.exp(-dt*(P.air?3:(fx||fz?14:10)));P.vx+=(tx-P.vx)*k;P.vz+=(tz-P.vz)*k}
  const bx0=P.x,bz0=P.z;
  {const n=Math.max(1,Math.ceil(Math.hypot(P.vx,P.vz)*dt/.2));for(let i=0;i<n;i++){const px=P.x,pz=P.z;P.x+=P.vx*dt/n;P.z+=P.vz*dt/n;
    if(P.koT>0){const o={x:P.x,z:P.z,y:Math.min(jumpFeet(),P.koF)};collide(o,.5);   // thrown: anything in the way at the height you stood stops you short, so you never land inside a prop or clear a railing
      if(Math.hypot(o.x-P.x,o.z-P.z)>.02){P.x=px;P.z=pz;P.vx=P.vz=0;break}P.x=o.x;P.z=o.z}
    else{const y=P.y;P.y=jumpFeet();collide(P,.5);P.y=y}}}
  zBlock(dt,Math.hypot(P.vx,P.vz)*dt,!!(fx||fz),bx0,bz0);
  // vertical: jump + gravity, land on floors, ramps and props
  if(keys.Space&&!P.air&&!P.jumpHeld&&P.crouch<.6&&!P.down&&!(P.koT>0)){P.j0=P.y;P.vy=7.4*(CLS.has('athlete')?Math.SQRT2:1);P.air=true;P.slideT=0;sfx('jump',{dry:true})}
  P.jumpHeld=!!keys.Space;
  {const g=heightAt(P.x,P.z,jumpFeet());
   if(P.air||P.y>g+.5){P.vy-=(P.koT>0?9.8:22)*lowG(P.x,P.z,P.y)*dt;P.y+=P.vy*dt;if(P.y<=g&&P.vy<=0){if(P.vy<-6){P.land=Math.min(.18,-P.vy*.015);sfx('land',{dry:true,v:clamp(-P.vy/12,.5,1.2)})}P.y=g;P.vy=0;P.air=false;P.j0=undefined}else P.air=true}
   else{if(Math.abs(g-P.y)>.2)P.lift=clamp((P.lift||0)+g-P.y,-.7,.7);P.y=g;P.vy=0}   // [Z51] onto a low prop: the view follows over a few frames instead of jumping
   const c=rampOver(P.x,P.z,P.y);if(P.y+1.75>c&&P.y>g){P.y=Math.max(g,c-1.75);P.vy=Math.min(0,P.vy)}}   // head against the underside of the escalator
   if(P.air&&P.j0!==undefined)for(const f of SLABS)if(f.y>P.j0+1.9&&f.y<P.y+1.75&&P.x>=f.x0&&P.x<=f.x1&&P.z>=f.z0&&P.z<=f.z1){P.y=f.y-1.75;P.vy=Math.min(0,P.vy)}   // [C4] a high jump stops under the floor above
  if(P.y<-25){[P.x,P.z]=START;P.y=0;P.vy=0;P.air=false}
  const spd=Math.hypot(P.vx,P.vz);if(!P.air)P.bob+=spd*dt*1.6;P.land=Math.max(0,P.land-dt*.9);
  P.downK=(P.downK||0)+((P.down?1:0)-(P.downK||0))*Math.min(1,dt*5);
  P.lift=(P.lift||0)*Math.exp(-dt*12);camera.position.set(P.x,P.y-P.lift+1.6-.62*P.crouch-.55*P.downK-P.land+Math.sin(P.bob)*.03*(1-.8*adsK)*Math.min(1,spd/7),P.z);
  if(shake>0){camera.position.x+=rr(-1,1)*shake*.18;camera.position.y+=rr(-1,1)*shake*.18;shake=Math.max(0,shake-dt*2.5)}
  P.roll+=((-fx*.022*(1-adsK))+(P.slideT>0?.05:0)-P.roll)*Math.min(1,dt*8);
  camera.rotation.set(P.pitch,P.yaw,P.roll+.2*P.downK);
  if(P.koT>0&&P.koT<=KO_RISE){const q=GETUP.eye(1-P.koT/KO_RISE);camera.position.y+=q.y;camera.rotation.set(P.pitch+(q.p-P.pitch)*q.w,P.yaw,P.roll+q.r*(P.koSide||1))}   // [V49] getting up: sit, lean on a hand, kneel, stand
  else{const k=koK();if(k){const l=P.koLand===undefined?-1:KO_T-P.koT-P.koLand,up=l<0?.5:.42+.3*Math.max(0,1-l*4);
    camera.position.y+=-1.25*k+(l>=0?Math.abs(Math.sin(Math.min(Math.PI,l*9)))*.14:0);camera.rotation.set(P.pitch+(up-P.pitch)*Math.min(1,k*1.8),P.yaw,P.roll+.42*(P.koSide||1)*k)}}   // thrown and floored: sky, thud, looking up
  P.sprintK+=((sprinting&&spd>6?1:0)-P.sprintK)*Math.min(1,dt*6);
  // gun
  CLS.tick(dt);if(CLS.burst>0)P.regenT=0;const rdt=dt*(CLS.burst>0?1.5:1);
  const Wp=WEAPONS[cw];swX*=Math.exp(-dt*9);swY*=Math.exp(-dt*9);
  const held=!WHL.open&&!MINI.held&&!handsBusy()&&((mouseDown&&document.pointerLockElement===canvas)||keys.KeyF);
  const pressed=held&&!firePrev;firePrev=held;
  swapT=Math.max(0,swapT-dt);cd=Math.max(0,cd-dt);recoil=Math.max(0,recoil-dt*8);
  if(handsBusy())burstN=0;
  if(burstN>0){burstT-=dt;if(burstT<=0){if(reloading||ammo<=0||P.dead)burstN=0;else{burstN--;burstT+=Wp.gap;cd=0;shoot()}}}
  if(pressed&&drySwap());else if(Wp.burst&&!singleFire[cw]){if(pressed&&cd<=0&&!burstN&&ammo>0&&!reloading&&swapT<=0){burstN=Wp.burst-1;burstT=Wp.gap;shoot()}else if(pressed)shoot()}
  else if(Wp.launch){if(pressed)fireGL()}else if(Wp.proj){if(pressed)fireBolt()}else if(Wp.plasma){if(pressed)fireZap()}else if(Wp.auto&&!singleFire[cw]?held:pressed)shoot();
  if(reloading&&Wp.shells){rt-=rdt;if(rt<=0){ammo++;reserve[cw]--;sfx('shell_in',{dry:true});hud();
      if(ammo<magOf(cw)&&reserve[cw]>0)rt=Wp.reload*MOD.reload;else{reloading=false;if(reloadEmpty){pumpT=.58;reloadEmpty=false}}}}
  else if(reloading){rt-=rdt;if(rt<=0){reloading=false;const take=Math.min(magOf(cw)-ammo,reserve[cw]);ammo+=take;reserve[cw]-=take;hud()}}
  // pump cycle: forend back (eject shell at the end of the stroke) then forward with a little spring
  if(pumpT>0){const was=pumpT;pumpT=Math.max(0,pumpT-dt);const t=1-pumpT/.58;if(was>.58*.62&&pumpT<=.58*.62){ejectShell()}if(was>.58*.9&&pumpT<=.58*.9)sfx('pump',{dry:true})}
  const rl=reloading?(Wp.shells?.32+.06*Math.sin(clamp(1-rt/(Wp.reload*MOD.reload),0,1)*Math.PI):Math.sin(clamp(1-rt/(Wp.reload*MOD.reload),0,1)*Math.PI)):0,swp=swapT/.25,base=gun.userData.base;
  {const want=adsHeld&&!MINI.held&&!reloading&&swapT<=0&&!handsBusy()?1:0;adsK+=(want-adsK)*Math.min(1,dt*14);if(Math.abs(want-adsK)<.002)adsK=want}
  const ap=gun.userData.ads||base,ak=adsK,bobA=1-.85*ak;
  gun.position.set(base[0]+(ap[0]-base[0])*ak+(Math.sin(P.bob*.5)*.01-swX)*bobA,
    base[1]+(ap[1]-base[1])*ak+(swY-Math.abs(Math.sin(P.bob))*.01)*bobA-rl*.25-swp*.5,
    base[2]+(ap[2]-base[2])*ak+recoil*.1*(1-.4*ak));
  meleeCd=Math.max(0,meleeCd-dt);nadeCd=Math.max(0,nadeCd-dt);meleeT=Math.max(0,meleeT-dt);
  gun.rotation.set(recoil*.12*(1-.6*ak)+rl*.9+swY*bobA,swX*1.5*bobA,rl*.3);
  updateHammer(dt);updateKnife(dt);
  if(gun.userData.model){const h=1-adsK;gun.userData.model.rotation.set(0,.13*h,.06*h)}
  if(gun.userData.hideAds)for(const q of gun.userData.hideAds)q.visible=adsK<.6;
  if(gun.userData.cyl)gun.userData.cyl.rotation.z=(Wp.mag-ammo-clamp(cd/.2,0,1))*Math.PI/3+(reloading?rt*9:0);
  if(gun.userData.hinge)gun.userData.hinge.rotation.x=-Math.min(1,rl*1.5)*.62;
  if(gun.userData.hair)for(const q of gun.userData.hair)q.visible=adsK>.6;
  if(gun.userData.bolt){const q=1-cd/(Wp.rate*MOD.rate),k=cd>0&&!reloading?clamp((q-.28)/.5,0,1):0,o=Math.sin(k*Math.PI);gun.userData.bolt.position.z=.06+Math.max(0,o-.25)*.07;gun.userData.bolt.rotation.z=Math.min(1,o*4)*.8;if(adsK<.5)gun.rotation.z+=o*.07;
    const z=k>0&&k<.5?1:k>=.5&&k<1?2:0;if(z!==gun.userData.bz){gun.userData.bz=z;if(z===1)sfx('bolt',{dry:true,r:.85})}}
  if(gun.userData.slide)gun.userData.slide.position.z=Math.min(1,recoil)*.02;
  if(gun.userData.pump){const t=pumpT>0?1-pumpT/.58:0;let k=0;if(pumpT>0){k=t<.38?Math.sin(t/.38*Math.PI/2):Math.max(0,1-(t-.38)/.62*1.08);k=k<0?k*.5:k}
    gun.userData.pump.position.z=k*.09;gun.rotation.z+=k*.06;gun.position.z+=k*.015;
    const hs=gun.userData.handShell,ph=reloading?clamp(1-rt/(Wp.reload*MOD.reload),0,1):0;hs.visible=reloading&&ph<.85;hs.position.set(0,-.075+ph*.05,-.03+ph*.01)}
  if(gun.userData.mag)gun.userData.mag.position.y=-Math.min(1,rl*1.6)*.07;
  flash-=dt;const fl=gun.userData.flash;fl.visible=flash>0;fl.scale.setScalar(rr(.7,1.3));
  if(Wp.proj){ // string cocks back during the crank reload
    const c=gun.userData.cross,k=reloading?clamp(1-rt/(Wp.reload*MOD.reload),0,1):(ammo>0?1:0);
    c.arr[5]=c.z0+(c.z1-c.z0)*k;c.arr[4]=c.y0+(c.y1-c.y0)*k;c.sg.attributes.position.needsUpdate=true;c.bolt.visible=ammo>0||(reloading&&k>.85);
  }
  const tf=SET.fov+(Math.min(Math.max(SET.fov,Wp.adsFov),Wp.adsFov*SET.afov/100)-SET.fov)*adsK+P.sprintK*7
  {const sp2=Math.min(1,Math.hypot(P.vx,P.vz)/7);
   let gp=(7+Wp.spread*260+sp2*10+recoil*8)*(1-.3*P.crouch)+(P.air?8:0);gp=Math.round(gp*(1-.5*adsK));
   if(gp!==crossGap){crossGap=gp;crossEl.style.setProperty('--g',gp+'px')}
   const op=Math.round(clamp(1-adsK*1.4,0,1)*20)/20;if(op!==crossOp){crossOp=op;barsEl.style.opacity=op}}
  if(Math.abs(camera.fov-tf)>.05){camera.fov+=(tf-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix()}
  updateArrows(dt);updateNades(dt);
  if(keys.KeyE&&curInteract&&curInteract.bar)useInteract(); // hold E to keep rebuilding
  updateWorld(dt);
}
// [Z45] a zombie that drops out of the world goes back to a window (hounds to a corner), so the round can still end
function rescueZombie(e){
  const bar=e.hound?null:pickBarrier(),p=bar?barrierSpawn(bar):houndSpawnPoint();if(!p){e.y=0;e.vy=0;return}
  e.x=p[0];e.z=p[1];e.y=p[2]||0;e.vy=0;e.kb=null;e.jmp=e.clb=e.clp=null;e.crawl=0;e.up=false;e.g.rotation.x=e.g.rotation.z=0;
  if(bar){e.bar=bar;e.wph='approach'}
}
// [Z46] Monkey Bomb: a bomb lying still (DECOYS, js/weapons.js) pulls zombies and hounds within 25 m off the players; megas' boss ignores it
const DECOY_R=25,decoys=()=>typeof DECOYS==='undefined'?[]:DECOYS.filter(d=>d.on!==false);
function decoyFor(e){if(!e.zombie||e.boss)return null;let best=null,bd=DECOY_R;for(const d of decoys()){const r=Math.hypot(d.x-e.x,d.z-e.z)+Math.abs((d.y||0)-e.y)*2;if(r<bd&&d.ND){bd=r;best=d}}return best}
function updateWorld(dt){
  const sim=!NET||NET.host;
  // waves
  if(sim&&mode!=='dm'){
  devWalk();
  if(toSpawn===0&&enemies.length===0){
    if(wave>0&&!waveDone){waveDone=true;onWaveCleared()}
    waveDelay-=dt;
    if(waveDelay<=0&&!netWaitDraft(dt)){wave++;waveDone=false;waveHurt=false;if(NET)netWaveStarted();P.gren=Math.min(4,(P.gren||0)+1);houndRound=mode==='zombie'&&sim&&wave>=nextHound&&wave%10!==0;bossDue=mode==='zombie'&&wave%10===0;newRound();if(wave%5===0)restockBarrels();if(houndRound){nextHound=wave+4+Math.floor(Math.random()*3);lastHound=null;setTimeout(()=>{callout('THUNDER HOUNDS!','#74c0fc');houndIntro()},500)}
    toSpawn=waveTotal=houndRound?Math.min(4+Math.floor(wave/3),14):mode==='zombie'?zCount(wave):Math.min(3+wave*2,20);if(bossDue)waveTotal++;if(mode!=='zombie'){ammoW=WEAPONS.map((w,i)=>magOf(i));ammo=ammoW[cw];reloading=false}banner((mode==='zombie'?'Round ':'Wave ')+wave);hud();sfx('sting_round',{ui:true,j:0,gap:2})}
  }else if(!waveDone)waveDelay=mode==='zombie'?8:2.5;
  if(toSpawn>0&&!(obj.vt>0)){spawnT-=dt;if(bossDue&&toSpawn<waveTotal-5){if(spawnZombie(null,true)!==false){bossDue=false;callout('THE FOREMAN HAS ARRIVED!','#ff5d73');sfx('sting_boss',{ui:true,j:0});sfx('boss',{v:.8,d:.7});if(NET)netSend({t:'boss'})}}const cap=houndRound?Math.min(3+Math.floor(wave/5),6):mode==='zombie'?Math.min(8+wave*2,24):Math.min(4+wave,10);if(spawnT<=0&&enemies.length<cap){if(spawnEnemy()!==false)toSpawn--;spawnT=houndRound?rr(.6,1.3):mode==='zombie'?(PACK.n>0?.15:rr(.3,.7)*(wave>=15?2:1)):.7}}
  }
  updateBooms(dt);updateStrikes(dt);updateShells(dt);updateEnv(dt);
  invulnT=Math.max(0,invulnT-dt);comboT-=dt;if(comboT<=0)combo=0;multiT-=dt;for(const k in pu)if(pu[k]>0)pu[k]-=dt;
  if(mode==='zombie')updateDrops(dt);updateHazards(dt);updateObj(dt,sim);bossHud();updateRunHud();updateMarks(dt);
  P.regenT=(P.regenT||0)-dt;if(P.regenT<=0&&P.hp<MOD.maxHp&&P.hp>0&&!P.down&&!P.dead)P.hp=Math.min(MOD.maxHp,P.hp+MOD.regenRate*(CLS.burst>0?2:1)*dt);
  dmgFx(dt);
  if(!sim)netClientEnemies(dt);else{
  fieldT-=dt;if(fieldT<=0){computeField();netFields();if(obj.step===2&&obj.rt)computeField(obj.rt);for(const d of decoys()){if(!d.ND)d.ND=new Int16Array(GN*NL);computeField(d)}fieldT=.25}
  // enemies: hunt -> aim -> burst -> cover -> hold -> peek again
  const maxShoot=Math.min(2+Math.ceil(wave/2),6);
  let shooting=enemies.filter(o=>o.state==='aim'||o.state==='burst').length;
  for(const e of enemies.slice()){
    if(enemies.indexOf(e)<0)continue;TP=decoyFor(e)||radioFor(e)||pickTarget(e);
    e.sp=Math.min(1,e.sp+dt*2);
    const dx=TP.x-e.x,dz=TP.z-e.z,d=Math.hypot(dx,dz)||1,want=e.want||(e.tough?8:10),hurt=e.hp<=e.maxHp*.5;
    if(!e.zombie){e.losT-=dt;if(e.losT<=0){e.los=d<28&&!blockedLine(e.x,e.z,TP.x,TP.z,e.y,TP.y)&&clearShot(e,d);e.losT=.12}}
    let mx=0,mz=0,face=Math.atan2(dx,dz),spd=1;
    const engage=r=>{e.state='aim';e.aimT=e.kind==='sniper'?1.7:e.kind==='rusher'?.3:r;if(e.kind==='sniper')sfx('bolt',{x:e.x,z:e.z,y:e.y,v:1.6});e.path=null;e.cover=-1;shooting++};
    const goCover=()=>{if(e.kind==='rusher'){e.state='hunt';e.cover=-1;return}const c=findCover(e);if(c){e.state='cover';e.path=c.path;e.cover=c.k}else if(e.los)engage(rr(.25,.5));else{e.state='hunt';e.cover=-1}};
    const close=e.los&&d<11&&e.sp>=1;
    if(e.forceCover){e.forceCover=false;if((d>9||hurt)&&(e.state==='aim'||e.state==='burst')){shooting--;goCover()}}
    if(e.zombie)[mx,mz,face,spd]=zombieThink(e,dt,d,dx,dz);
    else switch(e.state){
      case 'hunt':{
        if(e.los&&e.sp>=1&&(e.kind!=='rusher'||d<10)){if(close||e.kind==='rusher'||shooting<maxShoot)engage(rr(.45,.75));else goCover();break}
        const f=flowDir(e.x,e.z,e.y);if(f){mx=f[0];mz=f[1]}else{mx=dx/d;mz=dz/d}
        face=Math.atan2(mx,mz);spd=.85;break}
      case 'aim':case 'burst':{
        if(!e.los){e.lostT+=dt;if(e.lostT>.6){e.state='hunt';e.lostT=0;shooting--;break}}else e.lostT=0;
        if(d<want-3){mx=-dx/d;mz=-dz/d;spd=.5}else if(e.kind==='rusher'&&d>want){const f=flowDir(e.x,e.z,e.y);mx=f?f[0]:dx/d;mz=f?f[1]:dz/d;spd=1.5}
        e.sw-=dt;if(e.sw<=0){e.strafe*=-1;e.sw=rr(1,2.5)}
        mx+=-dz/d*e.strafe*.35;mz+=dx/d*e.strafe*.35;spd*=e.state==='burst'?.3:.6;
        if(e.state==='aim'){e.aimT-=dt;if(e.aimT<=0&&e.los){e.state='burst';e.burst=e.kind==='sniper'||e.kind==='rusher'?1:e.tough?pick([4,5]):pick([3,3,4]);e.bT=0}}
        else{
          e.bT-=dt;if(e.bT<=0&&e.burst>0){if(e.los)enemyFire(e,d);e.burst--;e.bT=.16}
          if(e.burst<=0&&e.bT<=0){if(!close&&(hurt||Math.random()<.45)){shooting--;goCover()}else{e.state='aim';e.aimT=e.kind==='sniper'?1.7:e.kind==='rusher'?rr(.55,.85):close?rr(.35,.7):rr(.8,1.4)}}
        }
        break}
      case 'cover':{
        if(close){engage(rr(.3,.5));break}
        if(!e.path||!e.path.length){e.state='hold';e.holdT=rr(1,2.2)*(hurt?1.5:1);break}
        const[tx,tz]=e.path[0],ex=tx-e.x,ez=tz-e.z,el=Math.hypot(ex,ez);
        if(el<.35){e.path.shift();break}
        mx=ex/el;mz=ez/el;face=Math.atan2(mx,mz);spd=1.15;break}
      case 'hold':{
        if(e.los&&e.sp>=1&&(close||shooting<maxShoot)){engage(rr(.3,.55));break}
        e.holdT-=dt;if(e.holdT<=0){e.state='hunt';e.cover=-1}
        break}
    }
    if(e.fuse>=1){killEnemy(e,'burst','~');continue}                              // [Z48] after the switch: the else above belongs to e.zombie
    {let da=face-e.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));e.g.rotation.y+=da*Math.min(1,dt*10)}
    e.stagT=Math.max(0,(e.stagT||0)-dt);if(e.kb){e.x+=e.kb[0]*dt*6;e.z+=e.kb[1]*dt*6;e.kb[0]*=Math.exp(-dt*8);e.kb[1]*=Math.exp(-dt*8);if(Math.abs(e.kb[0])+Math.abs(e.kb[1])<.05)e.kb=null}
    const mvl=Math.min(1,Math.hypot(mx,mz)),sp=e.speed*e.sp*spd*(e.stagT>0?.3:1),qx=e.x,qz=e.z;e.x+=mx*sp*dt;e.z+=mz*sp*dt;e.ow=mvl*sp*dt; // its own step: all that the player can make it give back
    if(!e.bar&&!(e.tough&&e.rushT>0)&&!e.lp)for(const o of enemies){if(o===e||o.bar||(o.tough&&o.rushT>0))continue;const ox=e.x-o.x,oz=e.z-o.z,od=Math.hypot(ox,oz);
      if(od<1.7*e.s&&od>0.001&&Math.abs(o.y-e.y)<1){e.x+=ox/od*dt*3;e.z+=oz/od*dt*3}}
    if(e.zombie&&!e.bar&&!e.jmp&&!e.clb&&!e.lp&&!e.up&&Math.abs(TP.y-e.y)<2.2){const pd=Math.hypot(TP.x-e.x,TP.z-e.z),mn=.8*e.s+.45;if(pd<mn&&pd>.001){const k=Math.min(mn-pd,e.mgP===3?dt*5:e.ow);e.x-=(TP.x-e.x)/pd*k;e.z-=(TP.z-e.z)/pd*k}}
    if(!e.bar&&!e.jmp&&!e.clb&&!e.lp){collide(e,e.up?.4*e.s:slimR(e,dt));if(e.up)upHold(e,dt);settle(e,dt)}
    if(e.y<-20)rescueZombie(e);                                                  // [Z45] fell out of the map
    const amt=Math.min(1,mvl*spd*1.5);e.t+=e.zombie&&KINDS[e.kind]?KINDS[e.kind].cad*(e.bar&&e.wph==='climb'||e.clb||e.jmp?0:Math.hypot(e.x-qx,e.z-qz)):dt*(e.hound?13:e.runner?11:6)*amt;
    const w=Math.sin(e.t)*amt;e.legs[0].rotation.x=w*.7;e.legs[1].rotation.x=-w*.7;if(e.hound){houndAnim(e,amt)}else if(e.zombie){const sw=e.atkT>0?1-e.atkT/(e.tough?.5:.35):0,lift=sw<.6?sw/.6*.9:.9-(sw-.6)/.4*1.6;e.arms[0].rotation.x=-1.4-lift+Math.sin(e.t*.7)*.12;e.arms[1].rotation.x=-1.4-lift-Math.sin(e.t*.7)*.12}
    else e.arms[0].rotation.x=-w*.6;e.g.position.set(e.x,e.y+Math.abs(w)*.06*e.s,e.z);
    if(e.slamT>0){e.arms[0].rotation.x=e.arms[1].rotation.x=-3}if(e.spW>0)e.body.rotation.x=-.35;
    if(e.crawl>0)crawlLimbs(e,e.crawl);
    if(e.body&&e.zombie&&!e.hound&&!e.clp){const bl=(e.windT>0?.55:e.rushT>0?.5:e.runner?.28:.16);e.body.rotation.x+=(bl-e.body.rotation.x)*Math.min(1,dt*8)}
    if(e.body&&!e.hound)e.body.rotation.z=e.crawl>0?0:Math.sin(e.t*.45+e.swayP)*.13+Math.sin(e.t*1.3+e.swayP*2)*.05;
    e.g.scale.setScalar(e.s);
    e.flash=Math.max(0,e.flash-dt);{const em=e.flash>0?0xffffff:0x000000;for(const m of e.mats)m.emissive.setHex(em)}
    e.flT-=dt;e.fl.visible=e.flT>0;
    if(e.kind==='sniper'){ // red laser telegraph while aiming
      if(e.state==='aim'&&e.los){
        if(!e.laser){e.laser=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xff2020,transparent:true}));e.laser.frustumCulled=false;scene.add(e.laser)}
        e.muz.getWorldPosition(eMz);const pa=e.laser.geometry.attributes.position;pa.setXYZ(0,eMz.x,eMz.y,eMz.z);pa.setXYZ(1,TP.x,TP.y+1.35,TP.z);pa.needsUpdate=true;
        const k=1-clamp(e.aimT/1.7,0,1);e.laser.material.opacity=.25+.75*(k>.7?(Math.sin(pulseT*45)*.5+.5):k);e.laser.visible=true;
      }else if(e.laser)e.laser.visible=false;
    }
  }
  TP=P;}
  // enemy shots
  for(let i=shots.length-1;i>=0;i--){
    const s=shots[i];s.m.position.addScaledVector(s.v,dt);s.life-=dt;
    const p=s.m.position;let dead=s.life<=0||Math.abs(p.x)>ARENA+1||Math.abs(p.z)>ARENA+1||p.y<0||p.y>CEIL;
    if(!dead){
      const dd=Math.hypot(p.x-P.x,p.z-P.z);
      if(dd<.7&&Math.abs(p.y-1.2)<1){damage(10);dead=true;s.hitP=true}
    }
    if(!dead)for(const b of boxes){if(p.y<b.h&&Math.abs(p.x-b.x)<b.hx&&Math.abs(p.z-b.z)<b.hz){dead=true;break}}
    if(dead){if(!s.hitP)puff(p,0xff7b2e,5,3);scene.remove(s.m);shots.splice(i,1)}
  }
  // hearts
  for(let i=hearts.length-1;i>=0;i--){
    const h=hearts[i];h.t+=dt;h.m.rotation.y+=dt*2;h.m.position.y=.9+Math.sin(h.t*3)*.15;
    if(Math.hypot(h.x-P.x,h.z-P.z)<1.3){P.hp=Math.min(100,P.hp+30);scene.remove(h.m);hearts.splice(i,1);sfx('drink',{r:1.2});hud()}
  }
}
function updateFx(dt){
  climbTick(dt);
  for(let i=corpses.length-1;i>=0;i--){const c=corpses[i];c.t+=dt;const k=Math.min(1,c.t/.4);c.g.rotation.x=-k*k*1.45;if(c.t>2)c.g.position.y-=dt*.7;if(c.t>3.2){scene.remove(c.g);corpses.splice(i,1)}}
  updateBoomFx(dt);
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.v.y-=14*lowG(p.m.position.x,p.m.position.z,p.m.position.y)*dt;p.m.position.addScaledVector(p.v,dt);p.life-=dt;
    if(p.m.position.y<.08){p.m.position.y=.08;p.v.multiplyScalar(.3)}
    p.m.scale.setScalar(Math.max(.01,p.life/p.max));p.m.rotation.x+=dt*5;
    if(p.life<=0){scene.remove(p.m);parts.splice(i,1)}
  }
  for(let i=tracers.length-1;i>=0;i--){const t=tracers[i];t.life-=dt;if(t.life<=0){scene.remove(t.line);t.line.geometry.dispose();t.line.material.dispose();tracers.splice(i,1)}}
  for(const c of clouds){c.position.x+=dt*1.5;if(c.position.x>180)c.position.x=-20}
}

let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const still=frozeTick(),gd=still?0:dt; // [N1] online: the host has paused
  pollPad(dt);updateMusic();soundTick(gd);for(const e of menuZ)e.g.visible=state==='menu';if(state!=='menu')chaseIdle();$('touch').style.visibility=state==='play'?'':'hidden';
  if(still){}
  else if(state==='play')update(WHL.open&&!NET?dt*.35:dt); // solo play slows down while the wheel is open
  else if(NET&&(state==='paused'||state==='draft'))updateWorld(dt);
  else if(state==='menu')updateMenu(now);
  if(NET&&!NET.lobby)netTick(dt,still);
  if(!still){updateFx(dt);updateWheel(dt)}
  if(SCHOOL)SCHOOL.cull();
  VIS.frame(still?1e-4:dt,now); // it divides by dt
  chaseSnap();
}
