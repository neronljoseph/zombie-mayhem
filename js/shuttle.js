/* shuttle.js: the Space Shuttle, the fourth map [V51]. Three levels in orbit, built from the approved layout (nose at the low x end).
   Plan units are metres with the origin at the nose's top corner; X()/Z() turn them into world positions.
   SHUTTLE has the same shape as SCHOOL (start point, zones, doors, guns, perks, sites) and school.js hands it on as SCHOOL on this map, so the other files treat both the same. null on the other maps. */
const SHUTTLE=MAP==='shuttle'?(()=>{
const X=x=>x-55,Z=y=>y-15,U=LOFT,B=-6,T=WT,TOP=9.4,HI=9.4;      // B: floor of the lower level. TOP: ceiling of the upper one. HI: ceiling over the balcony
const FY={g:0,u:U,b:B};
// rooms id:[name,x0,y0,x1,y1,kind]; doors [a,b,x,y,width,price] (0 open); wins: hatches where zombies come in
const F={
g:{rooms:{crew:['Crew Deck',0,0,28,30,'crew'],liv:['Living Quarters',28,0,62,30,'liv'],balc:['Balcony',62,0,83,30,'balc']},
 doors:[['crew','liv',28,10.5,3,750],['crew','liv',28,21.75,3,750],['liv','balc',62,15,6,0]],
 wins:[['crew',0,16.5],['crew',14,30],['liv',45.75,0],['liv',45.75,30]]},
u:{rooms:{fd:['Flight Deck',0,4,28,26,'fd'],od:['Observation Deck',28,4,62,26,'od']},
 doors:[['fd','od',28,15,6,0]],
 wins:[['fd',11,4],['od',54,4]]},
b:{rooms:{air:['Airlock',0,0,28,30,'air'],cargo:['Cargo Bay',28,0,83,30,'cargo'],eng:['Engine Room',83,0,110,30,'eng'],pod:['Escape Pod',83,30,110,38,'pod']},
 doors:[['air','cargo',28,15.75,6,0],['cargo','eng',83,10.5,3,1500],['cargo','eng',83,23.2,3,1500],['eng','pod',96.5,30,3,2000]],
 wins:[['cargo',39.75,0],['cargo',63,0],['cargo',63,30],['eng',110,12.75]]}};
const ZN={gcrew:'start',gliv:'Living Quarters',gbalc:'Living Quarters',ufd:'Flight Deck',uod:'Flight Deck',bair:'Cargo Bay',bcargo:'Cargo Bay',beng:'Engine Room',bpod:'Escape Pod'};
const roomsOf=f=>Object.entries(F[f].rooms).map(([id,r])=>({id,f,name:r[0],x0:r[1],y0:r[2],x1:r[3],y1:r[4],k:r[5]}));
const RL={g:roomsOf('g'),u:roomsOf('u'),b:roomsOf('b')};
const roomIn=(f,x,y)=>RL[f].find(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1)||null;
const HOLE=[67.5,5.5,78.5,22];                                    // the opening in the balcony floor
// stairwells: [level they stand on, plan box of the slope, 'down' or 'up']
const SD1=[9,11.6,21,14.8],SU1=[9,15.4,19,18.6],SU2=[36,19.6,46,22.8],SD2=[67,26.4,79,29.6];
const CH={crew:4.6,liv:4.6,balc:HI,fd:TOP,od:TOP,air:-.4,cargo:-.4,eng:-.4,pod:-.4};
/* ---------- materials ---------- */
const tm=(fn,sz=128)=>new THREE.MeshToonMaterial({gradientMap:grad,map:canvasTex(sz,fn)});
// floor plates: big calm panels with a thin seam and four small bolts
const plate=(a,b,line)=>tm(f=>{f.fillStyle=a;f.fillRect(0,0,128,128);f.fillStyle=b;f.fillRect(4,4,120,120);f.strokeStyle=line;f.lineWidth=2;f.strokeRect(1,1,126,126);f.fillStyle=line;for(const x of[11,117])for(const y of[11,117]){f.beginPath();f.arc(x,y,2.2,0,7);f.fill()}});
const grate=(a,b)=>tm(f=>{f.fillStyle=a;f.fillRect(0,0,128,128);f.fillStyle=b;for(let y=5;y<128;y+=16)for(const x of[5,69])f.fillRect(x,y,54,7);f.fillRect(0,0,128,2);f.fillRect(0,0,2,128)});
const FL={crew:plate('#c3cbd6','#d3dae3','#96a2b3'),liv:plate('#c9b7cf','#d8c9dc','#a18fac'),balc:plate('#a9b0c4','#b9c0d1','#7e879f'),fd:plate('#7f95ab','#8ea4b9','#5d7188'),od:plate('#5f6f9c','#6d7eab','#46547d'),
  air:plate('#a9c4b6','#b9d1c5','#7c9a8a'),cargo:plate('#8a8fa8','#999eb5','#666b87'),eng:grate('#9c7460','#7d5a4a'),pod:plate('#b8bd8f','#c7cba1','#8b9065')};
// wall paint: one picture is 4 m along and the height of the room up. Light panels above, a coloured band below, one thin line
const wallTex=(H,top,band,line,seam='rgba(30,36,60,.16)')=>{const m=tm(f=>{const y=v=>128-v/H*128;f.fillStyle=top;f.fillRect(0,0,128,128);f.fillStyle=band;f.fillRect(0,y(1.15),128,128);f.fillStyle=line;f.fillRect(0,y(1.3),128,y(1.15)-y(1.3));f.fillRect(0,y(.14),128,8);
  f.fillStyle=seam;f.fillRect(0,0,2,y(1.3));f.fillRect(64,0,2,y(1.3));f.fillRect(0,y(2.95),128,2)});m.userData.H=H;return m};
const WS={crew:wallTex(5,'#eef1f4','#3f8fb0','#f2b632'),liv:wallTex(5,'#f4ebe4','#9a6aa8','#f0a98a'),balc:wallTex(HI,'#dfe3ee','#5a658c','#f2b632'),fd:wallTex(4.4,'#d5e0ea','#2b5a78','#5ee7ff'),od:wallTex(4.4,'#cdd6ec','#3a4a86','#9fb4ff'),
  air:wallTex(6,'#e3ede6','#3c8a70','#f2b632'),cargo:wallTex(6,'#cfd3e3','#4a4f7d','#f2b632'),eng:wallTex(6,'#ead9cb','#a8532e','#ffb347'),pod:wallTex(6,'#eaecd6','#7d8a3a','#f2b632')};
const skinOf=(f,r)=>r?WS[r.k]:null;
const MET=0x6b7486,DKM=0x343a4c,LIGHT=0xd9dee7,WHITE=0xf3f5f8,ORANGE=0xe8713c,YEL=0xf2b632,TEAL=0x3f8fb0;
const mb=(c,o)=>new THREE.MeshBasicMaterial({color:c,...(o||{})});
const glassM=mb(0x9ad7ff,{transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}),gateM=mb(0x63c7ff,{transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide}),cyanM=mb(0x5ee7ff,{fog:false}),amberM=mb(0xffb347,{fog:false}),redGl=mb(0xff5d4a,{fog:false}),greenGl=mb(0x7dffb0,{fog:false});
const matC={},M=c=>typeof c==='number'?(matC[c]||(matC[c]=toon(c))):c;
plankMs.splice(0,9,toon(0x9aa5b5),toon(0x7f8a9c),toon(0xb4bdca));  // the hatches are barred with metal strips, not wood
/* ---------- signs: all words share a few pictures ---------- */
let atl=null;
function label(txt,bg,fg,w,h,x,y,z,ry,rx=0){
  if(!atl||atl.n===64){const d=[],t=drawnTex(1024,1024,g=>{for(const f of d)f(g)});t.d=d;atl={n:0,t,k:{},m:new THREE.MeshBasicMaterial({map:t})}}
  const key=txt+bg+fg;let i=atl.k[key];
  if(i===undefined){i=atl.k[key]=atl.n++;const cx=(i%4)*256,cy=(i>>2)*64;const one=g=>{g.fillStyle=bg;g.fillRect(cx,cy,256,64);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let px=40;do{g.font='bold '+px+'px Fredoka, system-ui, sans-serif';px-=2}while(g.measureText(txt).width>236&&px>10);g.fillText(txt,cx+128,cy+34)};atl.t.d.push(one);one(atl.t.ctx);atl.t.needsUpdate=true}
  const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,((i%4)*256+2+uv.getX(k)*252)/1024,1-((i>>2)*64+2+(1-uv.getY(k))*60)/1024);
  const m=new THREE.Mesh(geo,atl.m);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');scene.add(m);return m}
const flat=(mat,w,h,x,y,z,ry=0,rx=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');scene.add(m);return m};
/* ---------- rooms and what can be seen from them ---------- */
const RID={},ROOMS=[];for(const f of['g','u','b'])for(const r of RL[f]){RID[f+r.id]=ROOMS.length;ROOMS.push(f+r.id)}
const SEE={gcrew:['ufd','gliv','bair','gbalc'],gliv:['gcrew','gbalc','uod','bcargo'],gbalc:['gliv','gcrew','bcargo','bair','beng'],ufd:['uod','gcrew'],uod:['ufd','gliv'],bair:['gcrew','bcargo','beng','gbalc'],bcargo:['bair','beng','gbalc','gliv','bpod'],beng:['bcargo','bair','bpod','gbalc'],bpod:['beng','bcargo']};
const PV=ROOMS.map(id=>SEE[id].map(j=>RID[j]));
const tagAt=(px,py,y)=>{if(px<-.4||py<-.4||px>110.4||py>38.4)return'';const f=y<-.1?'b':y<4.7||px>62?'g':'u',r=roomIn(f,px,py);return r?RID[f+r.id]+'':''};
const wtag=(m,f,a,b)=>{const t=[a,b].filter(Boolean).map(r=>RID[r.f+r.id]);m.userData.tag=t.length?[...new Set(t)].join(','):undefined;return m};
/* ---------- walls ---------- */
const DOOR=[],balR=RL.g.find(r=>r.id==='balc');
function skin(mat,ax,c,s,p0,p1,y0,y1,fy){
  const w=p1-p0,h=y1-y0;if(w<.02||h<.02)return{userData:{}};const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv,flip=(ax==='x')===(s>0),H=mat.userData.H;
  for(let i=0;i<4;i++){const u=uv.getX(i);uv.setXY(i,(p0+(flip?u:1-u)*w)/4,(y0-fy+uv.getY(i)*h)/H)}
  const m=new THREE.Mesh(g,mat),o=c+s*(T/2+.006);if(ax==='x'){m.position.set((p0+p1)/2,(y0+y1)/2,o);m.rotation.y=s>0?0:Math.PI}else{m.position.set(o,(y0+y1)/2,(p0+p1)/2);m.rotation.y=s>0?Math.PI/2:-Math.PI/2}scene.add(m);return m}
function wallRun(ax,c,p0,p1,y0,y1,fy,op,mA,mB,A,Bm){
  const piece=(a,b,lo,hi)=>{if(b-a<.03||hi-lo<.03)return;wtag(ax==='x'?addBox((a+b)/2,c,b-a,hi-lo,T,M(LIGHT),lo):addBox(c,(a+b)/2,T,hi-lo,b-a,M(LIGHT),lo),0,A,Bm);if(mA)wtag(skin(mA,ax,c,-1,a,b,lo,hi,fy),0,A);if(mB)wtag(skin(mB,ax,c,1,a,b,lo,hi,mB===WS.balc?0:fy),0,Bm)};
  op=op.slice().sort((a,b)=>a[0]-b[0]);let p=p0;for(const o of op){piece(p,o[0],y0,y1);piece(o[0],o[1],y0,o[2]);piece(o[0],o[1],o[3],y1);p=o[1]}piece(p,p1,y0,y1)}
const PANES=[],HATCH=[];                                           // see-through windows [axis,wall,middle,width,y0,y1,room]
const VIEW={u:[['z',0,8.3,5.6],['z',0,15,5.6],['z',0,21.7,5.6],['x',4,4.6,5],['x',26,4.6,5]]};   // flight deck windows: [axis, wall, middle, width]
for(const f of['g','u','b']){const R=RL[f],D=F[f],y0=FY[f];
  for(const ax of['x','z']){const A=ax==='x'?['x0','x1','y0','y1']:['y0','y1','x0','x1'],lines=[...new Set(R.flatMap(r=>[r[A[2]],r[A[3]]]))];
    for(const c of lines){const cutp=[...new Set(R.filter(r=>r[A[2]]===c||r[A[3]]===c).flatMap(r=>[r[A[0]],r[A[1]]]))].sort((a,b)=>a-b),cw=ax==='x'?Z(c):X(c),W=ax==='x'?X:Z;
      for(let i=0;i+1<cutp.length;i++){const a=cutp[i],b=cutp[i+1],m=(a+b)/2,has=e=>R.find(r=>r[A[e]]===c&&r[A[0]]<=m&&r[A[1]]>=m),lo=has(3),hi=has(2);if(!lo&&!hi)continue;
        const op=[],bar=[];
        for(const d of D.doors){const dc=ax==='x'?d[3]:d[2],dp=ax==='x'?d[2]:d[3];if(dc!==c||dp<a||dp>b)continue;const w=d[4],top=y0+(w>=5?3.6:DH);op.push([W(dp-w/2),W(dp+w/2),y0,top]);DOOR.push({f,ax,c,p:dp,w,top,lo,hi,cost:d[5]})}
        for(const w of D.wins){const wc=ax==='x'?w[2]:w[1],wp=ax==='x'?w[1]:w[2],r=F[f].rooms[w[0]];if(wc!==c||wp<=a||wp>=b||(ax==='x'?r[2]!==c&&r[4]!==c:r[1]!==c&&r[3]!==c))continue;op.push([W(wp)-.85,W(wp)+.85,y0+.4,y0+2.5]);bar.push({p:W(wp),fy:y0,zone:ZN[f+w[0]],out:lo?1:-1,room:w[0]})}
        for(const v of VIEW[f]||[])if(v[0]===ax&&v[1]===c&&v[2]>a&&v[2]<b){op.push([W(v[2]-v[3]/2),W(v[2]+v[3]/2),y0+1.05,y0+3.5]);PANES.push([ax,cw,W(v[2]),v[3],y0+1.05,y0+3.5])}
        const bal=(lo&&lo.id==='balc')||(hi&&hi.id==='balc'),y1=f==='u'?TOP:f==='b'?-.03:bal&&!(lo&&hi)?HI:U-.02;
        let p0=W(a),p1=W(b);if(ax==='x'){if(!i)p0-=T/2;if(i===cutp.length-2)p1+=T/2}
        wallRun(ax,cw,p0,p1,y0,y1,y0,op,skinOf(f,lo),skinOf(f,hi)||(f==='u'&&c===62?WS.balc:null),lo,hi||(f==='u'&&c===62?balR:0));
        for(const w of bar){const n=scene.children.length;makeBarrier(ax,cw,T,w);for(const q of scene.children.slice(n))q.userData.tag=RID[f+w.room]+'';HATCH.push([ax,cw,w,f])}
      }}}}
for(const[a,b]of[[-.3,4],[26,30.3]])wallRun('z',X(62),Z(a),Z(b),U,HI,0,[],null,WS.balc,balR,balR);   // over the living quarters' roof, seen from the balcony
/* ---------- floors and ceilings ---------- */
function floorRect(r,y,lv,mat,holes=[]){let rs=[[r.x0,r.y0,r.x1,r.y1]];
  for(const[a,b,c,d]of holes){const n=[];for(const[p,q,u,s]of rs){if(c<=p||a>=u||d<=q||b>=s){n.push([p,q,u,s]);continue}if(b>q)n.push([p,q,u,b]);if(d<s)n.push([p,d,u,s]);const v=Math.max(q,b),w=Math.min(s,d);if(a>p)n.push([p,v,a,w]);if(c<u)n.push([c,v,u,w])}rs=n}
  for(const[p,q,u,s]of rs){const n=scene.children.length;slab(X(p),X(u),Z(q),Z(s),y,lv,mat,lv===2?0:.4);for(const m of scene.children.slice(n))m.userData.tag=RID[r.f+r.id]+(lv===2?'':','+RID[y?'g'+(p<28?'crew':'liv'):'b'+(u<=28?'air':'cargo')])}return rs}
const ceilM=c=>tm(f=>{f.fillStyle=c;f.fillRect(0,0,128,128);f.fillStyle='rgba(20,24,46,.22)';f.fillRect(0,0,128,2);f.fillRect(0,0,2,128)});
const CM={crew:ceilM('#cfd6df'),liv:ceilM('#d9cfd6'),balc:ceilM('#8f97b0'),fd:ceilM('#7d8ea3'),od:ceilM('#66739c'),air:ceilM('#b6c8bd'),cargo:ceilM('#7b809c'),eng:ceilM('#8a6a5c'),pod:ceilM('#a9ad86')};
function ceil(r,a,b,c,d,y){const g=new THREE.PlaneGeometry(c-a,d-b),uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*(c-a)/4,uv.getY(i)*(d-b)/4);const m=new THREE.Mesh(g,CM[r.k]);m.rotation.x=Math.PI/2;m.position.set(X((a+c)/2),y,Z((b+d)/2));m.userData.tag=RID[r.f+r.id]+'';scene.add(m);shootables.push(m)}
const less=(r,holes)=>{let rs=[[r.x0,r.y0,r.x1,r.y1]];for(const[a,b,c,d]of holes){const n=[];for(const[p,q,u,s]of rs){if(c<=p||a>=u||d<=q||b>=s){n.push([p,q,u,s]);continue}if(b>q)n.push([p,q,u,b]);if(d<s)n.push([p,d,u,s]);const v=Math.max(q,b),w=Math.min(s,d);if(a>p)n.push([p,v,a,w]);if(c<u)n.push([c,v,u,w])}rs=n}return rs};
const HG=[SD1,SD2,HOLE],HU=[SU1,SU2],ROOF=[32,8,58,22];          // ROOF: the glass over the observation deck
for(const r of RL.g)floorRect(r,0,0,FL[r.k],HG);
for(const r of RL.u)floorRect(r,U,1,FL[r.k],HU);
for(const r of RL.b)floorRect(r,B,2,FL[r.k]);
for(const r of RL.g)for(const q of less(r,r.id==='balc'?[]:HU))ceil(r,...q,CH[r.id]-.01);
for(const r of RL.u)for(const q of less(r,r.id==='od'?[ROOF]:[]))ceil(r,...q,TOP-.02);
for(const r of RL.b)for(const q of less(r,HG))ceil(r,...q,-.41);
/* ---------- stairs: each in its own bulkhead, so the door at its foot or head is the only way in ---------- */
const crewR=RL.g[0],livR=RL.g[1];
const st=(h,ax0,low,a,b,lA,lB)=>ramp(X(h[0]),X(h[2]),Z(h[1]),Z(h[3]),'x',X(low),a,b,lA,lB);
st(SD1,0,9,B,0,2,0);st(SU1,0,9,0,U,0,1);st(SU2,0,36,0,U,0,1);st(SD2,0,79,B,0,2,0);
const enc=(r,ax,c,p0,p1,op=null,h=U-.02)=>{const W=ax==='x'?X:Z,cw=ax==='x'?Z(c):X(c),o=op?[[W(op-1.4),W(op+1.4),0,DH-.1]]:[];wallRun(ax,cw,W(p0),W(p1),0,h,0,o,WS[r.k],WS[r.k],r,r);};
enc(crewR,'x',11.3,8.4,22.6);enc(crewR,'x',15.1,8.4,22.6);enc(crewR,'x',18.9,8.4,19.6);enc(crewR,'z',8.7,11.6,14.8);enc(crewR,'z',8.7,15.4,18.6,17);enc(crewR,'z',22.3,11.6,14.8,13.2);enc(crewR,'z',19.3,15.4,18.6);
enc(livR,'x',19.3,35.4,46.6);enc(livR,'x',23.1,35.4,46.6);enc(livR,'z',35.7,19.6,22.8,21.2);enc(livR,'z',46.3,19.6,22.8);
enc(balR,'x',26.1,65.4,79.6,null,3.3);enc(balR,'z',65.7,26.4,29.7,28);enc(balR,'z',79.3,26.4,29.7,null,3.3);
const under=(h,low,a,b)=>{const n=h[2]-h[0];for(let i=0;i<n;i++){const x=h[0]+i+.5,k=Math.abs(x-low)/n,hh=Math.min(b-a-.45,(b-a)*(k+.5/n)+.75);for(const y of[h[1]-.1,h[3]+.1])addBox(X(x),Z(y),1,hh,.2,M(0xa3abbb),a)}const hi=low===h[0]?h[2]-.1:h[0]+.1;addBox(X(hi),Z((h[1]+h[3])/2),.2,b-a-.45,h[3]-h[1],M(0xa3abbb),a)};
under(SD1,9,B,0);under(SD2,79,B,0);
// [V52] the hollow under each staircase is solid, so nobody can end up in there
for(const[h,p,q,y]of[[SU1,13,18.9,0],[SU2,40,45.9,0],[SD1,13,20.9,B],[SD2,67.1,75,B]])boxes.push({x:X((p+q)/2),z:Z((h[1]+h[3])/2),hx:(q-p)/2,hz:(h[3]-h[1])/2,y0:y,y1:y+1.75,see:true});
/* ---------- rails ---------- */
function railBox(f,x0,y0,x1,y1,ch=1.1){const x=X((x0+x1)/2),z=Z((y0+y1)/2),w=Math.max(.14,x1-x0),d=Math.max(.14,y1-y0),fy=FY[f];boxes.push({x,z,hx:w/2,hz:d/2,y0:fy,y1:fy+ch,see:true});const al=w>=d,L=al?w:d;
  for(const h of[1.05,.55])deco(x,fy+h,z,al?w:.09,.09,al?.09:d,M(h>1?YEL:0x8f99ac),true,false);for(let t=-L/2;t<=L/2+.01;t+=L/Math.max(1,Math.round(L/1.8)))deco(al?x+t:x,fy+.55,al?z:z+t,.09,1.1,.09,M(0x8f99ac),false,false)}
for(const h of[SU1,SU2]){railBox('u',h[0],h[1]-.07,h[2],h[1]-.07);railBox('u',h[0],h[3]+.07,h[2],h[3]+.07);railBox('u',h[0]-.07,h[1],h[0]-.07,h[3])}
{const[a,b,c,d]=HOLE;railBox('g',a,b-.07,c,b-.07);railBox('g',a,d+.07,c,d+.07);railBox('g',a-.07,b,a-.07,d);railBox('g',c+.07,b,c+.07,d)}
/* the opening is closed with pressure glass until the cargo bay is paid for; then it slides away and you can jump down */
const GATE={on:true,g:new THREE.Group(),box:[],hit:[]};
{const[a,b,c,d]=HOLE,H=3.2;for(const[x0,y0,x1,y1]of[[a,b-.07,c,b-.07],[a,d+.07,c,d+.07],[a-.07,b,a-.07,d],[c+.07,b,c+.07,d]]){const w=Math.max(.1,x1-x0),l=Math.max(.1,y1-y0),x=X((x0+x1)/2),z=Z((y0+y1)/2),al=w>l,L=al?w:l;
  const m=new THREE.Mesh(new THREE.BoxGeometry(al?w:.03,H-1.2,al?.03:l),gateM);m.position.set(x,1.15+(H-1.2)/2,z);GATE.g.add(m);for(const h of[1.15,H]){const e=new THREE.Mesh(new THREE.BoxGeometry(al?w:.1,.1,al?.1:l),M(MET));e.position.set(x,h,z);GATE.g.add(e)}
  for(let t=-L/2;t<=L/2+.01;t+=L/Math.round(L/2.75)){const e=new THREE.Mesh(new THREE.BoxGeometry(.1,H-1.1,.1),M(MET));e.position.set(al?x+t:x,1.1+(H-1.1)/2,al?z:z+t);GATE.g.add(e)}
  const h=new THREE.Mesh(new THREE.BoxGeometry(w,H,l),hitMat);h.position.set(x,H/2,z);scene.add(h);h.updateMatrixWorld();h.renderOrder=1;GATE.hit.push(h);shootables.push(h);const o={x,z,hx:w/2,hz:l/2,y0:0,y1:H,see:true};GATE.box.push(o);boxes.push(o)}
 GATE.g.userData.tag=RID.gbalc+','+RID.bcargo;GATE.g.renderOrder=1;scene.add(GATE.g)}
function gate(on){if(on===GATE.on)return;GATE.on=on;GATE.g.visible=on;for(const o of GATE.box){const i=boxes.indexOf(o);if(on&&i<0)boxes.push(o);if(!on&&i>=0)boxes.splice(i,1)}for(const h of GATE.hit){const i=shootables.indexOf(h);if(on&&i<0)shootables.push(h);if(!on&&i>=0)shootables.splice(i,1)}const[a,b,c,d]=HOLE;buildNav({x:X((a+c)/2),z:Z((b+d)/2),hx:(c-a)/2,hz:(d-b)/2})}
/* ---------- window glass and frames ---------- */
const pane=(ax,c,p,w,y0,y1)=>{const al=ax==='x',m=new THREE.Mesh(new THREE.PlaneGeometry(w,y1-y0),glassM);m.position.set(al?p:c,(y0+y1)/2,al?c:p);m.rotation.y=al?0:Math.PI/2;scene.add(m);collider(al?p:c,al?c:p,al?w:.12,y1-y0,al?.12:w,y0);boxes[boxes.length-1].glass=true;
  for(const[q,h,a,b]of[[p,y0,w+.2,.14],[p,y1,w+.2,.14],[p-w/2,(y0+y1)/2,.14,y1-y0],[p+w/2,(y0+y1)/2,.14,y1-y0],[p-w/6,(y0+y1)/2,.09,y1-y0],[p+w/6,(y0+y1)/2,.09,y1-y0]])al?deco(q,h,c,a,b,T+.14,M(0x56627a),false,false):deco(c,h,q,T+.14,b,a,M(0x56627a),false,false)};
for(const[ax,c,p,w,a,b]of PANES)pane(ax,c,p,w,a,b);
/* ---------- helpers for the furniture. Plan coordinates; anything that would block a doorway, a hatch, a machine or a stair is left out ---------- */
const KEEP=[],SKIP=[],TOK=[];
for(const d of DOOR){const h=d.w/2+.3,r=2.2;KEEP.push(d.ax==='x'?[d.f,d.p-h,d.c-r,d.p+h,d.c+r]:[d.f,d.c-r,d.p-h,d.c+r,d.p+h])}
for(const f in F)for(const[r,x,y]of F[f].wins){const q=F[f].rooms[r],v=x===q[1]||x===q[3];KEEP.push(v?[f,x-3.2,y-1.7,x+3.2,y+1.7]:[f,x-1.7,y-3.2,x+1.7,y+3.2])}
KEEP.push(['g',5.6,15.2,9,18.8],['g',22,11.4,25.5,15],['g',32.6,19.4,36,23],['g',62.4,26,66,29.7],['u',18.8,15.2,22.4,18.8],['u',45.8,19.4,49.4,23],['b',5.4,11.4,9.2,15],['b',78.8,26,82.7,29.7]);
const clear=(f,a,b,c,d)=>!KEEP.some(k=>k[0]===f&&a<k[3]&&c>k[1]&&b<k[4]&&d>k[2]);
const ok=(f,a,b,c,d,n)=>clear(f,a,b,c,d)||(SKIP.push([n,f,a,b]),false);
const RYv={n:0,s:Math.PI,w:Math.PI/2,e:-Math.PI/2};
const onW=(f,r,s,p,off=.31)=>{const q=F[f].rooms[r];return s==='n'?[p,q[2]+off]:s==='s'?[p,q[4]-off]:s==='w'?[q[1]+off,p]:[q[3]-off,p]};
const ink=(m,a=28)=>{m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,a),edgeMat));return m};
// a shape at plan position x,y, h metres over the floor of level f
const put=(f,geo,col,x,h,y,ry=0,edge=true)=>{const m=new THREE.Mesh(geo,M(col));m.position.set(X(x),FY[f]+h,Z(y));m.rotation.order='YXZ';m.rotation.y=ry;if(edge)ink(m);scene.add(m);return m};
const bx=(f,a,b,c,d,h,col,yo=0,n='')=>ok(f,a,b,c,d,n)&&!!addBox(X((a+c)/2),Z((b+d)/2),c-a,h,d-b,M(col),FY[f]+yo);
const dc=(f,x,h,y,w,hh,d,col,edge=false,ry=0)=>{const m=deco(X(x),FY[f]+h,Z(y),w,hh,d,M(col),false,edge);m.rotation.y=ry;return m};
const cyl=(f,x,h,y,r0,r1,hh,col,edge=true,n=18)=>put(f,new THREE.CylinderGeometry(r0,r1,hh,n),col,x,h,y,0,edge);
const ball=(f,x,h,y,r,col)=>put(f,new THREE.SphereGeometry(r,16,11),col,x,h,y,0,false);
const col=(f,x,y,w,h,d)=>collider(X(x),Z(y),w,h,d,FY[f]);
const lab=(f,t,bg,fg,w,h,x,y,z,ry)=>label(t,bg,fg,w,h,X(x),FY[f]+y,Z(z),ry);
const RIBS=[];   // upright wall ribs [floor, x, y]: a sign that meets one hangs in front of it
function sign(f,r,s,p,t,bg,fg,w,h,y){const c=onW(f,r,s,p,.42),on=RIBS.some(q=>q[0]===f&&Math.hypot(q[1]-c[0],q[2]-c[1])<w/2+.14),v=s==='w'||s==='e',[a,b]=onW(f,r,s,p,on?.71:.33);if(on){const[x,z]=onW(f,r,s,p,.665);dc(f,x,y,z,v?.06:w+.1,h+.1,v?w+.1:.06,0x22304f,false)}lab(f,t,bg,fg,w,h,a,y,b,RYv[s])}
// a side profile [[z,y]...] pulled out along x, rounded a little: seats, consoles, sofas
const prof=(pts,len,bv=.03)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.02,len-bv*2),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:1});g.translate(0,0,-(len-bv*2)/2);g.rotateY(-Math.PI/2);return g};  // +z of the profile = the way the thing faces
const tube=(f,x,y,top,ax=true,dim=0,L=1.7)=>{dc(f,x,top-.07,y,ax?L:.44,.14,ax?.44:L,0xeef1f5);const m=new THREE.Mesh(new THREE.BoxGeometry(ax?L-.2:.24,.06,ax?.24:L-.2),dim?dimBulbM:bulbM);m.position.set(X(x),FY[f]+top-.16,Z(y));scene.add(m)};
const glow=(f,x,h,y,w,hh,d,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m);q.position.set(X(x),FY[f]+h,Z(y));scene.add(q);return q};
/* ---------- where the guns, perks and machines hang ---------- */
const at=(f,r,s,p,off)=>{const[a,b]=onW(f,r,s,p,off);TOK.push([f,a,b]);return[X(a),Z(b),RYv[s],FY[f]]};
const gunAt_=(i,f,r,s,p)=>({i,at:at(f,r,s,p,.34)}),perk=(f,r,s,p)=>at(f,r,s,p,.72),boxAt=(f,r,s,p,n)=>{const a=at(f,r,s,p,.85);return[ZN[f+r],a[0],a[1],a[2],a[3],n]};
const GUNS=[gunAt_(0,'g','crew','s',21),gunAt_(10,'g','crew','n',20),gunAt_(4,'g','liv','s',57),gunAt_(8,'g','liv','n',52),gunAt_(3,'g','balc','n',73),gunAt_(9,'u','fd','s',13),gunAt_(2,'u','od','s',53),gunAt_(4,'b','cargo','n',52),gunAt_(1,'b','cargo','s',41),gunAt_(2,'b','eng','s',104)];
const PERKAT={quick:perk('g','liv','n',33),rapid:perk('u','fd','s',24),wind:perk('u','od','e',9.5),scav:perk('u','od','e',20.5),shield:perk('b','air','s',20),feet:perk('b','cargo','s',33),tough:perk('b','eng','n',89),pockets:perk('b','eng','e',21)};
const BOXES=[boxAt('g','liv','s',39,'the living quarters'),boxAt('u','od','n',35,'the observation deck'),boxAt('b','cargo','s',53,'the cargo bay'),boxAt('b','eng','w',17,'the engine room')];
const POWER_AT=at('b','eng','s',90,.45),BENCH=at('b','eng','n',102,.8),AMMO=at('g','balc','e',13,1);
const TRAP=at('b','air','n',20,.42);
for(const t of TOK)KEEP.push([t[0],t[1]-1.6,t[2]-1.6,t[1]+1.6,t[2]+1.6]);
/* ---------- shared pieces ---------- */
const scr=[g=>{g.strokeStyle='#5ee7ff';g.lineWidth=5;g.beginPath();g.arc(64,64,40,0,7);g.moveTo(24,64);g.lineTo(104,64);g.moveTo(64,24);g.lineTo(64,104);g.stroke();g.fillStyle='#ffd166';g.beginPath();g.arc(82,48,7,0,7);g.fill()},
 g=>{g.strokeStyle='#7dffb0';g.lineWidth=6;g.beginPath();g.moveTo(10,90);[[30,60],[46,76],[66,34],[84,58],[116,28]].forEach(p=>g.lineTo(...p));g.stroke()},
 g=>{['#ff8fab','#5ee7ff','#ffd166','#7dffb0'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(16+i*26,108-[50,76,36,62][i],16,[50,76,36,62][i])})},
 g=>{g.fillStyle='#9fb4ff';for(let i=0;i<5;i++)g.fillRect(14,20+i*20,[90,60,96,44,74][i],9)}].map(fn=>mb(0xffffff,{fog:false,map:canvasTex(128,g=>{g.fillStyle='#14203a';g.fillRect(0,0,128,128);fn(g)})}));
const screen=(f,i,w,h,x,y,z,ry,rx=0)=>{const m=flat(scr[i&3],w,h,X(x),FY[f]+y,Z(z),ry,rx);return m};
const off=(x,y,ry,a,b)=>[x+Math.cos(ry)*a+Math.sin(ry)*b,y-Math.sin(ry)*a+Math.cos(ry)*b];   // a to the side, b forward of something that faces ry
function desk(f,x,y,len,ry,o={}){const al=Math.abs(Math.sin(ry))<.5,w=al?len:1.05,d=al?1.05:len;if(!o.force&&!ok(f,x-w/2,y-d/2,x+w/2,y+d/2,'console'))return false;
  put(f,prof([[-.5,0],[.3,0],[.34,.66],[.5,.74],[.5,.82],[-.08,1.12],[-.5,1.12]],len),o.c||0xdfe5ec,x,0,y,ry);put(f,prof([[.31,.08],[.36,.08],[.38,.5],[.33,.5]],len-.3,.01),o.b||TEAL,x,0,y,ry,false);
  const n=Math.max(1,Math.round(len/1.15));for(let i=0;i<n;i++){const a=(i-(n-1)/2)*len/n,[p,q]=off(x,y,ry,a,.2);screen(f,i+(o.s||0),.78,.44,p,1.012,q,ry,-1.09)}col(f,x,y,w,1.1,d);return true}
function seat(f,x,y,ry,c=0x3f6f99){if(!ok(f,x-.45,y-.45,x+.45,y+.45,'seat'))return;cyl(f,x,.2,y,.12,.28,.4,MET,false,12);put(f,prof([[-.34,.4],[.42,.4],[.46,.52],[-.2,.58],[-.42,1.5],[-.56,1.46]],.72,.05),c,x,0,y,ry);put(f,prof([[-.44,1.42],[-.3,1.44],[-.38,1.78],[-.52,1.74]],.42,.04),WHITE,x,0,y,ry);
  for(const s of[-.42,.42]){const[p,q]=off(x,y,ry,s,.05);dc(f,p,.72,q,Math.abs(Math.cos(ry))>.5?.1:.5,.08,Math.abs(Math.cos(ry))>.5?.5:.1,DKM,false)}solidBack(X(x),Z(y),.8,.8,FY[f],1.4)}
const portM=mb(0xffffff,{fog:false,map:canvasTex(128,g=>{g.fillStyle='#0d1230';g.fillRect(0,0,128,128);g.fillStyle='#fff';for(let i=0;i<26;i++)g.fillRect((i*53)%125,(i*31+i*i*3)%80,i%5?2:3.4,i%5?2:3.4);g.fillStyle='#3f8fd0';g.beginPath();g.arc(70,214,122,0,7);g.fill();g.fillStyle='#8fd0f5';g.lineWidth=5;g.strokeStyle='#a8e4ff';g.stroke();g.fillStyle='#58a860';g.beginPath();g.ellipse(52,112,20,9,.3,0,7);g.fill();g.fillStyle='#f4f8ff';g.beginPath();g.ellipse(92,106,17,4,-.2,0,7);g.fill()})});
function port(f,r,s,p,h=2.15,R=.62){const[a,b]=onW(f,r,s,p,.33),ry=RYv[s],[u,v]=s==='n'||s==='s'?[R+.2,.4]:[.4,R+.2];if(TOK.some(t=>t[0]===f&&Math.hypot(t[1]-a,t[2]-b)<1.9)||F[f].wins.some(w=>Math.hypot(w[1]-a,w[2]-b)<2.3))return;
  const m=new THREE.Mesh(new THREE.CircleGeometry(R,26),portM);m.position.set(X(a),FY[f]+h,Z(b));m.rotation.y=ry;scene.add(m);const t=put(f,new THREE.TorusGeometry(R+.05,.1,8,26),0x6b7893,a,h,b,ry,false);for(let i=0;i<8;i++){const q=i*Math.PI/4,[x,y]=off(a,b,ry,Math.cos(q)*(R+.05),.1);put(f,new THREE.SphereGeometry(.035,6,5),YEL,x,h+Math.sin(q)*(R+.05),y,0,false)}}
// padded slope between wall and ceiling, and upright ribs: no bare box corners
const slopeM={};
function trim(r,sides,step=5.5,mat){const f=r.f,H=CH[r.id]-(f==='b'?B:0)-(f==='u'?U:0),fy=FY[f],c=mat||CM[r.k],q=.85;
  for(const s of sides){const v=s==='w'||s==='e',L=v?r.y1-r.y0:r.x1-r.x0,g=new THREE.PlaneGeometry(L-.6,q*Math.SQRT2),uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*L/4,uv.getY(i)*.3+.03);
    const m=new THREE.Mesh(g,c),d=.3+q/2,[x,y]=s==='n'?[(r.x0+r.x1)/2,r.y0+d]:s==='s'?[(r.x0+r.x1)/2,r.y1-d]:s==='w'?[r.x0+d,(r.y0+r.y1)/2]:[r.x1-d,(r.y0+r.y1)/2];m.rotation.order='YXZ';m.rotation.y=RYv[s];m.rotation.x=Math.PI/4;m.position.set(X(x),fy+H-q/2,Z(y));m.userData.tag=RID[f+r.id]+'';scene.add(m);
    const n=Math.round(L/step);for(let i=0;i<=n;i++){const p=(v?r.y0:r.x0)+.5+(L-1)*i/n,[a,b]=onW(f,r.id,s,p,.42),[a2,b2]=onW(f,r.id,s,p,2);
      if(DOOR.some(D=>D.f===f&&D.ax===(v?'z':'x')&&Math.abs(D.c-(v?(s==='w'?r.x0:r.x1):(s==='n'?r.y0:r.y1)))<.1&&Math.abs(D.p-p)<D.w/2+.35)||F[f].wins.some(w=>Math.hypot(w[1]-a,w[2]-b)<1.6)||TOK.some(t=>t[0]===f&&Math.hypot(t[1]-a,t[2]-b)<1.45)||PANES.some(P_=>f==='u'&&(P_[0]==='x')===!v&&Math.abs((v?X(a):Z(b))-P_[1])<1&&Math.abs((v?Z(p):X(p))-P_[2])<P_[3]/2+.2))continue;
      RIBS.push([f,a,b]);dc(f,a,(H-q)/2,b,v?.24:.42,H-q,v?.42:.24,0x8a95aa,true);const e=put(f,new THREE.BoxGeometry(.42,q*Math.SQRT2+.1,.2),0x8a95aa,...(()=>{const[x1,y1]=onW(f,r.id,s,p,.3+q/2+.05);return[x1,H-q/2-.05,y1]})(),RYv[s]);e.rotation.x=Math.PI/4}}}
for(const r of[...RL.g,...RL.u,...RL.b])trim(r,r.id==='balc'?['n','e','s','w']:r.id==='pod'?['n','w','e','s']:['n','s','w','e'],r.id==='cargo'||r.id==='balc'?6.1:5.6);
/* ---------- doorways: rounded steel frames, a light over each, room names on both sides ---------- */
const frame=(f,ax,c,p,w,top,A,Bn,cost)=>{const hh=top-FY[f],e=(q,h,L,hg,t=T+.16,m=M(0x4b5670))=>ax==='x'?deco(q,FY[f]+h,c,L,hg,t,m,false,true):deco(c,FY[f]+h,q,t,hg,L,m,false,true);for(const s of[-1,1]){e(p+s*(w/2-.08),hh/2,.2,hh);e(p+s*(w/2-.3),hh-.2,.34,.16)}e(p,hh-.08,w,.18);e(p,hh+.16,w*.6,.08,T+.22,cost?amberM:cyanM);
  for(const[n,s]of[[A,-1],[Bn,1]])if(n){const o=c+s*(T/2+.11);label(n.toUpperCase(),'#22304f','#f4f7fb',Math.min(2.6,w-.1),.44,ax==='x'?p:o,top+.55,ax==='x'?o:p,ax==='x'?(s>0?0:Math.PI):(s>0?Math.PI/2:-Math.PI/2))}};
for(const d of DOOR)frame(d.f,d.ax,d.ax==='x'?Z(d.c):X(d.c),d.ax==='x'?X(d.p):Z(d.p),d.w,d.top,d.hi&&d.hi.name,d.lo&&d.lo.name,d.cost);
frame('g','z',X(8.7),Z(17),2.8,DH-.1,'Flight Deck','');frame('g','z',X(22.3),Z(13.2),2.8,DH-.1,'','Airlock',1);frame('g','z',X(35.7),Z(21.2),2.8,DH-.1,'Observation','',1);frame('g','z',X(65.7),Z(28),2.8,DH-.1,'Cargo Bay','',1);
// hatches: a heavy round-cornered collar and a red lamp, so the ways in read from across the room
for(const[ax,c,w,f]of HATCH){const s=w.out*-1,o=c+s*(T/2+.05),fy=w.fy,e=(q,h,L,hg,m=M(0x566079),d=.22)=>{const k=ax==='x'?deco(q,fy+h,o,L,hg,d,m,false,true):deco(o,fy+h,q,d,hg,L,m,false,true);k.userData.tag=RID[f+w.room]+''};
  for(const k of[-1,1])e(w.p+k*1.02,1.45,.3,2.5);e(w.p,2.68,2.34,.3);e(w.p,.24,2.34,.3,hazM);for(const k of[-1,1])for(const h of[.5,2.45]){const q=ax==='x'?deco(w.p+k*.86,fy+h,o,.3,.3,.2,M(0x566079),false,false):deco(o,fy+h,w.p+k*.86,.2,.3,.3,M(0x566079),false,false);q.rotation[ax==='x'?'z':'x']=Math.PI/4}
  const l=new THREE.Mesh(new THREE.BoxGeometry(ax==='x'?.7:.16,.14,ax==='x'?.16:.7),redGl);l.position.set(ax==='x'?w.p:o+s*.06,fy+2.98,ax==='x'?o+s*.06:w.p);l.userData.tag=RID[f+w.room]+'';scene.add(l)}
/* ---------- crew deck: the start. Galley along the nose end, lockers, a round table ---------- */
{if(bx('g',.35,2,1.35,11.5,1,0xdfe5ec,0,'galley')){dc('g',.9,1.03,6.75,1.16,.08,9.6,TEAL,true);for(let y=2.9;y<11.4;y+=1.35)dc('g',1.37,.5,y,.05,.74,1.16,0xf3f5f8,true);for(const[y,c]of[[3.4,0xc8553d],[5.2,0x8f99ac],[9.6,0xf2b632]])dc('g',.85,1.36,y,.7,.56,.8,c,true);dc('g',.9,1.1,7.4,.62,.06,.9,0x8f99ac,true);cyl('g',.62,1.32,7.4,.035,.035,.46,0xc3cbd6,false,8)}
 for(let y=2.9;y<11.4;y+=1.5)if(Math.abs(y-7.4)>.8)dc('g',.62,2.75,y,.64,.8,1.4,0xf3f5f8,true);screen('g',3,1,.6,.68,2.05,7.4,Math.PI/2);
 for(const[x,y]of[[5.4,5.6],[10.4,7.2]]){if(!ok('g',x-1.1,y-1.1,x+1.1,y+1.1,'table'))continue;cyl('g',x,.38,y,.12,.34,.76,MET,false);cyl('g',x,.79,y,1.05,1.05,.09,0xf3f5f8);put('g',new THREE.TorusGeometry(1.05,.05,6,24),YEL,x,.79,y,0,false).rotation.x=Math.PI/2;boxes.push({x:X(x),z:Z(y),hx:.85,hz:.85,y0:0,y1:.84,see:true});
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.6,p=x+Math.cos(a)*1.55,q=y+Math.sin(a)*1.55;PROPS.put('s0',5,X(p),0,Z(q),1,1,1,0,0x3f8fb0);PROPS.put('s1',5,X(p),0,Z(q),1,1,1)}for(let i=0;i<3;i++)dc('g',x-.4+i*.42,.88,y+(i%2?.3:-.2),.16,.16,.16,[0xe0483f,0xf2b632,0x3f8fc8][i],true)}
 for(const[p0,p1]of[[1.2,4.4],[23.6,26.8]])for(let p=p0;p+.8<=p1+.01;p+=.8){col('g',p+.4,29.45,.8,2,.5);PROPS.put('lk',2,X(p+.4),0,Z(29.45),.5,1.03,1,Math.PI,0xdde4ee)}
 if(ok('g',26.5,15,27.4,17.5,'vend')){col('g',26.95,16.2,1,2,1.5);PROPS.put('vm',5,X(27),0,Z(16.2),1,1.05,1.5,-Math.PI/2,0xe8713c);PROPS.put('vn',5,X(27),0,Z(16.2),1,1.05,1.5,-Math.PI/2)}
 if(bx('g',24.4,6.8,26.6,8,.95,0xaab4c4)){dc('g',25.5,1,7.4,2.3,.1,1.3,ORANGE,true)}
 sign('g','crew','n',13.5,'CREW DECK','#2b5a78','#ffffff',3.4,.7,3.1);sign('g','crew','w',22.5,'DAYS SINCE LAST BITE: 0','#f2b632','#22304f',3.6,.6,2.4);for(const p of[5,9,25])port('g','crew','n',p);for(const p of[5.2,26])port('g','crew','w',p);for(const p of[7.5,18])port('g','crew','s',p);
 if(ok('g',2.6,24.4,6.4,27,'cots'))for(const y of[25]){put('g',prof([[-.5,0],[.5,0],[.5,.42],[-.28,.42],[-.34,.95],[-.5,.95]],3.4,.06),0x3f8fb0,4.5,0,y+1,Math.PI);boxes.push({x:X(4.5),z:Z(y+1),hx:1.7,hz:.5,y0:0,y1:.46});solidBack(X(4.5),Z(y+1.42),3.4,.16,0,.95)}
 for(const x of[5,14,24])for(const y of[5,25])tube('g',x,y,4.6);tube('g',25.2,15,4.6,false);tube('g',4.4,15,4.6,false);tube('g',21.3,13.2,4.6,false,1,.9);tube('g',14,17,4.6,true,1,.9)}
/* ---------- living quarters: bunks, showers, lounge, a little garden ---------- */
function bunk(x,y,c){if(!ok('g',x-1.15,y-.62,x+1.15,y+.62,'bunk'))return;for(const[h,k]of[[.5,c],[1.72,c===0x9a6aa8?0xf0a98a:0x9a6aa8]]){dc('g',x,h-.12,y,2.3,.14,1.24,0xdfe5ec,true);put('g',prof([[-.52,0],[.52,0],[.52,.2],[-.52,.2]],1.5,.05),k,x-.3,h-.02,y,0);put('g',prof([[-.34,0],[.34,0],[.3,.18],[-.3,.18]],.5,.05),WHITE,x+.78,h,y,0)}
  for(const s of[-1,1])for(const t of[-.58,.58])dc('g',x+s*1.1,1.1,y+t,.1,2.2,.1,MET);dc('g',x+1.12,1.15,y,.08,2.1,1.1,0xc9ced9,true);for(let h=.5;h<2;h+=.36)dc('g',x-.85,h,y+.66,.5,.05,.05,YEL);col('g',x,y,2.3,2,1.24)}
{for(const x0 of[35.7,38.9,42.1])for(const y of[12.9,15.2])bunk(x0,y,(x0*10+y|0)%2?0x9a6aa8:0xf0a98a);for(const x0 of[49.4,52.6,55.8])for(const y of[12.9,15.2])bunk(x0,y,(x0*10+y|0)%2?0xf0a98a:0x9a6aa8);
 for(let i=0;i<3;i++){const x=57.3+i*1.55,y=1.25;if(!ok('g',x-.72,y-.9,x+.72,y+.8,'shower'))continue;cyl('g',x,.1,y,.72,.78,.2,0xdfe5ec,true,20);cyl('g',x,2.5,y,.74,.66,.3,0xdfe5ec,true,20);const g=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,2.2,20,1,true),glassM);g.position.set(X(x),1.25,Z(y));scene.add(g);cyl('g',x,1.4,y-.55,.05,.05,2,MET,false,8);cyl('g',x,2.28,y-.35,.16,.1,.1,MET,false,10);col('g',x,y,1.3,2.6,1.3)}
 sign('g','liv','n',59,'SHOWERS','#6b4a7a','#fff',1.8,.4,3.4);
 for(let p=13;p+.8<=18.6;p+=.8){col('g',28.58,p+.4,.5,2,.8);PROPS.put('lk',2,X(28.58),0,Z(p+.4),.5,1.03,1,Math.PI/2,(p*10|0)%3?0xe7d5ef:0xf3c9b4)}
 const sofa=(x,y,ry,L,c)=>{const al=Math.abs(Math.sin(ry))<.5;if(!ok('g',x-(al?L/2:.5),y-(al?.5:L/2),x+(al?L/2:.5),y+(al?.5:L/2),'sofa'))return;put('g',prof([[-.5,.06],[.46,.06],[.5,.44],[-.2,.46],[-.3,.98],[-.5,.98]],L,.06),c,x,0,y,ry);for(const s of[-1,1]){const[p,q]=off(x,y,ry,s*(L/2-.12),0);dc('g',p,.34,q,al?.22:.96,.6,al?.96:.22,0xdfe5ec,true)}boxes.push({x:X(x),z:Z(y),hx:al?L/2:.5,hz:al?.5:L/2,y0:0,y1:.46});const[p,q]=off(x,y,ry,0,-.42);solidBack(X(p),Z(q),al?L:.2,al?.2:L,0,.98)};
 sofa(52.5,20.6,0,3.2,0xf0a98a);sofa(52.5,25.6,Math.PI,3.2,0xf0a98a);sofa(49.6,23.1,Math.PI/2,2.4,0x9a6aa8);
 if(ok('g',51.4,22.3,53.6,23.9,'low table')){put('g',prof([[-.8,0],[.8,0],[.9,.4],[-.9,.4]],2.1,.06),0xf3f5f8,52.5,0,23.1);col('g',52.5,23.1,2.1,.46,1.7);dc('g',52.2,.5,23,.5,.05,.36,0x5b96cc,true);cyl('g',53,.56,23.3,.07,.06,.2,0xe0483f,true,10)}
 if(bx('g',58.6,21.6,61.4,22.8,.5,0xdfe5ec,0,'planter')){for(let i=0;i<4;i++){const x=59+i*.68,y=22.2+(i%2)*.1-.05;ball('g',x,.85+.12*(i%3),y,.38,i%2?0x59a84f:0x7cc26a);ball('g',x+.2,.7,y-.2,.24,0x4d9646)}dc('g',60,1.9,22.2,2.8,.08,.5,0xdfe5ec,true);glow('g',60,1.84,22.2,2.6,.04,.2,mb(0xe2b3ff,{fog:false}));for(const s of[-1.36,1.36])dc('g',60+s,1.2,22.2,.07,1.4,.3,MET)}
 sign('g','liv','w',5.5,'LIVING QUARTERS','#6b4a7a','#ffffff',4,.7,3);sign('g','liv','e',25.5,'LIGHTS OUT AT 22:00. STAY IN BED.','#f0a98a','#3c2848',4.4,.6,2.5);screen('g',0,2.2,1.24,61.66,1.95,21.4,-Math.PI/2);
 for(const p of[30.5,36.5,40,56])port('g','liv','n',p);for(const p of[31,35,50,54])port('g','liv','s',p);if(bx('g',29.2,25,31,26.2,.8,0xaab4c4))dc('g',30.1,.84,25.6,1.9,.08,1.3,0x9a6aa8,true);
 for(const x of[33,45,57])for(const y of[6,26.3])tube('g',x,y,4.6);for(const x of[46,59])tube('g',x,14,4.6,false);tube('g',31.4,16,4.6,false);tube('g',49.5,20.2,4.6);tube('g',41,21.2,4.6,true,1,.9)}
/* ---------- flight deck ---------- */
{for(const y of[8.3,15,21.7])desk('u',1.0,y,5.4,Math.PI/2,{b:0x2b5a78,s:y|0,force:true});for(const y of[11.7,18.4]){dc('u',.9,.56,y,1,1.1,1,0x56627a,true);glow('u',.9,1.14,y,.5,.05,.5,amberM);col('u',.9,y,1,1.1,1.1)}
 for(const y of[9.2,15,20.8])seat('u',3.1,y,-Math.PI/2,0x2b5a78);
 for(const y of[6.3,12,18,23.7]){dc('u',1.6,3.86,y,2.4,.34,2.2,0x56627a,true);for(let i=0;i<6;i++)glow('u',1+(i%3)*.5,3.67,y-.5+(i>2?1:0)*.9,.16,.04,.16,[cyanM,amberM,greenGl,redGl][(i+y|0)%4])}
 for(const[x,s]of[[17.5,'n'],[20.5,'n'],[23.5,'n']]){const[a,b]=onW('u','fd',s,x,.62);if(ok('u',a-1.4,b-.35,a+1.4,b+.35,'rack')){dc('u',a,1.15,b,2.7,2.3,.6,0x56627a,true);col('u',a,b,2.7,2.3,.6);screen('u',x|0,1.1,.7,a-.6,1.65,b+.31,0);screen('u',(x|0)+1,1.1,.7,a+.62,1.65,b+.31,0);for(let i=0;i<7;i++)glow('u',a-1.1+i*.36,.95,b+.31,.14,.1,.03,[greenGl,amberM,cyanM][i%3])}}
 // the star table in the middle
 if(ok('u',20.6,8.6,24.4,12.2,'table')){cyl('u',22.5,.45,10.4,.9,1.25,.9,0x56627a,true,8);cyl('u',22.5,.95,10.4,1.7,1.6,.14,0xdfe5ec,true,8);const r=new THREE.Mesh(new THREE.CircleGeometry(1.45,26),scr[0]);r.rotation.x=-Math.PI/2;r.position.set(X(22.5),U+1.03,Z(10.4));scene.add(r);col('u',22.5,10.4,2.6,1,2.6)}
 sign('u','fd','e',8,'FLIGHT DECK','#2b5a78','#ffffff',3.2,.7,3);sign('u','fd','s',19.5,'AUTOPILOT IS DRIVING. PROBABLY.','#5ee7ff','#14203a',4.6,.6,2.6);
 for(const x of[7,15,23])for(const y of[7.5,22.7])tube('u',x,y,4.2);tube('u',8,13,4.2);tube('u',25.4,14,4.2,false)}
/* the launch console: the escape pod's code goes in here. Its own shape and colour, a step up, so it stands out */
const CONSOLE=[12.5,10.4,Math.PI/2];
{const[x,y,ry]=CONSOLE;cyl('u',x,.06,y,1.9,2,.12,0x56627a,true,8);put('u',new THREE.TorusGeometry(1.86,.05,6,32),YEL,x,.13,y,0,false).rotation.x=Math.PI/2;desk('u',x,y,2.4,ry,{c:0xf3f5f8,b:0xc8553d,s:1,force:true});const[p,q]=off(x,y,ry,0,-.42);dc('u',p,1.75,q,.16,1.3,2.3,0x343a4c,true);screen('u',3,2,1,p+.1,1.8,q,ry);glow('u',p,2.46,q,.2,.08,2.3,redGl);lab('u','LAUNCH CONSOLE','#c8553d','#ffffff',2.2,.34,p+.1,2.68,q,ry);boxes.push({x:X(x),z:Z(y),hx:1.3,hz:1.3,y0:U,y1:U+.12})}
/* ---------- observation deck: a glass roof over benches and a star globe ---------- */
{const[a,b,c,d]=ROOF,g=new THREE.Mesh(new THREE.PlaneGeometry(c-a,d-b),glassM);g.rotation.x=Math.PI/2;g.position.set(X((a+c)/2),TOP+.02,Z((b+d)/2));scene.add(g);{const m=new THREE.Mesh(new THREE.BoxGeometry(c-a,.1,d-b),hitMat);m.position.set(X((a+c)/2),TOP+.1,Z((b+d)/2));scene.add(m);shootables.push(m)}
 for(let i=0;i<=5;i++)dc('u',a+(c-a)*i/5,4.34,(b+d)/2,.3,.34,d-b+.3,0x8a95aa,true);for(let i=0;i<=3;i++)dc('u',(a+c)/2,4.3,b+(d-b)*i/3,c-a+.3,.24,.22,0x8a95aa,true);
 if(ok('u',42.6,9.4,47.4,14.4,'globe')){const x=45,y=12;cyl('u',x,.3,y,1.5,1.8,.6,0x3a4a86,true,10);put('u',new THREE.TorusGeometry(1.5,.07,6,30),0xf2b632,x,.62,y,0,false).rotation.x=Math.PI/2;const gl=ball('u',x,2.1,y,1.05,0x3a4a86);gl.material=mb(0x25408c,{fog:false});for(const[r,t,u]of[[1.35,.4,0],[1.55,-.5,.8],[1.2,1.2,.3]]){const q=put('u',new THREE.TorusGeometry(r,.035,6,40),YEL,x,2.1,y,0,false);q.rotation.set(Math.PI/2+t,u,0)}for(let i=0;i<22;i++){const t=i*2.4,h=1-2*(i+.5)/22,r=Math.sqrt(1-h*h)*1.07;const s=new THREE.Mesh(new THREE.SphereGeometry(i%4?.035:.06,6,5),cyanM);s.position.set(X(x)+Math.cos(t)*r,U+2.1+h*1.07,Z(y)+Math.sin(t)*r);scene.add(s)}cyl('u',x,.85,y,.1,.3,.6,MET,false,10);col('u',x,y,2.9,3,2.9)}
 for(const[x,y,al]of[[40.4,9.6,0],[40.4,14.4,0],[49.8,9.6,0],[49.8,14.4,0],[45,17.2,1]]){const w=al?2.4:.7,l=al?.7:2.4;if(!ok('u',x-w/2,y-l/2,x+w/2,y+l/2,'bench'))continue;put('u',prof([[-.35,.1],[.35,.1],[.38,.46],[-.38,.46]],2.4,.05),0x9fb4ff,x,0,y,al?0:Math.PI/2);col('u',x,y,w,.48,l)}
 for(const y of[7.5,24]){if(ok('u',30,y-.6,31.4,y+.6,'scope')){cyl('u',30.7,.55,y,.08,.35,1.1,MET,true,10);const q=cyl('u',30.7,1.45,y,.16,.24,1.5,0xf3f5f8);q.rotation.set(-.7,0,-.5);col('u',30.7,y,.7,1.6,.7)}}
 for(const[y0,y1]of[[9,12.4],[18,21.6]]){const y=(y0+y1)/2;screen('u',y|0,1.8,1,28.34,1.9,y+(y<15?-1.4:1.6),Math.PI/2)}sign('u','od','n',46,'PLEASE DO NOT TAP THE GLASS','#3a4a86','#dfe7ff',5,.7,3);
 if(bx('u',56.6,23.9,59,25.4,.9,0xaab4c4))dc('u',57.8,.95,24.6,2.5,.1,1.6,0x3a4a86,true);
 for(const x of[31,45,59])for(const y of[6,24])tube('u',x,y,4.2);tube('u',60,15,4.2,false)}
// signs on the stairwell walls: what is up or down there, and which end the stairs start
lab('g','\u25C4 FLIGHT DECK','#2b5a78','#ffffff',4,.7,13.5,2.9,18.9+.33,0);lab('g','\u25C4 AIRLOCK','#3c8a70','#ffffff',3.2,.7,15.5,2.9,11.3-.33,Math.PI);lab('g','OBSERVATION DECK \u25BA','#3a4a86','#ffffff',4.4,.7,41,2.9,19.3-.33,Math.PI);lab('g','\u25C4 OBSERVATION DECK','#3a4a86','#ffffff',4.4,.7,41,2.9,23.1+.33,0);
/* ---------- balcony ---------- */
{sign('g','balc','e',20.5,'CARGO BAY','#5a658c','#ffffff',4,.8,3.4);sign('g','balc','n',66.5,'LOW GRAVITY BELOW','#f2b632','#22304f',3.6,.6,2.7);if(ok('g',80,2,82.2,6.6,'crates')){addCrate(X(81.3),Z(3.2),1.3,1,0);addCrate(X(81.4),Z(5),1.2,2,0)}if(bx('g',81.1,28,82.6,29.6,1,0xaab4c4))0;
 for(const x of[65,73,81])for(const y of[4,24])lamp(X(x),Z(y),HI,2.6,0,0);for(const y of[9,14,19])for(const x of[70,76]){dc('g',x,HI-.1,y,3,.16,.6,0xeef1f5);glow('g',x,HI-.2,y,2.7,.06,.34,bulbM)}
 for(const y of[5.5,13.75,22])dc('g',72.5,HI-.35,y,21,.5,.5,0x6b7486,true)}
/* ---------- airlock: space suits, and the outer door that the trap blows open ---------- */
const AIRD={a:new THREE.Group(),b:new THREE.Group(),y:15,w:7,h:4.2,k:0,t:0,cd:0};
{const W_=AIRD.w,H=AIRD.h;
 for(const[g,s]of[[AIRD.a,-1],[AIRD.b,1]]){const d=new THREE.Mesh(new THREE.BoxGeometry(.3,H,W_/2),M(0xc3d6ca));ink(d);d.position.set(0,H/2,s*W_/4);g.add(d);for(const h of[.9,2.1,3.3]){const q=new THREE.Mesh(new THREE.BoxGeometry(.12,.5,W_/2-.8),M(0x8fb3a0));q.position.set(.2,h,s*W_/4);ink(q);g.add(q)}const z=new THREE.Mesh(new THREE.BoxGeometry(.34,H,.3),hazM);z.position.set(.02,H/2,s*.16);g.add(z);g.position.set(X(.52),B,Z(AIRD.y));g.renderOrder=1;g.userData.tag=RID.bair+'';scene.add(g)}
 for(const s of[-1,1])dc('b',.55,H/2+.1,15+s*(W_/2+.25),.7,H+.3,.6,0x4b5670,true);dc('b',.55,H+.3,15,.7,.6,W_+1.1,0x4b5670,true);for(const s of[-1,1])glow('b',.95,H+.3,15+s*2.6,.12,.22,.9,redGl);lab('b','OUTER DOOR','#c8553d','#ffffff',2.6,.46,.94,H+.3,15,Math.PI/2);
 {const sp=new THREE.Mesh(new THREE.PlaneGeometry(W_,H),portM);sp.position.set(X(.34),B+H/2,Z(15));sp.rotation.y=Math.PI/2;scene.add(sp)}
 for(let x=1.4;x<6.2;x+=1.2)dc('b',x,.012,15,.5,.014,6.6,YEL);
 for(const[x,c]of[[7.5,0xf3f5f8],[9.6,0xe8713c],[11.7,0xf3f5f8],[13.8,0x3f8fb0]]){const y=.95;if(!ok('b',x-.5,y-.4,x+.5,y+.5,'suit'))continue;dc('b',x,1.2,y-.5,1.5,2.4,.14,0x8fb3a0,true);put('b',new THREE.CylinderGeometry(.3,.36,.8,12),c,x,1.35,y,0);ball('b',x,2.0,y,.32,WHITE);const v=ball('b',x,2.0,y+.1,.27,0xf2b632);v.scale.set(1,.8,1);for(const s of[-1,1]){cyl('b',x+s*.44,1.3,y,.12,.14,.75,c,false,10);ball('b',x+s*.46,.88,y,.14,DKM);cyl('b',x+s*.18,.55,y,.15,.17,.8,c,false,10);dc('b',x+s*.18,.12,y+.06,.28,.22,.42,DKM,true)}dc('b',x,1.45,y+.34,.34,.3,.14,0xc3cbd6,true);col('b',x,y,1,2.4,.7)}
 if(ok('b',14,20,21,26,'crates')){addCrate(X(16),Z(22),1.5,2,B);addCrate(X(17.8),Z(22.6),1.3,1,B)}addBarrel(X(27.1),Z(29.1),RED,B);for(const[x,y]of[[.95,28.1],[1.7,29]])if(clear('b',x-.5,y-.5,x+.5,y+.5))put('b',new THREE.CylinderGeometry(.34,.34,1.5,12),x<1?0x8fd0f5:0xf2b632,x,.84,y),col('b',x,y,.7,1.7,.7);
 if(ok('b',8,25.6,13,26.6,'bench')){put('b',prof([[-.35,.1],[.35,.1],[.38,.46],[-.38,.46]],4,.05),0x3c8a70,10.5,0,26.1);col('b',10.5,26.1,4,.48,.7)}
 sign('b','air','e',23.5,'AIRLOCK','#3c8a70','#ffffff',3,.7,3);sign('b','air','s',11,'HOLD ON TO SOMETHING','#f2b632','#22304f',4.4,.7,3.2);for(const p of[6,14])port('b','air','s',p,2.5,.7);
 for(const x of[5,14,24])for(const y of[5.5,24.5])tube('b',x,y,5.55);tube('b',24.5,15,5.55,false);tube('b',4,15,5.55,false)}
/* ---------- cargo bay: containers and crates to circle and to jump on; stripes on the floor mark the lanes ---------- */
{const line=(x0,y0,x1,y1)=>{const n=scene.children.length;dc('b',(x0+x1)/2,.011,(y0+y1)/2,Math.max(.16,x1-x0),.012,Math.max(.16,y1-y0),YEL);};
 for(const[a,b,c,d]of[[38.4,8.8,48.2,16.6],[60.4,8.6,71.4,15.8],[40.8,18.4,53.4,24.6],[63.6,17.6,73.6,25]]){line(a,b,c,b);line(a,d,c,d);line(a,b,a,d);line(c,b,c,d)}
 container(X(42.2),Z(11),true,0xe8713c,B);if(ok('b',45,10,47.6,16,'c')){addCrate(X(46.8),Z(10.6),1.5,1,B);addCrate(X(46.6),Z(14.6),1.6,2,B);addCrate(X(40.4),Z(14.8),1.5,1,B)}
 container(X(67),Z(10.6),true,0x3f8fb0,B);addCrate(X(62.2),Z(11),1.5,1,B);addCrate(X(69.6),Z(14),1.6,2,B);addCrate(X(67.8),Z(14.2),1.4,1,B);addCrate(X(62.4),Z(14.2),1.5,2,B);
 container(X(46),Z(22.8),true,0xf2b632,B);addCrate(X(50.9),Z(22.6),1.6,2,B);addCrate(X(50.8),Z(20.2),1.4,1,B);addCrate(X(43.2),Z(20),1.5,1,B);
 container(X(68.6),Z(20.4),false,0x9a6aa8,B);addCrate(X(71.4),Z(23),1.5,1,B);addCrate(X(66),Z(19.2),1.6,2,B);addCrate(X(66),Z(22.4),1.4,1,B);
 if(ok('b',56.4,26.6,59.6,29.4,'x'))0;addRack(X(77.5),Z(1.25),5,1.1,3.2,B);addRack(X(46),Z(1.2),4.4,1.1,3.2,B);
 for(const[x,y]of[[36.2,6.4],[58,17.6],[74.6,17.4],[80.6,16.4],[30.2,24.6]])if(ok('b',x-.5,y-.5,x+.5,y+.5,'barrel'))addBarrel(X(x),Z(y),RED,B);
 if(ok('b',55,8.5,58.4,11,'loader')){const x=56.4,y=10;dc('b',x,.55,y,2.3,.7,1.5,YEL,true);dc('b',x-.5,1.25,y,1,.7,1.4,YEL,true);put('b',prof([[-.3,.0],[.3,.0],[.3,.14],[-.1,.16],[-.22,.7],[-.34,.7]],.7,.04),DKM,x+.3,.9,y,Math.PI/2);for(const a of[-.72,.72])for(const b of[-.72,.72]){const w=cyl('b',x+a,.34,y+b,.34,.34,.3,DKM,true,14);w.rotation.x=Math.PI/2}for(const s of[-.45,.45]){dc('b',x+1.25,1.3,y+s,.1,2.4,.12,MET);dc('b',x+1.85,.14,y+s,1.2,.08,.18,MET,true)}for(const s of[-.6,.6]){dc('b',x-.9,1.9,y+s,.08,1.4,.08,DKM);dc('b',x+.7,1.9,y+s,.08,1.4,.08,DKM)}dc('b',x-.1,2.62,y,1.8,.08,1.4,YEL,true);col('b',x+.1,y,2.6,2.6,1.6)}
 const tank=(x,y,c)=>{if(!ok('b',x-1,y-1,x+1,y+1,'tank'))return;cyl('b',x,1.5,y,.9,.9,2.4,c,true,20);const t=ball('b',x,2.7,y,.9,c);t.scale.y=.45;cyl('b',x,.15,y,1,1,.3,DKM,true,20);for(const h of[.9,2.1])cyl('b',x,h,y,.93,.93,.14,WHITE,false,20);col('b',x,y,1.7,2.9,1.7)};tank(29.4,1.5,0x8fd0f5);tank(31.5,1.4,0xf3f5f8);tank(81.2,4,0x8fd0f5);tank(56,27.8,0xe8713c);
 sign('b','cargo','w',5.5,'CARGO BAY','#4a4f7d','#ffffff',5,1,4);sign('b','cargo','e',17,'LOW GRAVITY','#f2b632','#22304f',4,.8,3.9);sign('b','cargo','n',33.5,'BLITZ FIZZ: LAST CRATE ABOARD','#c8553d','#ffe9a3',5.6,.8,3.7);sign('b','cargo','s',46.5,'ANYTHING LOOSE WILL FLOAT','#4a4f7d','#dfe7ff',5,.7,3.7);
 for(const x of[34,44,54])for(const y of[6.5,15,25])tube('b',x,y,5.55,false);for(const y of[6,14,24])tube('b',81,y,5.55,false);for(const y of[10,20])tube('b',64.6,y,5.55,false)}
/* ---------- engine room: the reactor, pipes, two engine bells in the end wall ---------- */
{const x=96.5,y=14;cyl('b',x,.3,y,3.1,3.4,.6,0x56627a,true,12);cyl('b',x,5.1,y,3.3,2.7,1,0x56627a,true,12);const core=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.35,4,16),mb(0xffa347,{fog:false}));core.position.set(X(x),B+2.6,Z(y));scene.add(core);for(const h of[1,1.9,2.8,3.7,4.4]){const t=put('b',new THREE.TorusGeometry(1.9,.17,8,28),h%2>1?0xc3cbd6:ORANGE,x,h,y,0,false);t.rotation.x=Math.PI/2}for(let i=0;i<6;i++){const a=i*Math.PI/3,p=x+Math.cos(a)*2.35,q=y+Math.sin(a)*2.35;const s=dc('b',p,2.6,q,.42,4.2,.42,0x6b7486,true);s.rotation.y=-a}
 {const s=new THREE.Sprite(glowM.clone());s.material.color.setHex(0xff9a3d);s.position.set(X(x),B+2.7,Z(y));s.scale.setScalar(7);scene.add(s);}collider(X(x),Z(y),4.6,6,6.2,B);collider(X(x),Z(y),6.2,6,4.6,B);
 for(let i=0;i<12;i++){const a=i*Math.PI/6+.26;const q=dc('b',x+Math.cos(a)*4.3,.012,y+Math.sin(a)*4.3,.3,.014,1.4,YEL);q.rotation.y=-a}
 for(const q of[4.3,25]){const m=put('b',new THREE.CylinderGeometry(.9,2.1,1.7,20,1,false),0x6b7486,109,2.7,q,0);m.rotation.z=-Math.PI/2;const d=new THREE.Mesh(new THREE.CircleGeometry(.72,20),mb(0xffb347,{fog:false}));d.position.set(X(108.12),B+2.7,Z(q));d.rotation.y=-Math.PI/2;scene.add(d);put('b',new THREE.TorusGeometry(.9,.14,8,22),ORANGE,108.14,2.7,q,Math.PI/2,false);if(clear('b',107.8,q-1.6,109.7,q+1.6))col('b',108.9,q,1.6,4.6,3.6)}
 const pipe=(x0,y0,x1,y1,h,r,c)=>{const L=Math.hypot(x1-x0,y1-y0),m=cyl('b',(x0+x1)/2,h,(y0+y1)/2,r,r,L,c,false,10);if(Math.abs(x1-x0)>Math.abs(y1-y0))m.rotation.z=Math.PI/2;else m.rotation.x=Math.PI/2};
 for(const q of[11,17])pipe(99,q,109.4,q,4.9,.24,q<12?0xe8713c:0x8fd0f5);pipe(84,2.2,109,2.2,4.7,.2,0xc3cbd6);pipe(84,27.6,109,27.6,4.7,.2,0xe8713c);pipe(96.5,17,96.5,27.4,4.7,.26,0xc3cbd6);pipe(96.5,2.4,96.5,11,4.7,.26,0x8fd0f5);
 const turb=(x,y)=>{if(!ok('b',x-1.4,y-.9,x+1.4,y+.9,'pump'))return;dc('b',x,.25,y,2.8,.5,1.7,0x56627a,true);const m=cyl('b',x,1.1,y,.7,.7,2.3,ORANGE,true,18);m.rotation.z=Math.PI/2;for(const s of[-1,1]){const q=cyl('b',x+s*1.2,1.1,y,.8,.8,.18,0xc3cbd6,true,18);q.rotation.z=Math.PI/2}cyl('b',x,1.95,y,.2,.2,.5,MET,false,10);col('b',x,y,2.8,1.9,1.7)};turb(87,20);turb(87.4,6);turb(105,7.6);turb(105,21);
 for(const p of[2,26.6])desk('b',83.9,p+.2,2.4,Math.PI/2,{b:0xa8532e,s:p|0});for(const[a,b]of[[92.4,27.9],[108.4,28.6],[85,13.6]])if(ok('b',a-.5,b-.5,a+.5,b+.5,'barrel'))addBarrel(X(a),Z(b),RED,B);
 sign('b','eng','n',96,'REACTOR: DO NOT LICK','#a8532e','#ffe9a3',4.4,.7,3.4);sign('b','eng','w',6.2,'ENGINE ROOM','#a8532e','#ffffff',3.2,.7,3.9);
 for(const[a,b]of[[88,4],[88,16],[88,26],[105,4],[105,15],[105,26]])tube('b',a,b,5.55);tube('b',96.5,22,5.55);tube('b',96.5,5.4,5.55)}
/* ---------- escape pod bay: the pod, its three fuel sockets, the boarding pad ---------- */
const POD=[104.4,34.3],PAD_=[99.6,34.3];
{const[x,y]=POD,m=put('b',new THREE.CylinderGeometry(1.75,1.75,3.6,20),0xf3f5f8,x+.4,2.2,y,0);m.rotation.z=Math.PI/2;const n=ball('b',x+2.2,2.2,y,1.75,ORANGE);n.scale.x=.7;const k=cyl('b',x-1.6,2.2,y,1.45,1.75,.5,0x56627a,true,20);k.rotation.z=Math.PI/2;for(const s of[-.9,1])put('b',new THREE.TorusGeometry(1.78,.09,8,26),ORANGE,x+.4+s,2.2,y,Math.PI/2,false);
 const dr=new THREE.Mesh(new THREE.CircleGeometry(1.1,24),M(0xc3cbd6));dr.position.set(X(x-1.87),B+2.1,Z(y));dr.rotation.y=-Math.PI/2;scene.add(dr);put('b',new THREE.TorusGeometry(1.12,.1,8,24),YEL,x-1.88,2.1,y,Math.PI/2,false);const w=new THREE.Mesh(new THREE.CircleGeometry(.36,18),cyanM);w.position.set(X(x-1.89),B+2.45,Z(y));w.rotation.y=-Math.PI/2;scene.add(w);
 for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CircleGeometry(.46,24),portM),h=2.2+Math.sin(.4)*1.83,z=y+s*Math.cos(.4)*1.83;p.rotation.set(-.4,s>0?0:Math.PI,0,'YXZ');p.position.set(X(x+.5),B+h,Z(z));scene.add(p);put('b',new THREE.TorusGeometry(.5,.1,8,24),YEL,x+.5,h-.02,z-s*.04,0,false).rotation.copy(p.rotation);for(const t of[-1,1.4])dc('b',x+t,.35,y+s*1.1,.4,.7,.5,0x56627a,true)}col('b',x+.6,y,5.2,4,3.5);
 const r=new THREE.Mesh(new THREE.RingGeometry(1.5,1.75,36),mb(0xf2b632));r.rotation.x=-Math.PI/2;r.position.set(X(PAD_[0]),B+.014,Z(PAD_[1]));scene.add(r);
 for(let i=0;i<3;i++){const sx=88.4+i*1.7,sy=36.9;dc('b',sx,.55,sy,1.2,1.1,.8,0x56627a,true);cyl('b',sx,1.14,sy,.34,.38,.1,YEL,true,14);cyl('b',sx,1.15,sy,.25,.25,.12,0x14203a,false,14);glow('b',sx,.75,sy-.42,.7,.1,.04,redGl);col('b',sx,sy,1.2,1.15,.8)}lab('b','FUEL CELLS','#7d8a3a','#ffffff',2.4,.42,90.1,2.1,37.67,Math.PI);
 sign('b','pod','n',90,'ESCAPE POD. SEATS: NOT ENOUGH','#7d8a3a','#ffffff',5,.7,3.1);addCrate(X(84.6),Z(36.4),1.5,2,B);if(ok('b',85.6,31,87.4,32.4,'cr'))addCrate(X(84.1),Z(31.1),1.3,1,B);bx('b',102.4,36.9,107.6,37.65,.8,0x56627a);for(const p of[93.5,98.5])port('b','pod','s',p,2.6,.7);
 for(const a of[87.5,96.5,105])tube('b',a,34,5.55)}
/* ---------- outside: Earth below the nose ---------- */
{const e=new THREE.Mesh(new THREE.SphereGeometry(80,40,28),mb(0xffffff,{fog:false,map:canvasTex(512,g=>{g.fillStyle='#2f7fc4';g.fillRect(0,0,512,512);const bl=(c,n,s,sy,sd)=>{let q=sd;const R=()=>{q=(q*16807)%2147483647;return q/2147483647};g.fillStyle=c;for(let i=0;i<n;i++){const x=R()*512,y=60+R()*392;for(let k=0;k<7;k++){const a=R()*6.3,r=R()*s;for(const o of[-512,0,512]){g.beginPath();g.ellipse(x+Math.cos(a)*r+o,y+Math.sin(a)*r*.6,s*(.3+R()*.0+.25*((k*37%10)/10)),s*sy,a*.3,0,7);g.fill()}}}};bl('#3f95d6',9,70,.3,11);bl('#58a860',8,46,.34,77);bl('#8fc46a',6,22,.3,77);bl('#f6fafc',16,30,.1,4242);g.fillStyle='#f6fafc';g.fillRect(0,0,512,40);g.fillRect(0,478,512,34)})}));
 e.position.set(-178,-62,26);e.rotation.set(.3,2.2,.25);scene.add(e);const h=new THREE.Mesh(new THREE.SphereGeometry(83,40,28),mb(0x7fd0ff,{fog:false,transparent:true,opacity:.28,side:THREE.BackSide,depthWrite:false}));h.position.copy(e.position);scene.add(h)}
for(const c of scene.children)if(c.geometry&&c.geometry.parameters&&c.geometry.parameters.radius===7&&c.position.y===110)c.visible=false;
// our own wings and tail, seen through the glass roof
{const w=(x,h,y,a,b,c,col_)=>{const m=deco(X(x),h,Z(y),a,b,c,M(col_),false,true);return m};w(96,13.5,15,10,9,.7,0xf3f5f8);w(99,18.4,15,5,1.2,.8,ORANGE);w(72.5,HI+.2,15,21.4,.5,30.6,0xdfe5ec);for(const y of[2,28])w(45,5.1,y,35,.16,4.2,0xdfe5ec)}
/* ---------- quest spots, for the escape pod quest ---------- */
const spot=(f,x,y)=>[X(x),Z(y),FY[f]];
const CELL=[['Living Quarters','g',48.2,18.6],['Observation Deck','u',55,20.2],['Cargo Bay','b',34.4,12.6]].map(([n,f,x,y])=>{cyl(f,x,.35,y,.4,.5,.7,0x56627a,true,12);put(f,new THREE.TorusGeometry(.4,.045,6,20),YEL,x,.71,y,0,false).rotation.x=Math.PI/2;glow(f,x,.4,y+.46,.3,.08,.04,greenGl);col(f,x,y,.8,.72,.8);return[n,X(x),Z(y),FY[f],.72]});
// where the captain's note can lie: [place, x, z, floor, height over the floor, facing, 'wall' or 'top']
const NOTE=[['Crew Deck','g',1.0,11,1.08,Math.PI/2,'top'],['Crew Deck','g',27.66,7.6,1.6,-Math.PI/2,'wall'],['Living Quarters','g',53,22.7,.47,0,'top'],['Living Quarters','g',28.34,8.2,1.6,Math.PI/2,'wall'],['Balcony','g',82.66,8.4,1.6,-Math.PI/2,'wall'],['Flight Deck','u',22,9.4,1.04,0,'top'],['Observation Deck','u',57.6,24.3,1.01,0,'top'],['Airlock','b',27.66,6.4,1.6,-Math.PI/2,'wall'],['Cargo Bay','b',31.6,29.66,1.6,Math.PI,'wall'],['Engine Room','b',107,29.66,1.6,Math.PI,'wall']].map(([n,f,x,y,h,ry,k])=>[n,X(x),Z(y),FY[f],h,ry,k]);
const QUEST={cells:CELL,notes:NOTE,console:[...off(CONSOLE[0],CONSOLE[1],CONSOLE[2],0,1.1).map((v,i)=>i?Z(v):X(v)),CONSOLE[2],U],sockets:[0,1,2].map(i=>[X(88.4+i*1.7),Z(36.9),B,1.2]),pod:spot('b',...PAD_),hold:spot('b',96.5,34)};
/* ---------- the airlock trap: pay at the lever, one second of warning, then the outer door opens and everything loose in the airlock goes out ---------- */
{const[tx,tz,ry,fy]=TRAP,g=new THREE.Group();g.position.set(tx,fy,tz);g.rotation.y=ry;const q=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='number'?M(c):c);ink(m);m.position.set(x,y,z);g.add(m);return m};
 q(1.3,1.7,.3,0,1.35,0,0x343a4c);q(1.3,.16,.32,0,2.12,0,hazM);q(1.3,.16,.32,0,.58,0,hazM);q(.16,.7,.1,0,1.3,.2,0x6b7486);scene.add(g);collider(tx,tz,1.3,2.2,.4,fy);
 const k=new THREE.Group();AIRD.lever=k;k.position.set(tx,fy+1.3,tz+.24);const a=new THREE.Mesh(new THREE.BoxGeometry(.1,.55,.1),M(0xc3cbd6)),b=new THREE.Mesh(new THREE.SphereGeometry(.13,12,9),M(0xe63946));a.position.y=.26;b.position.y=.56;k.add(a,b);k.userData.tag=RID.bair+'';scene.add(k);label('BLOW THE DOORS','#c8553d','#ffffff',1.7,.36,tx,fy+2.5,tz-.08,ry);label('$1000','#22304f','#ffd166',.8,.24,tx,fy+.9,tz+.17,ry)}
for(const g of[AIRD.a,AIRD.b,AIRD.lever])g.traverse(o=>{if(o.isMesh||o.isLineSegments)o.renderOrder=1});
function blow(){if(AIRD.t>0)return false;AIRD.t=5.2;AIRD.cd=45;callout('AIRLOCK OPENING! HOLD ON','#ff5d73');sfx('sting_boss',{x:X(4),z:0,y:B,v:.9,j:0});return true}
const inAir=o=>o.x<X(28)&&o.y<B+4.5;
function tick(dt,sim){
  gate(mode==='zombie'&&!DOBJ.some(o=>o.open&&o.zones.includes('Cargo Bay')));
  if(P.air&&P.j0!==undefined&&P.j0<-1&&P.y>-.6&&low(P.x,P.z,P.y)<1){P.y=-.6;P.vy=Math.min(0,P.vy)}   // low gravity never lifts anyone up to the balcony
  if(AIRD.cd>0)AIRD.cd-=dt;const was=AIRD.t;
  if(AIRD.t>0){AIRD.t-=dt;if(was>4.2&&AIRD.t<=4.2){sfx('slam',{x:X(1),z:0,y:B,v:1.3});sfx('thunder',{x:X(1),z:0,y:B,v:.8,r:1.5});shake=Math.max(shake,inAir(P)?.5:.15)}}
  const open=AIRD.t>.7&&AIRD.t<4.2;AIRD.k+=((open?1:0)-AIRD.k)*Math.min(1,dt*(open?9:5));const s=AIRD.k*(AIRD.w/2-.1);AIRD.a.position.z=Z(AIRD.y)-s;AIRD.b.position.z=Z(AIRD.y)+s;AIRD.lever.rotation.x=AIRD.cd>0?1.9:0;
  if(!open)return;
  if(inAir(P)&&!P.dead&&!P.down&&P.x>X(2.2))P.x-=3.1*dt;                       // a hard tug for players, never enough to lose
  if(!sim)return;
  for(const e of enemies.slice()){if(!inAir(e)||e.bar||e.boss||e.tough)continue;  // the Foreman and the megas are too heavy
    const d=Math.hypot(e.x-X(.6),e.z);e.x-=Math.min(13,5+40/(d+1))*dt;e.z+=(0-e.z)*Math.min(1,dt*3.2);if(!e.hound&&e.kind!=='crawl')e.downT=Math.max(e.downT||0,1.2);e.kb=null;e.atkT=0;
    if(e.x<X(1.5)){e.g.scale.multiplyScalar(.55);killEnemy(e,'air');if(e.za&&e.za.dead){e.za.dead.push=[-11,.4,0];e.za.dead.out=1}}}}
function props(){interacts.push({power:1,x:TRAP[0],z:TRAP[1]+.9,y:B,r:2.1,label:()=>AIRD.cd>0?'Airlock resetting, '+Math.ceil(AIRD.cd)+'s':'Blow the airlock doors: zombies inside fly out',cost:()=>1000,can:()=>AIRD.cd<=0,use:()=>{if(!blow())return false;if(NET)netSend({t:'air'})}})}
/* ---------- low gravity: the cargo bay, and the air above it up through the balcony opening ---------- */
const LOWG=.32;
function low(x,z,y){const px=x+55,py=z+15;return px>28&&px<83&&py>0&&py<30&&(y<-.2||(y<4&&px>HOLE[0]&&px<HOLE[2]&&py>HOLE[1]&&py<HOLE[3]))?LOWG:1}
// loose things drifting overhead
const DRIFT=[];for(const[n,x,h,y,s,c]of[['cb',37,3.6,19,.7,0xffffff],['cb',55,4.1,14,.9,0xf1e3d3],['c0',60,3.9,24,.8,0xffffff],['c1',74,5.2,10,.9,0xffffff],['cb',70,6.4,15,.6,0xffeeda],['br',48,4.3,7.5,1,0xffffff],['cb',33,3.8,10,.5,0xffffff],['c2',76,4.0,21,.7,0xffffff]]){
  const m=PROPS.mesh(n,n==='cb'||n==='br'?1:0,n==='br'?0x8fd0f5:c);m.scale.setScalar(s);m.renderOrder=1;m.userData.tag=RID.bcargo+','+RID.gbalc;m.position.set(X(x),B+h,Z(y));m.castShadow=true;scene.add(m);DRIFT.push([m,B+h,x+y])}
/* ---------- tables for the other files ---------- */
const PRICE={0:[0,250],1:[4000,1000],2:[1500,500],3:[2000,800],4:[1500,750],8:[1750,700],9:[2500,900],10:[1250,600]};
const WALLBUYS_=GUNS.map(g=>({i:g.i,price:PRICE[g.i][0],ammo:PRICE[g.i][1],at:g.at}));
// doors: x, z, runs along x, width, price, name, floor, [where from, where to], names on the low and the high side. One payment opens every pile with the same last zone
const D2=1000,D3=1250;
const DEBRIS_=[...DOOR.filter(d=>d.cost>0).map(d=>{const a=ZN[d.f+d.lo.id],b=ZN[d.f+d.hi.id],pw=d.ax==='x'?[X(d.p),Z(d.c)]:[X(d.c),Z(d.p)];return[pw[0],pw[1],d.ax==='x',d.w,d.cost,d.hi.name,FY[d.f],[a,b],[d.lo.name,d.hi.name]]}),
 [X(8.7),Z(17),false,2.8,D2,'Flight Deck',0,['start','Flight Deck'],['Crew Deck','Flight Deck']],[X(35.7),Z(21.2),false,2.8,D2,'Observation Deck',0,['Living Quarters','Flight Deck'],['Living Quarters','Observation Deck']],
 [X(22.3),Z(13.2),false,2.8,D3,'Airlock',0,['start','Cargo Bay'],['Airlock','Crew Deck']],[X(65.7),Z(28),false,2.8,D3,'Cargo Bay',0,['Living Quarters','Cargo Bay'],['Balcony','Cargo Bay']]];
const EXIT=spot('b',...PAD_);
const SITES_={box:BOXES,bench:BENCH,radio:[X(109),Z(37),0,B-30],exit:['Escape Pod',...EXIT],parts:CELL.map(c=>c.slice(0,4)).concat(CELL.map(c=>c.slice(0,4))),home:'the Crew Deck',radioAt:''};
const HOUNDS=[];for(const f in F)for(const r of RL[f]){const z=ZN[f+r.id];HOUNDS.push([z,X(r.x0+2),Z(r.y0+2),FY[f]],[z,X(r.x1-2),Z(r.y1-2),FY[f]],[z,X(r.x1-2),Z(r.y0+2),FY[f]],[z,X(r.x0+2),Z(r.y1-2),FY[f]])}
const DM_=[['g',4,20],['g',16,7],['g',25,25],['g',16,25],['g',31,4],['g',46,8],['g',59,10],['g',47,25],['g',64,4],['g',81,20],['u',6,12],['u',25,8],['u',24,23],['u',36,11],['u',52,7],['u',57,17],['b',5,6],['b',5,22],['b',24,9],['b',32,18],['b',56,15],['b',77,13],['b',57,24],['b',87,13],['b',107,17],['b',94,34]].map(a=>spot(...a));
function room(x,z,y){const px=x+55,py=z+15,f=y<-.6?'b':y>3&&px<=62?'u':'g';return roomIn(f,clamp(px,0,110),clamp(py,0,38))||roomIn('b',px,py)}
let last=RL.g[0];
/* draw only what can be seen: merged pieces carry the rooms they belong to; boards, machines and debris sit in one group per room */
const GR=new Map(),parts=[],near=[],cullV=new THREE.Vector3();let cullT=0,nz=-1,key='',ct=0;
const grpOf=t=>{let g=GR.get(t);if(!g){g=new THREE.Group();g.userData.tag=t;scene.add(g);GR.set(t,g);parts.push([g,t.split(',').map(Number)])}return g};
function cull(){
  ct=performance.now()/1000;for(const[m,h,p]of DRIFT)if(m.visible){m.position.y=h+Math.sin(ct*.5+p)*.35;m.rotation.set(ct*.11+p,ct*.17+p*2,ct*.07)}
  if(--cullT>0)return;cullT=2;
  if(nz!==zObjs.length||!GR.size){if(nz<0){for(const m of scene.children)if(m.userData.tag)parts.push([m,m.userData.tag.split(',').map(Number)]);for(const b of BARS)for(const p of b.planks)if(p.userData.tag)grpOf(p.userData.tag).add(p)}
    nz=zObjs.length;for(const z of zObjs){const o=z.grp;if(!o||o.parent!==scene||(ZB&&o===ZB.grp))continue;const p=o.position;let t='';if(z.debris){const l=[];for(const d of[-1,1]){const h=z.box.hx<z.box.hz,a=tagAt(p.x+55+(h?d:0),p.z+15+(h?0:d),p.y+.5);if(a)l.push(a)}t=[...new Set(l)].join(',')}else t=tagAt(p.x+55,p.z+15,p.y+.5);if(t)grpOf(t).add(o)}key=''}
  const c=camera.getWorldPosition(cullV),x=c.x+55,z=c.z+15;near.length=0;
  ROOMS.forEach((id,i)=>{const f=id[0],r=F[f].rooms[id.slice(1)],lo=f==='b'?-99:f==='g'?-.05:4.75,hi=f==='b'?-.05:f==='g'&&id!=='gbalc'?4.75:99;if(x>r[1]-.6&&x<r[3]+.6&&z>r[2]-.6&&z<r[4]+.6&&c.y>lo-.5&&c.y<hi+.5)near.push(i)});
  const k=near.join()+GATE.on;if(k===key)return;key=k;const all=!near.length,see=new Uint8Array(ROOMS.length);for(const i of near){see[i]=1;for(const j of PV[i])see[j]=1}
  for(const[o,l]of parts)o.visible=(all||l.some(i=>see[i]))&&(o!==GATE.g||GATE.on)}
return{MAP:'shuttle',GRID:[-60,-20,120,50],LV:[B,0,U],X,Z,ROOMS,RL,F,cull,tick,props,blow,low,gate,GATE,AIRD,tag:(top,c)=>top.userData.tag!==undefined?top.userData.tag:tagAt(c.x+55,c.z+15,c.y),get parts(){return parts},start:[X(16),Z(6.5)],WALLBUYS:WALLBUYS_,DEBRIS:DEBRIS_,PERKAT,POWER:POWER_AT,POWERIN:'Engine Room',SITES:SITES_,AMMO,HOUNDS,DM:DM_,SKIP,QUEST,
  doorArea:o=>o.zones[o.zones.length-1],area(){const r=room(P.x,P.z,P.y);if(r)last=r;return last.name},env(){const r=room(P.x,P.z,P.y);if(r)last=r;return'in'}}})():null;
