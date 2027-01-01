/* co-op: the downed pose teammates see, and spectating after you bleed out */
const SPEC={on:false,peer:null,rp:null,
  mates(){const a=[...rps.values()].filter(r=>r.lt&&!r.dead);const up=a.filter(r=>!r.down);return up.length?up:a},
  next(d=1){const a=SPEC.mates();if(!a.length)return;let i=a.findIndex(r=>r.peer===SPEC.peer);const r=a[((i<0?0:i+d)%a.length+a.length)%a.length];if(r.peer!==SPEC.peer){SPEC.peer=r.peer;P.yaw=r.yaw;P.pitch=-.18}},
  label(){return SPEC.rp?' · Watching '+SPEC.rp.name+(SPEC.mates().length>1?(MOBILE?' (tap to switch)':pad.on?' (RB to switch)':' (click to switch)'):''):''},
  // called by update() every frame while you are dead; false means there is nobody to watch
  cam(dt){
    if(!NET||!NET.coop){SPEC.off();return false}
    const a=SPEC.mates();let rp=a.find(r=>r.peer===SPEC.peer);
    if(!rp){if(!a.length){SPEC.off();return false}SPEC.peer=null;SPEC.next();rp=a[0]}
    if(!SPEC.on){SPEC.on=true;SPEC.snap=true;document.body.classList.add('spec')}
    SPEC.rp=rp;gun.visible=false;
    const k=2*dt;if(keys.ArrowLeft)P.yaw+=k;if(keys.ArrowRight)P.yaw-=k;if(keys.ArrowUp)P.pitch+=k;if(keys.ArrowDown)P.pitch-=k;P.pitch=clamp(P.pitch,-1.2,.7);
    const bump=[...(navigator.getGamepads?navigator.getGamepads():[])].some(g=>g&&g.buttons[5]&&g.buttons[5].pressed);if(bump&&!SPEC.bump)SPEC.next();SPEC.bump=bump;
    // over the teammate's shoulder; a wall behind them pulls the camera in
    const h=rp.down?.8:1.6,cp=Math.cos(P.pitch),back=SPEC.v.set(Math.sin(P.yaw)*cp,-Math.sin(P.pitch),Math.cos(P.yaw)*cp);
    SPEC.o.set(rp.x,rp.y+h,rp.z);let d=3.4;SPEC.rc.set(SPEC.o,back);SPEC.rc.far=d+.3;
    for(const q of SPEC.rc.intersectObjects(shootables,false)){const u=q.object.userData;if(u.rp||u.e||u.head||u.enemy)continue;d=Math.max(.5,q.distance-.3);break}
    SPEC.d=SPEC.snap||d<SPEC.d?d:SPEC.d+(d-SPEC.d)*Math.min(1,dt*6);SPEC.snap=false;
    camera.position.copy(SPEC.o).addScaledVector(back,SPEC.d);camera.rotation.set(P.pitch,P.yaw,0);return true},
  off(){if(!SPEC.on)return;SPEC.on=false;SPEC.rp=SPEC.peer=null;gun.visible=true;document.body.classList.remove('spec')},
  v:new THREE.Vector3(),o:new THREE.Vector3(),rc:new THREE.Raycaster(),d:3.4};
{const s=document.createElement('style');s.textContent='body.spec #cross{display:none}';document.head.appendChild(s);
 const live=()=>SPEC.on&&state==='play';
 canvas.addEventListener('mousedown',e=>{if(live()&&!netFrozen())SPEC.next(e.button===2?-1:1)});
 addEventListener('keydown',e=>{if(live()&&(e.code==='KeyA'||e.code==='KeyD'))SPEC.next(e.code==='KeyA'?-1:1)});
 // touch: a short tap that did not drag
 let t0=null;addEventListener('touchstart',e=>{const t=e.changedTouches[0];t0=live()?[t.clientX,t.clientY,performance.now(),t.identifier]:null},{capture:true,passive:true});
 addEventListener('touchend',e=>{const t=e.changedTouches[0];if(t0&&live()&&t.identifier===t0[3]&&performance.now()-t0[2]<250&&Math.hypot(t.clientX-t0[0],t.clientY-t0[1])<12)SPEC.next();t0=null},{capture:true,passive:true})}
{const w=WA.tick;WA.tick=dt=>{w(dt);if(SPEC.on){if(!P.dead||state==='menu')SPEC.off();else gun.visible=false}}}
/* [V49] a teammate getting up off their back (GETUP, js/zombies.js). Fades into whatever they do next over the last stretch */
function mateUp(rp,u,arms){const h=rp.hu,B=rp.body,HY=h.hy!==undefined?h.hy:h.legs[0].position.y,L1=-h.knees[0].position.y,an=h.ank&&h.ank[0],L2=an?-an.position.y:HY-L1,q=GETUP.pose(u,{HY,L1,L2,ah:HY-L1-L2},{y0:.25,arms}),e=1-clamp((u-.84)/.16,0,1)**2*(3-2*clamp((u-.84)/.16,0,1));
  const mix=(o,x,y,z)=>{o.rotation.x+=(x-o.rotation.x)*e;o.rotation.y+=(y-o.rotation.y)*e;o.rotation.z+=(z-o.rotation.z)*e};
  rp.g.rotation.x=0;B.scale.y=1;B.rotation.x=q.rx*e;B.position.set(0,(q.y-HY*Math.cos(q.rx))*e,(q.z-HY*Math.sin(q.rx))*e);rp.tag.position.y=2.5-(HY-q.y)*1.5*e;
  mix(h.head,q.hx,q.tw*.5,0);if(h.body){h.body.rotation.x*=1-e;h.body.rotation.y+=(q.tw*.4-h.body.rotation.y)*e;h.body.position.y*=1-e;h.body.position.z*=1-e}
  for(const m of[0,1]){const s=m?1:-1;mix(h.arms[m],q.arm[m],0,s*q.out[m]);if(h.elbows)mix(h.elbows[m],q.el[m],0,0);const l=h.legs[m];l.position.y+=(HY-l.position.y)*e;l.position.z*=1-e;mix(l,q.leg[m],0,s*.05);mix(h.knees[m],q.knee[m],0,0)}
  if(h.gun)h.gun.visible=u>.9}
/* downed teammates: fall onto their back, clutch the wound, reach up for help, drag their legs if they crawl */
{const up=updateRPs;updateRPs=function(dt){up(dt);for(const rp of rps.values()){
  const k0=rp.downK||0,k=rp.downK=clamp(k0+(rp.down?dt/.55:-dt/(rp.downUp?.95:.4)),0,1);if(rp.down)rp.downUp=k>.9;if(!k)continue;
  if(!rp.down&&rp.downUp&&rp.hu&&rp.hu.knees){mateUp(rp,1-k,[[-1.25,-.85,.28],[-.42,-1.75,.3]]);continue}   // picked up by a teammate: the same way up
  const e=k*k*(3-2*k),B=rp.body,h=rp.hu,t=rp.downT=(rp.downT||0)+dt,spd=Math.min(1,Math.hypot(rp.vx,rp.vz)/2);
  const mix=(o,x,y,z)=>{o.rotation.x+=(x-o.rotation.x)*e;o.rotation.y+=(y-o.rotation.y)*e;o.rotation.z+=(z-o.rotation.z)*e};
  rp.g.rotation.x=0;B.scale.y=1;B.rotation.x=-1.46*e;B.position.set(0,.23*e,.8*e);rp.tag.position.y=2.5-1.2*e;
  if(!h||!h.arms)continue;
  const reach=Math.max(0,Math.sin(t*1.7)),breathe=Math.sin(t*3.4);
  mix(h.head,.34+.08*breathe,Math.sin(t*.9)*.45,0);
  if(h.body){h.body.rotation.x+=(.05+.025*breathe-h.body.rotation.x)*e;h.body.position.y*=1-e;h.body.position.z*=1-e}
  mix(h.arms[0],-1.25-.85*reach+.12*Math.sin(t*6)*reach,0,-.28);mix(h.arms[1],-.42,0,-.3);
  if(h.elbows){mix(h.elbows[0],-.85+.6*reach,0,0);mix(h.elbows[1],-1.75-.08*breathe,0,-.55)}
  for(let i=0;i<2;i++){const l=h.legs[i],s=i?-1:1,kick=Math.sin(t*7)*s*spd;if(h.hy!==undefined){l.position.y=h.hy;l.position.z=0}
    mix(l,(i?-.06:-.72)-.35*kick,0,i?.14:-.1);if(h.knees)mix(h.knees[i],(i?.12:1.35)+.4*Math.max(0,kick),0,0)}
  if(h.gun)h.gun.visible=e<.5;
}}}
/* knocked flat by the Foreman, as teammates see it: on their back with arms and legs flung out and stars going round. No clutching, no reaching: they get up by themselves */
{const up=updateRPs,star=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i&1?12:29;g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}g.closePath();g.fillStyle='#ffd166';g.fill();g.lineWidth=5;g.strokeStyle='#1b1b22';g.stroke();return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false})})();
 updateRPs=function(dt){up(dt);for(const rp of rps.values()){
  const k0=rp.koK||0,k=rp.koK=rp.down||rp.dead?0:clamp(k0+(rp.ko?dt/.75:-dt/KO_RISE),0,1);if(rp.ko)rp.koUp=k>.9;
  if(!k){if(rp.stars)rp.stars.visible=false;continue}
  if(!rp.ko&&rp.koUp&&rp.hu&&rp.hu.knees){rp.koC+=dt;if(rp.stars)rp.stars.visible=false;mateUp(rp,1-k,[[-.15,-.25,1.5],[-.15,-.5,1.5]]);continue}
  const e=k*k*(3-2*k),B=rp.body,h=rp.hu,t=rp.koC=k0?(rp.koC||0)+dt:0,land=t-KO_FLY,kick=1-clamp(land/.3,0,1);   // the blast ragdoll: legs and arms flail in the air, a thud, then flat
  const mix=(o,x,y,z)=>{o.rotation.x+=(x-o.rotation.x)*e;o.rotation.y+=(y-o.rotation.y)*e;o.rotation.z+=(z-o.rotation.z)*e};
  rp.g.rotation.x=0;B.scale.y=1;B.rotation.x=-1.52*e;B.position.set(0,.2*e+(land>0&&rp.ko?Math.abs(Math.sin(Math.min(Math.PI,land*9)))*.12:0),.8*e);rp.tag.position.y=2.5-1.25*e;
  if(!rp.stars){rp.stars=new THREE.Group();for(let i=0;i<3;i++){const s=new THREE.Sprite(star);s.scale.setScalar(.2);rp.stars.add(s)}rp.g.add(rp.stars)}
  rp.stars.visible=k>.9&&land>0;rp.stars.position.set(0,.65,-.75);rp.stars.children.forEach((s,i)=>{const a=t*4+i*2.1;s.position.set(Math.cos(a)*.34,Math.sin(a*2)*.05,Math.sin(a)*.34)});
  if(!h||!h.arms)continue;
  mix(h.head,land>0?-.12:.5,Math.sin(t*3)*.25,0);if(h.body){h.body.rotation.x*=1-e;h.body.position.y*=1-e;h.body.position.z*=1-e}
  const fl=Math.sin(t*14)*.35*kick;mix(h.arms[0],-.15-1.6*kick+fl,0,-1.5+.7*kick);mix(h.arms[1],-.15-1.8*kick-fl,0,1.5-.7*kick);if(h.elbows){mix(h.elbows[0],-.25,0,0);mix(h.elbows[1],-.5,0,0)}
  for(let i=0;i<2;i++){const l=h.legs[i],s=i?-1:1;if(h.hy!==undefined){l.position.y=h.hy;l.position.z=0}mix(l,(i?-.05:-.3)-(i?.25:.95)*kick,0,.34*s);if(h.knees)mix(h.knees[i],(i?.1:.6)+(i?.5:.7)*kick,0,0)}
  if(h.gun)h.gun.visible=e<.4;
 }}}
