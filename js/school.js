/* school.js: Mayhem High, the third map [W5]. Three levels, built from the approved floor plan.
   Plan units are meters with the origin at the north-west corner; X()/Z() turn them into world positions.
   SCHOOL holds what other files need (start point, zones, doors, guns, perks, sites); it is null on the other maps. */
const SCHOOL=MAP==='school'?(()=>{
const X=x=>x-60,Z=y=>y-42,U=LOFT,B=BASE,T=WT,TOP=9;            // TOP: ceiling of the second floor
const FY={g:0,u:U,b:B},LV={g:0,u:1,b:2};
const PCH='#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{}~',PVS='$%&()*+./014:?ACDEFMST]|#%&()*+,-./012489:>?@ACDEFIJKMOSTU]^_|#$&(),./012345789:;<?BDEFGHIJKLMNPV[^_|#$%(),./014789:?BCEFHIJKLMNOTU|#$%&)*+,./0123459:?ABCDFGHMNPRSTU[^_|#$%&(*+,-./012345789:?ABCDEFGHIJKLMNOPRSTUVZ[]^_|#$()+/0A]|#$()*./:A]|$%&()-.04BCDEFHIJLMNUa|$),./123BEFIJKLM^_a|#$%&()+,-/123BDEFIKLMN^_ac|#$%&()*+-.124?BCDFGMPSTV[_a|#$%&()*,489?BCDFINPSV|#$%&()-./2349BCDEFKLM^_ac|$%()-./1349CEFIJKLMNT^_ac|%()-.1245LMT^_bci|#$%&(),/0123589:?BDEFHPV^b|%()3489<^bcd|79:;<=|%&)69:;<>|$%&)0459<BFIJb|$%&()01245678:;<=>BEFIJKb|#$%&()+4679;<=>@ACEFGT[]de|%679:=A]|%56789:>|69:;A[]|$79:<A|#$%&()/04BCEFKMOUe|$:def|#$()*+:;=>BDGHPV[]|%&(),-./01489?ACDEFGHIJKLMNOPSTUVXYZ[]_a|#$&(),/012:?BDEFGHIJKLMNOPQRSTUVWX[]^_|#$%(),./014ABCEFGHIJKLMNOPQRSTUVZ[]|#$%&),-.1249:?BCDFGHIJKLMNOPRSTUV[]_|#$%&(),-./012489:?BCDEGHIJKLMNOPRSTUVZ[]^_a|%()/:ABCDEFHIJOPRSTUVZ[]|%&(),4ABCDEFGIJNPSTUV[]|$%&),-.0289BCDEFGHJKLMNTUV[]a|$%&),-289BCDEFGHIKLMNTU[]a|$%&)-.129?BCDEFIJLMNPSTV_a|%&),-.123BCDEFIJKMNV_a|#$%&(),-./123?BCDEFIJKLNPUV^_ac|%&(),.02BCDEFHIJKLMTV|$&)?BCDEFGPQRSTUVXZ[|%()/04ABCDEFGHKMOSTUVXZ[]|CDORSUVWXY|()CDEFGOQSTUWXYZ|#$()/0BCDEFGHKOPQRTUX^|#$&()/23:BCDEFGHIJKNOPRSUV[^_|$&(),?BCDEFGHIJMOPQRSTVWXYZ^_|%)/04ABCDEFGHIKLMNOPQTUWXYZ[]|CQRUVXYZ|BCOPQRSUVWYZ|BQRUVWXZ[]|)BDFGOPRUVWXY[]|%()/:=ABCDEFGHIJOPTVYZ]|#$)*+:;=ABCDEFGHIJPVYZ[|$%()-.12345CFMSTU_bc|$%()-./123BCEFKLMTU^c|,-./12BFIJKLMc|34589^cdghi|.1235M^_abdgi|5:@bcefghi|:?@dfghi|@degh|bcdefhi|bdefg|3bcdeg';   // per room, the rooms that can be seen from inside it (school-map/pvs.js makes this; run it again after moving walls)
// rooms id:[name,x0,y0,x1,y1,kind]; doors [a,b,x,y,width,price] (0 open, -1 smashed wall); wins: where zombies break in
const F=
{g:{rooms:{
  lobby:["Main lobby",48,63,68,84,'start'],
  shall:["South hall",35,58,81,63,'hall'],
  nhall:["North hall",35,23,81,28,'hall'],
  whall:["West hall",35,28,40,58,'hall'],
  ehall:["East hall",76,28,81,58,'hall'],
  court:["Courtyard",40,28,76,58,'out'],
  recep:["Front office",35,63,48,73,'staff'],
  princ:["Principal's office",35,73,48,84,'staff'],
  lib:["Library",68,63,95,84,'cls'],
  music:["Music room",95,63,120,84,'art'],
  gym:["Gymnasium",86,32,120,63,'sport'],
  trophy:["Trophy hall",81,32,86,47,'sport'],
  estair:["Stairs up",81,47,86,63,'stair'],
  boys:["Locker room A",81,23,100,32,'sport'],
  girls:["Locker room B",100,23,120,32,'sport'],
  pool:["Pool hall",81,0,120,23,'pool'],
  cafe:["Cafeteria",48,0,81,23,'food'],
  kitch:["Kitchen",35,0,48,23,'food'],
  shop:["Wood shop",0,0,15,23,'art'],
  artr:["Art room",15,0,29,23,'art'],
  rest:["Restrooms",29,0,35,23,'util'],
  halla:["Northwest hall",0,23,35,28,'hall'],
  hallb:["Southwest hall",0,58,35,63,'hall'],
  c101:["Room 101",0,28,15,43,'cls'],
  c102:["Room 102",15,28,30,43,'cls'],
  c103:["Room 103",0,43,15,58,'cls'],
  c104:["Room 104",15,43,30,58,'cls'],
  nwst:["Stairs up",30,28,35,43,'stair'],
  swst:["Stairs down",30,43,35,58,'stair'],
  aud:["Auditorium",0,63,35,84,'art']},
 doors:[['lobby','shall',58,63,8,0],['lobby','recep',48,68,3,750],['recep','princ',41.5,73,3,0],['shall','court',58,58,4,750],['shall','lib',74,63,3,1000],['shall','hallb',35,60.5,3,1000],['shall','whall',37.5,58,3,1000],['shall','ehall',78.5,58,3,1000],['nhall','court',58,28,4,1000],['nhall','whall',37.5,28,5,0],['nhall','ehall',78.5,28,5,0],['whall','nwst',35,41.9,2,1250],['ehall','estair',81,48.4,2,0],['ehall','trophy',81,44.7,4,1250],['trophy','gym',86,39.5,6,0],['gym','boys',93,32,3,0],['gym','girls',110,32,3,0],['boys','girls',100,27.5,3,0],['nhall','boys',81,25.5,3,1250],['boys','pool',90,23,3,0],['girls','pool',116,23,3,0],['cafe','pool',81,14,3,1500],['nhall','cafe',62,23,5,1250],['cafe','kitch',48,14,3,0],['kitch','rest',35,19.5,2.6,1000],['nhall','halla',35,25.5,3,1250],['halla','rest',32,23,2.4,0],['halla','artr',22,23,3,0],['halla','shop',7.5,23,3,0],['shop','artr',15,6,3,-1],['halla','c101',7.5,28,3,0],['halla','c102',22.5,28,3,0],['c101','c103',5,43,3,-1],['c102','c104',24,43,3,-1],['hallb','c103',7.5,58,3,0],['hallb','c104',22.5,58,3,0],['hallb','swst',31.6,58,3,1250],['hallb','aud',10,63,3,1250],['aud','princ',35,77,3,1000],['lib','music',95,80.5,3,1250],['music','gym',105,63,4,1250]],
 wins:[['lobby',52,84],['lobby',64,84],['princ',41,84],['lib',74,84],['lib',88,84],['music',107,84],['music',120,74],['gym',120,40],['gym',120,56],['girls',120,27.5],['pool',120,6],['pool',93,0],['cafe',56,0],['cafe',74,0],['kitch',43,0],['artr',22,0],['shop',7,0],['shop',0,16],['c101',0,35],['c103',0,51],['hallb',0,60.5],['aud',26,84],['aud',18,84]]},
u:{rooms:{
  shall:["South hall",35,58,81,63,'hall'],
  nhall:["North hall",35,23,81,28,'hall'],
  whall:["West hall",35,28,40,58,'hall'],
  ehall:["East hall",76,28,81,58,'hall'],
  court:["Open to courtyard",40,28,76,58,'void'],
  lounge:["Teachers' lounge",35,63,48,84,'staff'],
  comp:["Computer lab",48,63,68,84,'sci'],
  lib:["Library gallery",68,63,95,84,'cls'],
  libv:["Open to library",72,68,88,78.5,'void'],
  gal:["Gym gallery",81,32,91,47,'sport'],
  gal2:["Bleachers",86,47,91,63,'sport'],
  gymv:["Open to gym",91,32,120,63,'void'],
  estair:["Stairs down",81,47,86,63,'stair'],
  nwst:["Stairs down",30,28,35,43,'stair'],
  jan:["Janitor",30,43,35,58,'util'],
  chem:["Chemistry lab",0,0,17,23,'sci'],
  bio:["Biology lab",17,0,35,23,'sci'],
  det:["Detention room",35,0,48,23,'staff'],
  roof:["Roof terrace",48,0,81,23,'out'],
  halla:["Science hall",0,23,35,28,'hall'],
  hallb:["Southwest hall",0,58,35,63,'hall'],
  c201:["Room 201",0,28,15,43,'cls'],
  c202:["Room 202",15,28,30,43,'cls'],
  c203:["Room 203",0,43,15,58,'cls'],
  c204:["Room 204",15,43,30,58,'cls'],
  balc:["Balcony",25,63,35,84,'art'],
  audv:["Open to auditorium",0,63,25,84,'void'],
  poolv:["Open to pool hall",81,0,120,23,'void'],
  lockr:["Roof (no access)",81,23,120,32,'void'],
  musr:["Roof (no access)",95,63,120,84,'void']},
 doors:[['nhall','whall',37.5,28,5,0],['nhall','ehall',78.5,28,5,0],['shall','whall',37.5,58,5,0],['shall','ehall',78.5,58,5,0],['nwst','halla',32.5,28,3,0],['estair','shall',81,61.5,2.4,0],['ehall','gal',81,44.7,3,1000],['gal','gal2',88.5,47,5,0],['halla','nhall',35,25.5,3,1250],['halla','chem',8.5,23,3,0],['halla','bio',26,23,3,0],['chem','bio',17,7,3,-1],['nhall','det',41.5,23,3,0],['det','roof',48,19.5,3,1500],['nhall','roof',64,23,4,1500],['halla','c201',7.5,28,3,0],['halla','c202',22.5,28,3,0],['c201','c203',5,43,3,-1],['c202','c204',24,43,3,-1],['hallb','c203',7.5,58,3,0],['hallb','c204',22.5,58,3,0],['hallb','jan',32.5,58,2.4,0],['jan','whall',35,55.6,2.4,750],['hallb','shall',35,60.5,3,1000],['hallb','balc',30,63,3,0],['balc','lounge',35,80,2.6,1000],['shall','lounge',41.5,63,3,0],['lounge','comp',48,77,3,0],['shall','comp',58,63,3,0],['shall','lib',74,63,3,1250]],
 wins:[['chem',7,0],['chem',0,12],['bio',26,0],['det',41,0],['roof',55,0],['roof',74,0],['c201',0,35],['c203',0,51],['halla',0,25.5],['hallb',0,60.5],['lounge',41,84],['comp',53,84],['comp',63,84],['lib',76,84],['lib',90,84]]},
b:{rooms:{
  boil:["Boiler room",35,0,60,23,'util'],
  pump:["Pump room",60,0,88,23,'pool'],
  tun:["Maintenance tunnel",35,23,40,63,'hall'],
  swst:["Stairs up",30,43,35,58,'stair'],
  shel:["Bomb shelter",8,43,30,63,'staff'],
  rec:["Records storage",40,43,60,63,'art'],
  crawl:["Crawlspace",30,58,35,63,'hall'],
  steam:["Steam tunnel",60,23,65,63,'hall']},
 doors:[['boil','tun',37.5,23,3,0],['tun','swst',35,44.2,2,0],['swst','shel',30,44.2,2,1000],['shel','crawl',30,60.5,2.6,1000],['crawl','tun',35,60.5,2.6,-1],['tun','rec',40,53,3,1000],['rec','steam',60,53,3,-1],['steam','pump',62.5,23,3,0],['boil','pump',60,12,3,1250]],
 wins:[['boil',50,0],['pump',78,0],['shel',8,56],['shel',19,63],['rec',50,63],['steam',65,40]]}};
/* ---------- lookups ---------- */
const VOIDIN={gymv:'gal',audv:'balc',poolv:0,libv:'lib'},OUTD={court:1,roof:1},EXT={musr:1,lockr:1};      // EXT: roofs nobody can reach; u.court is open air
const roomsOf=f=>Object.entries(F[f].rooms).map(([id,r])=>({id,f,name:r[0],x0:r[1],y0:r[2],x1:r[3],y1:r[4],k:r[5]}));
const RL={g:roomsOf('g'),u:roomsOf('u'),b:roomsOf('b')};
const roomIn=(f,x,y)=>{let best=null;for(const r of RL[f])if(x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1&&(!best||r.id==='libv'))best=r;return best};
const POOL={x0:88,x1:113,y0:5,y1:18},inPool=(x,y)=>x>POOL.x0&&x<POOL.x1&&y>POOL.y0&&y<POOL.y1;
// zones: rooms joined without paying
const ZN={},ZNAME={shall:'start',nhall:'Main Halls',court:'Courtyard',recep:'Front Office',lib:'Library',music:'Music Room',gym:'Gymnasium',cafe:'Cafeteria',shop:'West Classrooms',aud:'Auditorium'},ZNAMEU={chem:'Science Wing',gal:'Gym Gallery',roof:'Roof Terrace'};
{const adj={},ln=(a,b)=>{(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a)};
 for(const f in F){for(const r of RL[f])adj[f+r.id]=adj[f+r.id]||[];for(const[a,b,,,,c]of F[f].doors)if(c<=0)ln(f+a,f+b)}
 for(const[a,b]of[['gnwst','unwst'],['gestair','uestair'],['glib','ulib'],['gswst','bswst'],['gkitch','bboil'],['gpool','bpump']])ln(a,b);
 const fill=(k,n)=>{if(ZN[k])return;ZN[k]=n;adj[k].forEach(m=>fill(m,n))};
 for(const k in ZNAME)fill('g'+k,ZNAME[k]);for(const k in ZNAMEU)fill('u'+k,ZNAMEU[k]);fill('bshel','Bomb Shelter')}
/* ---------- materials ---------- */
const TM=(a,b,c)=>new THREE.MeshToonMaterial({gradientMap:grad,map:tiles(a,b,c)}),tm=(fn,sz=128)=>new THREE.MeshToonMaterial({gradientMap:grad,map:canvasTex(sz,fn)});
const speck=(base,c1,c2,n=300)=>tm(f=>{f.fillStyle=base;f.fillRect(0,0,128,128);for(let i=0;i<n;i++){f.fillStyle=i%2?c1:c2;f.fillRect(Math.random()*128,Math.random()*128,2,2)}});
const planks=(a,b,c,n=8)=>tm(f=>{const h=128/n;for(let i=0;i<n;i++){f.fillStyle=i%2?a:b;f.fillRect(0,i*h,128,h);f.fillStyle=c;f.fillRect(0,i*h,128,1.5);f.fillRect((i*53)%128,i*h,1.5,h)}});
const FL={hall:TM('#e9e4d6','#d6dcd2','#b8b6a6'),cls:TM('#e6ddc8','#dbcfb4','#bfb294'),sci:TM('#dcebe8','#c6dcd9','#9fbab7'),food:TM('#f3e6c8','#e2c9a0','#c2a678'),staff:speck('#5d6d86','#54637b','#677893',420),art:TM('#d9d3cb','#cbc4ba','#aaa298'),
  util:TM('#b9bcbf','#aaadb1','#85888c'),stair:TM('#c9ccd2','#bdc0c7','#94979e'),pool:tm(f=>{f.fillStyle='#dcecef';f.fillRect(0,0,128,128);f.strokeStyle='#9cc0c8';f.lineWidth=1.5;for(let i=0;i<=128;i+=16){f.beginPath();f.moveTo(i,0);f.lineTo(i,128);f.moveTo(0,i);f.lineTo(128,i);f.stroke()}}),
  basin:tm(f=>{f.fillStyle='#7cc3d8';f.fillRect(0,0,128,128);f.strokeStyle='#5aa3ba';f.lineWidth=1.5;for(let i=0;i<=128;i+=16){f.beginPath();f.moveTo(i,0);f.lineTo(i,128);f.moveTo(0,i);f.lineTo(128,i);f.stroke()}}),
  gym:planks('#d9a566','#e2b275','#b98645',12),stage:planks('#9a6a3e','#a87748','#74502d',8),grass:speck('#6f9f56','#649349','#80ae66',700),path:TM('#cfc7b4','#c3baa5','#9f967f'),roof:speck('#8a8f98','#7f848d','#969ba4',500),conc:speck('#84868c','#7a7c82','#909298',420),carpet:speck('#7a2f3c','#6f2835','#883a48',500)};
// wall paint: one picture is 4 m along and 5 m up from the floor
const wallTex=(top,band,line,brick)=>tm(f=>{const y=v=>128-v/5*128;f.fillStyle=top;f.fillRect(0,0,128,128);f.fillStyle=band;f.fillRect(0,y(1.25),128,128);f.fillStyle=line;f.fillRect(0,y(1.34),128,2.5);f.fillRect(0,y(.16),128,5);
  f.strokeStyle='rgba(40,34,50,.13)';f.lineWidth=1;const h=brick?5.12:10.24;for(let r=0;r*h<128;r++){f.beginPath();f.moveTo(0,r*h);f.lineTo(128,r*h);for(let x=(r%2)*(brick?8:12.8);x<128;x+=brick?16:25.6){f.moveTo(x,r*h);f.lineTo(x,r*h+h)}f.stroke()}});
const WS={hall:wallTex('#efe6cf','#2f7f86','#1f5a60'),lobby:wallTex('#f3e6bf','#b23a48','#7d2430'),cls0:wallTex('#f1ead4','#6fa3cf','#3f6f99'),cls1:wallTex('#f3e8cf','#82b366','#557f3f'),cls2:wallTex('#f4e5cd','#e0a24a','#a8702a'),cls3:wallTex('#efe4d8','#b58ac2','#7c5a8a'),
  sci:wallTex('#e2efec','#4fa79a','#2f746a'),sport:wallTex('#f0dcc0','#d9692f','#9a4218',1),food:wallTex('#f8ebc4','#e0b23c','#a87c1c'),staff:wallTex('#e4dcef','#8a74b0','#5d4a80'),art:wallTex('#f3dfe3','#c8637e','#8e3b53'),util:wallTex('#d5d8d6','#8e9698','#646b6d'),
  stair:wallTex('#e6e4da','#7d8894','#555f6a'),pool:wallTex('#e6f2f4','#5fb2cb','#32788f',1),base:wallTex('#8b8a8c','#66666c','#48484e',1),brick:wallTex('#a9604f','#a15848','#7c4236',1),up:wallTex('#efe6cf','#efe6cf','#dccfb0')};
const CLS=['cls0','cls1','cls2','cls3'];
const skinOf=(f,r)=>{if(!r)return null;if(f==='b')return WS.base;if(f==='u'&&(EXT[r.id]))return WS.brick;if(OUTD[r.id])return WS.brick;const id=r.id;
  if(id==='lobby')return WS.lobby;if(/^c\d/.test(id))return WS[CLS[(+id.slice(1)+(f==='u'?1:0))%4]];if(id==='gymv')return WS.sport;if(id==='audv')return WS.art;if(id==='poolv')return WS.pool;if(id==='libv')return WS.cls1;if(id==='lib')return WS.cls1;
  return WS[r.k]||WS.hall};
const floorOf=(f,r)=>{if(f==='b')return FL.conc;const id=r.id;return id==='gym'?FL.gym:id==='court'?FL.grass:id==='roof'?FL.roof:id==='aud'||id==='balc'?FL.carpet:id==='lib'?PLANK:id==='lobby'?FL.hall:id==='trophy'?FL.hall:r.k==='sport'?FL.util:r.k==='start'?FL.hall:FL[r.k]||FL.hall};
const MET=0x5b6470,DKM=0x343a46,WOODC=0xb98350,WOODD=0x8d5f38,CREAM=0xded6c6,GREEN=0x3f7a5f;
const paneM=new THREE.MeshBasicMaterial({color:0x31456f}),glassM=new THREE.MeshBasicMaterial({color:0x9ad7ff,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}),whiteM=new THREE.MeshBasicMaterial({color:0xf4f6f8}),redM=new THREE.MeshBasicMaterial({color:0xc8553d}),orM=new THREE.MeshBasicMaterial({color:0xe07b39});
const matC={},M=c=>typeof c==='number'?(matC[c]||(matC[c]=toon(c))):c;                               // one material per colour keeps the merge small
/* ---------- signs: all words share a few pictures ---------- */
let atl=null;
function label(txt,bg,fg,w,h,x,y,z,ry,rx=0){
  if(!atl||atl.n===64){const d=[],t=drawnTex(1024,1024,g=>{for(const f of d)f(g)});t.d=d;atl={n:0,t,k:{},m:new THREE.MeshBasicMaterial({map:t})}}
  const key=txt+bg+fg;let i=atl.k[key];
  if(i===undefined){i=atl.k[key]=atl.n++;const cx=(i%4)*256,cy=(i>>2)*64;const one=g=>{g.fillStyle=bg;g.fillRect(cx,cy,256,64);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let px=40;do{g.font='bold '+px+'px Fredoka, system-ui, sans-serif';px-=2}while(g.measureText(txt).width>236&&px>10);g.fillText(txt,cx+128,cy+34)};atl.t.d.push(one);one(atl.t.ctx);atl.t.needsUpdate=true}
  const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,((i%4)*256+2+uv.getX(k)*252)/1024,1-((i>>2)*64+2+(1-uv.getY(k))*60)/1024);
  const m=new THREE.Mesh(geo,atl.m);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');scene.add(m);return m}
const flat=(mat,w,h,x,y,z,ry=0,rx=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');scene.add(m);return m};
/* ---------- which room a piece belongs to: only rooms that can be seen from where you stand are drawn (list PVS, made with a ray test) ---------- */
const RID={},ROOMS=[];for(const f of['g','u','b'])for(const r of RL[f]){RID[f+r.id]=ROOMS.length;ROOMS.push(f+r.id)}
const tagAt=(px,py,y)=>{if(px<-.4||py<-.4||px>120.4||py>84.4)return'';const f=y<-.02&&!inPool(px,py)?'b':y<4.7?'g':'u',r=roomIn(f,px,py);return r?RID[f+r.id]+'':''};
const wtag=(m,f,a,b)=>{const t=[a,b].filter(Boolean).map(r=>RID[f+r.id]);m.userData.tag=t.length?t.join(','):undefined;return m};
/* ---------- walls ---------- */
const DOOR=[],GLASS=[];                                        // GLASS: panes, joined into one mesh at the end
function skin(mat,ax,c,s,p0,p1,y0,y1,fy){                       // paint on one face of a wall piece. s: which side
  const w=p1-p0,h=y1-y0;if(w<.02||h<.02)return{userData:{}};const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv,flip=(ax==='x')===(s>0);
  for(let i=0;i<4;i++){const u=uv.getX(i);uv.setXY(i,(p0+(flip?u:1-u)*w)/4,(y0-fy+uv.getY(i)*h)/5)}
  const m=new THREE.Mesh(g,mat),o=c+s*(T/2+.006);if(ax==='x'){m.position.set((p0+p1)/2,(y0+y1)/2,o);m.rotation.y=s>0?0:Math.PI}else{m.position.set(o,(y0+y1)/2,(p0+p1)/2);m.rotation.y=s>0?Math.PI/2:-Math.PI/2}scene.add(m);return m}
// ax 'x': wall runs along x at z=c. op: openings [p0,p1,y0,y1]
function wallRun(ax,c,p0,p1,y0,y1,fy,op,mA,mB,f,A,Bm){
  const piece=(a,b,lo,hi)=>{if(b-a<.03||hi-lo<.03)return;wtag(ax==='x'?addBox((a+b)/2,c,b-a,hi-lo,T,M(CREAM),lo):addBox(c,(a+b)/2,T,hi-lo,b-a,M(CREAM),lo),f,A,Bm);if(mA)wtag(skin(mA,ax,c,-1,a,b,lo,hi,fy),f,A);if(mB)wtag(skin(mB,ax,c,1,a,b,lo,hi,fy),f,Bm)};
  op=op.slice().sort((a,b)=>a[0]-b[0]);let p=p0;for(const o of op){piece(p,o[0],y0,y1);piece(o[0],o[1],y0,o[2]);piece(o[0],o[1],o[3],y1);p=o[1]}piece(p,p1,y0,y1)}
const railPair={'audv|balc':1,'gal|gymv':1,'gal2|gymv':1,'lib|libv':1};
const courtWin=(p,lo,hi,op)=>{for(let q=lo+2.6;q<hi-2;q+=4)if(!op.some(o=>q+1.6>o[0]-.5&&q-1.6<o[1]+.5))p.push(q)};
for(const f of['g','u','b']){
  const R=RL[f],D=F[f],y0=FY[f],y1=f==='g'?U:f==='u'?TOP:-.03,XT=f==='u'?{court:1,...EXT}:{};
  for(const ax of['x','z']){
    const A=ax==='x'?['x0','x1','y0','y1']:['y0','y1','x0','x1'],lines=[...new Set(R.flatMap(r=>[r[A[2]],r[A[3]]]))];
    for(const c of lines){
      const cutp=[...new Set(R.filter(r=>r[A[2]]===c||r[A[3]]===c).flatMap(r=>[r[A[0]],r[A[1]]]))].sort((a,b)=>a-b),segs=[];
      for(let i=0;i+1<cutp.length;i++){const a=cutp[i],b=cutp[i+1],m=(a+b)/2,has=e=>R.filter(r=>r[A[e]]===c&&r[A[0]]<=m&&r[A[1]]>=m);
        let lo=has(3)[0],hi=has(2)[0];if(f==='u'){if(!lo&&hi&&hi.id==='libv')lo=R.find(r=>r.id==='lib');if(!hi&&lo&&lo.id==='libv')hi=R.find(r=>r.id==='lib')}
        if(!lo&&!hi)continue;const inn=r=>r&&!XT[r.id],k=railPair[[lo&&lo.id,hi&&hi.id].sort().join('|')]?'r':inn(lo)||inn(hi)?'w':'';if(!k)continue;
        const s=segs[segs.length-1];if(s&&s.b===a&&s.k===k&&s.lo===lo&&s.hi===hi)s.b=b;else segs.push({a,b,k,lo,hi})}
      const cw=ax==='x'?Z(c):X(c),W=ax==='x'?X:Z;
      for(const s of segs){
        if(s.k==='r'){railGap(f,ax,c,s.a,s.b,y0);continue}
        const op=[],bar=[],lid=s.lo&&s.lo.id,hid=s.hi&&s.hi.id,out=(s.lo&&OUTD[lid])||(s.hi&&OUTD[hid]);
        for(const d of D.doors){const dc=ax==='x'?d[3]:d[2],dp=ax==='x'?d[2]:d[3];if(dc!==c||dp<s.a||dp>s.b||!((d[0]===lid&&d[1]===hid)||(d[0]===hid&&d[1]===lid)))continue;
          const w=d[4],top=y0+(w>=5?4.2:DH);op.push([W(dp-w/2),W(dp+w/2),y0,top]);DOOR.push({f,ax,c,p:dp,w,top,lo:s.lo,hi:s.hi,cost:d[5]})}
        if(f==='u'&&ax==='x'&&(lid==='court'||hid==='court'))for(const p of[50,68])if(p>s.a&&p<s.b){op.push([W(p-1.8),W(p+1.8),y0,y0+DH]);DOOR.push({f,ax,c,p,w:3.6,top:y0+DH,lo:s.lo,hi:s.hi,cost:-2})}
        for(const w of D.wins){const wc=ax==='x'?w[2]:w[1],wp=ax==='x'?w[1]:w[2];if(wc!==c||wp<=s.a||wp>=s.b||(w[0]!==lid&&w[0]!==hid))continue;
          op.push([W(wp)-.85,W(wp)+.85,y0+.4,y0+2.5]);bar.push({p:W(wp),fy:y0,zone:ZN[f+w[0]],out:w[0]===lid?1:-1,room:w[0]})}
        if((lid==='court'||hid==='court')&&f!=='b'){const ps=[];courtWin(ps,W(s.a),W(s.b),op);for(const p of ps){op.push([p-1.2,p+1.2,y0+1.1,y0+3.1]);GLASS.push([ax,cw,p,y0+2.1,2.4,2]);
            for(const[q,h,w2,h2]of[[p,y0+1.1,2.6,.1],[p,y0+3.1,2.6,.1],[p,y0+2.1,.08,2]])ax==='x'?deco(q,h,cw,w2,h2,T+.12,M(0xf4efe2),false,false):deco(cw,h,q,T+.12,h2,w2,M(0xf4efe2),false,false);boxes.push({x:ax==='x'?p:cw,z:ax==='x'?cw:p,hx:ax==='x'?1.2:.06,hz:ax==='x'?.06:1.2,y0:y0+1.1,y1:y0+3.1,glass:true})}}
        if(f==='b'&&lid==='pump'&&!s.hi&&c===88)op.push([Z(8.5),Z(13.5),B,-.45]);
        const roofOnly=f==='u'&&((lid==='roof'&&!s.hi)||(hid==='roof'&&!s.lo));
        let a=W(s.a),b=W(s.b);if(ax==='x'){if(s===segs[0]||segs[segs.indexOf(s)-1].b!==s.a||segs[segs.indexOf(s)-1].k==='r')a-=T/2;const n=segs[segs.indexOf(s)+1];if(!n||n.a!==s.b||n.k==='r')b+=T/2}
        wallRun(ax,cw,a,b,y0,roofOnly?y0+3.1:y1,y0,op,skinOf(f,s.lo),f==='b'&&lid==='pump'&&!s.hi&&c===88?FL.basin:skinOf(f,s.hi),f,s.lo,s.hi||(f==='b'&&c===88&&lid==='pump'?0:s.hi));
        for(const w of bar){const n=scene.children.length;makeBarrier(ax,cw,T,w);for(const m of scene.children.slice(n))m.userData.tag=RID[f+w.room]+''}
        // dark window panes on outside walls
        if(f!=='b'&&(!s.lo||!s.hi)&&!roofOnly){const r=s.lo||s.hi,sd=s.lo?-1:1;if(!/^(rest|shop|kitch|gymv|audv|aud|poolv|gym)$/.test(r.id))for(let q=W(s.a)+2.2;q<W(s.b)-1.8;q+=3.6)if(!op.some(o=>q+1.4>o[0]&&q-1.4<o[1]))fakeWin(ax,cw,sd,q,y0+2.2,2.2,1.7)}
      }}}}
function fakeWin(ax,c,s,p,y,w,h){const o=c+s*(T/2+.03),ry=ax==='x'?(s>0?0:Math.PI):(s>0?Math.PI/2:-Math.PI/2);flat(paneM,w,h,ax==='x'?p:o,y,ax==='x'?o:p,ry);
  const fr=(dp,dy,ww,hh)=>ax==='x'?deco(p+dp,y+dy,o,ww,hh,.1,M(0xf4efe2),false,false):deco(o,y+dy,p+dp,.1,hh,ww,M(0xf4efe2),false,false);fr(0,h/2,w+.16,.1);fr(0,-h/2,w+.16,.1);fr(-w/2,0,.1,h);fr(w/2,0,.1,h);fr(0,0,.07,h);fr(0,0,w,.07)}
function railBox(x,z,w,d,y0,ch=1.1){boxes.push({x,z,hx:w/2,hz:d/2,y0,y1:y0+ch,see:true});const al=w>=d,L=al?w:d;for(const h of[1.05,.55])deco(x,y0+h,z,al?w:.08,.08,al?.08:d,M(h>1?0xc8553d:0x8f99a6),true,false);for(let t=-L/2;t<=L/2+.01;t+=1.5)deco(al?x+t:x,y0+.55,al?z:z+t,.08,1.1,.08,M(0x8f99a6),false,false)}
function railGap(f,ax,c,a,b,y0){const gap=ax==='z'?(c===91?55:c===25?73:null):null,sg=gap&&gap>a&&gap<b?[[a,gap-1.8],[gap+1.8,b]]:[[a,b]];for(const[p,q]of sg)ax==='x'?railBox(X((p+q)/2),Z(c),q-p,.15,y0):railBox(X(c),Z((p+q)/2),.15,q-p,y0)}
/* ---------- floors ---------- */
function floorRect(x0,y0,x1,y1,y,lv,mat,th,holes=[]){let rs=[[x0,y0,x1,y1]];
  for(const[a,b,c,d]of holes){const n=[];for(const[p,q,r,s]of rs){if(c<=p||a>=r||d<=q||b>=s){n.push([p,q,r,s]);continue}if(b>q)n.push([p,q,r,b]);if(d<s)n.push([p,d,r,s]);const u=Math.max(q,b),v=Math.min(s,d);if(a>p)n.push([p,u,a,v]);if(c<r)n.push([c,u,r,v])}rs=n}
  for(const[p,q,r,s]of rs)slab(X(p),X(r),Z(q),Z(s),y,lv,mat,th);return rs}
const HG=[[35.3,6,38.7,16],[30,43,35,55],[88,5,113,18],[30,28,35,41]],HU=[[90.5,66,93.7,76],[72,68,88,78.5],[30,31,35,43],[81,47,86,60]];
for(const r of RL.g){const h=r.id==='court'?[[52,28,64,58],[42,37,74,49]]:HG;for(const[a,b,c,d]of floorRect(r.x0,r.y0,r.x1,r.y1,0,0,floorOf('g',r),0,h))if(r.y1<=63&&r.x0<88)ceilRect(X(a),X(c),Z(b),Z(d),-.06,0x4a4a50)}
for(const[a,b,c,d]of[[52,28,64,58],[42,37,52,49],[64,37,74,49]]){slab(X(a),X(c),Z(b),Z(d),0,0,FL.path);ceilRect(X(a),X(c),Z(b),Z(d),-.06,0x4a4a50)}
const ceilG=tm(f=>{f.fillStyle='#d8d6cf';f.fillRect(0,0,128,128);f.strokeStyle='#a9a69d';f.lineWidth=2;for(let i=0;i<=128;i+=32){f.beginPath();f.moveTo(i,0);f.lineTo(i,128);f.moveTo(0,i);f.lineTo(128,i);f.stroke()}for(let i=0;i<120;i++){f.fillStyle='#bfbcb3';f.fillRect(Math.random()*128,Math.random()*128,1.5,1.5)}});
function ceil(a,b,c,d,y,mat=ceilG){const g=new THREE.PlaneGeometry(c-a,d-b),uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*(c-a)/4,uv.getY(i)*(d-b)/4);const m=new THREE.Mesh(g,mat);m.rotation.x=Math.PI/2;m.position.set(X((a+c)/2),y,Z((b+d)/2));if(y<U){const t=RL.g.filter(r=>r.x0<c-.1&&r.x1>a+.1&&r.y0<d-.1&&r.y1>b+.1).map(r=>RID['g'+r.id]);if(t.length)m.userData.tag=t.join(',')}scene.add(m);shootables.push(m)}
const CV=M(0x565b66);
for(const r of RL.u){if(r.k==='void'){if(VOIDIN[r.id]!==undefined)ceil(r.x0,r.y0,r.x1,r.y1,TOP-.05,CV);else if(r.id!=='court'){ceil(r.x0,r.y0,r.x1,r.y1,U-.42);deco(X((r.x0+r.x1)/2),U-.2,Z((r.y0+r.y1)/2),r.x1-r.x0,.4,r.y1-r.y0,M(0x6b707a))}continue}
  for(const[a,b,c,d]of floorRect(r.x0,r.y0,r.x1,r.y1,U,1,floorOf('u',r),.4,HU))ceil(a,b,c,d,U-.42);if(r.id!=='roof')ceil(r.x0,r.y0,r.x1,r.y1,TOP-.05,r.id==='lib'||r.id==='gal'||r.id==='gal2'||r.id==='balc'?CV:ceilG)}
for(const r of RL.b)floorRect(r.x0,r.y0,r.x1,r.y1,B,2,FL.conc,0,[[83,8.5,88,13.5]]);
/* ---------- stairs ---------- */
const st=(x0,x1,y0,y1,low,a,b,lA,lB)=>ramp(X(x0),X(x1),Z(y0),Z(y1),'z',Z(low),a,b,lA,lB);
st(30.3,34.7,31,41,41,0,U,0,1);st(81.3,85.7,50,60,50,0,U,0,1);st(90.5,93.7,66,76,76,0,U,0,1);st(30.3,34.7,45,55,45,B,0,2,0);st(35.3,38.7,6,16,6,B,0,2,0);
const under=(x0,x1,y0,y1,low,a,b,sides)=>{for(let y=y0;y<y1;y++){const k=Math.abs(y+.5-low)/(y1-y0),h=(b-a)*(k-.5/(y1-y0));for(const s of sides)addBox(X(s),Z(y+.5),.16,Math.min(b-a-.05,(b-a)*(k+.5/(y1-y0))+.7),1,M(0xb4b7bd),a)}
  const hi=low===y0?y1:y0;addBox(X((x0+x1)/2),Z(hi+(hi===y1?.08:-.08)),x1-x0,b-a-.45,.16,M(0xb4b7bd),a)};
under(90.5,93.7,66,76,76,0,U,[90.42,93.78]);under(35.3,38.7,6,16,6,B,0,[38.78]);under(81.3,85.7,50,60,50,0,U,[]);under(30.3,34.7,31,41,41,0,U,[]);under(30.3,34.7,45,55,45,B,0,[]);
// stair rails: on the open sides of the holes and along the slope
railBox(X(90.42),Z(71),.15,10,U);railBox(X(93.78),Z(71),.15,10,U);railBox(X(92.1),Z(76.05),3.5,.15,U);
railBox(X(38.78),Z(11),.15,10,0,1.6);railBox(X(37),Z(5.95),3.6,.15,0,1.6);
for(const x of[90.42,93.78]){const m=deco(X(x),U/2+1,Z(71),.09,.09,Math.hypot(10,U),M(0xc8553d),false,false);m.rotation.x=Math.atan2(U,10);boxes.push({x:X(x),z:Z(71),hx:.08,hz:5,y0:0,y1:U+1,see:true})}
/* ---------- empty pool ---------- */
{SLABS.push({x0:X(88),x1:X(92),z0:Z(5),z1:Z(18),y:-3,lv:2});RAMPS.push({x0:X(92),x1:X(110),z0:Z(5),z1:Z(18),axis:'x',lowAt:X(92),hi:X(110),y0:-3,y1:-1.2,lvA:2,lvB:2,under:1e9});
 const fl=(x0,x1,ya,yb)=>{const L=Math.hypot(x1-x0,yb-ya),g=new THREE.PlaneGeometry(L,13),uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*L/4,uv.getY(i)*13/4);const h=new THREE.Group(),m=new THREE.Mesh(g,FL.basin);m.rotation.x=-Math.PI/2;h.add(m);h.rotation.z=Math.atan2(yb-ya,x1-x0);h.position.set(X((x0+x1)/2),(ya+yb)/2,Z(11.5));scene.add(h);shootables.push(m)};
 fl(88,92,-3,-3);fl(92,110,-3,-1.2);
 ramp(X(110),X(113),Z(5),Z(18),'x',X(110),-1.2,0,2,0);   // steps over the full width: no sides to get stuck under
 for(const y of[4.9,18.1])railBox(X(100.5),Z(y),25,.15,0);railBox(X(87.9),Z(11.5),.15,13.2,0);   // rails round the pool except at the steps: a crowd passing by no longer slips in and walks in circles
 const wl=(x0,y0,x1,y1,lo=-3.4,hi=-.02)=>addBox(X((x0+x1)/2),Z((y0+y1)/2),x1-x0,hi-lo,y1-y0,FL.basin,lo);
 wl(88,3.5,114.5,5);wl(88,18,114.5,19.5);wl(113,5,114.5,8);wl(113,12,114.5,18);wl(113,8,114.5,12);   // thick, so nobody who falls in is pushed out behind them
 for(const[x0,y0,x1,y1]of[[87.4,4.4,113.6,4.98],[87.4,18.02,113.6,18.6],[87.4,4.98,87.98,18.02],[113.02,4.98,113.6,18.02]])deco(X((x0+x1)/2),.015,Z((y0+y1)/2),x1-x0,.03,y1-y0,M(0xf0ead9),false,false);
 for(const y of[8.25,11.5,14.75])for(const[x0,x1,ya,yb]of[[88.5,92,-3,-3],[92,109,-3,-1.3]]){const L=Math.hypot(x1-x0,yb-ya),m=deco(X((x0+x1)/2),(ya+yb)/2+.012,Z(y),L,.012,.28,M(0x24436b),false,false);m.rotation.z=Math.atan2(yb-ya,x1-x0)}
 // the broken way down to the pump room
 ramp(X(83),X(88),Z(8.5),Z(13.5),'x',X(83),B,-3,2,2);for(const y of[8.42,13.58])for(let x=83;x<88;x++)addBox(X(x+.5),Z(y),1,(x-82)*.3+.7,.16,M(0x7a7a80),B);
 for(let i=0;i<9;i++){const s=.25+(i*37%10)/25,m=deco(X(86.6+(i*7%30)/10),-3+(i%3)*.05+s/2-.35*Math.max(0,1-(i*7%30)/14),Z(i%2?8.9+(i%4)*.12:13.1-(i%3)*.15),s*1.4,s,s,M(i%2?0x8fb9c6:0x9a9aa0),false);m.rotation.set(i,.4*i,.3*i)}
 label('DEEP 3 m','#1f4f6b','#ffffff',1.6,.4,X(88.02),-1.2,Z(6.6),Math.PI/2);label('SHALLOW 1.2 m','#1f4f6b','#ffffff',1.5,.36,X(105),-.6,Z(5.02),0)}
/* ---------- furniture. Plan coordinates; anything that would block a doorway, a window, a machine or a stair is left out ---------- */
const KEEP=[],SKIP=[];
for(const d of DOOR){const h=d.w/2+.2,r=d.w>=5?1.2:2;KEEP.push(d.ax==='x'?[d.f,d.p-h,d.c-r,d.p+h,d.c+r]:[d.f,d.c-r,d.p-h,d.c+r,d.p+h])}
for(const f in F)for(const[r,x,y]of F[f].wins){const q=F[f].rooms[r],v=x===q[1]||x===q[3];KEEP.push(v?[f,x-3.2,y-1.6,x+3.2,y+1.6]:[f,x-1.6,y-3.2,x+1.6,y+3.2])}
KEEP.push(['g',35,3,39,17.6],['g',30,41,35,45],['g',81,47,86,51.5],['g',90,75.8,94.2,78.6],['u',90,63,94.2,66.5],['u',30,28,35,31.5],['u',81,59.5,86,63],['b',35,3,39.4,7],['b',30,43,35,46],['b',81,8,88,14],['g',48.5,72,67.5,78.2],['g',113,7,116,13],['u',61,3.5,68,10.5]);
const TOK=[];                                                    // spots of guns, perks and other machines
const clear=(f,a,b,c,d)=>!KEEP.some(k=>k[0]===f&&a<k[3]&&c>k[1]&&b<k[4]&&d>k[2]);
const ok=(f,a,b,c,d,n)=>clear(f,a,b,c,d)||(SKIP.push([n,f,a,b]),false);
const bx=(f,a,b,c,d,h,col,yo=0,n='')=>ok(f,a,b,c,d,n)&&!!addBox(X((a+c)/2),Z((b+d)/2),c-a,h,d-b,M(col),FY[f]+yo);
const dc=(f,x,h,y,w,hh,d,col,edge=false)=>deco(X(x),FY[f]+h,Z(y),w,hh,d,M(col),false,edge);
const cyl=(f,x,h,y,r0,r1,hh,col,o=.05,n=14)=>{const g=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,hh,n),M(col)),m=o?outlined(g,o):g;m.position.set(X(x),FY[f]+h,Z(y));scene.add(m);return m};
const ball=(f,x,h,y,r,col,o=.05)=>{const g=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),M(col)),m=o?outlined(g,o):g;m.position.set(X(x),FY[f]+h,Z(y));scene.add(m);return m};
const lab=(f,t,bg,fg,w,h,x,y,z,ry)=>label(t,bg,fg,w,h,X(x),FY[f]+y,Z(z),ry);
const RYv={n:0,s:Math.PI,w:Math.PI/2,e:-Math.PI/2};               // which wall a thing hangs on -> the way it faces
const onW=(f,r,s,p,off=.31)=>{const q=F[f].rooms[r];return s==='n'?[p,q[2]+off]:s==='s'?[p,q[4]-off]:s==='w'?[q[1]+off,p]:[q[3]-off,p]};
function sign(f,r,s,p,t,bg,fg,w,h,y){const[a,b]=onW(f,r,s,p,.33);lab(f,t,bg,fg,w,h,a,y,b,RYv[s])}
const tube=(f,x,y,top,ax=true,dim=0)=>{dc(f,x,top-.1,y,ax?1.7:.4,.12,ax?.4:1.7,0xdfe3e6);const m=new THREE.Mesh(new THREE.BoxGeometry(ax?1.5:.2,.06,ax?.2:1.5),dim?dimBulbM:bulbM);m.position.set(X(x),FY[f]+top-.19,Z(y));scene.add(m)};
/* lockers along a wall: one solid block with drawn doors */
const lockT=c=>tm(g=>{g.fillStyle=c;g.fillRect(0,0,128,128);g.strokeStyle='rgba(20,24,40,.6)';g.lineWidth=2.5;for(let x=0;x<128;x+=32){g.strokeRect(x,0,32,128);g.lineWidth=1.6;for(let i=0;i<4;i++){g.beginPath();g.moveTo(x+8,14+i*6);g.lineTo(x+24,14+i*6);g.stroke()}g.fillStyle='rgba(20,24,40,.65)';g.fillRect(x+24,58,4,12);g.lineWidth=2.5}});
const LOCK={r:lockT('#c2533f'),b:lockT('#4a7fb0'),g:lockT('#5d9166'),y:lockT('#d9a441')};
function lockers(f,r,s,p0,p1,c='b'){const q=F[f].rooms[r],D=.5;for(let p=p0;p+1.6<=p1+.01;p+=1.6){const e=p+1.6,[a,b,x,y]=s==='n'?[p,q[2]+.3,e,q[2]+.3+D]:s==='s'?[p,q[4]-.3-D,e,q[4]-.3]:s==='w'?[q[1]+.3,p,q[1]+.3+D,e]:[q[3]-.3-D,p,q[3]-.3,e];
  if(!clear(f,a,b,x,y)||TOK.some(t=>t[0]===f&&t[1]>a-1.1&&t[1]<x+1.1&&t[2]>b-1.1&&t[2]<y+1.1))continue;addBox(X((a+x)/2),Z((b+y)/2),x-a,1.95,y-b,M(0x59606e),FY[f]);
  const ry=RYv[s],off=D/2+.012,cx=(a+x)/2+Math.sin(ry)*off,cy=(b+y)/2+Math.cos(ry)*off;flat(LOCK[c],1.58,1.85,X(cx),FY[f]+1.0,Z(cy),ry)}}
function desk(f,x,y,s=1){if(!ok(f,x-.6,y-.4,x+.6,y+.9,'desk'))return;dc(f,x,.74,y,1.15,.07,.62,WOODC,true);for(const a of[-.5,.5])dc(f,x+a,.36,y,.07,.72,.5,MET);boxes.push({x:X(x),z:Z(y),hx:.57,hz:.31,y0:FY[f],y1:FY[f]+.78,see:true});
  dc(f,x,.45,y+s*.62,.46,.06,.42,0x3f7fb3);dc(f,x,.75,y+s*.82,.46,.5,.05,0x3f7fb3);solidBack(X(x),Z(y+s*.62),.46,.42,FY[f],.48);solidBack(X(x),Z(y+s*.82),.46,.05,FY[f],1.15);dc(f,x,.22,y+s*.62,.07,.44,.07,MET);if((x*7+y*3|0)%3===0)dc(f,x-.2,.8,y,.3,.04,.22,[0xc8553d,0x3f7a5f,0xe0b23c][(x|0)%3])}
const boardM=tm(f=>{f.fillStyle='#2f5d4a';f.fillRect(0,0,128,128);f.strokeStyle='rgba(240,245,235,.55)';f.lineWidth=2;f.beginPath();for(let i=0;i<5;i++){f.moveTo(10,20+i*20);for(let x=14;x<60+(i*17)%50;x+=7)f.lineTo(x,20+i*20+(x%3)*3-3)}f.stroke();f.strokeRect(88,60,28,26)});
function board(f,r,s,p,t,w=5){const[a,b]=onW(f,r,s,p,.36),ry=RYv[s];flat(boardM,w,1.4,X(a),FY[f]+1.75,Z(b),ry);const v=s==='n'||s==='s';dc(f,a,1.0,b,v?w+.2:.16,.08,v?.16:w+.2,WOODD);dc(f,a,2.48,b,v?w+.2:.12,.08,v?.12:w+.2,WOODD);if(t)lab(f,t,'#2f5d4a','#f4f1de',2.6,.55,a+Math.sin(ry)*.02,2.0,b+Math.cos(ry)*.02,ry)}
function teacher(f,x,y){if(!bx(f,x-.9,y-.4,x+.9,y+.4,.8,WOODD,0,'teacher'))return;dc(f,x,.83,y,1.95,.06,.95,WOODC,true);ball(f,x-.6,1.02,y,.15,0x4a90c2);dc(f,x+.4,.92,y,.4,.12,.3,0xc8553d)}
function shelf(f,a,b,c,d,h=2.2){if(!ok(f,a,b,c,d,'shelf'))return;const w=c-a,l=d-b,al=w>=l;addBox(X((a+c)/2),Z((b+d)/2),w,h,l,M(WOODD),FY[f]);for(const s of[-1,1])flat(bookM[(a+b+s|0)&1],al?w-.1:l-.1,h-.15,X((a+c)/2+(al?0:s*(w/2+.012))),FY[f]+h/2,Z((b+d)/2+(al?s*(l/2+.012):0)),al?(s>0?0:Math.PI):s*Math.PI/2)}
const bookM=[0,1].map(k=>tm(f=>{f.fillStyle='#5c3d24';f.fillRect(0,0,256,256);const cs=['#b5483a','#3f7fb3','#e0b23c','#4f8a5b','#7a5a9c','#e6dcc4','#c97b3d'];for(let r=0;r<4;r++){let x=6;while(x<246){const w=8+((x*13+r*7+k*5)%10),h=36+((x*7+r*11)%16);f.fillStyle=cs[(x*3+r+k)%7];f.fillRect(x,r*64+60-h,w,h);f.strokeStyle='rgba(20,20,30,.5)';f.strokeRect(x,r*64+60-h,w,h);x+=w+1;if((x+r*31)%47<4)x+=14}f.fillStyle='#8d5f38';f.fillRect(0,r*64+60,256,5)}},256));
function ltable(f,a,b,c,d,col=WOODC,h=.78,top=.08){if(!ok(f,a,b,c,d,'table'))return false;const x=(a+c)/2,y=(b+d)/2,w=c-a,l=d-b;dc(f,x,h-top/2,y,w,top,l,col,true);for(const i of[-1,1])for(const j of[-1,1])dc(f,x+i*(w/2-.12),(h-top)/2,y+j*(l/2-.12),.09,h-top,.09,MET);boxes.push({x:X(x),z:Z(y),hx:w/2,hz:l/2,y0:FY[f],y1:FY[f]+h,see:true});return true}
function pew(f,x,y,ax,col=WOODC){const[w,d]=ax?[2.2,.55]:[.55,2.2];bx(f,x-w/2,y-d/2,x+w/2,y+d/2,.46,col,0,'bench')}
function tree(f,x,y,s=1){cyl(f,x,.22,y,1.5*s,1.6*s,.45,0xb8ad98,.03,18);cyl(f,x,.46,y,1.32*s,1.32*s,.04,0x5c4033,0,18);collider(X(x),Z(y),2.6*s,.46,2.6*s,FY[f]);cyl(f,x,1.6*s,y,.13*s,.22*s,2.6*s,0x7a5a3c,.08,8);collider(X(x),Z(y),.4,3,.4,FY[f]);
  for(const[a,h,b,r]of[[0,3.6,0,1.15],[.7,3.1,.3,.8],[-.65,3.2,-.35,.85],[.1,4.3,-.2,.75]])ball(f,x+a*s,h*s,y+b*s,r*s,[0x5f9a58,0x4f8a4c,0x74ab64][(a*10&1)+(b>0?1:0)],.04)}
/* ---------- where the guns, perks and machines hang: [plan x, plan y, wall] ---------- */
const at=(f,r,s,p,off)=>{const[a,b]=onW(f,r,s,p,off);TOK.push([f,a,b]);return[X(a),Z(b),RYv[s],FY[f]]};
const gunAt=(i,f,r,s,p)=>({i,at:at(f,r,s,p,.34)}),perk=(f,r,s,p)=>at(f,r,s,p,.72),boxAt=(f,r,s,p,n)=>{const a=at(f,r,s,p,.85);return[ZN[f+r],a[0],a[1],a[2],a[3],n]};
const GUNS=[gunAt(0,'g','lobby','w',80),gunAt(10,'g','shall','n',51.5),gunAt(4,'g','nhall','s',47),gunAt(2,'g','halla','s',28),gunAt(8,'g','girls','n',104),gunAt(9,'g','lib','s',71),gunAt(3,'u','lounge','n',46.3),gunAt(1,'u','bio','n',32.5),gunAt(2,'u','gal','w',35),gunAt(4,'u','roof','s',78.5),gunAt(3,'b','boil','s',56),gunAt(8,'b','rec','n',57)];
const PERKAT={quick:perk('g','cafe','n',78),shield:perk('g','pool','w',20),scav:perk('g','shop','s',2.2),wind:perk('g','aud','s',31.5),rapid:perk('u','det','s',37),feet:perk('u','balc','s',27.5),pockets:perk('b','pump','s',66.5),tough:perk('b','shel','n',12)};
const BOXES=[boxAt('g','gym','s',116.5,'the gymnasium'),boxAt('g','artr','s',18.3,'the art room'),boxAt('u','c203','s',12.5,'Room 203'),boxAt('u','lib','w',65.2,'the library'),boxAt('u','roof','w',3,'the roof'),boxAt('b','pump','s',85,'the pump room')];
const POWER_AT=[X(45.5),Z(22.55),Math.PI,FY.b],BENCH=at('b','shel','e',52,.8),RADIO=at('g','princ','w',80.5,.7),AMMO=at('g','gym','n',99,1);
for(const t of TOK)KEEP.push([t[0],t[1]-1.5,t[2]-1.5,t[1]+1.5,t[2]+1.5]);
/* ---------- doors: frames, room names, smashed walls ---------- */
const SHORT={shall:'SOUTH HALL',nhall:'NORTH HALL',whall:'WEST HALL',ehall:'EAST HALL',halla:'WEST WING',hallb:'WEST WING',swst:'BASEMENT',estair:'STAIRS',nwst:'STAIRS',lobby:'MAIN LOBBY',boys:'LOCKER ROOM A',girls:'LOCKER ROOM B',rest:'RESTROOMS',gal2:'BLEACHERS',gal:'GYM BALCONY',lib:'LIBRARY',tun:'TUNNEL',steam:'STEAM TUNNEL',swstu:'STAIRS UP',roof:'ROOF'};
const nameOf=r=>SHORT[r.id]||r.name.toUpperCase();
for(const d of DOOR){const y0=FY[d.f],hh=d.top-y0,cw=d.ax==='x'?Z(d.c):X(d.c),pw=d.ax==='x'?X(d.p):Z(d.p),smash=d.cost===-1;
  const put=(p,h,w,hgt,col,th=T+.1)=>d.ax==='x'?deco(p,y0+h,cw,w,hgt,th,M(col),false,!smash):deco(cw,y0+h,p,th,hgt,w,M(col),false,!smash);
  if(smash){for(let i=0;i<9;i++){const s=i%2?1:-1,h=.25+(i*.37)%2.7,w=.18+((i*29)%10)/22;put(pw+s*(d.w/2-w/2+.02),h,w,.26,i%3?0x9c5a49:CREAM,T-.04)}for(let i=0;i<6;i++){const w=.35+((i*17)%10)/16;put(pw-d.w/2+.3+i*(d.w-.6)/5,hh-w*.35,.5,w*.8,i%2?0x9c5a49:CREAM,T-.04)}
    for(let i=0;i<7;i++){const s=.18+((i*31)%10)/40,m=put(pw+((i*53)%26)/10-1.3,s/2,s*1.5,s,i%2?0x9c5a49:0xb9ab95,s);if(d.ax==='x')m.position.z+=((i*19)%16)/10-.8;else m.position.x+=((i*19)%16)/10-.8;m.rotation.y=i}continue}
  const c=d.f==='b'?0x4a4f58:0x6b4a32;for(const s of[-1,1])put(pw+s*(d.w/2-.05),hh/2,.12,hh,c);put(pw,hh-.05,d.w,.12,c);
  for(const[r,o]of[[d.lo,d.hi],[d.hi,d.lo]]){if(!r||!o||/hall|gal2/.test(r.id)&&/hall/.test(o.id))continue;const s=r===d.lo?1:-1,ry=d.ax==='x'?(s>0?0:Math.PI):(s>0?Math.PI/2:-Math.PI/2),o_=cw+s*(T/2+.07);   // on the far side of the wall, naming the room you would enter
    if(d.cost===-2)continue;const y=d.top+.32;label(nameOf(r),d.f==='b'?'#3a3f49':'#1f5a60','#fdf6e3',Math.min(2.3,d.w-.2),.42,d.ax==='x'?pw:o_,y,d.ax==='x'?o_:pw,ry)}}
/* ---------- hallways ---------- */
for(const[f,c]of[['g',['b','r']],['u',['g','y']]]){
  lockers(f,'nhall','n',41,60,c[0]);lockers(f,'nhall','n',66,80,c[0]);lockers(f,'nhall','s',41,46,c[1]);lockers(f,'nhall','s',71,76,c[1]);
  lockers(f,'shall','n',41,46,c[1]);lockers(f,'shall','s',70,72.4,c[0]);lockers(f,'shall','n',71,75,c[1]);
  lockers(f,'whall','w',29,40,c[1]);lockers(f,'whall','w',43.5,57,c[0]);lockers(f,'ehall','e',29,43,c[0]);lockers(f,'ehall','e',50.5,57.5,c[1]);
  lockers(f,'halla','n',1,6,c[1]);lockers(f,'halla','n',10,20,c[0]);lockers(f,'halla','s',9.5,20,c[1]);lockers(f,'hallb','n',1,6,c[0]);lockers(f,'hallb','n',10,21,c[1]);lockers(f,'hallb','s',14,27,c[0]);
  for(const x of[42,50,58,66,74])for(const y of[25.5,60.5])tube(f,x,y,f==='g'?4.5:3.9);for(const y of[33,41,49])for(const x of[37.5,78.5])tube(f,x,y,f==='g'?4.5:3.9,false);for(const x of[4,12,20,28])for(const y of[25.5,60.5])tube(f,x,y,f==='g'?4.5:3.9)}
const fountain=(f,r,s,p)=>{const[a,b]=onW(f,r,s,p,.55);if(!clear(f,a-.4,b-.4,a+.4,b+.4))return;addBox(X(a),Z(b),.5,1,.5,M(0xaab4bd),FY[f]);dc(f,a,1.02,b,.56,.08,.56,0xd5dde3)};
fountain('g','nhall','s',49);fountain('g','whall','e',41);fountain('u','ehall','w',41);fountain('g','hallb','s',29);
sign('g','nhall','s',72,'GO HORNETS!','#e0b23c','#22223b',3.4,.8,3.6);sign('u','shall','n',58,'READ MORE. RUN FASTER.','#2f7f86','#fdf6e3',4,.7,3.3);
/* ---------- lobby ---------- */
for(const x of[51.75,64.25])for(const y of[72.8,75.6])pew('g',x,y,false);
{if(bx('g',55,79.6,61,80.6,1.1,WOODD))dc('g',58,1.13,80.1,6.2,.07,1.2,WOODC,true);lab('g','MAYHEM HIGH SCHOOL','#b23a48','#fdf6e3',4.6,.55,58,.62,79.58,Math.PI);
 sign('g','lobby','s',58,'WELCOME TO','#7d2430','#ffe9a3',5,.9,3.9);sign('g','lobby','w',72,'HOME OF THE HORNETS','#e0b23c','#22223b',4.4,.8,3.4);sign('g','lobby','e',76,'HONOR ROLL','#22223b','#ffd166',2.6,.5,3.0);
 for(const x of[56.6,59.4]){dc('g',x,1.35,83.62,2.6,2.7,.14,0x7d2430,true);flat(paneM,1.9,1.5,X(x),1.7,Z(83.54),Math.PI)}for(const y of[1.0,1.7,2.4]){const m=dc('g',58,y,83.45,5.4,.22,.08,0x9c6644,true);m.rotation.z=.05*(y-1.7)}
 for(const x of[49.5,66.5])for(const y of[70])tree('g',x,y,.62);for(const x of[53,58,63])for(const y of[67,73,79])tube('g',x,y,4.5)}
/* ---------- offices ---------- */
{if(bx('g',37.2,65.2,42,66.1,1.05,WOODD))dc('g',39.6,1.08,65.65,4.9,.06,1.05,WOODC,true);dc('g',38.4,1.3,65.7,.6,.4,.08,DKM);bx('g',35.4,67.5,36,71,1.4,0x8f99a6);for(const x of[43.2,44.4,45.6])bx('g',x-.3,71.9,x+.3,72.5,.48,0x3f7fb3);sign('g','recep','n',40,'ALL VISITORS MUST SIGN IN (OR RUN)','#e4dcef','#5d4a80',4.4,.55,2.7);
 teacher('g',40.5,78.8);bx('g',45.9,79,47.6,81,.9,0x7a5a9c);shelf('g',44,83,47.4,83.6);sign('g','princ','n',45.5,'PRINCIPAL','#5d4a80','#ffe9a3',2.2,.5,2.5);
 for(const[x,y]of[[39,68.5],[44.5,68.5],[41.5,77]])tube('g',x,y,4.5);
 bx('u',36.5,68.4,41,69.6,.45,0x7a5a9c);bx('u',36.5,68,41,68.4,1,0x7a5a9c);ltable('u',38,72,42.4,73.4);for(const x of[38.8,40.2,41.6])for(const y of[71.4,74])bx('u',x-.22,y-.22,x+.22,y+.22,.46,0xe0b23c);if(bx('u',35.4,74.5,36,78,1,0xd9d2c3))dc('u',35.75,1.2,75.3,.5,.4,.5,DKM);sign('u','lounge','e',70,'COFFEE BEFORE TALKING','#8a74b0','#fdf6e3',3,.5,2.4);
 for(const y of[67,73,79])tube('u',41.5,y,3.9);
 for(const x of[38,41,44])for(const y of[6,9,12])desk('u',x,y);board('u','det','n',44.5,'DETENTION',3.6);for(const y of[6,12,18])tube('u',41.5,y,3.9);sign('u','det','w',10,'NO TALKING. NO BITING.','#e4dcef','#5d4a80',3.6,.6,2.7)}
/* ---------- classrooms ---------- */
const SUB={g:['MATH','ENGLISH','HISTORY','GEOGRAPHY'],u:['SPANISH','HEALTH','DRAMA','ECONOMICS']},TXT={MATH:'2 + 2 = BRAINS',ENGLISH:'TO BITE OR NOT',HISTORY:'THE END, PART 2',GEOGRAPHY:'EXIT: UNKNOWN',SPANISH:'CORRE, CORRE!',HEALTH:'WASH THE BITE',DRAMA:'ACT NATURAL',ECONOMICS:'BUY AMMO'};
for(const f of['g','u'])[[0,28],[15,28],[0,43],[15,43]].forEach(([x,y],i)=>{const id='c'+(f==='g'?1:2)+'0'+(i+1),top=i<2,hd=top?1:-1,yy=v=>top?y+15-v:y+v;     // the board hangs on the far wall from the hallway
  const wall=top?'s':'n',own=id==='c204',bxp=x+(own?5.5:i===0||i===2?10.6:4);board(f,id,wall,bxp,TXT[SUB[f][i]],own?3.6:4.6);teacher(f,x+(i%2?6.8:7.6),yy(2.6));
  for(const dy of[5.3,7.8,10.3])for(const dx of[3,6,9,12])desk(f,x+dx,yy(dy));
  shelf(f,x+(i%2?14.1:.35),y+5,x+(i%2?14.65:.9),y+8.4,1.5);
  for(const dx of[4,11])for(const dy of[4,11])tube(f,x+dx,y+dy,f==='g'?4.5:3.9)});
/* ---------- wood shop, art, restrooms ---------- */
for(const[a,b,c,d]of[[2,4,5.6,5.6],[9,3.4,12.8,5],[2,12.6,5.6,14.2],[9,12.6,12.8,14.2]]){if(bx('g',a,b,c,d,.86,WOODD,0,'bench')){dc('g',(a+c)/2,.9,(b+d)/2,c-a+.2,.08,d-b+.2,WOODC,true);dc('g',a+.5,1.06,b+.4,.3,.24,.4,MET,true);dc('g',c-.8,.98,d-.5,.9,.06,.2,0xd9b27c)}}
bx('g',6.6,8.6,8.4,9.8,1,0x3f7a5f);dc('g',7.5,1.25,9.2,.05,.55,.55,0xc9ced6,true);shelf('g',14.1,9,14.65,13,2);sign('g','shop','n',11.5,'SAFETY FIRST. FINGERS SECOND.','#e0b23c','#22223b',4,.6,2.8);
for(const x of[18.2,22.2,26.2])for(const y of[5.2,12.6]){if(!ok('g',x-1,y-1,x+1,y+1,'art'))continue;cyl('g',x,.76,y,1,1,.08,0xe6dcc4,.04,18);cyl('g',x,.38,y,.1,.14,.72,MET,0,8);boxes.push({x:X(x),z:Z(y),hx:.8,hz:.8,y0:0,y1:.8,see:true});for(let k=0;k<3;k++)cyl('g',x+Math.sin(k*2.1)*1.35,.24,y+Math.cos(k*2.1)*1.35,.22,.22,.48,[0xc8637e,0x4a90c2,0xe0b23c][k],0,10);dc('g',x+.2,.83,y,.5,.02,.36,0xffffff);cyl('g',x-.4,.88,y+.2,.09,.08,.18,0xc8553d,0,8)}
for(const[x,y]of[[27.6,9.3],[16.4,9.3]]){dc('g',x,1.35,y,.08,1.1,.8,[0xf4f1de,0xffe9a3][x&1],true);cyl('g',x+.08,.8,y,.03,.03,1.6,WOODD,0,6)}
for(const y of[4,11,18])for(const x of[5,11,19,25])tube('g',x,y,4.5);
for(let i=0;i<5;i++){const y=3+i*2.6;bx('g',33.2,y-.06,34.7,y+.06,2,0x7fa7b5,.15);if(i<4){dc('g',34.2,.35,y+1.3,.6,.7,.5,0xf4f6f8,true);dc('g',34.55,.85,y+1.3,.2,.5,.6,0xf4f6f8,true);dc('g',33.24,1.15,y+.62,.06,1.9,1.1,0x9cc0cc,true);solidBack(X(34.3),Z(y+1.3),.7,.7,0,1.1);solidBack(X(33.24),Z(y+.62),.06,1.1,0,2.1)}}
for(let i=0;i<4;i++){if(clear('g',29.3,3+i*2,30,4.2+i*2)){dc('g',29.62,.85,3.6+i*2,.6,.18,.8,0xf4f6f8,true);solidBack(X(29.62),Z(3.6+i*2),.6,.8,0,.94);flat(paneM,1,1.1,X(29.33),1.75,Z(3.6+i*2),Math.PI/2)}}for(const y of[4,12,20])tube('g',32,y,4.5,false);
/* ---------- auditorium ---------- */
{const h=1.1;addBox(X(4.2),Z(73.5),7.4,h,21,FL.stage,0); // wall to wall: the slots behind it let big zombies stop short
 // two sealed spaces under the stairs: filled, so nobody can drop or jump in where no zombie can follow
 collider(23.5,19.43,4.4,4.98,2.54,0);collider(-27.5,14.43,4.4,4.47,2.54,-4.5);for(let i=0;i<2;i++)for(const y of[64.4,82.6])bx('g',8.1+i*.5,y-1,8.6+i*.5,y+1,.74-i*.37,WOODD);
 for(const y of[65.4,81.6])for(let k=0;k<3;k++)dc('g',7.6-k*.35,4.6,y+(y<70?k*.6:-k*.6),.18,7,1,0x9c2f3f,true);dc('g',7.7,8,73.5,.3,1.2,18.5,0x9c2f3f,true);for(let y=65;y<82.5;y+=1.6)dc('g',7.85,7.35,y,.1,.2,.9,0xe0b23c);
 lab('g','SCHOOL PLAY: THE UNDEAD','#22223b','#ffd166',7.4,1,.37,4.7,73.5,Math.PI/2);cyl('g',5.8,1.75,73.5,.03,.03,1.3,DKM,0,6);ball('g',5.8,2.45,73.5,.09,DKM,0);dc('g',5.4,1.7,69,.6,1.2,.6,WOODD,true);
 for(let i=0;i<6;i++)for(const[a,b]of[[66.4,72.2],[74.8,80.6]]){const x=11.6+i*2.7;if(!ok('g',x-.4,a,x+.4,b,'seats'))continue;addBox(X(x),Z((a+b)/2),.7,.48,b-a,M(0xa83a4a),0);dc('g',x+.36,.8,(a+b)/2,.12,.75,b-a,0x8a2c3b,true);solidBack(X(x+.36),Z((a+b)/2),.12,b-a,0,1.17);for(let y=a+.7;y<b;y+=.72)dc('g',x,.55,y,.66,.18,.07,0x5c1f2a)}
 for(const x of[11,18])for(const y of[68,79])lamp(X(x),Z(y),TOP,2.2,0,0);for(const y of[68,79])lamp(X(4),Z(y),TOP,2.4,0,0);
 for(const x of[27.4,30.2])for(const y of[69,73.4])bx('u',x-.35,y-1.5,x+.35,y+1.5,.48,0xa83a4a);for(const y of[68,77])tube('u',30,y,3.9)}
/* ---------- library ---------- */
for(let i=0;i<5;i++)shelf('g',72.6+i*3.2,69.4,73.3+i*3.2,74.6);ltable('g',71.5,80,74.5,81.3);ltable('g',78,79.4,82,80.8);ltable('g',86.6,79,89.4,80.4);for(const[x,y]of[[72.3,79.4],[73.8,81.9],[79,78.8],[81,81.4],[87.4,78.5]])bx('g',x-.22,y-.22,x+.22,y+.22,.46,0x4f8a5b);
bx('g',80,64.6,85,65.5,1.05,WOODD);dc('g',82.5,1.08,65.05,5.2,.06,1.1,WOODC,true);shelf('g',88,63.4,92,63.95);sign('g','lib','n',82.5,'QUIET PLEASE. THEY CAN HEAR YOU.','#557f3f','#fdf6e3',5,.7,3.3);
for(const x of[75,82])for(const y of[71,76])lamp(X(x),Z(y),TOP,3,0,0);for(const x of[72,86])tube('g',x,81.5,4.5);tube('g',86,66,4.5);for(const x of[71,81,91])tube('u',x,81.2,3.9);for(const x of[73,83])tube('u',x,65.5,3.9);
shelf('u',72,83.05,74.6,83.65);shelf('u',78.5,83.05,82,83.65);shelf('u',84,83.05,87.6,83.65);shelf('u',79,63.35,83,63.95);
/* ---------- music ---------- */
for(const h of[0,1])for(let i=0;i<6;i++)if(clear('g',100+i*2.4,68+h*3-.4,100.8+i*2.4,69+h*3)){const x=100.4+i*2.4,y=68.4+h*3;dc('g',x,.46,y,.46,.06,.44,DKM);dc('g',x,.75,y-.2,.46,.5,.05,DKM);solidBack(X(x),Z(y),.46,.44,0,.49);solidBack(X(x),Z(y-.2),.46,.05,0,1.15);solidBack(X(x),Z(y+.85),.55,.1,0,1.23);dc('g',x,.23,y,.06,.46,.06,MET);dc('g',x,1.05,y+.85,.55,.36,.05,DKM);cyl('g',x,.5,y+.9,.02,.02,1,DKM,0,5)}
if(bx('g',98.5,77,101.5,79.4,1,0x22242e,.0,'piano')){dc('g',100,1.05,78.2,3.1,.1,2.5,0x2d303c,true);dc('g',100,.85,79.6,2,.1,.5,0xf4f6f8,true);bx('g',99.4,80.4,100.6,80.9,.5,0x22242e)}
cyl('g',116.5,.55,68,.55,.55,.7,0xc8553d,.05,16);cyl('g',117.7,.4,69,.35,.35,.5,0xc8553d,.05,14);cyl('g',115.6,1.1,67.2,.42,.42,.04,0xe0b23c,0,16);collider(X(116.8),Z(68.3),2,1,1.8,0);shelf('g',95.4,68,95.95,73,1.8);board('g','music','e',68.5,'DO RE MI RUN',4);for(const x of[100,108,116])for(const y of[67,74,81])tube('g',x,y,4.4);
/* ---------- gym ---------- */
{const ln=(x0,y0,x1,y1,m=whiteM,w=.09)=>{const L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0),k=new THREE.Mesh(new THREE.PlaneGeometry(L,w),m);k.rotation.set(-Math.PI/2,0,-a);k.position.set(X((x0+x1)/2),.012,Z((y0+y1)/2));scene.add(k)};
 const arc=(cx,cy,r,a0,a1,m=whiteM)=>{const g=new THREE.Mesh(new THREE.RingGeometry(r-.05,r+.05,40,1,-a1,a1-a0),m);g.rotation.x=-Math.PI/2;g.position.set(X(cx),.013,Z(cy));scene.add(g)};
 const L=92.5,R=117.5,A=38,Bt=59.5,mx=(L+R)/2,my=(A+Bt)/2;ln(L,A,R,A);ln(L,Bt,R,Bt);ln(L,A,L,Bt);ln(R,A,R,Bt);ln(mx,A,mx,Bt);arc(mx,my,2,0,Math.PI*2);for(const[x,s]of[[L,1],[R,-1]]){ln(x,my-2.4,x+s*5.6,my-2.4,redM);ln(x,my+2.4,x+s*5.6,my+2.4,redM);ln(x+s*5.6,my-2.4,x+s*5.6,my+2.4,redM);arc(x+s*5.6,my,1.8,0,Math.PI*2);arc(x+s*1.4,my,6.7,s>0?-1.35:Math.PI-1.35,s>0?1.35:Math.PI+1.35);
   dc('g',x-s*.2,3.9,my,.1,1.15,1.9,0xf4f6f8,true);flat(redM,.62,.05,X(x-s*.14),3.7,Z(my),s*Math.PI/2);flat(redM,.62,.05,X(x-s*.14),4.15,Z(my),s*Math.PI/2);const rg=new THREE.Mesh(new THREE.TorusGeometry(.26,.03,6,18),orM);rg.rotation.x=Math.PI/2;rg.position.set(X(x+s*.18),3.55,Z(my));scene.add(rg);const nt=new THREE.Mesh(new THREE.CylinderGeometry(.25,.17,.45,10,2,true),fenceM);nt.position.set(X(x+s*.18),3.3,Z(my));scene.add(nt);
   if(s<0){dc('g',R+1.4,3.9,my,2.4,.14,.14,MET)}else{dc('g',L-.35,3.9,my,.5,.14,.14,MET)}}
 lab('g','HORNETS','#d9a566','#9a4218',4.6,1.2,mx,.02,my+4.2,0).rotation.set(-Math.PI/2,0,0);
 sign('g','gym','e',48,'HOME OF THE HORNETS','#9a4218','#ffe9a3',9,1.4,6.6);sign('g','gym','n',105.5,'HOME 13   ZOMBIES 666','#22223b','#ffd166',6.4,1.1,6.4);
 for(let i=0;i<5;i++){const c=['#b23a48','#2f7f86','#e0b23c','#4f8a5b','#7a5a9c'][i];sign('g','gym','s',95+i*4.4,['STATE 1998','CHAMPS 2004','BEST BITE','TRACK 2011','RUNNERS UP'][i],c,'#fdf6e3',2.6,.9,7)}
 for(let i=0;i<3;i++)bx('g',94+i*5,60.9-0,97.6+i*5,62.5,.5,WOODC);ball('g',98,.24,45,.24,0xd9692f);ball('g',109,.24,53,.24,0xd9692f);ball('g',94.6,.24,57,.24,0xd9692f);
 if(bx('g',91.4,33,94,34.4,1.1,0x3f7fb3))dc('g',92.7,1.2,33.7,2.7,.12,1.5,0x4a90c2,true);
 for(const x of[95,103,111])for(const y of[41,54])lamp(X(x),Z(y),TOP,1.6,0,0);for(let x=94;x<120;x+=6.4)dc('g',x,8.6,47.5,.25,.5,31,0x7b8391);
 for(let k=0;k<4;k++){const y=36+k*2.4;if(y<43.6)bx('g',81.4,34+k*2.4,82.1,35.9+k*2.4,2.1,0x8d5f38)}for(let k=0;k<4;k++)if(clear('g',81.4,34+k*2.4,82.1,35.9+k*2.4)){flat(glassM,1.7,1.4,X(82.13),1.25,Z(34.95+k*2.4),Math.PI/2);for(const q of[-.5,0,.5])cyl('g',82.2,1.55,34.95+k*2.4+q,.1,.05,.3,0xe0b23c,0,8)}
 sign('g','trophy','n',83.5,'HALL OF CHAMPIONS','#9a4218','#ffe9a3',3.2,.5,3);for(const y of[35.5,42])tube('g',83.5,y,4.5,false);for(const y of[36,43,52,59])tube('u',86,y,3.9,false);
 for(let k=0;k<3;k++)for(const[a,b]of[[48.8,53],[57,61.6]]){const x=87.1+k*1.15;if(clear('u',x-.4,a,x+.4,b)){addBox(X(x),Z((a+b)/2),.75,.46,b-a,M(WOODC),U)}}
 sign('u','gal','n',88.6,'SPIRIT SECTION','#d9692f','#fdf6e3',2.8,.6,2.9)}
/* ---------- locker rooms ---------- */
for(const[r,x0,x1,c]of[['boys',84.5,99,'b'],['girls',101.5,119,'r']]){lockers('g',r,'s',x0,x1,c);lockers('g',r,'n',x0+1,x1-1,c);for(let x=x0+1.5;x<x1-2;x+=4.6)pew('g',x+1,27.6,true);for(const x of[x0+3,x0+9,x0+14])if(x<x1)tube('g',x,27.5,4.4)}
/* ---------- pool hall ---------- */
{for(const y of[7,16])dc('g',87.2,.45,y,.9,.9,.7,0xf4f6f8,true);if(bx('g',85.4,6.6,87,7.4,.9,0xf4f6f8))dc('g',87.6,.98,7,3.2,.08,.55,0x4a90c2,true);
 for(const x of[104,111])for(const s of[-.22,.22]){cyl('g',x+s,.1,4.75,.03,.03,1.9,0xc9ced6,0,6);const m=cyl('g',x+s,1.04,4.45,.03,.03,.66,0xc9ced6,0,6);m.rotation.x=Math.PI/2}
 if(bx('g',101.4,1.2,102.6,2.4,.3,0xf4f6f8)){dc('g',102,1.1,1.8,.1,1.6,.1,0xf4f6f8);dc('g',102,1.9,1.8,.8,.1,.8,0xc8553d,true)}for(const x of[97,106,109])pew('g',x,21.6,true,0x5fb2cb);for(const x of[84,87])pew('g',x,2,true,0x5fb2cb);
 sign('g','pool','e',14.5,'NO RUNNING','#32788f','#ffffff',4,1,3);sign('g','pool','s',103,'NO DIVING. NO BITING.','#32788f','#ffffff',7,1,4);sign('g','pool','w',5.5,'POOL CLOSED FOR REPAIR','#c8553d','#ffffff',4.4,.8,2.9);
 for(const x of[86,94,102,110])for(const y of[4,19])lamp(X(x),Z(y),TOP,2.6,0,0)}
/* ---------- cafeteria, kitchen ---------- */
for(let i=0;i<4;i++)for(const y of[4.2,8.2,15.2,19.2]){const x=53.2+i*6.4;if(!ok('g',x-2.1,y-1,x+2.1,y+1,'cafe'))continue;dc('g',x,.76,y,4.2,.08,.9,[0x4fa79a,0xe0b23c][(i+y|0)&1],true);for(const s of[-1.3,1.3])dc('g',x+s,.38,y,.12,.74,.6,MET);boxes.push({x:X(x),z:Z(y),hx:2.1,hz:.45,y0:0,y1:.8,see:true});for(const s of[-1,1])addBox(X(x),Z(y+s*.82),4.1,.44,.34,M(0xc8553d),0);if(i%2)dc('g',x+.7,.84,y,.5,.05,.36,0xf4f1de)}
for(const x of[55,65,75])for(const y of[5,12,19])tube('g',x,y,4.5);sign('g','cafe','n',65,'TODAY: MYSTERY MEAT','#a87c1c','#fff6da',5,.8,3.4);sign('g','cafe','e',8,'EAT OR BE EATEN','#e0b23c','#22223b',4,.8,3.2);
for(const y of[17.6,19.2])if(bx('g',79.4,y-.6,80.6,y+.6,2,y<18?0xc8553d:0x3f7fb3,0,'vend')){flat(whiteM,.9,1,X(79.38),1.3,Z(y),-Math.PI/2)}
if(bx('g',46.2,2.5,47.4,11.5,1,0xaab4bd)){dc('g',46.8,1.03,7,1.4,.06,9.2,0xd5dde3,true);dc('g',46.8,1.7,7,.8,.06,9,0xd5dde3,true);for(let y=3.4;y<11;y+=1.5)dc('g',46.8,1.1,y,.8,.1,1,[0xd9692f,0x82b366,0xe0b23c][(y*2|0)%3])}
bx('g',41,12.2,44.6,13.6,.95,0xaab4bd);bx('g',39.8,.4,41.6,1.4,1,0xd5dde3);bx('g',45.2,.4,47.4,1.5,2.1,0xd5dde3);bx('g',41.5,20.8,45.5,22.4,1,0xaab4bd);cyl('g',42.4,1.2,21.5,.32,.32,.45,0x8f99a6,.05);cyl('g',44,1.15,21.6,.26,.26,.35,0xc8553d,.05);for(const y of[4,11,18])tube('g',42.5,y,4.5);
/* ---------- courtyard ---------- */
{cyl('g',58,.35,43,2.7,2.9,.7,0xd3cab5,.03,24);collider(X(58),Z(43),5,.72,5,0);const w=new THREE.Mesh(new THREE.CircleGeometry(2.45,24),new THREE.MeshBasicMaterial({color:0x5b8fae}));w.rotation.x=-Math.PI/2;w.position.set(X(58),.72,Z(43));scene.add(w);cyl('g',58,1.3,43,.35,.5,1.3,0xd3cab5,.05);cyl('g',58,2,43,1.15,.5,.3,0xd3cab5,.05,18);
 ball('g',58,2.65,43,.42,0xe0b23c);dc('g',58,3,43.1,.9,.06,.35,0xf4f1de,true);
 for(const[x,y]of[[45.5,33],[70.5,33],[45.5,53],[70.5,53]])tree('g',x,y,1.35);for(const[x,y,a]of[[50.5,39,false],[50.5,46.5,false],[65.5,39,false],[65.5,46.5,false],[45.5,43,false],[70.5,43,false]])pew('g',x,y,a);
 for(const[x,y]of[[49.5,30.4],[66.5,30.4],[49.5,55.6],[66.5,55.6]]){for(let k=0;k<4;k++)ball('g',x-1.2+k*.8,.45,y,.55,k%2?0x4f8a4c:0x5f9a58,.05)}
 for(const[x,y,dx,dz]of[[51,34,1,0],[65,34,-1,0],[51,52,1,0],[65,52,-1,0]])streetLamp(X(x),Z(y),dx,dz,false);
 cyl('g',47.5,3,47.8,.05,.07,6,0xaab4bd,0,8);dc('g',48.3,5.4,47.8,1.5,.9,.04,0xb23a48,true);collider(X(47.5),Z(47.8),.3,3,.3,0);
 lab('g','MAYHEM HIGH','#7d2430','#ffe9a3',11,1.5,58,4.25,28.5,0);lab('g','MAYHEM HIGH','#7d2430','#ffe9a3',11,1.5,58,4.25,57.5,Math.PI);
 for(const[f,h]of[[0,5.06]]){dc('g',58,h,28.36,35.4,.22,.14,0xefe6d2);dc('g',58,h,57.64,35.4,.22,.14,0xefe6d2);dc('g',40.36,h,43,.14,.22,29.2,0xefe6d2);dc('g',75.64,h,43,.14,.22,29.2,0xefe6d2)}
 for(const[a,b,c,d]of[[39.6,27.5,76.4,28.5],[39.6,57.5,76.4,58.5],[39.5,27.5,40.5,58.5],[75.5,27.5,76.5,58.5]])dc('u',(a+c)/2,4.1,(b+d)/2,c-a,.3,d-b,0xd3cab5,true)}
/* ---------- labs, computers, janitor ---------- */
for(const[x0,n]of[[3.4,3],[21.6,3]])for(let i=0;i<n;i++)for(const y of[5.2,9.2,14.6,18.2]){const x=x0+i*4.8;if(!bx('u',x-1.4,y-.45,x+1.4,y+.45,.9,0xe8eeee,0,'lab'))continue;dc('u',x,.93,y,2.95,.07,1.02,0x2f3a46,true);const c=[0x82b366,0x4a90c2,0xc8637e,0xe0b23c][(i+y|0)%4];cyl('u',x-.8,1.1,y,.05,.13,.28,c,0,8);cyl('u',x+.2,1.06,y+.15,.07,.07,.2,c,0,8);if(i%2)dc('u',x+.9,1.12,y,.16,.34,.24,DKM)}
board('u','chem','e',14.6,'DO NOT MIX',4);sign('u','bio','w',14,'FROGS WANT REVENGE','#2f746a','#fdf6e3',3.6,.6,2.8);for(const x of[4.5,12.5,21.5,30.5])for(const y of[5,12,19])tube('u',x,y,3.9);
{const x=33.6,y=9.4;if(clear('u',x-.4,y-.4,x+.4,y+.4)){cyl('u',x,1,y,.03,.03,2,MET,0,6);ball('u',x,1.8,y,.16,0xf4f1de);dc('u',x,1.35,y,.36,.5,.2,0xf4f1de,true);for(const s of[-.12,.12])dc('u',x+s,.7,y,.08,.8,.08,0xf4f1de);collider(X(x),Z(y),.5,2,.5,U)}}
for(let i=0;i<4;i++)for(const y of[67.6,71.4,75.2]){const x=51.6+i*4.3;if(!ltable('u',x-1.4,y-.45,x+1.4,y+.45,0xe6dcc4))continue;for(const s of[-.7,.7]){dc('u',x+s,1.08,y,.56,.42,.08,DKM,true);flat(new THREE.MeshBasicMaterial({color:0x5aa9c9}),.48,.33,X(x+s),U+1.09,Z(y)+.045,0);dc('u',x+s,.82,y,.2,.1,.2,DKM);bx('u',x+s-.2,y+.6,x+s+.2,y+1,.46,0x3f7fb3)}}
sign('u','comp','s',58,'ERROR 404: EXIT NOT FOUND','#2f746a','#fdf6e3',5,.7,3);for(const x of[52,58,64])for(const y of[67,73,79])tube('u',x,y,3.9);
shelf('u',30.35,46,30.9,50,2);cyl('u',33.8,.25,46.2,.22,.18,.5,0xe0b23c,.05);bx('u',32.8,43.5,34.4,44.3,1,0x8f99a6);tube('u',32.5,50,3.9,false);tube('g',32.5,56.5,4.5);tube('u',32.5,29.5,3.9);tube('g',83.5,49,4.5);tube('u',83.5,61.5,3.9);tube('g',32.5,42,4.4);
/* ---------- roof terrace ---------- */
{const r=new THREE.Mesh(new THREE.RingGeometry(3.3,3.6,36),whiteM);r.rotation.x=-Math.PI/2;r.position.set(X(64.5),U+.014,Z(7));scene.add(r);for(const[x,y,w,d]of[[63.6,7,.4,2.8],[65.4,7,.4,2.8],[64.5,7,1.5,.4]])dc('u',x,.012,y,w,.012,d,0xf4f6f8);
 if(bx('u',51,12,54.4,14.6,1.5,0xaab4bd))dc('u',52.7,1.58,13.3,2.4,.12,1.8,0x6b7480,true);bx('u',72.6,11.6,76,14.2,1.5,0xaab4bd);dc('u',74.3,1.58,12.9,2.4,.12,1.8,0x6b7480,true);cyl('u',57.5,.6,16.5,.35,.35,1.2,0x8f99a6,.05);cyl('u',57.5,1.25,16.5,.55,.55,.14,0x6b7480,.05);collider(X(57.5),Z(16.5),.7,1.2,.7,U);
 for(const[x,y]of[[60,3],[69,3],[60,11],[69,11]])ball('u',x,.1,y,.12,0x82e08a,0);sign('u','roof','s',64,'RESCUE THIS WAY','#c8553d','#ffffff',4,.6,3.5);
 for(const[x,y,dx,dz]of[[50,20.5,1,0],[79.4,3,-1,0]]){dc('u',x,2,y,.14,4,.14,DKM);dc('u',x+dx*.5,4,y,1,.1,.2,DKM);const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,.25),sodiumM);b.position.set(X(x+dx*.9),U+3.92,Z(y));scene.add(b);const s=new THREE.Sprite(glowM);s.position.set(X(x+dx*.9),U+3.85,Z(y));s.scale.setScalar(2);scene.add(s)}}
/* ---------- basement ---------- */
for(const x of[45.4,54.2]){if(!ok('b',x-1.8,3.4,x+1.8,7,'boiler'))continue;const m=cyl('b',x,1.75,5.2,1.35,1.35,3.4,0xb5653f,.03,18);m.rotation.z=Math.PI/2;dc('b',x,.3,5.2,3,.6,1.6,MET,true);collider(X(x),Z(5.2),3.4,3.2,2.7,B);cyl('b',x+.8,3.8,5.2,.22,.22,1.4,MET,.05,10);dc('b',x-1.72,1.5,5.2,.08,.9,.9,DKM,true);flat(new THREE.MeshBasicMaterial({color:0xff8a3d}),.5,.25,X(x-1.77),B+1.4,Z(5.2),-Math.PI/2)}
bx('b',43,14.4,48,16.6,1.2,0x8f99a6);bx('b',50.6,13,52.8,15.2,1.4,0x9c6644);for(const[x,y]of[[45,11],[54,11],[45,19.4],[54,18.6]])lamp(X(x),Z(y),-.06,.5,B,1);
const pipe=(x0,y0,x1,y1,h,r=.14,c=0x9c6b4c)=>{const L=Math.hypot(x1-x0,y1-y0),m=cyl('b',(x0+x1)/2,h,(y0+y1)/2,r,r,L,c,0,8);if(Math.abs(x1-x0)>Math.abs(y1-y0))m.rotation.z=Math.PI/2;else m.rotation.x=Math.PI/2;for(let t=.5;t<1;t+=3)0};
pipe(35.6,24,35.6,62,3.9);pipe(35.65,24,35.65,62,3.5,.09,0x7d8894);pipe(64.4,24,64.4,62,3.8,.2,0xb4b7bd);pipe(60.6,24,60.6,62,3.4,.1);pipe(40,22.4,60,22.4,3.8);pipe(61,.6,87,.6,3.7,.22,0x5f9ab0);pipe(61,22.4,87,22.4,3.6,.16,0x5f9ab0);
for(const y of[28,36,44,52,60])lamp(X(37.5),Z(y),-.06,.35,B,1);for(const y of[28,37,46,55])lamp(X(62.5),Z(y),-.06,.35,B,1);
for(const x of[65,71.4]){if(ok('b',x-1.4,3,x+1.4,5.8,'tank')){cyl('b',x,1.6,4.4,1.3,1.3,3.2,0x5f9ab0,.03,18);collider(X(x),Z(4.4),2.4,3.2,2.4,B)}}if(bx('b',68,14.6,74,16.2,1,0x6b7480))for(const x of[69.4,72.4]){const m=cyl('b',x,1.35,15.4,.45,.45,1.3,0x5f9ab0,.04);m.rotation.z=Math.PI/2}for(const[x,y]of[[64,10],[72,10],[80,6],[80,18],[70,19.6]])lamp(X(x),Z(y),-.06,.5,B,1);
for(const x of[14.5,19.5])for(const y of[49,57]){for(const h of[.45,1.45]){dc('b',x,h,y,2.3,.12,1,0x6b7480,true);dc('b',x,h+.13,y,2.1,.16,.9,0x6f8f6a);dc('b',x-.85,h+.25,y,.4,.12,.7,0xf4f1de)}for(const s of[-1,1])for(const t of[-.45,.45])dc('b',x+s*1.1,1,y+t,.08,2,.08,MET);collider(X(x),Z(y),2.3,1.7,1,B)}
shelf('b',9,43.4,9.1,43.5,.1);sign('b','shel','n',20,'BOMB SHELTER: 0 DAYS LEFT','#5d4a80','#ffe9a3',5,.7,3);for(const x of[13,20,27])for(const y of[46.5,60])lamp(X(x),Z(y),-.06,.5,B,1);addCrate(X(28.6),Z(47.3),1.2,1,B);addCrate(X(24.5),Z(50),1.2,2,B);
for(const x of[44,47.4,50.8,54.2])for(const y of[48.4,57.6])if(ok('b',x-.6,y-1.7,x+.6,y+1.7,'rack'))addRack(X(x),Z(y),1.1,3.4,3.2,B);for(const[x,y]of[[42,53],[50,53],[57.5,49],[50,61]])lamp(X(x),Z(y),-.06,.5,B,1);lamp(X(32.5),Z(44.2),-.06,.5,B,1);lamp(X(32),Z(60.5),-.06,.5,B,1);lamp(X(37),Z(4),-.06,.5,B,1);
/* ---------- red barrels ---------- */
for(const[f,x,y]of[['g',41,24],['g',77,57],['g',36,57.2],['g',14,16.5],['g',46.8,17.6],['g',82.4,26.5],['g',118.8,34],['g',118.6,16.6],['g',96.5,82.6],['g',94,83],['g',11,82.8],['g',72,56.8],['g',1.2,24],['u',36,24],['u',80,59],['u',16,9.5],['u',47,16.4],['u',49.4,21.6],['u',94,82.4],['u',26.4,64.4],['b',41,1.4],['b',58.8,2],['b',61.4,57],['b',61.2,7],['b',29,61.8],['b',41.2,61.8]])if(clear(f,x-.45,y-.45,x+.45,y+.45))addBarrel(X(x),Z(y),RED,FY[f]);else SKIP.push(['barrel',f,x,y]);
/* ---------- joined window glass, ground outside, night town ---------- */
{const p=[],ix=[];for(const[ax,c,q,h,w,hh]of GLASS){const b=p.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]])ax==='x'?p.push(q+s*w/2,h+t*hh/2,c):p.push(c,h+t*hh/2,q+s*w/2);ix.push(b,b+1,b+2,b,b+2,b+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);scene.add(new THREE.Mesh(g,glassM))}
{const gm=M(0x34363f);for(const[x,z,w,d]of[[0,-141,400,198],[0,141,400,198],[-130,0,139,84],[130,0,139,84]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),gm);m.rotation.x=-Math.PI/2;m.position.set(x,-.08,z);scene.add(m)}
 const wt=(c)=>tm(f=>{f.fillStyle=c;f.fillRect(0,0,128,128);for(let y=6;y<128;y+=21)for(let x=6;x<128;x+=21){f.fillStyle=Math.random()<.3?'#ffd88a':'#1d2033';f.fillRect(x,y,12,14)}}),ms=['#3d405b','#4a4e69','#5c4d7d'].map(wt);
 for(let i=0;i<20;i++){const h=rr(14,34),m=new THREE.Mesh(new THREE.BoxGeometry(rr(9,15),h,rr(9,15)),pick(ms));m.position.set(-75+i*8+rr(-2,2),h/2,-rr(66,92));scene.add(m)}}
/* ---------- tables for the other files ---------- */
const wall=(id)=>id;
const PRICE={0:[0,250],1:[4000,1000],2:[1500,500],3:[2000,800],4:[1500,750],8:[1750,700],9:[2500,900],10:[1250,600]};
const WALLBUYS_=GUNS.map(g=>({i:g.i,price:PRICE[g.i][0],ammo:PRICE[g.i][1],at:g.at}));
const DEBRIS_=DOOR.filter(d=>d.cost>0).map(d=>{const zs=[ZN[d.f+d.lo.id],ZN[d.f+d.hi.id]],pw=d.ax==='x'?[X(d.p),Z(d.c)]:[X(d.c),Z(d.p)];return[pw[0],pw[1],d.ax==='x',d.w,d.cost,d.hi.name,FY[d.f],zs,[d.lo.name,d.hi.name]]});
const spot=(f,x,y)=>[X(x),Z(y),FY[f]],part=(n,f,x,y)=>[n,X(x),Z(y),FY[f]];
const SITES_={box:BOXES,bench:BENCH,radio:RADIO,exit:['Roof Terrace',X(64.5),Z(7),U],parts:[part('Wood Shop','g',7.5,17.5),part('Chemistry Lab','u',11,12),part('Boiler Room','b',49.5,10),part('Gymnasium','g',112,46),part('Library','g',84,82),part('Music Room','g',110,79)],home:'the Lobby',radioAt:"in the principal's office"};
const HOUNDS=[];for(const f in F)for(const r of RL[f]){if(r.k==='void'||r.k==='stair'||r.id==='court')continue;const z=ZN[f+r.id];HOUNDS.push([z,X(r.x0+1.8),Z(r.y0+1.8),FY[f]],[z,X(r.x1-1.8),Z(r.y1-1.8),FY[f]])}
const DM_=[['g',58,77],['g',58,60.5],['g',44,25.5],['g',78.5,40],['g',45,43],['g',70,51],['g',5,25.5],['g',7,41],['g',22,55],['g',20,63.9],['g',90,67],['g',108,75],['g',105,48],['g',95,29.8],['g',116,20.5],['g',64,12],['g',43,9],['u',58,25.5],['u',37.5,45],['u',7,12],['u',58,80.5],['u',88,41],['u',56,18],['b',50,10],['b',76,11],['b',20,53],['b',50,53]].map(a=>spot(...a));
/* where am I: plan room under a world position */
function room(x,z,y){const px=x+60,py=z+42;if(inPool(px,py)&&y<-.4)return RL.g.find(r=>r.id==='pool');const f=y<-1.6?'b':y>3?'u':'g';let r=roomIn(f,px,py);if(r&&f==='u'&&r.k==='void'&&y<U-.5)r=roomIn('g',px,py)||r;return r}
let last=RL.g[0];
/* draw only what can be seen: merged pieces carry the rooms they belong to; boards, machines and debris sit in one group per room */
const PV=PVS?PVS.split('|').map(s=>new Uint8Array([...s].map(c=>PCH.indexOf(c)))):null,GR=new Map(),parts=[];let cullT=0,nz=-1,key='';
const grpOf=t=>{let g=GR.get(t);if(!g){g=new THREE.Group();g.userData.tag=t;scene.add(g);GR.set(t,g);parts.push([g,t.split(',').map(Number)])}return g};
const near=[];
function cull(){
  if(!PV||--cullT>0)return;cullT=2;
  if(nz!==zObjs.length||!GR.size){if(nz<0){for(const m of scene.children)if(m.userData.merged&&m.userData.tag)parts.push([m,m.userData.tag.split(',').map(Number)]);for(const b of BARS)for(const p of b.planks)if(p.userData.tag)grpOf(p.userData.tag).add(p)}
    nz=zObjs.length;for(const z of zObjs){const o=z.grp;if(!o||o.parent!==scene||(ZB&&o===ZB.grp))continue;const p=o.position;let t='';if(z.debris){const l=[];for(const d of[-1,1]){const h=z.box.hx<z.box.hz,a=tagAt(p.x+60+(h?d:0),p.z+42+(h?0:d),p.y+.5);if(a)l.push(a)}t=l.join(',')}else t=tagAt(p.x+60,p.z+42,p.y+.5);if(t)grpOf(t).add(o)}key=''}
  const c=camera.getWorldPosition(cullV),x=c.x+60,z=c.z+42;near.length=0;
  ROOMS.forEach((id,i)=>{const f=id[0],r=F[f].rooms[id.slice(1)],lo=f==='b'?-5:f==='g'?-.05:4.75,hi=f==='b'?-.05:f==='g'?4.75:99;if(x>r[1]-.6&&x<r[3]+.6&&z>r[2]-.6&&z<r[4]+.6&&((c.y>lo-.5&&c.y<hi+.5)||(id==='gpool'&&c.y<0&&inPool(x,z))))near.push(i)});
  const k=near.join();if(k===key)return;key=k;const all=!near.length,see=new Uint8Array(ROOMS.length);for(const i of near){see[i]=1;for(const j of PV[i])see[j]=1}
  for(const[o,l]of parts)o.visible=all||l.some(i=>see[i])}
const cullV=new THREE.Vector3();
return{X,Z,ROOMS,RL,POOL,cull,tag:(top,c)=>top.userData.tag!==undefined?top.userData.tag:tagAt(c.x+60,c.z+42,c.y),get parts(){return parts},start:[X(58),Z(77)],WALLBUYS:WALLBUYS_,DEBRIS:DEBRIS_,PERKAT,POWER:POWER_AT,SITES:SITES_,AMMO,HOUNDS,DM:DM_,ZN,SKIP,F,
  area(){const r=room(P.x,P.z,P.y);if(r)last=r;return last.name},env(){const r=room(P.x,P.z,P.y);if(r)last=r;return OUTD[last.id]?'out':P.y<-1.6&&last.id!=='pool'?'dark':'in'},
  soft:/Library|Auditorium|Balcony|lounge|office/i}})():null;
