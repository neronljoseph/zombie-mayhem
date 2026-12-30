/* start.js: merge still map pieces, then start the game. Always loads last. */
/* ---------- [Z33] MERGE map pieces: the still pieces of the map are baked into a few big meshes, so a frame needs far fewer draw calls.
   Plain colours move into vertex colours. Pieces are grouped by look and by 24 m block, so blocks out of view are still skipped.
   The original meshes leave the scene but stay in shootables, so bullets, boards and sight checks work as before. ---------- */
function mergeWorld(){
  for(const m of[poolM,dimPoolM,greenPoolM,streetPoolM])if(!m.opacity)m.visible=false;   // old light pools: fully see-through since the new look
  scene.updateMatrixWorld(true);const skip=new Set([camera,sun]),groups=new Map(),used=[],N3=new THREE.Matrix3(),v=new THREE.Vector3(),c=new THREE.Vector3();
  const keep=o=>o&&skip.add(o);for(const b of barrels)keep(b.m);for(const e of enemies.concat(menuZ))keep(e.g);for(const z of zObjs)keep(z.grp);for(const b of BARS)b.planks.forEach(keep);for(const c0 of clouds)keep(c0);
  const plain=m=>{const a=m.material;return a&&!Array.isArray(a)&&a.visible&&!a.transparent&&!a.alphaTest&&!a.polygonOffset&&!a.vertexColors&&!m.renderOrder&&m.layers.mask===1&&m.geometry.isBufferGeometry&&!m.isInstancedMesh&&!m.isSkinnedMesh&&
    ((m.isMesh&&(a.isMeshToonMaterial||a.isMeshBasicMaterial))||(m.isLineSegments&&a.isLineBasicMaterial))&&m.geometry.attributes.position};
  const still=o=>{if(skip.has(o)||!o.visible||o.isLight||o.isSprite||o.isPoints)return false;if((o.isMesh||o.isLine)&&!plain(o))return false;return o.children.every(still)};
  for(const top of scene.children.slice()){
    if(!(top.isMesh||top.isGroup||top.isLine)||!still(top))continue;used.push(top);
    top.traverse(m=>{if(!m.isMesh&&!m.isLineSegments)return;const a=m.material,g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld);
      const tg=SCHOOL?SCHOOL.tag(top,c):null,k=[a.type,a.map?a.map.uuid:'',a.side,a.fog,a.flatShading,a.emissive?a.emissive.getHex():'',a.gradientMap?a.gradientMap.uuid:'',a.defines?Object.keys(a.defines).join():'',a.depthWrite,a.toneMapped,m.castShadow,m.receiveShadow,...(tg===null?[Math.floor(c.x/24),Math.floor(c.z/24),c.y<-.3?0:c.y<4.8?1:2]:[tg])].join('|');
      let q=groups.get(k);if(!q)groups.set(k,q={a,m,l:[],n:0,tg});const idx=g.index,n=idx?idx.count:g.attributes.position.count;q.l.push(m);q.n+=n})}
  for(const q of groups.values()){
    const n=q.n,pos=new Float32Array(n*3),line=q.m.isLineSegments,nor=line?null:new Float32Array(n*3),uv=q.a.map?new Float32Array(n*2):null,col=new Uint8Array(n*3);let o=0;
    for(const m of q.l){const g=m.geometry,P0=g.attributes.position,N0=g.attributes.normal,U0=g.attributes.uv,ix=g.index,cnt=ix?ix.count:P0.count,flip=!line&&m.matrixWorld.determinant()<0,C=m.material.color;N3.getNormalMatrix(m.matrixWorld);
      for(let i=0;i<cnt;i++){let j=flip?i-i%3+(2-i%3):i;if(ix)j=ix.getX(j);v.fromBufferAttribute(P0,j).applyMatrix4(m.matrixWorld);pos[o*3]=v.x;pos[o*3+1]=v.y;pos[o*3+2]=v.z;
        if(nor&&N0){v.fromBufferAttribute(N0,j).applyMatrix3(N3).normalize();nor[o*3]=v.x;nor[o*3+1]=v.y;nor[o*3+2]=v.z}
        if(uv&&U0){uv[o*2]=U0.getX(j);uv[o*2+1]=U0.getY(j)}
        col[o*3]=Math.round(C.r*255);col[o*3+1]=Math.round(C.g*255);col[o*3+2]=Math.round(C.b*255);o++}}
    const G0=new THREE.BufferGeometry();G0.setAttribute('position',new THREE.BufferAttribute(pos,3));if(nor)G0.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)G0.setAttribute('uv',new THREE.BufferAttribute(uv,2));G0.setAttribute('color',new THREE.BufferAttribute(col,3,true));
    const mk=(q.a.type+(q.a.map?q.a.map.uuid:'')+q.a.side+q.a.fog+q.a.flatShading+(q.a.emissive?q.a.emissive.getHex():'')+(q.a.defines?Object.keys(q.a.defines).join():''));let mat=mergeWorld.m.get(mk);
    if(!mat){mat=q.a.clone();if(q.a.defines)mat.defines={...q.a.defines};mat.vertexColors=true;mat.color.setHex(0xffffff);mergeWorld.m.set(mk,mat)}
    const M=line?new THREE.LineSegments(G0,mat):new THREE.Mesh(G0,mat);const cs=q.m.castShadow,rs=q.m.receiveShadow;scene.add(M);M.castShadow=cs;M.receiveShadow=rs;M.matrixAutoUpdate=false;M.userData.merged=true;M.userData.tag=q.tg}
  for(const t of used){t.traverse(o=>{o.matrixAutoUpdate=false});scene.remove(t)}
  return[used.length,groups.size]}
mergeWorld.m=new Map();mergeWorld();
/* the new zombie bodies arrive after the files do: keep the start screen covered until they are on, so the older shapes never flash by.
   A slow or failed download lifts the cover too, after 20 s at most */
{const c=document.createElement('div');c.id='boot';c.textContent='Loading…';
  c.style.cssText="position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;background:#efe6d2;color:#1b1b22;font:700 28px 'Fredoka',sans-serif";
  document.body.appendChild(c);const lift=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>c.remove()));
  Promise.race([ZR.done,new Promise(r=>setTimeout(r,20000))]).then(lift,lift)}
hud();screen('menu','Zombie Mayhem','');requestAnimationFrame(loop);markLoaded();
