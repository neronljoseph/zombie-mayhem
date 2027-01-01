/* sound.js: all audio: sound packs, sfx(), gun sounds, sound director, music. */
/* ---------- audio [Z31]: recorded sound pack (sound/pack.mp3, one file, cut up by SMAP), mixed live ---------- */
const SMAP={"g_pistol":[[0.15,0.762],[0.972,0.762],[1.794,0.762]],"g_smg":[[2.616,0.462],[3.138,0.462],[3.66,0.462]],"g_burst":[[4.182,0.512],[4.754,0.512],[5.326,0.512]],"g_rifle":[[5.898,0.812],[6.77,0.812],[7.642,0.812]],"g_lmg":[[8.5139,0.712],[9.2859,0.712],[10.0579,0.712]],"g_magnum":[[10.8299,1.312],[12.2019,1.312],[13.5739,1.312]],"g_shotgun":[[14.9459,1.512],[16.5178,1.512],[18.0898,1.512]],"g_dbarrel":[[19.6618,1.812],[21.5338,1.812],[23.4058,1.812]],"g_sniper":[[25.2778,2.312],[27.6498,2.312],[30.0218,2.312]],"g_launcher":[[32.3937,0.6],[33.0537,0.6]],"g_bow":[[33.7137,0.302],[34.0757,0.302]],"g_zap":[[34.4377,0.34],[34.8377,0.34],[35.2377,0.34]],"mag_out":[[35.6377,0.2243],[35.9221,0.6349]],"mag_in":[[36.617,0.1297],[36.8067,0.1535]],"bolt":[[37.0202,0.2624],[37.3426,0.3754]],"pump":[[37.7779,0.3996],[38.2375,0.4384],[38.7359,0.31]],"shell_in":[[39.1059,0.1555],[39.3214,0.1574]],"dry":[[39.5388,0.1574]],"swap":[[39.7563,0.2474],[40.0637,0.24]],"casing":[[40.3637,0.35],[40.7737,0.35]],"flesh":[[41.1836,0.285],[41.5286,0.2581],[41.8468,0.2388]],"head":[[42.1456,0.3055],[42.511,0.2641]],"fall":[[42.8352,0.32],[43.2152,0.3065],[43.5817,0.3274]],"melee":[[43.9691,0.2],[44.2291,0.2]],"smack":[[44.4891,0.2844],[44.8335,0.2844]],"hurt":[[45.1779,0.3273],[45.5653,0.6171]],"heart":[[46.2424,0.42]],"down":[[46.7224,1.6]],"groan":[[48.3824,1.7],[50.1424,1.3],[51.5024,0.7516],[52.314,0.6269],[53.0009,0.9165],[53.9774,0.7836],[54.821,1.3]],"attack":[[56.181,0.8073],[57.0483,0.7082],[57.8165,0.7338],[58.6103,0.6215]],"die":[[59.2918,0.7313],[60.0831,0.7046],[60.8477,1.0091],[61.9168,0.7636]],"runner":[[62.7404,0.6116],[63.412,0.5435],[64.0156,0.5368]],"brute":[[64.6124,2.0513],[66.7237,2.2329],[69.0165,1.1835]],"boss":[[70.26,3.6846]],"hound":[[74.0047,0.3874],[74.4521,0.4543],[74.9664,0.3644]],"hound_bite":[[75.3907,0.7338],[76.1845,0.7338]],"hound_die":[[76.9783,0.5]],"dash":[[77.5383,0.16],[77.7583,0.16]],"howl":[[77.9783,3.4884]],"bloat":[[81.5267,1.5241],[83.1108,1.4582]],"spit":[[84.629,0.35]],"splat":[[85.039,0.281],[85.38,0.4]],"sizzle":[[85.84,1.2]],"pop_guts":[[87.1,0.8]],"shuffle":[[87.96,0.14],[88.16,0.14],[88.36,0.14]],"stomp":[[88.56,0.3788],[88.9988,0.35]],"boom":[[89.4088,1.5],[90.9688,1.6]],"bang":[[92.6288,0.6],[93.2888,0.6]],"zapboom":[[179.0138,0.72],[179.7938,0.72],[180.5738,0.72]],"slam":[[94.5088,1.4453]],"slam_up":[[96.0141,1.0]],"thunder":[[97.0741,3.4]],"board_break":[[100.5341,0.2867],[100.8807,0.5377],[101.4784,0.2867]],"board_fix":[[101.8251,0.1412],[102.0263,0.1443],[102.2305,0.1585]],"debris":[[102.4491,0.7985]],"step_hard":[[103.3076,0.0458],[103.4134,0.0637],[103.5371,0.0637],[103.6607,0.0435]],"step_soft":[[103.7642,0.0728],[103.897,0.0861],[104.0432,0.0861],[104.1893,0.0554]],"step_wood":[[104.3047,0.0517],[104.4164,0.0534],[104.5299,0.0557],[104.6456,0.0508]],"land":[[104.7563,0.22],[105.0363,0.22]],"jump":[[105.3163,0.2865]],"slide":[[105.6628,0.7]],"throw":[[106.4228,0.3]],"bounce":[[106.7828,0.1245]],"page":[[106.9673,0.5127],[107.54,0.5901],[108.1901,0.5348]],"scribble":[[108.7849,0.12],[108.9649,0.12]],"type":[[109.1449,0.13],[109.3349,0.13],[109.5249,0.13]],"hit":[[109.7149,0.1177]],"cash":[[109.8926,1.0782]],"deny":[[111.0308,0.33]],"drink":[[111.4208,1.1]],"tick":[[112.5808,0.12]],"whoosh":[[112.7608,0.7]],"stamp":[[113.5208,0.2]],"wrench":[[113.7808,1.6]],"m_bass":[[115.4408,1.7024]],"m_pizz":[[117.2032,0.8034]],"m_pizz2":[[118.0667,0.6043]],"m_bow":[[118.7309,4.0]],"m_trem":[[122.7909,2.2]],"m_kick":[[125.0509,0.4]],"m_tom":[[125.5109,0.6]],"m_snare":[[126.1709,0.2]],"m_brush":[[126.4309,0.16]],"m_bell":[[126.6509,1.6]],"sting_round":[[128.3109,3.6813]],"sting_boss":[[132.0523,4.0]],"drumroll":[[136.1123,2.0149]],"a_wind":[[138.1872,7.0]],"a_hum":[[145.2472,5.0]],"a_deep":[[150.3072,6.0]],"a_drip":[[156.3672,1.2],[157.6272,1.2]],"a_creak":[[158.8872,1.4993],[160.4465,1.7],[162.2065,1.2366]],"a_clang":[[163.5031,2.0],[165.5631,2.0]],"a_moan":[[167.6231,2.4],[170.0831,2.4]],"chopper":[[172.5431,4.0]],"plank_set":[[176.6031,0.1821],[176.8452,0.2205],[177.1257,0.1962]],"hammer":[[177.3819,0.1623],[177.6042,0.1893],[177.8535,0.161],[178.0745,0.2193]],"hammer_last":[[178.3538,0.16],[178.5738,0.16],[178.7938,0.16]],"knife":[[181.3538,0.339],[181.7528,0.4078],[182.2207,0.339]],"knife_hit":[[182.6197,0.319],[182.9988,0.3878],[183.4466,0.319]],"knife_draw":[[183.8257,0.36]],"g_coil":[[184.2457,1.2],[185.5056,1.2],[186.7656,1.2]],"coil_hop":[[188.0256,0.21],[188.2956,0.21],[188.5656,0.21],[188.8356,0.21]],"g_gale":[[189.1056,1.37],[190.5356,1.37]],"coil_charge":[[191.9656,1.1274]],"air_fill":[[193.153,0.9777]],"mk_yell":[[194.1907,0.7931]],"mk_wind":[[195.0438,0.69]],"mk_note":[[195.7938,0.4159]],"mk_clap":[[196.2696,0.16],[196.4896,0.16]],"up_shock":[[196.7096,0.29],[197.0596,0.29]],"up_burn":[[197.4096,0.55],[198.0196,0.55]],"up_burst":[[198.6296,0.35],[199.0396,0.3285]],"up_frost":[[199.4281,0.42],[199.9081,0.42]]};
// loudness of each sound, tuned so guns sit on top, zombies in the middle, footsteps and paper underneath
const SVOL={g:.62,g_bow:.8,g_launcher:1,g_zap:.5,g_pistol:.5,g_smg:.46,g_burst:.5,g_rifle:.55,g_lmg:.55,mag_out:.5,mag_in:.6,bolt:.55,pump:.7,shell_in:.6,dry:.6,swap:.55,casing:.3,
 flesh:.6,head:.75,hit:.3,fall:.7,melee:.4,g_coil:.62,g_gale:.8,coil_hop:.4,coil_charge:.4,air_fill:.4,mk_yell:.7,mk_wind:.6,mk_note:.5,mk_clap:.28,up_shock:.4,up_burn:.45,up_burst:.5,up_frost:.42,knife:.5,knife_hit:.9,knife_draw:.4,smack:.9,hurt:.8,heart:1,down:.8,groan:.62,attack:.68,die:.6,runner:.6,brute:.6,boss:.95,hound:.55,hound_bite:.5,hound_die:.45,dash:.3,howl:.35,bloat:.6,spit:.6,splat:.6,sizzle:.3,pop_guts:.8,shuffle:.85,stomp:.8,
 boom:.95,bang:.75,zapboom:.6,slam:1,slam_up:.9,thunder:.8,board_break:.9,board_fix:.7,plank_set:.7,hammer:.8,hammer_last:.95,debris:.9,step:.34,land:.7,jump:.35,slide:.3,throw:.35,bounce:.5,
 page:.5,scribble:.16,type:.3,cash:.5,deny:.6,drink:.8,tick:.4,whoosh:.35,stamp:.6,wrench:.45,sting_round:.8,sting_boss:.85,drumroll:.5,a_drip:.09,a_creak:.07,a_clang:.12,a_moan:.3};
const SRNG={coil_hop:34,mk_yell:40,mk_wind:20,mk_note:38,mk_clap:34,up_shock:28,up_burn:26,up_burst:36,up_frost:26,knife:12,knife_hit:22,plank_set:24,hammer:34,hammer_last:34,g:70,boom:90,bang:60,thunder:200,boss:60,howl:80,slam:50,brute:34,board_break:32,step:16,shuffle:17,stomp:26,casing:10,chopper:80};     // how far each one carries, in metres (default 26)
let ac=null,muted=false,master=null;
const AU={buf:null,base:0,fail:false,last:{},at:{},live:0,amb:{}};
(async()=>{try{const r=await fetch('sound/pack4.mp3?v=4a0f221377');if(!r.ok)throw 0;const raw=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext,b=await new Promise((y,n)=>{const p=new O(1,44100,44100).decodeAudioData(raw,y,n);if(p&&p.then)p.then(y,n)});
  const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.35)i++;if(i>b.sampleRate)throw 0;AU.base=i/b.sampleRate;AU.buf=b}catch(e){AU.fail=true}})(); // a click at the start marks zero, since browsers pad MP3s differently
function audioInit(){ // from a click or key press
  try{const s=navigator.audioSession;if(s&&s.type!=='playback')s.type='playback'}catch(e){}   // iPhone: play even with the ringer switched to silent
  if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:matchMedia('(pointer:coarse)').matches?'interactive':.05})}catch(e){return}}   // computers get a roomier buffer, so a busy machine doesn't break up the sound
  audioWake();mout();}
function audioWake(){if(ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{})}   // iPhone says 'interrupted', not 'suspended', after a lock, call or app switch
for(const t of['pointerdown','pointerup','keydown','touchend','click'])addEventListener(t,audioInit,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(!document.hidden)audioWake();else if(navigator.audioSession&&matchMedia('(pointer:coarse)').matches)ac.suspend().catch(()=>{})});   // a phone must go quiet when you leave the game
function gainTo(dst,v=1){const g=ac.createGain();g.gain.value=v;g.connect(dst);return g}
function lowpass(dst,f){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.connect(dst);return b}
function mout(){if(master)return master;
  master=ac.createGain();master.gain.value=muted?0:SET.vol/100;const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.16;master.connect(lim);lim.connect(ac.destination);
  AU.muf=lowpass(master,20000);AU.world=gainTo(AU.muf);AU.ui=gainTo(master);AU.duck=gainTo(AU.muf);AU.air=gainTo(AU.duck,.8);AU.mus=gainTo(AU.duck,0);     // world and ambience go dull when you are down; menus never do
  const sr=ac.sampleRate,n=Math.floor(sr*1.5),ir=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){lp+=((Math.random()*2-1)*Math.pow(1-i/n,3.4)-lp)*(.55-.4*i/n);d[i]=lp}for(let k=0;k<6;k++)d[Math.floor(sr*(.013+k*rr(.009,.024)))]+=rr(.25,.5)*(k%2?1:-1)}
  AU.verb=ac.createConvolver();AU.verb.buffer=ir;AU.wet=gainTo(AU.muf,.3);AU.verb.connect(AU.wet);return master}
const bearing=(x,z)=>Math.atan2(x-P.x,z-P.z)-Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw));      // 0 = dead ahead
function panOf(x,z){return -Math.sin(bearing(x,z))*.85}
const sget=(t,n,d)=>t[n]!==undefined?t[n]:t[n.split('_')[0]]!==undefined?t[n.split('_')[0]]:d;
// play a sound. o: v volume, x/z/y place in the world, r pitch, j pitch spread, d delay, ui (menu bus), dry, gap (least time between two of these)
function sfx(name,o={}){
  if(!ac||muted||ac.state!=='running')return;const list=SMAP[name];if(!list)return;
  if(!AU.buf){if(AU.fail&&!o.ui)sfxPlain(name,o);return}
  const now=ac.currentTime,t=now+(o.d||0),gap=o.gap===undefined?.025:o.gap;if(t-(AU.at[name]||-9)<gap||(AU.live>44&&name[0]!=='g'&&!name.startsWith('cat_')))return;
  let v=sget(SVOL,name,.5)*(o.v===undefined?1:o.v),pan=o.pan||0,cut=0,far=0;
  if(o.x!==undefined){const dy=Math.abs((o.y===undefined?P.y:o.y)-P.y),dist=Math.hypot(o.x-P.x,o.z-P.z,dy*1.6),R=sget(SRNG,name,26);if(dist>R)return;
    far=dist/R;v*=(1-far*far)/(1+Math.pow(dist/(R*.22),1.4));pan=dist<.8?0:panOf(o.x,o.z)*Math.min(1,dist/3);cut=15000*Math.pow(.13,far);
    // front or back: what is behind you comes through dull and a little quieter, what is ahead stays crisp
    const back=dist<.8?0:clamp((.2-Math.cos(bearing(o.x,o.z)))/.8,0,1),dull=name.startsWith('g_')||name.startsWith('cat_')?1800:900;if(back){if(cut>dull)cut*=Math.pow(dull/cut,back);v*=1-.3*back}
    if(dist>2&&(dy>2.4||blockedLine(o.x,o.z,P.x,P.z,o.y===undefined?P.y:o.y,P.y))){cut=Math.min(cut,name[0]==='g'?3200:1700);v*=.8}}      // behind a wall or on another floor
  if(v<.004)return;AU.at[name]=t;
  let i=Math.floor(Math.random()*list.length);if(list.length>1&&i===AU.last[name])i=(i+1)%list.length;AU.last[name]=i;
  let bank;const j=o.j===undefined?.05:o.j,s=ac.createBufferSource(),g=ac.createGain();bank=name.startsWith('cat_')?CAT:AU;s.buffer=bank.buf;s.playbackRate.value=(o.r||1)*(1+rr(-j,j));g.gain.value=v;s.connect(g);
  let out=g;if(cut){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;out.connect(f);out=f}
  if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);out.connect(p);out=p}
  out.connect(o.ui?AU.ui:AU.world);if(!o.ui&&!o.dry)out.connect(AU.verb);
  AU.live++;s.onended=()=>{AU.live--;g.disconnect();if(out!==g)out.disconnect()};s.start(t,bank.base+list[i][0],list[i][1]);return s}
function sfxPlain(name,o){const g=name[0]==='g';if(g||name==='boom')snd(g?160:80,g?.12:.5,'sawtooth',.12*(o.v||1),.3)}                                  // only if the sound file could not load
// plain synth beep, kept for quick placeholders: prefer sfx()
function snd(f,d,type='triangle',v=.07,slide=.5,pan=0){
  if(!ac||muted)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();mout();let out=AU.world;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(out);out=p}
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d)}
function sndAt(x,z,f,d,type,v,slide){const dist=Math.hypot(x-P.x,z-P.z);snd(f,d,type,v*clamp(1.15-dist/38,.12,1),slide,panOf(x,z))}

/* ---------- [Z31] sound director: watches the game each frame, so solo, host and joined players all hear the same things ---------- */
const SD={bob:0,step:0,rl:false,rk:0,vox:0,shuf:0,amb:4,state:'',boards:0};
// reload steps: [share of the reload, sound, pitch]
const RSTEP={coil:[[.03,'mag_out',1.1],[.3,'mag_in',1.15],[.42,'coil_charge',1],[.9,'bolt',1.1]],gale:[[.03,'bolt',.8],[.2,'air_fill',1],[.56,'air_fill',1.18],[.9,'mag_in',.75]],mag:[[.02,'mag_out'],[.58,'mag_in'],[.86,'bolt']],bow:[[.15,'pump',.8],[.78,'shell_in',.8]],dbarrel:[[.03,'bolt',.8],[.2,'casing'],[.42,'shell_in'],[.58,'shell_in',1.08],[.88,'mag_in',.85]],
  launcher:[[.03,'bolt',.75],[.25,'shell_in',.75],[.45,'shell_in',.8],[.65,'shell_in',.78],[.9,'mag_in',.7]],lmg:[[.02,'mag_out',.8],[.3,'pump',.9],[.62,'mag_in',.8],[.88,'bolt',.85]],magnum:[[.04,'mag_out',1.15],[.12,'casing'],[.55,'shell_in',1.1],[.86,'bolt',1.2]],zap:[[.05,'mag_out',1.2],[.6,'mag_in',1.2],[.82,'dash',.7]]};
const floorKind=()=>{const a=areaName();return/Department|Cinema|Offices|Library|Auditorium|Balcony|Office|Lounge/.test(a)?'step_soft':/Loft|Mezzanine/.test(a)?'step_wood':'step_hard'};
function voiceOf(e){if(!e.vp)e.vp=rr(.9,1.1);return e.vp*(e.fem?1.24:1)}
function zVoice(e,what){ // what: groan | attack | die
  const o={x:e.x,z:e.z,y:e.y,r:voiceOf(e),j:.04,gap:what==='die'?.07:.12};
  if(e.boss){sfx(what==='attack'?'brute':'boss',{...o,r:what==='attack'?.8:1,gap:.6});return}
  if(e.hound){sfx(what==='attack'?'hound_bite':what==='die'?'hound_die':'hound',{...o,r:e.vp});return}
  if(what==='groan'&&e.bloat){sfx('bloat',{...o,r:e.vp});return}
  sfx(what==='groan'?(e.tough?'brute':e.runner?'runner':'groan'):e.tough&&what==='attack'?'brute':what,e.tough&&what!=='groan'?{...o,r:o.r*.82}:o)}
function soundTick(dt){
  if(!ac||!master)return;const t=ac.currentTime,play=state==='play',inGame=play||(NET&&(state==='paused'||state==='draft'));
  if(state!==SD.state){SD.state=state;SD.bob=P.bob}
  AU.muf.frequency.setTargetAtTime(P.down||P.dead?650:inGame&&P.hp<MOD.maxHp*.25?5200:20000,t,.25);
  ambience(dt,play,t);if(!inGame)return;
  // your own feet and hands
  const spd=Math.hypot(P.vx,P.vz),st=Math.floor(P.bob/Math.PI);if(play&&st!==SD.step){SD.step=st;if(!P.air&&spd>1.2&&P.slideT<=0&&!P.down&&!P.dead)sfx(floorKind(),{v:clamp(.35+spd*.075,.3,1.1)*(P.crouch>.5?.4:1),j:.08,dry:true})}
  const W=WEAPONS[cw];if(reloading&&!W.shells){const k=clamp(1-rt/(W.reload*MOD.reload),0,1),q=RSTEP[cw===12?'coil':cw===13?'gale':W.snd]||(cw===1?RSTEP.bow:W.plasma?RSTEP.zap:RSTEP.mag);if(!SD.rl||k<SD.rk)SD.rs=0;while(SD.rs<q.length&&k>=q[SD.rs][0]){const a=q[SD.rs++];sfx(a[1],{r:a[2]||1,j:.03,dry:true})}SD.rk=k;SD.rl=true}else SD.rl=false;
  // the crowd: at most a voice every third of a second, the nearest ones are heard first
  SD.vox-=dt;let near=null,nd=1e9,steps=0;
  for(const e of enemies){if(!e.zombie)continue;const d=Math.hypot(e.x-P.x,e.z-P.z)+Math.abs((e.y||0)-P.y);
    if(e.gv===undefined)e.gv=rr(.3,e.boss?1:5);e.gv-=dt;if(e.gv<=0&&d<(e.boss?50:26)&&d*(e.tough||e.boss?.6:1)<nd){nd=d;near=e}
    const at=e.nt?(e.nfl&2):e.atkT>0;if(at&&!e.pa&&d<24)zVoice(e,'attack');e.pa=at;
    if(e.lx!==undefined){const m=Math.hypot(e.x-e.lx,e.z-e.lz);if(m<1.5)e.sd=(e.sd||0)+m}e.lx=e.x;e.lz=e.z;
    if(e.sd>(e.boss?1.5:e.hound?1.4:.95)*(e.s||1)){e.sd=0;if(d<(e.tough||e.boss?24:15)&&steps++<3&&!e.jmp)sfx(e.tough||e.boss?'stomp':'shuffle',{x:e.x,z:e.z,y:e.y,r:e.boss?.8:e.hound?1.5:1,v:e.hound?.7:1,j:.12,gap:.045})}}
  if(near&&SD.vox<=0){zVoice(near,'groan');near.gv=near.boss?rr(5,9):near.hound?rr(1.6,4):rr(3.5,9);SD.vox=rr(.3,.9)}
  // other players' feet
  if(NET)for(const r of rps.values()){if(r.lx!==undefined){const m=Math.hypot(r.x-r.lx,r.z-r.lz);if(m<2)r.sd=(r.sd||0)+m}r.lx=r.x;r.lz=r.z;if(r.sd>1.95){r.sd=0;if(!r.down&&!r.dead)sfx('step_hard',{x:r.x,z:r.z,y:r.y,v:1.3,j:.1,gap:.04})}}
}
/* room tone: wind outside, machinery hum inside, a deep rumble below ground, and the odd far-off sound */
const AIR={out:{a_wind:.25,a_hum:0,a_deep:.06},in:{a_wind:.035,a_hum:.16,a_deep:.08},dark:{a_wind:0,a_hum:.05,a_deep:.3},menu:{a_wind:.15,a_hum:0,a_deep:.125}},WET={out:.12,in:.3,dark:.5};
function loopOf(n){let a=AU.amb[n];if(a)return a;const[o,d]=SMAP[n][0],sr=AU.buf.sampleRate,b=ac.createBuffer(1,Math.floor(d*sr),sr);b.copyToChannel(AU.buf.getChannelData(0).subarray(Math.round((AU.base+o)*sr),Math.round((AU.base+o)*sr)+b.length),0);
  const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=0;s.buffer=b;s.loop=true;s.connect(g);g.connect(AU.air);s.start();return AU.amb[n]={g,b}}
function ambience(dt,play,t){
  if(!AU.buf)return;const z=state==='menu'?'menu':zoneOf(),A=AIR[z],k=state==='over'?.4:1;for(const n in A)loopOf(n).g.gain.setTargetAtTime(A[n]*k,t,.7);AU.wet.gain.setTargetAtTime(WET[z]||.25,t,.3);
  const heli=play&&obj&&obj.exit&&(obj.step===3||(obj.step===2&&obj.t<14));if(heli||AU.amb.chopper){let v=0,p=0;if(heli){const e=obj.exit.position,d=Math.hypot(e.x-P.x,e.z-P.z);v=(obj.step===3?1:1-obj.t/14)*clamp(1.1-d/70,.18,1)*(z==='out'?.9:.5)}loopOf('chopper').g.gain.setTargetAtTime(v,t,.5)}
  if(!play)return;SD.amb-=dt;if(SD.amb<=0){SD.amb=rr(8,20);const a=rr(0,6.28),o={v:rr(.5,1),pan:Math.sin(a),j:.12};
    sfx(z==='out'?pick(['a_creak','a_moan','howl','a_clang']):z==='dark'?pick(['a_drip','a_drip','a_moan','a_clang']):pick(['a_creak','a_creak','a_clang','a_moan','a_drip']),z==='out'?{...o,v:o.v*.35}:o)}}
/* menus are paper and pencil */
{const btn=e=>e.target&&e.target.closest&&e.target.closest('button:not(:disabled)');let over=null;
 document.addEventListener('pointerover',e=>{const b=btn(e);if(b&&b!==over&&e.pointerType!=='touch'&&!b.closest('#touch'))sfx('scribble',{ui:true,j:.12,gap:.05});over=b});
 document.addEventListener('click',e=>{const b=btn(e);if(b&&!b.closest('#touch'))sfx('stamp',{ui:true,j:.04})})}
/* ---------- announcer: an old school-speaker voice for the hound wave and the power-ups (sound/voice2.mp3, cut up by VMAP) ---------- */
const VMAP={"intro":[0.2,7.345],"hounds":[7.695,1.8346],"ammo":[9.6796,1.7843],"insta":[11.6139,1.7368],"dbl":[13.5007,1.6657],"nuke":[15.3165,1.3217],"carp":[16.7882,1.666],"sale":[18.6042,1.6663]};
const VO={buf:null,base:0};
(async()=>{try{const r=await fetch('sound/voice2.mp3?v=4a0f221377');if(!r.ok)throw 0;const raw=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext,b=await new Promise((y,n)=>{const p=new O(1,44100,44100).decodeAudioData(raw,y,n);if(p&&p.then)p.then(y,n)});
  const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.35)i++;if(i>b.sampleRate)throw 0;VO.base=i/b.sampleRate;VO.buf=b}catch(e){}})();
function voPlay(n,at,v){const[o,d]=VMAP[n],s=ac.createBufferSource(),g=ac.createGain();s.buffer=VO.buf;g.gain.value=v;s.connect(g);g.connect(AU.ui);s.onended=()=>g.disconnect();s.start(at,VO.base+o,d);return d}
// say a line, d seconds from now; lines queue up rather than talk over each other, and music dips under them
function announce(n,d=.35){
  if(!ac||muted||ac.state!=='running'||!VO.buf||!VMAP[n])return;const now=ac.currentTime,at=Math.max(now+d,(AU.voEnd||0)+.1);if(at-now>6)return;
  const end=at+voPlay(n,at,1.25);const w=AU.world.gain;w.cancelScheduledValues(now);w.setTargetAtTime(.6,at,.05);w.setTargetAtTime(1,end-.7,.25);   // gunfire and zombies step back while it talks
  AU.voEnd=end-.5;const g=AU.duck.gain;g.cancelScheduledValues(now);g.setTargetAtTime(.4,at,.05);g.setTargetAtTime(1,end-.6,.3)}
// the hound wave opening: storm, drums and howls, then the voice
function houndIntro(){
  if(!ac||muted||ac.state!=='running')return;
  if(!VO.buf){sfx('thunder',{v:1.1,j:0});sfx('howl',{v:1.6,d:.9,gap:.5});sfx('howl',{v:1,d:1.7,r:1.18,pan:.6,gap:.5});return}
  voPlay('intro',ac.currentTime,.7);announce('hounds',1.5)}

/* ---------- Mr Biscuit's sounds (sound/cat1.mp3): added to SMAP so sfx('cat_meow'|'cat_hiss'|'cat_purr') plays them once loaded ---------- */
const CAT={buf:null,base:0},CMAP={"cat_meow":[[0.2,0.9021],[1.2521,1.35],[2.7521,2.0709]],"cat_hiss":[[4.9729,0.845]],"cat_purr":[[5.968,1.8]]};
Object.assign(SVOL,{cat_meow:1.4,cat_hiss:.8,cat_purr:.9});Object.assign(SRNG,{cat_meow:50,cat_hiss:24,cat_purr:14});
(async()=>{try{const r=await fetch('sound/cat1.mp3?v=4a0f221377');if(!r.ok)throw 0;const raw=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext,b=await new Promise((y,n)=>{const p=new O(1,44100,44100).decodeAudioData(raw,y,n);if(p&&p.then)p.then(y,n)});
  const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.35)i++;if(i>b.sampleRate)throw 0;CAT.base=i/b.sampleRate;CAT.buf=b;Object.assign(SMAP,CMAP)}catch(e){}})();

/* ---------- [Z31] music: a sneaky plucked-string tune in A minor that wakes up with the fight ---------- */
const MU={i:0,next:0,mot:0};
// one bar = 8 steps, in semitones above low A; null is a rest
const MBASS=[[0,null,null,3,null,2,null,null],[0,null,null,-2,null,-4,null,-5],[-4,null,null,0,null,-1,null,null],[-5,null,-5,null,-1,null,2,null]],MWALK=[[0,0,3,0,5,0,6,5],[0,0,3,0,2,0,-2,0],[-4,-4,0,-4,3,-4,2,0],[-5,-5,-1,-5,2,-5,3,-1]],
 MTUNE=[[12,null,15,null,14,12,null,null],[null,null,18,17,15,null,12,null],[12,null,8,null,11,null,12,null],[null,11,null,14,null,17,16,null],[15,14,15,null,12,null,null,null]],MCH=[[0,3,7],[0,3,7],[-4,0,3],[-5,-1,2]];
function mus(n,t,v,semi=0,dur){const[o,d]=SMAP[n][0],r=Math.pow(2,semi/12),s=ac.createBufferSource(),g=ac.createGain();s.buffer=AU.buf;s.playbackRate.value=r;g.gain.value=v;if(dur&&dur<d/r){g.gain.setValueAtTime(v,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur)}s.connect(g);g.connect(AU.mus);s.start(t,AU.base+o,Math.min(d,(dur||9)*r));s.onended=()=>g.disconnect()}
function musicHeat(){if(state==='menu')return 0;if(state==='over')return -1;const boss=!!theBoss();return boss?3:houndRound&&enemies.length||obj.step===2?2:enemies.length>7?2:enemies.length>1?1:0}
function updateMusic(){
  if(!ac||!master||!AU.buf)return;const now=ac.currentTime,play=state==='play',h=musicHeat();AU.mus.gain.setTargetAtTime(SET.mus/100*(state==='menu'?.95:play||state==='draft'?.4:.3),now,.4);
  if(muted||SET.mus<=0||ac.state!=='running'){MU.next=0;return}if(MU.next<now)MU.next=now+.08;   // late: skip ahead, never fire the missed notes in a clump
  while(MU.next<now+.5){/* booked half a second ahead, so a slow frame leaves no hole */const i=MU.i%8,bar=Math.floor(MU.i/8)%4,four=Math.floor(MU.i/32),t=MU.next,step=[.33,.36,.27,.2,.235][h+1],sw=i%2?step*.16:0,T=t+sw,hum=()=>rr(.85,1.1);MU.i++;MU.next+=step;
    if(h<0){if(i===0)mus('m_bow',T,.22,MCH[bar][0]-(bar?0:0),step*9);if(i%4===0)mus('m_bass',T,.35,MBASS[bar][0]||0);continue}
    const b=(h>=2?MWALK:MBASS)[bar][i];if(b!==null)mus('m_bass',T,(h>=2?.5:.6)*hum()*(i%4?.8:1),h===3?b-(b>2?12:0):b);
    if(h===0){if(i===0)MU.mot=Math.random()<.7?pick(MTUNE):null;const m=MU.mot&&MU.mot[i];if(m!==null&&m!==undefined&&four%4!==3)mus('m_pizz',T,.3*hum(),m-12+(bar===2?-4:0)*0);if(i%2===0)mus('tick',T,i%4?.05:.09);if(i===0&&bar%2===0)mus('m_bow',T,.1,MCH[bar][1]+0,step*16)}
    else{if(i===0||(i===3&&bar%2)||(h>1&&i===4))mus('m_kick',T,h>1?.6:.42);if(i%4===2)mus(h>1?'m_snare':'m_brush',T,h>1?.32:.3);if(i%2)mus('m_brush',T,.16*hum());
      if(bar===3&&i>4)mus('m_tom',T,.3,(i-5)*-2);
      if(h===1){if(i===0)MU.mot=pick(MTUNE);const m=MU.mot&&MU.mot[i];if(m!=null&&four%2)mus('m_pizz',T,.24*hum(),m-12)}
      if(h>=2){mus(i%2?'m_pizz':'m_pizz2',T,.13*hum(),MCH[bar][i%3]+(i%2?0:-12)+(four%2?0:0));if(i===0)mus('m_trem',T,.2,MCH[bar][1],step*8);if(i===0&&four%2)mus('m_trem',T,.14,MCH[bar][2],step*8)}
      if(h===3&&i===0){mus('m_bow',T,.34,bar%2?6-12:-12,step*8);if(bar===0)mus('m_bell',T,.22,-5)}}
  }}

/* ---------- gunshots [Z31]: WEAPONS[i].snd names a 'g_...' sound in the pack; music and room tone dip under them ---------- */
function gunSnd(kind,vol=1){const n='g_'+kind;sfx(SMAP[n]?n:'g_pistol',{v:vol,j:.035,gap:.02});gunDuck(.55);if(!/shotgun|dbarrel|bow|launcher|zap|sniper|magnum/.test(kind))sfx('casing',{d:rr(.38,.5),v:rr(.5,1),j:.12,gap:.05})}
function gunDuck(k){if(!AU.duck||ac.currentTime<(AU.voEnd||0))return;const g=AU.duck.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.012);g.setTargetAtTime(1,t+.12,.35)}
function gunAt(kind,x,z,vol=1){const n='g_'+kind;sfx(SMAP[n]?n:'g_pistol',{x,z,v:vol,j:.035,gap:.02})}
const clack=(f=1500,v=.15)=>sfx(f>1700?'bolt':f<1200?'mag_out':'shell_in',{v:clamp(v*5,.2,1)});   // older calls
function bowSnd(){sfx('g_bow')}
function boomSnd(v,pan=0){sfx(v>.24?'boom':'bang',{v:clamp(v*2.6,.15,1),pan})}
