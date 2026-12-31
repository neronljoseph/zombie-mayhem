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
/* downed teammates: fall onto their back, clutch the wound, reach up for help, drag their legs if they crawl */
{const up=updateRPs;updateRPs=function(dt){up(dt);for(const rp of rps.values()){
  const k0=rp.downK||0,k=rp.downK=clamp(k0+(rp.down?dt/.55:-dt/.4),0,1);if(!k)continue;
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
