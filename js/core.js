/* the merged art style, a test that only developer mode can switch on (Settings are read once, when the page loads) */
const MERGED=(()=>{try{const v=JSON.parse(localStorage.getItem('wm-dev')||'{}');return!!(v.on&&v.mix&&sessionStorage.getItem('wm-devok')==='1')}catch(e){return false}})();
// pictures that have a version in the merged style
const MERGEP=n=>MERGED&&/^(g-(smg|rifle|pistol)|p-(crates|stuff))(-fine)?$/.test(n)?'mix/'+n:MERGED&&/^z-(beanie|bloater|bobgirl|flannel|girl|guard|punk|slow|sprinter|teen|worker)(-fine)?$/.test(n)?'mix/'+n.replace('-fine',''):n;
/* core.js: page helpers, settings storage, renderer and scene. */
const $=id=>document.getElementById(id);
if(typeof THREE==='undefined'){$('ov-msg').textContent='Could not load the 3D engine. Try reloading.';throw new Error('three.js missing')}
let markLoaded;const LOADED=new Promise(r=>{markLoaded=r}); // settles when every file has run; anything asynchronous at load time must wait for it
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rr=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- [Z25] settings: volume, music, FOV, quality, key bindings ---------- */
const SET={vol:80,mus:50,fov:75,afov:100,q:'high',fxaa:false,inv:false,full:true,mb:50,aa:true,aas:100,fps:false,fpsc:'tl',binds:{}};
try{const v=JSON.parse(localStorage.getItem('wm-set')||'{}');for(const k in SET)if(typeof v[k]===typeof SET[k]&&v[k]!==null)SET[k]=v[k]}catch(e){}
SET.vol=clamp(SET.vol,0,100);SET.mus=clamp(SET.mus,0,100);SET.fov=clamp(SET.fov,60,100);SET.afov=clamp(SET.afov,70,130);SET.aas=clamp(SET.aas,25,150);SET.mb=clamp(SET.mb,0,100);if(!['low','medium','high','ultra'].includes(SET.q))SET.q='high';
const saveSet=()=>{try{localStorage.setItem('wm-set',JSON.stringify(SET))}catch(e){}};
// [V27] Very High ('ultra') is a choice on computers and, since [V40], on phones. GQ.cut counts the levels visuals.js has stepped down by itself because the frame rate was too low
const GQ={cut:0,q:SET.q},ULTRA=()=>SET.q==='ultra'&&!GQ.cut;
const pixRatio=()=>{const d=devicePixelRatio||1;if(ULTRA())return Math.max(Math.min(d,1.5),Math.min(Math.max(1.5,Math.min(d,2)),Math.sqrt(9.2e6/(innerWidth*innerHeight))));return SET.q==='low'?Math.min(d,1)*.65:SET.q==='medium'?Math.min(d,1):Math.min(d,1.5)};
const BINDS=[['Forward','KeyW'],['Back','KeyS'],['Left','KeyA'],['Right','KeyD'],['Sprint','ShiftLeft'],['Jump','Space'],['Crouch','KeyC'],['Reload','KeyR'],['Use / buy','KeyE'],['Map (Student)','Digit3'],['Grenade','KeyG'],['Monkey Bomb','KeyT'],['Melee','KeyV'],['Last weapon / hold for wheel','KeyX'],['Flashlight','KeyZ'],['Fire mode','KeyB'],['Mute','KeyM'],['Pause','KeyP']];
let KM={};
function buildKM(){KM={};for(const[,c]of BINDS)if(SET.binds[c]&&SET.binds[c]!==c)KM[c]=KM[c]||'none';for(const[,c]of BINDS){const b=SET.binds[c];if(b&&b!==c)KM[b]=c}}
buildKM();const mapKey=c=>KM[c]||c; // physical key -> the game's own key

/* ---------- renderer / scene ---------- */
const renderer=new THREE.WebGLRenderer({antialias:false,depth:false,stencil:false,powerPreference:'high-performance'}) /* [V36] the scene is drawn off screen, the canvas only gets the finished picture */;renderer.debug.checkShaderErrors=location.hostname==='127.0.0.1';
renderer.setPixelRatio(pixRatio());
renderer.setSize(innerWidth,innerHeight);
$('game').appendChild(renderer.domElement);
const canvas=renderer.domElement;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xe9e3d5);
scene.fog=new THREE.Fog(0x0b0a12,3,30);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,0.05,250);
camera.rotation.order='YXZ';
scene.add(camera);
const hemi=new THREE.HemisphereLight(0xc8d2ff,0x4a4650,.22);scene.add(hemi);
const sun=new THREE.DirectionalLight(0x9fb4ff,0.1);sun.position.set(20,40,10);scene.add(sun);
const torch=new THREE.SpotLight(0xfff1d6,0,30,Math.PI/5,.6,1.6);torch.position.set(.25,-.15,0);camera.add(torch);
let flashOn=true;
{const tt=new THREE.Object3D();tt.position.set(0,-.4,-6);camera.add(tt);torch.target=tt}

const grad=new THREE.DataTexture(new Uint8Array([110,190,255]),3,1,THREE.LuminanceFormat);
grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=c=>new THREE.MeshToonMaterial({color:c,gradientMap:grad});
const outlineMat=new THREE.MeshBasicMaterial({color:0x22223b,side:THREE.BackSide});
function outlined(m,t=0.07){const o=new THREE.Mesh(m.geometry,outlineMat);o.scale.setScalar(1+t*(MERGED?1:.7));m.add(o);return m}
