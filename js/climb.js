/* climb.js: zombies climb onto whatever a player is standing on. Wraps zombieThink, crawlLimbs, climbDone and killEnemy; loads after game.js, before visuals.js. */
/* ---------- [Z38] climbing ----------
   propOf(T)     the prop a player stands on, or null on a floor or ramp. computeField then leads zombies to the foot of it.
   climbPlan(e)  picks the face to climb and a landing spot. No room up there: the zombie hangs on the rim and claws at the player.
   climbPose     whole pose from (climb record, progress p), so the host and every co-op player draw the same movement.
   Heights are measured from the top of the prop in units of the zombie's size; forward distances from its face. ---------- */
const CLIMB_MAX=3.4;
function propAt(x,z,y){const h=heightAt(x,z,y+.05);if(h<-50)return null;let b=null;
  for(const o of boxes)if(!o.see&&Math.abs(o.y1-h)<.02&&Math.abs(x-o.x)<=o.hx&&Math.abs(z-o.z)<=o.hz){b=o;break}
  if(!b)return null;for(const s of SLABS)if(Math.abs(s.y-h)<.05&&x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1)return null;
  return{b,h}}
function propOf(T){const p=propAt(T.x,T.z,T.y);return p&&T.y-p.h<2?p:null}
// nodes: progress, hip height, forward position, whole-body pitch, roll. 's' = where it started, 'e' = landing spot, m(w,v) = part of the way up to v
const cm=(w,v)=>({w,v}),CLK={
  // shambler: grabs the rim, sags, scrabbles, flops over on its belly, knee up, stands
  walk:{T:[.95,.6],pc:.44,g:[.14,.27],r:[.8,.95],a:[.27,.33],b:[.76,.93],scr:26,p:[0,.12,.3,.44,.62,.76,.9,1],hip:['s',-.16,cm(.6,-.1),cm(.42,-.1),.06,.24,.55,'t'],f:['s',-.42,-.34,-.33,-.1,.1,cm(.8),'e'],ph:[.16,.42,.05,-.03,.95,1.12,.7,.16],ro:[0,0,.06,-.08,.1,-.06,0,0]},
  // runner: leaps, one hand on the rim, knees tucked, lands low and keeps going
  run:{T:[.32,.32],pc:.4,g:[.16,.34],r:[.55,.72],one:true,tuck:true,a:[.2,.27],b:[.86,.76],scr:0,p:[0,.18,.42,.62,.8,1],hip:['s',-.24,.12,.52,.4,'t'],f:['s','s',-.2,cm(.5),'e','e'],ph:[.28,.62,.5,.75,.6,.28],ro:[0,0,.18,.26,.08,0]},
  // mega: raises both arms, slams them on top, presses itself up and takes one huge step
  big:{T:[1.5,.5],pc:.3,g:[.2,.3],r:[.78,.95],raise:true,a:[.46,.52],b:[.66,.92],scr:7,ev:[[.3,'slam'],[.66,'step'],[.93,'step']],p:[0,.16,.3,.44,.62,.8,1],hip:['s',-.05,-.12,-.1,.34,.62,'t'],f:['s',-.5,-.42,-.42,-.06,cm(.7),'e'],ph:[.16,-.16,.42,.3,.62,.5,.16],ro:[0,0,0,.05,-.1,.06,0]},
  // bloater: first try slips, then rolls over the edge on its belly, legs kicking
  fat:{T:[1.9,.6],pc:.24,g:[.1,.2],r:[.84,.97],a:[.48,.54],b:[.86,.95],scr:44,ev:[[.33,'slip'],[.66,'flop']],p:[0,.1,.24,.34,.46,.62,.76,.9,1],hip:['s',-.14,cm(.45,-.1),-.04,-.18,.16,.26,.5,'t'],f:['s',-.5,-.46,-.54,-.52,-.14,.14,cm(.85),'e'],ph:[.05,.35,0,.12,.42,1.2,1.32,.75,.05],ro:[0,0,.1,-.12,0,.26,-.3,.12,0]},
  // spitter: hand over hand like a spider, knees out wide
  spit:{T:[.85,.55],pc:.5,g:[.08,.18],r:[.84,.97],hoh:true,wide:.75,a:[.14,.22],b:[.74,.86],scr:20,p:[0,.14,.32,.5,.68,.84,1],hip:['s',cm(.2,-.1),cm(.5,-.1),cm(.8,-.1),.16,.34,'t'],f:['s',-.36,-.34,-.32,-.02,cm(.75),'e'],ph:[.2,.3,.22,.28,.85,.8,.2],ro:[0,.13,-.13,.13,-.1,.05,0]},
  // foreman: one arm smashes down on the edge, then he simply steps up
  boss:{T:[1.5,.45],pc:.3,g:[.2,.3],r:[.6,.8],raise:true,a:[.36,.6],b:[.54,.9],scr:0,ev:[[.3,'smash'],[.54,'step'],[.92,'smash']],p:[0,.16,.3,.44,.62,.82,1],hip:['s',-.03,-.14,-.08,cm(.6,.5),.66,'t'],f:['s',-.45,-.4,-.4,-.05,cm(.75),'e'],ph:[.16,-.2,.5,.3,.5,.4,.16],ro:[0,.06,-.06,.08,-.08,.03,0]}};
const clKind=e=>e.boss?'boss':e.tough?'big':e.bloat?'fat':e.spit?'spit':e.runner?'run':'walk';
const clS=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},clMix=(a,b,k)=>a+(b-a)*k,clSpan=(K,p)=>{let i=0;while(i<K.p.length-2&&p>K.p[i+1])i++;return[i,clS(K.p[i],K.p[i+1],p)]};
// two-bone reach in the side view: angles for a limb of lengths a,b from its joint to (df forward, dy up), inside a body pitched by ph. dir 1 = knee, -1 = elbow
function clReach(a,b,df,dy,ph,dir){const l=clamp(Math.hypot(df,dy),Math.abs(a-b)+.13,a+b-.004),E=Math.acos(clamp((l*l-a*a-b*b)/(2*a*b),-1,1)),B=Math.atan2(b*Math.sin(E),a+b*Math.cos(E));
  let r=Math.atan2(-df,-dy)-ph-dir*B;while(r>1.9)r-=Math.PI*2;while(r<-4.4)r+=Math.PI*2;return[r,dir*E]}
function climbPose(e,C,p){
  const s=e.s,n=C.n;
  if(e.hound){ // crouch, spring, front paws first. No room on top: snaps at the rim and drops back
    const q=clS(0,.22,p),u=clamp((p-.2)/.8,0,1),arc=Math.sin(u*Math.PI),f=C.cling?-C.d0+(C.d0-.35)*arc:clMix(-C.d0,C.d1,u);
    const l=C.cling?0:C.lat*u;e.x=C.cx+n[0]*f-n[1]*l;e.z=C.cz+n[1]*f+n[0]*l;e.y=C.cling?C.y0+Math.max(.1,C.y1-C.y0-.25)*arc:C.y0+(C.y1-C.y0)*Math.min(1,clS(0,.72,u))+arc*.32;
    e.g.rotation.x=(p<.2?.12*q:-.85*Math.sin(Math.min(1,u*1.25)*Math.PI)+(u>.8?.25*(1-u)*5:0));e.t=(-1.57+3.14*clS(.25,1,u))/1.1;e.clp={C,h:1};e.crawl=.001;return}
  const K=CLK[C.k],HY=e.legs[0].position.y,TH=-e.knees[0].position.y,SH=HY-TH,rise=(C.y1-C.y0)/s,S=HY-rise,f0=-C.d0/s,f1=C.d1/s,[i,w]=clSpan(K,p);
  const hv=v=>v==='s'?S:v==='t'?HY:typeof v==='object'?Math.max(clMix(S,Math.max(v.v,S),v.w),v.v-.32):v<0?Math.max(S+v,-.72):Math.max(v,Math.min(S,HY-.2)),fv=v=>v==='s'?f0:v==='e'?f1:typeof v==='object'?f1*v.w:Math.min(v,f1);
  const L=(a,g)=>clMix(g(a[i]),g(a[i+1]),w),id=v=>v,ph=L(K.ph,id),hip=L(K.hip,hv),hf=L(K.f,fv),ro=L(K.ro,id);
  const rf=(hf-HY*Math.sin(ph))*s,ry=(hip-HY*Math.cos(ph))*s;
  const l=C.lat*clS(.42,.95,p);e.x=C.cx+n[0]*rf-n[1]*l;e.z=C.cz+n[1]*rf+n[0]*l;e.y=C.y1+ry;e.crawl=.001;e.g.rotation.x=ph-.1;e.g.rotation.z=ro;
  const q=e.clp={C,h:0,leg:[],knee:[],arm:[],el:[],wide:.1+(K.wide||0)*Math.sin(Math.min(1,p*1.05)*Math.PI),out:.08};
  // feet: floor, then against the face (or tucked), then on top
  for(const m of[0,1]){const sd=m?1:-1,wob=Math.sin(p*(K.scr||0)+m*Math.PI),hang=K.scr>40&&p>.55?.22:.13;
    let x=f0+sd*.07,y=-rise;const a=clS(K.a[m],K.a[m]+.12,p),b=clS(K.b[m]-.16,K.b[m],p);
    const wx=K.tuck?hf+.12:Math.max(-.08,hf-.5),wy=K.tuck?hip-.5:Math.min(-.1,hip-.66+wob*hang);x=clMix(x,wx,a);y=clMix(y,Math.max(wy,-rise),a);
    x=clMix(x,f1+sd*.09,b);y=clMix(y,0,b)+Math.sin(b*Math.PI)*.2;
    const r=clReach(TH,SH,x-hf,y-hip,ph,1);q.leg[m]=clamp(r[0],-2.7,1.2);q.knee[m]=clamp(r[1],0,2.6)}
  // hands: on the rim, sliding forward to push as the body comes over
  const SY=e.arms[0].position.y,AU=-e.elbows[0].position.y,AF=AU*1.15,sf=hf+(SY-HY)*Math.sin(ph),sy=hip+(SY-HY)*Math.cos(ph);
  const up=K.raise?clS(.02,.17,p)*(1-clS(.2,.3,p)):0;
  for(const m of[0,1]){const off=K.one&&m!==C.hand,g=off?0:clS(K.g[0]+(K.raise?0:m*.04),K.g[1]+(K.raise?0:m*.04),p)*(1-clS(K.r[0],K.r[1],p));
    let x=clMix(.08,Math.max(.1,Math.min(hf+.42,f1+.35)),clS(.5,.72,p)),y=.03;if(K.hoh){const h=Math.max(0,Math.sin(p*19+m*Math.PI))*(1-clS(.55,.7,p));x-=h*.12;y+=h*.3}
    const r=clReach(AU,AF,x-sf,y-sy,ph,-1);let ar=clMix(off?-.5-Math.sin(p*3.1)*1.1:-1.35,r[0],g),el=clMix(-.35,r[1],g);
    ar=clMix(ar,-2.95,up);el=clMix(el,-.35,up);
    if(C.sw>0&&m===C.hand){const t=1-C.sw/.42,k=t<.45?clS(0,.45,t):1-clS(.45,.72,t);ar=clMix(ar,t<.45?-3.05:-1.15-ph,t<.45?k:clS(.45,.6,t)*(1-clS(.8,1,t)));el=clMix(el,-.35,Math.sin(t*Math.PI))}
    q.arm[m]=ar;q.el[m]=Math.min(0,el)}
}
{const c0=crawlLimbs;crawlLimbs=function(e,c){const q=e.clp;if(!q||!q.C)return c0(e,c);if(e.shd)e.shd.visible=false;if(q.h)return;
  e.body.rotation.x=.1;e.body.rotation.z=0;for(const m of[0,1]){const sd=m?1:-1;e.legs[m].rotation.x=q.leg[m];e.legs[m].rotation.z=sd*(q.wide-.1);e.knees[m].rotation.x=q.knee[m];e.arms[m].rotation.x=q.arm[m];e.arms[m].rotation.z=sd*q.out;e.elbows[m].rotation.x=q.el[m]}}}
function climbEnd(e){e.clb=null;if(!e.hound&&e.clp)climbDone(e);e.clp=null;e.crawl=0;e.g.rotation.x=e.g.rotation.z=0;if(e.shd)e.shd.visible=true;if(!e.hound)for(const l of e.legs)l.rotation.z=0;e.pt=0;e.px=undefined;e.slim=0}
function climbFx(e,C,was,p){const K=e.hound?null:CLK[C.k],at=t=>was<t&&p>=t,o={x:C.cx,z:C.cz,y:C.y1},dust=(n,v)=>puff(new THREE.Vector3(C.cx,C.y1+.08,C.cz),0xbfb3a1,n,v),near=Math.hypot(P.x-C.cx,P.z-C.cz)<8;
  if(!K){if(at(.2))sfx('dash',{...o,v:.6,r:.8});if(at(.96)&&!C.cling)sfx('shuffle',{...o,v:1.3,r:1.3});return}
  if(!K.ev){if(at(K.g[1]))sfx('shuffle',{...o,v:1.5,r:.8});if(at(.62)){sfx('shuffle',{...o,v:1.6});dust(4,2)}if(at(.93))sfx(C.k==='run'?'fall':'shuffle',{...o,v:.8});return}
  for(const[t,k]of K.ev)if(at(t)){if(k==='slam'||k==='smash'){const bg=k==='smash';sfx('stomp',{...o,v:bg?1.6:1.3,r:bg?.75:.95});dust(bg?18:10,bg?5:3.5);if(near)shake=Math.max(shake,bg?.45:.2)}else if(k==='step')sfx('stomp',{...o,v:.9});else if(k==='slip'){sfx('shuffle',{...o,v:1.6,r:.7})}else{sfx('smack',{...o,v:.7,r:.7});dust(8,3)}}}
const climbT=(e,C)=>{const r=C.y1-C.y0;if(e.hound)return .34+.16*r;const T=CLK[C.k].T;return T[0]+T[1]*r};
function climbRoom(e,b,cx,cz,n,x,z){ // a free landing spot x,z on top of b?
  const t=b.y1,s=e.s,r=.28*s;if(Math.abs(x-b.x)>b.hx||Math.abs(z-b.z)>b.hz)return false;
  for(const o of boxes)if(o!==b&&o.y1>t+.3&&o.y0<t+1.75*s&&Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r)return false;
  for(const q of SLABS)if(q.y>t+.3&&q.y<t+1.8*s&&x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)return false;
  for(const v of viewers())if(Math.abs((v.y||0)-t)<1&&Math.hypot(v.x-x,v.z-z)<.62+.3*(s-1))return false;
  for(const o of enemies)if(o!==e&&(o.up||o.clb&&!o.clb.cling)){const q=o.clb?[...climbEndAt(o.clb),o.clb.y1]:[o.x,o.z,o.y];if(Math.abs(q[2]-t)<.6&&Math.hypot(q[0]-x,q[1]-z)<.62*Math.max(s,o.s))return false}
  return true}
// [forward, sideways] from the rim, straight ahead if possible, else beside the player
function climbSpot(e,b,cx,cz,n){const far=Math.abs(n[0])*b.hx*2+Math.abs(n[1])*b.hz*2,sd=e.flank<0?-1:1;
  for(const l of[0,.35,-.35,.7,-.7,1.05,-1.05])for(const d of[.6*e.s,.36,.2]){const q=Math.min(d,far*.5);if(climbRoom(e,b,cx,cz,n,cx+n[0]*q-n[1]*l*sd,cz+n[1]*q+n[0]*l*sd))return[q,l*sd]}return null}
const climbEndAt=C=>[C.cx+C.n[0]*C.d1-C.n[1]*C.lat,C.cz+C.n[1]*C.d1+C.n[0]*C.lat];
function climbPlan(e,pr){ // -> climb record | 'busy' with the way round | null
  const reach=e.hound?1.9:e.runner?1.15:(e.rad||.8*e.s)+.4;let best=null,bs=1e9;
  for(const b of boxes){if(b.see||b.y1<=e.y+.6||b.y1>e.y+CLIMB_MAX||b.y1>pr.h+.1||b.y0>e.y+1.7*e.s)continue;
    const cx=clamp(e.x,b.x-b.hx,b.x+b.hx),cz=clamp(e.z,b.z-b.hz,b.z+b.hz),g=Math.hypot(cx-e.x,cz-e.z);if(g>reach||g<.02)continue;
    const bx=clamp(TP.x,b.x-b.hx,b.x+b.hx),bz=clamp(TP.z,b.z-b.hz,b.z+b.hz),left=Math.hypot(TP.x-bx,TP.z-bz);
    if(b!==pr.b&&left>=Math.hypot(TP.x-e.x,TP.z-e.z)-.3)continue;                       // must bring it closer
    const sc=left*2+(b===pr.b?-3:0)+g*.3+(pr.h-b.y1)*.4;if(sc<bs){bs=sc;best={b,cx,cz,g}}}
  if(!best)return null;const{b,cx,cz,g}=best,n=[(cx-e.x)/g,(cz-e.z)/g];
  // nothing taller between the zombie and the face, and headroom at the edge
  for(const o of boxes)if(o!==b&&o.y1>b.y1+.5&&o.y0<b.y1+1.2&&Math.abs(cx-n[0]*.3-o.x)<o.hx+.12&&Math.abs(cz-n[1]*.3-o.z)<o.hz+.12)return null;
  for(const o of enemies)if(o!==e&&o.clb&&Math.abs(o.clb.y1-b.y1)<1&&Math.hypot(o.clb.cx-cx,o.clb.cz-cz)<.5*(e.s+o.s)){const sd=e.flank<0?-1:1;return{busy:[-n[1]*sd,n[0]*sd]}}
  const d1=climbSpot(e,b,cx,cz,n),rise=b.y1-e.y;
  if(!d1&&(b!==pr.b&&Math.hypot(TP.x-cx,TP.z-cz)>1.6||rise<.95*e.s||e.tough&&rise<1.3))return null;       // low enough to claw from the floor
  return{b,k:clKind(e),cx,cz,n,y0:e.y,y1:b.y1,d0:g,d1:d1?d1[0]:.3,lat:d1?d1[1]:0,cling:d1?0:1,p:0,sw:0,cd:.35,ck:.6,hand:Math.random()<.5?0:1,ry:Math.atan2(n[0],n[1])}}
function climbHop(e,x,z,y){const g=22,up=.3,dh=Math.max(0,e.y-y);e.jmp={x0:e.x,z0:e.z,y0:e.y,x1:x,z1:z,y1:y,v0:Math.sqrt(2*g*up),g,T:Math.sqrt(2*up/g)+Math.sqrt(2*(dh+up)/g),t:0,land:0,ry:Math.atan2(x-e.x,z-e.z)};e.atkT=0;e.rushT=e.windT=0;e.up=false}
function climbDrop(e){const C=e.clb;climbEnd(e);e.y=Math.max(e.y,C.y0);climbHop(e,C.cx-C.n[0]*Math.max(C.d0,.6),C.cz-C.n[1]*Math.max(C.d0,.6),C.y0)}
function climbThink(e,dt){const C=e.clb,was=C.p,T=climbT(e,C),pc=e.hound?2:CLK[C.k].pc;e.atkT=0;e.rushT=e.windT=e.downT=0;e.kb=null;
  C.p=Math.min(1,C.p+dt*Math.min(1,.4+.6*(e.stagT>0?0:1))/T);
  if(C.cling&&C.p>=pc){C.p=pc;C.sw=Math.max(0,C.sw-dt);if(C.sw>0)e.atkT=.1;
    const dT=Math.hypot(TP.x-C.cx,TP.z-C.cz),up=TP.y>C.y1-.7;
    if(C.sw>0){if(!C.hit&&C.sw<.2){C.hit=1;if(dT<1.25+.45*e.s&&Math.abs(TP.y-C.y1)<1){hurtTarget(zHurt(e.boss?40:e.tough?28:e.runner?10:14),e.x,e.z);if(TP===P)shake=Math.max(shake,.4);sfx('smack',{v:.7})}}}
    else{C.cd-=dt;if(C.cd<=0&&up&&dT<1.25+.4*e.s){C.cd=e.tough?1.2:rr(.75,1.1);C.sw=.42;C.hit=0;C.hand=1-C.hand}}
    C.ck-=dt;if(C.ck<=0&&!(C.sw>0)){C.ck=.4;const d=climbSpot(e,C.b,C.cx,C.cz,C.n);if(d){C.cling=0;C.d1=d[0];C.lat=d[1]}else if(!up||dT>2.4||!boxes.includes(C.b)){climbDrop(e);return[0,0,C.ry,0]}}}
  if(e.hound&&C.cling&&was<.6&&C.p>=.6&&Math.hypot(TP.x-e.x,TP.z-e.z)<1.7&&TP.y-e.y<1.5){hurtTarget(zHurt(10),e.x,e.z);if(TP===P)shake=Math.max(shake,.3)}
  climbPose(e,C,C.p);climbFx(e,C,was,C.p);
  if(C.p>=1){climbEnd(e);if(C.cling){e.x=C.cx-C.n[0]*C.d0;e.z=C.cz-C.n[1]*C.d0}else[e.x,e.z]=climbEndAt(C);e.y=C.cling?C.y0:C.y1;e.up=!C.cling;e.ux=e.x;e.uz=e.z;e.upT=0;e.clW=C.cling?rr(.5,.9):0;if(e.hound){e.atkCd=0;e.dashT=0}}
  return[0,0,C.ry,0]}
// standing on a prop with the player gone: walk to the nearest good edge and hop off
function climbOff(e,dt){e.offT=(e.offT||0)-dt;const ND=TP.ND||P.ND;
  if(e.offT<=0||!e.off){e.offT=.35;e.off=null;let bs=1e9;
    for(let a=0;a<16;a++){const x=Math.sin(a*Math.PI/8),z=Math.cos(a*Math.PI/8);
      for(let d=.4;d<5;d+=.4){const px=e.x+x*d,pz=e.z+z*d;if(boxes.some(o=>o.y1>e.y+.6&&o.y0<e.y+1.5&&Math.abs(px-o.x)<o.hx+.3&&Math.abs(pz-o.z)<o.hz+.3))break;
        const h=heightAt(px,pz,e.y);if(h>e.y-.6)continue;const[i,j]=cellOf(px,pz),k=j*GW+i;let v=-1;for(let L=0;L<NL;L++){const n=L*GN+k;if(WALK[n]&&Math.abs(SY[n]-h)<.3&&ND[n]>=0)v=ND[n]}
        if(v<0||propAt(px,pz,h))continue;const sc=v+d*1.2;if(sc<bs){bs=sc;e.off=[x,z,d,cellX(k),cellZ(k),h]}break}}}
  const o=e.off;if(!o)return null;if(o[2]<1.9){climbHop(e,o[3],o[4],o[5]);e.off=null;return jumpThink(e,0)}
  return[o[0],o[1],Math.atan2(o[0],o[1]),e.spdMul]}
// after its own step: stay on the prop while the player is up there too
function upHold(e,dt){
  const pr=TP.prop;if(!propAt(e.x,e.z,e.y)&&heightAt(e.x,e.z,e.y)>e.y-.6){e.up=false;return}
  const d=Math.hypot(TP.x-e.x,TP.z-e.z),mn=.64+.35*(e.s-1);if(d<mn&&d>.001&&Math.abs(TP.y-e.y)<1.2){e.x-=(TP.x-e.x)/d*(mn-d);e.z-=(TP.z-e.z)/d*(mn-d)}
  if(pr&&pr.h>e.y-.6&&heightAt(e.x,e.z,e.y)<e.y-.6){e.x=e.ux;e.z=e.uz;if(d>2.2)e.upT+=dt;if(e.upT>.8){e.up=false}return}
  if(heightAt(e.x,e.z,e.y)>=e.y-.6){e.ux=e.x;e.uz=e.z;e.upT=Math.max(0,e.upT-dt*.5)}}
{const z0=zombieThink;zombieThink=function(e,dt,d,dx,dz){
  if(e.clb)return climbThink(e,dt);if(e.kind==='crawl'&&e.wph!=='climb'&&!e.jmp)e.g.rotation.x=0;
  if(e.clp&&e.clp.C&&!e.bar)climbEnd(e);                                                     // taken over from a host who left
  if(e.jmp||e.bar||e.downT>0||e.slamT>0||e.arriveT>0||e.dashT>0&&d>1.9||e.atkT>0||e.spW>0||mode!=='zombie')return z0(e,dt,d,dx,dz);
  if(e.clW>0)e.clW-=dt;const pr=TP.prop,high=pr&&Math.abs(TP.y-pr.h)<.3;
  if(e.up&&TP.y<e.y-.6&&!(pr&&pr.h>e.y-.6)){const r=climbOff(e,dt);if(r)return r}
  if(high&&e.kind!=='crawl'&&pr.h>e.y+.6&&d<pr.b.hx+pr.b.hz+4&&!(e.clW>0)){const C=climbPlan(e,pr);
    if(C&&C.busy){if(d>.8*e.s+1)return[C.busy[0]*.8+dx/d*.25,C.busy[1]*.8+dz/d*.25,Math.atan2(dx,dz),.8*e.spdMul]}
    else if(C){e.clb=C;e.up=false;e.rushT=e.windT=e.dashT=0;if(!e.hound&&Math.random()<.5)zVoice(e,'attack');return climbThink(e,0)}}
  return z0(e,dt,d,dx,dz)}}
// shot off a prop: the body drops to the floor below
{const k0=killEnemy;killEnemy=function(e,how,by){const C=e.clb||e.ccb,up=C||e.up||propAt(e.x,e.z,e.y);if(up&&e.zombie&&!e.hound){let y=C?C.y0:-1e9;if(!C||C.p>.6){const h=heightAt(e.x,e.z,e.y+.3);y=h}if(C&&C.p<=.6){const f=Math.max(C.d0,.5);e.x=C.cx-C.n[0]*f;e.z=C.cz-C.n[1]*f}e.fallTo=y;e.clb=e.ccb=null;e.g.rotation.z=0;for(const l of e.legs)l.rotation.z=0}return k0(e,how,by)}}
function climbTick(dt){for(const c of corpses){const e=c.g.userData.ze;if(!e||e.fallTo===undefined||!e.za||!e.za.dead)continue;const D=e.za.dead;if(D.y>e.fallTo){e.fv=(e.fv||0)+22*dt;D.y=Math.max(e.fallTo,D.y-e.fv*dt)}}}
/* co-op: the host sends the climb record, everyone else replays it */
const climbPack=e=>{const C=e.clb;return C?[C.cx,C.cz,C.y0,C.y1,C.d0,C.d1,C.ry,C.lat].map(v=>Math.round(v*100)).concat(Math.round(C.p*1000),C.cling,C.hand,Math.round(C.sw*100)):0};
function climbClient(e,dt){const a=e.ncb;if(!Array.isArray(a)){if(e.ccb){e.ccb=null;climbEnd(e)}return false}
  let C=e.ccb;const v=a.map(Number);if(v.some(x=>!isFinite(x)))return false;
  if(!C||Math.abs(C.cx*100-v[0])>2||Math.abs(C.cz*100-v[1])>2||Math.abs(C.y1*100-v[3])>2){const ry=v[6]/100;C=e.ccb={k:clKind(e),n:[Math.sin(ry),Math.cos(ry)],ry,cx:v[0]/100,cz:v[1]/100,y0:v[2]/100,y1:v[3]/100,d0:v[4]/100,p:v[8]/1000,sw:0}}
  const was=C.p,T=climbT(e,C),to=v[8]/1000;C.d1=v[5]/100;C.lat=v[7]/100;C.cling=v[9];C.hand=v[10]?1:0;const pc=C.cling&&!e.hound?CLK[C.k].pc:1;
  C.p=Math.min(pc>=C.p?pc:C.p,C.p+dt/T*clamp(1+(to-C.p)*4,0,2.5));if(Math.abs(to-C.p)>.35)C.p=to;
  if(v[11]>0&&!(C.sw>0)&&!C.sd){C.sw=.42;C.sd=1}if(!(v[11]>0))C.sd=0;C.sw=Math.max(0,C.sw-dt);
  climbPose(e,C,C.p);e.g.rotation.y=C.ry;crawlLimbs(e,e.crawl);climbFx(e,C,was,C.p);return true}
/* ---------- [Z43] megas and bloaters at a window ----------
   Too big to dive: they take hold of both sides of the frame, duck, step onto the sill, pull the other leg through, then bring the first one after.
   Distances here are metres: u inward from the wall's centre, y above the floor. Host and co-op players draw the same pose from the time alone. ---------- */
const WINT=3.4,WK=[0,.1,.22,.32,.44,.55,.66,.78,.9,1];
function winKey(a,p){let i=0;while(i<WK.length-2&&p>WK[i+1])i++;return clMix(a[i],a[i+1],clS(WK[i],WK[i+1],p))}
// one foot: a list of [p, u, y], lifted by k between steps
function winFoot(L,p){let i=0;while(i<L.length-2&&p>L[i+1][0])i++;const A=L[i],B=L[i+1],w=clS(A[0],B[0],p);return[clMix(A[1],B[1],w),clMix(A[2],B[2],w)]}
// three-dimensional reach for an arm: [shoulder x, shoulder z, elbow]; target is sideways, down and forward from the shoulder
function winArm(a,b,lat,dy,df){const D=clamp(Math.hypot(lat,dy,df),Math.abs(a-b)+.1,a+b-.004),E=Math.acos(clamp((D*D-a*a-b*b)/(2*a*b),-1,1)),Y=a+b*Math.cos(E),Z=b*Math.sin(E),rz=Math.asin(clamp(lat/Y,-.95,.95)),yy=Y*Math.cos(rz);
  let rx=Math.atan2(df,dy)-Math.atan2(Z,-yy);while(rx>2.5)rx-=Math.PI*2;while(rx<-3.7)rx+=Math.PI*2;return[rx,rz,-E]}
function winPose(e,b,p){
  const s=e.s,h=b.h,uo=-(h+.6),ui=h+1.05,HY=e.legs[0].position.y,TH=-e.knees[0].position.y,SH=HY-TH,HM=HY*s,sill=.42,lead=e.id&1,trail=1-lead;
  const hu=winKey([uo,uo-.06,uo,uo+.2,-.32,.02,h*.6+.05,h+.45,ui-.12,ui],p),hy=winKey([HM,HM*.97,HM*.9,HM*.9,1.12,1.17,1.1,.93*HM,.95*HM,HM],p),
    ph=winKey([.16,.12,.72,.95,.98,.98,.95,.78,.36,.16],p),ro=(lead?-1:1)*winKey([0,0,.04,.04,.01,-.02,-.04,.03,.01,0],p);
  const q=e.clp={C:{win:1},h:0,t:p*WINT,leg:[],knee:[],arm:[],el:[],oz:[],wide:.1,out:.08};
  // feet: the lead foot steps up on the sill, the other one is pulled through to the floor inside, then the lead foot follows
  const FL=[[0,uo+.04,0],[.2,uo+.04,0],[.27,-h-.3,.6],[.34,-.02,sill],[.68,.04,sill],[.75,h+.3,.52],[.83,ui-.1,0],[1,ui+.02,0]],
    FT=[[0,uo-.04,0],[.41,uo-.04,0],[.49,-h-.28,.72],[.555,.02,.78],[.61,h+.35,.5],[.67,h+.5,0],[.86,h+.5,0],[.91,h+.8,.1],[.96,ui,0],[1,ui,0]];
  for(const m of[0,1]){const f=winFoot(m===lead?FL:FT,p),r=clReach(TH,SH,(f[0]-hu)/s,(f[1]-hy)/s,ph,1);q.leg[m]=clamp(r[0],-2.7,1.2);q.knee[m]=clamp(r[1],0,2.6)}
  // hands: flat on the frame left and right, first on the outer edge, then one after the other on the inner edge to pull the body through
  const SY=e.arms[0].position.y,AU=-e.elbows[0].position.y,AF=AU*1.15,c=Math.cos(ph),n=Math.sin(ph);
  for(const m of[0,1]){const sd=m?1:-1,late=m===lead?.04:0,g=clS(.03+late,.13+late,p)*(1-clS(.6+late,.72+late,p)),rg=clS(.2+late*1.6,.3+late*1.6,p),sx=Math.abs(e.arms[m].position.x)*s;
    const tu=clMix(-h-.04,h+.12,rg)-.12*Math.sin(rg*Math.PI),ty=clMix(1.8,1.45,rg),lt=clMix(.9,.8,rg)-.12*Math.sin(rg*Math.PI),su=hu+(SY-HY)*s*n,sy=hy+(SY-HY)*s*c,du=tu-su,dy=ty-sy;
    // world offset -> the pitched body's own axes
    const a=winArm(AU,AF,(lt-sx)/s,(dy*c+du*n)/s,(du*c-dy*n)/s);
    q.arm[m]=clMix(-1.35,a[0],g);q.el[m]=Math.min(0,clMix(-.35,a[2],g));q.oz[m]=sd*clMix(.08,a[1],g)}
  return{u:hu-HY*s*n,y:hy-HY*s*c,rx:ph-.1,rz:ro}}
// [Z44] crawlers haul themselves over the sill: e.x, e.y, e.z is the hips, tilt is nose up (-) or down (+). visuals.js draws the limbs
const CRAWLT=2.6,crK=(a,p)=>{const T=[0,.18,.42,.6,.8,.93,1];let i=0;while(i<T.length-2&&p>T[i+1])i++;return clMix(a[i],a[i+1],clS(T[i],T[i+1],p))};
function crawlOver(e,b,p){const h=b.h,v=winPos(b,crK([-(h+.6),-(h+.5),-.1,h+.25,h+.7,h+.95,h+1.05],p),0),tilt=crK([0,-.7,-.15,.45,.55,.3,0],p);
  e.x=v[0];e.z=v[1];e.y=b.fy+crK([0,.08,.5,.5,.12,0,0],p);e.crawl=.001;e.g.rotation.x=tilt;e.g.rotation.z=0;e.clp={C:{crawl:1},h:1,crawl:p,tilt,t:p*CRAWLT}}
function winPlace(e,b,p){if(e.kind==='crawl')return crawlOver(e,b,p);const o=winPose(e,b,p),v=winPos(b,o.u,0);e.x=v[0];e.z=v[1];e.y=b.fy+o.y;e.crawl=.001;e.g.rotation.x=o.rx;e.g.rotation.z=o.rz}
function winFx(e,b,was,p){const at=t=>was<t&&p>=t,o={x:b.wx,z:b.wz,y:b.fy};
  if(e.kind==='crawl'){for(const t of[.12,.35,.55])if(at(t))sfx('shuffle',{...o,v:1.3,r:.9});if(at(.8))sfx('fall',{...o,v:.6});return}
  if(at(.13))sfx('shuffle',{...o,v:1.5,r:.7});if(at(.33))sfx('stomp',{...o,v:.7,r:1.15});if(at(.5))sfx('shuffle',{...o,v:1.6,r:.8});
  for(const t of[.67,.83])if(at(t)){const q=winPos(b,b.h+.6,0);sfx('stomp',{x:q[0],z:q[1],y:b.fy,v:1});puff(new THREE.Vector3(q[0],b.fy+.08,q[1]),0xbfb3a1,5,2.5)}}
{const c0=crawlPose;crawlPose=function(e,b,k){if(!winBig(e)&&e.kind!=='crawl')return c0(e,b,k);winPlace(e,b,k);winFx(e,b,e.wk||0,k);e.wk=k<1?k:0};
 const l0=crawlLimbs;crawlLimbs=function(e,c){l0(e,c);const q=e.clp;if(q&&q.oz)for(const m of[0,1])e.arms[m].rotation.z=q.oz[m]};
 const d0=climbDone;climbDone=function(e){if(e.clp&&e.clp.oz){e.g.rotation.x=e.g.rotation.z=0;e.wk=0;for(const l of e.legs)l.rotation.z=0}return d0(e)};
 const k0=killEnemy;killEnemy=function(e,how,by){if(e.clp&&(e.clp.oz||e.clp.C&&e.clp.C.crawl)){const b=e.bar||e.cwb;if(b)e.fallTo=b.fy;e.g.rotation.z=0;for(const l of e.legs)l.rotation.z=0}return k0(e,how,by)}}
// co-op players: the same pose from the host's clock, at the window it stands in
function winClient(e,dt){if(!winBig(e)&&e.kind!=='crawl'||!e.knees||!(e.nct>=0))return false;
  if(e.clT==null||Math.abs(e.clT-e.nct)>.35){e.clT=e.nct;e.cwb=null}else e.clT=Math.min(winTime(e),e.clT+dt+(e.nct-e.clT)*.1);
  if(!e.cwb){let bd=3;for(const b of BARS){const d=Math.hypot(b.wx-e.nt[0],b.wz-e.nt[2])+Math.abs(b.fy-e.nt[1])*.5;if(d<bd){bd=d;e.cwb=b}}if(!e.cwb)return false}
  const b=e.cwb,k=e.clT/winTime(e);winPlace(e,b,k);winFx(e,b,e.wk||0,k);e.wk=k;e.g.rotation.y=Math.atan2(b.nx,b.nz);crawlLimbs(e,e.crawl);return true}
