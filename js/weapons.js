/* weapons.js: player object P, WEAPONS lineup, gun models, weapon wheel, shooting, board hammering, grenades, melee. */
/* ---------- player + gun ---------- */
const P={k:0,deaths:0,down:false,dead:false,x:-4,z:16,y:0,vy:0,gren:2,crouch:0,slideT:0,air:false,land:0,roll:0,sprintK:0,vx:0,vz:0,hp:100,yaw:0,pitch:0,bob:0};
// [W2] damage. dmg: per bullet or pellet. Headshots: hk = one kills any regular zombie; hx = otherwise dmg x hx.
// mega = headshots a mega zombie takes (grows from round 11); megaHit = share of a mega's health for a full hit up close.
const WEAPONS=[
 {name:'Pistol',snd:'pistol',mag:12,rate:.2,auto:false,dmg:1.5,hx:5,mega:9,reload:1.0,spread:0,kick:1,f:900,adsFov:58},
 {name:'Crossbow',mag:1,rate:.3,auto:false,dmg:14,hk:1,megaHit:1,reload:1.15,spread:0,kick:1.6,f:200,proj:true,adsFov:50},
 {name:'SMG',snd:'smg',mag:30,rate:.075,auto:true,dmg:1.4,hx:5.5,mega:8,reload:1.4,spread:.03,kick:.5,f:1200,adsFov:56},
 {name:'Assault Rifle',snd:'rifle',mag:30,rate:.11,auto:true,dmg:2.4,hk:1,mega:6,reload:1.8,spread:.012,kick:.8,f:650,adsFov:46},
 {name:'Shotgun',snd:'shotgun',mag:6,rate:.85,auto:false,dmg:1.5,hk:1,megaHit:.5,reload:.5,spread:.075,kick:2.4,f:140,adsFov:62,pellets:8,shells:true}, // [Z7] all modes since [Z12]
 {name:'Magnum',snd:'magnum',mag:6,rate:.42,auto:false,dmg:7,hk:1,mega:4,reload:1.7,spread:0,kick:2.2,f:300,adsFov:52}, // [Z23] mystery box guns
 {name:'LMG',snd:'lmg',mag:100,rate:.095,auto:true,dmg:2.5,hk:1,mega:6,reload:3.4,spread:.022,kick:.75,f:500,adsFov:54},
 {name:'Zapper',mag:20,rate:.28,auto:false,dmg:5,reload:2,spread:0,kick:1.2,f:200,adsFov:58,plasma:true,wipe:true},
 {name:'Burst Rifle',snd:'burst',mag:24,rate:.3,auto:false,dmg:2.8,hk:1,mega:6,reload:1.6,spread:.008,kick:.7,f:700,adsFov:46,burst:3,gap:.06}, // [Z30]
 {name:'Sniper Rifle',snd:'sniper',mag:5,rate:1.15,auto:false,dmg:18,hk:1,mega:1,reload:2.5,spread:.07,kick:2.6,f:300,adsFov:22,pierce:5,bolt:true},
 {name:'Double Barrel',snd:'dbarrel',mag:2,rate:.24,auto:false,dmg:1.9,hk:1,megaHit:.5,reload:1.7,spread:.095,kick:3,f:140,adsFov:62,pellets:12,cone:.1,fix:true},
 {name:'Grenade Launcher',snd:'launcher',mag:6,rate:.6,auto:false,dmg:8,hk:1,reload:3,spread:0,kick:1.8,f:200,adsFov:56,launch:true},
 {name:'Storm Coil',snd:'zap',mag:3,rate:.8,auto:false,dmg:40,reload:2.6,spread:0,kick:1.6,f:200,adsFov:54,plasma:true,won:.45}, // [W8] wonder guns: mystery box only, Zombies only (arsenal.js)
 {name:'Gale Cannon',snd:'zap',mag:2,rate:.95,auto:false,dmg:40,reload:2.8,spread:0,kick:3,f:200,adsFov:60,plasma:true,won:.35}
];
const crossEl=$('cross'),barsEl=$('bars');let crossGap=-1,crossOp=-1;
let adsHeld=false,adsK=0,cw=0,swapT=0,firePrev=false,ammoW=WEAPONS.map(w=>w.mag);
const flashMat=new THREE.MeshBasicMaterial({color:0xfff176});
function mk(w,h,d,col,x,y,z,par,t=.08){const q=outlined(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),toon(col)),t);q.position.set(x,y,z);par.add(q);return q}
function cyl(r1,r2,len,col,x,y,z,par){const q=outlined(new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,10),toon(col)),.1);q.rotation.x=Math.PI/2;q.position.set(x,y,z);par.add(q);return q}
function gunBase(mz,fr,base){
  const g=new THREE.Group(),mu=new THREE.Object3D();mu.position.set(mz[0],mz[1],mz[2]);
  const fl=new THREE.Mesh(new THREE.SphereGeometry(fr,8,6),flashMat);fl.position.copy(mu.position);fl.visible=false;
  g.add(mu,fl);g.userData={muzzle:mu,flash:fl,base};return g;
}
const guns=[];
/* ---------- [Z6] realistic viewmodel weapons: extruded side profiles, PBR metal/polymer, working sights ---------- */
const GM={
  slide:new THREE.MeshStandardMaterial({color:0x4a4e57,metalness:.35,roughness:.42,emissive:0x101114}),
  metal:new THREE.MeshStandardMaterial({color:0x50545c,metalness:.35,roughness:.48,emissive:0x101114}),
  dark:new THREE.MeshStandardMaterial({color:0x2c2e33,metalness:.3,roughness:.55,emissive:0x0b0c0e}),
  poly:new THREE.MeshStandardMaterial({color:0x34373d,metalness:0,roughness:.78,emissive:0x0d0e10}),
  tan:new THREE.MeshStandardMaterial({color:0xa48c5f,metalness:0,roughness:.8,emissive:0x1a150c}),
  steel:new THREE.MeshStandardMaterial({color:0xaab0b8,metalness:.45,roughness:.3,emissive:0x141518}),
  carbon:new THREE.MeshStandardMaterial({color:0x26282c,metalness:.2,roughness:.5,emissive:0x0b0c0e}),
  red:new THREE.MeshStandardMaterial({color:0xd63a3a,metalness:.1,roughness:.5,emissive:0x2a0606}),
  bore:new THREE.MeshBasicMaterial({color:0x040404}),
  dotW:new THREE.MeshBasicMaterial({color:0xeefee0,fog:false}),
  dotG:new THREE.MeshBasicMaterial({color:0x7dff6a,fog:false}),
  reticle:new THREE.MeshBasicMaterial({color:0xff2b2b,fog:false}),
  scope:new THREE.MeshStandardMaterial({color:0x2c2e33,metalness:.3,roughness:.5,emissive:0x0b0c0e}),
  lens:new THREE.MeshStandardMaterial({color:0x3a6f8f,metalness:.9,roughness:.08,transparent:true,opacity:.06,depthWrite:false})};
// side profile [[z,y],...] (z forward = negative) extruded across x by w; optional holes
function prof(pts,w,m,par,x=0,holes){
  const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(-p[0],p[1]):sh.moveTo(-p[0],p[1]));
  for(const h of holes||[]){const pa=new THREE.Path();h.forEach((p,i)=>i?pa.lineTo(-p[0],p[1]):pa.moveTo(-p[0],p[1]));sh.holes.push(pa)}
  const bv=Math.min(w*.12,.0018),g=new THREE.ExtrudeGeometry(sh,{depth:w-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:1,curveSegments:6});
  g.translate(0,0,-(w-2*bv)/2);g.rotateY(Math.PI/2);const q=new THREE.Mesh(g,m);q.position.x=x;par.add(q);return q;
}
const shellMats={hull:new THREE.MeshStandardMaterial({color:0xb3261e,metalness:.05,roughness:.55,emissive:0x1c0403}),brass:new THREE.MeshStandardMaterial({color:0xc9a245,metalness:.6,roughness:.35,emissive:0x1a1406})};
function shellMesh(){const g=new THREE.Group();
  const h=new THREE.Mesh(new THREE.CylinderGeometry(.0095,.0095,.056,12),shellMats.hull);h.rotation.x=Math.PI/2;
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.0101,.0101,.013,12),shellMats.brass);b.rotation.x=Math.PI/2;b.position.z=.034;g.add(h,b);return g}
function gbox(w,h,d,m,x,y,z,par,rx=0,ry=0,rz=0){const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);par.add(q);return q}
function gcyl(r1,r2,z0,z1,m,x,y,par,seg=14,open=false){const q=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,Math.abs(z1-z0),seg,1,open),m);q.rotation.x=Math.PI/2;q.position.set(x,y,(z0+z1)/2);par.add(q);return q}
function bore(r,z,y,par){const q=new THREE.Mesh(new THREE.CircleGeometry(r,12),GM.bore);q.rotation.y=Math.PI;q.position.set(0,y,z-.0005);par.add(q)}
function prail(z0,z1,y,w,par,step=.0095){gbox(w,.005,Math.abs(z1-z0),GM.dark,0,y,(z0+z1)/2,par);for(let z=Math.min(z0,z1)+.004;z<Math.max(z0,z1);z+=step)gbox(w+.002,.0035,.0048,GM.dark,0,y+.004,z,par)}
// gun group: inner model in real metres scaled by S; muzzle/flash/base/ads in camera space
function realGun(S,muz,fr,base,ads){
  const g=new THREE.Group(),m=new THREE.Group();m.scale.setScalar(S);g.add(m);
  const mu=new THREE.Object3D();mu.position.set(muz[0]*S,muz[1]*S,muz[2]*S);
  const fl=new THREE.Mesh(new THREE.SphereGeometry(fr,8,6),flashMat);fl.position.copy(mu.position);fl.visible=false;
  g.add(mu,fl);g.userData={muzzle:mu,flash:fl,base,ads,model:m};return[g,m];
}
{ // pistol: polymer-frame striker pistol
  const[g,m]=realGun(2.4,[0,.009,-.094],.09,[.3,-.25,-.62],[0,-.0735,-.8]);
  const sl=new THREE.Group();m.add(sl);
  prof([[.095,-.006],[.095,.019],[.089,.024],[-.084,.024],[-.091,.017],[-.091,-.006]],.026,GM.slide,sl);
  for(let i=0;i<7;i++)for(const sx of[-1,1])gbox(.0012,.02,.0022,GM.dark,sx*.0131,.009,.062+i*.0042,sl);   // rear serrations
  gbox(.013,.003,.032,GM.dark,.004,.0235,.012,sl);                                                            // ejection port
  gcyl(.0068,.0068,-.091,-.094,GM.steel,0,.009,sl);bore(.0042,-.0942,.009,sl);
  gbox(.0042,.0065,.004,GM.dark,0,.0272,-.082,sl);gbox(.0012,.0012,.0005,GM.dotW,0,.0285,-.0798,sl);       // front sight + dot
  for(const sx of[-1,1]){gbox(.0075,.0065,.0055,GM.dark,sx*.0068,.0272,.086,sl);gbox(.0012,.0012,.0005,GM.dotW,sx*.0055,.0285,.0832,sl)}
  g.userData.slide=sl;g.userData.slideZ=0;
  prof([[.079,-.006],[-.088,-.006],[-.088,-.021],[.079,-.021]],.024,GM.poly,m);                              // frame / dust cover
  for(let z=-.082;z<-.05;z+=.009)gbox(.025,.003,.004,GM.poly,0,-.0225,z,m);                                 // accessory rail
  prof([[.09,-.015],[.079,-.022],[.103,-.121],[.1,-.129],[.045,-.131],[.041,-.123],[.013,-.03],[.016,-.021]],.029,GM.poly,m); // grip
  for(let i=0;i<5;i++)for(const sx of[-1,1])gbox(.0008,.012,.01,GM.dark,sx*.0146,-.05-i*.016,.05+i*.0045,m,-.38); // grip texture
  prof([[.016,-.021],[-.03,-.021],[-.035,-.03],[-.03,-.05],[.004,-.05],[.014,-.036]],.012,GM.poly,m,0,[[[.008,-.027],[-.025,-.027],[-.025,-.044],[.0,-.044]]]);
  gbox(.0055,.018,.005,GM.dark,0,-.033,-.007,m,.25);                                                         // trigger
  const mg=new THREE.Group();m.add(mg);
  gbox(.021,.1,.03,GM.dark,0,-.075,.07,mg,-.38);gbox(.031,.009,.057,GM.poly,0,-.128,.073,mg,-.05);              // mag + base plate
  g.userData.mag=mg;guns.push(g);
}
{ // crossbow: compound crossbow with split limbs, cams and a scope
  const[g,m]=realGun(1.5,[0,.018,-.4],.08,[.28,-.26,-.6],[0,-.093,-.22]);
  prof([[.08,.013],[-.42,.013],[-.42,-.013],[.08,-.013]],.03,GM.metal,m);                                    // barrel / rail
  gbox(.006,.002,.48,GM.dark,0,.0135,-.17,m);                                                               // flight groove
  prof([[.05,-.013],[.085,-.013],[.112,-.112],[.083,-.117],[.061,-.032]],.03,GM.poly,m);                      // pistol grip
  prof([[.08,.016],[.33,.004],[.335,-.066],[.29,-.068],[.13,-.035],[.085,-.013]],.032,GM.poly,m,0,[[[.16,-.008],[.28,-.004],[.28,-.045],[.17,-.03]]]); // thumbhole stock
  prof([[.012,-.013],[-.04,-.013],[-.045,-.02],[-.04,-.038],[-.004,-.038],[.01,-.026]],.012,GM.poly,m,0,[[[.006,-.018],[-.034,-.018],[-.034,-.032],[-.004,-.032]]]);
  gbox(.005,.016,.005,GM.dark,0,-.026,-.014,m,.25);
  gbox(.034,.034,.13,GM.poly,0,-.03,-.16,m);for(let i=0;i<5;i++)gbox(.036,.003,.008,GM.dark,0,-.03,-.11-i*.022,m);    // foregrip
  gbox(.06,.07,.05,GM.metal,0,-.004,-.41,m);gbox(.07,.012,.04,GM.dark,0,.033,-.41,m);                        // riser
  for(const sx of[-1,1]){
    for(const dy of[-.012,.012])gbox(.21,.009,.034,GM.carbon,sx*.125,dy,-.373,m,0,-sx*.4,0);                 // split limbs
    const cam=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.018,16),GM.steel);cam.position.set(sx*.222,0,-.332);m.add(cam);
    gbox(.008,.03,.008,GM.dark,sx*.222,0,-.332,m)}
  const arr=new Float32Array([-.222,.003,-.332,0,.016,-.34,.222,.003,-.332]),sg=new THREE.BufferGeometry();
  sg.setAttribute('position',new THREE.BufferAttribute(arr,3));
  const str=new THREE.Line(sg,new THREE.LineBasicMaterial({color:0xd8d2c4}));str.frustumCulled=false;m.add(str);
  for(const sx of[-1,1]){const cab=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(sx*.222,-.018,-.332),new THREE.Vector3(sx*.03,-.03,-.4)]);m.add(new THREE.Line(cab,new THREE.LineBasicMaterial({color:0x5c5f66})))}
  gbox(.03,.012,.03,GM.dark,0,.02,.06,m);                                                                   // latch
  const bolt=new THREE.Group();
  gcyl(.0042,.0042,.05,-.36,GM.carbon,0,0,bolt,8);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.01,.035,10),GM.red);tip.rotation.x=-Math.PI/2;tip.position.z=-.378;bolt.add(tip);
  gcyl(.0085,.0085,-.355,-.363,GM.steel,0,0,bolt,10);
  for(let i=0;i<3;i++){const v=gbox(.0008,.012,.045,GM.red,0,0,.03,bolt);v.rotation.z=i*Math.PI*2/3;v.position.set(Math.sin(i*2.094)*.007,Math.cos(i*2.094)*.007,.03)}
  bolt.position.set(0,.018,0);m.add(bolt);
  // scope on rings
  gcyl(.015,.015,.02,-.17,GM.scope,0,.062,m,20,true);gcyl(.022,.016,-.17,-.21,GM.scope,0,.062,m,20,true);gcyl(.019,.015,.02,.05,GM.scope,0,.062,m,20,true);
  {const oc=new THREE.Mesh(new THREE.TorusGeometry(.0175,.0022,8,28),GM.scope);oc.position.set(0,.062,.048);m.add(oc)} // ocular ring frames the scope view
  const lens=new THREE.Mesh(new THREE.CircleGeometry(.02,20),GM.lens);lens.position.set(0,.062,-.209);m.add(lens);
  const ret=new THREE.Mesh(new THREE.CircleGeometry(.0016,10),GM.reticle);ret.position.set(0,.062,-.2);ret.rotation.y=Math.PI;m.add(ret);
  g.userData.hideAds=[gcyl(.0035,.0035,-.05,-.08,GM.dark,0,.083,m,10)];                                     // turret
  for(const z of[-.03,-.13]){gbox(.022,.03,.012,GM.dark,0,.035,z,m)}
  g.userData.cross={arr,sg,bolt,z0:-.34,z1:.055,y0:.016,y1:.017};guns.push(g);
}
{ // smg: roller-delayed 9mm SMG with drum rear sight and hooded front sight
  const[g,m]=realGun(1.65,[0,.0,-.366],.09,[.28,-.24,-.55],[0,-.0776,-.62]);
  prof([[.12,.018],[-.14,.018],[-.14,-.024],[.12,-.024]],.036,GM.metal,m);gcyl(.018,.018,.12,-.14,GM.metal,0,.018,m,18); // receiver
  gbox(.03,.006,.07,GM.dark,.006,.03,.03,m);                                                                 // ejection port
  gcyl(.009,.009,-.14,-.275,GM.metal,-.004,.03,m,12);gbox(.018,.007,.008,GM.dark,-.022,.03,-.245,m);         // cocking tube + handle
  prof([[-.14,.016],[-.3,.011],[-.306,0],[-.3,-.027],[-.14,-.034]],.046,GM.poly,m);                            // handguard
  for(let i=0;i<5;i++)for(const sx of[-1,1])gbox(.002,.006,.016,GM.dark,sx*.022,-.008,-.17-i*.026,m);
  gcyl(.009,.009,-.3,-.362,GM.steel,0,0,m,14);gcyl(.0112,.0112,-.336,-.352,GM.steel,0,0,m,14);bore(.0045,-.362,0,m);
  gbox(.01,.016,.012,GM.dark,0,.036,-.272,m);for(const sx of[-1,1])gbox(.0025,.012,.012,GM.dark,sx*.0125,.038,-.272,m);                                    // open front-sight ears
  gbox(.0024,.007,.0024,GM.dark,0,.0435,-.272,m);gbox(.0016,.0016,.0006,GM.dotG,0,.0465,-.2705,m);           // front post top at .047
  gbox(.02,.012,.022,GM.dark,0,.031,.094,m);                                                                // rear sight base (below the sight line)
  const ap=new THREE.Mesh(new THREE.TorusGeometry(.0095,.0011,6,24),GM.dark);ap.position.set(0,.047,.09);m.add(ap);  // open aperture ring
  gbox(.003,.005,.004,GM.dark,0,.035,.09,m);                                                                 // ring stem
  for(const sx of[-1,1])gbox(.003,.018,.014,GM.dark,sx*.0135,.04,.094,m);                                   // protective ears beside the ring
  const mw=prof([[-.016,-.024],[-.058,-.024],[-.061,-.052],[-.019,-.052]],.03,GM.poly,m);
  const mg=new THREE.Group();m.add(mg);
  prof([[-.022,-.03],[-.052,-.03],[-.078,-.125],[-.1,-.205],[-.073,-.211],[-.05,-.128],[-.026,-.04]],.021,GM.dark,mg);
  gbox(.025,.007,.032,GM.dark,0,-.211,-.088,mg,-.3);g.userData.mag=mg;
  prof([[.082,-.024],[-.004,-.024],[-.01,-.044],[.03,-.06],[.082,-.046]],.032,GM.poly,m);                     // trigger group
  prof([[.044,-.05],[.075,-.05],[.101,-.142],[.072,-.148],[.05,-.07]],.032,GM.poly,m);                         // grip
  for(let i=0;i<4;i++)for(const sx of[-1,1])gbox(.0008,.011,.016,GM.dark,sx*.0163,-.075-i*.018,.068+i*.006,m,-.3);
  prof([[.035,-.044],[.0,-.044],[-.006,-.058],[.004,-.076],[.03,-.07]],.012,GM.poly,m,0,[[[.028,-.05],[.004,-.05],[.006,-.067],[.025,-.064]]]);
  gbox(.005,.016,.005,GM.dark,0,-.057,.014,m,.25);
  gbox(.034,.044,.012,GM.poly,0,-.004,.124,m);                                                               // [W7] retracting stock: end cap, two rods, butt
  for(const sx of[-1,1])gcyl(.0036,.0036,.12,.192,GM.steel,sx*.0125,.002,m,8);
  prof([[.19,.013],[.204,.016],[.212,.012],[.216,-.03],[.212,-.088],[.204,-.094],[.196,-.088],[.188,-.03],[.184,-.012],[.184,.008]],.034,GM.poly,m);
  prof([[.211,.011],[.217,.009],[.2205,-.03],[.217,-.086],[.211,-.09]],.03,GM.dark,m);                         // rubber pad
  for(let i=0;i<6;i++)gbox(.024,.0022,.003,GM.poly,0,-.006-i*.014,.2195,m);
  guns.push(g);
}
{ // assault rifle: flat-top carbine, quad rail, flip-up rear sight, A-frame front sight, tan magazine
  const[g,m]=realGun(1.45,[0,.012,-.505],.11,[.27,-.25,-.6],[0,-.09,-.47]);
  prof([[.16,-.005],[.16,.03],[-.09,.03],[-.09,-.005]],.031,GM.metal,m);                                      // upper
  prail(.155,-.088,.033,.022,m);                                                                             // flat-top rail
  gbox(.006,.016,.06,GM.dark,.0165,.01,.03,m);gcyl(.006,.006,.08,.1,GM.metal,.016,.02,m,10);                 // port cover + forward assist
  gbox(.024,.008,.014,GM.dark,0,.034,.168,m);gbox(.05,.006,.008,GM.dark,0,.034,.175,m);                       // charging handle
  prof([[.15,-.005],[.15,-.031],[.06,-.033],[.05,-.04],[-.04,-.04],[-.066,-.03],[-.086,-.005]],.029,GM.metal,m);// lower
  prof([[-.01,-.035],[-.076,-.035],[-.073,-.076],[-.013,-.076]],.033,GM.metal,m);                              // magwell
  const mg=new THREE.Group();m.add(mg);
  prof([[-.018,-.072],[-.07,-.072],[-.086,-.15],[-.103,-.232],[-.072,-.238],[-.056,-.156],[-.021,-.078]],.026,GM.tan,mg);
  for(let i=0;i<4;i++)gbox(.027,.003,.03,GM.tan,0,-.1-i*.03,-.048-i*.008,mg,-.22);gbox(.029,.008,.036,GM.tan,0,-.238,-.087,mg,-.22);
  g.userData.mag=mg;
  prof([[.06,-.035],[.09,-.035],[.116,-.136],[.086,-.141],[.066,-.06]],.03,GM.poly,m);                         // grip
  for(let i=0;i<4;i++)for(const sx of[-1,1])gbox(.0008,.012,.018,GM.dark,sx*.0153,-.062-i*.02,.08+i*.006,m,-.25);
  prof([[.06,-.036],[.005,-.036],[.0,-.05],[.012,-.062],[.058,-.058]],.012,GM.metal,m,0,[[[.053,-.042],[.01,-.042],[.012,-.055],[.05,-.053]]]);
  gbox(.005,.017,.005,GM.dark,0,-.046,.032,m,.25);
  const hg=new THREE.Mesh(new THREE.CylinderGeometry(.023,.023,.25,8),GM.dark);hg.rotation.x=Math.PI/2;hg.rotation.y=Math.PI/8;hg.position.set(0,.012,-.215);m.add(hg);
  prail(-.092,-.338,.033,.022,m);for(const sx of[-1,1])for(let z=-.1;z>-.33;z-=.0095)gbox(.0045,.016,.0048,GM.dark,sx*.025,.012,z,m);
  for(let z=-.1;z>-.33;z-=.0095)gbox(.016,.0045,.0048,GM.dark,0,-.012,z,m);
  gcyl(.0082,.0082,-.34,-.462,GM.metal,0,.012,m,14);                                                          // barrel
  prof([[-.35,.006],[-.38,.006],[-.384,.03],[-.371,.05],[-.359,.05],[-.346,.03]],.02,GM.dark,m);              // A-frame front sight
  for(const sx of[-1,1])gbox(.003,.016,.008,GM.dark,sx*.0085,.058,-.365,m);
  gbox(.0028,.012,.0028,GM.dark,0,.056,-.365,m);                                                              // front post, top at .062
  gcyl(.0112,.0112,-.462,-.505,GM.dark,0,.012,m,12);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;gbox(.0024,.0024,.024,GM.bore,Math.sin(a)*.0108,.012+Math.cos(a)*.0108,-.49,m)}
  bore(.005,-.505,.012,m);
  gbox(.022,.012,.022,GM.dark,0,.043,.13,m);gbox(.014,.012,.01,GM.dark,0,.054,.13,m);                         // flip-up rear sight
  const rap=new THREE.Mesh(new THREE.TorusGeometry(.013,.0015,8,28),GM.dark);rap.position.set(0,.062,.13);m.add(rap);
  gcyl(.016,.016,.16,.24,GM.metal,0,.02,m,14);                                                                // buffer tube (stock is behind the eye)
  guns.push(g);
}
{ // [Z7] pump-action shotgun: receiver, vent rib + bead, magazine tube, sliding forend with action bars
  const[g,m]=realGun(1.5,[0,.012,-.565],.15,[.24,-.22,-.52],[0,-.0525,-.5]);
  prof([[.12,.029],[-.09,.029],[-.09,-.03],[.12,-.03]],.034,GM.metal,m);gcyl(.016,.016,.12,-.09,GM.metal,0,.014,m,18);
  gbox(.012,.022,.07,GM.dark,.0165,.008,.02,m);gbox(.02,.004,.08,GM.dark,0,-.031,-.03,m);                   // ejection + loading ports
  gcyl(.0112,.0112,-.09,-.56,GM.metal,0,.012,m,16);bore(.008,-.5602,.012,m);
  gbox(.008,.004,.47,GM.dark,0,.026,-.325,m);for(let z=-.11;z>-.55;z-=.04)gbox(.003,.005,.004,GM.dark,0,.0225,z,m);
  const bead=new THREE.Mesh(new THREE.SphereGeometry(.0032,10,8),GM.dotW);bead.position.set(0,.0315,-.553);m.add(bead);
  gcyl(.0105,.0105,-.09,-.5,GM.metal,0,-.013,m,14);gcyl(.012,.012,-.5,-.515,GM.dark,0,-.013,m,14);gbox(.022,.02,.012,GM.dark,0,0,-.505,m);
  const pump=new THREE.Group();m.add(pump);
  gcyl(.021,.021,-.14,-.34,GM.poly,0,-.009,pump,16);for(let z=-.155;z>-.33;z-=.018){const r=new THREE.Mesh(new THREE.TorusGeometry(.021,.0018,4,16),GM.dark);r.position.set(0,-.009,z);pump.add(r)}
  for(const sx of[-1,1])gbox(.002,.005,.14,GM.steel,sx*.0168,-.016,-.08,pump);
  g.userData.pump=pump;
  prof([[.03,-.03],[-.02,-.03],[-.026,-.04],[-.018,-.058],[.018,-.058],[.03,-.044]],.012,GM.metal,m,0,[[[.024,-.035],[-.016,-.035],[-.012,-.052],[.016,-.052]]]);
  gbox(.005,.017,.005,GM.dark,0,-.042,.004,m,.25);
  prof([[.12,.008],[.2,-.014],[.2,-.072],[.15,-.078],[.12,-.036]],.034,GM.poly,m);                              // wrist / stock (butt is behind the eye)
  for(let i=0;i<4;i++)for(const sx of[-1,1])gbox(.0008,.016,.01,GM.dark,sx*.0183,-.02-i*.006,.15+i*.016,m,.3);
  const sh=shellMesh();sh.position.set(0,-.06,-.03);sh.visible=false;m.add(sh);g.userData.handShell=sh;
  guns.push(g);
}
{ // [Z23] magnum: heavy six-shot revolver
  const[g,m]=realGun(2.2,[0,.016,-.165],.13,[.3,-.25,-.62],[0,-.0848,-.8]);
  gcyl(.0105,.0105,.0,-.16,GM.steel,0,.016,m,16);bore(.006,-.1602,.016,m);gbox(.009,.012,.15,GM.steel,0,.026,-.08,m);   // barrel + rib
  gcyl(.007,.007,-.01,-.14,GM.metal,0,-.001,m,12);                                                                  // ejector shroud
  prof([[.075,-.012],[.075,.03],[0,.03],[0,-.02],[.04,-.02]],.02,GM.metal,m);                                       // frame
  const cy=new THREE.Group();cy.position.set(0,.008,.036);m.add(cy);gcyl(.0225,.0225,-.024,.024,GM.steel,0,0,cy,18);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;gbox(.005,.005,.036,GM.dark,Math.sin(a)*.0212,Math.cos(a)*.0212,-.008,cy,0,0,-a)}g.userData.cyl=cy;
  prof([[.06,-.008],[.092,.004],[.112,-.02],[.128,-.115],[.09,-.122],[.066,-.05]],.028,GM.tan,m);                   // wood-tone grip
  prof([[.056,-.016],[.01,-.016],[.004,-.03],[.012,-.05],[.05,-.05]],.011,GM.metal,m,0,[[[.05,-.022],[.014,-.022],[.016,-.044],[.047,-.044]]]);
  gbox(.005,.018,.005,GM.dark,0,-.03,.034,m,.25);gbox(.008,.02,.01,GM.dark,0,.024,.085,m,-.5);                      // trigger + hammer
  gbox(.0032,.007,.012,GM.red,0,.0345,-.15,m);                                                                     // red front ramp, top at .038
  for(const sx of[-1,1])gbox(.006,.006,.008,GM.dark,sx*.0068,.034,.066,m);                                          // rear notch
  guns.push(g);
}
{ // [Z23] light machine gun: belt box, bipod, long barrel
  const[g,m]=realGun(1.42,[0,.012,-.56],.13,[.27,-.25,-.58],[0,-.0894,-.47]);
  prof([[.16,-.034],[.16,.03],[-.12,.034],[-.12,-.034]],.042,GM.metal,m);gbox(.036,.008,.16,GM.dark,0,.034,.02,m);  // receiver + feed cover
  gbox(.075,.085,.1,GM.tan,-.004,-.075,-.03,m);gbox(.078,.008,.103,GM.dark,-.004,-.036,-.03,m);                     // ammo box
  for(let i=0;i<5;i++)gcyl(.0045,.0045,-.05,-.008,shellMats.brass,-.03-i*.004,.022-i*.012,m,8);                      // belt
  prof([[-.12,.03],[-.33,.022],[-.33,-.022],[-.12,-.034]],.044,GM.poly,m);
  gcyl(.0095,.0095,-.33,-.53,GM.metal,0,.012,m,14);gcyl(.014,.012,-.53,-.56,GM.dark,0,.012,m,12);bore(.0055,-.5602,.012,m);
  for(let i=0;i<5;i++)gbox(.05,.004,.014,GM.dark,0,.002,-.15-i*.036,m);
  for(const sx of[-1,1])gcyl(.0035,.0035,-.34,-.5,GM.metal,sx*.016,-.012,m,8);                                       // folded bipod
  prof([[.06,-.034],[.092,-.034],[.118,-.136],[.087,-.142],[.066,-.06]],.03,GM.poly,m);gbox(.005,.017,.005,GM.dark,0,-.05,.034,m,.25);
  prof([[.06,-.034],[.005,-.034],[0,-.05],[.012,-.064],[.058,-.06]],.012,GM.metal,m,0,[[[.053,-.04],[.01,-.04],[.012,-.057],[.05,-.055]]]);
  gbox(.012,.03,.012,GM.dark,0,.034,-.36,m);gbox(.0028,.014,.0028,GM.dark,0,.055,-.36,m);                            // front post, top at .062
  gbox(.022,.01,.02,GM.dark,0,.042,.13,m);const r=new THREE.Mesh(new THREE.TorusGeometry(.0135,.0014,8,28),GM.dark);r.position.set(0,.062,.13);m.add(r);
  guns.push(g);
}
{ // [Z23] zapper: retro plasma blaster with glowing coils
  const[g,m]=realGun(1.9,[0,.014,-.25],.12,[.29,-.25,-.6],[0,-.0988,-.66]);
  const zg=new THREE.MeshBasicMaterial({color:0x5dff9a,fog:false}),zr=new THREE.MeshStandardMaterial({color:0xb3373f,metalness:.35,roughness:.35,emissive:0x260507});
  const b=new THREE.Mesh(new THREE.SphereGeometry(.04,18,14),zr);b.scale.set(.75,.8,1.6);b.position.set(0,.01,.02);m.add(b);
  gcyl(.02,.016,-.03,-.2,GM.steel,0,.014,m,16);
  for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.0235-.001*i,.0035,8,20),i%2?GM.steel:zg);t.position.set(0,.014,-.07-i*.034);m.add(t)}
  gcyl(.012,.02,-.2,-.235,zr,0,.014,m,16);const tip=new THREE.Mesh(new THREE.SphereGeometry(.0095,12,10),zg);tip.position.set(0,.014,-.242);m.add(tip);
  gcyl(.011,.011,.03,.075,zg,0,-.032,m,12);gcyl(.0135,.0135,.022,.03,GM.dark,0,-.032,m,12);                          // energy cell
  prof([[.03,-.02],[.066,-.02],[.098,-.12],[.062,-.126],[.036,-.05]],.028,GM.dark,m);
  prof([[.034,-.024],[-.014,-.024],[-.018,-.04],[-.006,-.056],[.036,-.052]],.011,zr,m,0,[[[.03,-.03],[-.008,-.03],[-.01,-.04],[.028,-.046]]]);
  gbox(.005,.016,.005,GM.dark,0,-.036,.01,m,.25);
  gbox(.004,.018,.03,zr,0,.041,-.19,m);gbox(.0022,.0022,.002,zg,0,.0505,-.176,m);                                    // fin with a glowing bead, top at .052
  guns.push(g);
}
{ // [Z30] burst rifle: compact bullpup with a square holographic sight
  const[g,m]=realGun(1.5,[0,.012,-.4],.1,[.27,-.25,-.58],[0,-.1125,-.5]);
  prof([[.2,-.03],[.2,.034],[-.12,.034],[-.15,.02],[-.15,-.026],[-.02,-.034],[.09,-.034]],.036,GM.poly,m);              // one-piece body
  prof([[-.15,.024],[-.27,.02],[-.27,-.006],[-.15,-.022]],.032,GM.metal,m);                                           // front shroud
  for(let i=0;i<4;i++)for(const sx of[-1,1])gbox(.002,.007,.016,GM.bore,sx*.0165,.008,-.17-i*.026,m);
  gcyl(.0078,.0078,-.27,-.365,GM.metal,0,.012,m,14);gcyl(.0115,.0115,-.35,-.4,GM.dark,0,.012,m,12);bore(.005,-.4002,.012,m);
  prail(.09,-.13,.037,.02,m);gbox(.004,.018,.06,GM.dark,.0185,.012,.1,m);                                              // top rail + port
  const mg=new THREE.Group();m.add(mg);prof([[.15,-.03],[.105,-.03],[.09,-.135],[.075,-.17],[.113,-.176],[.132,-.13]],.024,GM.dark,mg);g.userData.mag=mg;
  prof([[.03,-.03],[.058,-.03],[.08,-.125],[.05,-.13],[.034,-.055]],.029,GM.poly,m);                                    // grip
  prof([[.034,-.03],[-.03,-.03],[-.036,-.045],[-.024,-.062],[.034,-.058]],.012,GM.poly,m,0,[[[.028,-.036],[-.022,-.036],[-.026,-.046],[-.018,-.055],[.028,-.052]]]);
  gbox(.005,.016,.005,GM.dark,0,-.043,.008,m,.25);gbox(.024,.04,.03,GM.poly,0,-.045,-.1,m,.2);                         // trigger + hand stop
  gbox(.03,.008,.05,GM.dark,0,.046,-.02,m);for(const sx of[-1,1])gbox(.003,.042,.034,GM.dark,sx*.0205,.07,-.025,m);     // sight base + open frame, centre at .075
  gbox(.044,.003,.034,GM.dark,0,.0925,-.025,m);
  guns.push(g);
}
{ // [Z30] sniper rifle: bolt action with a long scope
  const[g,m]=realGun(1.4,[0,.012,-.72],.15,[.26,-.25,-.56],[0,-.0952,-.21]);
  prof([[.2,-.02],[.2,.016],[.1,.024],[-.12,.024],[-.3,.012],[-.3,-.014],[-.1,-.03],[.06,-.034],[.1,-.036]],.036,GM.tan,m);   // stock and forend
  gcyl(.0145,.0145,.11,-.13,GM.metal,0,.022,m,16);gcyl(.0105,.0075,-.13,-.66,GM.metal,0,.012,m,14);
  gcyl(.0135,.0135,-.655,-.72,GM.dark,0,.012,m,12);bore(.0055,-.7202,.012,m);for(let i=0;i<3;i++)gbox(.03,.008,.006,GM.bore,0,.012,-.67-i*.016,m); // muzzle brake
  prof([[.07,-.03],[.1,-.03],[.125,-.13],[.093,-.136],[.074,-.06]],.03,GM.tan,m);
  prof([[.068,-.032],[.012,-.032],[.006,-.046],[.018,-.06],[.066,-.056]],.012,GM.metal,m,0,[[[.06,-.038],[.018,-.038],[.02,-.053],[.058,-.05]]]);gbox(.005,.016,.005,GM.dark,0,-.046,.04,m,.25);
  const mg=new THREE.Group();m.add(mg);prof([[-.01,-.028],[-.07,-.028],[-.073,-.068],[-.013,-.07]],.026,GM.dark,mg);g.userData.mag=mg;
  const bt=new THREE.Group();bt.position.set(0,.022,.06);m.add(bt);gcyl(.0075,.0075,.075,-.03,GM.steel,0,0,bt,12);
  {const h=gbox(.036,.006,.007,GM.steel,.026,-.006,.02,bt,0,0,-.35);h.castShadow=false;const k=new THREE.Mesh(new THREE.SphereGeometry(.0085,10,8),GM.dark);k.position.set(.045,-.013,.02);bt.add(k)}g.userData.bolt=bt;
  gcyl(.0175,.0175,.02,-.15,GM.scope,0,.068,m,24,true);gcyl(.026,.0185,-.15,-.23,GM.scope,0,.068,m,24,true);gcyl(.021,.0175,.02,.06,GM.scope,0,.068,m,24,true);
  {const oc=new THREE.Mesh(new THREE.TorusGeometry(.0205,.0026,8,32),GM.scope);oc.position.set(0,.068,.058);m.add(oc)}
  const lens=new THREE.Mesh(new THREE.CircleGeometry(.024,24),GM.lens);lens.position.set(0,.068,-.228);m.add(lens);
  const hair=[];for(const[w,h,x,y]of[[.011,.0003,-.0085,0],[.011,.0003,.0085,0],[.0003,.011,0,-.0085],[.0003,.011,0,.0085]])hair.push(gbox(w,h,.0002,GM.bore,x,.068+y,-.05,m)); // fine cross-hairs, open in the middle
  gcyl(.0045,.0045,-.05,-.075,GM.dark,0,.09,m,10);
  const mask=new THREE.Mesh(new THREE.RingGeometry(.0205,.4,40),new THREE.MeshBasicMaterial({color:0x050506,transparent:true,opacity:.86,fog:false}));mask.position.set(0,.068,.057);m.add(mask);hair.push(mask);g.userData.hair=hair;
  for(const z of[-.03,-.12])gbox(.02,.026,.014,GM.dark,0,.04,z,m);
  for(const sx of[-1,1])gcyl(.0035,.0035,-.3,-.45,GM.metal,sx*.014,-.012,m,8);                                          // folded bipod
  g.userData.hideAds=m.children.filter(q=>!hair.includes(q)&&q.geometry?.type!=='TorusGeometry');                    // through the scope: only the eyepiece, the hairs and the view
  guns.push(g);
}
{ // [Z30] double barrel: sawn-off side by side, hinges open to reload
  const[g,m]=realGun(1.55,[0,.012,-.38],.19,[.25,-.23,-.52],[0,-.0535,-.52]);
  prof([[.09,-.028],[.09,.022],[.0,.026],[-.045,.024],[-.045,-.03],[.02,-.034]],.04,GM.steel,m);                       // receiver
  const hn=new THREE.Group();hn.position.set(0,-.02,-.045);m.add(hn);g.userData.hinge=hn;
  for(const sx of[-1,1]){gcyl(.0118,.0112,.0,-.335,GM.metal,sx*.0122,.032,hn,16);const q=new THREE.Mesh(new THREE.CircleGeometry(.0088,14),GM.bore);q.rotation.y=Math.PI;q.position.set(sx*.0122,.032,-.3355);hn.add(q);
    const br=new THREE.Mesh(new THREE.CircleGeometry(.0095,14),shellMats.brass);br.position.set(sx*.0122,.032,.0008);hn.add(br)}
  gbox(.006,.004,.33,GM.dark,0,.044,-.168,hn);const bead=new THREE.Mesh(new THREE.SphereGeometry(.003,10,8),GM.dotW);bead.position.set(0,.0485,-.328);hn.add(bead);
  prof([[-.005,.022],[-.18,.02],[-.19,.012],[-.17,.0],[-.005,-.006]],.044,GM.tan,hn);                                  // wooden forend
  prof([[.085,.016],[.125,.004],[.17,-.06],[.18,-.105],[.142,-.115],[.12,-.07],[.085,-.026]],.032,GM.tan,m);           // cut-down grip
  prof([[.075,-.026],[.015,-.03],[.01,-.044],[.022,-.06],[.075,-.054]],.012,GM.metal,m,0,[[[.068,-.034],[.022,-.036],[.024,-.052],[.067,-.048]]]);
  for(const z of[.036,.052])gbox(.0045,.016,.004,GM.dark,0,-.042,z,m,.25);for(const sx of[-1,1])gbox(.006,.014,.01,GM.dark,sx*.011,.024,.075,m,-.6); // triggers + hammers
  guns.push(g);
}
{ // [Z30] grenade launcher: six-shot revolving drum, leaf sight
  const[g,m]=realGun(1.35,[0,.008,-.36],.16,[.29,-.27,-.6],[0,-.1161,-.6]);
  gcyl(.024,.024,-.09,-.36,GM.dark,0,.008,m,20);gcyl(.027,.027,-.335,-.36,GM.metal,0,.008,m,20);bore(.02,-.3605,.008,m);
  gbox(.018,.016,.23,GM.metal,0,.042,-.1,m);prail(-.0,-.2,.053,.018,m);                                               // top strap
  const cy=new THREE.Group();cy.position.set(0,-.006,-.035);m.add(cy);gcyl(.047,.047,-.045,.045,GM.metal,0,0,cy,24);g.userData.cyl=cy;
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;gbox(.012,.006,.075,GM.dark,Math.sin(a)*.046,Math.cos(a)*.046,0,cy,0,0,-a);gcyl(.0125,.0125,.044,.0465,shellMats.brass,Math.sin(a+.52)*.031,Math.cos(a+.52)*.031,cy,12)}
  prof([[.1,-.03],[.1,.044],[.016,.05],[.016,-.05],[.06,-.05]],.034,GM.poly,m);
  prof([[.05,-.046],[.08,-.046],[.106,-.14],[.075,-.146],[.054,-.075]],.03,GM.poly,m);
  prof([[.05,-.048],[.002,-.054],[-.002,-.066],[.01,-.08],[.052,-.076]],.012,GM.metal,m,0,[[[.044,-.056],[.01,-.06],[.012,-.073],[.044,-.069]]]);gbox(.005,.016,.005,GM.dark,0,-.062,.028,m,.25);
  gbox(.026,.075,.028,GM.poly,0,-.055,-.2,m,.12);gcyl(.0055,.0055,.1,.2,GM.steel,0,.0,m,8);                             // foregrip + stock rod
  for(const sx of[-1,1])gbox(.003,.03,.004,GM.dark,sx*.012,.076,.0,m);gbox(.0028,.022,.0028,GM.dark,0,.073,-.19,m);     // leaf sight, post top at .084
  guns.push(g);
}
{ // [W8] storm coil: wonder gun, lightning that jumps from zombie to zombie
  const[g,m]=realGun(1.45,[0,.014,-.4],.12,[.27,-.25,-.6],[0,-.0943,-.47]);
  const zg=new THREE.MeshBasicMaterial({color:0x5ee7ff,fog:false}),cop=new THREE.MeshStandardMaterial({color:0xc97b3d,metalness:.4,roughness:.4,emissive:0x2a1406});
  prof([[.16,-.03],[.17,.0],[.15,.034],[-.07,.036],[-.09,.02],[-.09,-.03]],.04,GM.metal,m);gcyl(.02,.02,.16,.19,cop,0,.004,m,16);
  for(const sx of[-1,1])for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.012,.0032,8,18),i%2?zg:cop);t.rotation.y=Math.PI/2;t.position.set(sx*.0215,.008,.09-i*.04);m.add(t)}
  gcyl(.0085,.0085,-.09,-.27,zg,0,.014,m,12);for(let i=0;i<6;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.0205,.0052,8,22),i%2?GM.steel:cop);t.position.set(0,.014,-.105-i*.029);m.add(t)}
  for(const a of[.9,2.24])gbox(.006,.006,.19,GM.dark,Math.cos(a)*.026,.014+Math.sin(a)*.026,-.18,m);
  prof([[-.08,-.014],[-.25,-.014],[-.262,-.024],[-.25,-.04],[-.08,-.036]],.036,GM.poly,m);
  gcyl(.024,.021,-.27,-.295,GM.metal,0,.014,m,16);for(const sx of[-1,1]){prof([[-.285,.004],[-.285,.024],[-.375,.02],[-.375,.012]],.008,cop,m,sx*.017);const s=new THREE.Mesh(new THREE.SphereGeometry(.0085,12,10),zg);s.position.set(sx*.017,.016,-.38);m.add(s)}
  const mg=new THREE.Group();m.add(mg);prof([[-.016,-.026],[-.07,-.026],[-.084,-.172],[-.03,-.18]],.03,cop,mg);for(const sx of[-1,1])for(let i=0;i<3;i++)gbox(.002,.022,.03,zg,sx*.0155,-.066-i*.036,-.047-i*.0045,mg,-.1);gbox(.034,.009,.062,GM.dark,0,-.18,-.058,mg,-.15);g.userData.mag=mg;
  prof([[.06,-.03],[.09,-.03],[.116,-.136],[.086,-.141],[.066,-.06]],.03,GM.poly,m);
  prof([[.06,-.03],[.005,-.03],[.0,-.05],[.012,-.062],[.058,-.058]],.012,GM.metal,m,0,[[[.053,-.036],[.01,-.036],[.012,-.055],[.05,-.053]]]);gbox(.005,.017,.005,GM.dark,0,-.046,.032,m,.25);
  gbox(.02,.014,.02,GM.dark,0,.041,.12,m);const ra=new THREE.Mesh(new THREE.TorusGeometry(.0125,.0016,8,28),GM.dark);ra.position.set(0,.065,.12);m.add(ra);                       // ring sight, centre at .065
  gbox(.004,.03,.006,GM.dark,0,.046,-.262,m);gbox(.0022,.0022,.002,zg,0,.0645,-.259,m);
  prof([[.17,.012],[.27,.002],[.27,-.09],[.24,-.094],[.2,-.03],[.17,-.02]],.034,GM.poly,m);
  guns.push(g);
}
{ // [W8] gale cannon: wonder gun, a blast of air that throws everything in front of you
  const[g,m]=realGun(1.4,[0,.012,-.36],.16,[.27,-.25,-.56],[0,-.1246,-.44]);
  const wg=new THREE.MeshBasicMaterial({color:0xb2f2e5,fog:false}),teal=new THREE.MeshStandardMaterial({color:0x2f8f83,metalness:.2,roughness:.45,emissive:0x08221f});
  prof([[.16,-.032],[.17,.01],[.15,.04],[-.08,.044],[-.09,-.034]],.046,GM.metal,m);gcyl(.03,.05,-.06,-.13,teal,0,.012,m,20);gcyl(.05,.05,-.13,-.28,teal,0,.012,m,22,true);gcyl(.05,.064,-.28,-.35,GM.steel,0,.012,m,22,true);
  {const ins=new THREE.Mesh(new THREE.CylinderGeometry(.049,.062,.2,22,1,true),new THREE.MeshBasicMaterial({color:0x14202a,side:THREE.BackSide}));ins.rotation.x=-Math.PI/2;ins.position.set(0,.012,-.25);m.add(ins)}
  for(const z of[-.14,-.2,-.27]){const t=new THREE.Mesh(new THREE.TorusGeometry(.0515,.0038,8,28),z===-.2?wg:GM.dark);t.position.set(0,.012,z);m.add(t)}{const t=new THREE.Mesh(new THREE.TorusGeometry(.064,.0042,8,30),GM.dark);t.position.set(0,.012,-.35);m.add(t)}
  const fan=new THREE.Group();fan.position.set(0,.012,-.3);m.add(fan);for(let i=0;i<5;i++){const b=gbox(.018,.046,.003,GM.steel,0,0,0,fan,0,.5,0),a=i/5*Math.PI*2;b.rotation.set(0,.5,a);b.position.set(-Math.sin(a)*.027,Math.cos(a)*.027,0)}gcyl(.012,.012,.012,-.016,wg,0,0,fan,12);g.userData.fan=fan;
  const mg=new THREE.Group();m.add(mg);gcyl(.024,.024,-.075,-.02,teal,0,0,mg,16);{const c=mg.children[0];c.rotation.x=.1;c.scale.y=2.6;c.position.set(0,-.108,-.052)}for(const y of[-.075,-.14]){const t=new THREE.Mesh(new THREE.TorusGeometry(.0245,.003,8,20),wg);t.rotation.x=Math.PI/2+.1;t.position.set(0,y,-.05-(y+.108)*-.1);mg.add(t)}g.userData.mag=mg;
  prof([[.06,-.03],[.09,-.03],[.116,-.136],[.086,-.141],[.066,-.06]],.03,GM.poly,m);
  prof([[.06,-.03],[.005,-.03],[.0,-.05],[.012,-.062],[.058,-.058]],.012,GM.metal,m,0,[[[.053,-.036],[.01,-.036],[.012,-.055],[.05,-.053]]]);gbox(.005,.017,.005,GM.dark,0,-.046,.032,m,.25);
  gbox(.026,.09,.03,GM.poly,0,-.082,-.2,m,.12);gbox(.03,.012,.05,GM.dark,0,-.04,-.2,m);                                    // front grip
  for(const sx of[-1,1])gbox(.0035,.034,.012,GM.dark,sx*.015,.074,.09,m);gbox(.034,.014,.02,GM.dark,0,.05,.09,m);gbox(.0034,.02,.006,GM.dark,0,.076,-.27,m);gbox(.0026,.0026,.002,wg,0,.0885,-.266,m);
  prof([[.17,.014],[.27,.002],[.27,-.09],[.24,-.094],[.2,-.03],[.17,-.02]],.036,GM.poly,m);
  guns.push(g);
}
{ const vl=new THREE.PointLight(0xfff1e0,1.7,3,1.5);vl.position.set(.3,.3,-.1);camera.add(vl) }  // keeps the weapon readable in the dark
for(const g of guns){g.visible=false;camera.add(g)}
let gun=guns[0];gun.visible=true;
const ORDER=[0,4,2,3,1,5,6,7,8,9,10,11,12,13]; // [Z12] selector/key order by weapon index
const ICONS=[
 '<svg viewBox="0 0 64 32"><path d="M10 7h42v9H28l-2 4h-5l-3 10H9l3-14H10z"/><path d="M21 16v-1h6l-1 4" fill="none"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M4 13h46v5H32l-4 10h-6l3-10H4z"/><path d="M44 3c5 4 5 22 0 26" fill="none" stroke-width="6"/><path d="M44 3c5 4 5 22 0 26" fill="none" stroke="#ff5d5d" stroke-width="2.5"/><path d="M44 4L30 15M44 28L30 17" fill="none" stroke-width="1.2"/><circle cx="56" cy="15.5" r="4" fill="#ff3b3b"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M4 9h9v3h27V9h4v3h16v5H44v3h-5l-3 11h-6l2-11h-6l-2 6h-6l2-6H13v-2H4z"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M2 13l11-3h5V8h4V6h8v2h4v2h27v4H40v3h-6l-4 12h-6l4-12h-8l-2 6h-5l2-6H13l-11 3z"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M2 15l12-3h8v-2h40v3H22v2h4l-2 5h-4l-1 6h-5l1-6H14l-12 3z"/><path d="M30 15h16v3H30z" fill="#ff8fab"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M6 8h34v-2h8l4 5-1 5h-3l5 13h-9l-5-11h-9v-3H6z"/><circle cx="35" cy="12" r="4.5" fill="#adb5bd"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M2 13h20V9h24l14 3v7l-12-2h-3l3 10h-6l-4-10H22v-1H2z"/><path d="M26 17h11v11H26z" fill="#c9a86a"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M8 11h6V8h4v3h5V7h4v4h5c4-5 16-5 19 1l3 4-3 3h-1l4 10h-8l-4-10h-9c-3 0-5-2-6-4H8z" fill="#ff8a8a"/><path d="M14 7h4v11h-4zM23 6h4v12h-4z" fill="#5dff9a"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M3 10h16V6h12v4h16v3h13v3H47l-4 3h-9l-2 9h-6l2-9h-9l-3 10H9l2-10H3z"/><path d="M21 3h9v4h-9z" fill="#74c0fc"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M1 15l10-2h13v-2h16v2h22v3H40l-3 3H25l-2 8h-5l1-8h-6L2 23z"/><path d="M17 5h20v4H17z" fill="#74c0fc"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M20 10h40v4H20zM20 14h40v4H20z"/><path d="M22 18h20v4H22z" fill="#c9a86a"/><path d="M20 10v9l-5 2-6 8-6-3 8-14z" fill="#c9a86a"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M3 11h16V8h20v3h21v7H39v3H28l-3 9h-6l2-9h-5v-4H3z"/><path d="M22 8h14v13H22z" fill="#b5e48c"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M3 11h20v-2h4v3h20v-3h12v3h-8v3h8v3H47v-3H27v4h-4l-3 10h-6l3-10H9l-6 5z" fill="#ffc078"/><path d="M30 8h4v11h-4zM38 8h4v11h-4z" fill="#5ee7ff"/></svg>',
 '<svg viewBox="0 0 64 32"><path d="M3 11h18V8h20l16-5v24l-16-5H28l-3 8h-6l2-8h-9l-9 4z" fill="#63e6be"/><path d="M44 8v13M50 6v17" fill="none"/></svg>'];
/* [W8] mystery box extras: 99 stands for the Monkey Bombs */
const MONKS=3,MONK_I=99,DECOYS=[],MONK_ICON='<svg viewBox="0 0 64 32"><path d="M24 12a8 8 0 0 1 16 0a4 4 0 0 1 0 5a8 8 0 0 1-16 0a4 4 0 0 1 0-5z" fill="#b08968"/><path d="M12 14l9 6-9 8zM52 14l-9 6 9 8z" fill="#ffd43b"/><path d="M25 22h14l3 9H22z" fill="#ff6b6b"/></svg>',boxName=i=>i===MONK_I?'Monkey Bombs':WEAPONS[i].name;
function showGun(){guns.forEach((g,i)=>g.visible=i===cw);gun=guns[cw]}
showGun();

/* ---------- [Z30] weapon wheel ---------- */
const WHL={el:$('wheel'),col:$('tiles'),items:[],key:'',a:0,to:0,v:0,hot:0,open:false,sel:-1,mx:0,my:0,downAt:0,last:-1,draw:'',R:94},calm=matchMedia('(prefers-reduced-motion:reduce)');
const iconSvg=i=>ICONS[i].replace('<svg ','<svg fill="#fff" stroke="#22223b" stroke-width="2" stroke-linejoin="round" ');
const slotKey=k=>k<9?String(k+1):['0','-','='][k-9]||'';
WHL.el.innerHTML='<div class="ring"></div><div class="hub"></div><div class="info"></div>';
const whRing=WHL.el.querySelector('.ring'),whHub=WHL.el.querySelector('.hub'),whInfo=WHL.el.querySelector('.info');
const whStep=()=>360/Math.max(1,WHL.items.length);
function whAim(i,snap){ // scroll the column the short way round to gun i; with two guns it always moves on to the one below
  const n=WHL.items.length,k=WHL.items.findIndex(q=>q.i===i);if(k<0)return;let d=((k-WHL.to)%n+n)%n;if(n>2&&d>n/2)d-=n;WHL.to+=d;if(snap||calm.matches){WHL.a=WHL.to;WHL.v=0}}
function whHubShow(i,anim){if(WHL.hub===i&&!anim)return;WHL.hub=i;whHub.innerHTML=iconSvg(i)+'<span></span>';if(anim){whHub.classList.remove('swap');void whHub.offsetWidth;whHub.classList.add('swap')}}
function wheelSync(){ // called from hud(): rebuild when the set of owned guns changes, refresh the marks
  const list=gunList(),key=list.join();
  if(key!==WHL.key){const had=WHL.key?WHL.key.split(',').map(Number):[],first=!WHL.key;WHL.key=key;whRing.innerHTML=WHL.col.innerHTML='';
    WHL.items=list.map((i,k)=>{const mk=(par)=>{const el=document.createElement('div');el.className='wg'+(!first&&!had.includes(i)&&list.length-had.length<3?' new':'');el.innerHTML='<b>'+slotKey(mode==='zombie'?k:ORDER.indexOf(i))+'</b>'+iconSvg(i);par.appendChild(el);return el};return{i,el:mk(WHL.col),ring:mk(whRing),v:0}});
    WHL.draw='';WHL.v=0;WHL.to=WHL.a=Math.max(0,list.indexOf(first||had.includes(cw)||!list.includes(WHL.last)?cw:WHL.last));whAim(cw)}
  for(const q of WHL.items){const dry=(q.i===cw?ammo:ammoW[q.i])<=0&&reserve[q.i]<=0;q.el.classList.toggle('on',q.i===cw);q.ring.classList.toggle('on',q.i===WHL.sel);q.el.classList.toggle('dry',dry);q.ring.classList.toggle('dry',dry)}
  if(!WHL.open)whHubShow(cw)}
function wheelTurn(){whAim(cw)}
const WINFO=['Reliable sidearm','Explosive bolts','Fast, best up close','Steady at any range','Heavy up close, loads shell by shell','Six huge shots','100 rounds, slow reload','Plasma that splashes','Three-round bursts, accurate','Scoped, shoots through a crowd','Two shells, devastating up close','Arcing shells, big blast','Lightning that jumps between zombies','Blows whole crowds away'];
function wheelPick(i){if(i===WHL.sel)return;WHL.sel=i;if(i<0)return;const a=i===cw?ammo:ammoW[i];sfx('tick',{ui:true,v:.9,j:.08});
  whHubShow(i,true);whHub.querySelector('span').textContent=reserve[i]===1/0?a+' / '+magOf(i):a+' | '+reserve[i];whInfo.innerHTML='<strong></strong><span></span>';whInfo.firstChild.textContent=gunName(i);whInfo.lastChild.textContent=WINFO[i]||'';wheelSync()}
function wheelOpen(){if(WHL.open||state!=='play'||P.dead||WHL.items.length<2)return;WHL.open=true;WHL.mx=WHL.my=0;WHL.sel=-1;WHL.el.classList.add('open');sfx('whoosh',{ui:true,v:.5,r:1.3});wheelPick(cw)}
function wheelClose(take){if(!WHL.open)return;WHL.open=false;WHL.el.classList.remove('open');const i=WHL.sel;WHL.sel=-1;WHL.hub=-1;firePrev=true;if(take&&i>=0&&i!==cw)switchTo(i);wheelSync()}
function wheelPoint(dx,dy){ // pick the gun lying in this direction from the middle of the wheel
  const ang=Math.atan2(dx,-dy)*180/Math.PI,st=whStep();let b=-1,bd=1e9;WHL.items.forEach((q,k)=>{const d=Math.abs(((k*st-ang)%360+540)%360-180);if(d<bd){bd=d;b=q.i}});wheelPick(b)}
function wheelMouse(mx,my){WHL.mx+=mx;WHL.my+=my;const l=Math.hypot(WHL.mx,WHL.my);if(l>70){WHL.mx*=70/l;WHL.my*=70/l}if(l>16)wheelPoint(WHL.mx,WHL.my)}
function wheelKey(down,rep){ // tap: back to the last gun. hold: open the wheel
  if(down){if(rep||WHL.downAt||state!=='play')return;WHL.downAt=performance.now()}
  else{const t=WHL.downAt;WHL.downAt=0;if(WHL.open)wheelClose(true);else if(t&&state==='play'){if(WHL.last>=0&&WHL.last!==cw&&owned[WHL.last])switchTo(WHL.last);else switchTo(cw,1)}}}
function wheelReset(){WHL.open=false;WHL.downAt=0;WHL.last=-1;WHL.sel=-1;WHL.hub=-1;WHL.key='';WHL.el.classList.remove('open')}
function updateWheel(dt){
  if(state!=='play'||P.dead){WHL.downAt=0;wheelClose(false)}
  if(WHL.downAt&&!WHL.open&&performance.now()-WHL.downAt>190)wheelOpen();
  if(Math.abs(WHL.to-WHL.a)>.003||Math.abs(WHL.v)>.02){for(let k=0;k<4;k++){WHL.v+=((WHL.to-WHL.a)*240-WHL.v*25)*dt/4;WHL.a+=WHL.v*dt/4}}else{WHL.a=WHL.to;WHL.v=0}
  const n=WHL.items.length,st=whStep();let d=WHL.a.toFixed(3)+'|'+WHL.sel+WHL.open+WHL.key;
  const pos=WHL.items.map((q,k)=>{let o=((k-WHL.a)%n+n)%n;if(n===2?o>1.001:o>n/2)o-=n; // rows below (+) or above (-) the gun in hand
    const f=Math.abs(o),t=n===2&&o<0?Math.max(0,1+o):f<=1?1-.35*f:Math.max(0,.65*(1.5-f)*2);q.v=Math.min(t,q.v+dt/.18);d+='|'+q.v.toFixed(2);return o});
  if(d===WHL.draw)return;WHL.draw=d;
  WHL.items.forEach((q,k)=>{const o=pos[k],f=Math.min(1,Math.abs(o));q.el.style.transform='translateY('+(o*46).toFixed(1)+'px) scale('+(1-.2*f).toFixed(3)+')';q.el.style.opacity=q.v.toFixed(2);q.el.style.visibility=q.v>.01?'':'hidden';
    const a=k*st;q.ring.style.transform='rotate('+a.toFixed(1)+'deg) translateY(-'+WHL.R+'px) rotate('+(-a).toFixed(1)+'deg) scale('+(q.i===WHL.sel?1.2:n>10?.94:1)+')'})}
addEventListener('touchstart',e=>{if(!WHL.open)return;e.preventDefault();e.stopPropagation();const t=e.changedTouches[0],dx=t.clientX-innerWidth/2,dy=t.clientY-innerHeight/2,l=Math.hypot(dx,dy);if(l>45&&l<230){wheelPoint(dx,dy);wheelClose(true)}else wheelClose(false)},{capture:true,passive:false});

/* ---------- shooting ---------- */
const ray=new THREE.Raycaster();
function reload(){const Wp=WEAPONS[cw];if(MINI.held||reloading||ammo>=magOf(cw)||(Wp.shells&&pumpT>0))return;if(reserve[cw]<=0){hud();return}reloading=true;rt=Wp.reload*MOD.reload;if(Wp.shells){reloadEmpty=ammo===0||pumpFresh;pumpFresh=false}hud()}
function switchTo(i,dir){
  if(mapSwitch(i,dir))return;                                              // [C5] the Student's map
  const N=WEAPONS.length;
  if(dir){let p=ORDER.indexOf(cw),n=0;do{p=((p+dir)%N+N)%N}while(!owned[ORDER[p]]&&++n<N);i=ORDER[p]}else i=((i%N)+N)%N;
  if(!owned[i]||i===cw||state!=='play')return;
  WHL.last=cw;burstN=0;ammoW[cw]=ammo;cw=i;ammo=ammoW[cw];reloading=false;if(pumpT>0){pumpT=0;ejectShell()}swapT=.25*Math.max(MOD.reload,.5);cd=.15;recoil=0;
  showGun();sfx('swap',{dry:true});hud();wheelTurn();if(ammo===0)reload();
}
/* [W8] Zombies: two guns at a time. A third one takes the place of the gun in your hands, upgrades included */
const gunMax=()=>CLS.has('officer')?3:2,GSLOT=[];
function gunList(){if(mode!=='zombie')return ORDER.filter(i=>owned[i]);const l=GSLOT.filter(i=>owned[i]);for(const i of ORDER)if(owned[i]&&!l.includes(i))l.push(i);GSLOT.length=0;GSLOT.push(...l);return l}
const slotGun=k=>mode==='zombie'?gunList()[k]:ORDER[k],swapNote=i=>mode==='zombie'&&!owned[i]&&gunList().length>=gunMax()?' (swaps your '+gunName(cw)+')':'';
function takeGun(i){if(owned[i])return;const l=gunList(),old=cw,full=mode==='zombie'&&l.length>=gunMax();owned[i]=true;if(full)GSLOT[l.indexOf(old)]=i;else GSLOT.push(i);upg[i]=0;tintGun(i);switchTo(i);
  if(full&&cw!==old){owned[old]=false;reserve[old]=0;ammoW[old]=0;upg[old]=0;if(WHL.last===old)WHL.last=-1;setTimeout(()=>{if(!owned[old])tintGun(old)},400)}hud()}
function setupLoadout(){GSLOT.length=0;
  const z=mode==='zombie';
  for(let i=0;i<WEAPONS.length;i++){owned[i]=z?i===0:!WEAPONS[i].won;reserve[i]=z?(i===0?(CLS.flaw('athlete')?36:48):0):1/0;delete singleFire[i]}
  flashOn=true;
  ammoW=WEAPONS.map((w,i)=>magOf(i));cw=0;ammo=ammoW[0];burstN=0;wheelReset();
}
function shoot(){
  const Wp=WEAPONS[cw];
  if(Wp.pellets)return shootShotgun(Wp);
  if(P.dead||state!=='play'||reloading||cd>0||swapT>0)return;
  if(ammo<=0){reload();return}
  ammo--;cd=Wp.rate*MOD.rate;recoil=Wp.kick*MOD.spread;flash=.05;gunSnd(Wp.snd||'pistol');
  P.pitch=clamp(P.pitch+.004*Wp.kick*MOD.spread*(1-.5*adsK),-1.4,1.4);
  const spr=Wp.spread*MOD.spread*(1-(Wp.pierce?1:.8)*adsK)*(1-.35*P.crouch);ray.setFromCamera({x:(Math.random()-.5)*spr,y:(Math.random()-.5)*spr},camera);
  const tg=enemies.flatMap(e=>e.hits);if(NET&&NET.mode==='dm')for(const r of rps.values())if(!r.dead&&r.lt)tg.push(...r.hits);
  const hits=ray.intersectObjects(tg.concat(shootables),false);
  let end;
  if(Wp.pierce){end=pierceShot(hits,Wp)}
  else if(hits.length){
    const h=hits[0];end=h.point.clone();const e=h.object.userData.enemy,rp=h.object.userData.rp;
    if(rp)pvpHit(rp,!!h.object.userData.head,PVP[cw],h.point);else if(e)gunHit(e,h.point,hitZone(h),dmgOf(cw),undefined,cw,UPDMG[upg[cw]||0]);else{puff(h.point,0xffffff,5,3);queueBoom(h.object.userData.barrel)}
  }else end=ray.ray.at(80,new THREE.Vector3());
  const a=new THREE.Vector3();gun.userData.muzzle.getWorldPosition(a);
  const geo=new THREE.BufferGeometry().setFromPoints([a,end]);
  const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xfff176}));scene.add(line);tracers.push({line,life:.06});
  if(NET)netSend({t:'s',a:[R1(a.x),R1(a.y),R1(a.z)],b:[R1(end.x),R1(end.y),R1(end.z)],w:cw});
  if(ammo===0)reload();else hud();
}
function pierceShot(hits,W){ // [Z30] the sniper round carries on through bodies until it meets something solid
  const got=new Map();let end=null;
  for(const h of hits){const o=h.object.userData.enemy||h.object.userData.rp;if(!o){end=h.point.clone();puff(h.point,0xffffff,8,4);queueBoom(h.object.userData.barrel);break}
    const g=got.get(o);if(g)g.head=g.head===1?1:hitZone(h)||g.head;else if(got.size<W.pierce)got.set(o,{p:h.point,head:hitZone(h),rp:!!h.object.userData.rp});else{end=h.point.clone();break}}
  for(const[o,g]of got)if(g.rp)pvpHit(o,!!g.head,PVP[cw],g.p);else gunHit(o,g.p,g.head,dmgOf(cw),undefined,cw,UPDMG[upg[cw]||0]);
  return end||ray.ray.at(80,new THREE.Vector3())}
/* ---------- [Z7] shotgun: pellets with distance falloff, pump cycle, ejected shells ---------- */
let pumpT=0,pumpFresh=false,reloadEmpty=false;const shells=[];
const SG={pellets:8,full:4,zero:18,minK:.12,headRange:6,headMul:2,cone:.075};
function sgFalloff(d){return clamp(1-(d-SG.full)/(SG.zero-SG.full),SG.minK,1)}
function ejectShell(){
  const p=new THREE.Vector3(),q=new THREE.Quaternion();gun.userData.model.localToWorld(p.set(.022,.012,.02));camera.getWorldQuaternion(q);
  const r=new THREE.Vector3(1,0,0).applyQuaternion(q),u=new THREE.Vector3(0,1,0).applyQuaternion(q),f=new THREE.Vector3(0,0,-1).applyQuaternion(q);
  const m=shellMesh();m.scale.setScalar(1.35);m.position.copy(p);m.quaternion.copy(q);scene.add(m);
  shells.push({m,v:r.multiplyScalar(rr(2.2,3)).add(u.multiplyScalar(rr(1.8,2.6))).add(f.multiplyScalar(rr(-.3,.4))).add(new THREE.Vector3(P.vx,0,P.vz)),w:new THREE.Vector3(rr(-14,14),rr(-20,20),rr(8,16)),t:0,b:0});
  if(shells.length>24){scene.remove(shells.shift().m)}
}
function updateShells(dt){
  for(let i=shells.length-1;i>=0;i--){const s=shells[i];s.t+=dt;
    if(s.b<4){s.v.y-=14*lowG(s.m.position.x,s.m.position.z,s.m.position.y)*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=s.w.x*dt;s.m.rotation.y+=s.w.y*dt;s.m.rotation.z+=s.w.z*dt;
      const gy=heightAt(s.m.position.x,s.m.position.z,s.m.position.y+.3)+.013;
      if(s.m.position.y<gy&&s.v.y<0){s.m.position.y=gy;s.b++;s.v.y=-s.v.y*.32;s.v.x*=.55;s.v.z*=.55;s.w.multiplyScalar(.5);
        if(s.b<3&&Math.hypot(s.m.position.x-P.x,s.m.position.z-P.z)<8)sfx('casing',{x:s.m.position.x,z:s.m.position.z,y:s.m.position.y,v:1.4/(s.b+1),r:.7,j:.1});
        if(s.b>=4||Math.abs(s.v.y)<.4){s.b=4;s.m.rotation.x=Math.PI/2*(Math.random()<.5?1:-1)*0;s.m.rotation.z=0}}}
    if(s.t>8){scene.remove(s.m);shells.splice(i,1)}}
}
function shootShotgun(Wp){
  if(P.dead||state!=='play'||cd>0||swapT>0||pumpT>0)return;
  if(reloading){if(ammo>0&&Wp.shells)reloading=false;else return}            // fire interrupts a shell-by-shell reload
  if(ammo<=0){reload();return}
  ammo--;cd=Wp.rate*MOD.rate;recoil=Wp.kick*MOD.spread;flash=.07;shake=Math.max(shake,Wp.shells?.16:.3);
  gunSnd(Wp.snd);
  P.pitch=clamp(P.pitch+.026*MOD.spread*(1-.45*adsK),-1.4,1.4);
  const cone=(Wp.cone||SG.cone)*MOD.spread*(1-.35*adsK)*(1-.2*P.crouch),tg=enemies.flatMap(e=>e.hits).concat(shootables),acc=new Map(),pacc=new Map();
  if(NET&&NET.mode==='dm')for(const r of rps.values())if(!r.dead&&r.lt)tg.push(...r.hits);
  const a=new THREE.Vector3();gun.userData.muzzle.getWorldPosition(a);
  for(let k=0;k<Wp.pellets;k++){
    const an=Math.random()*Math.PI*2,rad=Math.sqrt(Math.random())*cone;
    ray.setFromCamera({x:Math.cos(an)*rad,y:Math.sin(an)*rad*innerWidth/innerHeight},camera);
    const hits=ray.intersectObjects(tg,false);let end;
    if(hits.length){const h=hits[0];end=h.point.clone();const e=h.object.userData.enemy,rp=h.object.userData.rp;
      if(rp){const o=pacc.get(rp)||{dmg:0,head:false,p:h.point};o.dmg+=PVP[cw]*sgFalloff(h.distance);if(h.object.userData.head&&h.distance<=SG.headRange)o.head=true;pacc.set(rp,o)}
      else if(e){const d=h.distance,head=!!h.object.userData.head,o=acc.get(e)||{dmg:0,q:0,head:false,p:h.point};o.q+=sgFalloff(d);
        let dm=dmgOf(cw)*sgFalloff(d);if(head){if(d<=SG.headRange)o.head=true;else dm*=SG.headMul}else if(d<=SG.headRange&&!o.head&&hitZone(h)===2)o.head=2;
        o.dmg+=dm;acc.set(e,o)}
      else{puff(h.point,0xffffff,2,2.5);queueBoom(h.object.userData.barrel)}
    }else end=ray.ray.at(40,new THREE.Vector3());
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,end]),new THREE.LineBasicMaterial({color:0xffe08a,transparent:true,opacity:.7}));scene.add(line);tracers.push({line,life:.05});
    if(NET&&k<3)netSend({t:'s',a:[R1(a.x),R1(a.y),R1(a.z)],b:[R1(end.x),R1(end.y),R1(end.z)],w:k?-1:cw});
  }
  for(const[e,o]of acc)gunHit(e,o.p,o.head,o.dmg,undefined,cw,Math.min(1,o.q/(Wp.pellets*.6))*UPDMG[upg[cw]||0]); // 60% of the pellets counts as a full hit
  for(const[rp,o]of pacc)pvpHit(rp,o.head,o.dmg,o.p);
  if(!Wp.shells);else if(ammo>0)pumpT=.58;else pumpFresh=true;                          // pump after the shot; an empty gun pumps after reloading
  const g0=cw;hud();if(ammo===0)setTimeout(()=>{if(cw===g0&&ammo===0)reload()},250);
}
/* ---------- [Z30] burst fire, grenade launcher, dry-gun swap ---------- */
// flashlight on/off, and single fire for guns that are automatic or burst (other guns have one mode)
const singleFire={};
function toggleFlashlight(){if(state!=='play'||P.dead)return;flashOn=!flashOn;torch.intensity=flashOn?1.5:0;sfx('ui_tick',{ui:true,j:0})}
function toggleFireMode(){const W=WEAPONS[cw];if(state!=='play'||P.dead||!(W.auto||W.burst))return;singleFire[cw]=!singleFire[cw];burstN=0;sfx('ui_tick',{ui:true,j:0});popup(gunName(cw)+': '+(singleFire[cw]?'single fire':W.burst?'burst fire':'automatic'),'#fff');hud()}
let burstN=0,burstT=0;
const glGeo=new THREE.CylinderGeometry(.055,.055,.17,10).rotateX(Math.PI/2),glTip=new THREE.SphereGeometry(.055,10,8).translate(0,0,.085),glMat=toon(0x3f5a3a);
function spawnGL(pos,v,k,vis){const g=new THREE.Group();g.add(outlined(new THREE.Mesh(glGeo,glMat),.12),new THREE.Mesh(glTip,arrowMats.fl));g.position.copy(pos);g.lookAt(pos.clone().add(v));scene.add(g);arrows.push({m:g,v,dmg:dmgOf(11),life:4,vis,gl:true,k})}
function fireGL(){
  const W=WEAPONS[cw];if(P.dead||state!=='play'||reloading||cd>0||swapT>0)return;if(ammo<=0){reload();return}
  ammo--;cd=W.rate*MOD.rate;recoil=W.kick*MOD.spread;flash=.05;gunSnd('launcher');P.pitch=clamp(P.pitch+.018*MOD.spread*(1-.5*adsK),-1.4,1.4);
  const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion),pos=camera.position.clone().addScaledVector(dir,.6);pos.y-=.06;const v=dir.multiplyScalar(34);v.y+=2.4;
  spawnGL(pos,v.clone(),UPDMG[upg[cw]||0]*MOD.dmg);arrows[arrows.length-1].eye=camera.position.clone();if(NET)netSend({t:'pj',k:3,p:[R1(pos.x),R1(pos.y),R1(pos.z)],v:[R1(v.x),R1(v.y),R1(v.z)]});
  if(ammo===0)reload();else hud();
}
function drySwap(){ // pulling the trigger on a gun with nothing left brings up the next one that can fire
  if(ammo>0||reserve[cw]>0||reloading||swapT>0)return false;const p=ORDER.indexOf(cw);
  for(let n=1;n<ORDER.length;n++){const i=ORDER[(p+n)%ORDER.length];if(owned[i]&&(ammoW[i]>0||reserve[i]>0)){switchTo(i);return true}}return false}
/* ---------- [W1] hammering boards back onto windows: plank slaps on at .12 s, hammer lands at .30 (one end) and .54 (the other, driven home) ---------- */
const HAM={t:9,k:0,b:null,p:null,s:1,home:new THREE.Vector3(.2,-.1,-.78),g:new THREE.Group()},HAMT=[.12,.30,.54],HAM_T=.7,boardFx=[],nailM=new THREE.MeshStandardMaterial({color:0xc9ced6,metalness:.4,roughness:.35,emissive:0x1a1b1e}),nailG=new THREE.CylinderGeometry(.034,.034,.022,10),nailS=new THREE.CylinderGeometry(.011,.011,.1,6);
const hamWood=new THREE.MeshStandardMaterial({color:0xb5793f,metalness:0,roughness:.8,emissive:0x1d1106}),hamGrip=new THREE.MeshStandardMaterial({color:0xb3373f,metalness:0,roughness:.8,emissive:0x230708});
function handsBusy(){return !P.down&&!P.dead&&(HAM.t<HAM_T||HAM.k>.25||KNF.t<KNF.end-.08||KNF.k>.25)} // [W3] no shooting, aiming, melee or grenades until the board is on and the gun is back up
function hammerMesh(){ // hand end at the origin, head at the top, striking face towards -z
  const g=new THREE.Group();
  const h=new THREE.Mesh(new THREE.CylinderGeometry(.0135,.0165,.31,12),hamWood);h.position.y=.165;h.scale.z=1.25;g.add(h);
  const r=new THREE.Mesh(new THREE.CylinderGeometry(.0185,.021,.13,12),hamGrip);r.position.y=.045;r.scale.z=1.2;g.add(r);
  gbox(.034,.042,.05,GM.steel,0,.325,0,g);gcyl(.0135,.0165,-.022,-.058,GM.steel,0,.325,g,14);gcyl(.0235,.0235,-.056,-.082,GM.steel,0,.325,g,18);
  for(const sx of[-1,1])prof([[.02,.342],[.055,.338],[.098,.312],[.1,.302],[.055,.316],[.02,.31]],.0125,GM.steel,g,sx*.0105);
  return g}
{const m=hammerMesh();HAM.m=m;HAM.g.add(m);HAM.g.visible=false;camera.add(HAM.g)}
for(const b of BARS)for(const p of b.planks){p.userData.p0=p.position.clone();p.userData.r0=p.rotation.clone();
  p.userData.nails=[-1,1].map(s=>{const n=new THREE.Group(),head=new THREE.Mesh(nailG,nailM),st=new THREE.Mesh(nailS,nailM);st.position.y=-.05;n.add(head,st);n.position.set(b.ax?s*.8:b.nx*.058,0,b.ax?b.nz*.058:s*.8);if(b.ax)n.rotation.x=b.nz*Math.PI/2;else n.rotation.z=-b.nx*Math.PI/2;n.userData.o=n.position.clone();p.add(n);return n});nailsRest(p)}
// [V36] nails that are in the wood: one mesh per board; the separate ones are only drawn while they are hammered in
function nailsRest(p){let g=nailsRest.g;const N=p.userData.nails,k=N.map(n=>[...n.position.toArray(),n.rotation.x,n.rotation.z].map(v=>v.toFixed(3))).join();if(!g)g=nailsRest.g=new Map();let G=g.get(k);if(!G){const P=[],R=[],I=[];for(const n of N){n.updateMatrix();for(const m of n.children){m.updateMatrix();const M=n.matrix.clone().multiply(m.matrix),q=m.geometry.clone().applyMatrix4(M),o=P.length/3;P.push(...q.attributes.position.array);R.push(...q.attributes.normal.array);for(const i of q.index.array)I.push(i+o)}}
  G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(R,3));G.setIndex(I);g.set(k,G)}
  const m=new THREE.Mesh(G,nailM);m.castShadow=m.receiveShadow=true;p.add(m);p.userData.rest=m;for(const n of N)n.visible=false}
function boardDone(f){const p=f.p;p.position.copy(p.userData.p0);p.rotation.copy(p.userData.r0);for(const n of p.userData.nails){n.visible=false;n.position.copy(n.userData.o)}p.userData.rest.visible=true;if(p.parent)p.updateMatrix()}
function hammerBoard(b,mine,s=1){ // animate the board that has just been put back
  const p=b.planks[b.boards-1];if(!p||!p.userData.nails)return;const old=boardFx.findIndex(f=>f.p===p);if(old>=0)boardDone(boardFx.splice(old,1)[0]);
  if(mine){HAM.from=(HAM.from||new THREE.Vector3()).copy(HAM.k>.05&&HAM.a?HAM.a[2]:HAM.home);HAM.t=0;HAM.b=b;HAM.p=p;const v=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);s=(b.ax?v.x:v.z)>=0?-1:1}   // your left end goes first
  boardFx.push({b,p,t:0,n:0,s,mine});boardPose(boardFx[boardFx.length-1])}
function boardPose(f){const p=f.p,b=f.b,t=f.t,a=clamp(t/HAMT[0],0,1),e=1-(1-a)*(1-a),out=(1-e)*.85,hit=k=>t>HAMT[k]?Math.exp(-(t-HAMT[k])*26):0;
  const loose=t<HAMT[1]?1:t<HAMT[2]?.45:0,sh=(hit(1)+hit(2))*.022;
  p.position.copy(p.userData.p0);p.position.x+=b.nx*(out+loose*.035-sh);p.position.z+=b.nz*(out+loose*.035-sh);p.position.y-=(1-e)*.45+hit(1)*.012;
  p.rotation.copy(p.userData.r0);p.rotation[b.ax?'z':'x']+=(1-e)*.5+loose*.045*f.s;
  p.userData.rest.visible=false;p.userData.nails.forEach((n,i)=>{const first=(i?1:-1)===f.s,at=first?HAMT[1]:HAMT[2];n.visible=t>at-.16;const d=t>=at?0:.07;n.position.copy(n.userData.o);n.position.x+=b.nx*d;n.position.z+=b.nz*d})}
const hamV=new THREE.Vector3();
function nailAt(f,k){const n=f.p.userData.nails[(k===1?f.s:-f.s)>0?1:0];f.p.updateMatrixWorld(true);return n.getWorldPosition(hamV)}
function updateHammer(dt){
  for(let i=boardFx.length-1;i>=0;i--){const f=boardFx[i];f.t+=dt;
    while(f.n<3&&f.t>=HAMT[f.n]){const k=f.n++,b=f.b,at={x:b.ix,z:b.iz,y:b.fy};
      if(k===0){sfx(SMAP.plank_set?'plank_set':'board_fix',{...at,v:.8});puff(f.p.userData.p0.clone(),0xe0c9a6,3,1.6)}
      else{sfx(k===1?(SMAP.hammer?'hammer':'board_fix'):(SMAP.hammer_last?'hammer_last':'board_fix'),{...at,r:SMAP.hammer?1:k===1?1.15:.9});boardPose(f);const q=nailAt(f,k).clone();puff(q,0xffe9a8,k===2?4:3,1.7);if(f.mine)shake=Math.max(shake,k===2?.09:.06)}}
    if(f.t>=HAM_T||!f.p.visible){boardDone(f);boardFx.splice(i,1)}else boardPose(f)}
  // first-person hammer
  HAM.t+=dt*(CLS.has('builder')?1.333:1);const on=HAM.t<HAM_T+.04&&state==='play'&&!P.down&&!P.dead;HAM.k=clamp(HAM.k+(on?dt/.09:-dt/.14),0,1);HAM.g.visible=HAM.k>.01;if(HAM.k>.01)gun.position.y-=HAM.k*HAM.k*(3-2*HAM.k)*.62;gun.visible=HAM.k<.97;
  if(!HAM.g.visible)return;
  const t=HAM.t,wind=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)},blow=k=>{const u=clamp((t-HAMT[k]+.075)/.075,0,1);return u*u};
  // x: 1 = cocked back over the shoulder, 0 = on the nail
  let x=t<HAMT[1]?wind(0,.2)*(1-blow(1)):t<HAMT[2]?wind(HAMT[1]+.04,.45)*(1-blow(2)):wind(HAMT[2]+.05,.76)*.75;
  const f=boardFx.find(f=>f.mine),aim=(k,o)=>{const q=camera.worldToLocal(nailAt(f,k).clone()),z=Math.max(.35,-q.z);o.set(clamp(q.x/z,-.62,.62)*.78,clamp(q.y/z,-.5,.4)*.78,-.78)};
  if(f){if(!HAM.a)HAM.a=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(.1,0,-.78)];camera.updateMatrixWorld(true);aim(1,HAM.a[0]);aim(2,HAM.a[1]);if(t<HAMT[1])HAM.a[2].lerpVectors(HAM.from,HAM.a[0],wind(0,.21));else HAM.a[2].lerpVectors(HAM.a[0],HAM.a[1],wind(HAMT[1]+.05,.47))}
  const T=HAM.a?HAM.a[2]:hamV.set(.1,0,-.78),rc=clamp(.34-T.x*.9,-.1,.8),rx=-1.22+x*1.3,rz=rc+(.24-rc)*x,S=1.1; // the head lands on T, and the hand pulls back and to the right as it cocks
  HAM.g.rotation.set(rx,0,rz);HAM.g.scale.setScalar(S);hamV.set(0,.325,-.082).multiplyScalar(S).applyEuler((HAM.L||(HAM.L=new THREE.Euler())).set(-1.22,0,rc));
  HAM.g.position.set(T.x-hamV.x+x*(.07-T.x*.35),T.y-hamV.y-x*.07-(1-HAM.k)*.55,T.z-hamV.z+x*.05)}
/* ---------- [W4] knife: a left-hand stab. The gun is held aside, the blade goes in at KNFT, sticks in whoever it hit, and is pulled out at KNF.pull ---------- */
const KNF={t:9,k:0,ph:9,tg:null,off:new THREE.Vector3(),lk:new THREE.Vector3(),g:new THREE.Group(),arm:null,end:0,pull:0,dip:0},KNFT=.15,KNFS=.3;
const knfT=new THREE.Vector3(),knfD=new THREE.Vector3(),knfA=new THREE.Vector3(),knfH=new THREE.Vector3(),knfE=new THREE.Vector3(),knfX=new THREE.Vector3(),knfM=new THREE.Matrix4(),knfRay=new THREE.Raycaster();
const knfSteel=new THREE.MeshStandardMaterial({color:0x4a4f58,metalness:.5,roughness:.5,emissive:0x0c0d10}),knfEdge=new THREE.MeshStandardMaterial({color:0xe9eef4,metalness:.4,roughness:.25,emissive:0x3a3d42}),knfGrip=new THREE.MeshStandardMaterial({color:0x23262b,metalness:0,roughness:.9,emissive:0x060607});
function knifeMesh(){ // handle centre at the origin, blade towards +y, cutting edge towards -z
  const g=new THREE.Group();
  prof([[-.012,-.058],[-.0135,-.03],[-.0105,0],[-.0125,.03],[-.0115,.056],[.0115,.056],[.0095,.034],[.0125,.016],[.0095,0],[.0125,-.018],[.0095,-.034],[.0135,-.058]],.021,knfGrip,g);
  for(let i=0;i<5;i++)gbox(.0225,.0035,.019,GM.dark,0,-.04+i*.02,0,g);
  gbox(.017,.01,.026,knfSteel,0,-.063,0,g);prof([[-.02,.056],[-.022,.064],[.024,.068],[.03,.058],[.026,.055]],.017,knfSteel,g);
  prof([[-.013,.066],[-.013,.18],[-.004,.216],[.012,.246],[.0145,.225],[.0155,.19],[.0125,.09],[.0125,.066]],.0052,knfSteel,g);   // blade, clip point
  prof([[.006,.082],[.0165,.082],[.0195,.19],[.0175,.228],[.012,.25],[.0105,.236],[.0115,.19]],.0022,knfEdge,g);                 // ground edge
  for(let i=0;i<5;i++)gbox(.0056,.006,.004,GM.dark,0,.082+i*.0105,.0135,g);                                                       // saw back
  return g}
{const m=knifeMesh(),bl=m.children.slice(-7);KNF.blood=new THREE.Mesh(new THREE.BoxGeometry(.0064,.12,.026),new THREE.MeshBasicMaterial({color:0xa3151c}));KNF.blood.position.set(0,.165,-.001);m.add(KNF.blood);KNF.g.add(m);KNF.g.visible=false;camera.add(KNF.g)}
const knfFoe=t=>t.peer!==undefined,knfOn=t=>t&&(knfFoe(t)?!t.dead&&rps.get(t.peer)===t:t.hp>0&&enemies.includes(t));
function knifeTarget(){ // the closest one in front of you, within the old melee reach
  const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let best=null,bs=1e9;const L=enemies.slice();if(NET&&NET.mode==='dm')for(const r of rps.values())if(!r.dead&&r.lt&&!(NET.teams&&r.tm===NET.tm))L.push(r);
  for(const e of L){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz),c=(dx*fx+dz*fz)/(d||1);if(d>=2.4||Math.abs(e.y-P.y)>=1.4||c<=.35)continue;const s=d+(1-c)*3;if(s<bs){bs=s;best=e}}return best}
function knifeStick(e){ // where the blade goes in: under the crosshair if that is on the body, else the middle of the body
  camera.updateMatrixWorld(true);/* the shot shapes stay where the last picture drew them: asking three.js for fresh positions here would put them back in the undrawn pose */knfRay.setFromCamera({x:0,y:0},camera);knfRay.far=5;let h=knfRay.intersectObjects(e.hits,false)[0];
  if(!h){let b=null,bd=1e9;for(const o of e.hits){if(o.userData.head)continue;knfA.setFromMatrixPosition(o.matrixWorld);const q=knfA.clone().project(camera),d=Math.hypot(q.x,q.y);if(d<bd){bd=d;b=o}}
    if(b){knfA.setFromMatrixPosition(b.matrixWorld);knfRay.set(camera.position,knfA.clone().sub(camera.position).normalize());h=knfRay.intersectObjects(e.hits,false)[0]}}
  if(h)KNF.off.copy(h.point);else KNF.off.set(e.x,e.y+1.1,e.z);e.g.worldToLocal(KNF.off)}
function knifeAt(o){return camera.worldToLocal(KNF.tg.g.localToWorld(o.copy(KNF.off)))}
function knifeOut(hit){ // blade comes out: damage, blood, and they stumble back
  const e=KNF.tg;KNF.tg=null;KNF.pull=KNF.t;KNF.end=KNF.t+.3;if(!knfOn(e))return;const p=e.g.localToWorld(KNF.off.clone()),dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1;
  puff(p,0xb3121d,5,2.2);shake=Math.max(shake,.16);sfx('flesh',{x:e.x,z:e.z,y:e.y,v:1.1,r:1.15});
  if(knfFoe(e)){pvpHit(e,false,55,p);return}
  e.kb=[dx/d*1.6,dz/d*1.6];meleeT=.2;hitEnemy(e,p,false,3);if(e.hp>0){e.stagT=.6;e.atkT=0;e.atkCd=Math.max(e.atkCd||0,.6)}}
function updateKnife(dt){
  KNF.t+=dt;const t=KNF.t,live=state==='play'&&!P.dead&&!P.down;if(!live&&t<KNF.end){KNF.tg=null;KNF.t=9}
  const on=KNF.t<KNF.end-.08;KNF.k=clamp(KNF.k+(on?dt/.07:-dt/.12),0,.95);
  if(KNF.k>0){const k=KNF.k*KNF.k*(3-2*KNF.k);gun.position.x+=.07*k;gun.position.y-=.12*k;gun.position.z+=.07*k;gun.rotation.z-=.3*k;gun.rotation.x+=.22*k}
  const e=KNF.tg;
  {let want=0;if(e){const y=KNF.ph===1?e.g.localToWorld(knfT.copy(KNF.off)).y:e.y+(e.hound?.5:1.15*(e.s||1)),a=Math.atan2(y-camera.position.y,Math.hypot(e.x-P.x,e.z-P.z)-.25)-P.pitch;want=clamp(a+.24,-.75,0)}   // look down a little at low ones; only the picture moves, not your aim
   KNF.dip+=(want-KNF.dip)*Math.min(1,dt*(e?18:9));if(KNF.dip<-.002){camera.rotation.x+=KNF.dip;camera.position.y+=KNF.dip*.45;camera.updateMatrixWorld(true)}}
  if(e){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1,near=.8*(e.s||1)+.5;
    if(t<KNFT+.02&&d>near){const m=Math.min(d-near,dt*10);P.x+=dx/d*m;P.z+=dz/d*m;collide(P,.5)}                             // a short lunge, so the blade really reaches
    P.vx*=Math.exp(-dt*12);P.vz*=Math.exp(-dt*12);if(!knfFoe(e)){e.stagT=Math.max(e.stagT||0,.2);e.atkT=0;e.atkCd=Math.max(e.atkCd||0,.35)}
    if(KNF.ph===0&&t>=KNFT){if(knfOn(e)){KNF.ph=1;knifeStick(e);shake=Math.max(shake,.22);const p=e.g.localToWorld(KNF.off.clone());puff(p,0xb3121d,3,1.4);KNF.blood.visible=true;
        if(SMAP.knife_hit)sfx('knife_hit',{x:e.x,y:e.y,z:e.z});else sfx('smack')}else{KNF.tg=null;KNF.pull=t;KNF.end=t+.3}}
    else if(KNF.ph===1){const q=knifeAt(knfT);if(t>=KNFT+KNFS||!knfOn(e)||q.z>-.3||Math.abs(q.x/q.z)>1||d>3)knifeOut()}}
  const vis=t<KNF.end&&KNF.k>.01;KNF.g.visible=vis;if(KNF.arm)KNF.arm.show(vis);if(!vis)return;
  // hand path in camera space. A: cocked back, H: handle when the blade is home, D: blade direction
  const ss=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};knfA.set(-.27,-.2,-.24);
  if(KNF.tg&&KNF.ph===1)KNF.lk.copy(knifeAt(knfT));else if(KNF.tg&&KNF.ph===0)KNF.lk.copy(camera.worldToLocal(knfT.set(KNF.tg.x,KNF.tg.y+(KNF.tg.hound?.5:1.15*(KNF.tg.s||1)),KNF.tg.z)).setZ(Math.max(knfT.z,-1.1)));
  knfT.copy(KNF.lk);knfT.x=clamp(knfT.x,-.5,.5);knfT.y=clamp(knfT.y,-.6,.35);knfD.copy(knfT).sub(knfX.set(-.36,-.34,-.05)).normalize();
  const stuck=KNF.hit;knfH.copy(knfT).addScaledVector(knfD,-(stuck?.15:.24));
  if(t<KNFT){const r=ss(0,.075),u=clamp((t-.075)/(KNFT-.075),0,1),th=u*u;KNF.g.position.set(-.36,-.62,-.2).lerp(knfA,r).lerp(knfH,th)}
  else if(t<KNF.pull||KNF.tg){const v=t-KNFT,tug=ss(KNFT+KNFS-.11,KNFT+KNFS-.02);KNF.g.position.copy(knfH).addScaledVector(knfD,.03*Math.exp(-v*22)*Math.cos(v*60)-(stuck?.022*tug:.0))}
  else{const v=t-KNF.pull,o=1-Math.pow(1-clamp(v/.1,0,1),2);KNF.g.position.copy(knfH).lerp(knfA,o);KNF.g.position.y-=.5*ss(KNF.pull+.1,KNF.end)}
  const tw=stuck&&t>KNFT?.35*ss(KNFT+KNFS-.13,KNFT+KNFS):0;                                                                 // twists before it comes out
  knfE.set(Math.sin(tw)*.8,1,.2);knfX.crossVectors(knfD,knfE).normalize();knfE.crossVectors(knfX,knfD);KNF.g.quaternion.setFromRotationMatrix(knfM.makeBasis(knfX,knfD,knfE));{const f=stuck?clamp(knfH.length()/.85,1,1.5):1;KNF.g.scale.setScalar(f);if(f>1)KNF.g.position.addScaledVector(knfD,-.1*(f-1))}KNF.g.updateMatrix();   // a far target: a slightly larger arm, so its end stays out of view
  if(!KNF.arm&&typeof WA!=='undefined'&&WA.arm){KNF.arm=WA.arm(KNF.g);KNF.arm.H.s=-1}
  if(KNF.arm)KNF.arm.pose([0,0,0],[0,KNF.ry||0,0],'tight',[-.3,-.42,.1],[-.75,-.6,.1])}
/* bow + arrows */
const ray2=new THREE.Raycaster(),zapS=new THREE.Vector3(),zapU=new THREE.Vector3();
const arrowGeos={
  shaft:new THREE.CylinderGeometry(.015,.015,.7,6).rotateX(Math.PI/2),
  tip:new THREE.SphereGeometry(.07,10,8).translate(0,0,.38),
  fl:new THREE.BoxGeometry(.12,.01,.14)
};
const arrowMats={shaft:toon(0xadb5bd),tip:new THREE.MeshBasicMaterial({color:0xff3b3b}),fl:toon(0xffd166)};
function spawnArrow(pos,dir,speed,dmg,vis){
  const g=new THREE.Group();
  g.add(new THREE.Mesh(arrowGeos.shaft,arrowMats.shaft),new THREE.Mesh(arrowGeos.tip,arrowMats.tip));
  const f1=new THREE.Mesh(arrowGeos.fl,arrowMats.fl),f2=f1.clone();f1.position.z=f2.position.z=-.3;f2.rotation.z=Math.PI/2;g.add(f1,f2);
  g.position.copy(pos);g.lookAt(pos.clone().add(dir));scene.add(g);
  arrows.push({m:g,v:dir.clone().multiplyScalar(speed),dmg,from:pos.clone(),life:5,stuck:false,vis,k:vis?1:UPDMG[upg[1]||0]*MOD.dmg});
}
function fireBolt(){
  if(P.dead||state!=='play'||reloading||cd>0||swapT>0)return;
  if(ammo<=0){reload();return}
  ammo--;cd=.3;recoil=1.6;bowSnd();
  P.pitch=clamp(P.pitch+.01*(1-.5*adsK),-1.4,1.4);
  const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  const pos=camera.position.clone().addScaledVector(dir,.5);pos.y-=.06;
  spawnArrow(pos,dir,70,dmgOf(cw));if(NET)netSend({t:'pj',k:0,p:[R1(pos.x),R1(pos.y),R1(pos.z)],v:[R1(dir.x*70),R1(dir.y*70),R1(dir.z*70)]});
  reload();
}
function updateArrows(dt){
  for(let i=arrows.length-1;i>=0;i--){
    const a=arrows[i];a.life-=dt;
    if(a.stuck){if(a.life<=0){scene.remove(a.m);arrows.splice(i,1)}continue}
    if(!a.zap)a.v.y-=(a.gl?15:4)*dt;
    const prev=a.m.position.clone(),next=prev.clone().addScaledVector(a.v,dt),dir=next.clone().sub(prev);let dist=dir.length()||.001;
    dir.divideScalar(dist);if(a.eye){prev.copy(a.eye);a.eye=null;dir.copy(next).sub(prev);dist=dir.length()||.001;dir.normalize()}ray2.set(prev,dir);ray2.far=dist+(a.zap?.1:.45); // [W3] a zapper bolt also hits what stands right in front of you
    const tg=a.vis?[]:enemies.flatMap(e=>e.hits);if(!a.vis&&NET&&NET.mode==='dm')for(const r of rps.values())if(!r.dead&&r.lt)tg.push(...r.hits);
    const hits=ray2.intersectObjects(tg.concat(a.gl?nadeSolids():shootables),false); // launcher shells stop at the zombie windows, like grenades
    if(a.zap&&!a.vis&&tg.length&&!(hits[0]&&tg.includes(hits[0].object))){ // the bolt is a ball, not a line: a graze counts
      zapS.set(-dir.z,0,dir.x).normalize();zapU.crossVectors(zapS,dir);let g=null;
      for(const[x,y]of[[.16,0],[-.16,0],[0,.16],[0,-.16]]){ray2.ray.origin.copy(prev).addScaledVector(zapS,x).addScaledVector(zapU,y);const q=ray2.intersectObjects(tg,false).find(h=>!h.object.userData.head);if(q&&(!g||q.distance<g.distance))g=q}
      if(g&&(!hits[0]||g.distance<hits[0].distance))hits.unshift(g)}
    if(hits.length){
      const h=hits[0],e=h.object.userData.enemy,rp=h.object.userData.rp;
      if(a.vis){scene.remove(a.m);arrows.splice(i,1);continue}
      if(rp)pvpHit(rp,!!h.object.userData.head,PVP[a.gl?11:a.zap?7:1],h.point);else if(a.zap){if(h.object.userData.barrel)queueBoom(h.object.userData.barrel);else if(e&&e.hp>0)gunHit(e,h.point,hitZone(h),30*(a.k||1)/MOD.dmg,undefined,7,1)}else if(e&&e.hp>0){const gi=a.gl?11:1;gunHit(e,h.point,hitZone(h),a.dmg,undefined,gi,UPDMG[upg[gi]||0]*(a.from&&a.from.distanceTo(h.point)>12?.35:1))}
      else if(h.object.userData.barrel)queueBoom(h.object.userData.barrel);
      scene.remove(a.m);arrows.splice(i,1);
      boltBlast(h.point.clone().addScaledVector(dir,-.15),a);
      continue;
    }
    a.m.position.copy(next);a.m.lookAt(next.clone().add(a.v));
    if(a.life<=0||Math.abs(next.x)>150||Math.abs(next.z)>150){scene.remove(a.m);arrows.splice(i,1);if(a.life<=0&&!a.vis)boltBlast(next,a)}
  }
}

/* ---------- grenades + melee ---------- */
const nades=[],nadeGeo=new THREE.SphereGeometry(.084,10,8),nadeMat=toon(0x17542a),nadeLed=new THREE.MeshBasicMaterial({color:0xff3b3b});
let nadeCd=0,meleeCd=0,meleeT=0;const gRay=new THREE.Raycaster();
const NADE_FUSE=2.1;
// unseen covers over the zombie windows and around the spawn rooms behind them: only grenades and launcher shells hit these; bullets, bolts and zombies pass
const nadeWalls=[],nadeSolids=()=>shootables.concat(nadeWalls);
for(const b of BARS){const add=(u,lat,w,d,h)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(b.ax?w:d,h,b.ax?d:w),hitMat);m.position.set(b.wx-b.nx*u+b.ax*lat,b.fy+h/2,b.wz-b.nz*u+b.az*lat);m.updateMatrixWorld();nadeWalls.push(m)};
  add(0,0,1.8,b.h*2,3);add(b.h+1.65,0,5.2,3.3,3.1)}
// where a grenade starts and one step of its flight; the aim line (nadeaim.js) uses both, so it always matches the throw
function nadeStart(){const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);let r=.6;gRay.set(camera.position,dir);gRay.far=.75;const h=gRay.intersectObjects(nadeSolids(),false)[0];if(h)r=Math.max(0,h.distance-.15); // never start on the far side of a wall
  return{p:camera.position.clone().addScaledVector(dir,r),v:dir.clone().multiplyScalar(17).add(new THREE.Vector3(P.vx*.6,3.2,P.vz*.6))}}
function nadeStep(p,v,dt,solid){let hit=0;
  v.y-=20*lowG(p.x,p.z,p.y)*dt;const step=v.clone().multiplyScalar(dt),dist=step.length();
  if(dist>1e-4){gRay.set(p,step.clone().divideScalar(dist));gRay.far=dist+.15;
    const h=gRay.intersectObjects(solid,false)[0];
    if(h&&h.face){const nn=h.face.normal.clone().transformDirection(h.object.matrixWorld);v.reflect(nn).multiplyScalar(.45);
      gRay.set(h.point.clone().addScaledVector(nn,.002),nn);gRay.far=.3;const c=gRay.intersectObjects(solid,false)[0];p.copy(h.point).addScaledVector(nn,c?Math.min(.15,c.distance/2):.15);hit=1} // in a tight corner, stay between the two walls
    else p.add(step)}
  for(const b of BARS){const x=p.x-b.wx,z=p.z-b.wz,s=x*b.nx+z*b.nz;if(Math.abs(s)<b.h+.13&&Math.abs(x*b.ax+z*b.az)<.95&&p.y>b.fy&&p.y<b.fy+3){const q=b.h+.13-s,k=v.x*b.nx+v.z*b.nz;p.x+=b.nx*q;p.z+=b.nz*q;if(k<0){v.x-=b.nx*k*1.45;v.z-=b.nz*k*1.45}}} // rolling along a window: stay in the room
  const g=heightAt(p.x,p.z,p.y);if(p.y<g+.084){p.y=g+.084;v.y=Math.abs(v.y)*.35;v.x*=.7;v.z*=.7;hit=hit||2}
  return hit;
}
function throwNade(){mapHold(false);
  if(P.dead||P.down||P.koT>0||state!=='play'||nadeCd>0||P.gren<=0||swapT>0||handsBusy())return;
  P.gren--;nadeCd=.7;hud();
  const{p:pos,v:nv}=nadeStart();
  const m=outlined(new THREE.Mesh(nadeGeo,nadeMat),.15),led=new THREE.Mesh(new THREE.SphereGeometry(.03,6,4),nadeLed);led.position.y=.078;m.add(led);
  m.position.copy(pos);scene.add(m);
  nades.push({m,led,v:nv,t:NADE_FUSE});
  if(NET)netSend({t:'pj',k:1,p:[R1(pos.x),R1(pos.y),R1(pos.z)],v:[R1(nv.x),R1(nv.y),R1(nv.z)]});
  sfx('throw',{dry:true});swapT=Math.max(swapT,.18);
}
function updateNades(dt){const solid=nades.length?nadeSolids():null;
  for(let i=nades.length-1;i>=0;i--){const n=nades[i],p=n.m.position;n.t-=dt;
    if(nadeStep(p,n.v,dt,solid)===1&&n.v.length()>2)sfx('bounce',{x:p.x,z:p.z,y:p.y,j:.1});
    n.m.rotation.x+=dt*8;n.led.visible=Math.sin(n.t*(n.t<.7?40:14))>0;
    if(n.t<=0){scene.remove(n.m);nades.splice(i,1);if(!n.vis)netBoom('nade',p.x,p.y+.2,p.z,.85)}}
}
// [C4] a red barrel in reach and in front goes off when knifed, like when shot (queueBoom tells co-op players)
function knifeBarrel(){
  const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),eye=new THREE.Vector3(P.x,P.y+1.4,P.z),ray=new THREE.Raycaster();
  for(const b of barrels){if(!b.alive||Math.abs(b.y-P.y)>1.3)continue;const dx=b.x-P.x,dz=b.z-P.z,d=Math.hypot(dx,dz);if(d>2.3||(dx*fx+dz*fz)/(d||1)<.6)continue;
    const to=new THREE.Vector3(b.x,b.y+.6,b.z).sub(eye);ray.set(eye,to.clone().normalize());ray.far=to.length()+.5;const h=ray.intersectObjects(shootables,false)[0];if(h&&h.object.userData.barrel===b)return b}
  return null}
function melee(){
  mapHold(false);
  if(P.dead||P.down||P.koT>0||state!=='play'||meleeCd>0||handsBusy())return;reloading=false;const e=knifeTarget();
  KNF.t=0;KNF.ph=0;KNF.tg=e;KNF.hit=!!e;KNF.pull=e?9:KNFT+.05;KNF.end=e?9:KNFT+.31;KNF.lk.set(.02,-.06,-.95);KNF.blood.visible=false;meleeCd=e?.8:.6;
  sfx(SMAP.knife?'knife':'melee',{dry:true,j:.08});const bar=knifeBarrel();if(bar)queueBoom(bar,.12);if(NET)netSend({t:'ml',h:e?1:0,id:e&&!knfFoe(e)?e.id:-1})}
