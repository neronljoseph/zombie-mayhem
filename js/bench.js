/* [Z76] benchmark (Neron): the same scene every time, stepping up from an empty room to a full horde with teammates, then one
   results screen to screenshot or copy. Nothing here runs until the button is pressed */
(()=>{
const STEPS=[['Empty room',0,0],['12 zombies',12,0],['24 zombies (full horde)',24,0],['24 zombies + 3 teammates',24,3],['Explosions (horde + teammates)',24,3,true]],WARM=3,RUN=11;
const row=document.createElement('div');row.className='srow';row.innerHTML='<label for="s-bench">Benchmark (about 1 minute)</label><button class="btn" id="s-bench" style="margin:0;font-size:15px;padding:5px 14px">Run</button>';
$('s-q').closest('.srow').after(row);
let B=null;
const box=(css,html)=>{const d=document.createElement('div');d.style.cssText=css;if(html)d.innerHTML=html;document.body.appendChild(d);return d};
// somewhere open to look at: the direction from the start with the most floor in sight
function stage(){
  const[sx,sz]=START,free=(x,z)=>{const[i,j]=cellOf(x,z),k=j*GW+i;return WALK[k]&&Math.abs(SY[k])<.3&&!boxes.some(b=>b.y1>.2&&b.y0<1.8&&Math.abs(x-b.x)<b.hx+.4&&Math.abs(z-b.z)<b.hz+.4)};
  let best={n:-1};
  for(let a=0;a<16;a++){const yaw=a*Math.PI/8,spots=[];
    for(let d=5;d<=19;d+=1.4)for(let s=-.6;s<=.61;s+=.15){const x=sx-Math.sin(yaw+s)*d,z=sz-Math.cos(yaw+s)*d;if(free(x,z)&&!blockedLine(sx,sz,x,z,0,0))spots.push([x,z,d])}
    if(spots.length>best.n)best={n:spots.length,yaw,spots}}
  if(!best.spots.length)best.spots=[[sx,sz-6,6]];
  return best}
const spot=k=>B.set.spots[Math.floor(k*B.set.spots.length/27+k*7)%B.set.spots.length];
function clear(){for(const e of enemies)scene.remove(e.g);enemies.length=0;for(const m of B.mates){scene.remove(m.root);m.free()}B.mates=[]}
function enter(i){
  clear();B.i=i;B.t=0;B.bt=0;B.n=0;const[,nz,nm]=STEPS[i];
  for(let k=0;k<nz;k++){const[x,z]=spot(k);spawnZombie({id:k+1,ty:k%6===5?12:k%4===3?11:10,x,y:0,z})}
  enemies.forEach((e,k)=>e.home=spot(k));
  for(let k=0;k<nm;k++){const h=HUMAN({...LOOK.PRE[k+1][1]}),yaw=B.set.yaw+(k-1)*.45,d=4+k;h.root.position.set(START[0]-Math.sin(yaw)*d,0,START[1]-Math.cos(yaw)*d);h.root.rotation.y=B.set.yaw+k-1;scene.add(h.root);B.mates.push(h)}
  B.cur={name:STEPS[i][0],dt:[],js:[],gpu:[],calls:0,tris:0,tier:0};B.res.push(B.cur)}
// blasts in front of the player, the same places every run. They hurt nobody and set nothing else off, so the crowd stays
// the same size. None before the counted part of the step, so a stall on the first one shows up in the results
const HARMLESS={pKill:0,pHurt:0,pMin:0,pMax:0,eKill:0,eHurt:0,eDmg:0,bonus:0,chain:0};
function booming(dt){
  if(!STEPS[B.i][3]||B.t<=WARM||(B.bt-=dt)>0)return;B.bt=.5;
  const near=B.set.spots.filter(q=>q[2]>=7&&q[2]<=14),list=near.length?near:B.set.spots,[x,z]=list[B.n++*11%list.length];blast(x,.8,z,1,HARMLESS)}
// the player stands still and unhurt, looking around the same way every run; zombies that arrive go back to where they came from
function hold(dt,update0){
  const[sx,sz]=START;P.x=sx;P.z=sz;P.y=0;P.vx=P.vz=P.vy=0;P.air=false;P.hp=MOD.maxHp;invulnT=9;toSpawn=0;waveDelay=99;mapHold(false);booming(dt);
  P.yaw=B.set.yaw+Math.sin(B.clock*.7)*.55;P.pitch=-.06;update0(dt);
  for(const e of enemies)if(e.home&&Math.hypot(e.x-sx,e.z-sz)<3.5){e.x=e.home[0];e.z=e.home[1];e.y=0;e.path=null}
  const t=B.clock*6;B.mates.forEach((h,k)=>{const u=Math.sin(t+k*2)*.5;h.legs[0].rotation.x=u;h.legs[1].rotation.x=-u;h.arms[0].rotation.x=-u*.6;h.arms[1].rotation.x=u*.6;if(h.far)h.far(4+k)})}
function gpuName(){try{const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch(e){return'not reported'}}
function start(){
  if(B||state!=='menu'){popup('Run the benchmark from the main menu','#fff');return}
  const rnd=Math.random;let seed=12345;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  closeCtrl();startGame('zombie');
  B={rnd,mates:[],res:[],clock:0,update0:update,loop0:loop,set:stage(),last:0,js:0,wait:[]};
  B.note=box('position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:70;pointer-events:none;font:700 15px/1.4 monospace;color:#fff;background:rgba(10,10,16,.8);padding:6px 12px;border-radius:6px;text-align:center');
  const gl=renderer.getContext(),tq=gl.getExtension('EXT_disjoint_timer_query_webgl2'),info=renderer.info;info.autoReset=false;window.BENCHING=true;
  const u0=B.update0;update=dt=>hold(dt,u0);
  loop=function(now){
    // this frame was already asked for when the run ended: hand it to the game's own loop, or drawing stops for good
    if(!B){loop(now);return}
    // Esc pauses, as in a round: paused time is not counted, and the first half second back is left out
    if(state==='paused'){B.last=0;B.skip=.5;B.note.style.display='none';B.loop0(now);return}
    if(state!=='play'){B.loop0(now);finish(true);return}
    B.note.style.display='';
    const dt=B.last?(now-B.last)/1000:0;B.last=now;B.clock+=Math.min(dt,.1);if(B.skip>0)B.skip-=dt;else B.t+=Math.min(dt,.25);
    info.reset();let q=null;if(tq){q=gl.createQuery();gl.beginQuery(tq.TIME_ELAPSED_EXT,q)}
    const t0=performance.now();B.loop0(now);const js=performance.now()-t0;
    if(q){gl.endQuery(tq.TIME_ELAPSED_EXT);B.wait.push([q,B.cur])}
    while(B.wait.length&&gl.getQueryParameter(B.wait[0][0],gl.QUERY_RESULT_AVAILABLE)){const[w,c]=B.wait.shift();if(!gl.getParameter(tq.GPU_DISJOINT_EXT))c.gpu.push(gl.getQueryParameter(w,gl.QUERY_RESULT)/1e6);gl.deleteQuery(w)}
    const c=B.cur;if(B.t>WARM&&dt&&!(B.skip>0)){c.dt.push(dt*1000);c.js.push(js);c.calls+=info.render.calls;c.tris+=info.render.triangles;c.tier=VIS.tier}
    B.note.textContent='Benchmark '+(B.i+1)+' of '+STEPS.length+': '+STEPS[B.i][0]+' · hands off · Esc pauses';
    if(B.t>=WARM+RUN){if(B.i+1<STEPS.length)enter(B.i+1);else finish(false)}};
  enter(0)}
function finish(stopped){
  const b=B;if(!b)return;clear();B=null;
  update=b.update0;loop=b.loop0;Math.random=b.rnd;renderer.info.autoReset=true;window.BENCHING=false;b.note.remove();
  if(state==='play')pauseGame();if(state!=='menu')showMenu();
  if(stopped){popup('Benchmark stopped','#fff');return}
  results(b)}
function results(b){
  const avg=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:0,f=(v,n=1)=>v.toFixed(n);
  const rows=b.res.map(c=>{const s=[...c.dt].sort((x,y)=>y-x),n=s.length||1,low=avg(s.slice(0,Math.max(1,Math.ceil(n/100))));
    return{name:c.name,fps:1000/(avg(c.dt)||1e9),low:1000/(low||1e9),worst:s[0]||0,frame:avg(c.dt),js:avg(c.js),gpu:c.gpu.length?avg(c.gpu):null,calls:Math.round(c.calls/n),tris:Math.round(c.tris/n/1000),q:['Low','Medium','High','Very High'][c.tier]}});
  const h=rows[rows.length-1],say=h.fps>=58?'Smooth: 58 fps or more even with the full horde, teammates and explosions.':h.js>h.frame*.7?'The processor is the limit: the game script takes most of each frame.':h.gpu!==null&&h.gpu>h.frame*.7?'The graphics card is the limit.':h.gpu!==null?'Neither is busy for the whole frame: something outside the game may be holding it back.':'Probably the graphics card: the game script leaves most of the frame unused.';
  const c=renderer.domElement,head=['Graphics card: '+gpuName(),'Picture: '+c.width+' x '+c.height+' · motion blur '+(SET.mb|0)+' · map '+MAP+' · '+(navigator.hardwareConcurrency||'?')+' processor threads'];
  const cols=['Step','Avg fps','Low fps','Worst ms','Frame ms','Script ms','Card ms','Draw calls','Triangles','Quality'],
    cells=rows.map(r=>[r.name,f(r.fps),f(r.low),f(r.worst,0),f(r.frame),f(r.js),r.gpu===null?'n/a':f(r.gpu),r.calls,r.tris+'k',r.q]);
  const note='Low fps is the slowest 1 frame in 100. Teammates are stand-ins: no network traffic is measured.';
  const text=['Warehouse Mayhem benchmark',...head,cols.join(' | '),...cells.map(r=>r.join(' | ')),say,note].join('\n');
  const o=box('position:fixed;inset:0;z-index:80;background:rgba(10,10,16,.92);display:flex;align-items:center;justify-content:center');
  const p=document.createElement('div');p.id='bench-res';p.style.cssText='background:#f4ecd8;color:#17171f;border:3px solid #17171f;border-radius:10px;padding:14px 18px;max-width:96vw;max-height:94vh;overflow:auto;font:13px/1.45 monospace';
  p.innerHTML='<div style="font-size:18px;font-weight:700">Benchmark results</div>'+head.map(t=>'<div>'+esc(t)+'</div>').join('')+'<table style="border-collapse:collapse;margin:8px 0;white-space:nowrap">'+[cols,...cells].map((r,i)=>'<tr>'+r.map((v,k)=>'<td style="border-bottom:1px solid #b9ae95;padding:3px 8px;text-align:'+(k?'right':'left')+';font-weight:'+(i?400:700)+'">'+esc(String(v))+'</td>').join('')+'</tr>').join('')+'</table><div style="font-weight:700">'+esc(say)+'</div><div>'+esc(note)+'</div><div style="display:flex;gap:8px;margin-top:10px"><button id="bench-copy" style="font:700 16px WMHand,cursive;padding:6px 16px;border:3px solid #17171f;border-radius:8px;background:#b3261e;color:#fff;cursor:pointer">Copy results</button><button id="bench-close" data-back style="font:700 16px WMHand,cursive;padding:6px 16px;border:3px solid #17171f;border-radius:8px;background:#fbf6e6;color:#17171f;cursor:pointer">Close</button></div>';
  o.appendChild(p);
  p.querySelector('#bench-close').addEventListener('click',()=>o.remove());
  p.querySelector('#bench-copy').addEventListener('click',e=>{const btn=e.target,ok=()=>btn.textContent='Copied',no=()=>{const a=document.createElement('textarea');a.value=text;a.style.cssText='width:100%;height:120px;margin-top:8px';p.appendChild(a);a.select();try{if(document.execCommand('copy'))ok()}catch(x){}};
    if(navigator.clipboard)navigator.clipboard.writeText(text).then(ok,no);else no()})}
$('s-bench').addEventListener('click',start);
})();
