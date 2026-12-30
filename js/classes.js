/* classes.js [C1]: the class row on the main menu, the Athlete's speed burst button and what tells them apart.
   Class rules live in CLS (state.js). Plug points for later pieces: CLS.id (mine), rps.get(peer).cls (teammates),
   CLS.extra and CLS.noDown (quest reward: an ability from another class, and no downside). */
const CLASSES=[
 ['','No class','No bonuses and no downside.'],
 ['officer','Officer','3 guns, reload 20% faster, ammo 25% cheaper. Sprint 10% slower.'],
 ['student','Student','Wall guns and ammo 25% cheaper. 90 health instead of 100.'],
 ['builder','Builder','120 health, doors 10% cheaper, $75 a board, rebuild faster. Reload 10% slower.'],
 ['athlete','Athlete','Higher jumps, longer slides, speed burst. Carries 25% less spare ammo.']];
// the remembered pick
const classStore={read(){try{return localStorage.getItem('wm-class')||''}catch(e){return''}},write(v){try{localStorage.setItem('wm-class',v)}catch(e){}}};
{const v=classStore.read();if(CLASSES.some(c=>c[0]===v))CLS.pick=v}
{const st=document.createElement('style');st.textContent='#cls{margin-top:8px}#cls .row{display:flex;flex-wrap:wrap;gap:6px}#ov #cls button{margin:0;width:auto;font-size:16px;padding:3px 10px;min-height:32px;background:#fbf5e4}#ov #cls button.on{background:#f2b632}#cls p{margin:6px 0 0;font-size:14px;line-height:1.25;max-width:320px}#ov:not(.menu) #cls{display:none}@media (max-height:430px){#cls{margin-top:4px}#cls h2,#cls p{display:none}#ov #cls button{font-size:13px;min-height:28px;padding:2px 6px}#cls .row{gap:4px}}'+
  '#burst{position:absolute;left:20px;top:46%;background:#f4ecd8;color:#22223b;border:3px solid #22223b;border-radius:8px;padding:8px 12px;font-size:16px;pointer-events:auto;display:none}#burst.on{background:#f2b632}#burst.wait{opacity:.6}';document.head.appendChild(st)}
{const box=document.createElement('div');box.id='cls';box.innerHTML='<h2>Class (Zombies)</h2><div class="row"></div><p></p>';$('side').appendChild(box);
  const row=box.querySelector('.row'),note=box.querySelector('p');
  const draw=()=>{[...row.children].forEach((b,i)=>{const on=CLASSES[i][0]===CLS.pick;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});note.textContent=CLASSES.find(c=>c[0]===CLS.pick)[2]};
  for(const[id,name]of CLASSES){const b=document.createElement('button');b.type='button';b.textContent=name;b.addEventListener('click',()=>{CLS.pick=id;classStore.write(id);draw()});row.appendChild(b)}
  draw()}
// Athlete: speed burst button (tap it, or the key)
function speedBurst(){if(state!=='play'||!CLS.has('athlete')||P.dead||P.down||CLS.wait>0)return;CLS.burst=3;CLS.wait=23;sfx('slide',{dry:true});callout('SPEED BURST!','#ffd166')}
{const b=document.createElement('div');b.id='burst';$('hud').appendChild(b);
  for(const ev of['touchstart','mousedown'])b.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();speedBurst()},{passive:false});
  CLS.draw=()=>{const on=CLS.has('athlete');b.style.display=on?'block':'none';if(!on)return;
    const key=touch.on?'':pad.on?'':'['+keyName(SET.binds.KeyQ||'KeyQ')+'] ',t=CLS.burst>0?'Speed burst!':CLS.wait>0?'Burst in '+Math.ceil(CLS.wait)+'s':key+'Speed burst';
    if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',CLS.burst>0);b.classList.toggle('wait',CLS.burst<=0&&CLS.wait>0)}}
