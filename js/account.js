/* account.js [P2, P4]: the player code. A player picks 4 to 6 digits; each code belongs to one player. Logging in takes the
   name and the code, and the name is locked while logged in (change it in the Player code window). Older 12-character
   codes still work. It brings back your name, XP, best runs, saved characters and class on any device.
   Saves live in the owner's Firestore (project zombie-mayhem-73a5b, collection saves; rules allow get/create/update only).
   The document id is a hash of the code. claude.ai blocks outside requests, so the button only shows on the copy hosted
   elsewhere. Loads after profile.js and classes.js. */
if(/\.github\.io$|^127\.0\.0\.1$|^localhost$/.test(location.hostname)){
  const API='https://firestore.googleapis.com/v1/projects/zombie-mayhem-73a5b/databases/(default)/documents/saves/',
    ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',
    NUMS=['wm-xp','warehouse-zombies-best','meadowmayhem-best','wm-bestwave-zombie','wm-bestwave-base'],   // the higher one wins
    TEXT=['wm-name','wm-chars','wm-look','wm-class'];                                                      // the side that changed wins
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const clean=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,''),short=c=>/^\d{4,6}$/.test(c),pretty=c=>short(c)?c:c.replace(/(.{4})(?=.)/g,'$1-'),low=n=>cleanName(n).toLowerCase();
  const snap=()=>{const o={};for(const k of[...NUMS,...TEXT]){const v=get(k);if(v!=null)o[k]=v}return o};
  const same=(a,b)=>[...NUMS,...TEXT].every(k=>(a[k]??null)===(b[k]??null));
  async function url(code){const src=(short(code)?'wm-code:':'wm-profile:')+code;const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(src));return API+[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}
  async function read(code){
    const r=await fetch(await url(code),{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw new Error(r.status);
    const d=JSON.parse((await r.json()).fields.data.stringValue),o={};for(const k of[...NUMS,...TEXT])if(typeof d[k]==='string'&&d[k].length<1500)o[k]=d[k];return o}
  // fresh: the database itself refuses to overwrite a code that is already there
  async function write(code,o,fresh){const r=await fetch(await url(code)+(fresh?'?currentDocument.exists=false':''),{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({fields:{data:{stringValue:JSON.stringify(o)}}}),keepalive:true});if(!r.ok)throw Object.assign(new Error(r.status),{taken:fresh&&(r.status===409||r.status===412)})}

  // login: the saved profile replaces what is on this device. Otherwise both sides are merged.
  let busy=false,note='';
  const TAKEN='That code is already taken. Pick another.';
  async function sync(code,login,fresh){   // login: the name typed in; fresh: making a new code
    if(busy)return false;busy=true;
    try{
      const far=await read(code);
      if(fresh&&far){note=TAKEN;return false}
      if(login&&(!far||short(code)&&low(far['wm-name'])!==low(login))){note=short(code)?'That name and code do not match.':'No player has that code.';return false}
      const here=snap(),out={};let base=null;try{base=JSON.parse(get('wm-synced'))}catch(e){}
      for(const k of NUMS){const v=login?+far[k]||0:Math.max(+here[k]||0,+(far&&far[k])||0);if(v)out[k]=String(v)}
      for(const k of TEXT){const v=login||(far&&base&&(here[k]??null)===(base[k]??null))?far[k]:here[k];if(v!=null)out[k]=v}
      if(!far||!same(out,far))await write(code,out,fresh);
      // the menu may have been left while waiting: a match is never interrupted, the next visit to the menu picks it up
      if(!same(out,here)&&(state!=='menu'||NET))return false;
      put('wm-code',code);put('wm-synced',JSON.stringify(out));note='Saved.';
      if(!same(out,here)){for(const k of[...NUMS,...TEXT])put(k,out[k]);location.reload()}   // the game reads these as it starts
      return true;
    }catch(e){note=e.taken?TAKEN:'Could not reach the save server.'+(login||fresh?' Try again in a moment.':' It will try again.');return false}
    finally{busy=false;draw()}
  }

  const st=document.createElement('style');st.textContent='#ov:not(.menu) #acc-btn{display:none}#acc{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(23,23,31,.7)}#acc>div{background:#f4ecd8;color:#22223b;border:3px solid #22223b;border-radius:10px;padding:14px 18px;width:min(92vw,400px);max-height:94vh;overflow:auto;text-align:center}#acc p{margin:6px 0;font-size:16px;line-height:1.3}#acc b{display:block;font-size:28px;letter-spacing:2px;user-select:all;-webkit-user-select:all}#acc input{font:inherit;font-size:20px;text-align:center;width:100%;box-sizing:border-box;padding:6px;border:3px solid #22223b;border-radius:8px}#ov #acc button{margin:8px 4px 0;font-size:18px;padding:5px 16px}';document.head.appendChild(st);
  const box=document.createElement('div');box.id='acc';const card=document.createElement('div');box.appendChild(card);$('ov').appendChild(box);
  const open=document.createElement('button');open.type='button';open.className='btn alt';open.id='acc-btn';open.textContent='Player code';$('ov-more').appendChild(open);
  const el=(t,text)=>{const e=document.createElement(t);if(text!==undefined)e.textContent=text;card.appendChild(e);return e};
  const btn=(text,f,alt)=>{const b=el('button',text);b.type='button';b.className='btn'+(alt?' alt':'');b.addEventListener('click',f);return b};
  const shut=()=>{box.style.display='none';open.focus({preventScroll:true})};
  const field=(label,value,max,digits)=>{const i=el('input');i.maxLength=max;i.value=value;i.placeholder=label;i.autocomplete='off';i.setAttribute('aria-label',label);if(digits)i.inputMode='numeric';
    for(const ev of['click','mousedown','pointerdown','keydown'])i.addEventListener(ev,e=>e.stopPropagation());return i};
  let typed={name:'',code:''},renaming=false;
  const setName=n=>{myName=n;put('wm-name',n)};
  function draw(){
    if(box.style.display!=='flex')return;card.textContent='';const code=get('wm-code');
    if(code&&renaming){
      el('p','Your new name. You will log in with it and your code.');
      const n=field('Name',myName,14);
      btn('Save name',()=>{if(!n.value.trim())return;setName(cleanName(n.value));renaming=false;note='';draw();sync(code,false)});
      btn('Back',()=>{renaming=false;draw()},true);
    }else if(code){
      el('p',short(code)?'Log in on another device with your name and code':'Your player code');if(short(code))el('b',myName);el('b',pretty(code));
      el('p','It brings your name, level and characters. Anyone who knows '+(short(code)?'both':'it')+' can use your profile.');
      if(note)el('p',note);
      btn('Change name',()=>{renaming=true;note='';draw()});
      const c=btn('Copy',()=>navigator.clipboard&&navigator.clipboard.writeText(pretty(code)).then(()=>c.textContent='Copied',()=>{}),true);
      btn('Log out',()=>{put('wm-code',null);put('wm-synced',null);note='';typed={name:'',code:''};draw()},true);
    }else{
      // a name can be set without making a code
      el('p','Your name');
      const n=field('Name',typed.name||get('wm-name')||'',14);
      btn('Save name',()=>{typed.name=n.value;if(!n.value.trim())note='Type your name.';else{setName(cleanName(n.value));note='Name saved.'}draw()});
      el('p','Add a code of 4 to 6 digits to save your level and characters, and bring them to any device.');
      const i=field('Code (4 to 6 digits)',typed.code,16,true);
      // both fields are kept while a message is shown
      const entry=()=>{typed={name:n.value,code:i.value};const d=i.value.trim();
        if(short(d)){if(!n.value.trim()){note='Type your name.';draw();return null}return{code:d,who:cleanName(n.value)}}
        if(clean(d).length===12)return{code:clean(d),who:n.value,long:true};
        note='A code is 4 to 6 digits.';draw();return null};
      btn('Log in',()=>{const e=entry();if(!e)return;put('wm-synced',null);sync(e.code,e.who||'-')});
      btn('Make new',async()=>{const e=entry();if(!e)return;if(e.long){note='Pick 4 to 6 digits.';draw();return}
        const was=myName,stored=get('wm-name');setName(e.who);put('wm-synced',null);await sync(e.code,false,true);if(!get('wm-code')){myName=was;put('wm-name',stored)}},true);
      el('p','Logging in replaces the progress on this device.');
      if(note)el('p',note);
    }
    btn('Close',shut,true).setAttribute('data-back','');
  }
  open.addEventListener('click',()=>{note='';typed={name:'',code:''};renaming=false;box.style.display='flex';draw()});
  /* [Z77] the first screen: log in with a player name and code, or play as a guest (Neron approved the picture). It shows
     to anyone who is not logged in. The guest choice lasts until the tab is closed, so a reload does not ask again */
  const guest=()=>{try{return sessionStorage.getItem('wm-guest')}catch(e){return null}};
  if(!get('wm-code')&&!guest()&&!joinWant){
    const cs=document.createElement('style');cs.textContent=`body.gated #ov{visibility:hidden}
#gate{position:fixed;inset:0;z-index:20;display:flex;overflow:auto;padding:16px;box-sizing:border-box;background:linear-gradient(90deg,rgba(6,6,11,.9) 0,rgba(6,6,11,.6) 34%,rgba(6,6,11,0) 60%);color:#22223b;font-family:WMHand,cursive;text-align:left}
#gate .gcol{width:400px;max-width:100%;margin:auto auto auto clamp(0px,4vw,48px)}
#gate h1{color:#efe7d6;font-size:62px;line-height:.94;margin:0 0 18px}
#gate .gcard{background:#f4ecd8;border:3px solid #22223b;border-radius:10px;padding:16px 22px;box-shadow:5px 6px 0 rgba(0,0,0,.45)}
#gate h2{font-size:26px;margin:0 0 10px}
#gate label{display:block;font-size:15px;margin-bottom:10px}
#gate input{display:block;font:inherit;font-size:20px;width:100%;box-sizing:border-box;margin-top:2px;padding:6px 12px;border:3px solid #22223b;border-radius:8px;background:#fff;color:#17171f}
#gate button{display:block;width:100%;font:700 20px WMHand,cursive;padding:8px;border:3px solid #17171f;border-radius:8px 11px 7px 12px;box-shadow:4px 5px 0 rgba(23,23,31,.55);cursor:pointer;background:#fbf6e6;color:#17171f}
#gate button.go{background:#b3261e;color:#fff}
#gate button:disabled{opacity:.6}
#gate p{font-size:14px;line-height:1.3;margin:8px 0 0;text-align:center}
#gate p.gnote{font-size:16px;font-weight:700;color:#8a1c16}
#gate p.gnote:empty{display:none}
#gate hr{border:0;border-top:2px solid #cfc5ac;margin:12px 0}
@media (orientation:landscape) and (max-height:520px){#gate{padding:8px}#gate .gcol{width:auto;display:flex;align-items:center;gap:22px}#gate h1{font-size:38px;margin:0}
#gate .gcard{width:360px;padding:8px 14px}#gate h2{font-size:19px;margin:0 0 4px}#gate .gf{display:flex;gap:8px}#gate label{flex:1;min-width:0;font-size:13px;margin-bottom:8px}#gate input{font-size:16px;padding:4px 8px}
#gate button{font-size:17px;padding:5px}#gate p{font-size:12px;margin-top:5px}#gate p.gnote{font-size:13px}#gate hr{margin:7px 0}}`;document.head.appendChild(cs);
    const g=document.createElement('div');g.id='gate';
    g.innerHTML='<div class="gcol"><h1>Zombie<br>Mayhem</h1><div class="gcard"><h2>Log in</h2><div class="gf"><label>Player name<input id="g-name" maxlength="14" placeholder="Your name" autocomplete="off"></label><label>Player code<input id="g-code" maxlength="16" placeholder="4 to 6 digits" inputmode="numeric" autocomplete="off"></label></div><button type="button" class="go" id="g-go">Log in</button><p class="gnote" role="status"></p><p>New here? Type a name and a code of your own.</p><hr><button type="button" id="g-guest">Play as guest</button><p>Progress stays on this device only.</p></div></div>';
    document.body.appendChild(g);document.body.classList.add('gated');
    const q=s=>g.querySelector(s),nm=q('#g-name'),cd=q('#g-code'),go=q('#g-go'),msg=q('.gnote');nm.value=get('wm-name')||'';
    let offer='',watch=0;const shutGate=()=>{clearInterval(watch);g.remove();document.body.classList.remove('gated')};
    watch=setInterval(()=>{if(state!=='menu'||NET||get('wm-code'))shutGate()},300);
    const reset=()=>{offer='';go.textContent='Log in';msg.textContent=''};
    for(const i of[nm,cd]){i.addEventListener('input',reset);
      for(const ev of['click','mousedown','pointerdown','keydown','keyup'])i.addEventListener(ev,e=>{e.stopPropagation();if(ev==='keydown'&&e.key==='Enter')go.click()})}
    go.addEventListener('click',async()=>{if(go.disabled||busy)return;
      const d=cd.value.trim(),code=short(d)?d:clean(d).length===12?clean(d):'',who=nm.value.trim()?cleanName(nm.value):'';
      if(!who){msg.textContent='Type your name.';return}if(!code){msg.textContent='A code is 4 to 6 digits.';return}
      go.disabled=true;msg.textContent='One moment...';
      try{
        const far=await read(code),fresh=!far&&short(code);
        // a code nobody has could be a typing slip, so it takes a second press to make it
        if(fresh&&offer!==code+who){offer=code+who;go.textContent='Make this my code';msg.textContent='No player has this code yet. Check it, then press again to make it yours.';return}
        const was=myName,stored=get('wm-name');note='';
        if(fresh){setName(who);put('wm-synced',null);await sync(code,false,true)}else{put('wm-synced',null);await sync(code,who)}
        if(get('wm-code')){setName(get('wm-name')||who);shutGate()}else{if(fresh){myName=was;put('wm-name',stored)}reset();msg.textContent=note}
      }catch(e){msg.textContent='Could not reach the save server. Try again in a moment.'}
      finally{go.disabled=false}});
    q('#g-guest').addEventListener('click',()=>{try{sessionStorage.setItem('wm-guest','1')}catch(e){}shutGate()});
  }
  // keep up to date while on the main menu: on load, when you come back to the page, and after anything changes
  const idle=()=>get('wm-code')&&state==='menu'&&!NET&&!$('ov').classList.contains('sub')&&!document.hidden;
  const tick=()=>{if(idle())sync(get('wm-code'),false)};
  LOADED.then(tick);document.addEventListener('visibilitychange',tick);
  setInterval(()=>{let base=null;try{base=JSON.parse(get('wm-synced'))}catch(e){}if(!base||!same(snap(),base))tick()},4000);
}

/* [P3] the welcome line under the title. The count of other players comes from the direct player connections, so only the
   hosted copy (window.WM_P2P) has it: on claude.ai the room holds just the owner's own account. */
{const st=document.createElement('style');st.textContent='#ov.menu h1#ov-title{padding-bottom:.18em}#pcount{margin:2px 0 0;font-size:19px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}#ov:not(.menu) #pcount,#ov.sub #pcount{display:none}@media (orientation:landscape) and (max-height:520px){#pcount{font-size:13px;margin:0}}';document.head.appendChild(st);
  const line=document.createElement('div');line.id='pcount';$('ov-title').after(line);
  const chosen=()=>{try{const n=localStorage.getItem('wm-name');return n&&cleanName(n)!=='Player'?cleanName(n):''}catch(e){return''}};
  const show=()=>{let t='Welcome, '+(chosen()||'survivor');
    if(window.WM_P2P&&ROOM){const n=ROOM.peers().filter(p=>!p.sameTab).length;t='Welcome '+(chosen()||'survivor')+', '+(n||'no')+' other player'+(n===1?'':'s')+' currently online'}
    if(line.textContent!==t)line.textContent=t};
  setInterval(show,500);show();

  // no Player code button here (claude.ai): the name is set in Customize character
  if(!$('acc-btn')){const P=$('lookp'),row=document.createElement('label'),i=document.createElement('input');
    row.id='lname';row.textContent='Your name ';i.type='text';i.maxLength=14;i.autocomplete='off';row.appendChild(i);P.insertBefore(row,P.querySelector('.llist'));
    st.textContent+='#lname{display:flex;align-items:center;gap:10px;margin-top:10px;font-weight:700;font-size:17px}#lname input{flex:1;min-width:0;max-width:260px}';
    for(const ev of['keydown','keyup'])i.addEventListener(ev,e=>e.stopPropagation());
    $('look-btn').addEventListener('click',()=>{i.value=chosen()});
    const guest=myName;
    i.addEventListener('input',()=>{const v=i.value.trim();myName=v?cleanName(v):guest;try{v?localStorage.setItem('wm-name',myName):localStorage.removeItem('wm-name')}catch(e){}show()})}
}
