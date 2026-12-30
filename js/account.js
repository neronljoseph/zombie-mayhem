/* account.js [P2]: the player code. One code brings back your name, XP, best runs, saved characters and class on any device.
   Saves live in the owner's Firestore (project zombie-mayhem-73a5b, collection saves; rules allow get/create/update only).
   The document id is a hash of the code, so only someone with the code can find a save. claude.ai blocks outside
   requests, so the button only shows on the copy hosted elsewhere. Loads after profile.js and classes.js. */
if(/\.github\.io$|^127\.0\.0\.1$|^localhost$/.test(location.hostname)){
  const API='https://firestore.googleapis.com/v1/projects/zombie-mayhem-73a5b/databases/(default)/documents/saves/',
    ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',
    NUMS=['wm-xp','warehouse-zombies-best','meadowmayhem-best','wm-bestwave-zombie','wm-bestwave-base'],   // the higher one wins
    TEXT=['wm-name','wm-chars','wm-look','wm-class'];                                                      // the side that changed wins
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const clean=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,''),pretty=c=>c.replace(/(.{4})(?=.)/g,'$1-');
  const snap=()=>{const o={};for(const k of[...NUMS,...TEXT]){const v=get(k);if(v!=null)o[k]=v}return o};
  const same=(a,b)=>[...NUMS,...TEXT].every(k=>(a[k]??null)===(b[k]??null));
  async function url(code){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('wm-profile:'+code));return API+[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}
  async function read(code){
    const r=await fetch(await url(code),{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw new Error(r.status);
    const d=JSON.parse((await r.json()).fields.data.stringValue),o={};for(const k of[...NUMS,...TEXT])if(typeof d[k]==='string'&&d[k].length<1500)o[k]=d[k];return o}
  async function write(code,o){const r=await fetch(await url(code),{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({fields:{data:{stringValue:JSON.stringify(o)}}}),keepalive:true});if(!r.ok)throw new Error(r.status)}

  // login: the saved profile replaces what is on this device. Otherwise both sides are merged.
  let busy=false,note='';
  async function sync(code,login){
    if(busy)return false;busy=true;
    try{
      const far=await read(code);if(login&&!far){note='No player has that code.';return false}
      const here=snap(),out={};let base=null;try{base=JSON.parse(get('wm-synced'))}catch(e){}
      for(const k of NUMS){const v=login?+far[k]||0:Math.max(+here[k]||0,+(far&&far[k])||0);if(v)out[k]=String(v)}
      for(const k of TEXT){const v=login||(far&&base&&(here[k]??null)===(base[k]??null))?far[k]:here[k];if(v!=null)out[k]=v}
      if(!far||!same(out,far))await write(code,out);
      // the menu may have been left while waiting: a match is never interrupted, the next visit to the menu picks it up
      if(!same(out,here)&&(state!=='menu'||NET))return false;
      put('wm-code',code);put('wm-synced',JSON.stringify(out));note='Saved.';
      if(!same(out,here)){for(const k of[...NUMS,...TEXT])put(k,out[k]);location.reload()}   // the game reads these as it starts
      return true;
    }catch(e){note='Could not reach the save server. It will try again.';return false}
    finally{busy=false;draw()}
  }

  const st=document.createElement('style');st.textContent='#ov:not(.menu) #acc-btn{display:none}#acc{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(23,23,31,.7)}#acc>div{background:#f4ecd8;color:#22223b;border:3px solid #22223b;border-radius:10px;padding:14px 18px;width:min(92vw,400px);max-height:94vh;overflow:auto;text-align:center}#acc p{margin:6px 0;font-size:16px;line-height:1.3}#acc b{display:block;font-size:28px;letter-spacing:2px;user-select:all;-webkit-user-select:all}#acc input{font:inherit;font-size:20px;text-align:center;text-transform:uppercase;width:100%;box-sizing:border-box;padding:6px;border:3px solid #22223b;border-radius:8px}#ov #acc button{margin:8px 4px 0;font-size:18px;padding:5px 16px}';document.head.appendChild(st);
  const box=document.createElement('div');box.id='acc';const card=document.createElement('div');box.appendChild(card);$('ov').appendChild(box);
  const open=document.createElement('button');open.type='button';open.className='btn alt';open.id='acc-btn';open.textContent='Player code';$('ov-more').appendChild(open);
  const el=(t,text)=>{const e=document.createElement(t);if(text!==undefined)e.textContent=text;card.appendChild(e);return e};
  const btn=(text,f,alt)=>{const b=el('button',text);b.type='button';b.className='btn'+(alt?' alt':'');b.addEventListener('click',f);return b};
  const shut=()=>{box.style.display='none';open.focus({preventScroll:true})};
  function draw(){
    if(box.style.display!=='flex')return;card.textContent='';const code=get('wm-code');
    if(code){
      el('p','Your player code');el('b',pretty(code));
      el('p','Enter it on another device to get your name, level and characters. Anyone who has it can use your profile, so keep it to yourself.');
      if(note)el('p',note);
      const c=btn('Copy',()=>navigator.clipboard&&navigator.clipboard.writeText(pretty(code)).then(()=>c.textContent='Copied',()=>{}));
      btn('Log out',()=>{put('wm-code',null);put('wm-synced',null);note='';draw()},true);
    }else{
      el('p','A player code saves your name, level and characters, and brings them to any device.');
      btn('Make my code',async()=>{const r=crypto.getRandomValues(new Uint8Array(12));put('wm-name',myName);put('wm-synced',null);await sync([...r].map(n=>ABC[n%ABC.length]).join(''),false)});
      el('p','Already have one? Logging in replaces the progress on this device.');
      const i=el('input');i.maxLength=16;i.placeholder='XXXX-XXXX-XXXX';i.autocomplete='off';i.setAttribute('aria-label','Player code');
      for(const ev of['click','mousedown','pointerdown','keydown'])i.addEventListener(ev,e=>e.stopPropagation());
      btn('Log in',()=>{const v=clean(i.value);if(v.length!==12){note='A code has 12 letters and numbers.';draw();return}put('wm-synced',null);sync(v,true)});
      if(note)el('p',note);
    }
    btn('Close',shut,true).setAttribute('data-back','');
  }
  open.addEventListener('click',()=>{note='';box.style.display='flex';draw()});
  // keep up to date while on the main menu: on load, when you come back to the page, and after anything changes
  const idle=()=>get('wm-code')&&state==='menu'&&!NET&&!$('ov').classList.contains('sub')&&!document.hidden;
  const tick=()=>{if(idle())sync(get('wm-code'),false)};
  LOADED.then(tick);document.addEventListener('visibilitychange',tick);
  setInterval(()=>{let base=null;try{base=JSON.parse(get('wm-synced'))}catch(e){}if(!base||!same(snap(),base))tick()},4000);
}

/* [P3] players active: everyone who has the game open, counted from the direct player connections.
   Only on the hosted copy (window.WM_P2P): on claude.ai the room holds just the owner's own account. */
if(window.WM_P2P){
  const st=document.createElement('style');st.textContent='#pcount{margin:0 0 6px;font-size:16px;line-height:1.2}#ov:not(.menu) #pcount,#ov.sub #pcount{display:none}';document.head.appendChild(st);
  const line=document.createElement('div');line.id='pcount';$('ov-title').after(line);
  const show=()=>{if(!ROOM){line.textContent='';return}const n=ROOM.peers().length,t=n+(n===1?' player active':' players active');if(line.textContent!==t)line.textContent=t};
  setInterval(show,1000);show();
}
