// The shuttle's escape pod quest (takes the radio quest's place on this map). The host owns obj.step and obj.mask; co-op players get both in the snapshot.
// step 0 get the pod ready, 2 hold out while it warms up, 3 board, 4 gone. mask: 1,2,4 fuel cells found, 8 note read, 16 cells loaded.
const PODQ=SHUTTLE?(()=>{
const Q=SHUTTLE.QUEST,HOLD_S=60,NEAR=10,all=()=>(obj.mask&7)===7,has=b=>!!(obj.mask&b);
// the note's place and the code come from obj.picks, which every player already shares
const seed=()=>obj.picks[0]*36+obj.picks[1]*6+obj.picks[2];
const noteAt=()=>Q.notes[(seed()*7+3)%Q.notes.length],code=()=>String(1000+(seed()*3571+977)%9000).split('').join('-');
const cells=[],built={};let t0=0,paper=null,paperT=0;
const mat=c=>toon(c),mesh=(g,m,x,y,z,to,line=true)=>{const o=new THREE.Mesh(g,m);if(line)outlined(o,.06);o.position.set(x,y,z);to.add(o);return o};
const glowS=(col,s,to,y=0)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.75}));p.scale.setScalar(s);p.position.y=y;to.add(p);return p};
let GT=null;const glowTex=()=>GT||(GT=canvasTex(128,g=>{const r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}));
function cellMesh(){const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.19,.19,.52,16),mat(0xb5e655),0,0,0,g);for(const y of[-.3,.3])mesh(new THREE.CylinderGeometry(.22,.22,.1,16),mat(0x4a5266),0,y,0,g);
  mesh(new THREE.TorusGeometry(.2,.03,6,20),mat(0xf2b632),0,0,0,g,false).rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(.07,.07,.08,10),mat(0xf2b632),0,.39,0,g);glowS(0x9dff6a,1.5,g);return g}
// the captain's note: a sheet with lines and a red wax seal, glowing softly so it stands out
function noteMesh(){const g=new THREE.Group(),sheet=new THREE.Group();g.add(sheet);
  const tex=canvasTex(128,c=>{c.fillStyle='#fbf1d3';c.fillRect(0,0,128,128);c.strokeStyle='#6d5a43';c.lineWidth=5;for(let i=0;i<5;i++){c.beginPath();c.moveTo(18,22+i*15);c.lineTo(i===4?70:110,22+i*15);c.stroke()}
    c.fillStyle='#c1121f';c.beginPath();c.arc(94,102,17,0,7);c.fill();c.fillStyle='#8c0c16';c.beginPath();c.arc(94,102,8,0,7);c.fill()});
  const s=mesh(new THREE.BoxGeometry(.46,.6,.03),new THREE.MeshBasicMaterial({map:tex}),0,0,0,sheet);
  glowS(0xffd76a,.95,g);g.userData.sheet=sheet;return g}
const at=(x,y,z,r,o)=>interacts.push(Object.assign({x,z,y,r,cost:()=>0},o));
const act=(a,i)=>()=>objAct('pod_'+a,i);
function build(){
  if(built.done)return;built.done=true;
  Q.cells.forEach((c,i)=>{const[,x,z,y]=c,g=cellMesh(),float=c[0]==='Cargo Bay';g.position.set(x,y+(float?2.9:1.02),z);scene.add(g);cells[i]=g;g.userData.float=float;
    if(!float)at(x,y,z,1.9,{label:()=>'Take the fuel cell',can:()=>obj.step===0&&!has(1<<i),use:act('cell',i)})});
  built.note=noteMesh();scene.add(built.note);
  at(0,0,0,1.9,{label:()=>"Read the captain's note",can(){const n=noteAt();this.x=n[1];this.z=n[2];this.y=n[3];return obj.step===0},use:()=>{if(!has(8))objAct('pod_note');showPaper();return true}});
  Q.sockets.forEach(([x,z,y])=>at(x,y,z-.7,1.5,{power:1,label:()=>all()?'Load the fuel cells':'Fuel socket: '+[0,1,2].filter(i=>has(1<<i)).length+' of 3 cells found',can:()=>obj.step===0&&!has(16),use:()=>{if(!all()){popup('Find all three fuel cells first','#ff8fab');return false}return act('load')()}}));
  const[cx,cz,,cy]=Q.console;
  at(cx,cy,cz,2.2,{power:1,label:()=>has(8)?'Enter launch code '+code():'Launch console: needs the captain\'s code',can:()=>obj.step===0,use:()=>{if(!has(8)){popup("Find the captain's note first",'#ff8fab');return false}if(!has(16)){popup('Load the fuel cells in the Pod Bay first','#ff8fab');return false}return act('launch')()}});
  const[px,pz,py]=Q.pod;at(px,py,pz,2.4,{label:()=>'Board the pod and end the match',can:()=>obj.step===3,ask:()=>true,use:()=>objAct('exit')});
}
function showPaper(){if(!paper){paper=document.createElement('div');paper.style.cssText='position:absolute;left:50%;top:22%;transform:translateX(-50%) rotate(-1.5deg);background:#fbf1d3;color:#33261a;border:3px solid #22223b;border-radius:4px;padding:16px 26px 20px;max-width:340px;font-size:16px;line-height:1.45;text-align:center;pointer-events:none;z-index:4;box-shadow:0 8px 24px rgba(0,0,0,.4)';$('hud').appendChild(paper)}
  const head=document.createElement('b'),body=document.createElement('div'),num=document.createElement('b'),seal=document.createElement('div');head.textContent="Captain's note";body.textContent='If you are reading this, the pod still works. Fuel it, then give the console my code.';
  num.textContent=code();num.style.cssText='display:block;font-size:30px;letter-spacing:3px;margin-top:8px';seal.style.cssText='width:30px;height:30px;border-radius:50%;background:#c1121f;border:4px solid #8c0c16;position:absolute;right:-12px;bottom:-12px';paper.replaceChildren(head,body,num,seal);paper.style.display='';paperT=7}
// host side
const do0=objDo;
objDo=function(a,i,from){
  if(a==='power'||a==='vote')return do0(a,i,from);
  const by=from||(NET?NET.me:'');
  if(a==='exit'){if(obj.step===3)objSet(obj.mask,4);return}
  if(obj.step!==0)return;
  if(a==='pod_cell'&&i>=0&&i<3&&!has(1<<i)){obj.who[i]=by;obj.who.last=by;objSet(obj.mask|1<<i,0)}
  else if(a==='pod_note')objSet(obj.mask|8,0);
  else if(a==='pod_load'&&all()&&POWER)objSet(obj.mask|16,0);
  else if(a==='pod_launch'&&has(8)&&has(16)&&POWER){obj.t=HOLD_S;obj.hp=100;obj.idle=0;obj.fitter=by;objSet(obj.mask,2)}};
const set0=objSet;
objSet=function(mask,step){
  const pm=obj.mask,ps=obj.step;if(pm===mask&&ps===step)return;obj.mask=mask;obj.step=step;
  if(mask&~pm&7){callout('FUEL CELL '+[0,1,2].filter(i=>mask>>i&1).length+' / 3','#b5e48c');sfx('bolt',{ui:true});sfx('m_bell',{ui:true,r:2,j:0})}
  if(mask&~pm&8){callout('CAPTAIN\'S NOTE: CODE '+code(),'#ffd166');sfx('ui_tick',{ui:true,j:0})}
  if(mask&~pm&16){callout('POD FUELLED','#b5e48c');sfx('wrench',{ui:true})}
  if(step!==ps){if(step===2){callout('HOLD OUT IN THE POD BAY!','#ff922b');sfx('sting_boss',{ui:true,j:0})}if(step===3){obj.rev=true;callout('THE POD IS READY: BOARD OR STAY','#06d6a0');popup('Everyone gets one self-revive','#b5e48c');sfx('sting_round',{ui:true,j:0})}if(step===4)objWin()}
  objShow()};
const win0=objWin;objWin=function(){const s=screen;screen=(a,b,c)=>s(a,b,c.replace('Rescued','Launched'));try{win0()}finally{screen=s}};
const show0=objShow;
objShow=function(){show0();if(!built.done)return;const z=mode==='zombie';cells.forEach((g,i)=>g.visible=z&&obj.step===0&&!has(1<<i));
  const n=noteAt(),[,x,zz,y,h,ry,kind]=n,m=built.note,sh=m.userData.sheet;m.position.set(x,y+h+(kind==='top'?.06:0),zz);m.rotation.y=ry;sh.rotation.x=kind==='top'?-Math.PI/2:0;m.visible=z&&obj.step===0;
  if(!z||obj.mask===0){paperT=0;if(paper)paper.style.display='none'}};
const props0=SHUTTLE.props;SHUTTLE.props=function(){props0();build();objShow()};
const tick0=SHUTTLE.tick;
SHUTTLE.tick=function(dt,sim){tick0(dt,sim);t0+=dt;
  cells.forEach((g,i)=>{if(!g.visible)return;g.rotation.y+=dt*1.4;if(g.userData.float){const y=Q.cells[i][3]+2.9+Math.sin(t0*1.3)*.18;g.position.y=y;
    // the floating one is grabbed by touching it: jump for it
    if(mode==='zombie'&&state==='play'&&obj.step===0&&!P.dead&&!P.down&&Math.hypot(P.x-g.position.x,P.z-g.position.z)<1.35&&P.y+1.9>y-.25&&P.y<y&&!(g.userData.asked>t0)){g.userData.asked=t0+1;objAct('pod_cell',i)}}});
  if(built.note&&built.note.visible)built.note.children[built.note.children.length-1].material.opacity=.28+.2*Math.sin(t0*3);
  if(paperT>0&&(paperT-=dt)<=0&&paper)paper.style.display='none';
  if(sim&&mode==='zombie'&&obj.step===2&&wave>0){const[hx,hz,hy]=Q.hold,near=r=>Math.hypot(r.x-hx,r.z-hz)<NEAR&&Math.abs(r.y-hy)<2.5;
    obj.idle=(!P.down&&!P.dead&&near(P))||(NET&&[...rps.values()].some(r=>!r.down&&!r.dead&&r.lt&&near(r)))?0:2;   // the clock only runs with someone in the pod bay
    if(!obj.idle)obj.t-=dt;if(!waveDone&&enemies.length+toSpawn<14){toSpawn+=4;waveTotal+=4}if(obj.t<=0){objSet(obj.mask,3);voteStart()}}};
// the quest lines under the objective
const left=()=>[0,1,2].filter(i=>!has(1<<i)).map(i=>Q.cells[i][0]);
return{
  past(){const p=[];if(all())p.push('Escape pod: find three fuel cells');if(has(16))p.push('Load the cells in the Pod Bay');if(obj.step>2)p.push('Hold out while the pod warms up');return p},
  task(){$('objective').style.whiteSpace='pre-line';
    if(obj.step===2)return(obj.idle===2?'Get back to the Pod Bay: ':'Hold out in the Pod Bay: ')+Math.ceil(obj.t)+'s';
    if(obj.step===3)return'Board the pod, or stay and keep playing';if(obj.step>3)return'Escaped';
    const l=[];if(!all())l.push('Escape pod: fuel cells '+(3-left().length)+'/3 ('+left().join(', ')+')');else if(!has(16))l.push('Load the cells in the Pod Bay');
    l.push(has(8)?'Launch code '+code()+(has(16)?': enter it on the Flight Deck':''):"Find the captain's note with the launch code");return l.join('\n')},
  marks(add){if(obj.step===0){Q.cells.forEach((c,i)=>{if(!has(1<<i))add('part',c[1],c[2],c[3])});if(all()&&!has(16))add('radio',Q.sockets[1][0],Q.sockets[1][1],Q.sockets[1][2]);if(has(16)&&has(8))add('radio',Q.console[0],Q.console[1],Q.console[3])}
    if(obj.step===2)add('radio',Q.hold[0],Q.hold[1],Q.hold[2]);if(obj.step===3)add('exit',Q.pod[0],Q.pod[1],Q.pod[2])},
  code,noteAt,names:()=>{MAPK.part[1]='Fuel cells';MAPK.radio[1]='Pod quest';MAPK.exit[1]='Escape pod'}};
})():null;
if(PODQ)PODQ.names();
