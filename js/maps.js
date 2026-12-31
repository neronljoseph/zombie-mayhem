/* maps.js: the warehouse and the mall: geometry, textures, windows, doors, colliders. */
/* ---------- [V28] every drawn picture (floors, walls, signs, posters, marks) can be drawn again, up to four times finer, for the Very High graphics level.
   Same drawing, bigger paper: fn always works in its own w by h units, so nothing extra is downloaded. ---------- */
const drawnTex=(()=>{let L=[],K=1;const ref=t=>typeof WeakRef==='function'?new WeakRef(t):{deref:()=>t};
  const paint=(t,w,h,fn)=>{const k=K>1?Math.max(1,Math.min(K,Math.floor(2048/Math.max(w,h)))):1,c=document.createElement('canvas');c.width=w*k;c.height=h*k;const g=c.getContext('2d');if(k>1)g.scale(k,k);fn(g,w,h);t.ctx=g;t.image=c;t.needsUpdate=true};
  const f=(w,h,fn,an)=>{const t=new THREE.CanvasTexture(null);t.anisotropy=an||renderer.capabilities.getMaxAnisotropy();paint(t,w,h,fn);L.push([ref(t),w,h,fn]);return t};
  f.fine=on=>{const k=on?4:1;if(k===K)return;K=k;L=L.filter(([r,w,h,fn])=>{const t=r.deref();if(!t)return false;if(Math.max(w,h)<=1024)try{paint(t,w,h,fn)}catch(e){console.warn('picture',e)}return true})};
  return f})();
function signTex(w,h,fn){return drawnTex(w,h,fn)}
/* ---------- world: 3-floor warehouse + basement + sewer + yard ---------- */
const ARENA=24,CEIL=10,LOFT=5,BASE=-4.5;
const MAP=(()=>{try{const m=localStorage.getItem('wm-map');return m==='mall'||m==='city'?'mall':m==='school'?m:'warehouse'}catch(e){return'warehouse'}})(); // [Z14]
const boxes=[],shootables=[],clouds=[],SLABS=[],RAMPS=[];
const edgeMat=new THREE.LineBasicMaterial({color:0x22223b});
const hitMat=new THREE.MeshBasicMaterial({visible:false});
const asMat=c=>typeof c==='number'?toon(c):c;
function deco(x,y,z,w,h,d,c,shoot=true,edge=true){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),asMat(c));
  if(edge)m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),edgeMat));
  m.position.set(x,y,z);scene.add(m);if(shoot)shootables.push(m);return m;
}
function addBox(x,z,w,h,d,c,y0=0,see=false){const m=deco(x,y0+h/2,z,w,h,d,c);boxes.push({x,z,hx:w/2,hz:d/2,y0,y1:y0+h,see});return m}
/* [Z51] what is drawn above knee height stops players and zombies: anything up to .6 high is walked up, anything higher is bumped into */
function solidBack(x,z,w,d,y0,h){boxes.push({x,z,hx:w/2,hz:d/2,y0,y1:y0+h})}
function collider(x,z,w,h,d,y0=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),hitMat);m.position.set(x,y0+h/2,z);scene.add(m);shootables.push(m);boxes.push({x,z,hx:w/2,hz:d/2,y0,y1:y0+h})}
function cut(a,b,doors){let sg=[[a,b]];for(const[c,w]of doors){const n=[];for(const[p,q]of sg){const da=c-w/2,db=c+w/2;if(db<=p||da>=q){n.push([p,q]);continue}if(da>p)n.push([p,da]);if(db<q)n.push([db,q])}sg=n}return sg.filter(([p,q])=>q-p>.05)}
const WH=5,DH=3.2,WT=.6;
function wallX(z,x1,x2,doors,c,y0=0,H=WH){for(const[p,q]of cut(x1,x2,doors))addBox((p+q)/2,z,q-p,H,WT,c,y0);if(H>DH+.05)for(const[cx,w]of doors)deco(cx,y0+(DH+H)/2,z,w,H-DH,WT,c)}
function wallZ(x,z1,z2,doors,c,y0=0,H=WH){for(const[p,q]of cut(z1,z2,doors))addBox(x,(p+q)/2,WT,H,q-p,c,y0);if(H>DH+.05)for(const[cz,w]of doors)deco(x,y0+(DH+H)/2,cz,WT,H-DH,w,c)}
function canvasTex(sz,fn){const t=drawnTex(sz,sz,fn);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function tiles(a,b,line){return canvasTex(128,f=>{f.fillStyle=a;f.fillRect(0,0,128,128);f.fillStyle=b;f.fillRect(0,0,64,64);f.fillRect(64,64,64,64);
  f.strokeStyle=line;f.lineWidth=2;f.strokeRect(1,1,126,126);f.beginPath();f.moveTo(64,0);f.lineTo(64,128);f.moveTo(0,64);f.lineTo(128,64);f.stroke()})}
// floor materials (one tile = 4m)
const FLOOR=new THREE.MeshToonMaterial({gradientMap:grad,map:tiles('#c9c4bb','#bfb9af','#a39e94')});
const PLANK=new THREE.MeshToonMaterial({gradientMap:grad,map:canvasTex(128,f=>{f.fillStyle='#c49a6c';f.fillRect(0,0,128,128);f.fillStyle='#b5895b';for(let i=0;i<4;i++)f.fillRect(0,i*32+2,128,14);f.strokeStyle='#8a6340';f.lineWidth=2;for(let i=0;i<=4;i++){f.beginPath();f.moveTo(0,i*32);f.lineTo(128,i*32);f.stroke()}for(let i=0;i<4;i++){f.beginPath();f.moveTo((i*53)%128,i*32);f.lineTo((i*53)%128,i*32+32);f.stroke()}})});
const BFLOOR=new THREE.MeshToonMaterial({gradientMap:grad,map:tiles('#8d8a87','#7d7a77','#5e5b58')});
const SEWER=new THREE.MeshToonMaterial({gradientMap:grad,map:tiles('#6f7d6a','#64725f','#4b5747')});
const ASPHALT=new THREE.MeshToonMaterial({gradientMap:grad,map:canvasTex(128,f=>{f.fillStyle='#6c6f78';f.fillRect(0,0,128,128);for(let i=0;i<260;i++){f.fillStyle=Math.random()<.5?'#5f626b':'#7a7d86';f.fillRect(Math.random()*128,Math.random()*128,2,2)}})});
// flat walkable surface (level lv: 0 ground/yard, 1 loft, 2 basement/sewer)
function slab(x0,x1,z0,z1,y,lv,mat,thick=0){
  SLABS.push({x0,x1,z0,z1,y,lv});const w=x1-x0,d=z1-z0;
  if(thick)deco((x0+x1)/2,y-thick/2-.004,(z0+z1)/2,w,thick,d,0x8d8a99);
  const g=new THREE.PlaneGeometry(w,d),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/4,uv.getY(i)*d/4);
  const m=new THREE.Mesh(g,mat);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y+.002,(z0+z1)/2);scene.add(m);shootables.push(m);
}
function ceilRect(x0,x1,z0,z1,y,col){const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),toon(col));m.rotation.x=Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);scene.add(m);shootables.push(m)}
// ramps: walkable slopes linking two levels. low edge at lowAt (height y0), high edge opposite (y1)
const stepTex=canvasTex(64,f=>{f.fillStyle='#adb5bd';f.fillRect(0,0,64,64);f.fillStyle='#868e96';f.fillRect(0,0,64,10);f.fillStyle='#ffd166';f.fillRect(0,0,64,4)});
// under: where the ramp is higher than this above its foot, people can walk beneath it on level lvA
function ramp(x0,x1,z0,z1,axis,lowAt,y0,y1,lvA,lvB,under=1e9){
  const hi=axis==='x'?(lowAt===x0?x1:x0):(lowAt===z0?z1:z0);RAMPS.push({x0,x1,z0,z1,axis,lowAt,hi,y0,y1,lvA,lvB,under:y0+under});
  const run=Math.abs(hi-lowAt),rise=y1-y0,L=Math.hypot(run,rise),ang=Math.atan2(rise,run),W=axis==='x'?z1-z0:x1-x0;
  const g=axis==='x'?new THREE.BoxGeometry(L,.25,W):new THREE.BoxGeometry(W,.25,L),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(axis==='x'?L/.45:1),uv.getY(i)*(axis==='x'?1:L/.45));
  const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({gradientMap:grad,map:stepTex}));m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edgeMat));
  m.position.set((x0+x1)/2,(y0+y1)/2-.13,(z0+z1)/2);
  if(axis==='x')m.rotation.z=(hi>lowAt?1:-1)*ang;else m.rotation.x=(hi>lowAt?-1:1)*ang;
  scene.add(m);shootables.push(m);
}
function rampH(r,x,z){const p=r.axis==='x'?x:z;return r.y0+(r.y1-r.y0)*clamp((p-r.lowAt)/(r.hi-r.lowAt),0,1)}
const UNDERSIDE=.75;                                                     // thickness of a ramp you can walk beneath
function rampOver(x,z,feet){for(const r of RAMPS)if(r.under<1e8&&x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1){const h=rampH(r,x,z);if(h>feet+.65)return h-UNDERSIDE}return 1e9}
// surface height under (x,z) that a body with feet at `feet` can stand on
function heightAt(x,z,feet){
  let best=-1e9;const lim=feet+.65;
  for(const s of SLABS)if(x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1&&s.y<=lim&&s.y>best)best=s.y;
  for(const r of RAMPS)if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1){const h=rampH(r,x,z);if(h<=lim&&h>best)best=h}
  for(const b of boxes)if(!b.see&&b.y1<=lim&&b.y1>best&&Math.abs(x-b.x)<=b.hx&&Math.abs(z-b.z)<=b.hz)best=b.y1; // stand on props
  return best;
}
// lamps
const bulbM=new THREE.MeshBasicMaterial({color:0xfff3b0,fog:false}),dimBulbM=new THREE.MeshBasicMaterial({color:0xffb347,fog:false}),greenBulbM=new THREE.MeshBasicMaterial({color:0xb5f5a0,fog:false});
const poolM=new THREE.MeshBasicMaterial({color:0xfff3b0,transparent:true,opacity:.22,depthWrite:false});
const dimPoolM=new THREE.MeshBasicMaterial({color:0xffa94d,transparent:true,opacity:.2,depthWrite:false});
const greenPoolM=new THREE.MeshBasicMaterial({color:0x8ce99a,transparent:true,opacity:.16,depthWrite:false});
const cordM=new THREE.MeshBasicMaterial({color:0x22223b}),shadeM=toon(0x2ec4b6);shadeM.side=THREE.DoubleSide;
function lamp(x,z,top,drop,floorY,kind=0){
  const cord=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,drop,4),cordM);cord.position.set(x,top-drop/2,z);scene.add(cord);
  if(kind===0){const shade=outlined(new THREE.Mesh(new THREE.ConeGeometry(.6,.45,12,1,true),shadeM),.06);shade.position.set(x,top-drop-.15,z);scene.add(shade)}
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(kind?.14:.2,10,8),kind===1?dimBulbM:kind===2?greenBulbM:bulbM);bulb.position.set(x,top-drop-.4,z);scene.add(bulb);
  const pool=new THREE.Mesh(new THREE.CircleGeometry(kind?2.2:2.8,24),kind===1?dimPoolM:kind===2?greenPoolM:poolM);pool.rotation.x=-Math.PI/2;pool.position.set(x,floorY+.015,z);scene.add(pool);
}
// props
function crateTex(base,dark){return canvasTex(64,g=>{g.fillStyle=base;g.fillRect(0,0,64,64);g.strokeStyle=dark;g.lineWidth=6;g.strokeRect(3,3,58,58);
  g.lineWidth=5;g.beginPath();g.moveTo(6,58);g.lineTo(58,6);g.stroke();g.lineWidth=2;for(const y of[22,42]){g.beginPath();g.moveTo(6,y);g.lineTo(58,y);g.stroke()}})}
const crateMats=[['#e0a96d','#9c6644'],['#8ecae6','#3a6ea5'],['#ffb4a2','#c0504d'],['#b5e48c','#52796f']].map(([b,d])=>new THREE.MeshToonMaterial({map:crateTex(b,d),gradientMap:grad}));
const cardMats=[toon(0xd4a373),toon(0xc9a27e),toon(0xe6ccb2)];
// soft shadows: dark under the thing, fading out to nothing (no hard rim, so they can't be mistaken for marks)
const softM=sq=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:sq?.7:.66,map:canvasTex(128,g=>{g.clearRect(0,0,128,128);
  if(sq){g.shadowColor='rgba(12,10,28,1)';g.shadowBlur=26;g.shadowOffsetX=200;g.fillStyle='#0c0a1c';g.fillRect(-200+29,29,70,70);return}
  const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(12,10,28,1)');r.addColorStop(.45,'rgba(12,10,28,.85)');r.addColorStop(1,'rgba(12,10,28,0)');g.fillStyle=r;g.fillRect(0,0,128,128)})});
const softRound=softM(false),softSquare=softM(true),softG=new THREE.PlaneGeometry(1,1);
function softShadow(x,y,z,size,m=softRound){const s=new THREE.Mesh(softG,m);s.rotation.x=-Math.PI/2;s.position.set(x,y+.012,z);s.scale.set(size,size,1);scene.add(s);return s}
function addCrate(x,z,sz=1.4,stack=1,y0=0){
  softShadow(x,y0,z,sz*1.85,softSquare);
  // the plain cube takes the bullets, the detailed crate (propart.js) is what you see; each one is turned a quarter at random
  const cr=(x,y,z,s,ry)=>PROPS.put('c'+crateMats.indexOf(pick(crateMats)),0,x,y,z,s,s,s,ry+((x*7+z*3|0)&3)*Math.PI/2);
  collider(x,z,sz,sz,sz,y0);cr(x,y0+sz/2,z,sz,0);const bx=boxes[boxes.length-1];
  for(let i=1;i<stack;i++){const m=deco(x+rr(-.1,.1),y0+sz+sz*.45,z+rr(-.1,.1),sz*.9,sz*.9,sz*.9,hitMat,true,false);m.rotation.y=rr(-.35,.35);cr(m.position.x,m.position.y,m.position.z,sz*.9,m.rotation.y);bx.y1=y0+sz*1.9}
}
const barrels=[],bandM=new THREE.MeshBasicMaterial({color:0xffd166});
function addBarrel(x,z,c,y0=0){softShadow(x,y0,z,1.7);const m=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,1.15,12),hitMat);{const d=PROPS.mesh(c===0xff3b3b?'br':'bw',1,c===0xff3b3b?0xffffff:c);d.rotation.y=(x*5+z*3)%6;m.add(d)}m.position.set(x,y0+.575,z);scene.add(m);shootables.push(m);
  const box={x,z,hx:.45,hz:.45,y0,y1:y0+1.15};boxes.push(box);
  if(c===0xff3b3b){const b={x,z,y:y0,m,box,alive:true};m.userData.barrel=b;barrels.push(b)}}
const RED=0xff3b3b;
function addRack(x,z,w,d,h=3.2,y0=0){
  boxes.push({x,z,hx:w/2,hz:d/2,y0,y1:y0+h,see:true});const along=w>=d,L=along?w:d,D=along?d:w,n=Math.max(2,Math.round(L/3)+1),ry=along?0:Math.PI/2,at=(p,q,y)=>[along?x+p:x+q,y0+y,along?z+q:z+p];
  for(let i=0;i<n;i++)PROPS.put(i&&i<n-1?'um':'up',1,...at((-.5+i/(n-1))*(L-.15),0,h/2),1,h/3.2,D,ry);                    // end frames, beams front and back, boards between
  for(const y of[.15,1.2,2.25,3.1]){for(const sd of[-1,1])PROPS.put('bm',1,...at(0,sd*(D/2-.06),y),L-.1,1.15,1.1,ry);if(y<3)for(let i=0;i<n-1;i++)PROPS.put('dk',1,...at((-.5+(i+.5)/(n-1))*(L-.15),0,y+.035),(L-.15)/(n-1)-.13,1,D-.2,ry,0xc9b79a)
    shootables.push((()=>{const m=deco(...at(0,0,y),w,.1,d,hitMat,false,false);return m})())}
  for(const y of[.2,1.25,2.3]){let p=-L/2+.6;while(p<L/2-.5){if(Math.random()<.75){const sz=rr(.6,.95),c=pick([0xffffff,0xf1e3d3,0xffeeda]);PROPS.put('cb',1,along?x+p:x,y0+y+sz*.45,along?z:z+p,sz,sz*.9,sz,ry+rr(-.2,.2),c);deco(along?x+p:x,y0+y+sz*.45,along?z:z+p,sz,sz*.9,sz,hitMat,true,false)}p+=rr(1,1.4)}}
}
function rail(x,z,w,d,y0,h=1.1,ch=h){ // solid for movement, see-through bars visually
  boxes.push({x,z,hx:w/2,hz:d/2,y0,y1:y0+ch,see:true});const along=w>=d,L=along?w:d;
  for(let y=h-.05;y>.3;y-=.5)deco(x,y0+y,z,along?w:.08,.09,along?.08:d,0xffd166,true,y>h-.1);
  for(let t=-L/2;t<=L/2+.01;t+=1.5)deco(along?x+t:x,y0+h/2,along?z:z+t,.09,h,.09,0xffd166,false,false);
}
/* boarded windows: holes in walls with a hidden spawn closet behind; zombies tear boards, players rebuild */
const BARS=[],plankMs=[toon(0xb07d4f),toon(0x9c6644),toon(0xc49a6c)],closetM=toon(0x3d3a45);
function makeBarrier(axis,c,t,w){
  const nx=axis==='z'?w.out:0,nz=axis==='x'?w.out:0,wx=axis==='x'?w.p:c,wz=axis==='x'?c:w.p,fy=w.fy,ax=axis==='x'?1:0,az=1-ax,h=t/2;
  const b={idx:BARS.length,zone:w.zone,fy,boards:6,rebT:0,planks:[],wx,wz,h,nx:-nx,nz:-nz,ax,az,
    ox:wx+nx*(h+.6),oz:wz+nz*(h+.6),qx:wx+nx*(h+1.7),qz:wz+nz*(h+1.7),ix:wx-nx*(h+1.05),iz:wz-nz*(h+1.05),
    spawns:[[wx+nx*(h+2.3)+ax*1.7,wz+nz*(h+2.3)+az*1.7],[wx+nx*(h+2.3)-ax*1.7,wz+nz*(h+2.3)-az*1.7]]};
  const box={x:wx,z:wz,hx:ax?.85:h,hz:ax?h:.85,y0:fy,y1:fy+3,win:b};boxes.push(box);b.box=box; // always blocks players
  const cx=wx+nx*(h+1.6),cz=wz+nz*(h+1.6),W=5,D=3.2,H=3,sx=ax?W:D,sz=ax?D:W;
  deco(cx,fy-.05,cz,sx,.1,sz,closetM,true,false);deco(cx,fy+H,cz,sx,.1,sz,closetM,true,false);
  deco(cx+nx*D/2,fy+H/2,cz+nz*D/2,ax?W:.2,H,ax?.2:W,closetM,true,false);
  for(const sd of[-1,1])deco(cx+ax*sd*W/2,fy+H/2,cz+az*sd*W/2,ax?.2:D,H,ax?D:.2,closetM,true,false);
  {const bl=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),dimBulbM);bl.position.set(cx,fy+H-.25,cz);scene.add(bl)}
  for(let i=0;i<6;i++){const pl=deco(wx-nx*(h+.06),fy+.62+i*.34,wz-nz*(h+.06),ax?1.9:.1,.27,ax?.1:1.9,pick(plankMs),true,true);pl.rotation[ax?'z':'x']=rr(-.17,.17);b.planks.push(pl)}
  BARS.push(b);
}
// wall with window holes (opening 1.7 wide, from floor+.5 to floor+2.2)
function winWall(axis,c,a,b,t,y0,y1,col,wins){
  const mk=(p,len,yy0,yy1)=>axis==='x'?addBox(p,c,len,yy1-yy0,t,col,yy0):addBox(c,p,t,yy1-yy0,len,col,yy0);
  for(const[p,q]of cut(a,b,wins.map(w=>[w.p,1.7])))mk((p+q)/2,q-p,y0,y1);
  for(const w of wins){const lo=w.fy+.4,hi=w.fy+2.5;if(lo>y0+.01)mk(w.p,1.7,y0,lo);if(y1>hi+.01)mk(w.p,1.7,hi,y1);makeBarrier(axis,c,t,w)}
}
const IN=0xf2e8cf,OFF=0x90e0ef,STO=0xffb4a2,OUT=0x8d99ae,LOFTW=0xcdb4db,BWALL=0x6c6a75,SWALL=0x5c6b57;

/* ---------- shared world helpers (both maps) ---------- */
const rollM=new THREE.MeshToonMaterial({gradientMap:grad,map:canvasTex(64,g=>{g.fillStyle='#adb5bd';g.fillRect(0,0,64,64);g.fillStyle='#868e96';for(let y=0;y<64;y+=8)g.fillRect(0,y,64,3)})});
const hazM=new THREE.MeshBasicMaterial({map:canvasTex(64,g=>{g.fillStyle='#ffd166';g.fillRect(0,0,64,64);g.fillStyle='#22223b';for(let i=-64;i<64;i+=16){g.beginPath();g.moveTo(i,64);g.lineTo(i+8,64);g.lineTo(i+72,0);g.lineTo(i+64,0);g.fill()}})});
hazM.map.repeat.set(4,1);
const fenceM=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.3,side:THREE.DoubleSide,map:canvasTex(64,g=>{g.strokeStyle='#adb5bd';g.lineWidth=3;for(let i=-64;i<128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.stroke();g.beginPath();g.moveTo(i+64,0);g.lineTo(i,64);g.stroke()}})});
function fence(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,alongX=Math.abs(x1-x0)>Math.abs(z1-z0);
  const g=new THREE.PlaneGeometry(L,3),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/1.5,uv.getY(i)*2);
  const m=new THREE.Mesh(g,fenceM);m.position.set(cx,1.5,cz);if(!alongX)m.rotation.y=Math.PI/2;scene.add(m);
  boxes.push({x:cx,z:cz,hx:alongX?L/2:.1,hz:alongX?.1:L/2,y0:0,y1:3,see:true});
  for(let t=0;t<=L;t+=4){const px=alongX?x0+Math.sign(x1-x0)*t:x0,pz=alongX?z0:z0+Math.sign(z1-z0)*t;deco(px,1.6,pz,.14,3.2,.14,0x868e96,false,false)}
  deco(cx,3.1,cz,alongX?L:.08,.08,alongX?.08:L,0x868e96,false,false)}
const ribTex=c=>canvasTex(64,g=>{g.fillStyle=c;g.fillRect(0,0,64,64);g.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<64;x+=8)g.fillRect(x,0,3,64)});
function container(x,z,alongX,col,y0=0){const m=new THREE.MeshToonMaterial({gradientMap:grad,map:ribTex(col)});addBox(x,z,alongX?6.1:2.5,2.6,alongX?2.5:6.1,m,y0)}
const glowTex=canvasTex(64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,214,140,1)');r.addColorStop(.25,'rgba(255,190,100,.55)');r.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const glowM=new THREE.SpriteMaterial({map:glowTex,fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
const streetPoolM=new THREE.MeshBasicMaterial({color:0xffc56b,transparent:true,opacity:.3,depthWrite:false}),sodiumM=new THREE.MeshBasicMaterial({color:0xffd48a,fog:false});
function streetLamp(x,z,dx,dz,big=true){
  deco(x,3.2,z,.22,6.4,.22,0x3a3d46,false);deco(x+dx*.7,6.35,z+dz*.7,.16+Math.abs(dx)*1.3,.14,.16+Math.abs(dz)*1.3,0x3a3d46,false);
  const hx=x+dx*1.4,hz=z+dz*1.4;deco(hx,6.25,hz,.7,.18,.45,0x22232b,false);
  const b=new THREE.Mesh(new THREE.BoxGeometry(.55,.06,.3),sodiumM);b.position.set(hx,6.13,hz);scene.add(b);
  const s=new THREE.Sprite(glowM);s.position.set(hx,6.0,hz);s.scale.setScalar(big?3.4:2.4);scene.add(s);
  const pool=new THREE.Mesh(new THREE.CircleGeometry(5,28),streetPoolM);pool.rotation.x=-Math.PI/2;pool.position.set(hx,.02,hz);scene.add(pool);
}
{const moon=new THREE.Mesh(new THREE.SphereGeometry(7,20,14),new THREE.MeshBasicMaterial({color:0xf1f3ff,fog:false}));moon.position.set(160,110,-120);scene.add(moon);
 const mg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x9fb4ff,fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));mg.position.copy(moon.position);mg.scale.setScalar(46);scene.add(mg);
 const sp=[];for(let i=0;i<500;i++){const th=Math.random()*Math.PI*2,ph=Math.random()*1.25,r=220;sp.push(Math.cos(th)*Math.sin(ph)*r+20,Math.cos(ph)*r*.75+25,Math.sin(th)*Math.sin(ph)*r)}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.3,sizeAttenuation:false,fog:false}));scene.add(stars)}
{const cm=new THREE.MeshBasicMaterial({color:0xffffff});for(let i=0;i<10;i++){const g=new THREE.Group();
  for(let j=0;j<4;j++){const s=new THREE.Mesh(new THREE.SphereGeometry(rr(3,5),10,8),cm);s.position.set(j*4-6,rr(-1,1),rr(-1,1));s.scale.y=.6;g.add(s)}
  g.position.set(rr(-20,160),rr(40,55),rr(-80,100));scene.add(g);clouds.push(g)}}
if(MAP==='warehouse'){
/* ===== WAREHOUSE GROUND FLOOR (y 0) ===== */
// floor, with a stairwell hole down to the basement at x 1.9..4.1, z 11.9..21.6
slab(-24,24,-24,11.9,0,0,FLOOR);slab(-24,1.9,11.9,24,0,0,FLOOR);slab(4.1,24,11.9,24,0,0,FLOOR);slab(1.9,4.1,21.6,24,0,0,FLOOR);
// shell, roof and high ceiling
winWall('x',-ARENA-.5,-25,25,1,0,CEIL,OUT,[{p:-16,fy:0,zone:'Offices',out:-1},{p:16,fy:0,zone:'Offices',out:-1},{p:6,fy:LOFT,zone:'The Loft',out:-1}]);
winWall('x',ARENA+.5,-25,25,1,0,CEIL,OUT,[{p:6.5,fy:0,zone:'start',out:1},{p:21,fy:0,zone:'start',out:1}]);
winWall('z',-ARENA-.5,-24,24,1,0,CEIL,OUT,[{p:0,fy:0,zone:'Storage Room',out:-1},{p:19,fy:0,zone:'Back Room',out:-1},{p:7,fy:LOFT,zone:'The Loft',out:-1}]);
addBox(ARENA+.5,-12.75,1,CEIL,22.5,OUT);addBox(ARENA+.5,12.75,1,CEIL,22.5,OUT);addBox(ARENA+.5,0,1,CEIL-DH,3,OUT,DH); // yard doorway (3 wide)
deco(0,CEIL+.25,0,ARENA*2+2,.5,ARENA*2+2,0x6d6875);
ceilRect(-24,24,-24,24,CEIL-.01,0x6d6875);
for(const z of[-18,-6,6,18])deco(0,CEIL-.25,z,ARENA*2,.5,.5,0x4a4e69,false);
// loading dock doors + hazard stripes
deco(ARENA+.5,.013,0,1.02,.02,3,hazM,false,false);deco(ARENA+.5,DH-.03,0,1.1,.1,3.1,0xffd166,false); // trim sits just below the lintel (no coplanar faces)
for(const x of[12,17.5]){deco(x,2,23.97,4.4,4,.06,rollM,true);deco(x,.012,22.9,4.4,.02,.8,hazM,false,false)}
for(const x of[-10.6,8.7])deco(x,.012,0,.18,.02,26,new THREE.MeshBasicMaterial({color:0xffd166}),false,false);
// north offices (under the loft)
wallX(-14,-24,24,[[-16,3],[0,3.5],[16,3]],OFF);
wallZ(-8,-24,-14,[[-19,2.6]],OFF);wallZ(8,-24,-14,[[-19,2.6]],OFF);
addBox(-17,-20,3,.9,1.4,0xffd166);addBox(-22.8,-21,1.2,2,1,0x4d96ff);addBox(-11,-22.6,3,1.8,.8,0x06d6a0);
addBox(0,-20,4,.9,2,0xff8fab);addBox(-5,-22.8,1,2,1.2,0xb197fc);addBox(5,-22.8,1,2,1.2,0xb197fc);
addCrate(13,-21,1.4,2);addCrate(19,-19,1.4,1);addCrate(21.5,-22,1.2,2);
// west storage room (under the loft)
wallZ(-12,-14,8,[[-9,3],[3,3]],STO);wallX(8,-24,-12,[[-18,3]],STO);
addRack(-20.6,-6,1.4,8);addRack(-16,-6,1.4,8);
addCrate(-21,4,1.4,2);addCrate(-16.5,5,1.2,1);addBarrel(-14,-12.4,RED);
// back room (under the loft)
wallZ(-12,8,24,[[16,3]],STO);
addBarrel(-22.5,22.5,0x4d96ff);addBarrel(-21.4,22.7,RED);addBarrel(-22.6,21.4,0x06d6a0);
addCrate(-16,12,1.4,2);addCrate(-20,15,1.4,1);addCrate(-15.5,20,1.2,1);
// east shelving aisles
wallZ(10,-14,4,[[-6,3]],IN);
for(const z of[-9,-3,3,9,15])addRack(17,z,9,1.4);
addCrate(13,20.5,1.4,2);addBarrel(23,17.6,0xffd166);addBarrel(23,18.8,0xff922b);
// main hall (double height)
for(const[x,z]of[[-6,-6],[4,-6],[-6,6],[4,6]])addBox(x,z,.9,CEIL,.9,0xadb5bd);
addCrate(-1,0,1.6,2);addCrate(-3,-11,1.4,1);addCrate(6.5,-10,1.4,2);addCrate(-3,10,1.4,1);addCrate(9,14.5,1.4,1);addCrate(-8,19,1.4,2);addCrate(7,19,1.4,1);
addBarrel(-10,-3,RED);addBarrel(7.5,1,0x4d96ff);
addBarrel(2.5,-12.6,RED);addBarrel(11.5,-11.8,RED);addBarrel(14,6,RED);addBarrel(-2,5.5,RED);addBarrel(-18.5,-11.5,RED);addBarrel(18,-12,RED);
// stairs up to the loft, along the south wall (bottom at x -1.5, top at x -11.7)
ramp(-11.7,-1.5,21.8,23.8,'x',-1.5,0,LOFT,0,1);
addBox(-7.35,21.65,8.7,LOFT+1.1,.3,IN);
// stairwell down to the basement (top at z 11.9, bottom at z 21.6)
rail(1.8,16.75,.15,9.7,0,2.2,3.6);rail(4.2,16.75,.15,9.7,0,2.2,3.6);rail(3,21.7,2.55,.15,0,2.2,3.6);
ramp(1.9,4.1,11.9,21.6,'z',21.6,BASE,0,2,0);
// lamps: double-height hall + aisles, and rooms under the loft
for(const[x,z]of[[-6,-8],[-6,4],[-6,15],[5,-8],[5,4],[6,16],[18,-8],[18,4],[18,16]])lamp(x,z,CEIL,1.6,0);
for(const[x,z]of[[-16,-19],[0,-19],[16,-19],[-18,-8],[-18,2],[-18,15]])lamp(x,z,LOFT-.3,.5,0);

/* ===== THE LOFT (y 5) over the offices and the west rooms ===== */
slab(-24,-11.7,-24,24,LOFT,1,PLANK,.3);slab(-11.7,24,-24,-13.7,LOFT,1,PLANK,.3);
rail(-11.8,4,.2,35.3,LOFT);rail(5.15,-13.8,33.9,.2,LOFT);
wallX(10,-24,-11.7,[[-18,3]],LOFTW,LOFT,3.4);wallX(-8,-24,-11.7,[[-15,3]],LOFTW,LOFT,3.4);wallZ(-4,-24,-14,[[-19,2.6]],LOFTW,LOFT,3.4);
addRack(-20,0,1.4,10,3.2,LOFT);addRack(-15.5,0,1.4,10,3.2,LOFT);
addCrate(-16,15,1.4,2,LOFT);addCrate(-21,18.5,1.4,1,LOFT);addCrate(-14,-20,1.4,1,LOFT);addCrate(-21.5,-12,1.2,2,LOFT);
addCrate(2,-15.6,1.2,1,LOFT);addCrate(9,-15.6,1.2,1,LOFT);addCrate(16,-15.6,1.2,1,LOFT);addCrate(21,-20,1.4,2,LOFT);addBox(12,-22.5,4,.9,1.6,0xff8fab,LOFT);
addBarrel(-22.5,-22.5,RED,LOFT);addBarrel(-13,13,RED,LOFT);addBarrel(19,-17,RED,LOFT);
for(const[x,z]of[[-18,-19],[-18,-3],[-18,15],[-1,-19],[12,-19]])lamp(x,z,CEIL,1.4,LOFT);

/* ===== BASEMENT (y -4.5) under the main hall's south half: dark ===== */
slab(-6,24,4,11.9,BASE,2,BFLOOR);slab(-6,1.9,11.9,24,BASE,2,BFLOOR);slab(4.1,24,11.9,24,BASE,2,BFLOOR);slab(1.9,4.1,21.6,24,BASE,2,BFLOOR);
ceilRect(-6,24,4,11.9,-.05,0x2e2c36);ceilRect(-6,1.9,11.9,24,-.05,0x2e2c36);ceilRect(4.1,24,11.9,24,-.05,0x2e2c36);
addBox(9,3.7,30.6,4.5,.6,BWALL,BASE);winWall('x',24.3,-6.3,24.3,.6,BASE,0,BWALL,[{p:14,fy:BASE,zone:'Basement',out:1}]);winWall('z',-6.3,3.7,24.3,.6,BASE,0,BWALL,[{p:20,fy:BASE,zone:'Basement',out:-1}]);
addBox(24.3,8.85,.6,4.5,10.3,BWALL,BASE);addBox(24.3,21.15,.6,4.5,6.3,BWALL,BASE);deco(24.3,-.6,16,.6,1.2,4,BWALL);
// stair enclosure below the ramp
addBox(1.75,16.75,.2,4.5,9.7,BWALL,BASE);addBox(4.25,16.75,.2,4.5,9.7,BWALL,BASE);addBox(3,11.8,2.7,4.5,.2,BWALL,BASE);
// boiler room divider
wallZ(10,4,24,[[8,2.6],[20,2.6]],BWALL,BASE,4.5);
for(const[x,z]of[[-1.5,9],[7,9],[-1.5,19],[7,19.5],[16,9],[16,19]])addBox(x,z,.8,4.5,.8,0x55535e,BASE);
{const b=outlined(new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,3.6,16),toon(0x9a4e3a)),.04);b.position.set(19.5,BASE+1.8,7.5);scene.add(b);shootables.push(b);collider(19.5,7.5,3.2,3.6,3.2,BASE);
  for(const dx of[-.8,.8]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,1,8),toon(0x6c6a75));p.position.set(19.5+dx,BASE+4.1,7.5);scene.add(p)}}
for(const z of[6,12.5,19])deco(9,-.7,z,30,.3,.3,0x7a6f68,false);
for(const x of[-3,13,21])deco(x,-.45,14,.25,.25,20,0x8d6e63,false);
addCrate(-4,6,1.4,2,BASE);addCrate(6.5,22.5,1.4,1,BASE);addCrate(13,5.5,1.4,2,BASE);addCrate(21.5,22,1.4,1,BASE);addCrate(-3.5,15,1.2,1,BASE);addCrate(13.5,17,1.4,1,BASE);
addBarrel(-4.5,22.4,RED,BASE);addBarrel(12.5,13,RED,BASE);addBarrel(22.5,11.5,RED,BASE);addBarrel(5.8,6,0x495057,BASE);
for(const[x,z]of[[-2.5,6.5],[-2.5,21],[7,14],[17,13],[20.5,19.5]])lamp(x,z,-.05,.6,BASE,1);

/* ===== SEWER TUNNEL (y -4.5) from the boiler room out under the yard ===== */
slab(24,44,14,18,BASE,2,SEWER);
winWall('x',13.7,24,44,.3,BASE,BASE+3.5,SWALL,[{p:36,fy:BASE,zone:'Sewers',out:-1}]);addBox(34,18.3,20,3.5,.3,SWALL,BASE);
deco(34,-.5,16,20,1,4.9,0x4b5747);
for(let x=26;x<44;x+=3.5){const r=outlined(new THREE.Mesh(new THREE.TorusGeometry(2.25,.12,6,16,Math.PI),toon(0x45523f)),.1);r.rotation.y=Math.PI/2;r.position.set(x,BASE+1.2,16);r.scale.y=.9;scene.add(r)}
deco(34,BASE+.012,16,20,.02,1.3,new THREE.MeshBasicMaterial({color:0x4f8f6a}),false,false);
for(const x of[29,38])lamp(x,16,-1,.4,BASE,2);
// ramp up into the yard (sunken storm-drain channel)
ramp(44,53,14,18,'x',44,BASE,0,2,0);
addBox(48.5,13.7,9,5.6,.3,SWALL,BASE);addBox(48.5,18.3,9,5.6,.3,SWALL,BASE);addBox(43.85,16,.3,2.1,4.9,SWALL,-1);
deco(48.5,1.17,13.7,9,.12,.4,0xffd166,false);deco(48.5,1.17,18.3,9,.12,.4,0xffd166,false);

/* ===== THE YARD (y 0) outdoors, east of the warehouse ===== */
slab(24,24.9,-1.5,1.5,0,0,ASPHALT);                                      // the floor of the yard doorway
slab(24.9,70,-20,13.7,0,0,ASPHALT);slab(24.9,70,18.3,30,0,0,ASPHALT);slab(24.9,44,13.7,18.3,0,0,ASPHALT);slab(53,70,13.7,18.3,0,0,ASPHALT);
{const gm=new THREE.MeshToonMaterial({gradientMap:grad,color:0x4f8f4a});for(const[x0,x1,z0,z1]of[[-80,180,-140,-20],[-80,180,30,150],[70,180,-20,30],[-80,-24.9,-20,30]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),gm);m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,-.03,(z0+z1)/2);scene.add(m)}}
for(let x=30;x<70;x+=8){deco(x,.012,-3,.15,.02,5,new THREE.MeshBasicMaterial({color:0xffffff}),false,false);deco(x,.012,7,.15,.02,5,new THREE.MeshBasicMaterial({color:0xffffff}),false,false)}
// chain-link fences (see-through for line of sight)
fence(25.5,-20,70,-20);fence(25.5,30,70,30);winWall('z',70.5,-20,30,1,0,3.2,0xb56576,[{p:0,fy:0,zone:'The Yard',out:1},{p:20,fy:0,zone:'The Yard',out:1}]);fence(25.5,25.5,25.5,30);fence(25.5,-25.5,25.5,-20);
// shipping containers, truck, dumpster, pallets
container(34,-13,true,'#e76f51');container(34,-13,true,'#2a9d8f',2.6);container(40,-6,false,'#457b9d');container(57,-14,true,'#f4a261');
container(63,-3,false,'#e63946');container(38,25,true,'#2a9d8f');container(58,24,true,'#8338ec');container(46,4,true,'#e9c46a');
addBox(59,10,8,3.2,2.6,0xf1faee);addBox(54,10,2.4,2.6,2.6,0xe63946);deco(54.2,2.2,10,1.6,.9,2.4,new THREE.MeshBasicMaterial({color:0x9ad7ff}),false);
for(const[x,z]of[[56,8.6],[56,11.4],[61,8.6],[61,11.4],[53.6,8.6],[53.6,11.4]]){const w=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.4,12),toon(0x22223b)),.05);w.rotation.x=Math.PI/2;w.position.set(x,.5,z);scene.add(w)}
addBox(30.5,-17.5,3,1.6,1.8,0x2b8a3e);
addCrate(44,-15,1.4,2);addCrate(66,14,1.4,1);addCrate(50,26,1.4,2);addCrate(30,8,1.2,1);addCrate(65,25,1.4,1);
addBarrel(45,-2.5,RED);addBarrel(60,20,RED);addBarrel(66,-16,RED);addBarrel(31,21,RED);addBarrel(42,9,0x4d96ff);
for(const[x,z]of[[33,0],[62,6],[48,22]]){deco(x,3,z,.25,6,.25,0x495057,false);deco(x+.6,6,z,1.4,.2,.4,0x495057,false);const b=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),bulbM);b.position.set(x+1,5.85,z);scene.add(b)}
// night: sodium street lamps around the lot's fences and back wall
for(const x of[30,41,52,63]){streetLamp(x,-19.5,0,1);streetLamp(x,29.5,0,-1)}
for(const z of[-12,-4,9,27])streetLamp(69.6,z,-1,0);
streetLamp(26.2,-15,1,0);streetLamp(26.2,24,1,0);
for(const[x,z]of[[33,0],[62,6],[48,22]]){const p=new THREE.Mesh(new THREE.CircleGeometry(3.6,24),streetPoolM);p.rotation.x=-Math.PI/2;p.position.set(x+1,.02,z);scene.add(p);const g=new THREE.Sprite(glowM);g.position.set(x+1,5.85,z);g.scale.setScalar(2.2);scene.add(g)}
// skyline, trees and clouds for the outdoors
for(let i=0;i<10;i++){const h=rr(10,26);deco(rr(85,130),h/2,rr(-60,70),rr(8,16),h,rr(8,16),pick([0x8d99ae,0xa5a58d,0xb7b7a4,0x6d6875]),false)}
for(let i=0;i<22;i++){const g=new THREE.Group(),x=rr(74,110),z=rr(-40,60);
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(.4,.5,2,6),toon(0xa9744f));tr.position.y=1;
  const top=outlined(new THREE.Mesh(new THREE.ConeGeometry(2.2,5,7),toon(pick([0x2fbf71,0x38d98a,0x1f9e60]))));top.position.y=4.5;
  g.add(tr,top);g.position.set(x,0,z);g.scale.setScalar(rr(.9,1.7));scene.add(g)}


} else if(MAP==='mall')buildMall();

/* ---------- [Z14] MAYHEM MALL: abandoned two-floor shopping mall for Zombies. A ring of areas round a glass atrium;
   each door leads on to the next and the chain loops back to the start:
   Center Court -> Food Court -> Department Store -> (car ramp down) Parking Garage -> (stairs up) Loading Dock ->
   (service stairs up) North Shops -> Cinema -> Mezzanine -> (escalator down) Center Court.
   Levels: ground y0 (lv0), upper floor y5 (lv1), parking garage y-4.5 (lv2). ---------- */
function buildMall(){
  const U=LOFT,UH=4;                                                  // upper floor height and its storey
  const TM=(a,b,c)=>new THREE.MeshToonMaterial({gradientMap:grad,map:tiles(a,b,c)});
  const ctex=(fn,sz=128)=>canvasTex(sz,fn);
  const TILE=TM('#efe7da','#e4d9c6','#c9bfae'),TILEB=TM('#dfe7ef','#d1dbe6','#aebccb'),FOODT=TM('#f6d6a8','#ecc38c','#c9a06c'),
    WOOD=new THREE.MeshToonMaterial({gradientMap:grad,map:ctex(f=>{f.fillStyle='#b5835a';f.fillRect(0,0,128,128);for(let y=0;y<128;y+=16){f.fillStyle=y%32?'#a8764d':'#bd8c62';f.fillRect(0,y,128,15);f.fillStyle='#8a5e3b';f.fillRect((y*37)%128,y,2,16)}})}),
    CARPET=new THREE.MeshToonMaterial({gradientMap:grad,map:ctex(f=>{f.fillStyle='#4a1730';f.fillRect(0,0,128,128);f.fillStyle='#62203f';for(let y=0;y<128;y+=16)for(let x=(y/16%2)*8;x<128;x+=16)f.fillRect(x,y,8,8);f.fillStyle='#e0b04a';for(let i=0;i<46;i++){f.beginPath();f.arc(Math.random()*128,Math.random()*128,1.4,0,7);f.fill()}})}),
    CONC=new THREE.MeshToonMaterial({gradientMap:grad,map:ctex(f=>{f.fillStyle='#86878e';f.fillRect(0,0,128,128);for(let i=0;i<420;i++){f.fillStyle=Math.random()<.5?'#7c7d84':'#92939a';f.fillRect(Math.random()*128,Math.random()*128,2,2)}f.fillStyle='rgba(40,40,48,.25)';for(let i=0;i<5;i++){f.beginPath();f.arc(Math.random()*128,Math.random()*128,rr(6,16),0,7);f.fill()}})}),
    DOCK=new THREE.MeshToonMaterial({gradientMap:grad,map:ctex(f=>{f.fillStyle='#5e616b';f.fillRect(0,0,128,128);for(let i=0;i<300;i++){f.fillStyle=Math.random()<.5?'#555862':'#686b75';f.fillRect(Math.random()*128,Math.random()*128,2,2)}f.strokeStyle='#4a4d56';f.lineWidth=2;f.beginPath();f.moveTo(0,64);f.lineTo(128,64);f.stroke()})});
  const WALL=0xe9dcc6,WALL2=0xd8e2dc,TRIM=0x6d6875,BRK=0x9c4f45,GAR=0x7b7d86,MET=0x495057;
  const glassM=new THREE.MeshBasicMaterial({color:0x9ad7ff,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide});
  const darkGlassM=new THREE.MeshBasicMaterial({color:0x1d2b3a,transparent:true,opacity:.55,depthWrite:false});
  const lineM=new THREE.MeshBasicMaterial({color:0xf1f3f5}),yelM=new THREE.MeshBasicMaterial({color:0xffd166}),exitM=new THREE.MeshBasicMaterial({color:0x2fbf71,fog:false});
  const fnt=(px)=>'bold '+px+'px Fredoka, system-ui, sans-serif';
  const texCache={};
  function signMat(txt,bg,fg,w=512,h=128,glow=false){const k=txt+bg+fg+w+h;if(!texCache[k])texCache[k]=signTex(w,h,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);
      if(glow){g.shadowColor=fg;g.shadowBlur=H*.18}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let px=Math.floor(H*.6);g.font=fnt(px);while(g.measureText(txt).width>W*.9&&px>8){px-=2;g.font=fnt(px)}g.fillText(txt,W/2,H/2+2)});
    return new THREE.MeshBasicMaterial({map:texCache[k],fog:!glow})}
  function plane(mat,w,h,x,y,z,ry=0,rx=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');scene.add(m);return m}
  // a wall face at (x,z) whose normal points along ry (0 = +z): helper to place things in front of it
  const along=(ry,d)=>[Math.sin(ry)*d,Math.cos(ry)*d],side=(ry,d)=>[Math.cos(ry)*d,-Math.sin(ry)*d];
  // shop window interior: shelves with coloured goods, painted once per palette
  const shelfTex=pal=>ctex(f=>{f.fillStyle='#2b2d42';f.fillRect(0,0,256,256);for(let y=40;y<256;y+=62){f.fillStyle='#8d99ae';f.fillRect(0,y,256,6);
      for(let x=8;x<248;x+=rr(14,26)){f.fillStyle=pick(pal);const h=rr(18,46);f.fillRect(x,y-h,rr(10,18),h)}}f.fillStyle='rgba(255,240,200,.08)';f.fillRect(0,0,256,256)},256);
  const shelfMs=[['#ff8fab','#ffd166','#4dabf7','#b5e48c'],['#f4a261','#e76f51','#2a9d8f','#e9c46a'],['#cdb4db','#ffc8dd','#bde0fe','#a2d2ff'],['#ffffff','#adb5bd','#ff5d73','#06d6a0']].map(p=>new THREE.MeshBasicMaterial({map:shelfTex(p)}));
  function storefront(x,z,ry,w,y0,name,col,txt='#ffffff',shut=0){
    const[nx,nz]=along(ry,1),[sx,sz]=side(ry,1);
    const fas=deco(x+nx*.12,y0+3.55,z+nz*.12,Math.abs(sx)*w+Math.abs(nx)*.25,.75,Math.abs(sz)*w+Math.abs(nz)*.25,col,false,true);
    plane(signMat(name,'#'+new THREE.Color(col).getHexString(),txt,512,96,true),w*.86,.6,x+nx*.26,y0+3.55,z+nz*.26,ry);
    plane(pick(shelfMs),w-.5,2.7,x+nx*.04,y0+1.45,z+nz*.04,ry);
    plane(glassM,w-.4,2.8,x+nx*.14,y0+1.5,z+nz*.14,ry);
    for(const t of[-.5,.5]){const px=x+sx*t*(w-.2),pz=z+sz*t*(w-.2);deco(px+nx*.15,y0+1.55,pz+nz*.15,.14,3.1,.14,TRIM,false,false)}
    deco(x+nx*.15,y0+.06,z+nz*.15,Math.abs(sx)*w+Math.abs(nx)*.22,.12,Math.abs(sz)*w+Math.abs(nz)*.22,TRIM,false,false);
    if(shut>0){const h=2.8*shut;const r=deco(x+nx*.2,y0+3.05-h/2,z+nz*.2,Math.abs(sx)*(w-.3)+Math.abs(nx)*.06,h,Math.abs(sz)*(w-.3)+Math.abs(nz)*.06,rollM,false,false)}
  }
  function planter(x,z,y0=0,big=1){addBox(x,z,1.3*big,.7,1.3*big,0x6d6875,y0);deco(x,y0+.71,z,1.15*big,.04,1.15*big,0x5c4033,false,false);
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.08,.11,1.6*big,6),toon(0x8d6e63));tr.position.set(x,y0+1.4*big,z);scene.add(tr);
    for(let i=0;i<3;i++){const f=outlined(new THREE.Mesh(new THREE.SphereGeometry(rr(.45,.6)*big,10,8),toon(pick([0x2fbf71,0x38a169,0x52b788]))),.06);f.position.set(x+rr(-.3,.3),y0+(2+i*.35)*big,z+rr(-.3,.3));scene.add(f)}}
  function bench(x,z,ax,y0=0,tipped=false){const w=ax?2.2:.6,d=ax?.6:2.2;addBox(x,z,w,.45,d,0x8d6e63,y0);if(!tipped){deco(x+(ax?0:-.25),y0+.75,z+(ax?-.25:0),ax?2.2:.1,.5,ax?.1:2.2,0x8d6e63,false,true);solidBack(x+(ax?0:-.3),z+(ax?-.3:0),ax?2.2:.1,ax?.1:2.2,y0,1.12)}}
  function table(x,z,y0=0,col=0xf1faee){const t=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.06,14),toon(col)),.06);t.position.set(x,y0+.78,z);scene.add(t);
    deco(x,y0+.39,z,.1,.78,.1,MET,false,false);boxes.push({x,z,hx:.5,hz:.5,y0,y1:y0+.8,see:true});
    for(let i=0;i<4;i++){const a=i*Math.PI/2+rr(-.3,.3),cx=x+Math.sin(a)*.95,cz=z+Math.cos(a)*.95;deco(cx,y0+.25,cz,.42,.5,.42,pick([0xff5d73,0x4dabf7,0xffd166]),false,false)}}
  function bin(x,z,y0=0){const b=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.32,.28,.9,10),toon(0x2a9d8f)),.06);b.position.set(x,y0+.45,z);scene.add(b);boxes.push({x,z,hx:.3,hz:.3,y0,y1:y0+.9})}
  function column(x,z,y0,h,col=0xf1ead2){addBox(x,z,.8,h,.8,col,y0);deco(x,y0+.15,z,1,.3,1,TRIM,false,false);deco(x,y0+h-.15,z,1,.3,1,TRIM,false,false)}
  // glass balustrade with a steel handrail; ch = collision height
  function glassRail(x0,z0,x1,z1,y0,ch=1.1){const L=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,ax=Math.abs(x1-x0)>Math.abs(z1-z0);
    plane(glassM,L,1,cx,y0+.55,cz,ax?0:Math.PI/2);deco(cx,y0+1.08,cz,ax?L:.08,.07,ax?.08:L,0xadb5bd,false,false);deco(cx,y0+.03,cz,ax?L:.1,.06,ax?.1:L,TRIM,false,false);
    for(let t=0;t<=L+.01;t+=2){const px=ax?Math.min(x0,x1)+t:x0,pz=ax?z0:Math.min(z0,z1)+t;deco(px,y0+.55,pz,.06,1.1,.06,0xadb5bd,false,false)}
    boxes.push({x:cx,z:cz,hx:ax?L/2:.08,hz:ax?.08:L/2,y0,y1:y0+ch,see:true})}
  function exitSign(x,y,z,ry){plane(signMat('EXIT','#0b3d20','#7dffb0',256,96,true),.7,.26,x,y,z,ry)}
  function niceCar(x,z,ax,col,y0=0){const L=4.3,W=1.9,ry=ax?0:Math.PI/2,g=new THREE.Group();g.position.set(x,y0,z);g.rotation.y=ry;scene.add(g);
    const body=outlined(new THREE.Mesh(new THREE.BoxGeometry(W,.75,L),toon(col)),.03);body.position.y=.62;g.add(body);
    const cab=outlined(new THREE.Mesh(new THREE.BoxGeometry(W*.9,.62,L*.5),toon(col)),.03);cab.position.set(0,1.3,-.2);g.add(cab);
    for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(L*.42,.46),darkGlassM);w.position.set(s*W*.452,1.32,-.2);w.rotation.y=s*Math.PI/2;g.add(w)}
    for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(W*.8,.46),darkGlassM);w.position.set(0,1.32,-.2+s*L*.252);w.rotation.y=s>0?0:Math.PI;g.add(w)}
    for(const a of[-1,1])for(const b of[-1,1]){const wh=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.28,14),toon(0x22223b)),.04);wh.rotation.z=Math.PI/2;wh.position.set(a*W*.48,.36,b*L*.32);g.add(wh)}
    for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.PlaneGeometry(.32,.14),new THREE.MeshBasicMaterial({color:0xfff3b0}));h.position.set(s*.62,.7,L/2+.01);g.add(h);const t=new THREE.Mesh(new THREE.PlaneGeometry(.32,.12),new THREE.MeshBasicMaterial({color:0xff3b3b}));t.position.set(s*.62,.72,-L/2-.01);t.rotation.y=Math.PI;g.add(t)}
    shootables.push(body,cab);boxes.push({x,z,hx:ax?W/2:L/2,hz:ax?L/2:W/2,y0,y1:y0+1.65})}
  function trailer(x,z,col,y0=0){addBox(x,z,9,3.4,2.6,0xf1f3f5,y0+.9);deco(x,y0+2.6,z,9.02,.5,2.62,col,false,false);deco(x,y0+.5,z,8,.4,2.4,MET,false,false);
    for(const a of[-3.4,-2.4,3])for(const s of[-1,1]){const wh=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.36,14),toon(0x22223b)),.04);wh.rotation.x=Math.PI/2;wh.position.set(x+a,y0+.48,z+s*1.15);scene.add(wh)}
    plane(signMat('MAYHEM FREIGHT','#f1f3f5','#e63946',512,96),6,.9,x,y0+2,z+1.31,0);plane(signMat('MAYHEM FREIGHT','#f1f3f5','#e63946',512,96),6,.9,x,y0+2,z-1.31,Math.PI)}
  function pallet(x,z,y0=0,load=true){addBox(x,z,1.2,.15,1.2,0xc49a6c,y0);if(load){const h=rr(.6,1.2);addBox(x,z,1.05,h,1.05,pick(cardMats),y0+.15)}}
  function seatRow(x,z0,z1,y0){const L=z1-z0,cz=(z0+z1)/2;addBox(x,cz,.75,.5,L,0x9d0208,y0);solidBack(x+.34,cz,.12,L,y0,1.2);deco(x+.34,y0+.85,cz,.12,.7,L,0x9d0208,false,true);   // backs away from the screen, which is on the west wall

    for(let z=z0+.55;z<z1;z+=.55)deco(x,y0+.52,z,.7,.05,.06,0x6a040f,false,false)}
  // ======================= FLOORS =======================
  slab(0,34,-10,16,0,0,TILE);                                                         // Center Court (start)
  slab(-24,0,-10,16,0,0,FOODT);                                                       // Food Court
  slab(-24,34,16,30,0,0,WOOD);                                                        // Department Store
  slab(-24,34,-24,-10,U,1,TILEB,.4);                                                  // North Shops (upper)
  slab(-24,0,-10,16,U,1,CARPET,.4);                                                   // Cinema (upper)
  slab(0,34,-10,-6,U,1,TILE,.4);slab(0,34,12,16,U,1,TILE,.4);slab(0,4,-6,12,U,1,TILE,.4);slab(30,34,-6,12,U,1,TILE,.4); // Mezzanine ring
  for(const[x0,x1,z0,z1]of[[44,68,22,26],[34,68,26,30],[34,62,-24,22],[65,68,-24,22],[62,65,-24,-20],[62,65,-10,22]])slab(x0,x1,z0,z1,0,0,DOCK,.35); // Loading Dock
  slab(34,68,-24,30,BASE,2,CONC);                                                     // Parking Garage
  // ======================= STAIRS / RAMPS =======================
  ramp(6,9,-6,4,'z',4,0,U,0,1,2.9);                // escalator: Center Court (z 4) up to the Mezzanine (z -6)
  ramp(34,44,22,26,'x',44,BASE,0,2,0);             // car ramp: Department Store door (x 34) down into the garage (x 44)
  ramp(62,65,-20,-10,'z',-10,BASE,0,2,0);          // garage stairs: garage (z -10) up to the Loading Dock (z -20)
  ramp(34,44,-23.5,-20.5,'x',44,0,U,0,1);          // service stairs: Loading Dock (x 44) up to North Shops (x 34)
  // ======================= OUTER WALLS + WINDOWS =======================
  winWall('x',30.5,-25,35,1,0,WH,WALL,[{p:-14,fy:0,zone:'Department Store',out:1},{p:20,fy:0,zone:'Department Store',out:1}]);
  winWall('z',-24.5,-25,31,1,0,WH,WALL,[{p:0,fy:0,zone:'Food Court',out:-1},{p:24,fy:0,zone:'Department Store',out:-1}]);
  addBox(5,-24.5,60,WH,1,WALL);                                                       // north stockrooms (closed)
  winWall('x',-24.5,-25,35,1,U,U+UH,WALL2,[{p:-14,fy:U,zone:'North Shops',out:-1},{p:20,fy:U,zone:'North Shops',out:-1}]);
  addBox(-24.5,3,1,UH,26,WALL2,U);                                                    // cinema west (screen wall)
  winWall('z',-24.5,-25,-10,1,U,U+UH,WALL2,[]);
  winWall('z',68.5,-25,31,1,0,WH,BRK,[{p:-12,fy:0,zone:'Loading Dock',out:1},{p:12,fy:0,zone:'Loading Dock',out:1}]);
  winWall('x',30.5,34,69,1,0,WH,BRK,[{p:54,fy:0,zone:'Loading Dock',out:1}]);
  winWall('x',-24.5,34,69,1,0,WH,BRK,[{p:56,fy:0,zone:'Loading Dock',out:-1}]);
  // ======================= GROUND INTERIOR WALLS =======================
  wallZ(0,-10,16,[[3,3]],WALL);                                                        // Center Court | Food Court
  wallX(16,-24,34,[[-12,3]],WALL);                                                     // Food Court | Dept Store (door), Center Court | Dept Store
  winWall('x',-10,-24,34,.6,0,WH,WALL,[{p:-18,fy:0,zone:'Food Court',out:-1},{p:8,fy:0,zone:'start',out:-1},{p:26,fy:0,zone:'start',out:-1}]);
  wallZ(34,-24,30,[[24,3]],WALL);                                                      // mall east wall (door to the car ramp)
  ceilRect(-24,34,16,30,WH-.05,0x3d3a45);deco(5,WH+.2,23,58.6,.4,14.6,TRIM,false);
  // ======================= UPPER WALLS =======================
  wallX(-10,-24,34,[[-12,3]],WALL2,U,UH);                                              // North Shops | Cinema (door) and | Mezzanine
  wallZ(0,-10,16,[[3,3]],WALL2,U,UH);                                                  // Cinema | Mezzanine (door)
  winWall('x',16,-24,34,.6,U,U+UH,WALL2,[{p:-18,fy:U,zone:'Cinema',out:1},{p:-6,fy:U,zone:'Cinema',out:1},{p:20,fy:U,zone:'Mezzanine',out:1}]);
  wallZ(34,-24,16,[[-22,3]],WALL2,U,UH);                                               // east wall up top (door to the service stairs)
  for(const[x0,x1,z0,z1]of[[-24,34,-24,-10],[-24,0,-10,16],[0,34,-10,-6],[0,34,12,16],[0,4,-6,12],[30,34,-6,12]])ceilRect(x0,x1,z0,z1,U+UH-.05,0x4a4458);
  deco(5,U+UH+.2,-17,58.6,.4,14.6,TRIM,false);deco(-12,U+UH+.2,3,24.6,.4,26.6,TRIM,false);deco(17,U+UH+.2,-8,34,.4,4,TRIM,false);deco(17,U+UH+.2,14,34,.4,4,TRIM,false);deco(2,U+UH+.2,3,4,.4,18,TRIM,false);deco(32,U+UH+.2,3,4,.4,18,TRIM,false);
  // atrium clerestory + skylight over the void (x 4..30, z -6..12)
  for(const[x,z,w,d]of[[17,-6,26,.3],[17,12,26,.3],[4,3,.3,18],[30,3,.3,18]])deco(x,U+UH+.9,z,w,1.8,d,WALL2,false,true);
  {const sky=plane(new THREE.MeshBasicMaterial({color:0x2a3f6b,transparent:true,opacity:.55,side:THREE.DoubleSide,fog:false}),26,18,17,U+UH+1.8,3,0,-Math.PI/2);
   for(let x=4;x<=30;x+=3.25)deco(x,U+UH+1.75,3,.12,.12,18,MET,false,false);for(let z=-6;z<=12;z+=3)deco(17,U+UH+1.75,z,26,.12,.12,MET,false,false)}
  // mezzanine balustrade round the void (gap where the escalator lands)
  glassRail(4,-6,6,-6,U);glassRail(9,-6,30,-6,U);glassRail(4,12,30,12,U);glassRail(4,-6,4,12,U);glassRail(30,-6,30,12,U);
  // escalator: skirts + handrails, and see-through walls so nobody climbs on from the side
  {const run=10,rise=U,ZL=-1.5,ang=Math.atan2(rise,run),L=Math.hypot(run,rise);
   for(const sx of[5.85,9.15]){const sk=deco(sx,U/2+.35,-1,.18,1,L,0x343a40,true,true);sk.rotation.x=ang;const hr=deco(sx,U/2+1.05,-1,.12,.1,L,0x111111,false,false);hr.rotation.x=ang;
     boxes.push({x:sx,z:(ZL+4)/2,hx:.12,hz:(4-ZL)/2,y0:0,y1:U+1.2,see:true});      // low end: closed to the floor
     for(let z=-6;z<ZL-.01;z+=.9)boxes.push({x:sx,z:z+.45,hx:.12,hz:.45,y0:rise*(4-z-.9)/run-UNDERSIDE,y1:U+1.2,see:true});   // high end: only the side of the stairs
     const t=new THREE.Shape();t.moveTo(-4,0);t.lineTo(-ZL,0);t.lineTo(-ZL,rise*(4-ZL)/run-.3);t.lineTo(-4,0);const pn=new THREE.Mesh(new THREE.ShapeGeometry(t),new THREE.MeshToonMaterial({color:0x343a40,gradientMap:grad,side:THREE.DoubleSide}));pn.rotation.y=Math.PI/2;pn.position.x=sx;scene.add(pn);shootables.push(pn)}
   deco(7.5,U/2-.6,-1,3.4,.2,L,0x868e96,false,false).rotation.x=ang}
  addBox(7.5,-1.45,3.4,U*.55-.6,.12,0x343a40);                                    // the space under the escalator ends where it gets too low to stand
  // ======================= SUPPORT COLUMNS =======================
  for(const[x,z]of[[4,-6],[30,-6],[4,12],[30,12],[17,-6],[17,12]])column(x,z,0,U);
  for(const[x,z]of[[-12,3],[-12,-4]])column(x,z,0,U,0xf6d6a8);
  // ======================= CENTER COURT (start) =======================
  {const bm=outlined(new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.6,.7,24),toon(0xd8d2c4)),.04);bm.position.set(17,.35,3);scene.add(bm);shootables.push(bm);collider(17,3,4.6,.75,4.6);
   const water=new THREE.Mesh(new THREE.CircleGeometry(2.2,24),new THREE.MeshBasicMaterial({color:0x4dabf7,transparent:true,opacity:.75}));water.rotation.x=-Math.PI/2;water.position.set(17,.62,3);scene.add(water);
   const pil=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.25,.35,1.6,12),toon(0xd8d2c4)),.05);pil.position.set(17,1.3,3);scene.add(pil);
   const bowl=outlined(new THREE.Mesh(new THREE.CylinderGeometry(1,.4,.3,16),toon(0xd8d2c4)),.05);bowl.position.set(17,2.1,3);scene.add(bowl);
   const jet=new THREE.Mesh(new THREE.ConeGeometry(.35,.9,10,1,true),new THREE.MeshBasicMaterial({color:0xbde0fe,transparent:true,opacity:.45,depthWrite:false}));jet.position.set(17,2.7,3);scene.add(jet)}
  for(const[x,z]of[[11,9.5],[23,-3.5],[23,9.5],[11,-3.5]])planter(x,z);
  bench(17,-1.5,true);bench(17,7.5,true);bench(13,3,false);bench(21,3,false,0,true);
  {addBox(26.5,3,2.4,1.1,1.6,0xff8fab);deco(26.5,2.6,3,2.6,.15,1.8,0xff8fab,false,true);for(const s of[-1,1])deco(26.5+s*1.1,1.85,3+s*.7,.08,1.5,.08,TRIM,false,false);
   plane(signMat('CINNABUNZ','#ff8fab','#ffffff',512,96),2.2,.4,26.5,2.25,3.91,0);plane(signMat('CINNABUNZ','#ff8fab','#ffffff',512,96),2.2,.4,26.5,2.25,2.09,Math.PI)}  // kiosk
  {const dir=signMat('MALL DIRECTORY','#22223b','#ffd166',512,128);addBox(31.5,-2,1.6,2.2,.3,0x22223b);plane(dir,1.4,.4,31.5,2,-1.84,0);
   plane(new THREE.MeshBasicMaterial({map:ctex(f=>{f.fillStyle='#e9ecef';f.fillRect(0,0,128,128);const cs=['#ff8fab','#ffd166','#4dabf7','#b5e48c','#cdb4db','#f4a261'];for(let i=0;i<6;i++){f.fillStyle=cs[i];f.fillRect(8+(i%3)*40,10+Math.floor(i/3)*56,34,48)}f.fillStyle='#e63946';f.beginPath();f.arc(64,64,6,0,7);f.fill()})}),1.3,1.3,31.5,1.1,-1.84,0)}
  storefront(4.5,15.69,Math.PI,6,0,'BOOKS & BEANS',0x8d6e63);storefront(12,15.69,Math.PI,6,0,'SHOE CITY',0xe63946);storefront(22,15.69,Math.PI,6,0,'GADGET HUT',0x2a9d8f,'#ffffff',.55);storefront(29.5,15.69,Math.PI,6,0,'TOY TOWN',0xffd166,'#22223b');
  storefront(33.69,-4,-Math.PI/2,5,0,'PET PALACE',0x06d6a0,'#22223b',.8);storefront(33.69,10,-Math.PI/2,5,0,'JEWEL BOX',0xb197fc);
  plane(signMat('MAYHEM MALL','#e63946','#ffffff',1024,192,true),8,1.5,17,U+UH+.9,-5.83,0);plane(signMat('MAYHEM MALL','#e63946','#ffffff',1024,192,true),8,1.5,17,U+UH+.9,11.83,Math.PI);
  for(const[x,c,t]of[[10,'#4dabf7','BIG SALE'],[24,'#ffd166','70% OFF']]){const b=plane(signMat(t,c,'#22223b',256,512),1.4,2.6,x,U+UH-.2,3,Math.PI/2);plane(signMat(t,c,'#22223b',256,512),1.4,2.6,x,U+UH-.2,3,-Math.PI/2)}
  exitSign(.31,3.6,9,Math.PI/2);exitSign(33.69,3.6,-9,-Math.PI/2);
  addBarrel(1.2,-8.6,RED);addBarrel(32.8,14.6,RED);addCrate(1.5,14.2,1.2,1);
  for(const[x,z]of[[10,-8],[24,-8],[10,14],[24,14],[2,3],[32,3]])lamp(x,z,U-.25,.35,0,1);
  // ======================= FOOD COURT =======================
  for(const[x,name,col,tc]of[[-14,'BURGER BARN','#e63946','#ffd166'],[-8.5,'PIZZA PLANET','#2a9d8f','#ffffff'],[-3,'WOK & ROLL','#f4a261','#22223b']]){
    addBox(x,-8.6,4.6,1.1,1.2,new THREE.Color(col).getHex());deco(x,1.13,-8.6,4.8,.06,1.4,0xf1faee,false,false);
    deco(x,2.8,-9.25,4.8,3.2,.1,0x22223b,false,false);plane(signMat(name,col,tc,512,96,true),4.4,.7,x,3.85,-9.18,0);
    plane(new THREE.MeshBasicMaterial({map:ctex(f=>{f.fillStyle='#22223b';f.fillRect(0,0,128,128);f.fillStyle='#f1faee';for(let i=0;i<7;i++){f.fillRect(10,14+i*15,60,5);f.fillRect(96,14+i*15,22,5)}})}),3.6,1.3,x,2.55,-9.18,0);
    for(const s of[-1.4,0,1.4]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.1,.25,8),toon(pick([0xffd166,0xff5d73,0xf1faee])));p.position.set(x+s,1.28,-8.4);scene.add(p)}}
  for(const[x,z]of[[-19,-1],[-13,-1],[-7,-1],[-19,5],[-13,5],[-7,5],[-19,11],[-7,11]])table(x,z,0,pick([0xf1faee,0xffd166,0xbde0fe]));
  for(const[x,z]of[[-2,-2],[-2,12],[-22.6,13.5]])bin(x,z);
  addBox(-20.5,-9.2,1.2,1.9,.8,0x22223b);plane(signMat('SODA','#e63946','#ffffff',256,96,true),.9,.3,-20.5,1.6,-8.79,0);   // vending machine
  addBox(-22.8,14,1.3,1.2,1.3,0x868e96);addBarrel(-1.5,-6,RED);
  for(const[x,z]of[[-19,-4],[-19,8],[-12,-4],[-12,8],[-5,-4],[-5,8]])lamp(x,z,U-.25,.6,0);
  exitSign(-.31,3.6,-6,-Math.PI/2);
  // ======================= DEPARTMENT STORE =======================
  plane(signMat('MACKY\'S','#22223b','#ff5d73',1024,192,true),6,1.1,-17,4,16.31,0);
  plane(signMat('DEPARTMENT STORE','#22223b','#ffffff',1024,192),7,1,24,4,16.31,0);
  for(const x of[-20,-15,-10,-5,0,5])for(const z of[19.5,24.5]){const L=2.6;deco(x,1.5,z,L,.06,.06,0xadb5bd,false,false);for(const s of[-1,1])deco(x+s*L/2,.75,z,.06,1.5,.06,0xadb5bd,false,false);
    for(let i=0;i<6;i++)deco(x-L/2+.3+i*.4,1.05,z,.12,.85,.5,pick([0xff8fab,0x4dabf7,0xffd166,0xb5e48c,0xcdb4db,0xf1faee]),false,false);boxes.push({x,z,hx:L/2,hz:.35,y0:0,y1:1.6,see:true})}
  for(const[x,z]of[[12,20],[18,20],[12,26],[18,26]]){addBox(x,z,2.4,.9,1.4,0xf1ead2);for(let i=0;i<3;i++)deco(x+rr(-.8,.8),.98,z+rr(-.4,.4),.4,.12,.3,pick([0xff8fab,0x4dabf7,0xffd166]),false,false)}
  for(const[x,z,r]of[[9,23,0],[22,23,1],[-22,18,.4]]){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;scene.add(g);
    const tor=outlined(new THREE.Mesh(new THREE.CylinderGeometry(.22,.16,.8,10),toon(0xf1ead2)),.05);tor.position.y=1.25;g.add(tor);
    const hd=outlined(new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),toon(0xf1ead2)),.05);hd.position.y=1.85;g.add(hd);
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.85,6),toon(0xadb5bd));leg.position.y=.42;g.add(leg);
    const dr=new THREE.Mesh(new THREE.CylinderGeometry(.24,.32,.5,10),toon(pick([0xe63946,0x4dabf7,0x8338ec])));dr.position.y=1.1;g.add(dr);boxes.push({x,z,hx:.3,hz:.3,y0:0,y1:2,see:true})}
  addBox(27,28.6,4,1.1,1.2,0x22223b);deco(27,1.13,28.6,4.2,.06,1.4,0xf1faee,false,false);addBox(27,29.6,4,2.4,.5,0x8d6e63);   // cash wrap
  addBarrel(31.8,18,RED);addCrate(-22,28.4,1.2,2);addCrate(30,18.6,1.2,1);
  for(const[x,z]of[[-18,20],[-18,27],[-6,20],[-6,27],[6,20],[6,27],[18,23],[28,21]])lamp(x,z,WH-.05,.4,0,0);
  exitSign(33.69,3.6,24,-Math.PI/2);plane(signMat('PARKING','#1864ab','#ffffff',512,128,true),1.6,.4,33.69,3.4,21.6,-Math.PI/2);
  // ======================= NORTH SHOPS (upper) =======================
  const north=[['GAME STOP-ISH','#8338ec'],['VINYL VAULT','#22223b'],['SPORTS ZONE','#2a9d8f'],['CANDY CRUSH','#ff8fab'],['LUX PERFUME','#b197fc'],['PHONE FIX','#4dabf7'],['HAT TRICK','#f4a261']];
  north.forEach(([n,c],i)=>{const x=-20+i*7.6;if(Math.abs(x+14)<2.2||Math.abs(x-20)<2.2||Math.abs(x-10)<1.6)return;storefront(x,-23.98,0,6,U,n,new THREE.Color(c).getHex(),'#ffffff',i%3===1?.6:0)});
  storefront(-18,-10.31,Math.PI,5,U,'NAIL BAR',0xff5d73);storefront(5,-10.31,Math.PI,5,U,'ARCADE',0x8338ec,'#ffd166',.5);storefront(15,-10.31,Math.PI,5,U,'BIG & TALL',0x495057);storefront(25,-10.31,Math.PI,5,U,'SURF SHACK',0x06d6a0,'#22223b');
  for(const x of[-16,0,24])planter(x,-17,U,.9);bench(-8,-17,true,U);bench(8,-17,true,U);bench(16,-17.2,true,U,true);
  addBarrel(-22.6,-12,RED,U);addBarrel(31.8,-12.2,RED,U);addCrate(31,-17,1.2,1,U);
  for(const x of[-18,-6,6,18,30])lamp(x,-17,U+UH-.05,.4,U,0);exitSign(33.69,U+3.3,-18.6,-Math.PI/2);
  // ======================= CINEMA (upper) =======================
  {const scr=plane(new THREE.MeshBasicMaterial({map:ctex(f=>{const g=f.createLinearGradient(0,0,0,128);g.addColorStop(0,'#cfe8ff');g.addColorStop(1,'#7aa7d9');f.fillStyle=g;f.fillRect(0,0,128,128);f.fillStyle='rgba(255,255,255,.5)';f.beginPath();f.arc(40,50,18,0,7);f.fill()}),fog:false}),18,2.9,-23.97,U+2.15,3,Math.PI/2);
   deco(-23.9,U+2.15,3,.1,3.2,18.4,0x111111,false,false);
   const beam=new THREE.Mesh(new THREE.ConeGeometry(4,22,4,1,true),new THREE.MeshBasicMaterial({color:0xcfe8ff,transparent:true,opacity:.05,depthWrite:false,side:THREE.DoubleSide}));beam.rotation.z=-Math.PI/2;beam.position.set(-12.5,U+3,3);scene.add(beam)}
  for(const x of[-19,-16,-13,-10,-7])for(const[z0,z1]of[[-7,1],[5,13]])seatRow(x,z0,z1,U);
  plane(signMat('NOW SHOWING: NIGHT OF THE MALL','#22223b','#ffd166',1024,128,true),6,.75,-12,U+3.2,-9.69,0);
  addBox(-3,-7,2.6,1.1,1.2,0xe63946);plane(signMat('POPCORN','#e63946','#ffd166',512,128,true),2,.5,-3,U+2.2,-7.61,Math.PI);
  for(const z of[-6,12])lamp(-4,z,U+UH-.05,.3,U,1);for(const z of[-4,10])lamp(-15,z,U+UH-.05,.3,U,1);
  addBarrel(-1.5,14.5,RED,U);
  // ======================= MEZZANINE (upper) =======================
  bench(17,-8,true,U);bench(17,14,true,U);bench(2,3,false,U,true);
  addBarrel(24,15.2,RED,U);for(const[x,z]of[[10,-8],[24,-8],[10,14],[24,14],[2,3],[32,-2]])lamp(x,z,U+UH-.05,.35,U,0);
  // ======================= PARKING GARAGE (underground) =======================
  addBox(33.8,3,.6,4.5,54,GAR,BASE);
  winWall('z',68.5,-25,31,.6,BASE,0,GAR,[{p:4,fy:BASE,zone:'Parking Garage',out:1}]);
  winWall('x',30.5,34,69,.6,BASE,0,GAR,[{p:56,fy:BASE,zone:'Parking Garage',out:1}]);
  winWall('x',-24.5,34,69,.6,BASE,0,GAR,[{p:46,fy:BASE,zone:'Parking Garage',out:-1}]);
  addBox(39,21.8,10,4.5,.2,GAR,BASE);addBox(39,26.2,10,4.5,.2,GAR,BASE);                        // car-ramp shaft
  addBox(61.8,-15,.2,4.5,10,GAR,BASE);addBox(65.2,-15,.2,4.5,10,GAR,BASE);addBox(63.5,-20.2,3.6,4.5,.2,GAR,BASE); // stair shaft
  for(const[x0,x1,z0,z1]of[[44,68,22,26],[34,68,26,30],[34,62,-24,22],[65,68,-24,22],[62,65,-24,-20],[62,65,-10,22]])ceilRect(x0,x1,z0,z1,-.05,0x3a3b42);
  for(const x of[40,50,58])for(const z of[-16,-4,8,17]){addBox(x,z,.9,4.5,.9,0xb8b8bf,BASE);deco(x,BASE+.4,z,.95,.8,.95,hazM,false,false)}
  for(let x=36;x<=60;x+=3){deco(x,BASE+.012,-10.5,.12,.02,5,lineM,false,false);deco(x,BASE+.012,14.5,.12,.02,5,lineM,false,false)}
  deco(51,BASE+.012,2,30,.02,.18,yelM,false,false);
  for(const[x,z,col]of[[37.5,-10.5,0xe63946],[43.5,-10.5,0x4dabf7],[52.5,-10.5,0xf1faee],[40.5,14.5,0xffd166],[49.5,14.5,0x2a9d8f],[55.5,14.5,0x8338ec]])niceCar(x,z,true,col,BASE);
  addBox(64.5,6,2,2.4,2,0xffd166,BASE);deco(64.5,BASE+1.8,7.01,1.6,.8,.02,darkGlassM,false,false);plane(signMat('PAY HERE','#22223b','#ffd166',256,96,true),1.4,.4,64.5,BASE+2.6,7.02,0);
  plane(signMat('LEVEL P1','#1864ab','#ffffff',512,128,true),2.6,.65,33.51,BASE+3,8,Math.PI/2);exitSign(63.5,BASE+3.2,-9.6,0);
  addBarrel(36,28.6,RED,BASE);addBarrel(66.6,-22.6,RED,BASE);addBarrel(46,2.8,RED,BASE);
  for(const x of[37,45,54])for(const z of[-17,-3,10,22]){if(x===37&&z===22)continue;   // that spot is the car ramp
    const t=deco(x,-.25,z,.2,.1,2.2,new THREE.MeshBasicMaterial({color:0xe7f5ff}),false,false);const p=new THREE.Mesh(new THREE.CircleGeometry(1.6,16),dimPoolM);p.rotation.x=-Math.PI/2;p.position.set(x,BASE+.015,z);scene.add(p)}
  // ======================= LOADING DOCK (outdoor) =======================
  rail(39,-20.35,10,.15,0,6.2,6.2);rail(39,-23.7,10,.15,0,6.2,6.2);                              // service-stairs cage
  rail(39,21.85,10,.15,0,1.1,2.6);rail(39,26.15,10,.15,0,1.1,2.6);rail(44.15,24,.15,4.3,0,1.1,2.6);   // car-ramp opening
  rail(61.85,-15,.15,10,0,1.1,2.6);rail(65.15,-15,.15,10,0,1.1,2.6);rail(63.5,-9.85,3.3,.15,0,1.1,2.6); // stair opening
  for(const z of[-12,-4,4,12]){deco(34.32,1.9,z,.06,3.8,4,rollM,false,false);deco(36,.6,z,4,1.2,4.4,0x5c5f6b,false,false);boxes.push({x:36,z,hx:2,hz:2.2,y0:0,y1:1.2});deco(34.4,4.05,z,.2,.3,4.4,0xffd166,false,false)}
  trailer(43,-4,0xe63946);trailer(43,12,0x1864ab);
  {addBox(52,-14,2.6,1.6,1.8,0x2b8a3e);addBox(55,-14,2.6,1.6,1.8,0x1864ab)}                       // dumpsters
  container(60,22,false,'#e76f51');for(const[x,z]of[[50,4],[51.4,5.4],[50,20],[56,-2],[57.4,-2],[48,-20]])pallet(x,z);
  {const fk=new THREE.Group();fk.position.set(55,0,8);fk.rotation.y=.7;scene.add(fk);const b=outlined(new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,1.8),toon(0xffd166)),.04);b.position.y=.8;fk.add(b);
   const m=new THREE.Mesh(new THREE.BoxGeometry(1,2.4,.12),toon(0x22223b));m.position.set(0,1.3,1);fk.add(m);for(const s of[-.3,.3]){const f=new THREE.Mesh(new THREE.BoxGeometry(.12,.06,1.1),toon(0x868e96));f.position.set(s,.2,1.6);fk.add(f)}boxes.push({x:55,z:8,hx:1,hz:1.2,y0:0,y1:2})}
  plane(signMat('MAYHEM MALL','#22223b','#ff5d73',1024,192,true),12,2.2,34.32,U+2.1,3,Math.PI/2);
  plane(signMat('DELIVERIES','#ffd166','#22223b',512,128),3,.75,34.32,3.6,-16.2,Math.PI/2);
  addBarrel(66,-6,RED);addBarrel(48.4,28.4,RED);addBarrel(66.6,25,0x4d96ff);
  for(const[x,z,dx,dz]of[[42,-23.9,0,1],[56,-23.9,0,1],[67.9,-2,-1,0],[67.9,18,-1,0],[50,29.9,0,-1],[62,29.9,0,-1]])streetLamp(x,z,dx,dz);
  // ======================= SURROUNDINGS: city at night =======================
  {const rect=(o,x0,x1,z0,z1)=>{o.moveTo(x0-22,3-z0);o.lineTo(x1-22,3-z0);o.lineTo(x1-22,3-z1);o.lineTo(x0-22,3-z1);o.closePath();return o};
   const gs=rect(new THREE.Shape(),-178,222,-197,203);for(const r of RAMPS)if(r.y0<-1)gs.holes.push(rect(new THREE.Path(),r.x0,r.x1,r.z0,r.z1));   // open above the ways down to the garage
   const m=new THREE.Mesh(new THREE.ShapeGeometry(gs),toon(0x34363f));m.rotation.x=-Math.PI/2;m.position.set(22,-.06,3);scene.add(m)}
  const winTex=(base,lit)=>ctex(f=>{f.fillStyle=base;f.fillRect(0,0,128,128);for(let y=6;y<128;y+=21)for(let x=6;x<128;x+=21){f.fillStyle=Math.random()<lit?'#ffd88a':'#1d2033';f.fillRect(x,y,12,14)}});
  const towerMs=['#3d405b','#4a4e69','#2f3e46','#5c4d7d'].map(c=>new THREE.MeshToonMaterial({gradientMap:grad,map:winTex(c,.3)}));
  for(let i=0;i<34;i++){const sd=i%4,h=rr(14,42),w=rr(8,15),d=rr(8,15);let x,z;
    if(sd===0){x=rr(-40,85);z=rr(-62,-38)}else if(sd===1){x=rr(-40,85);z=rr(44,72)}else if(sd===2){x=rr(-64,-38);z=rr(-40,45)}else{x=rr(82,106);z=rr(-40,45)}
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),pick(towerMs));m.position.set(x,h/2,z);scene.add(m)}
}
