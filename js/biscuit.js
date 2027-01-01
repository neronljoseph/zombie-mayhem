// Mr Biscuit, the cat on the MISSING poster: an optional side quest on every map. Follow his meows, he bolts twice, coax him out with treats, then he follows you and brings power-ups.
// The host owns BQ.s and everyone reads it from the snapshot (key mb). Stages: 0 not out yet, 1 and 2 hiding (bolts when found), 3 last hideout (wants a treat), 4 following.
// Looks come from CATART (Looks and Maps); the shapes below stand in until it is loaded. Sounds: cat_meow, cat_hiss, cat_purr.
const BQ=(()=>{
const FROM_WAVE=2,PRICE=250,EVERY=3,FOUND=2.1;
const fresh=()=>({st:0,x:0,y:0,z:0,ry:0,treat:0,who:'',next:0,run:0});
let hostShop=null,eat=0,mouth=9,fed=0,S=fresh(),art=null,shop=null,meowT=2,trail=[],laidFor='';
const me=()=>NET?NET.me:'solo',host=()=>!NET||NET.host;
const people=()=>{const l=[[me(),P,!P.dead&&!P.down]];if(NET)for(const[id,r]of rps)if(r.lt)l.push([id,r,!r.dead&&!r.down]);return l};
// ---- looks
function standIn(){return{cat(){const g=new THREE.Group(),m=toon(0xe8913a),d=toon(0x8a4f1d),add=(geo,mt,x,y,z)=>{const o=new THREE.Mesh(geo,mt);outlined(o,.05);o.position.set(x,y,z);g.add(o);return o};
    add(new THREE.BoxGeometry(.22,.2,.4),m,0,.2,0);add(new THREE.BoxGeometry(.2,.18,.18),m,0,.36,.24);for(const s of[-1,1]){add(new THREE.ConeGeometry(.045,.09,4),d,s*.06,.49,.24);for(const z of[-.13,.13])add(new THREE.BoxGeometry(.06,.12,.06),d,s*.07,.06,z)}
    const t=add(new THREE.BoxGeometry(.05,.3,.05),d,0,.4,-.22);let k=0;return{g,pose(mode,dt,sp){k+=dt*(mode==='walk'||mode==='run'?12:3);t.rotation.z=Math.sin(k)*.25;g.scale.y=mode==='hide'?.8:1}}},
  machine(){const g=new THREE.Group(),add=(w,h,dp,x,y,z,c)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,dp),toon(c));outlined(o,.05);o.position.set(x,y,z);g.add(o)};add(.7,1.5,.45,0,.75,0,0xe8913a);add(.54,.6,.03,0,1.02,.23,0xcfe9f5);add(.4,.16,.03,0,.42,.23,0x343a4c);
    const t=signTex(128,48,c=>{c.fillStyle='#22223b';c.fillRect(0,0,128,48);c.fillStyle='#ffd166';c.font='bold 22px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('CAT TREATS',64,25)});const s=new THREE.Mesh(new THREE.PlaneGeometry(.6,.22),new THREE.MeshBasicMaterial({map:t}));s.position.set(0,1.42,.231);g.add(s);return g}}}
const looks=()=>typeof CATART!=='undefined'?CATART:standIn();
// ---- places. Only what players can walk to right now (their field ND), tucked against walls or crates
const open=(x,z,y,r)=>{const o={x,z,y};collide(o,r);return Math.hypot(o.x-x,o.z-z)<.02};
const cover=(x,z,y)=>{let n=0;for(let i=0;i<8;i++){const a=i*.785,o={x:x+Math.sin(a)*.8,z:z+Math.cos(a)*.8,y};collide(o,.3);if(Math.hypot(o.x-x-Math.sin(a)*.8,o.z-z-Math.cos(a)*.8)>.05)n++}return n};
const cells=()=>{const l=[];for(let L=0;L<NL;L++)for(let k=0;k<GN;k++){const n=L*GN+k;if(WALK[n]&&ND[n]>=0)l.push(n)}return l};
function spot(minD){computeField();const all=cells(),who=people();let best=null,bs=-1;
  for(let t=0;t<260&&all.length;t++){const n=all[Math.floor(Math.random()*all.length)],x=cellX(n%GN),z=cellZ(n%GN),y=SY[n];if(!open(x,z,y,.32))continue;
    const d=Math.min(...who.map(([,p])=>Math.hypot(p.x-x,p.z-z)+Math.abs(p.y-y)*3)),c=cover(x,z,y),s=(c>=1&&c<=5?30:0)-(shop&&Math.hypot(shop.x-x,shop.z-z)<8?60:0)+Math.min(d,minD)+Math.random()*4;if(s>bs){bs=s;best={x,y,z}}}
  return best}
// the treat machine: against a wall near where the match starts, clear of everything else you can Use
function machineAt(){const from={x:START[0],z:START[1],y:0,ND:new Int16Array(GN*NL)};computeField(from);let best=null,bd=1e9;
  for(let n=0;n<NL*GN;n++){if(!WALK[n]||from.ND[n]<0)continue;const x=cellX(n%GN),z=cellZ(n%GN),y=SY[n],d=Math.hypot(x-START[0],z-START[1])+Math.abs(y)*4;if(d>=bd||d<3)continue;if(interacts.some(i=>Math.hypot(i.x-x,i.z-z)<2.6&&Math.abs((i.y||0)-y)<2))continue;
    for(const[ax,az]of[[1,0],[-1,0],[0,1],[0,-1]]){const solid=(qx,qz)=>boxes.some(b=>!b.see&&!b.win&&b.y0<=y+.2&&b.y1>=y+2.3&&Math.abs(qx-b.x)<b.hx+.02&&Math.abs(qz-b.z)<b.hz+.02),behind=k=>[.4,.55,.7,.85,1,1.15,1.3,1.45,1.6,1.75].some(r=>solid(x-ax*r+az*k,z-az*r+ax*k));
      // wall right behind, the same width of it on both sides, and room to stand in front
      if(![-.45,0,.45].every(behind))continue;
      if(!open(x+ax*.9,z+az*.9,y,.45)||!open(x,z,y,.3))continue;let bx=x,bz=z;for(let r=0;r<1.6&&open(bx-ax*.05,bz-az*.05,y,.26);r+=.05){bx-=ax*.05;bz-=az*.05}best={x:bx,y,z:bz,ax,az};bd=d;break}}
  return best}
// the host chooses where the machine stands (near the match start); joined players build it where the snapshot says
// out of Zombies the machine goes away whole: picture, collider, bullet target and the paths around it
function show(on){if(!shop)return;shop.g.visible=on;if(shop.on===on)return;shop.on=on;
  if(on){boxes.push(shop.box);shootables.push(shop.hit);scene.add(shop.hit)}else{boxes.splice(boxes.indexOf(shop.box),1);shootables.splice(shootables.indexOf(shop.hit),1);scene.remove(shop.hit)}
  buildNav(shop.box)}
function build(){
  if(mode==='zombie')catArt().g;
  if(shop){show(mode==='zombie');return}if(mode!=='zombie')return;
  const m=host()?machineAt():hostShop;if(!m)return;const g=looks().machine();g.position.set(m.x,m.y,m.z);g.rotation.y=Math.atan2(m.ax,m.az);scene.add(g);shop={g,...m};
  collider(m.x,m.z,m.ax?.45:.7,1.6,m.ax?.7:.45,m.y);shop.on=true;shop.box=boxes[boxes.length-1];shop.hit=shootables[shootables.length-1];buildNav(shop.box);
  interacts.push({x:m.x+m.ax*.8,z:m.z+m.az*.8,y:m.y,r:1.4,label:()=>'Buy cat treats',cost:()=>PRICE,can:()=>!S.treat&&S.st>0&&S.st<4,use:()=>{act('buy');return true}});
  interacts.push({get x(){return S.x},get z(){return S.z},get y(){return S.y},r:2.2,label:()=>S.treat?'Give Mr Biscuit a treat':'Mr Biscuit wants treats',cost:()=>0,can:()=>S.st===3,use:()=>{if(!S.treat){popup('Buy a tin at the treat machine','#ff8fab');return false}act('feed');P.hp=Math.max(1,P.hp-5);sfx('cat_hiss',{x:S.x,z:S.z,y:S.y});popup('Mr Biscuit bit you!','#ff8fab');return true}})}
function catArt(){if(!art){art=looks().cat();scene.add(art.g);art.g.position.set(S.x,S.y,S.z)}return art}
const act=a=>objAct('cat_'+a);
// ---- host
const put=(st,p,run)=>{S.st=st;S.x=p.x;S.y=p.y;S.z=p.z;S.run=run;meowT=.6};
const faceOpen=()=>{for(let i=0;i<8;i++){const a=i*.785;if(open(S.x+Math.sin(a),S.z+Math.cos(a),S.y,.3)){S.ry=a;return}}};
function act_(a,by){
  if(a==='cat_buy'&&!S.treat&&S.st>0&&S.st<4){S.treat=1;callout('CAT TREATS BOUGHT','#ffd166')}
  else if(a==='cat_feed'&&S.st===3&&S.treat){S.st=4;S.who=by||me();S.next=wave+1;trail=[];callout('MR BISCUIT IS WITH YOU','#b5e48c');sfx('cat_purr',{x:S.x,z:S.z,y:S.y})}}
const do0=objDo;objDo=function(a,i,from){if(typeof a==='string'&&a.startsWith('cat_'))return act_(a,from||me());return do0(a,i,from)};
function hostTick(dt){
  if(S.st===0){if(wave>=FROM_WAVE){const p=spot(18);if(p){put(1,p,0);faceOpen()}}return}
  if(S.st<3){for(const[,p,up]of people())if(up&&Math.hypot(p.x-S.x,p.z-S.z)<FOUND&&Math.abs(p.y-S.y)<1.5&&!blockedLine(p.x,p.z,S.x,S.z,p.y,S.y)){const n=spot(16);if(n){sfx('cat_meow',{x:S.x,z:S.z,y:S.y});put(S.st+1,n,1);faceOpen()}break}return}
  if(S.st!==4)return;
  const all=people();let o=all.find(q=>q[0]===S.who&&q[2]);if(!o){o=all.find(q=>q[2]);if(!o)return;S.who=o[0];trail=[]}
  const p=o[1],d=Math.hypot(p.x-S.x,p.z-S.z),last=trail[trail.length-1];
  if(!last||Math.hypot(p.x-last.x,p.z-last.z)>.7||Math.abs(p.y-last.y)>.5){trail.push({x:p.x,y:p.y,z:p.z});if(trail.length>60){trail=[{x:p.x,y:p.y,z:p.z}];S.x=p.x;S.z=p.z;S.y=p.y}}
  let moved=0;
  if(d>1.6||Math.abs(p.y-S.y)>1){let go=Math.min((d>6?7.5:4.8)*dt,Math.max(0,d-1.4)+(Math.abs(p.y-S.y)>1?1:0));
    while(go>0&&trail.length){const t=trail[0],l=Math.hypot(t.x-S.x,t.z-S.z);if(l<=go){S.x=t.x;S.y=t.y;S.z=t.z;go-=l;moved+=l;trail.shift()}else{S.ry=Math.atan2(t.x-S.x,t.z-S.z);S.x+=(t.x-S.x)/l*go;S.z+=(t.z-S.z)/l*go;S.y+=(t.y-S.y)*go/l;moved+=go;go=0}}}
  else{trail=[];S.ry=Math.atan2(p.x-S.x,p.z-S.z)}
  S.run=moved>0?(d>4?1:0):0;
  if(wave>=S.next&&enemies.length&&drops.length<2){spawnDrop(pick(PU.filter(q=>q.id!=='sale'||ZB&&ZB.site>=0)),S.x,S.z,S.y,++NID);S.next=wave+EVERY;callout('MR BISCUIT BROUGHT YOU SOMETHING','#b5e48c');sfx('cat_meow',{x:S.x,z:S.z,y:S.y})}}
// ---- everyone
let was=0;
function tick(dt){
  if(mode!=='zombie'||state==='menu'){if(art)art.g.visible=false;show(false);return}
  build();if(host()&&state==='play')hostTick(dt);
  if(!S.st){catArt().g.visible=false;was=0;return}
  const a=catArt(),g=a.g,k=Math.hypot(g.position.x-S.x,g.position.z-S.z);g.visible=true;
  // he dashes off when found: gone from one hideout, there at the next
  const jump=k>7;if(jump){if(g.position.y||g.position.x)puff(new THREE.Vector3(g.position.x,g.position.y+.25,g.position.z),0xffd9a0,12,3);g.position.set(S.x,S.y,S.z)}const f=jump?1:Math.min(1,dt*12),ox=g.position.x,oz=g.position.z;
  g.position.x+=(S.x-g.position.x)*f;g.position.z+=(S.z-g.position.z)*f;g.position.y+=(S.y-g.position.y)*f;
  const sp=jump?0:Math.hypot(g.position.x-ox,g.position.z-oz)/Math.max(dt,.001);
  g.rotation.y+=Math.atan2(Math.sin(S.ry-g.rotation.y),Math.cos(S.ry-g.rotation.y))*Math.min(1,dt*10);
  a.pose(eat>0?'eat':sp>.25?(sp>2.5?'run':'walk'):S.st<3?'hide':'sit',dt,sp);eat-=dt;
  mouth+=dt;if(a.meow)a.meow(mouth<.55?Math.sin(Math.PI*mouth/.55):0);if(a.far)a.far(Math.hypot(camera.position.x-g.position.x,camera.position.z-g.position.z)>12);
  if(was&&S.st!==was&&S.st<4){callout(S.st===3&&was===2?'HE RAN AGAIN. HE LOOKS HUNGRY':'MR BISCUIT RAN OFF','#ffd166')}was=S.st;
  if((meowT-=dt)<=0){meowT=S.st<4?rr(3.5,6):rr(9,16);sfx('cat_meow',{x:S.x,z:S.z,y:S.y,v:S.st<4?1:.5});mouth=0}
  if(was===4&&!fed){fed=1;eat=1.6}}
const tk=updateObj;updateObj=function(dt,sim){tk(dt,sim);tick(dt)};
const reset0=resetExtras;resetExtras=function(){S=fresh();trail=[];was=0;fed=0;eat=0;meowT=2;if(art)art.g.visible=false;show(false);reset0()};
const snap0=netSnapshot;netSnapshot=function(){const o=snap0();o.mb=[S.st,R1(S.x),R1(S.y),R1(S.z),R1(S.ry),S.treat,S.who,S.run,S.next,shop?[shop.x,shop.y,shop.z,shop.ax,shop.az]:0];return o};
const apply0=applyWorld;applyWorld=function(W){apply0(W);const m=W.mb;if(Array.isArray(m)&&Array.isArray(m[9])){const v=m[9].map(Number);if(v.every(Number.isFinite))hostShop={x:v[0],y:v[1],z:v[2],ax:Math.sign(v[3]),az:Math.sign(v[4])}}
  if(Array.isArray(m))S={st:clamp(m[0]|0,0,4),x:+m[1]||0,y:+m[2]||0,z:+m[3]||0,ry:+m[4]||0,treat:m[5]?1:0,who:String(m[6]||'').slice(0,40),run:m[7]?1:0,next:m[8]|0}};
return{get s(){return S},get shop(){return shop},spot}})();
