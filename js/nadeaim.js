/* nadeaim.js: grenade path shown while the grenade button is held. Hold to aim, release to throw.
   The path runs the same nadeStart() and nadeStep() as the real grenade (weapons.js), so change the throw there and this follows. */
const NA={on:false,mesh:null,near:new WeakMap(),land:new THREE.Vector3()};
function nadeHold(){if(state==='play'&&!P.dead&&!P.down&&P.gren>0&&!WHL.open)NA.on=true}
function nadeRelease(){if(!NA.on)return;NA.on=false;throwNade()}
addEventListener('touchcancel',()=>{NA.on=false});
{ const MAXQ=600,pos=new Float32Array(MAXQ*12),col=new Float32Array(MAXQ*16),ix=[];for(let i=0;i<MAXQ;i++){const o=i*4;ix.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('col',new THREE.BufferAttribute(col,4).setUsage(THREE.DynamicDrawUsage));g.setIndex(ix);
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute vec4 col;varying vec4 c;void main(){c=col;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec4 c;void main(){gl_FragColor=c;}'});
  const m=NA.mesh=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=20;m.visible=false;scene.add(m);
  const ghost=mat.clone();ghost.depthTest=false;ghost.uniforms={};ghost.fragmentShader='varying vec4 c;void main(){gl_FragColor=vec4(c.rgb,c.a*.3);}';const m2=new THREE.Mesh(g,ghost);m2.frustumCulled=false;m2.renderOrder=19;m.add(m2); // faint where something is in front
  const V=()=>new THREE.Vector3(),d=V(),s=V(),e=V(),a=V(),b=V(),up=V(),right=V(),INK_=[.07,.07,.12],PAPER=[1,.97,.88],RED=[1,.36,.2];let n=0;
  // one pen stroke: a flat strip from p to q, wide along w
  function quad(p,q,w,h,c,al){if(n>=MAXQ)return;const o=n*12,k=n*16;for(let i=0;i<3;i++){const x='xyz'[i];pos[o+i]=p[x]-w[x]*h;pos[o+3+i]=p[x]+w[x]*h;pos[o+6+i]=q[x]+w[x]*h;pos[o+9+i]=q[x]-w[x]*h}
    for(let i=0;i<4;i++){col[k+i*4]=c[0];col[k+i*4+1]=c[1];col[k+i*4+2]=c[2];col[k+i*4+3]=al}n++}
  const pen=p=>clamp(p.distanceTo(camera.position)*.0075,.007,.14);
  // ink underneath, colour on top
  function stroke(p,q,c,k,al,flat){d.subVectors(q,p);const L=d.length();if(L<1e-4)return;d.divideScalar(L);if(flat)s.set(-d.z,0,d.x);else s.subVectors(p,camera.position).cross(d);if(s.lengthSq()<1e-8)return;s.normalize();
    const w=pen(p)*k,o=w*.75;a.copy(p).addScaledVector(d,-o);b.copy(q).addScaledVector(d,o);quad(a,b,s,w+o,INK_,al);quad(p,q,s,w,c,al)}
  // only pieces of the map close to the next stretch of the path need testing
  function around(p,r){const l=[];for(const o of nadeSolids()){let S=NA.near.get(o);if(!S){o.updateMatrixWorld();if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();S=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);NA.near.set(o,S)}
    const k=r+S.radius;if(S.center.distanceToSquared(p)<k*k)l.push(o)}return l}
  NA.path=()=>{const{p,v}=nadeStart(),pts=[p.clone()],N=Math.round(NADE_FUSE*60),dt=1/60;let hit=-1,near;
    for(let i=0;i<N;i++){if(i%9===0)near=around(p,v.length()*.16+.8);if(nadeStep(p,v,dt,near)&&hit<0)hit=pts.length;pts.push(p.clone())}return{pts,hit}};
  function draw(){n=0;const{pts,hit}=NA.path(),last=pts[pts.length-1];NA.land.copy(last);
    // start the line at the left hand, not in the middle of the view
    right.set(1,0,0).applyQuaternion(camera.quaternion);up.set(0,1,0).applyQuaternion(camera.quaternion);
    const M=Math.min(38,Math.max(10,hit<0?38:hit)),at=i=>{const j=Math.min(pts.length-1,Math.floor(i)),f=Math.max(0,1-i/M),k=f*f;return e.copy(pts[j]).lerp(pts[Math.min(pts.length-1,j+1)],i-j).addScaledVector(right,-.62*k).addScaledVector(up,-.5*k).clone()};
    let run=0,A=at(1),drawn=true,from=A;const DASH=.62,GAP=.34;
    for(let i=1.2;i<pts.length;i+=i<14?.2:.5){const B=at(i),far=hit>=0&&i>hit,scale=clamp(B.distanceTo(camera.position)*.1,.1,1.5)*(far?.55:1);run+=B.distanceTo(A);A=B;
      if(drawn&&run>=DASH*scale){stroke(from,B,PAPER,far?.7:1,far?.75:1);drawn=false;run=0}else if(!drawn&&run>=GAP*scale){drawn=true;run=0;from=B}}
    if(hit>=0&&hit<pts.length-20){const h=pts[hit],w=pen(h)*3.2;for(const j of[-1,1]){a.copy(h).addScaledVector(right,-w).addScaledVector(up,-w*j);b.copy(h).addScaledVector(right,w).addScaledVector(up,w*j);stroke(a.clone(),b.clone(),PAPER,1,1)}}
    // blast ring on the floor (inside it zombies take the full blast), and a cross where it goes off
    const R=PRESET.nade.eKill*MOD.blast,gy=heightAt(last.x,last.z,last.y);
    if(last.y-gy<R){const y=gy+.07,K=26;for(let i=0;i<K;i++){const j=q=>{const t=(i+q)/K*6.2832,r=R*(1+.012*Math.sin(i*2.7+q*2));return new THREE.Vector3(last.x+Math.cos(t)*r,y,last.z+Math.sin(t)*r)};const p=j(0),c1=j(.33),q=j(.66);stroke(p,c1,RED,1.5,1,true);stroke(c1,q,RED,1.5,1,true)}}
    const w=clamp(last.distanceTo(camera.position)*.022,.12,.5);for(const j of[-1,1]){a.copy(last).addScaledVector(right,-w).addScaledVector(up,-w*j);b.copy(last).addScaledVector(right,w*1.05).addScaledVector(up,w*.95*j);stroke(a.clone(),b.clone(),RED,1.7,1)}
    g.setDrawRange(0,n*6);g.attributes.position.needsUpdate=g.attributes.col.needsUpdate=true}
  NA.tick=()=>{if(NA.on&&(!keys.KeyG||P.dead||P.down||P.gren<=0||WHL.open||(state!=='play'&&state!=='paused')||state==='paused'))NA.on=false;m.visible=NA.on&&nadeCd<=0;if(m.visible)draw()};
  const f0=VIS.frame;VIS.frame=function(dt,now){NA.tick();return f0(dt,now)};
}
