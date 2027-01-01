/* start.js: merge still map pieces, then start the game. Always loads last. */
/* ---------- [Z33] MERGE map pieces: the still pieces of the map are baked into a few big meshes, so a frame needs far fewer draw calls.
   Plain colours move into vertex colours. Pieces are grouped by look and by 24 m block, so blocks out of view are still skipped.
   The original meshes leave the scene but stay in shootables, so bullets, boards and sight checks work as before. ---------- */
/* [V36] one mesh from a list of pieces with the same look. inv: matrix into the group the pieces live in (debris), nothing for the map itself */
function buildMerged(q,to,inv){
  let n=0,ni=0;const N3=new THREE.Matrix3(),M4=new THREE.Matrix4(),v=new THREE.Vector3();for(const m of q.l){const g=m.geometry;n+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const line=q.m.isLineSegments,pos=new Float32Array(n*3),nor=line?null:new Float32Array(n*3),uv=q.a.map?new Float32Array(n*2):null,col=new Uint8Array(n*3),ix=n>65535?new Uint32Array(ni):new Uint16Array(ni);let o=0,k=0;
  for(const m of q.l){const g=m.geometry,P0=g.attributes.position,N0=g.attributes.normal,U0=g.attributes.uv,I=g.index,cnt=I?I.count:P0.count;M4.copy(m.matrixWorld);if(inv)M4.premultiply(inv);const flip=!line&&M4.determinant()<0,C=m.material.color,r=Math.round(C.r*255),gr=Math.round(C.g*255),bl=Math.round(C.b*255);N3.getNormalMatrix(M4);
    for(let i=0;i<cnt;i++){const j=flip?i-i%3+(2-i%3):i;ix[k++]=o+(I?I.getX(j):j)}
    for(let j=0;j<P0.count;j++,o++){v.fromBufferAttribute(P0,j).applyMatrix4(M4);pos[o*3]=v.x;pos[o*3+1]=v.y;pos[o*3+2]=v.z;
      if(nor&&N0){v.fromBufferAttribute(N0,j).applyMatrix3(N3).normalize();nor[o*3]=v.x;nor[o*3+1]=v.y;nor[o*3+2]=v.z}
      if(uv&&U0){uv[o*2]=U0.getX(j);uv[o*2+1]=U0.getY(j)}
      col[o*3]=r;col[o*3+1]=gr;col[o*3+2]=bl}}
  const G0=new THREE.BufferGeometry();G0.setAttribute('position',new THREE.BufferAttribute(pos,3));if(nor)G0.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)G0.setAttribute('uv',new THREE.BufferAttribute(uv,2));G0.setAttribute('color',new THREE.BufferAttribute(col,3,true));G0.setIndex(new THREE.BufferAttribute(ix,1));
  const mk=(q.a.type+(q.a.map?q.a.map.uuid:'')+q.a.side+q.a.fog+q.a.flatShading+(q.a.emissive?q.a.emissive.getHex():'')+(q.a.defines?Object.keys(q.a.defines).join():''));let mat=mergeWorld.m.get(mk);
  if(!mat){mat=q.a.clone();if(q.a.defines)mat.defines={...q.a.defines};mat.vertexColors=true;mat.color.setHex(0xffffff);mergeWorld.m.set(mk,mat)}
  const M=line?new THREE.LineSegments(G0,mat):new THREE.Mesh(G0,mat),cs=q.m.castShadow,rs=q.m.receiveShadow;to.add(M);M.castShadow=cs;M.receiveShadow=rs;M.matrixAutoUpdate=false;
  if(!inv){M.userData.merged=true;M.userData.tag=q.tg;q.M=M}return M}
/* [V36] one plain depth mesh per block. It is drawn first, so walls hide what is behind them before any of it is painted, and it throws the shadows of its whole block in one go */
function mapDepth(L){
  const B=new Map();for(const q of L){const M=q.M,a=M.material;if(!M.isMesh||!a.depthWrite||!a.depthTest)continue;const k=[a.side,M.castShadow,q.k].join('|');let b=B.get(k);if(!b)B.set(k,b={l:[],side:a.side,cs:M.castShadow,tg:q.tg});b.l.push(M)}
  const mats={};for(const b of B.values()){let n=0,ni=0;for(const M of b.l){n+=M.geometry.attributes.position.count;ni+=M.geometry.index.count}
    const pos=new Float32Array(n*3),ix=n>65535?new Uint32Array(ni):new Uint16Array(ni);let o=0,k=0;for(const M of b.l){const P0=M.geometry.attributes.position,I=M.geometry.index.array;pos.set(P0.array,o*3);for(let i=0;i<I.length;i++)ix[k++]=I[i]+o;o+=P0.count;M.castShadow=false}
    // big blocks are cut into 12 m squares (the corners are shared, only the lists differ), so parts out of view are skipped
    const C=new Map(),T=ix.length/3;for(let t=0;t<T;t++){const a=ix[t*3]*3,c=ix[t*3+1]*3,d=ix[t*3+2]*3,key=T<12000?0:Math.floor((pos[a]+pos[c]+pos[d])/36)+','+Math.floor((pos[a+2]+pos[c+2]+pos[d+2])/36);let l=C.get(key);if(!l)C.set(key,l=[]);l.push(ix[t*3],ix[t*3+1],ix[t*3+2])}
    const m=mats[b.side]||(mats[b.side]=new THREE.MeshBasicMaterial({colorWrite:false,side:b.side,fog:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4})),PA=new THREE.BufferAttribute(pos,3),v=new THREE.Vector3();
    for(const l of C.values()){const g=new THREE.BufferGeometry(),bb=new THREE.Box3();g.setAttribute('position',PA);g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(l):new Uint16Array(l),1));for(const i of l)bb.expandByPoint(v.set(pos[i*3],pos[i*3+1],pos[i*3+2]));g.boundingBox=bb;g.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());
      const D=new THREE.Mesh(g,m);scene.add(D);D.castShadow=b.cs;D.receiveShadow=false;D.renderOrder=-90;D.matrixAutoUpdate=false;D.raycast=()=>{};D.userData.merged=true;D.userData.tag=b.tg}}}
/* [V36] the planks of a debris pile never move on their own: one mesh per look instead of one per plank and outline */
function mergePile(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),G=new Map(),out=[];
  g.traverse(m=>{const a=m.material;if(!(m.isMesh||m.isLineSegments)||Array.isArray(a)||a.transparent||a.alphaTest||a.polygonOffset||a.vertexColors||m.children.some(c=>!c.isMesh&&!c.isLineSegments))return;
    const k=[a.type,a.map?a.map.uuid:'',a.side,a.fog,a.flatShading,a.defines?Object.keys(a.defines).join():'',m.castShadow,m.receiveShadow].join('|');let q=G.get(k);if(!q)G.set(k,q={a,m,l:[]});q.l.push(m);out.push(m)});
  for(const m of out)if(m.children.some(c=>!out.includes(c)))return;
  for(const q of G.values())buildMerged(q,g,inv);for(const m of out)if(m.parent)m.parent.remove(m)}
function mergeWorld(){
  for(const m of[poolM,dimPoolM,greenPoolM,streetPoolM])if(!m.opacity)m.visible=false;   // old light pools: fully see-through since the new look
  scene.updateMatrixWorld(true);const skip=new Set([camera,sun]),groups=new Map(),used=[],c=new THREE.Vector3();
  const keep=o=>o&&skip.add(o);for(const b of barrels)keep(b.m);for(const e of enemies.concat(menuZ))keep(e.g);for(const z of zObjs)keep(z.grp);for(const b of BARS)b.planks.forEach(keep);for(const c0 of clouds)keep(c0);
  const plain=m=>{const a=m.material;return a&&!Array.isArray(a)&&a.visible&&!a.transparent&&!a.alphaTest&&!a.polygonOffset&&!a.vertexColors&&!m.renderOrder&&m.layers.mask===1&&m.geometry.isBufferGeometry&&!m.isInstancedMesh&&!m.isSkinnedMesh&&
    ((m.isMesh&&(a.isMeshToonMaterial||a.isMeshBasicMaterial))||(m.isLineSegments&&a.isLineBasicMaterial))&&m.geometry.attributes.position};
  const still=o=>{if(skip.has(o)||!o.visible||o.isLight||o.isSprite||o.isPoints)return false;if((o.isMesh||o.isLine)&&!plain(o))return false;return o.children.every(still)};
  for(const top of scene.children.slice()){
    if(!(top.isMesh||top.isGroup||top.isLine)||!still(top))continue;used.push(top);
    top.traverse(m=>{if(!m.isMesh&&!m.isLineSegments)return;const a=m.material,g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld);
      const tg=SCHOOL?SCHOOL.tag(top,c):null,k=[a.type,a.map?a.map.uuid:'',a.side,a.fog,a.flatShading,a.emissive?a.emissive.getHex():'',a.gradientMap?a.gradientMap.uuid:'',a.defines?Object.keys(a.defines).join():'',a.depthWrite,a.toneMapped,m.castShadow,m.receiveShadow,...(tg===null?[Math.floor(c.x/24),Math.floor(c.z/24),c.y<-.3?0:c.y<4.8?1:2]:[tg])].join('|');
      let q=groups.get(k);if(!q)groups.set(k,q={a,m,l:[],tg,k:tg===null?[Math.floor(c.x/24),Math.floor(c.z/24),c.y<-.3?0:c.y<4.8?1:2].join():tg});q.l.push(m)})}
  for(const q of groups.values())buildMerged(q,scene);
  mapDepth([...groups.values()]);
  for(const t of used){t.traverse(o=>{o.matrixAutoUpdate=false});scene.remove(t)}
  return[used.length,groups.size]}
mergeWorld.m=new Map();mergeWorld();
/* the new zombie bodies arrive after the files do: keep the start screen covered until they are on, so the older shapes never flash by.
   A slow or failed download lifts the cover too, after 20 s at most */
{const c=document.createElement('div');c.id='boot';c.textContent='Loading…';
  c.style.cssText="position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;background:#efe6d2;color:#1b1b22;font:700 28px 'Fredoka',sans-serif";
  document.body.appendChild(c);const lift=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>c.remove()));
  Promise.race([ZR.done,new Promise(r=>setTimeout(r,20000))]).then(lift,lift)}
/* [V38] no first-time stops in the middle of a round: pictures go to the graphics card one by one while the menu is up, and the first frame of a game draws every zombie, gun and effect once, out of sight,
   so no shader, picture or shape is left to prepare later. Pictures that arrive late (Very High) are still sent one at a time */
const WARM=(()=>{const sent=new WeakMap();let busy=false,next=0,key='';const tiny=new THREE.WebGLRenderTarget(8,8);
  const due=t=>t&&t.image&&t.image.width&&t.version>0&&sent.get(t)!==t.version;
  function feed(now){if(busy||now<next)return;const L=ZR.ready?ZR.all().map(m=>m.tex):[];for(const i in GART.ON)L.push(GART.ON[i].tx);
    const t=L.find(due);if(!t){next=now+400;return}busy=true;const v=t.version,go=()=>{busy=false;next=performance.now()+(state==='play'?800:90);if(t.version!==v)return;sent.set(t,v);renderer.initTexture(t)};
    t.image.decode?t.image.decode().then(go,go):go()}
  // three.js throws a shader away with the last object using it, so the last zombie of a round took its shader along and the next round built it again
  const kept=new WeakSet();let held=0;function hold(){const L=renderer.info.programs;if(L.length===held)return;held=L.length;for(const p of L)if(!kept.has(p)){kept.add(p);p.usedTimes++}}
  function sweep(){const G=ZR.sample(),cull=[],hid=[],lit=o=>{let l=false;o.traverse(q=>{l=l||q.isLight});return l};G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(1,0,0)]),new THREE.LineBasicMaterial({color:0xff2020,transparent:true})));scene.add(G);camera.getWorldPosition(G.position);G.scale.setScalar(1e-3);
    scene.traverse(o=>{if(!o.visible&&!o.isLight&&!lit(o)){hid.push(o);o.visible=true}if(o.frustumCulled&&(o.isMesh||o.isSprite||o.isLine||o.isPoints)){cull.push(o);o.frustumCulled=false}});
    const t=renderer.getRenderTarget();torch.shadow.needsUpdate=true;if(torch.shadow.map===null)torch.shadow.autoUpdate=true;try{renderer.setRenderTarget(tiny);renderer.render(scene,camera);VIS.warm(tiny);for(const k in FX.T)if(FX.T[k]&&FX.T[k].isTexture)renderer.initTexture(FX.T[k])}catch(e){console.warn('warm-up',e)}renderer.setRenderTarget(t);hold();
    for(const o of hid)o.visible=false;for(const o of cull)o.frustumCulled=true;scene.remove(G);const S=new Set(),M=new Set();G.traverse(o=>{if(o.skeleton)S.add(o.skeleton);if(o.material&&o.material!==ZR.ink)M.add(o.material)});S.forEach(s=>s.dispose());M.forEach(m=>m.dispose())}
  const f0=VIS.frame;VIS.frame=function(dt,now){if(state==='menu'||state==='play')feed(performance.now());const r=f0.apply(this,arguments);hold();
    if(state==='play'&&ZR.ready&&key!==SET.q+VIS.tier){key=SET.q+VIS.tier;sweep()}return r};
  return{feed,sweep}})();
hud();screen('menu','Zombie Mayhem','');requestAnimationFrame(loop);markLoaded();
