/* state.js: shared game state. */
/* ---------- state ---------- */
let state='menu',lockedOnce=false,fallback=false;
const keys={};let mouseDown=false;
let ammo=WEAPONS[0].mag,reloading=false,rt=0,cd=0,recoil=0,flash=0;
let score=0,wave=0,waveTotal=0,toSpawn=0,spawnT=0,waveDelay=1.5,kills=0;
let mode='zombie';
const MOD={};function resetMods(){Object.assign(MOD,{dmg:1,reload:1,mag:0,rate:1,maxHp:100,regenDelay:4.5,regenRate:28,vamp:0,blast:1,spread:1,speed:1,headHeal:0,volatile:0,stacks:{}})}resetMods();
const magOf=i=>WEAPONS[i].proj?1:WEAPONS[i].fix?WEAPONS[i].mag:Math.round(WEAPONS[i].mag*(1+MOD.mag)*(upg[i]?1.5:1));
let houndRound=false,nextHound=6,lastHound=null,houndFlashT=4; // [Z2]
let combo=0,comboT=0,multiN=0,multiT=0,cash=0,waveHurt=false,waveDone=false,secondWind=false,invulnT=0,curInteract=null;
const owned=WEAPONS.map(()=>true),reserve=WEAPONS.map(()=>1/0),RESMAX=[96,14,240,180,48,48,300,80,168,35,36,18,12,8],pu={insta:0,dbl:0,sale:0},perksOwned={};
let xp=0;try{xp=+localStorage.getItem('wm-xp')||0}catch(e){}
const bestWave={base:0,zombie:0};for(const k in bestWave){try{bestWave[k]=+localStorage.getItem('wm-bestwave-'+k)||0}catch(e){}}
function levelInfo(x){let lv=1,need=500;while(x>=need){x-=need;lv++;need=500+lv*150}return{lv,cur:Math.floor(x),need}}
const START=SCHOOL?SCHOOL.start:MAP==='mall'?[17,10]:[-4,16];                        // where players begin
const BEST_KEY={base:'meadowmayhem-best',zombie:'warehouse-zombies-best'},bests={base:0,zombie:0};
for(const k in BEST_KEY){try{bests[k]=+localStorage.getItem(BEST_KEY[k])||0}catch(e){}}
const enemies=[],shots=[],parts=[],tracers=[],hearts=[],arrows=[],corpses=[],drops=[];

P.ND=ND;
