/* profile.js [P1]: several saved characters to pick between. Loaded after visuals.js (LOOK, DRESS).
   Stored as wm-chars = {sel, list:[look codes]}, a shape a player profile can sync later.
   The picked character follows every change made to it in the dresser. */
if(typeof DRESS!=='undefined'&&typeof LOOK!=='undefined'){
  const MAX=6,P=$('lookp'),go=$('look-btn');
  let C={sel:0,list:[]};
  try{const v=JSON.parse(localStorage.getItem('wm-chars')||'null');if(v&&Array.isArray(v.list))C={sel:v.sel|0,list:v.list.filter(c=>typeof c==='string'&&LOOK.decode(c)).slice(0,MAX)}}catch(e){}
  const keep=()=>{try{localStorage.setItem('wm-chars',JSON.stringify(C))}catch(e){}};
  const st=document.createElement('style');st.textContent='#lchars{display:flex;gap:8px;align-items:center;overflow-x:auto;flex:none;padding:8px 2px 2px}#ov #lchars button{flex:none;margin:0;font-size:18px;padding:4px 14px;min-height:36px;background:#fbf5e4}#ov #lchars button.on{background:#f2b632}#lchars b{flex:none;font-weight:400;font-size:19px}';document.head.appendChild(st);
  const row=document.createElement('div');row.id='lchars';P.insertBefore(row,P.querySelector('.llist'));
  const add=(text,f,on)=>{const b=document.createElement('button');b.type='button';b.textContent=text;if(on!==undefined){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}b.addEventListener('click',f);row.appendChild(b);return b};
  const wear=i=>{C.sel=i;keep();LOOK.set(LOOK.decode(C.list[i]));DRESS.show();draw(i)};   // show() again, so Undo changes goes back to this character
  function draw(focus){
    row.textContent='';const t=document.createElement('b');t.textContent='Saved';row.appendChild(t);
    const chips=C.list.map((c,i)=>add(String(i+1),()=>wear(i),i===C.sel));chips.forEach((b,i)=>b.setAttribute('aria-label','Character '+(i+1)));
    if(C.list.length<MAX)add('+ New',()=>{C.list.push(LOOK.encode(DRESS.look));wear(C.list.length-1)});
    if(C.list.length>1){let sure=false;const d=add('Delete',()=>{if(!sure){sure=true;d.textContent='Delete '+(C.sel+1)+'? Press again';return}C.list.splice(C.sel,1);wear(Math.min(C.sel,C.list.length-1))})}
    if(focus!==undefined&&chips[focus])chips[focus].focus({preventScroll:true});
  }
  // what you wear now is character 1 the first time
  function sync(){
    if(!C.list.length)C.list=[LOOK.code||LOOK.encode(LOOK.PRE[0][1])];
    C.sel=clamp(C.sel,0,C.list.length-1);if(LOOK.code)C.list[C.sel]=LOOK.code;keep();draw();
  }
  LOOK.on.push(L=>{if(L&&C.list.length){C.list[C.sel]=LOOK.encode(L);keep()}});
  go.addEventListener('click',sync);
}
