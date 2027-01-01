/* nav.js: navigation grids and sight lines. */
/* ---------- navigation: one grid per level, linked where ramps share a surface ---------- */
const[GX0,GZ0,GW,GH]=SCHOOL?SCHOOL.GRID||[-64,-46,128,92]:[-26,-26,98,58],GN=GW*GH,NL=3;
const WALK=new Uint8Array(GN*NL),SY=new Float32Array(GN*NL),ND=new Int16Array(GN*NL),NQ=new Int32Array(GN*NL);let fieldT=0;
const cellOf=(x,z)=>[clamp(Math.floor(x-GX0),0,GW-1),clamp(Math.floor(z-GZ0),0,GH-1)];
const cellX=k=>GX0+k%GW+.5,cellZ=k=>GZ0+Math.floor(k/GW)+.5;
function surfaceFor(L,x,z){
  for(const r of RAMPS)if((r.lvA===L||r.lvB===L)&&x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1){const h=rampH(r,x,z);if(L===r.lvA&&h>r.under)continue;return h}
  for(const s of SLABS)if(s.lv===L&&x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1)return s.y;
  return NaN;
}
function navCell(L,k){
  const n=L*GN+k,x=cellX(k),z=cellZ(k),sy=surfaceFor(L,x,z);
  if(sy!==sy){WALK[n]=0;return}
  SY[n]=sy;let ok=1;
  for(const o of boxes){if(o.y1<=sy+.6||o.y0>=sy+1.8)continue;if(Math.abs(x-o.x)<o.hx+.55&&Math.abs(z-o.z)<o.hz+.55){ok=0;break}}
  WALK[n]=ok;
}
var dropsReady=false;
function buildNav(box){
  if(dropsReady)LOADED.then(()=>setTimeout(buildDrops,0));
  if(box){const[i0,j0]=cellOf(box.x-box.hx-1.5,box.z-box.hz-1.5),[i1,j1]=cellOf(box.x+box.hx+1.5,box.z+box.hz+1.5);
    for(let L=0;L<NL;L++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)navCell(L,j*GW+i);return}
  for(let L=0;L<NL;L++)for(let k=0;k<GN;k++)navCell(L,k);
}
buildNav();
// [Z18] one-way drop links: from the edge of an upper floor, over a waist-high railing (or open edge), down 2.4-6.2 m
// onto a walkable floor 2-3 cells out. Tall cages / anti-bypass rails (> 1.45 m) and solid walls block them.
const DROP_TO=new Map(),DROP_FROM=new Map();
function buildDrops(){
  DROP_TO.clear();DROP_FROM.clear();
  const segBlocked=(x0,z0,x1,z1,ylo,yhi,railMax)=>{for(const b of boxes){if(b.y1<=ylo||b.y0>=yhi)continue;
      if(b.see&&b.y1<=railMax)continue;                                       // a railing low enough to vault
      const minx=Math.min(x0,x1)-.3,maxx=Math.max(x0,x1)+.3,minz=Math.min(z0,z1)-.3,maxz=Math.max(z0,z1)+.3;
      if(b.x+b.hx<minx||b.x-b.hx>maxx||b.z+b.hz<minz||b.z-b.hz>maxz)continue;return true}return false};
  const ceilOver=(x,z,ylo,yhi)=>SLABS.some(sl=>sl.y>ylo&&sl.y<yhi&&x>=sl.x0&&x<=sl.x1&&z>=sl.z0&&z<=sl.z1);
  for(let L=0;L<NL;L++)for(let k=0;k<GN;k++){const n=L*GN+k;if(!WALK[n])continue;const y=SY[n],i=k%GW,j=(k-i)/GW;
    for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const i1=i+di,j1=j+dj;if(i1<0||j1<0||i1>=GW||j1>=GH)continue;const n1=L*GN+j1*GW+i1;
      if(WALK[n1]&&Math.abs(SY[n1]-y)<1)continue;                              // not an edge
      for(const st of[2,3]){const i2=i+di*st,j2=j+dj*st;if(i2<0||j2<0||i2>=GW||j2>=GH)break;const k2=j2*GW+i2;let done=false;
        for(let L2=0;L2<NL;L2++){const m=L2*GN+k2;if(!WALK[m])continue;const dh=y-SY[m];if(dh<2.4||dh>6.2)continue;
          const x0=cellX(k),z0=cellZ(k),x1=cellX(k2),z1=cellZ(k2),xm=cellX(j1*GW+i1),zm=cellZ(j1*GW+i1);
          if(rampOver(x1,z1,SY[m])<1e8)continue;                                            // not down through a staircase
          if(ceilOver(xm,zm,SY[m]+.3,y-.5)||ceilOver(x1,z1,SY[m]+.3,y+2))continue;           // a floor between, or over the landing
          if(segBlocked(x0,z0,x1,z1,y+.05,y+1.9,y+1.45))continue;                            // wall/cage at the edge
          if(segBlocked(xm,zm,x1,z1,SY[m]+.1,y,-1e9))continue;                               // something in the fall
          const l={u:n,d:m,x1,z1,y1:SY[m],ry:Math.atan2(di,dj)};
          if(!DROP_TO.has(m))DROP_TO.set(m,[]);DROP_TO.get(m).push(l);if(!DROP_FROM.has(n))DROP_FROM.set(n,[]);DROP_FROM.get(n).push(l);done=true;break}
        if(done)break}}}
}
buildDrops();dropsReady=true;
function computeField(T=P){
  const ND=T.ND;ND.fill(-1);const[pi,pj]=cellOf(T.x,T.z),pk=pj*GW+pi;let h=0,t=0;
  for(let L=0;L<NL;L++){const s=surfaceFor(L,cellX(pk),cellZ(pk));if(s===s&&s<=T.y+.6&&T.y-s<3){ND[L*GN+pk]=0;NQ[t++]=L*GN+pk}}
  // in a corner or against a prop your own square is off the grid and can lead nowhere: start from the free squares beside you too
  for(let L=0;L<NL;L++){const own=L*GN+pk;if(ND[own]===0&&WALK[own])continue;const[ci,cj]=cellOf(T.x,T.z);
    for(const wall of[walkBlocked,blockedLine]){const t0=t;for(let j=Math.max(0,cj-2);j<=Math.min(GH-1,cj+2);j++)for(let i=Math.max(0,ci-2);i<=Math.min(GW-1,ci+2);i++){const n=L*GN+j*GW+i;
      if(!WALK[n]||ND[n]>=0||Math.abs(SY[n]-T.y)>1.2||wall(cellX(j*GW+i),cellZ(j*GW+i),T.x,T.z,T.y,T.y))continue;ND[n]=1;NQ[t++]=n}if(t>t0)break}}
  if((T.prop=propOf(T))){const{b,h:ph}=T.prop,ya=T.y;                       // [Z38] on a prop: every free cell around its foot leads there
    for(let r=1.7;r<4;r+=.8){const n0=t,[i0,j0]=cellOf(b.x-b.hx-r,b.z-b.hz-r),[i1,j1]=cellOf(b.x+b.hx+r,b.z+b.hz+r);
      for(let L=0;L<NL;L++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=L*GN+j*GW+i,dy=ph-SY[n];if(!WALK[n]||ND[n]>=0||dy<.55||dy>CLIMB_MAX)continue;
        const x=cellX(j*GW+i),z=cellZ(j*GW+i);if(Math.max(Math.abs(x-b.x)-b.hx,Math.abs(z-b.z)-b.hz)>r||blockedLine(x,z,clamp(x,b.x-b.hx,b.x+b.hx),clamp(z,b.z-b.hz,b.z+b.hz),ya,ya))continue;
        ND[n]=1;NQ[t++]=n}
      if(t>n0)break}}
  while(h<t){const n=NQ[h++],L=(n/GN)|0,k=n-L*GN,i=k%GW,j=(k-i)/GW,dv=ND[n]+1,o=L*GN;
    const hy=SY[n];
    if(i>0&&WALK[n-1]&&ND[n-1]<0&&Math.abs(SY[n-1]-hy)<1){ND[n-1]=dv;NQ[t++]=n-1}
    if(i<GW-1&&WALK[n+1]&&ND[n+1]<0&&Math.abs(SY[n+1]-hy)<1){ND[n+1]=dv;NQ[t++]=n+1}
    if(j>0&&WALK[n-GW]&&ND[n-GW]<0&&Math.abs(SY[n-GW]-hy)<1){ND[n-GW]=dv;NQ[t++]=n-GW}
    if(j<GH-1&&WALK[n+GW]&&ND[n+GW]<0&&Math.abs(SY[n+GW]-hy)<1){ND[n+GW]=dv;NQ[t++]=n+GW}
    for(let L2=0;L2<NL;L2++){if(L2===L)continue;const m=L2*GN+k;if(WALK[m]&&ND[m]<0&&Math.abs(SY[m]-SY[n])<.25){ND[m]=dv;NQ[t++]=m}}
    const dl=DROP_TO.get(n);if(dl)for(const l of dl)if(ND[l.u]<0){ND[l.u]=dv+2;NQ[t++]=l.u}
  }
}
function levelsAt(k,y){const out=[];for(let L=0;L<NL;L++){const n=L*GN+k,s=WALK[n]?SY[n]:surfaceFor(L,cellX(k),cellZ(k));if(s===s&&Math.abs(s-y)<1.2)out.push(L)}return out}
function flowDir(x,z,y){
  const ND=(TP&&TP.ND)||P.ND;
  const[i,j]=cellOf(x,z),k=j*GW+i,Ls=levelsAt(k,y);if(!Ls.length)return null;
  let bd=1e9,bi=-1,bj=-1;for(const L of Ls){const v=ND[L*GN+k];if(v>=0&&v<bd)bd=v}
  for(const L of Ls){const o=L*GN;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
      if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=GW||nj>=GH)continue;
      const m=o+nj*GW+ni;if(!WALK[m]||Math.abs(SY[m]-y)>1.2)continue;if(di&&dj&&(!WALK[o+j*GW+ni]||!WALK[o+nj*GW+i]))continue;
      const v=ND[m];if(v>=0&&v<bd){bd=v;bi=ni;bj=nj}}}
  if(bi<0)return null;const tx=GX0+bi+.5-x,tz=GZ0+bj+.5-z,l=Math.hypot(tx,tz)||1;return[tx/l,tz/l];
}
function blockedLine(x1,z1,x2,z2,ya=0,yb=0){
  const dx=x2-x1,dz=z2-z1,lo=Math.min(ya,yb)+.9,hi=Math.max(ya,yb)+1.5;
  for(const b of boxes){if(b.see||b.y1<lo||b.y0>hi||b.y1-b.y0<1.4)continue;let t0=0,t1=1,ok=true;
    for(const[o,dd,c,hh]of[[x1,dx,b.x,b.hx],[z1,dz,b.z,b.hz]]){
      if(Math.abs(dd)<1e-9){if(o<c-hh||o>c+hh){ok=false;break}}
      else{let p=(c-hh-o)/dd,q=(c+hh-o)/dd;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1){ok=false;break}}}
    if(ok)return true}
  return false;
}
// [Z45] can a zombie walk straight there? see-through racks and rails don't hide anyone, but they do stop feet, and so do things too low to hide behind [Z51]
function walkBlocked(x1,z1,x2,z2,ya=0,yb=0){
  if(blockedLine(x1,z1,x2,z2,ya,yb))return true;
  const dx=x2-x1,dz=z2-z1,lo=Math.min(ya,yb)+.6,hi=Math.max(ya,yb)+1.5;
  for(const b of boxes){if((!b.see&&b.y1-b.y0>=1.4)||b.y1<=lo||b.y0>=hi)continue;let t0=0,t1=1,ok=true;
    for(const[o,dd,c,hh]of[[x1,dx,b.x,b.hx+.25],[z1,dz,b.z,b.hz+.25]]){
      if(Math.abs(dd)<1e-9){if(o<c-hh||o>c+hh){ok=false;break}}
      else{let p=(c-hh-o)/dd,q=(c+hh-o)/dd;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1){ok=false;break}}}
    if(ok)return true}
  return false;
}
// spawn only where no player can see: a cheap wall test, then real line-of-sight rays (floors, walls, shelves)
const spRay=new THREE.Raycaster(),spO=new THREE.Vector3(),spD=new THREE.Vector3();let spawnFails=0;
function viewers(){const v=[P];if(NET)for(const r of rps.values())if(r.lt&&!r.dead)v.push(r);return v}
function seenBy(v,x,y,z){ // any of 9 points on a zombie-sized body visible from this player's eyes?
  const vy=v.y||0,ex=v.x,ey=vy+1.6,ez=v.z;let px=z-ez,pz=-(x-ex);const pl=Math.hypot(px,pz)||1;px/=pl;pz/=pl;
  for(const h of[1.95,1.5,1.0,.5,.2])for(const o of[0,.4,-.4]){
    spO.set(ex,ey,ez);spD.set(x+px*o-ex,y+h-ey,z+pz*o-ez);const L=spD.length();if(L<.5)return true;spD.divideScalar(L);
    spRay.set(spO,spD);spRay.far=L-.15;if(!spRay.intersectObjects(shootables,false).length)return true}
  return false;
}
function behindOf(v,x,z){const yaw=v===P?P.yaw:(v.tyaw||0),fx=-Math.sin(yaw),fz=-Math.cos(yaw),dx=x-v.x,dz=z-v.z;return(dx*fx+dz*fz)/(Math.hypot(dx,dz)||1)<-.25}
function spawnPoint(T=P){
  computeField(T);const ND=T.ND,V=viewers(),far=[];
  for(let n=0;n<GN*NL;n++){const d=ND[n];if(d>=10&&d<=48&&WALK[n])far.push(n)}
  if(!far.length)return null;
  const relax=spawnFails>=12; // long dry spell (e.g. wide open yard): allow far spots behind everyone
  for(let tries=0;tries<40;tries++){const n=pick(far),k=n%GN,x=cellX(k),z=cellZ(k),y=SY[n];let ok=true;
    for(const v of V){const dd=Math.hypot(x-v.x,z-v.z);if(dd<9&&Math.abs(y-(v.y||0))<3){ok=false;break}
      if(seenBy(v,x,y,z)&&!(relax&&dd>26&&behindOf(v,x,z))){ok=false;break}}
    if(ok){spawnFails=0;return[x,z,y]}}
  spawnFails++;return null;
}
const lowG=(x,z,y)=>SCHOOL&&SCHOOL.low?SCHOOL.low(x,z,y):1;      // share of normal gravity here: 1 everywhere but in the shuttle's cargo bay
function settle(o,dt){
  const g=heightAt(o.x,o.z,o.y);
  if(g<-50){o.vy=(o.vy||0)-22*dt;o.y+=o.vy*dt;return}
  if(o.y>g+.5){o.vy=(o.vy||0)-22*dt;o.y=Math.max(g,o.y+o.vy*dt);if(o.y<=g)o.vy=0}else{o.y=g;o.vy=0}
}
