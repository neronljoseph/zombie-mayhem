/* arsenal.js [W8]: what upgraded guns become, the two wonder guns (Storm Coil, Gale Cannon) and the Monkey Bomb.
   The two-gun limit itself (takeGun, gunList) is in weapons.js. Loads after game.js and before visuals.js. */
/* ---------- upgraded guns: a new name, a new paint job and an effect of their own. c = [paint, glow] ---------- */
const UPL=[
 {n:'Last Call',fx:'shock',d:'shots jump to nearby zombies',c:[0x27336b,0x5ee7ff],cd:.1},
 {n:'Heartseeker',fx:'burn',d:'bolts set zombies on fire',c:[0x5a1230,0xff5d8f],area:3.4},
 {n:'Hornet Nest',fx:'shock',d:'shots jump to nearby zombies',c:[0x3b2f0a,0xffd43b],cd:.3},
 {n:'Dragonfly',fx:'burn',d:'bullets set zombies on fire',c:[0x0d4a47,0xff922b],cd:.15},
 {n:'Hot Temper',fx:'burn',d:'shells set zombies on fire',c:[0x611a12,0xffa94d],cd:.1},
 {n:'Thunderclap',fx:'burst',d:'every hit explodes',c:[0x3a2470,0xffd43b],cd:.1},
 {n:'Meltdown',fx:'burn',d:'bullets set zombies on fire',c:[0x3d1d10,0xff6b2b],cd:.15},
 {n:'Star Eater',fx:'shock',d:'plasma jumps to nearby zombies',c:[0x2a1457,0xe599f7],cd:.05},
 {n:'Cold Snap',fx:'frost',d:'bullets freeze zombies to a crawl',c:[0x1c4a74,0xa5e8ff],cd:.1},
 {n:'Absolute Zero',fx:'frost',d:'bullets freeze zombies to a crawl',c:[0x2f5f86,0xe3f9ff],cd:0},
 {n:'Twin Comets',fx:'burst',d:'every hit explodes',c:[0x1f2a5c,0xff8787],cd:.05},
 {n:'Meteor Shower',fx:'burn',d:'shells set zombies on fire',c:[0x4a1f4f,0xffa94d],area:4},
 {n:'Thunderhead',fx:'',d:'lightning reaches more zombies',c:[0x1b2350,0xc0b6ff]},
 {n:'Hurricane',fx:'',d:'a wider, longer blast',c:[0x0e4f4a,0x96f2d7]}];
const ARS=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),sim=()=>!NET||NET.host,me=()=>NET?NET.me:undefined,BY=by=>by===undefined&&NET?NET.me:by;
  const near=(p,r,skip)=>enemies.filter(e=>e.zombie&&e.hp>0&&!skip.has(e)&&Math.abs(e.y-p.y)<2.2&&Math.hypot(e.x-p.x,e.z-p.z)<r).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
  const sees=(a,b)=>!blockedLine(a.x,a.z,b.x,b.z,a.y,b.y);
  /* drawn lightning: jagged ribbons of thin boxes, a coloured one with a white core */
  const LG=new THREE.BoxGeometry(1,1,1),pool=[],arcs=[],up=V(0,0,0),p0=V(0,0,0),p1=V(0,0,0);
  for(let i=0;i<150;i++){const m=new THREE.Mesh(LG,new THREE.MeshBasicMaterial({fog:false}));m.visible=false;m.castShadow=m.receiveShadow=false;scene.add(m);pool.push(m)}
  function arc(a,b,col=0x5ee7ff,w=.05,life=.2){const L=a.distanceTo(b),n=clamp(Math.round(L/.7),3,7),pts=[a.clone()];for(let i=1;i<n;i++){const q=a.clone().lerp(b,i/n),j=.24*Math.min(1,L/3);pts.push(q.add(V(rr(-j,j),rr(-j,j),rr(-j,j))))}pts.push(b.clone());
    for(let i=0;i<n;i++)for(const k of[0,1]){const m=pool.pop();if(!m)return;p0.copy(pts[i]);p1.copy(pts[i+1]);m.position.copy(p0).add(p1).multiplyScalar(.5);m.lookAt(p1);m.material.color.setHex(k?0xffffff:col);const t=k?w*.4:w;m.scale.set(t,t,p0.distanceTo(p1)+t*.5);m.userData.w=t;if(k)m.renderOrder=2;m.visible=true;arcs.push({m,t:0,T:life})}}
  function tickArcs(dt){for(let i=arcs.length-1;i>=0;i--){const q=arcs[i];q.t+=dt;const k=1-q.t/q.T;if(k<=0){q.m.visible=false;pool.push(q.m);arcs.splice(i,1);continue}const s=q.m.userData.w*(.35+.65*k)*rr(.75,1.25);q.m.scale.x=q.m.scale.y=s}}
  const chest=e=>V(e.x,e.y+1.05*(e.s||1),e.z),spark=(p,c,n=5)=>{puff(p,c,n,4);puff(p,0xffffff,2,3)};
  /* fire and frost on a zombie. Everyone sees it, the host counts the damage */
  const BURN=[0,.12,.17,.24];
  function status(e,f,lv,by){if(!e||e.hp<=0||!e.zombie)return;const s=e.stx||(e.stx={burn:0,frost:0,lv:1,n:0});if(e.boss&&f==='frost')return;s[f]=f==='burn'?3:2+.6*lv;s.lv=lv;s.by=by}
  function tickStatus(dt){for(const e of enemies.slice()){const s=e.stx;if(!s||e.hp<=0||!(s.burn>0||s.frost>0))continue;s.n-=dt;
      if(s.n<=0&&typeof FX!=='undefined'){s.n=.09;const x=e.x+rr(-.3,.3),y=e.y+rr(.3,1.6)*(e.s||1),z=e.z+rr(-.3,.3);if(s.burn>0)FX.spr(FX.T.dot,x,y,z,rr(.12,.26),rr(.25,.5),{c:Math.random()<.5?0xff7a1f:0xffc93c,vy:rr(1,2.2),grow:-.2});if(s.frost>0)FX.spr(FX.T.dot,x,y,z,rr(.06,.13),rr(.4,.8),{c:Math.random()<.5?0xbdf0ff:0xffffff,vy:rr(-.4,.2)})}
      if(s.frost>0){s.frost-=dt;if(sim())e.stagT=Math.max(e.stagT||0,.1)}
      if(s.burn>0){s.burn-=dt;if(sim()&&state==='play'||sim()&&NET){e.hp-=e.boss?3*s.lv*dt:e.maxHp*BURN[s.lv]*(e.tough?.3:1)*dt;if(e.hp<=0)killEnemy(e,'shot',s.by)}}}}
  /* effects of upgraded guns, set off by the player who fired */
  const next=[];let inProc=false;const g0=gunHit;
  gunHit=function(e,p,head,dmg,by,w,s){g0(e,p,head,dmg,by,w,s);if(inProc||!(w>=0)||!upg[w]||mode!=='zombie'||!(by===undefined||by===me()))return;const F=UPL[w],now=performance.now()/1000;if(!F||!F.fx||now<(next[w]||0))return;next[w]=now+(F.cd||0);inProc=true;try{proc(e,p,w,F,upg[w])}finally{inProc=false}};
  function proc(e,p,w,F,lv){
    if(F.fx==='shock'){let a=chest(e);const got=new Set([e]);for(const v of near(e,5,got).filter(v=>sees(e,v)).slice(0,1+lv)){const b=chest(v);arc(a,b,F.c[1],.045);spark(b,F.c[1],3);if(NET)netSend({t:'wn',k:'arc',a:R3(a),b:R3(b),c:F.c[1]});g0(v,b,false,dmgOf(w)*.6,undefined,w,UPDMG[lv]*.5)}
      if(got.size)sfx('dash',{x:e.x,z:e.z,y:e.y,v:.7,r:1.5,gap:.12})}
    else if(F.fx==='burst')netBoom('up',p.x,p.y,p.z,.45,UPDMG[lv]);
    else{const L=F.area?near(e,F.area,new Set()):e.hp>0?[e]:[];for(const v of L.slice(0,12)){status(v,F.fx,lv,BY());if(NET)netSend({t:'wn',k:'st',id:v.id,f:F.fx,lv})}}}
  const R3=p=>[R1(p.x),R1(p.y),R1(p.z)];
  /* wonder guns kill any regular zombie; a mega loses WEAPONS[w].won of its health, times the upgrade */
  const z0=zHit;zHit=function(e,head,d,w,s){const W=WEAPONS[w];if(W&&W.won)return Math.max(d,e.tough?e.maxHp*W.won*s:e.hp);return z0(e,head,d,w,s)};
  const f0=fireZap;fireZap=function(){const W=WEAPONS[cw];if(!W.won)return f0.apply(this,arguments);
    if(P.dead||state!=='play'||reloading||cd>0||swapT>0)return;if(ammo<=0){reload();return}
    ammo--;cd=W.rate*MOD.rate;recoil=W.kick;flash=.06;P.pitch=clamp(P.pitch+.02*(1-.5*adsK),-1.4,1.4);(cw===12?coil:gale)(W);if(ammo===0)reload();else hud()};
  function coil(W){const lv=upg[12]||0,mz=V(0,0,0);gun.userData.muzzle.getWorldPosition(mz);sfx('g_zap',{r:.75,v:1.1,dry:true});sfx('thunder',{r:1.9,v:.45,dry:true});shake=Math.max(shake,.25);
    ray.setFromCamera({x:0,y:0},camera);const h=ray.intersectObjects(enemies.flatMap(e=>e.hits).concat(shootables),false)[0];let e=h&&h.object.userData.enemy;const end=h?h.point.clone():ray.ray.at(40,V(0,0,0));
    if(!e){let bd=.985;const d=ray.ray.direction,o=camera.position;for(const q of enemies){if(!q.zombie||q.hp<=0)continue;const c=chest(q).sub(o),l=c.length();if(l>26)continue;const k=c.dot(d)/l;if(k>bd-.02*(l<6)&&sees(P,q)){bd=k;e=q}}}
    if(!e){arc(mz,end,UPC(12),.06,.18);puff(end,0x9be9ff,10,5);if(NET)netSend({t:'wn',k:'co',L:[R3(mz),R3(end)],c:UPC(12)});if(h)queueBoom(h.object.userData.barrel);return}
    const L=[e],got=new Set(L);for(let q=e;L.length<6+lv*2;){const n=near(q,5.5+lv*.5,got).find(v=>sees(q,v));if(!n)break;L.push(n);got.add(n);q=n}
    const pts=[mz,...L.map(chest)];if(NET)netSend({t:'wn',k:'co',L:pts.map(R3),c:UPC(12)});chain(pts,UPC(12));
    L.forEach((v,i)=>hops.push({t:i*.06,f:()=>{if(enemies.includes(v)&&v.hp>0)g0(v,chest(v),false,W.dmg,undefined,12,UPDMG[lv])}}))}
  const hops=[],UPC=i=>upg[i]?UPL[i].c[1]:i===12?0x5ee7ff:0xb2f2e5;
  function chain(P_,c){for(let i=1;i<P_.length;i++)hops.push({t:(i-1)*.06,f:()=>{arc(P_[i-1],P_[i],c,.075,.3);arc(P_[i-1],P_[i],c,.035,.22);spark(P_[i],c,6);sfx('dash',{x:P_[i].x,y:P_[i].y-1,z:P_[i].z,r:1.7,v:.6,gap:.02})}})}
  function gale(W){const lv=upg[13]||0,d=V(0,0,-1).applyQuaternion(camera.quaternion),o=camera.position.clone();if(NET)netSend({t:'wn',k:'ga',p:R3(o),d:[+d.x.toFixed(2),+d.y.toFixed(2),+d.z.toFixed(2)],lv});shake=Math.max(shake,.7);
    P.vx-=d.x*4;P.vz-=d.z*4;blow(o,d,lv,me())}
  const rings=[],ringG=new THREE.TorusGeometry(1,.05,6,36);
  function blow(o,d,lv,by){const R=11+lv*2,cone=.84-lv*.03,here=by===me();sfx('slam',{x:o.x,z:o.z,y:o.y-1.6,v:here?.9:.7,r:1.25});sfx('whoosh',{x:o.x,z:o.z,y:o.y-1.6,v:2,r:.55});
    for(let i=0;i<4;i++){const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:i%2?0xffffff:lv?UPL[13].c[1]:0xb2f2e5,transparent:true,opacity:.85,depthWrite:false}));m.visible=false;m.lookAt(d);scene.add(m);rings.push({m,o:o.clone(),d:d.clone(),t:-i*.05,R})}
    for(let i=0;i<14;i++){const q=o.clone().addScaledVector(d,rr(1.5,R*.8));q.x+=rr(-1,1);q.z+=rr(-1,1);q.y=Math.max(heightAt(q.x,q.z,q.y)+.1,q.y+rr(-1.2,.3));if(typeof FX!=='undefined')FX.spr(FX.T.smoke,q.x,q.y,q.z,rr(.4,.9),rr(.35,.7),{vx:d.x*7,vy:rr(.3,1.4),vz:d.z*7,grow:.8})}
    if(!sim())return;const c=V(0,0,0);for(const e of enemies.slice()){if(!e.zombie||e.hp<=0)continue;c.copy(chest(e)).sub(o);const l=c.length();if(l>R||(l>1.6&&c.dot(d)/l<cone)||!sees({x:o.x,z:o.z,y:o.y-1.6},e))continue;const h=Math.hypot(c.x,c.z)||1;
      if(e.boss){e.flash=.15;e.hp-=45*UPDMG[lv];if(e.hp<=0)killEnemy(e,'boom',by)}
      else if(e.tough&&!(pu.insta>0)){e.flash=.15;e.hp-=e.maxHp*WEAPONS[13].won*UPDMG[lv];if(e.hp<=0)killEnemy(e,'boom',by);else{e.kb=[c.x/h*2.4,c.z/h*2.4];e.stagT=1.4;e.rushT=e.windT=0}}
      else killEnemy(e,'boom',by)}
    hud()}
  function tickRings(dt){for(let i=rings.length-1;i>=0;i--){const q=rings[i];q.t+=dt;if(q.t<0)continue;const k=q.t/.34;if(k>=1){scene.remove(q.m);q.m.material.dispose();rings.splice(i,1);continue}q.m.visible=true;q.m.position.copy(q.o).addScaledVector(q.d,.8+k*q.R*.9);q.m.scale.setScalar(.25+k*2.9);q.m.material.opacity=.85*(1-k)}}
  /* new paint for upgraded guns: the body takes the paint, the dark parts the glow, brighter with every upgrade */
  const glow=[],PAINT=new Map();
  function paintOf(m0,i,t){const k=i+'|'+t+'|'+m0.uuid;let m=PAINT.get(k);if(m)return m;const L=UPL[i],acc=m0===GM.dark||m0===GM.red||m0===GM.carbon;m=m0.clone();const c=new THREE.Color(acc?L.c[1]:L.c[0]);
    if(acc){m.color.copy(c).multiplyScalar(.5);m.emissive.copy(c).multiplyScalar(.2+.13*t);glow.push(m)}else{const l=m0.color.getHSL({}).l;m.color.copy(c).lerp(new THREE.Color(0xffffff),clamp(l-.25,0,.4)*.6);m.emissive.copy(c).multiplyScalar(.28)}PAINT.set(k,m);return m}
  tintGun=function(i){const t=upg[i]||0;guns[i].traverse(o=>{if(!o.isMesh||!o.material.emissive||o.material.vertexColors||o.material===GM.lens)return;if(!o.userData.m0)o.userData.m0=o.material;const b=o.userData.m0;o.material=t&&b!==shellMats.brass&&b!==shellMats.hull?paintOf(b,i,t):b})};
  /* ---------- Monkey Bomb: a wind-up toy that draws zombies to it, then blows up. DECOYS: the ones zombies can follow (zombies.js picks its targets from it) ---------- */
  const T=7,mon=[];let cnt=0;
  function toy(){const g=new THREE.Group(),fur=toon(0x8a5a3b),face=toon(0xf0c9a0),vest=toon(0xd63a3a),gold=toon(0xffc93c),dark=toon(0x22223b),S=new THREE.SphereGeometry(1,14,10),B=(m,x,y,z,a,b,c,par=g)=>{const q=outlined(new THREE.Mesh(S,m),.09);q.position.set(x,y,z);q.scale.set(a,b,c);par.add(q);return q};
    B(vest,0,.2,0,.13,.15,.115);B(fur,0,.13,0,.135,.09,.125);const hd=new THREE.Group();hd.position.y=.42;g.add(hd);B(fur,0,0,0,.125,.115,.115,hd);B(face,0,-.03,.075,.085,.06,.06,hd);for(const s of[-1,1]){B(fur,s*.13,.02,0,.045,.05,.025,hd);B(new THREE.MeshBasicMaterial({color:0xffffff}),s*.045,.03,.098,.03,.034,.02,hd);B(dark,s*.045,.028,.116,.012,.014,.008,hd)}
    const hat=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.055,.065,.07,12),vest),.1);hat.position.y=.135;hd.add(hat);for(const s of[-1,1])B(fur,s*.09,.04,.09,.05,.04,.09);
    const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.12,.29,.02);const l=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.16,8),fur),.1);l.rotation.x=Math.PI/2;l.position.z=.08;a.add(l);const c=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.012,18),gold),.06);c.rotation.z=Math.PI/2;c.position.set(-s*.015,0,.17);a.add(c);g.add(a);return a});
    for(const x of[-.055,0,.055]){const c=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,.2,8),toon(0xb3261e)),.1);c.position.set(x,.2,-.13);g.add(c)}const led=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),nadeLed);led.position.set(0,.33,-.13);g.add(led);
    return{g,hd,arms,led}}
  function monk(p,v,vis,id){const m=toy();m.g.position.copy(p);m.g.rotation.y=P.yaw;scene.add(m.g);const q={m,x:p.x,y:p.y,z:p.z,v,t:T,on:false,age:0,vis,id,beat:0,n:0,ND:new Int16Array(GN*NL).fill(-1)};DECOYS.push(q);return q}
  function land(q,x,y,z){q.x=x;q.y=y;q.z=z;q.on=true;q.t=T;q.m.g.position.set(x,y,z);q.m.g.rotation.set(0,Math.atan2(P.x-x,P.z-z),0);sfx('type',{x,z,y,v:1.4});sfx('wrench',{x,z,y,v:.7,r:1.6})}
  function toss(){if(P.dead||P.down||state!=='play'||mode!=='zombie'||nadeCd>0||swapT>0||handsBusy())return;if(!(P.monk>0)){return}
    P.monk--;nadeCd=.9;const{p,v}=nadeStart();v.multiplyScalar(.82);const id=(NET?NET.me:'')+'/'+(++cnt);monk(p,v,false,id);if(NET)netSend({t:'pj',k:5,p:R3(p),v:R3(v),id});sfx('throw',{dry:true,r:.85});sfx('attack',{dry:true,r:2.1,v:.45});swapT=Math.max(swapT,.3);hud()}
  const TUNE=[0,4,7,4,9,7,4,2,0,4,7,12,11,7,5,2];
  function tickMonk(dt){const solid=DECOYS.some(q=>!q.on)?nadeSolids():null;
    for(let i=DECOYS.length-1;i>=0;i--){const q=DECOYS[i],g=q.m.g;q.age+=dt;
      if(!q.on){const h=nadeStep(g.position,q.v,dt,solid);if(h===1&&q.v.length()>2)sfx('bounce',{x:q.x,z:q.z,y:q.y,j:.1});g.rotation.x+=dt*9;q.x=g.position.x;q.y=g.position.y;q.z=g.position.z;
        if(!q.vis&&(q.age>.5&&h===2&&q.v.length()<3||q.age>2.4)){land(q,q.x,heightAt(q.x,q.z,q.y),q.z);if(NET)netSend({t:'wn',k:'mk',id:q.id,p:R3(q)})}else if(q.vis&&q.age>3.2)land(q,q.x,heightAt(q.x,q.z,q.y),q.z);continue}
      q.t-=dt;q.beat-=dt;const fast=q.t<1.6,c=.5-.5*Math.cos((q.n+1-q.beat/(q.B||.2))*Math.PI);for(const[k,a]of q.m.arms.entries())a.rotation.y=(k?-1:1)*(.12-.75*c);q.m.hd.rotation.z=Math.sin(q.age*9)*.16;g.position.y=q.y+Math.abs(Math.sin(q.age*(fast?20:12)))*.05;q.m.led.visible=Math.sin(q.t*(fast?40:12))>0;
      if(q.beat<=0){q.B=q.beat=fast?.11:.19;const o={x:q.x,z:q.z,y:q.y};sfx('m_pizz2',{...o,r:Math.pow(2,(TUNE[q.n%16]+(fast?5:0))/12),j:0,v:2.2,gap:0});if(q.n%2===0)sfx('m_snare',{...o,r:1.9,v:1.1,gap:0});q.n++}
      if(q.t<.5&&!q.yell){q.yell=1;sfx('attack',{x:q.x,z:q.z,y:q.y,r:2.2,v:1.3})}
      if(q.t<=(q.vis?-.6:0)){scene.remove(g);DECOYS.splice(i,1);if(!q.vis)netBoom('monk',q.x,q.y+.4,q.z,1.2,3)}}}
  function give(){P.mkOwn=true;P.monk=MONKS;callout('MONKEY BOMBS!','#ffd166');popup('Throw one with '+(pad.on?'D-pad down':touch.on?'the Monkey button':keyName(SET.binds.KeyT||'KeyT'))+' to draw zombies away','#ffd166');hud()}
  function clear(){for(const q of DECOYS)scene.remove(q.m.g);DECOYS.length=0;hops.length=0;for(const q of rings)scene.remove(q.m);rings.length=0}
  const s0=setupLoadout;setupLoadout=function(){P.monk=0;P.mkOwn=false;clear();return s0.apply(this,arguments)};
  let pulse=0;const tb=$('tmonk');
  const u0=updateNades;updateNades=function(dt){u0(dt);tickMonk(dt);for(let i=hops.length-1;i>=0;i--)if((hops[i].t-=dt)<=0)hops.splice(i,1)[0].f();tickArcs(dt);tickRings(dt);tickStatus(dt);pulse+=dt;const k=.8+.35*Math.sin(pulse*4);for(const m of glow)m.emissiveIntensity=k;if(cw===13&&guns[13].userData.fan)guns[13].userData.fan.rotation.z+=dt*(cd>0?38:3);if(tb){const d=P.monk>0?'':'none';if(tb.style.display!==d)tb.style.display=d}};
  const v3=a=>V(+a[0]||0,+a[1]||0,+a[2]||0),ok=a=>Array.isArray(a)&&a.length===3;
  function net(x,from){ // what other players did
    if(x.k==='arc'&&ok(x.a)&&ok(x.b))arc(v3(x.a),v3(x.b),x.c|0,.045);
    else if(x.k==='co'&&Array.isArray(x.L)&&x.L.length<=16&&x.L.every(ok)){chain(x.L.map(v3),x.c|0);sfx('g_zap',{x:+x.L[0][0],z:+x.L[0][2],r:.75})}
    else if(x.k==='st'&&(x.f==='burn'||x.f==='frost'))status(enemyById(x.id|0),x.f,clamp(x.lv|0,1,3),from);
    else if(x.k==='ga'&&ok(x.p)&&ok(x.d))blow(v3(x.p),v3(x.d).normalize(),clamp(x.lv|0,0,3),from);
    else if(x.k==='mk'&&ok(x.p)){const q=DECOYS.find(q=>q.id===x.id&&q.vis);if(q)land(q,+x.p[0]||0,+x.p[1]||0,+x.p[2]||0)}}
  return{toss,give,net,monk,proc,status,arc}
})();
PRESET.up={pKill:0,pHurt:0,pMin:0,pMax:0,eKill:0,eHurt:2.8,eDmg:3,bonus:0,chain:2};
PRESET.monk={pKill:0,pHurt:4,pMin:8,pMax:35,eKill:6.5,eHurt:8.5,eDmg:20,mega:.25,bonus:0,chain:6};
