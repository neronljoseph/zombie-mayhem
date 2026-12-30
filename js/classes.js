/* classes.js [C1]: the class choice in Customize character, the Athlete's speed burst and what tells them apart.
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
{const st=document.createElement('style');st.textContent='@media(max-width:480px){#lookp .ltabs button{padding-left:4px;padding-right:4px;font-size:13px}} #lclass{display:flex;flex-direction:column;gap:8px}#ov #lclass button{display:block;width:100%;margin:0;text-align:left;padding:8px 14px}#lclass button b{display:block;font-size:21px;font-weight:400}#lclass button span{display:block;font-size:15px;line-height:1.25}'+
  '#burst{position:absolute;left:20px;top:46%;background:#f4ecd8;color:#22223b;border:3px solid #22223b;border-radius:8px;padding:8px 12px;font-size:16px;display:none}#burst.on{background:#f2b632}#burst.wait{opacity:.6}';document.head.appendChild(st)}
// [C4] picked in Customize character (Neron), as the Class tab. Each saved character remembers its own (profile.js)
if(typeof DRESS!=='undefined'){const sec=document.createElement('section');sec.className='lrow';sec.dataset.tab='cls';sec.style.display='none';sec.innerHTML='<h3>Class (Zombies)</h3><div id="lclass"></div>';
  $('lookp').querySelector('.llist').prepend(sec);
  const box=sec.querySelector('#lclass');let was=CLS.pick;
  const draw=()=>[...box.children].forEach((b,i)=>{const on=CLASSES[i][0]===CLS.pick;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const set=id=>{if(id===CLS.pick)return;CLS.pick=id;classStore.write(id);if(CLS.saved)CLS.saved();draw();DRESS.redo()};
  for(const[id,name,text]of CLASSES){const b=document.createElement('button');b.type='button';b.className='lopt';b.innerHTML='<b></b><span></span>';b.firstChild.textContent=name;b.lastChild.textContent=text;b.addEventListener('click',()=>set(id));box.appendChild(b)}
  DRESS.hooks.show=()=>{was=CLS.pick;draw()};DRESS.hooks.undo=()=>set(was);draw()}
// Athlete: speed burst, set off by sprinting; the HUD box only shows whether it is ready
function speedBurst(){if(state!=='play'||!CLS.has('athlete')||P.dead||P.down||CLS.wait>0)return;CLS.burst=3;CLS.wait=23;sfx('slide',{dry:true});callout('SPEED BURST!','#ffd166')}
{const b=document.createElement('div');b.id='burst';$('hud').appendChild(b);
  CLS.draw=dt=>{rewardTick(dt||0);const on=CLS.has('athlete');b.style.display=on?'block':'none';if(!on)return;
    const t=CLS.burst>0?'Speed burst!':CLS.wait>0?'Burst in '+Math.ceil(CLS.wait)+'s':'Sprint to burst';
    if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',CLS.burst>0);b.classList.toggle('wait',CLS.burst<=0&&CLS.wait>0)}}
// quest reward [C3]: whoever wins the radio quest (obj.champ, rounds.js) picks another class's bonuses and loses their own downside
const EXTRAS={officer:'3 guns, faster reload, cheaper ammo',student:'Cheaper wall guns and ammo',builder:'120 health, cheaper doors, better rebuilding',athlete:'Higher jumps, longer slides, speed burst'};
const REW={t:0,done:false,ids:[],el:null};
function rewardPick(i){
  const id=REW.ids[i];if(REW.t<=0||!id)return false;
  const r=CLS.reload();CLS.extra=id;CLS.noDown=true;MOD.reload*=CLS.reload()/r;MOD.maxHp=CLS.hp()+(perksOwned.tough?80:0);if(!P.down&&!P.dead)P.hp=MOD.maxHp;
  REW.t=0;callout(CLASSES.find(c=>c[0]===id)[1].toUpperCase()+' BONUS IS YOURS!','#ffd166');popup(CLS.id?'And your class downside is gone':EXTRAS[id],'#b5e48c');sfx('m_bell',{ui:true,r:2,j:0});hud();return true}
function rewardTick(dt){
  if(!obj.champ){REW.done=false;REW.t=0}
  else if(!REW.done&&mode==='zombie'&&obj.champ===(NET?NET.me:'solo')){REW.done=true;REW.t=30;REW.ids=Object.keys(EXTRAS).filter(id=>id!==CLS.id)}
  if(REW.t>0){REW.t-=dt;if(REW.t<=0){REW.t=1;rewardPick(Math.floor(Math.random()*REW.ids.length))}}   // nobody chose: one at random
  if(REW.t<=0){if(REW.el){REW.el.remove();REW.el=null}return}
  if(!REW.el){const el=REW.el=document.createElement('div');el.id='reward';el.style.cssText='position:absolute;right:20px;top:34%;max-width:300px;background:#f4ecd8;color:#22223b;border:3px solid #22223b;border-radius:8px;padding:10px 14px;font-size:15px;pointer-events:auto;z-index:5';
    const head=document.createElement('b');el.appendChild(head);
    REW.ids.forEach((id,i)=>{const b=document.createElement('div');b.textContent=(i+1)+'.  '+CLASSES.find(c=>c[0]===id)[1]+': '+EXTRAS[id];b.style.cssText='cursor:pointer;margin-top:6px';for(const ev of['touchstart','mousedown'])b.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();rewardPick(i)},{passive:false});el.appendChild(b)});$('hud').appendChild(el)}
  const t='Your reward: pick a bonus ('+Math.ceil(REW.t)+'s)';if(REW.el.firstChild.textContent!==t)REW.el.firstChild.textContent=t}
