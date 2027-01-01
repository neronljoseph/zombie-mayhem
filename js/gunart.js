/* gunart.js: the detailed guns, built in Blender after real ones (the wonder guns keep their own shapes). Each gun is one file in models/ (g-<name>.json, packed numbers as text) with one picture
   (g-<name>.webp, or -fine on Very High). The simple shapes from weapons.js are there from the start: the hands are fitted to them, and they stay if a file can't be loaded.
   A file holds named parts: body, stock (hidden while aiming), far (one light shape for teammates further away) and the moving parts, which go where the simple moving parts were. */
const GART=(()=>{
  const DIR='models/g-',X=WA.X,S=shellMats,near=(a,b)=>a&&b&&a===b,within=(q,...L)=>{for(let o=q;o;o=o.parent)if(L.includes(o))return true;return false};
  const BR=q=>q.material===S.brass||q.material===S.hull||q.material===GM.dotW||q.material===GM.dotG;       // loose rounds and the sight dots stay
  // n file name, at where each moving part hangs, keep simple pieces that stay
  const C={
    0:{n:'pistol',at:u=>({slide:u.slide,mag:u.mag})},
    1:{n:'crossbow',at:()=>({}),keep:(q,u)=>within(q,u.cross.bolt)||q.material===GM.lens||q.material===GM.reticle||q.geometry.type==='TorusGeometry',ads:['turret']},
    2:{n:'smg',at:u=>({mag:u.mag,smgH:X.smgH})},
    3:{n:'rifle',at:u=>({mag:u.mag,arH:X.arH})},
    4:{n:'shotgun',at:u=>({pump:u.pump}),keep:(q,u)=>within(q,u.handShell)},
    5:{n:'magnum',at:u=>({cyl:u.cyl}),keep:q=>within(q,X.rim,X.load)},
    6:{n:'lmg',at:()=>({box:X.box,cov:X.cov,lmH:X.lmH})},
    8:{n:'burst',at:u=>({mag:u.mag,brH:X.brH})},
    9:{n:'sniper',at:u=>({mag:u.mag,bolt:u.bolt}),keep:(q,u)=>u.hair.includes(q)||q.material===GM.lens||q.geometry.type==='TorusGeometry',ads:['body','mag','bolt']},
    10:{n:'dbarrel',at:u=>({hinge:u.hinge}),keep:q=>within(q,...X.dbs,...X.dbr)},
    11:{n:'launcher',at:u=>({cyl:u.cyl}),keep:q=>within(q,X.gl)}};
  const ON={};let fineOn=ULTRA();
  const pic=(i,fine)=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src='models/'+MERGEP('g-'+C[i].n+(fine?'-fine':''))+'.webp?v=c3f673dad6'});
  const file=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()}).then(j=>Uint8Array.from(atob(j.b),c=>c.charCodeAt(0)).buffer);
  function parts(b){const hl=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let o=4+hl;const R={};
    for(const h of H){const G=new THREE.BufferGeometry(),P=new Int16Array(b,o,h.v*3);o+=h.v*6;const U=new Uint16Array(b,o,h.v*2);o+=h.v*4;const I=new Uint16Array(b,o,h.i);o+=h.i*2;const N=new Int8Array(b,o,h.v*3);o+=h.v*3;o=4+hl+((o-4-hl+3)&~3);
      G.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(P,v=>v/40000),3));G.setAttribute('uv',new THREE.BufferAttribute(U,2,true));G.setAttribute('normal',new THREE.BufferAttribute(N,3,true));G.setIndex(new THREE.BufferAttribute(I,1));R[h.n]=G}
    return R}
  async function load(i){if(ON[i])return ON[i].p;const c=C[i],rec=ON[i]={};return rec.p=(async()=>{const[b,im]=await Promise.all([file(DIR+c.n+'.json?v=c3f673dad6'),pic(i,false)]);
      const tx=new THREE.Texture(im);tx.flipY=false;tx.anisotropy=8;tx.needsUpdate=true;rec.tx=tx;const mat=new THREE.MeshStandardMaterial({map:tx,metalness:.12,roughness:.6,emissive:0x0c0d10});
      const g=guns[i],u=g.userData,m=u.model,G=parts(b),out=[];m.traverse(q=>{if(q.isMesh&&!BR(q)&&!within(q,...m.children.filter(k=>k.userData.hand))&&!q.geometry.attributes.color&&!(c.keep&&c.keep(q,u)))out.push(q)});for(const q of out)q.parent.remove(q);
      const at=c.at(u),M={};for(const n in G){const q=new THREE.Mesh(G[n],mat);q.name=n;M[n]=q;(at[n]||m).add(q);if(n==='far')q.visible=false}
      if(G.far&&LEN[i]){const[k,z]=LEN[i],p=G.far.attributes.position;for(let j=0;j<p.count;j++)if(p.getZ(j)>z)p.setZ(j,z+(p.getZ(j)-z)*k)}
      if(u.hideAds){u.hideAds.length=0;for(const n of c.ads)u.hideAds.push(M[n]);if(i===9)for(const q of m.children)if(q.material===GM.lens)u.hideAds.push(q)}
      u.stock=M.stock||null;rec.mesh=M;for(const r of rps.values())if(r.hu){r.hu.w=-1;r.hu.carried=null}      // teammates holding the simple one get the new one
      if(i===cw||upg[i])tintGun(i);if(fineOn)sharp(i);return rec})().catch(e=>{console.warn('gun',c.n,e.message);delete ON[i]})}
  // Very High: the same picture at twice the size
  function sharp(i){const r=ON[i];if(!r||!r.tx)return;pic(i,fineOn).then(im=>{r.tx.dispose();r.tx.image=im;r.tx.needsUpdate=true}).catch(()=>{})}
  function fine(on){if(on===fineOn)return;fineOn=on;for(const i in ON)sharp(+i)}
  // a copy in a teammate's hands or on their back: the stock shows, and from 6 m on the light shape stands in for the parts
  const BACK={3:-.055},LEN={9:[.55,.2],4:[.7,.2],6:[.35,.158],11:[.6,.11],2:[.8,.12]};      // moved forward, or shorter from a point on: it has to fit under the arm
  function third(m,i){if(!ON[i]||!ON[i].mesh)return;const near=[];let far=null;m.traverse(o=>{if(!o.isMesh||!ON[i].mesh[o.name])return;if(o.name==='far')far=o;else{near.push(o);o.visible=true;if(o.name==='stock'){const[k,z]=LEN[i]||[1,0];o.scale.z=k;o.position.z=(BACK[i]||0)+(1-k)*z}}});if(far)m.userData.lod={near,far,on:false}}
  function dist(g,d){for(const c of g.children){const m=c.userData.lod?c:c.children[0],L=m&&m.userData.lod;if(!L)continue;const on=d>(L.on?5.5:6);if(on!==L.on){L.on=on;L.far.visible=on;for(const q of L.near)q.visible=!on}}}
  // the stock would fill the screen with the eye right behind it
  const f0=VIS.frame;VIS.frame=function(...a){const s=gun&&gun.userData.stock;if(s)s.visible=adsK<.25;return f0.apply(this,a)};
  // the guns on the wall buys: each one baked into a single still piece (one draw), shared by every board that sells it
  const WALLG={};
  function bake(i){const r=ON[i],g=guns[i],m=g.userData.model;g.updateMatrixWorld(true);const inv=m.matrixWorld.clone().invert(),turn=new THREE.Matrix4().makeRotationY(-Math.PI/2),T=new THREE.Matrix4(),N=new THREE.Matrix3(),v=new THREE.Vector3(),P=[],Nn=[],U=[],I=[];
    for(const n in r.mesh){if(n==='far')continue;const q=r.mesh[n],G=q.geometry,p=G.attributes.position,no=G.attributes.normal,uv=G.attributes.uv,o=P.length/3;T.multiplyMatrices(inv,q.matrixWorld).premultiply(turn);N.getNormalMatrix(T);
      for(let k=0;k<p.count;k++){v.set(p.array[k*3],p.array[k*3+1],p.array[k*3+2]).applyMatrix4(T);P.push(v.x,v.y,v.z);v.set(no.array[k*3],no.array[k*3+1],no.array[k*3+2]).applyMatrix3(N).normalize();Nn.push(v.x,v.y,v.z);U.push(uv.array[k*2]/65535,uv.array[k*2+1]/65535)}
      for(const k of G.index.array)I.push(k+o)}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);
    if(i===1)G.rotateX(1.15); // the crossbow hangs nearly flat, so its bow doesn't stick far out of the wall
    G.computeBoundingBox();const b=G.boundingBox,s=new THREE.Vector3();b.getSize(s);const c=new THREE.Vector3();b.getCenter(c);G.translate(-c.x,-c.y,-b.min.z);const k=Math.min(i===0?2.3:1.5,1.3/s.x,.52/s.y);G.scale(k,k,k);G.computeBoundingSphere();
    return{G,size:[s.x,s.y,s.z,k,I.length/3],mat:new THREE.MeshStandardMaterial({map:r.tx,metalness:.12,roughness:.6,emissive:0xffffff,emissiveMap:r.tx,emissiveIntensity:.35})}}
  function wall(i,holder,ready){if(!C[i])return;load(i).then(()=>{if(!ON[i]||!ON[i].mesh)return;const w=WALLG[i]||(WALLG[i]=bake(i)),q=new THREE.Mesh(w.G,w.mat);q.name='wallgun';q.position.set(0,.15,.02);holder.add(q);ready()}).catch(e=>console.warn('wall gun',i,e.message))}
  const all=(async()=>{await load(0);for(const i in C)await load(+i)})();
  window.GUNFINE=fine;
  return{C,ON,load,fine,all,third,dist,wall,WALLG,baked:i=>ON[i]&&ON[i].mesh?WALLG[i]||(WALLG[i]=bake(i)):null}})();
