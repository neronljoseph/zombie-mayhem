/* zombies.js: hits, HUD text, enemies, zombies, hounds, drops. */
/* ---------- helpers ---------- */
function collide(o,r){
  const f=o.y||0;
  for(const b of boxes){
    if(b.y1<=f+.6||b.y0>=f+1.8)continue;
    const cx=clamp(o.x,b.x-b.hx,b.x+b.hx),cz=clamp(o.z,b.z-b.hz,b.z+b.hz);
    const dx=o.x-cx,dz=o.z-cz,d2=dx*dx+dz*dz;
    if(d2<r*r){if(d2>1e-6){const d=Math.sqrt(d2);o.x=cx+dx/d*r;o.z=cz+dz/d*r}else o.x+=r}
  }
  o.x=clamp(o.x,GX0+r,GX0+GW-r);o.z=clamp(o.z,GZ0+r,GZ0+GH-r);
}
const pMats=new Map(),pGeo=new THREE.BoxGeometry(.16,.16,.16);
function puff(pos,color,n,speed=5){
  let m=pMats.get(color);if(!m){m=new THREE.MeshBasicMaterial({color});pMats.set(color,m)}
  for(let i=0;i<n;i++){
    const s=new THREE.Mesh(pGeo,m);s.position.copy(pos);scene.add(s);
    parts.push({m:s,v:new THREE.Vector3(rr(-1,1),rr(.2,1.4),rr(-1,1)).multiplyScalar(speed*rr(.5,1)),life:rr(.4,.8),max:.8});
  }
}
function banner(t){const b=$('banner');b.textContent=t;b.classList.remove('show');void b.offsetWidth;b.classList.add('show')}
function hud(){
  if(NET&&NET.teams){const n=teamKills();$('foetxt').innerHTML='First to '+TDM_GOAL+' · <span style="color:'+TEAM_COL[0]+'">Red <b>'+n[0]+'</b></span> · <span style="color:'+TEAM_COL[1]+'">Blue <b>'+n[1]+'</b></span>';$('foefill').style.width=Math.min(100,Math.max(...n)/TDM_GOAL*100)+'%'}
  else if(NET&&NET.mode==='dm'){let lead=P.k||0;for(const r of rps.values())lead=Math.max(lead,r.k||0);
    $('foetxt').innerHTML='Deathmatch · first to '+DM_GOAL+' · you <b>'+(P.k||0)+'</b> · lead <b>'+lead+'</b>';$('foefill').style.width=Math.min(100,lead/DM_GOAL*100)+'%'}
  else {const rem=toSpawn+enemies.length;
   $('foetxt').innerHTML=waveTotal?(rem?(mode==='zombie'?'Zombies left <b>':'Enemies left <b>')+rem+'</b> / '+waveTotal:'Wave cleared!'):'Get ready';
   $('foefill').style.width=(waveTotal?rem/waveTotal*100:100)+'%'}
  $('score').textContent='Score '+score;$('wave').textContent=NET&&NET.mode==='dm'?'K '+(P.k||0)+' · D '+(P.deaths||0):(mode==='zombie'?'Round ':'Wave ')+Math.max(1,wave);
  $('cash').textContent='$'+cash;$('cash').style.display=mode==='zombie'?'block':'none';$('perks').style.bottom=mode==='zombie'?'76px':'18px';
  wheelSync();
  const Wp=WEAPONS[cw];$('ammoname').textContent=gunName(cw)+(singleFire[cw]?' (single)':'');
  $('ammotxt').textContent=reserve[cw]===1/0?ammo+' / '+magOf(cw):ammo+' | '+reserve[cw];
  $('gren').textContent='Grenades '+(P.gren||0)+(P.monk>0?' · Monkeys '+P.monk:'');$('ammosub').innerHTML=reloading?(Wp.proj?'Cranking...':'Reloading...'):(ammo===0&&reserve[cw]<=0?'Out of ammo!':Wp.proj?'Explosive bolts':(ammo===0?'Press R':'&nbsp;'));
}
function tip(){
  const locked=document.pointerLockElement===canvas;
  $('tip').textContent=state==='play'&&!locked&&!touch.on&&!pad.on?'Click the game to grab the mouse. If the cursor stays, drag to look (or use arrow keys), F to shoot':'';
}

/* ---------- enemies ---------- */
const eColors=[0xff6b6b,0xffa94d,0x4dabf7,0x69db7c,0xf783ac,0x74c0fc];
function spawnEnemy(o){
  if(mode==='zombie')return spawnZombie(o);
  const sp0=o?[o.x,o.z,o.y]:spawnPoint(spawnTarget());if(!sp0)return false;let x=sp0[0],z=sp0[1];
  const tough=o?o.ty===3:wave>=3&&Math.random()<Math.min(.15+wave*.04,.4);
  const kind=o?['rifle','sniper','rusher','rifle'][o.ty]||'rifle':tough?'rifle':(wave>=3&&Math.random()<.2&&enemies.filter(o=>o.kind==='sniper').length<2)?'sniper':(wave>=2&&Math.random()<.25)?'rusher':'rifle';
  const s=tough?1.3:1;
  const skin=toon(pick([0xffd5b5,0xf1c27d,0xc68642,0x8d5524,0xffe0bd])),shirt=toon(tough?0xb197fc:kind==='sniper'?0x2f6b3a:kind==='rusher'?0xff922b:pick(eColors));
  const pants=toon(tough?0x3b3b6d:pick([0x3d5a80,0x495057,0x5c4033,0x2b8a3e])),hairM=toon(pick([0x2b2118,0x6b4423,0xe8c15a,0xc0392b,0x22223b])),dark=toon(0x22223b);
  const g=new THREE.Group(),legs=[],arms=[],hitParts=[];
  const box=(w,h,d,m,x,y,z,par)=>{const q=outlined(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),.1);q.position.set(x,y,z);(par||g).add(q);return q};
  let muz,fl;
  for(const sx of[-1,1]){
    const pv=new THREE.Group();pv.position.set(sx*.17,.8,0);g.add(pv);
    hitParts.push(box(.25,.8,.27,pants,0,-.4,0,pv));box(.27,.14,.38,dark,0,-.76,.06,pv);legs.push(pv);
    const av=new THREE.Group();av.position.set(sx*.4,1.5,0);g.add(av);
    box(.17,.62,.17,shirt,0,-.29,0,av);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),skin);hand.position.y=-.64;av.add(hand);
    if(sx===1){av.rotation.x=-1.45;box(.1,kind==='sniper'?.8:kind==='rusher'?.34:.42,kind==='rusher'?.2:.13,dark,0,kind==='sniper'?-.98:-.8,0,av);muz=new THREE.Object3D();muz.position.y=kind==='sniper'?-1.4:-1.05;av.add(muz);fl=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),flashMat);fl.visible=false;muz.add(fl)}
    arms.push(av);
  }
  hitParts.push(box(.64,.76,.36,shirt,0,1.17,0));
  const head=outlined(new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),skin),.1);head.position.y=1.84;g.add(head);head.userData.head=true;hitParts.push(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.33,12,8,0,Math.PI*2,0,Math.PI*.55),hairM);hair.position.y=1.86;hair.rotation.x=-.25;g.add(hair);
  const blk=new THREE.MeshBasicMaterial({color:0x22223b});
  for(const sx of[-1,1]){
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),blk);eye.position.set(sx*.12,1.87,.27);g.add(eye);
    const brow=new THREE.Mesh(new THREE.BoxGeometry(.15,.04,.04),blk);brow.position.set(sx*.12,1.96,.28);brow.rotation.z=sx*.4;g.add(brow);
  }
  const mouth=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,.04),blk);mouth.position.set(0,1.72,.29);g.add(mouth);
  g.scale.setScalar(s);g.position.set(x,sp0[2]||0,z);scene.add(g);
  const e={g,muz,fl,flT:0,state:'hunt',aimT:0,burst:0,bT:0,holdT:0,path:null,cover:-1,lostT:0,kind,want:kind==='sniper'?18:kind==='rusher'?3:0,maxHp:tough?8:kind==='sniper'?3:4,los:false,losT:0,mat:shirt,mats:[skin,shirt,pants,hairM,dark],legs,arms,hits:hitParts,x,z,s,tough,hp:tough?8:kind==='sniper'?3:4,speed:(tough?1.8:kind==='rusher'?4.3:kind==='sniper'?2:2.4)+Math.min(wave*.12,1.4),cd:rr(1.5,3),strafe:Math.random()<.5?1:-1,sw:rr(2,5),t:rr(0,6),flash:0,sp:0};
  e.y=sp0[2]||0;e.vy=0;e.id=o?o.id:++NID;if(o)NID=Math.max(NID,o.id);for(const p of hitParts)p.userData.enemy=e;enemies.push(e);
}
function tracer(a,b,life=.06){
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:0xfff176}));
  scene.add(line);tracers.push({line,life});
}
const eMz=new THREE.Vector3(),eTg=new THREE.Vector3(),eRay=new THREE.Raycaster();
const losRay=new THREE.Raycaster(),losO=new THREE.Vector3(),losD=new THREE.Vector3();
function clearShot(e,d){ // real ray check, so shelves and props block sight
  losO.set(e.x,e.y+1.55*e.s,e.z);losD.set(TP.x,TP.y+1.4,TP.z).sub(losO);const L=losD.length();losD.divideScalar(L);
  losRay.set(losO,losD);losRay.far=L;return losRay.intersectObjects(shootables,false).length===0;
}
function enemyFire(e,d){
  e.muz.getWorldPosition(eMz);e.flT=.06;
  const pspd=Math.hypot(TP.vx,TP.vz);
  let dm=e.tough?15:10,acc=clamp(.62-d*.012-pspd*.02+Math.min(wave,10)*.015+(e.tough?.06:0)+(d<7?.15:0),.22,.85);
  if(TP.crouch>.5)acc*=.8;
  if(e.kind==='sniper'){acc=clamp((.95-pspd*.07)*(TP.crouch>.5?.85:1),.3,.95);dm=40;gunAt('sniper',e.x,e.z,1)}else if(e.kind==='rusher'){acc=clamp(.95-d*.07-pspd*.015,.1,.95);dm=Math.round(clamp(28-d*2,6,28));sfx('smack',{x:e.x,z:e.z,y:e.y})}
  let end;
  const eye=new THREE.Vector3(e.x,e.y+1.55*e.s,e.z),chest=new THREE.Vector3(TP.x,TP.y+1.25,TP.z),toP=chest.clone().sub(eye),pd=toP.length();
  eRay.set(eye,toP.normalize());eRay.far=pd;const blk=eRay.intersectObjects(shootables,false);eRay.far=Infinity;
  if(blk.length){end=blk[0].point.clone();puff(end,0xffffff,4,3);queueBoom(blk[0].object.userData.barrel)}
  else if(Math.random()<acc){end=chest;hurtTarget(dm,e.x,e.z)}
  else{
    const dir=new THREE.Vector3(TP.x,TP.y+1.3,TP.z).sub(eye).normalize();
    eTg.set(TP.x-dir.z*(Math.random()<.5?-1:1)*rr(.7,1.6),TP.y+1.3+rr(-.6,.8),TP.z+dir.x*(Math.random()<.5?-1:1)*rr(.7,1.6));
    dir.copy(eTg).sub(eye).normalize();eRay.set(eye,dir);
    const h=eRay.intersectObjects(shootables,false);
    end=h.length?h[0].point.clone():eye.clone().addScaledVector(dir,60);if(h.length){puff(end,0xffffff,4,3);queueBoom(h[0].object.userData.barrel)}
  }
  tracer(eMz.clone(),end,.08);if(NET)netSend({t:'tr',a:[R1(eMz.x),R1(eMz.y),R1(eMz.z)],b:[R1(end.x),R1(end.y),R1(end.z)]});
  gunAt(e.kind==='rusher'?'shotgun':'rifle',e.x,e.z,.8);
}
/* find nearby cover the player can't see, with a path to it */
const CD=new Int16Array(GN),CPar=new Int32Array(GN),CQ=new Int32Array(GN);
function findCover(e){
  const[si,sj]=cellOf(e.x,e.z),s0=sj*GW+si,Ls=levelsAt(s0,e.y),L=Ls.length?Ls[0]:0,o=L*GN;
  CD.fill(-1);CD[s0]=0;CPar[s0]=-1;let h=0,t=0,best=-1;CQ[t++]=s0;
  while(h<t){const k=CQ[h++];if(CD[k]>12)break;
    if(k!==s0&&WALK[o+k]){const x=cellX(k),z=cellZ(k);
      if(Math.hypot(x-TP.x,z-TP.z)>5&&blockedLine(x,z,TP.x,TP.z,SY[o+k],TP.y)&&!enemies.some(q=>q!==e&&q.cover===k)){best=k;break}}
    const i=k%GW,j=(k-i)/GW;
    for(const[n,ok]of[[k-1,i>0],[k+1,i<GW-1],[k-GW,j>0],[k+GW,j<GH-1]])if(ok&&WALK[o+n]&&CD[n]<0&&Math.abs(SY[o+n]-SY[o+k])<1){CD[n]=CD[k]+1;CPar[n]=k;CQ[t++]=n}
  }
  if(best<0)return null;const path=[];for(let k=best;k!==s0&&k>=0;k=CPar[k])path.unshift([cellX(k),cellZ(k)]);
  return{k:best,path};
}
function popup(t,col='#fff'){const p=document.createElement('div');p.className='pop';p.style.color=col;p.style.top=($('pops').children.length*7)+'px';p.textContent=t;$('pops').appendChild(p);setTimeout(()=>p.remove(),950)}
function callout(t,col='#fff'){const c=$('callout');c.textContent=t;c.style.color=col;c.classList.remove('show');void c.offsetWidth;c.classList.add('show')}
function award(pts,label,col,useMult=true){
  const m=useMult?Math.min(Math.max(combo,1),5):1,dbl=pu.dbl>0?2:1,v=Math.round(pts*m*dbl);
  score+=v;if(mode==='zombie')cash+=Math.round(pts*dbl*.6*(perksOwned.scav?1.25:1)); // economy: 60% earn rate
  if(label)popup(label+' +'+v+(m>1?'  x'+m:''),col);return v;
}
function killEnemy(e,how,by){
  const i=enemies.indexOf(e);if(i<0)return;enemies.splice(i,1);
  const mine=how!=='burst'&&(!NET||by===undefined||by===NET.me);             // [Z48] blowing itself up pays nobody
  for(const m of e.mats)m.emissive.setHex(0);if(e.fl)e.fl.visible=false;if(e.laser){scene.remove(e.laser);e.laser=null}
  if(e.hound){houndDeath(e)}else{e.g.rotation.order='YXZ';corpses.push({g:e.g,t:0});if(e.zombie&&!e.boss&&!(e.bloat))zVoice(e,'die');sfx('fall',{x:e.x,z:e.z,y:e.y,d:.33,gap:.06});if(corpses.length>24)scene.remove(corpses.shift().g)}
  puff(new THREE.Vector3(e.x,e.y+1.2,e.z),e.mat.color.getHex(),10,5);if(e.bloat){bloatPop(e);if(how==='burst')startGas(e.x,e.y,e.z)}if(e.boss)bossDown(e);
  if(NET&&NET.host)netSend({t:'kill',id:e.id,by:mine?NET.me:by,how});
  if(!NET||NET.host){if(MOD.volatile&&!e.zombie&&Math.random()<MOD.volatile)pendingBooms.push({v:[e.x,e.z,e.y],t:.15});if(mode==='zombie'&&how!=='nuke'&&how!=='burst'&&!e.bar&&!e.hound&&!e.boss)maybeDrop(e.x,e.z,e.y)}
  if(!mine){hud();return}
  {const h=$('hit');h.classList.add('kill','on');clearTimeout(h._t);h._t=setTimeout(()=>h.classList.remove('kill','on'),220)}
  combo=comboT>0?combo+1:1;comboT=3.5;multiN=multiT>0?multiN+1:1;multiT=1.4;kills++;
  const head=how==='head';
  let pts=e.zombie?(e.boss?1000:e.spit||e.bloat?90:e.hound?70:e.tough?250:e.runner?80:60):(e.kind==='sniper'?150:e.kind==='rusher'?120:e.tough?200:100);
  if(head){pts+=50;if(MOD.headHeal){pts*=2;P.hp=Math.min(MOD.maxHp,P.hp+MOD.headHeal)}}
  if(how==='core')pts+=50;
  if(how!=='nuke')award(pts,how==='core'?'WEAK SPOT':head?'HEADSHOT':how==='boom'?'BOOM':how==='melee'?'MELEE':'KILL',how==='core'?'#ff8a3d':head?'#ffd166':how==='boom'?'#ff922b':how==='melee'?'#74c0fc':'#fff');else award(pts,null);
  if(MOD.vamp&&!P.down)P.hp=Math.min(MOD.maxHp,P.hp+MOD.vamp);
  if(multiN>=2&&how!=='nuke')callout(['','','DOUBLE KILL!','TRIPLE KILL!','QUAD KILL!'][multiN]||'RAMPAGE!',multiN>=5?'#ff5d73':'#ffd166');
  if(head||how==='core')sfx('head',{dry:true});sfx('type',{ui:true,v:head?1.2:.9,r:head?1.15:1});
  hud();
}
// [W2] what one hit takes off a zombie. w = gun, s = upgrade x how much of the shot landed (shotgun pellets, bolt range)
const MEGA_GROW=.05,CORE_HITS=.67;
// [V44] 0 body, 1 head, 2 the glowing core in a mega's chest (only from the front, so no shot through the back counts)
function hitZone(h){const u=h.object.userData;if(u.head)return 1;if(!u.core)return 0;const e=u.enemy,r=e.g.rotation.y;return (camera.position.x-e.x)*Math.sin(r)+(camera.position.z-e.z)*Math.cos(r)>0?2:0}
function zHit(e,head,d,w,s){
  const W=WEAPONS[w];if(!W&&head===2)return Math.max(d*4,e.maxHp/4);if(!W)return head?(e.tough?Math.max(d*3,e.maxHp/6):e.hp):d;                 // melee and older clients
  if(W.wipe)return Math.max(d,e.hp);                                                               // [W3] a direct zapper hit kills
  if(e.tough){
    if(head===2&&W.mega)return W.mega===1?Math.max(d,e.hp):Math.max(d*2,e.maxHp*1.001/Math.max(1,Math.ceil(W.mega*CORE_HITS))/(1+MEGA_GROW*Math.max(0,wave-10))*s);   // [V44] the glowing core: a third fewer hits than the head
    if(W.megaHit)return Math.max(d,e.maxHp*W.megaHit*1.001*s);
    if(head&&W.mega===1)return Math.max(d,e.hp);                                                  // the Sniper: one headshot drops a mega at any round or range (the Foreman never gets here)
    return head&&W.mega?Math.max(d,e.maxHp*1.001/W.mega/(1+MEGA_GROW*Math.max(0,wave-10))*s):d}
  if(!head)return d;
  if(W.hk)return e.hp;
  const v=Math.max(d*(W.hx||3),e.maxHp*.2*s);return wave>=8?Math.min(v,e.maxHp*.6):v}              // from round 8 never a one-shot
let hitW=-1,hitS=1;                                              // the gun behind the current hit (visuals.js wraps hitEnemy with five arguments)
function gunHit(e,p,head,dmg,by,w,s){hitW=w;hitS=s;try{hitEnemy(e,p,head,dmg,by)}finally{hitW=-1;hitS=1}}
function hitEnemy(e,p,head,dmg=1,by){
  const w=hitW,core=head===2&&e.tough?2:0;let s=hitS;head=!!head&&!core;
  if(e.hp<=0||enemies.indexOf(e)<0)return;
  const mine=!NET||by===undefined||by===NET.me;
  if(mine){award(10,null,null,false);e.flash=.12;puff(p,0xffffff,5,4);puff(p,e.mat.color.getHex(),5,4);
    const h=$('hit');h.classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!h.classList.contains('kill'))h.classList.remove('on')}));
    sfx('hit',{ui:true,r:core?1.5:head?1.3:1,j:.06});if(core){puff(p,0xff6a1a,9,6);puff(p,0xffe08a,5,4)}sfx('flesh',{x:e.x,z:e.z,y:e.y,v:head?1.1:.9,j:.1})}
  const body=e.zombie&&!e.boss&&!e.tough&&!head;e.stagT=e.zombie?(e.tough?.12:e.stage>=3&&body?0:e.stage===1?.55:.28):.2;
  if(NET&&!NET.host){netSend({t:'eh',id:e.id,d:+(dmg*MOD.dmg).toFixed(2),h:core||(head?1:0),m:meleeT>0&&w<0?1:0,w,s:+(s*MOD.dmg).toFixed(3)});hud();return}
  if(!e.zombie&&e.state==='burst'&&Math.random()<.35)e.bT+=.3;
  const d0=mine?dmg*MOD.dmg:dmg;if(mine)s*=MOD.dmg;
  const dz=body&&e.stage>=3&&!(w>=0&&WEAPONS[w].wipe)?d0*.75:d0;
  if(e.boss)e.hp-=d0*(head?2:1)*(pu.insta>0?3:1);else if(pu.insta>0)e.hp=0;else if(e.zombie)e.hp-=zHit(e,core||head,dz,w,s);
  else if(head||w>=0&&WEAPONS[w].wipe)e.hp=0;else e.hp-=d0;
  if(e.hp<=0)killEnemy(e,head?'head':core?'core':(mine&&meleeT>0)?'melee':'shot',by);else{if(!e.zombie&&e.state!=='cover'&&Math.random()<.3)e.forceCover=true;hud()}
}
function damage(n,sx,sz,by,pole){
  if(!(n>0)||(NET&&NET.teams&&by&&by!==NET.me&&rps.get(by)&&rps.get(by).tm===NET.tm))return;
  if((state!=='play'&&!(NET&&(state==='paused'||state==='draft')))||invulnT>0||P.down||P.dead)return;
  if(sx!==undefined&&sx===sx&&Math.hypot(sx-P.x,sz-P.z)>.3)showDir(sx,sz);
  if(devGod())return;                                                                        // [Z52] developer mode: no damage
  P.regenT=MOD.regenDelay;waveHurt=true;
  if(pole&&P.hp>1.5){n=P.hp-1;knockDown(sx,sz)} // the Foreman's pole: knocked flat and straight to 1 health; a hit on someone already there is a normal one
  P.hp-=n;const v=$('vig');v.classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.remove('on')));
  sfx('hurt',{v:clamp(.5+n/45,.5,1.1),gap:.15,dry:true});hud();
  if(P.hp<=0){
    if(NET&&NET.mode==='dm'){dmDie(by);return}
    objAct('drain');                                                                     // [Z57] a carried battery drains
    if(secondWind){secondWind=false;delete perksOwned.wind;P.hp=MOD.maxHp*.6;invulnT=2.5;callout('SECOND WIND!','#06d6a0');shake=1;sfx('boom',{v:.8});renderPerks();
      if(!NET||NET.host)for(const e of enemies.slice())if(!e.boss&&Math.hypot(e.x-P.x,e.z-P.z)<7)killEnemy(e,'boom')}
    else if(obj.rev){obj.rev=false;P.hp=MOD.maxHp*.6;invulnT=2.5;callout('SELF-REVIVE!','#06d6a0');shake=1;sfx('m_bell',{ui:true,r:1.5,j:0})}   // [Z56] the radio quest's reward
    else if(NET&&NET.coop&&[...rps.values()].some(r=>!r.down&&!r.dead&&r.lt))goDown();
    else{if(NET&&NET.coop){netSend({t:'over'});netPush()}gameOver()}
  }
}

/* ---------- zombies ---------- */
let e_mats=null,_zg=null;
function ZG(){return _zg||(_zg={box:new THREE.BoxGeometry(1,1,1),ball:new THREE.SphereGeometry(1,12,9),ballHi:new THREE.SphereGeometry(1,14,10),
  limb:new THREE.CylinderGeometry(.85,1,1,10),cone:new THREE.ConeGeometry(1,1,5)})}
// [Z44] kinds of regular zombie: crawl drags itself (never climbs props), sprint is always at full speed, slow never hurries.
// ty = number sent to co-op players, cad = steps per metre for e.t. visuals.js dresses and animates them by e.kind
const KINDS={crawl:{ty:17,v:.8,cad:5.8,hp:.8},sprint:{ty:18,v:6.6,cad:1.5,hp:1},slow:{ty:19,v:.75,cad:5.2,hp:1.3}},KIND_TY={17:'crawl',18:'sprint',19:'slow'};
// megas show up 60% less often (Neron). A spawn that would have been one is a random special that fits the round instead
const MEGA_CUT=.4,specials=w=>['runner','crawl',...w>=5?['sprint']:[],...w>=6?['spit']:[],...w>=8?['bloat']:[]];
function pickKind(brute){const r=Math.random();if(brute)return;if(wave>=3&&r<.1)return'crawl';if(wave>=5&&r>.92)return'sprint'}
/* ---------- [Z47] four stages by round ----------
   e.stage 1-4 (rounds 1-4, 5-9, 10-14, 15+). visuals.js dresses by it. Behaviour adds up: 1 slow, no lunges, stumbles when shot ·
   2 short lunges · 3 shrugs off body shots, tears boards faster · 4 comes in packs of three and weaves */
const stageOf=w=>w>=15?4:w>=10?3:w>=5?2:1,STAGE_NAME=['','FRESHLY TURNED','TORN AND BLOODIED','THE ROT SETS IN','SOMETHING IS WRONG WITH THEM'];
const PACK={bar:null,n:0};
function packBarrier(){if(PACK.n>0&&PACK.bar&&zoneOpen(PACK.bar.zone)){PACK.n--;return PACK.bar}PACK.bar=pickBarrier();PACK.n=PACK.bar?2:0;return PACK.bar}
function spawnZombie(o,mkBoss){
  let stage=1;if(o){stage=1+Math.floor(o.ty/100);if(o.ty>=100)o={...o,ty:o.ty%100}}else{stage=stageOf(wave);if(stage<4&&wave%5===4&&Math.random()<.12)stage++}   // a few from the next stage arrive a round early
  if(o?o.ty===13:houndRound&&!mkBoss)return spawnHound(o);
  const boss=o?o.ty===16:!!mkBoss;
  let bar=null;const sp0=o?[o.x,o.z,o.y]:boss?houndSpawnPoint():(bar=stage>=4?packBarrier():pickBarrier())?barrierSpawn(bar):null;if(!sp0)return false;const x=sp0[0],z=sp0[1];
  const mr=o||boss||wave<3?1:Math.random(),mp=Math.min(.08+wave*.025,.25),brute=boss?true:o?o.ty===12:mr<mp*MEGA_CUT,swap=!brute&&mr<mp?pick(specials(wave)):null;
  let kind=o?KIND_TY[o.ty]:swap?(swap==='crawl'||swap==='sprint'?swap:undefined):pickKind(brute);
  const runner=o?o.ty===11||kind==='sprint':swap?swap==='runner'||swap==='sprint':kind?kind==='sprint':!brute&&wave>=2&&Math.random()<Math.min(.12+wave*.04,wave>LATE?.45+(wave-LATE)*.02:.45,.75);
  const spit=o?o.ty===14:swap?swap==='spit':!kind&&!brute&&!runner&&wave>=6&&Math.random()<Math.min(.08+wave*.012,.28),bloat=o?o.ty===15:swap?swap==='bloat':!kind&&!brute&&!runner&&!spit&&wave>=8&&Math.random()<Math.min(.06+wave*.01,.25);
  if(!o&&!swap&&!kind&&!brute&&!runner&&!spit&&!bloat&&Math.random()<.25)kind='slow';const KD=KINDS[kind];
  const s=boss?1.7:brute?1.35:bloat?1.15:1;
  const skinC=boss?0x7d8f69:spit?0xa58fc9:bloat?0xb9d14a:pick([0x8fc46a,0x9ccf7e,0x7fb58a,0xa6b96a,0x93b98f]);
  const skin=toon(skinC),shirt=toon(boss?0xe07b1f:spit?0x4b3a6b:bloat?0x7d8c3a:brute?0x7a2e2e:pick([0x6c757d,0x8d6e63,0x5c7a99,0x9c8f6e,0x7d6b8f,0xb5a07a])),
    pants=toon(pick([0x3d4a5c,0x4e4238,0x45503b,0x5a4a6b])),hairM=toon(pick([0x2b2118,0x4a3b2a,0x555555,0x6b3e26])),dark=toon(0x2a1f2e),
    bruise=toon(new THREE.Color(skinC).multiplyScalar(.72).getHex()),flesh=toon(0xc4566a),bone=toon(0xf1ead2),shoe=toon(pick([0x3b2f2a,0x26262e,0x5c4033]));
  const G=ZG(),g=new THREE.Group();g.rotation.order='YXZ';
  const body=new THREE.Group();body.rotation.x=runner?.28:.16;g.add(body);
  const legs=[],arms=[],hitParts=[],knees=[],elbows=[];const th=runner?.85:brute?1.25:1;
  const P_=(geo,m,x,y,z,par,sc,rx=0,rz=0,out=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);if(sc)q.scale.set(sc[0],sc[1],sc[2]);q.rotation.set(rx,0,rz);if(out)outlined(q,out);par.add(q);return q};
  const hit=(w,h,d,x,y,z,par)=>{const q=new THREE.Mesh(G.box,hitMat);q.scale.set(w,h,d);q.position.set(x,y,z);par.add(q);hitParts.push(q);return q};
  const tatter=(m,r,y,n,par,len=.09)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rr(-.2,.2);P_(G.cone,m,Math.sin(a)*r,y-len*.5,Math.cos(a)*r,par,[rr(.6,1.1)*r*.55,len*rr(.6,1.3),r*.35],Math.PI,0)}};
  const rolled=Math.random()<.5?1:-1;
  for(const sx of[-1,1]){
    // leg: thigh -> knee (slight bend) -> shin -> foot; one trouser leg torn off at the knee
    const pv=new THREE.Group();pv.position.set(sx*.15,.82,0);body.add(pv);
    P_(G.limb,pants,0,-.21,0,pv,[.115*th,.44,.115*th],0,0,.1);
    const kn=new THREE.Group();kn.position.y=-.42;kn.rotation.x=.16+rr(0,.12);pv.add(kn);knees.push(kn);
    const torn=sx===rolled;P_(G.limb,torn?skin:pants,0,-.19,0,kn,[.085*th,.4,.085*th],0,0,.1);
    if(torn)tatter(pants,.1*th,.02,6,kn);else if(Math.random()<.5)P_(G.ball,flesh,.07*sx,-.12,.06,kn,[.035,.05,.02]);
    P_(G.ball,shoe,0,-.4,.06,kn,[.1*th,.07,.17],0,0,.1);
    if(Math.random()<.35)P_(G.box,shoe,0,-.36,.06,kn,[.17*th,.02,.2]);
    hit(.25,.8,.27,0,-.4,0,pv);legs.push(pv);
    // arm: torn sleeve, bony elbow, skinny forearm, clawed hand
    const av=new THREE.Group();av.position.set(sx*.37*(brute?1.12:1),1.47,0);av.rotation.x=-1.4+rr(-.15,.15);av.rotation.z=sx*.08;body.add(av);
    P_(G.ball,shirt,0,-.02,0,av,[.13*th,.12,.13*th],0,0,.08);
    P_(G.limb,skin,0,-.16,0,av,[.07*th,.32,.07*th],0,0,.1);
    const sleeve=P_(G.limb,shirt,0,-.08,0,av,[.1*th,.17,.1*th],0,0,.06);tatter(shirt,.1*th,-.16,5,av,.07);
    const el=new THREE.Group();el.position.y=-.31;el.rotation.x=-rr(.15,.45);el.rotation.z=-sx*rr(0,.15);av.add(el);elbows.push(el);
    P_(G.ball,bone,0,0,-.03,el,[.05,.05,.05]);
    P_(G.limb,skin,0,-.15,0,el,[.055*(brute?1.5:th),.3,.055*(brute?1.5:th)],0,0,.1);
    const hd=new THREE.Group();hd.position.y=-.31;hd.rotation.x=.35;el.add(hd);
    P_(G.ball,skin,0,0,0,hd,[.07,.06,.085],0,0,.1);
    for(let f=0;f<3;f++){const fx=(f-1)*.032;P_(G.limb,skin,fx,-.07,.02,hd,[.016,.09,.016],-.5,0);P_(G.cone,bone,fx,-.12,.045,hd,[.012,.03,.012],Math.PI-.9,0)}
    arms.push(av);
  }
  // pelvis + hunched, pear-shaped torso with a torn shirt hem, rib wound and bruises
  P_(G.ball,pants,0,.86,0,body,[.25*(brute?1.2:1),.16,.19],0,0,.08);
  const tw=brute?1.3:runner?.86:1;
  P_(G.ball,shirt,0,1.2,0,body,[.32*tw,.42,.22*(brute?1.35:1)],.12,0,.07);
  P_(G.ball,shirt,0,1.42,-.05,body,[.36*tw,.2,.2],0,0,.07);                       // hunched shoulders
  tatter(shirt,.29*tw,.9,9,body,.11);
  const ribX=rr(-.12,.12);P_(G.ball,flesh,ribX,1.16,.19*(brute?1.3:1),body,[.12,.13,.04]);
  for(let i=0;i<3;i++)P_(G.box,bone,ribX,1.09+i*.06,.225*(brute?1.3:1),body,[.16,.018,.02],0,rr(-.12,.12));
  for(let i=0;i<2;i++)P_(G.ball,dark,rr(-.22,.22)*tw,rr(.98,1.35),.2*(brute?1.3:1)*.98,body,[rr(.05,.09),rr(.04,.08),.02]);
  hit(.64,.76,.36,0,1.17,0,body);
  // neck + oversized lopsided head
  P_(G.limb,skin,0,1.6,.04,body,[.08,.22,.08],.3,0,.1);
  const head=new THREE.Group();head.position.set(0,1.84,.06);head.rotation.set(rr(-.1,.15),rr(-.2,.2),rr(-.3,.3));body.add(head);
  const hs=brute?.85:1.05;head.scale.setScalar(hs);
  P_(G.ball,skin,0,.04,0,head,[.27,.27,.25],0,0,.07);                              // cranium
  P_(G.ball,skin,rr(-.08,.08),.2,-.03,head,[.15,.1,.14]);                          // lump
  P_(G.box,bruise,0,.11,.2,head,[.36,.07,.1],.15,rr(-.15,.15));                    // heavy brow ridge
  // big eye sockets, mismatched glowing eyes, tiny pupils
  const glowC=brute?0xff4d3d:runner?0xffb84d:0xf7f56a,eyeM=new THREE.MeshBasicMaterial({color:glowC}),pupM=new THREE.MeshBasicMaterial({color:0x1a1020});
  const big=Math.random()<.5?1:-1;
  for(const sx of[-1,1]){const r=sx===big?.075:.052;
    P_(G.ball,dark,sx*.1,.04,.2,head,[r*1.35,r*1.25,.05]);
    P_(G.ball,eyeM,sx*.1,.04,.225,head,[r,r,r*.8]);
    P_(G.ball,pupM,sx*.1+rr(-.01,.01),.04+rr(-.01,.01),.225+r*.78,head,[.014,.014,.01])}
  P_(G.ball,bruise,0,-.04,.25,head,[.04,.05,.04]);P_(G.ball,dark,-.015,-.07,.27,head,[.01,.008,.01]);P_(G.ball,dark,.015,-.07,.27,head,[.01,.008,.01]);
  for(const sx of[-1,1])P_(G.ball,skin,sx*.26,.02,-.02,head,[.04,.07,.05],0,0,.1);
  // upper teeth + hanging lower jaw with a dark mouth
  P_(G.ball,dark,0,-.14,.15,head,[.14,.06,.09]);
  for(let i=0;i<5;i++)if(Math.random()<.8)P_(G.cone,bone,-.08+i*.04,-.12,.2,head,[.018,.035,.015],Math.PI,rr(-.25,.25));
  const jaw=new THREE.Group();jaw.position.set(0,-.12,.02);jaw.rotation.x=rr(.25,.5);jaw.rotation.z=rr(-.15,.15);head.add(jaw);
  P_(G.ball,skin,0,-.07,.1,jaw,[.17,.06,.14],0,0,.08);
  for(let i=0;i<4;i++)if(Math.random()<.75)P_(G.cone,bone,-.06+i*.04,-.03,.2,jaw,[.016,.03,.014],0,rr(-.3,.3));
  // hair tufts, exposed brain, or forehead stitches
  const top=Math.random();
  if(top<.3){P_(G.ball,flesh,.07,.2,-.02,head,[.14,.09,.13]);for(let i=0;i<3;i++)P_(G.box,toon(0x8e3b4f),.07,.27,-.08+i*.05,head,[.14,.012,.012])}
  else if(top<.75)for(let i=0;i<rr(3,7);i++)P_(G.cone,hairM,rr(-.15,.15),.27,rr(-.15,.1),head,[.03,rr(.06,.12),.03],rr(-.5,.3),rr(-.6,.6));
  if(Math.random()<.4){const sx=rr(-.12,.12);P_(G.box,dark,sx,.16,.22,head,[.13,.008,.01],0,.3);for(let i=0;i<4;i++)P_(G.box,dark,sx-.045+i*.03,.16+.013*(i-1.5),.225,head,[.006,.04,.01],0,.3)}
  const hh=new THREE.Mesh(G.ballHi,hitMat);hh.scale.setScalar(.3);hh.position.set(0,1.84,.05);body.add(hh);hh.userData.head=true;hitParts.push(hh);
  if(bloat){for(const[x0,y0,z0,r]of[[0,1.12,.16,.4],[-.2,1.4,.12,.17],[.22,1.32,.16,.14]])P_(G.ball,acidM,x0,y0,z0,body,[r,r,r*.85],0,0,.05);P_(G.ball,shirt,0,1.05,.02,body,[.44,.42,.38],0,0,.06)}
  if(spit){P_(G.ball,acidM,0,1.62,.14,body,[.15,.17,.14],0,0,.08);for(const sx of[-1,1])P_(G.cone,bone,sx*.12,-.2,.24,head,[.03,.13,.03],Math.PI,0)}
  if(boss){const hatM=toon(0xffd43b),vest=new THREE.MeshBasicMaterial({color:0xf6f1c9});P_(G.ball,hatM,0,.2,0,head,[.33,.2,.33],0,0,.08);P_(G.box,hatM,0,.17,.2,head,[.5,.035,.4],0,0,.08);   // hard hat + hi-vis stripes
    for(const y0 of[1.02,1.3])P_(G.box,vest,0,y0,.02,body,[.86,.06,.62]);const pipe=P_(G.limb,toon(0x868e96),0,-.12,.25,elbows[1],[.045,1.3,.045],Math.PI/2,0,.1);pipe.userData.pipe=true}
  e_mats=[skin,shirt,pants,hairM,dark,bruise,flesh,bone,shoe];
  const muz=new THREE.Object3D(),fl=new THREE.Object3D();g.add(muz,fl);
  g.scale.setScalar(s);g.position.set(x,sp0[2]||0,z);scene.add(g);
  const hv=Math.pow(clamp(wave-5,0,35),2);                                             // [W2] health climbs faster from round 6
  const hp=(KD?KD.hp:1)*(boss?(320+Math.max(0,wave-10)*36)*(1+.6*(nPlayers()-1)):brute?(18+wave*2.7+hv*.18)*.65:runner?1.5+wave*.55+hv*.045:spit?2+wave*.6+hv*.05:bloat?4+wave*1.1+hv*.08:2+wave*.75+hv*.06),late=clamp((wave-LATE)*.04,0,1);
  const speed=KD?KD.v+(kind==='sprint'?late*1.1:0):(boss?2.7:brute?.6*(2.2+Math.min(wave*.08,1.2)):runner?5.2+Math.min(wave*.1,1):bloat?1.9+Math.min(wave*.05,.8):2.2+Math.min(wave*.08,1.2)+rr(-.2,.3))+late*(brute?.5:1.1); // [Z1] megas move at 60% of a walker
  const e={kind,boss,spit,bloat,spitCd:rr(1,3),slamCd:4,mgP:0,leapCd:rr(4,8),rad:boss?.8:brute?.8:0,g,body,lane:rr(-.75,.75),flank:rr(-1,1),swayP:rr(0,6.3),spdMul:rr(.86,1.14),lurchT:rr(2,6),lurch:0,muz,fl,flT:0,zombie:true,runner,state:'hunt',atkT:0,atkCd:0,groanT:rr(1,6),maxHp:hp,hp,los:false,losT:0,mat:shirt,mats:e_mats,
    legs,arms,knees,elbows,knee0:knees.map(k=>k.rotation.x),elbow0:elbows.map(k=>k.rotation.x),hits:hitParts,x,z,s,tough:brute,speed,t:rr(0,6),flash:0,sp:0,strafe:1,sw:1};
  if(KD){e.spdMul=1;e.rushCd=e.lurchT=Infinity}                                        // steady pace: no lunges, no lurches
  e.stage=stage;if(!boss&&!brute){if(stage===1){e.speed*=.85;e.rushCd=Infinity}}else if(!boss&&stage===1)e.speed*=.9;
  e.shd=g.children.find(c=>c.geometry&&c.geometry.type==='CircleGeometry');
  if(boss&&!o)lightningStrike(x,sp0[2]||0,z);
  if(bar){e.bar=bar;e.wph='approach';g.rotation.y=Math.atan2(bar.ox-x,bar.oz-z)}
  e.y=sp0[2]||0;e.vy=0;e.id=o?o.id:++NID;if(o)NID=Math.max(NID,o.id);for(const p of hitParts)p.userData.enemy=e;enemies.push(e);
}
/* ---------- [Z2] Thunder Hounds ---------- */
const boltM=new THREE.LineBasicMaterial({color:0xd8f3ff,transparent:true,fog:false}),boltGlowM=new THREE.SpriteMaterial({map:glowTex,color:0x74c0fc,fog:false,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}),
  beamM=new THREE.MeshBasicMaterial({color:0xbfe9ff,transparent:true,fog:false,depthWrite:false,blending:THREE.AdditiveBlending});
const strikes=[];
function lightningStrike(x,y,z){
  const pts=[];let px=x,pz=z;for(let i=0;i<=12;i++){const h=y+22*(1-i/12);pts.push(new THREE.Vector3(px,h,pz));px=x+rr(-.9,.9)*(1-i/12);pz=z+rr(-.9,.9)*(1-i/12)}
  pts[pts.length-1].set(x,y+.05,z);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),boltM.clone());line.frustumCulled=false;scene.add(line);
  const glow=new THREE.Sprite(boltGlowM.clone());glow.position.set(x,y+.8,z);glow.scale.setScalar(7);scene.add(glow);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.35,22,8,1,true),beamM.clone());beam.position.set(x,y+11,z);scene.add(beam);
  strikes.push({line,glow,beam,t:0,big:true});
  puff(new THREE.Vector3(x,y+.3,z),0x9ad7ff,16,7);puff(new THREE.Vector3(x,y+.3,z),0xffffff,8,5);scorchMark(x,y,z,1.1);
  hemi.intensity=Math.max(hemi.intensity,1.3);sfx('zapboom',{x,z,gap:.1});sfx('thunder',{x,z,v:.7,r:1.25,gap:.4});
}
function updateStrikes(dt){for(let i=strikes.length-1;i>=0;i--){const s=strikes[i];s.t+=dt;const dur=s.big?.55:s.streak?.22:.3,a=Math.max(0,1-s.t/dur);
  if(s.streak){s.glow.material.opacity=.8*a;s.glow.scale.set(a,a,1);if(s.t>dur){scene.remove(s.glow);strikes.splice(i,1)}continue}
  if(s.line.material)s.line.material.opacity=a*(Math.random()<.5?1:.5);if(s.beam)s.beam.material.opacity=a*.8;s.glow.material.opacity=a;s.glow.scale.setScalar((s.big?7:5)+s.t*8);
  if(s.t>dur){scene.remove(s.line,s.glow);if(s.beam)scene.remove(s.beam);strikes.splice(i,1)}}}
// hounds appear in the corners of unlocked areas (snapped to the nearest walkable cell), marked by a flash of light
const HOUND_CORNERS=[
  ['start',-10.6,-12.6,0],['start',22.8,-12.8,0],['start',22.6,22.6,0],['start',-10.4,20.4,0],
  ['Offices',-22.8,-22.8,0],['Offices',22.8,-22.8,0],['Offices',-9,-22.6,0],
  ['Storage Room',-22.8,-12.8,0],['Storage Room',-13.2,6.8,0],
  ['Back Room',-22.6,9.2,0],['Back Room',-13.2,22.8,0],
  ['The Loft',-22.6,-22.6,5],['The Loft',22.6,-22.6,5],['The Loft',-22.6,22.6,5],['The Loft',-12.8,22.6,5],
  ['Basement',-5,4.8,-4.5],['Basement',23,4.8,-4.5],['Basement',23,23,-4.5],['Basement',-5,23,-4.5],
  ['Sewers',25,15,-4.5],['Sewers',42.8,17,-4.5],
  ['The Yard',27,-19,0],['The Yard',69,-19,0],['The Yard',69,29,0],['The Yard',27,29,0]];
if(MAP==='mall'){HOUND_CORNERS.length=0;HOUND_CORNERS.push(
  ['start',2,-8,0],['start',32,-8,0],['start',2,14,0],['start',32,10,0],['Food Court',-22.5,-1,0],['Food Court',-22.5,14,0],['Food Court',-2,9,0],
  ['Department Store',-22.5,20,0],['Department Store',32,28.5,0],['Department Store',3,28.5,0],['Parking Garage',36,-22.5,BASE],['Parking Garage',66.6,-18,BASE],['Parking Garage',38,28.5,BASE],['Parking Garage',66.5,28.5,BASE],
  ['Loading Dock',66.5,-22.5,0],['Loading Dock',48,28.5,0],['Loading Dock',66.5,6,0],['North Shops',-22.5,-22.5,LOFT],['North Shops',31,-12,LOFT],['North Shops',5,-12,LOFT],
  ['Cinema',-22.5,-8,LOFT],['Cinema',-2,12,LOFT],['Cinema',-22.5,14.5,LOFT],['Mezzanine',2,4,LOFT],['Mezzanine',31.5,8,LOFT],['Mezzanine',12,-8,LOFT],['Mezzanine',24,14.5,LOFT])}
if(SCHOOL)HOUND_CORNERS.splice(0,99,...SCHOOL.HOUNDS);
function snapWalk(x,z,y){const[ci,cj]=cellOf(x,z);let best=null,bd=1e9;
  for(let dj=-3;dj<=3;dj++)for(let di=-3;di<=3;di++){const i=ci+di,j=cj+dj;if(i<0||j<0||i>=GW||j>=GH)continue;const k=j*GW+i;
    for(let L=0;L<NL;L++){const n=L*GN+k;if(!WALK[n]||Math.abs(SY[n]-y)>1)continue;const d=di*di+dj*dj;if(d<bd){bd=d;best=n}}}
  return best}
function houndSpawnPoint(){
  const T=spawnTarget();computeField(T);const ND=T.ND,V=viewers(),near=[],any=[];
  for(const c of HOUND_CORNERS){if(!zoneOpen(c[0]))continue;const n=snapWalk(c[1],c[2],c[3]);if(n===null||ND[n]<0)continue;
    const k=n%GN,p=[cellX(k),cellZ(k),SY[n]];any.push(p);if(V.every(v=>Math.hypot(p[0]-v.x,p[1]-v.z)>8||Math.abs(p[2]-(v.y||0))>3))near.push(p)}
  const list=near.length?near:any;return list.length?pick(list):null;
}
function spawnHound(o){
  const sp0=o?[o.x,o.z,o.y]:houndSpawnPoint();if(!sp0)return false;const[x,z]=sp0,y=sp0[2]||0,S=.8;
  const fur=toon(pick([0x2b2d42,0x343a40,0x3d3a45])),dark=toon(0x16161f),glowM=new THREE.MeshBasicMaterial({color:0x5ee7ff,fog:false});
  const g=new THREE.Group();g.rotation.order='YXZ';const body=new THREE.Group();g.add(body);
  const hitParts=[],legs=[];
  const box=(w,h,d,m,px,py,pz,par)=>{const q=outlined(new THREE.Mesh(new THREE.BoxGeometry(w/S,h/S,d/S),m),.08);q.position.set(px/S,py/S,pz/S);(par||body).add(q);return q};
  hitParts.push(box(.42,.38,1.0,fur,0,.62,0));                     // torso
  box(.36,.1,.7,dark,0,.84,-.05);                                   // hackles
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(.06/S,.03/S,.8/S),glowM);stripe.position.set(0,.9/S,-.05/S);body.add(stripe);
  const head=new THREE.Group();head.position.set(0,.86/S,.55/S);body.add(head);
  const hd=box(.32,.3,.42,fur,0,0,.08,head);hd.userData.head=true;hitParts.push(hd);
  box(.2,.16,.26,dark,0,-.06,.36,head);                             // snout
  for(const sx of[-1,1]){const ear=box(.08,.16,.06,dark,sx*.11,.2,-.02,head);ear.rotation.z=sx*.25;
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.045/S,8,6),glowM);eye.position.set(sx*.09/S,.05/S,.29/S);head.add(eye)}
  const tail=box(.07,.07,.4,fur,0,.78,-.62);tail.rotation.x=-.6;
  for(const[lx,lz]of[[-.14,.34],[.14,.34],[-.14,-.36],[.14,-.36]]){const pv=new THREE.Group();pv.position.set(lx/S,.5/S,lz/S);body.add(pv);box(.12,.5,.13,fur,0,-.25,0,pv);box(.14,.07,.18,dark,0,-.47,.03,pv);legs.push(pv)}
  const muz=new THREE.Object3D(),fl=new THREE.Object3D();g.add(muz,fl);
  g.scale.setScalar(S);g.position.set(x,y,z);scene.add(g);
  const hp=1+wave*.35,dummy=new THREE.Object3D();
  const e={g,body,hound:true,zombie:true,runner:false,tough:false,lane:rr(-.9,.9),flank:(Math.random()<.5?-1:1)*rr(.4,1),zigLo:rr(.35,.6),zigHi:rr(.7,1.05),dashLo:rr(1.8,2.6),dashHi:rr(2.8,3.6),runLo:rr(.4,.7),runHi:rr(.9,1.5),swayP:rr(0,6.3),spdMul:rr(.92,1.08),lurchT:9,lurch:0,muz,fl,flT:0,state:'hunt',atkT:0,atkCd:rr(.2,.5),groanT:rr(.5,3),maxHp:hp,hp,los:false,losT:0,
    mat:fur,mats:[fur,dark],legs:[dummy,dummy],arms:[dummy,dummy],hlegs:legs,head,tail,hits:hitParts,x,z,s:S,speed:6.4+Math.min(wave*.06,1.4),t:rr(0,6),flash:0,sp:0,strafe:1,sw:1,arriveT:o?0:.3,shd:null};
  if(!o){g.visible=false;lightningStrike(x,y,z)}
  e.y=y;e.vy=0;e.id=o?o.id:++NID;if(o)NID=Math.max(NID,o.id);for(const p of hitParts)p.userData.enemy=e;enemies.push(e);
  return true;
}
function houndAnim(e,amt){const w=Math.sin(e.t);const L=e.hlegs;
  L[0].rotation.x=w*.9*amt;L[3].rotation.x=w*.9*amt;L[1].rotation.x=-w*.9*amt;L[2].rotation.x=-w*.9*amt;
  e.body.rotation.x=Math.sin(e.t*2)*.06*amt-(e.atkT>0?.25:0);e.tail.rotation.y=Math.sin(e.t*1.5)*.5;e.head.rotation.x=e.atkT>0?-.35:Math.sin(e.t*2)*.05}
const HOUND_DASH=16; // m/s during a flash-step (0.8 m max per frame at the 0.05 s dt cap, so it can't tunnel through walls)
const streakM=new THREE.MeshBasicMaterial({color:0x5ee7ff,transparent:true,opacity:.8,fog:false,depthWrite:false}); // plain blending: added light washed out to white on bright floors
function houndStreak(e,bx,bz,dist){
  if(!e.g.visible)return;
  const m=new THREE.Mesh(new THREE.BoxGeometry(.32,.42,dist+.9),streakM.clone());const a=Math.atan2(bx,bz);
  m.rotation.y=a;m.position.set(e.x+bx*dist/2,e.y+.62,e.z+bz*dist/2);scene.add(m);
  strikes.push({line:new THREE.Object3D(),glow:m,t:0,streak:true});
  puff(new THREE.Vector3(e.x,e.y+.5,e.z),0x5ee7ff,4,3);sfx('dash',{x:e.x,z:e.z,y:e.y,j:.12});
}
function houndThink(e,dt,d,dx,dz){
  if(e.arriveT>0){e.arriveT-=dt;if(e.arriveT<=0)e.g.visible=true;return[0,0,Math.atan2(dx,dz),0]}
  if(tryDrop(e))return jumpThink(e,0);
  const same=TP.y-e.y<1.6&&e.y-TP.y<1.3,face=Math.atan2(dx,dz);let mx=0,mz=0,spd=1;
  // [Z31] voices live in soundTick()
  if(e.atkT>0){ // lunge bite
    e.atkT-=dt;mx=dx/d;mz=dz/d;spd=1.3;
    if(e.atkT<=0){if(d<1.9&&same){hurtTarget(zHurt(10),e.x,e.z);if(TP===P)shake=Math.max(shake,.3);}e.atkCd=rr(.7,1)}
  }else if(d<1.7&&same){e.atkCd-=dt;spd=.3;mx=dx/d;mz=dz/d;if(e.atkCd<=0){e.atkT=.28}}
  else{ // [Z3/Z5] flash-steps mixed with normal running; every hound has its own flank side, zig angles and rhythm
    e.atkCd=Math.min(e.atkCd,.25);
    if(e.dashT>0){e.dashT-=dt;if(e.dashT<=0){e.dashWait=rr(.15,.3);if(Math.hypot(e.x-e.dashFrom[0],e.z-e.dashFrom[1])<e.dashLen*.45)e.stuck=3}return[e.dashDir[0],e.dashDir[1],Math.atan2(e.dashDir[0],e.dashDir[1]),HOUND_DASH/e.speed]}
    if(e.dashWait>0){e.dashWait-=dt;if(e.dashWait<=0)e.runT=Math.random()<.25?0:rr(e.runLo,e.runHi);return[0,0,face,0]}
    const open=same&&!walkBlocked(e.x,e.z,TP.x,TP.z,e.y,TP.y);
    // personal approach point: swing out to this hound's flank side, closing in as it gets near
    let ax=dx,az=dz;if(open&&d>4.5){const off=e.flank*Math.min(4.5,(d-3)*.55);ax=dx-dz/d*off;az=dz+dx/d*off}
    const al=Math.hypot(ax,az)||1;
    if(e.runT>0){ // normal running between flash-steps
      e.runT-=dt;
      if(open&&d<14){const ux=ax/al,uz=az/al,wv=d<4?0:Math.sin(e.t*1.6+e.swayP)*.35;mx=ux-uz*wv;mz=uz+ux*wv}
      else{const f=e.slim>0?flowDir(e.x,e.z,e.y):zFlow(e);if(f){mx=f[0];mz=f[1]}else{mx=dx/d;mz=dz/d}}
      if(d<3.6&&open)e.runT=0;
      return[mx,mz,Math.atan2(mx,mz),spd*e.spdMul];
    }
    let bx,bz,dist;
    e.dashSide=-(e.dashSide||(Math.random()<.5?1:-1));
    if(open&&d<14){
      if(d<3.6){bx=dx/d;bz=dz/d;dist=Math.max(.4,d-1.2)}                 // final straight dash into the bite
      else{const a=e.dashSide*rr(e.zigLo,e.zigHi),c=Math.cos(a),sn=Math.sin(a);bx=(ax*c-az*sn)/al;bz=(ax*sn+az*c)/al;dist=Math.min(rr(e.dashLo,e.dashHi),d-1.5)}
      if(walkBlocked(e.x,e.z,e.x+bx*dist,e.z+bz*dist,e.y,e.y)){bx=ax/al;bz=az/al}
    }else if(e.stuck>0){ // last dash hit something: take short, plain grid-path steps until clear
      e.stuck--;const f=flowDir(e.x,e.z,e.y)||[dx/d,dz/d];bx=f[0];bz=f[1];dist=1.3;
    }else{
      const f=zFlow(e)||[dx/d,dz/d],a=e.dashSide*e.zigLo*.8,c=Math.cos(a),sn=Math.sin(a);bx=f[0]*c-f[1]*sn;bz=f[0]*sn+f[1]*c;dist=rr(e.dashLo,e.dashHi)*.8;
      if(walkBlocked(e.x,e.z,e.x+bx*dist,e.z+bz*dist,e.y,e.y)){bx=f[0];bz=f[1]}
    }
    e.dashDir=[bx,bz];e.dashT=dist/HOUND_DASH;e.dashFrom=[e.x,e.z];e.dashLen=dist;houndStreak(e,bx,bz,dist);
    return[bx,bz,Math.atan2(bx,bz),HOUND_DASH/e.speed];
  }
  return[mx,mz,d<4?face:Math.atan2(mx,mz),spd*e.spdMul];
}
function houndDeath(e){
  scene.remove(e.g);lastHound=[e.x,e.z,e.y];
  const c=new THREE.Vector3(e.x,e.y+.6,e.z);puff(c,0x5ee7ff,18,7);puff(c,0xffffff,8,5);
  const gl=new THREE.Sprite(boltGlowM.clone());gl.position.copy(c);gl.scale.setScalar(3);scene.add(gl);strikes.push({line:new THREE.Object3D(),glow:gl,t:.05});
  zVoice(e,'die');
  if((!NET||NET.host)&&state==='play'){for(const v of viewers()){if(Math.hypot(v.x-e.x,v.z-e.z)<1.8&&Math.abs((v.y||0)-e.y)<1.5){if(v===P)damage(12,e.x,e.z);else if(v.peer)netSend({t:'dmg',to:v.peer,n:12,sx:R1(e.x),sz:R1(e.z)})}}}
}
// nav value (steps to target) at a point, or -1
function ndAt(x,z,y){const ND=(TP&&TP.ND)||P.ND,[i,j]=cellOf(x,z),k=j*GW+i;let bd=-1;
  for(const L of levelsAt(k,y)){const m=L*GN+k;if(!WALK[m])continue;const v=ND[m];if(v>=0&&(bd<0||v<bd))bd=v}return bd}
// like flowDir, but follows the averaged downhill gradient and leans into a personal lane, so zombies fan out
function zFlow(e){
  const ND=(TP&&TP.ND)||P.ND,x=e.x,z=e.z,y=e.y,[i,j]=cellOf(x,z),k=j*GW+i,Ls=levelsAt(k,y);if(!Ls.length)return null;
  let cur=1e9;for(const L of Ls){const v=ND[L*GN+k];if(v>=0&&v<cur)cur=v}if(cur>=1e9)return flowDir(x,z,y);
  let gx=0,gz=0,n=0;
  for(const L of Ls){const o=L*GN;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
      if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=GW||nj>=GH)continue;
      const m=o+nj*GW+ni;if(!WALK[m]||Math.abs(SY[m]-y)>1.2)continue;if(di&&dj&&(!WALK[o+j*GW+ni]||!WALK[o+nj*GW+i]))continue;
      const v=ND[m];if(v<0||v>=cur)continue;const w=(cur-v)/Math.hypot(di,dj);gx+=di*w;gz+=dj*w;n++}}
  if(!n)return flowDir(x,z,y);
  const l=Math.hypot(gx,gz)||1;gx/=l;gz/=l;
  const lane=e.lane+Math.sin(e.t*.35+e.swayP)*.35;
  for(const f of[1,.5,0]){const a=lane*f,c=Math.cos(a),sn=Math.sin(a),rx=gx*c-gz*sn,rz=gx*sn+gz*c;
    if(f===0)return[rx,rz];const v=ndAt(x+rx*1.1,z+rz*1.1,y);if(v>=0&&v<=cur)return[rx,rz]}
}
// [Z18] drop down to a lower floor when that is the way to the target
const JK=[0,.2,.6,1,1.25,2],JV={lean:[.16,.45,.2,.3,.6,.16],hip:[0,-.9,-.5,-.85,-1.15,0],knee:[.2,1.4,.7,1.25,1.9,.2],sh:[-1.4,-2.7,-2.4,-2.0,-1.0,-1.4],
  el:[-.3,-.5,-.2,-.4,-.6,-.3],th:[0,.2,.12,.05,0,0],dip:[0,0,0,0,.32,0]};
function jkey(a,p){let i=0;while(i<JK.length-2&&p>JK[i+1])i++;const f=clamp((p-JK[i])/(JK[i+1]-JK[i]),0,1);return a[i]+(a[i+1]-a[i])*f*f*(3-2*f)}
function jumpChannels(p){return{lean:jkey(JV.lean,p),hip:jkey(JV.hip,p),knee:jkey(JV.knee,p),sh:jkey(JV.sh,p),el:jkey(JV.el,p),th:jkey(JV.th,p),dip:jkey(JV.dip,p),tw:0,t:99,jp:p}}
function tryDrop(e){
  if(e.y-TP.y<2)return false;const ND=(TP&&TP.ND)||P.ND,[ci,cj]=cellOf(e.x,e.z);
  let here=1e9;for(const L of levelsAt(cj*GW+ci,e.y)){const v=ND[L*GN+cj*GW+ci];if(v>=0&&v<here)here=v}
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const i=ci+di,j=cj+dj;if(i<0||j<0||i>=GW||j>=GH)continue;const k=j*GW+i;    // its own cell or one beside it (zombies press up against the rail)
   for(const L of levelsAt(k,e.y)){const n=L*GN+k,ls=DROP_FROM.get(n);if(!ls)continue;const cur=Math.max(ND[n],here<1e9?here:ND[n]);if(cur<0)continue;
    let best=null;for(const l of ls){const v=ND[l.d];if(v>=0&&v<cur&&(!best||v<ND[best.d]))best=l}
    if(best){const g=22,up=1.45,dh=e.y-best.y1,t1=Math.sqrt(2*up/g),t2=Math.sqrt(2*(dh+up)/g);
      e.jmp={x0:e.x,z0:e.z,y0:e.y,x1:best.x1,z1:best.z1,y1:best.y1,v0:Math.sqrt(2*g*up),g,T:t1+t2,t:0,land:0,ry:Math.atan2(best.x1-e.x,best.z1-e.z)};
      e.atkT=0;e.rushT=e.windT=0;if(!e.hound)zVoice(e,'attack');return true}}}
  return false}
function jumpThink(e,dt){const J=e.jmp;J.t+=dt;
  if(J.t<J.T){const f=J.t/J.T;e.x=J.x0+(J.x1-J.x0)*f;e.z=J.z0+(J.z1-J.z0)*f;e.y=Math.max(J.y1,J.y0+J.v0*J.t-.5*J.g*J.t*J.t);
    if(!e.hound){e.clp=jumpChannels(f);e.crawl=.001;e.g.rotation.x=e.clp.th}return[0,0,J.ry,0]}
  if(!J.land){J.land=1;e.x=J.x1;e.z=J.z1;e.y=J.y1;sfx('fall',{x:e.x,z:e.z,y:e.y});puff(new THREE.Vector3(e.x,e.y+.1,e.z),0xbfb3a1,8,3)}
  const p=1+Math.min(1,(J.t-J.T)/(e.hound?.2:.45));
  if(!e.hound){e.clp=jumpChannels(p);e.crawl=.001;e.g.rotation.x=0;e.y=J.y1-e.clp.dip*e.s}
  if(p>=2){e.jmp=null;e.y=J.y1;if(!e.hound){climbDone(e);e.crawl=0}}
  return[0,0,J.ry,0]}
// a barrel they cannot squeeze past: reach over it, so it is no safe spot
// zombies hold their ground: walking into one stops you instead of shoving it. Jumping clears a crawler.
// Hemmed in and pushing for most of a second lets you squeeze through, so a crowd can't pin you for good.
function zBlock(dt,step,moving,x0,z0){
  if((P.squeeze=Math.max(0,(P.squeeze||0)-dt))>0||P.down||P.koT>0){P.stuckZ=0;return}
  let hit=false;
  for(const e of enemies){if(!e.zombie||e.bar||e.jmp||e.lp||e.clb||e.downT>0)continue;
    const low=e.kind==='crawl',dy=P.y-e.y;if(dy>(low?.35:1.5*e.s)||dy<-1.2)continue;
    const dx=P.x-e.x,dz=P.z-e.z,od=Math.hypot(dx,dz),r=low?.75:.4+.45*e.s;
    if(od<r&&od>.001){const k=Math.min(r-od,step+dt*1.5);P.x+=dx/od*k;P.z+=dz/od*k;hit=true}}
  if(hit){const y=P.y;P.y=jumpFeet();collide(P,.5);P.y=y}
  P.stuckZ=hit&&moving&&Math.hypot(P.x-x0,P.z-z0)<step*.35?(P.stuckZ||0)+dt:Math.max(0,(P.stuckZ||0)-dt*2);
  if(P.stuckZ>.8){P.squeeze=.7;P.stuckZ=0}
}
function barrelBetween(e){const dx=TP.x-e.x,dz=TP.z-e.z,l=dx*dx+dz*dz;if(l>16||l<.01)return false;
  return barrels.some(b=>{if(!b.alive)return false;const k=((b.m.position.x-e.x)*dx+(b.m.position.z-e.z)*dz)/l;return k>0&&k<1&&Math.abs(e.y-TP.y)<1&&Math.hypot(e.x+dx*k-b.m.position.x,e.z+dz*k-b.m.position.z)<.7})}
// every melee hit lands through here, on the frame the swing connects; FOREMAN_WIND is how long his swing takes to get there
const FOREMAN_WIND=.6;
// thrown by the pole like a blasted zombie (same flight: gravity 9.8, about 4 m back): KO_T seconds from the hit to standing (no moving or fighting, nothing can hurt you), then KO_SAFE more seconds to get clear
const KO_T=2.7,KO_RISE=1.25,KO_SAFE=2,KO_FLY=.8,ZDOWN=1.95,ZRISE=1.05;   // ZDOWN: how long a zombie bowled over by a mega stays down, the last ZRISE of it getting up
/* [V49] getting up off your back, one motion for teammates and zombies: sit up on both hands, tuck one foot under and lean on a hand, kneel, stand.
   GETUP.pose(u 0-1, sizes of the legs, o) gives the torso pitch rx, the hips (y, z from where they will stand), leg and knee angles, arms, head. Feet and hips are placed in metres and the legs bend to reach.
   o: y0 hips off the floor while lying, back how far behind the spot the hips lie (zombies fall back from their feet, players land on the spot), arms [angle,elbow,out]x2 while lying */
const GETUP=(()=>{
  const T=[0,.24,.46,.68,.85,1],      // lying, sitting, leaning on a hand, kneeling, pushing up, standing
    HYK=[.17,.17,.36,.53,.76,.941],HZ=[-.14,-.14,-.03,.0,.04,0],RX=[-1.5,-.5,.42,.36,.42,.03],
    FZ=[[.80,.34,-.20,-.42,-.30,0],[.80,.46,.30,.28,.20,0]],FY=[[.10,.02,.07,.15,.08,0],[.10,0,0,0,0,0]],
    AR=[[0,.75,-.72,-.35,-.25,-.1],[0,.95,-1.0,-.95,-.65,-.1]],EL=[[0,-.15,-.12,-.3,-.35,-.25],[0,-.1,-.85,-.75,-.4,-.25]],OU=[[0,.3,.42,.2,.15,.1],[0,.3,.05,.05,.1,.1]],
    HX=[-.1,.35,.1,-.15,-.3,0],TW=[0,.1,.28,.1,0,0];
  // smooth through the keys (cubic with slopes from the neighbours), never past them where a key is a peak
  const at=(K,u,v0)=>{let i=0;while(i<T.length-2&&u>T[i+1])i++;const k=j=>j===0&&v0!==undefined?v0:K[j],s=j=>{if(j<=0||j>=T.length-1)return 0;const a=(k(j)-k(j-1))/(T[j]-T[j-1]),b=(k(j+1)-k(j))/(T[j+1]-T[j]);return a*b<=0?0:2*a*b/(a+b)},h=T[i+1]-T[i],x=clamp((u-T[i])/h,0,1),x2=x*x,x3=x2*x;
    return(2*x3-3*x2+1)*k(i)+(x3-2*x2+x)*h*s(i)+(3*x2-2*x3)*k(i+1)+(x3-x2)*h*s(i+1)};
  const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  function pose(u,d,o){const q=d.HY/.941,bk=(o.back||0),hip=1-ss(.34,.95,u),st=[1-ss(.48,.66,u),1-ss(.70,.90,u)];   // the hips glide forward over the stepping feet
    const r={u,rx:at(RX,u),y:at(HYK,u,(o.y0||.17)/q)*q,z:at(HZ,u)*q-bk*hip,leg:[],knee:[],arm:[],el:[],out:[],hx:at(HX,u),tw:at(TW,u)};
    for(const m of[0,1]){const lift=Math.sin(Math.PI*st[m])*.07*(bk?1:0),fz=at(FZ[m],u)*q-bk*st[m],fy=(at(FY[m],u)+lift)*q+(d.ah||0),dy=fy-r.y,dz=fz-r.z,D=clamp(Math.hypot(dy,dz),Math.abs(d.L1-d.L2)+.12,d.L1+d.L2-.003),ph=Math.atan2(-dz,-dy),a=Math.acos(clamp((d.L1*d.L1+D*D-d.L2*d.L2)/(2*d.L1*D),-1,1)),k=Math.PI-Math.acos(clamp((d.L1*d.L1+d.L2*d.L2-D*D)/(2*d.L1*d.L2),-1,1));
      r.leg[m]=ph-a-r.rx;r.knee[m]=k;const A=o.arms[m];r.arm[m]=at(AR[m],u,A[0]);r.el[m]=at(EL[m],u,A[1]);r.out[m]=at(OU[m],u,A[2])}
    return r}
  // your own eyes on the way up: height below standing, where you look, lean. Ends on your own view
  const EY=[-1.25,-.86,-.66,-.42,-.17,0],EP=[.42,-.05,-.72,-.5,-.2,0],EW=[1,1,1,.85,.45,0],ER=[.42,.24,.2,-.05,-.05,0];
  return{pose,eye:u=>({y:at(EY,u),p:at(EP,u),w:at(EW,u),r:at(ER,u)})}})();
function knockDown(sx,sz){P.koF=P.air&&P.j0!==undefined?P.j0:P.y;P.koT=KO_T;invulnT=Math.max(invulnT,KO_T+KO_SAFE);P.slideT=0;reloading=false;mapHold(false);shake=.9;
  const dx=P.x-sx,dz=P.z-sz,d=Math.hypot(dx,dz)||1,f=4.4+Math.random()*.8;P.vx=dx/d*f;P.vz=dz/d*f;P.vy=4.1;P.air=true;P.j0=P.y;P.koYaw=Math.atan2(dx,dz);P.koLand=undefined;P.koSide=Math.random()<.5?-1:1;koShow(true)}
// 0 standing, 1 flat on the floor
function koK(){if(!(P.koT>0))return 0;const u=KO_T-P.koT;if(u<KO_FLY)return (u/KO_FLY)*(u/KO_FLY);if(P.koT>KO_RISE)return 1;const k=P.koT/KO_RISE;return k*k*(3-2*k)}
function koShow(on){let el=document.getElementById('ko');if(!el){if(!on)return;el=document.createElement('div');el.id='ko';el.innerHTML='<i>\u2726 \u2726 \u2726</i><b>Knocked down!</b>';
    const s=document.createElement('style');s.textContent="body.ko #cross,body.ko #prompt{display:none!important}#ko{position:fixed;left:0;right:0;top:30%;z-index:20;pointer-events:none;text-align:center;font:700 34px 'Fredoka',sans-serif;color:#ffd166;text-shadow:0 3px 0 #1b1b22}#ko i{display:inline-block;font-style:normal;font-size:44px;animation:kos 1s linear infinite}#ko b{display:block}@keyframes kos{0%{transform:translateX(-26px) rotate(-14deg)}50%{transform:translateX(26px) rotate(14deg)}100%{transform:translateX(-26px) rotate(-14deg)}}";document.head.appendChild(s);document.body.appendChild(el)}
  el.style.display=on?'block':'none';document.body.classList.toggle('ko',on)}
function koTick(dt){if(!(P.koT>0))return;P.koT=P.down||P.dead?0:P.koT-dt;swapT=Math.max(swapT,.15);cd=Math.max(cd,.1);
  const t=KO_T-P.koT;if(t<.2){const a=P.koYaw-P.yaw;P.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*22)}   // spun to face the hit, so you fly backwards
  if(P.koLand===undefined&&t>.15&&!P.air){P.koLand=t;sfx('fall',{dry:true,v:1.3});shake=Math.max(shake,.6)}
  gun.visible=P.koT<=.35;if(!(P.koT>0)){P.koT=0;gun.visible=!P.dead;koShow(false)}}
/* [V44] the mega's two moves, both announced by a roar. e.mgP: 1 roars, 2 crouches and flies, 3 has just landed; e.mgN: what follows the roar (1 a charge, 2 the leap).
   The leap ends in a ground slam (startSlam draws the ring where it will come down, hits when it lands and dies with the mega). It comes on a long timer, e.leapCd */
const MG={roar:1.15,up:.2,T:.9,rest:.75,r:4.5,hop:1.25,min:5,max:20,far:18};
function megaRoar(e,next,dx,dz){e.mgP=1;e.mgN=next;e.mgT=MG.roar;e.atkT=0;e.rdx=dx;e.rdz=dz;roarAt(e)}
function roarAt(e){sfx('brute',{x:e.x,z:e.z,y:e.y,v:1.9,r:.62,j:.03});const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<16)shake=Math.max(shake,.34*(1-d/18))}
// where the leap comes down: on the target or a little short of it, on open floor at the same height, with nothing in the way
function leapSpot(e){let x=TP.x+clamp(TP.vx||0,-4,4)*.3,z=TP.z+clamp(TP.vz||0,-4,4)*.3;const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz)||1;
  for(const k of[Math.min(1-1.95/d,MG.far/d),.8*Math.min(1,MG.far/d),.65*Math.min(1,MG.far/d)]){x=e.x+dx*k;z=e.z+dz*k;if(Math.hypot(x-e.x,z-e.z)<2.2)return null;if(Math.abs(heightAt(x,z,e.y+.4)-e.y)>.3||walkBlocked(e.x,e.z,x,z,e.y,e.y)||blockedLine(e.x,e.z,x,z,e.y+1.6,e.y+1.6))continue;
    if(boxes.some(b=>!b.see&&b.y1>e.y+.3&&b.y0<e.y+2.6&&Math.abs(x-b.x)<b.hx+.9&&Math.abs(z-b.z)<b.hz+.9))continue;return[x,z]}
  return null}
// the further, the longer and higher it flies; a low ceiling anywhere on the way keeps it low
function leapArc(e,x,z){const d=Math.hypot(x-e.x,z-e.z),far=clamp((d-6)/12,0,1);let low=false;
  for(let i=0;i<=8;i++){const X=e.x+(x-e.x)*i/8,Z=e.z+(z-e.z)*i/8;if(SLABS.some(s=>X>=s.x0&&X<=s.x1&&Z>=s.z0&&Z<=s.z1&&s.y>e.y+2&&s.y<e.y+8)||boxes.some(b=>b.y0>e.y+2&&b.y0<e.y+7&&Math.abs(X-b.x)<b.hx+.6&&Math.abs(Z-b.z)<b.hz+.6)){low=true;break}}
  return{T:MG.T+.5*far,hop:low?MG.hop:MG.hop+1.5*far}}
function megaMove(e,dt,d,dx,dz,same){const face=Math.atan2(dx,dz);e.leapCd-=dt;
  if(e.mgP===1){e.mgT-=dt;if(e.mgT>0)return[0,0,face,0];
    const to=e.mgN===2&&same?leapSpot(e):null;
    if(to){e.mgP=2;const A=leapArc(e,to[0],to[1]);e.lp={t:0,T:A.T,hop:A.hop,x0:e.x,z0:e.z,y:e.y,x1:to[0],z1:to[1],ry:Math.atan2(to[0]-e.x,to[1]-e.z)};e.leapCd=rr(17,24);e.rushCd=Math.max(e.rushCd||0,4);const m={x:R1(to[0]),y:R1(e.y),z:R1(to[1]),i:e.id,T:+A.T.toFixed(2)};startSlam(m.x,m.y,m.z,m.i,m.T);if(NET)netSend({t:'sl',...m});return[0,0,e.lp.ry,0]}
    e.mgP=0;if(e.mgN===2)e.leapCd=rr(3,5);e.rushT=1.5;e.rdx=dx/d;e.rdz=dz/d;return null}
  if(e.mgP===2){const L=e.lp,u=clamp(((L.t+=dt)-MG.up)/(L.T-MG.up),0,1);e.x=L.x0+(L.x1-L.x0)*u;e.z=L.z0+(L.z1-L.z0)*u;e.y=L.y+4*L.hop*u*(1-u);e.vy=0;e.kb=null;
    if(u>=1){e.y=L.y;e.lp=null;e.mgP=3;e.mgT=MG.rest;for(const o of enemies){if(o===e||!o.zombie||o.tough||o.hound||o.kind==='crawl'||o.bar||o.jmp||o.clb||o.downT>0||Math.abs(o.y-e.y)>1)continue;const ox=o.x-e.x,oz=o.z-e.z,od=Math.hypot(ox,oz)||.01;if(od<2.6){o.downT=ZDOWN;o.kb=[ox/od*1.8,oz/od*1.8];o.atkT=0}}}
    return[0,0,L.ry,0]}
  if(e.mgP===3){e.mgT-=dt;if(e.mgT>0)return[0,0,e.g.rotation.y,0];e.mgP=0;e.atkCd=.5}
  return null}
function zMelee(e){hurtTarget(zHurt(e.boss?40:e.tough?42:e.runner?10:14),e.x,e.z,!!e.boss)}
function zombieThink(e,dt,d,dx,dz){
  if(e.jmp)return jumpThink(e,dt);
  if(e.hound)return houndThink(e,dt,d,dx,dz);
  if(e.bar)return windowThink(e,dt,d,dx,dz);
  if(!(e.downT>0)&&tryDrop(e))return jumpThink(e,0);
  if(e.downT>0){e.downT-=dt;const k=e.downT>ZRISE?Math.min(1,(ZDOWN-e.downT)/.22):Math.max(0,e.downT/ZRISE);e.crawl=-k;e.g.rotation.x=-k*Math.PI/2;e.atkT=0;e.rushT=e.windT=0;
    if(e.downT<=0){e.crawl=0;e.g.rotation.x=0}return[0,0,e.g.rotation.y,0]}
  if(e.boss){e.slamCd-=dt;if(e.slamT>0){e.slamT-=dt;return[0,0,e.g.rotation.y,0]}
    if(e.slamCd<=0&&d<7&&Math.abs(TP.y-e.y)<1.5&&!(e.rushT>0&&d>3)){e.slamCd=rr(6,9);e.slamT=1.1;e.atkT=e.rushT=0;startSlam(e.x,e.y,e.z);if(NET)netSend({t:'sl',x:R1(e.x),y:R1(e.y),z:R1(e.z)});return[0,0,Math.atan2(dx,dz),0]}}
  if(e.tough&&!e.boss){const sm=Math.abs(TP.y-e.y)<1.2,r=megaMove(e,dt,d,dx,dz,sm);if(r)return r;
    if(e.leapCd<=0&&!(e.atkT>0)&&!(e.rushT>0)&&sm&&d>MG.min&&d<MG.max&&!(e.slim>0)){if(enemies.some(o=>o!==e&&o.tough&&(o.mgP||o.boss&&o.slamT>0))||slams.length)e.leapCd=rr(1.5,4);else if(leapSpot(e)){megaRoar(e,2,dx/d,dz/d);return[0,0,Math.atan2(dx,dz),0]}e.leapCd=.6}}
  const base=.8*e.s+.5+.5,reach=barrelBetween(e)?base+.7:base,same=TP.y-e.y<(e.kind==='crawl'?.9:2)&&e.y-TP.y<1.3;let mx=0,mz=0,spd=1;const face=Math.atan2(dx,dz);
  // [Z31] voices live in soundTick()
  if(e.bloat&&(e.fuse>0||d<2.4&&same&&!e.bar)){if(!(e.fuse>0))lightFuse(e);e.fuse=Math.min(1,(e.fuse||0)+dt/FUSE_T);e.atkT=0;e.rushT=e.windT=0;return[0,0,face,0]}   // [Z48]
  if(e.atkT>0){ // mid-swipe
    e.atkT-=dt;spd=.25;mx=dx/d;mz=dz/d;
    if(e.atkT<=0){if(d<reach+.6&&same){zMelee(e);if(TP===P)shake=Math.max(shake,.45);sfx('smack',{v:.7})}e.atkCd=e.tough?1.3:rr(.8,1.1)}
  }else if(d<reach&&same){
    e.atkCd-=dt;spd=.25;mx=dx/d;mz=dz/d;if(e.atkCd<=0)e.atkT=e.boss?FOREMAN_WIND:e.tough?.5:.35;
  }else{
    e.atkCd=Math.min(e.atkCd,.15);
    const open=same&&!(e.slim>0)&&!walkBlocked(e.x,e.z,TP.x,TP.z,e.y,TP.y);if(e.slim>0)e.rushT=e.windT=0;   // jammed: follow the path grid, not the straight line
    if(e.spit){ // [Z22] spitters keep their distance and lob acid
      if(e.spW>0){e.spW-=dt;if(e.spW<=0){e.spitCd=rr(2.6,4.2);const a=[R1(e.x+dx/d*.4),R1(e.y+1.5),R1(e.z+dz/d*.4)],b=[R1(TP.x+(TP.vx||0)*.35),R1(TP.y),R1(TP.z+(TP.vz||0)*.35)];spitAcid(a,b);if(NET)netSend({t:'ac',a,b})}return[0,0,face,0]}
      e.spitCd-=dt;if(open&&d<13&&e.spitCd<=0){e.spW=.45;sfx('bloat',{x:e.x,z:e.z,y:e.y,r:1.5,v:.7});return[0,0,face,0]}
      if(open&&d>4&&d<8.5)return[-dz/d*Math.sign(e.flank||1)*.5,dx/d*Math.sign(e.flank||1)*.5,face,.6]}
    // proximity rush: regular zombies lunge; mega zombies wind up, then charge and bowl over smaller zombies
    e.rushCd=(e.rushCd===undefined?rr(1,3):e.rushCd)-dt;
    if(e.windT>0){e.windT-=dt;if(e.windT<=0){e.rushT=1.5;e.rdx=dx/d;e.rdz=dz/d}return[0,0,face,0]}
    if(e.rushT>0){
      e.rushT-=dt;const tx=dx/d,tz=dz/d,st=Math.min(1,dt*(e.tough?1.6:6));e.rdx+=(tx-e.rdx)*st;e.rdz+=(tz-e.rdz)*st;const rl=Math.hypot(e.rdx,e.rdz)||1;e.rdx/=rl;e.rdz/=rl;
      if(e.tough)for(const o of enemies){if(o===e||!o.zombie||o.tough||o.hound||o.kind==='crawl'||o.bar||o.downT>0||Math.abs(o.y-e.y)>1)continue;const ox=o.x-e.x,oz=o.z-e.z,od=Math.hypot(ox,oz)||.01;
        if(od<1.5*e.s){o.downT=ZDOWN;o.kb=[(ox/od+e.rdx)*1.4,(oz/od+e.rdz)*1.4];o.atkT=0;sfx('smack',{x:o.x,z:o.z,y:o.y});puff(new THREE.Vector3(o.x,o.y+.6,o.z),0xbfb3a1,6,3)}}
      if(d<reach){e.rushT=0;e.atkT=e.tough?.3:.2}
      return[e.rdx,e.rdz,Math.atan2(e.rdx,e.rdz),(e.tough?2.7:e.stage>=2?2.3:1.75)*e.spdMul]}
    if(e.rushCd<=0&&open&&d>reach+.6&&d<(e.tough?10:e.stage>=2?4.5:6.5)){
      if(e.tough){e.rushCd=rr(7,10);megaRoar(e,1,dx/d,dz/d);return[0,0,face,0]}
      e.rushCd=e.stage>=2?rr(2,3.5):rr(3,5.5);e.rushT=e.stage>=2?.45:.75;e.rdx=dx/d;e.rdz=dz/d}
    if(d<3.5&&open){mx=dx/d;mz=dz/d}
    else if(d<13&&open){ // in the open: swing wide to its own side and close in at an angle
      const off=e.flank*Math.min(3.2,(d-2.5)*.45),tx=TP.x-dz/d*off-e.x,tz=TP.z+dx/d*off-e.z,tl=Math.hypot(tx,tz)||1;
      if(!walkBlocked(e.x,e.z,e.x+tx/tl*2,e.z+tz/tl*2,e.y,e.y)){mx=tx/tl;mz=tz/tl}else{mx=dx/d;mz=dz/d}}
    else{const f=e.slim>0?flowDir(e.x,e.z,e.y):zFlow(e);if(f){mx=f[0];mz=f[1]}else{mx=dx/d;mz=dz/d}}
    // shambling weave + random lurches so nobody moves on a rail
    const wv=Math.sin(e.t*(e.stage>=4?.9:.55)+e.swayP)*(d<3.5||e.slim>0?0:e.stage>=4&&!e.tough?.8:.32);const px=-mz,pz=mx;mx+=px*wv;mz+=pz*wv;
    e.lurchT-=dt;if(e.lurchT<=0){e.lurch=rr(.5,.9);e.lurchT=rr(2.5,7)}if(e.lurch>0){e.lurch-=dt;spd*=1.35}
  }
  spd*=e.spdMul;
  return[mx,mz,d<6?face:Math.atan2(mx,mz),spd];
}
