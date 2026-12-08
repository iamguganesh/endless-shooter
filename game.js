const $=id=>document.getElementById(id),cv=$('c');let g=cv.getContext('2d',{alpha:false});
let W,H,U,vg,DPR=1,needDraw=true,hBuilt=0,hFull=true,lowQ=false,homeMode=true;
const wantDpr=()=>lowQ?1:Math.min(devicePixelRatio||1,homeMode?1.25:1.5);
function rs(){const d=wantDpr();DPR=d;hBuilt=0;hFull=true;needDraw=true;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(d,0,0,d,0,0);U=Math.min(W,H*.8)/10;
 vg=document.createElement('canvas');vg.width=W;vg.height=H;const c=vg.getContext('2d'),r=c.createRadialGradient(W/2,H*.55,Math.min(W,H)*.3,W/2,H*.55,Math.max(W,H)*.75);r.addColorStop(0,'#0000');r.addColorStop(1,'#000a');c.fillStyle=r;c.fillRect(0,0,W,H)}
addEventListener('resize',rs);rs();
const API=window.LEADERBOARD_URL||'';
const api=(p,o)=>fetch(API+p,o).then(r=>r.json()),post=(p,b)=>api(p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});
const PID=(()=>{let p=localStorage.pid;if(!p){p=typeof crypto!='undefined'&&crypto.randomUUID?crypto.randomUUID():'p'+Math.random().toString(36).slice(2)+Date.now().toString(36);try{localStorage.pid=p}catch(e){}}return p})();
let runTok=null,lbEl=null,lbEnd=0,lbOff=0,lbTab='season';
const ld=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch(e){return d}},sv=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
let best=+ld('best',0),gems=+ld('gems',+ld('cores',0)*25),inv=ld('inv',{g:3,f:2,c:0,h:0,k:0}),st=ld('st',{kills:0,runs:0,boss:0,throws:0,picks:0}),ach=ld('ach',{}),skin=+ld('skin',0),cos=+ld('cos',0),mute=+ld('mute',0),own=ld('own',{0:1}),efx=+ld('efx',0),outf=+ld('outf',0),ownO=ld('ownO',{}),exs=ld('exs',{champ:[],elite:[]}),efxPrev=-1,outPrev=-1;
const TIERS=[['Heroic','#55ccff',0],['Epic','#bb66ff',1000],['Legendary','#ffbb22',3000],['Mythic','#ff4455',6000],['Grand','#ffffff',10000]];
const GP=['No perk','Rapid Fire x1','+ Shield 10s','+ Double damage','All perks'],CP=['No perk','+10% speed','+20 max HP','+50% longer powerups','All perks + cape'];
const tierOf=b=>TIERS.reduce((r,x,i)=>b>=x[2]?i:r,0);
if(tierOf(best)<skin)skin=0;if(tierOf(best)<cos)cos=0;if(!own[efx])efx=0;if(outf&&!ownO[outf])outf=0;
// gun shapes: [x,y,w,h,color] units of k. color 0 metal,1 skin accent,2 wood,3 light metal,4 black,5 glass
const PST=[['p',3,.0,-.01,.56,-.01,.56,.06,.22,.06,.2,.12,.02,.12],['p',0,-.02,-.17,.64,-.17,.7,-.11,.7,-.01,-.02,-.01],[.7,-.12,.07,.07,4],['p',2,.04,.05,.26,.05,.17,.42,-.03,.42],['p',4,.26,.06,.42,.06,.4,.11,.3,.15,.26,.13],[.31,.08,.03,.07,4],[.1,-.14,.45,.035,1],[.62,-.22,.04,.05,4],[.02,-.22,.06,.05,4]];
const WP=[
{n:'Pistol',at:0,rate:3,d:10,p:1,len:.8,sh:PST},
{n:'Double Pistol',at:200,rate:3,d:10,p:2,dbl:1,len:.8,sh:PST},
{n:'Shotgun',at:500,rate:1.6,d:9,p:5,len:1.4,sh:[['p',2,-.62,-.02,-.1,-.04,-.1,.14,-.58,.2,-.66,.1],[-.68,.0,.06,.22,4],['p',0,-.1,-.14,.46,-.14,.46,.1,-.1,.1],[.1,-.1,.14,.05,4],[.46,-.1,.85,.09,3],[.46,.0,.72,.07,0],['p',2,.58,-.01,.96,-.01,.98,.14,.6,.14],[1.31,-.12,.05,.13,4],[1.25,-.17,.03,.05,5],['p',4,.0,.1,.2,.1,.18,.17,.04,.17],[0,-.12,.42,.03,1]]},
{n:'Rifle',at:1000,rate:5,d:16,p:1,len:1.7,sh:[['p',2,-.6,-.06,-.12,-.1,-.12,.1,-.6,.2],[-.64,-.06,.05,.26,4],['p',0,-.12,-.16,.74,-.16,.74,.04,-.12,.06],['p',3,.74,-.14,1.3,-.12,1.3,.04,.74,.06],[.76,-.18,.52,.04,4],[1.3,-.08,.28,.07,4],['p',4,1.56,-.12,1.68,-.12,1.68,0,1.56,0],['p',4,.26,.04,.48,.04,.56,.3,.5,.46,.34,.44,.34,.3],['p',2,.02,.04,.2,.04,.14,.36,-.04,.34],['p',4,.22,.06,.36,.06,.34,.14,.26,.16],[-.02,-.24,.32,.07,0],[.28,-.34,.3,.15,4],[.56,-.33,.04,.13,5],[.32,-.2,.2,.05,4],[.1,-.13,.58,.035,1],[.22,-.1,.16,.04,4]]},
{n:'SMG',at:1800,rate:11,d:8,p:1,len:1.4,sh:[[-.56,-.07,.44,.04,4],[-.58,-.08,.04,.2,4],['p',0,-.12,-.15,.62,-.15,.66,-.1,.66,.1,-.12,.1],[.62,-.14,.4,.2,3],[.7,-.07,.04,.06,4],[.8,-.07,.04,.06,4],[.9,-.07,.04,.06,4],['p',4,1.02,-.12,1.4,-.14,1.4,.04,1.02,.06],['p',4,.2,.1,.38,.1,.4,.58,.22,.58],['p',2,-.02,.1,.14,.1,.08,.4,-.08,.38],['p',2,.66,.06,.78,.06,.78,.3,.66,.3],[0,-.22,.5,.06,3],[.5,-.22,.04,.06,4],[-.02,-.12,.62,.035,1]]},
{n:'Sniper',at:2500,rate:.9,d:80,p:1,pierce:1,range:12,len:2.1,sh:[['p',2,-.78,-.04,-.1,-.12,-.1,.12,-.7,.2],[-.62,-.17,.32,.07,2],[-.82,-.05,.06,.26,4],['p',0,-.1,-.15,.62,-.15,.62,.08,-.1,.1],['p',3,.62,-.1,1.95,-.09,1.95,-.02,.62,-.01],['p',4,1.95,-.13,2.14,-.13,2.14,.02,1.95,.02],[0,-.42,.95,.15,4],['p',4,.95,-.45,1.08,-.47,1.08,-.25,.95,-.27],[1.06,-.44,.04,.17,5],['p',4,-.1,-.44,0,-.45,0,-.27,-.1,-.28],[-.1,-.42,.03,.13,5],[.4,-.5,.1,.08,3],[.08,-.27,.07,.15,4],[.74,-.27,.07,.15,4],[.3,-.08,.16,.05,3],[.46,-.1,.05,.09,3],[.18,.06,.14,.22,4],['p',4,1.2,0,1.25,0,1.35,.38,1.3,.38],['p',4,1.2,0,1.25,0,1.12,.38,1.07,.38],['p',2,-.1,.08,.1,.08,.04,.38,-.14,.34],[0,-.12,.6,.035,1]]},
{n:'Launcher',at:3200,rate:1.3,d:40,p:1,r:1.6,len:1.5,sh:[['p',3,-.45,-.28,-.55,-.34,-.55,.34,-.45,.28],[-.45,-.2,1.6,.4,0],['p',3,1.15,-.26,1.34,-.32,1.34,.32,1.15,.26],['p',1,1.34,-.12,1.52,0,1.34,.12],[0,-.2,.08,.4,3],[.55,-.2,.08,.4,3],[.8,-.2,.18,.4,1],['p',4,.1,-.22,.5,-.22,.46,-.34,.16,-.34],[.2,-.4,.2,.06,5],['p',2,.5,.2,.64,.2,.62,.46,.5,.46],['p',2,0,.2,.14,.2,.08,.44,-.06,.42]]},
{n:'Machine Gun',at:4500,rate:14,d:12,p:1,len:1.8,sh:[['p',2,-.66,-.05,-.1,-.1,-.1,.12,-.6,.2],[-.7,-.06,.05,.26,4],['p',0,-.1,-.16,.8,-.16,.8,.14,-.1,.14],['p',0,0,-.26,.55,-.26,.5,-.18,.05,-.18],[.8,-.18,.55,.28,0],[.88,-.12,.05,.05,4],[.98,-.12,.05,.05,4],[1.08,-.12,.05,.05,4],[1.18,-.12,.05,.05,4],[1.35,-.09,.3,.1,3],['p',4,1.65,-.14,1.82,-.14,1.82,.04,1.65,.04],['p',1,.14,.14,.62,.14,.62,.5,.14,.5],[.3,.04,.1,.12,3],[.42,.06,.1,.1,3],[.52,.05,.08,.1,3],['p',4,1,.1,1.05,.1,1.12,.42,1.06,.42],['p',4,1,.1,1.05,.1,.92,.42,.86,.42],['p',4,-.1,.14,.08,.14,.02,.42,-.14,.4],[0,-.13,.75,.035,1]]},
{n:'Big Launcher',at:7000,rate:1.6,d:90,p:1,r:2.4,len:2.1,sh:[['p',3,-.5,-.34,-.64,-.42,-.64,.42,-.5,.34],[-.5,-.28,1.95,.56,0],['p',1,1.45,-.36,1.75,-.36,2.08,0,1.75,.36,1.45,.36],[.2,-.28,.1,.56,3],[.75,-.28,.1,.56,3],[.35,-.28,.3,.1,1],[.1,-.5,.55,.16,4],[.62,-.49,.05,.14,5],[.18,-.34,.08,.08,4],[.5,-.34,.08,.08,4],['p',2,.15,.28,.3,.28,.26,.56,.12,.54],['p',2,.9,.28,1.05,.28,1.03,.52,.92,.52]]}];
const TD=[
[[-.12,-.07,.2,.14,3],[0,-.1,.64,.2,0],[.64,-.05,.1,.1,4],[.1,-.02,.45,.04,1]],
[[-.12,-.07,.2,.14,3],[0,-.1,.64,.2,0],[.64,-.05,.1,.1,4],[.1,-.02,.45,.04,1]],
[[-.64,-.1,.54,.2,2],[-.1,-.12,.56,.24,0],[.46,-.06,.88,.12,3],[.56,-.15,.4,.3,2],[1.32,-.08,.07,.16,4],[0,-.03,.42,.05,1]],
[[-.62,-.1,.5,.2,0],[-.12,-.13,.84,.26,0],[.72,-.11,.56,.22,3],[1.28,-.05,.32,.1,4],[1.58,-.08,.1,.16,4],[.28,-.1,.36,.2,4],[.62,-.09,.04,.18,5],[0,-.03,.7,.06,1],[.28,.1,.2,.12,4]],
[[-.56,-.07,.46,.05,4],[-.56,.02,.46,.05,4],[-.12,-.12,.76,.24,0],[.62,-.11,.4,.22,3],[1,-.09,.42,.18,4],[.2,.1,.2,.1,4],[0,-.03,.6,.05,1]],
[[-.8,-.09,.7,.18,2],[-.1,-.12,.72,.24,0],[.6,-.04,1.4,.08,3],[1.98,-.1,.16,.2,4],[0,-.1,.95,.2,4],[.95,-.11,.07,.22,5],[-.07,-.1,.07,.2,5],[.4,-.19,.1,.08,3],[.4,.11,.1,.08,3],['p',4,1.2,0,1.28,0,1.5,.55,1.42,.57],['p',4,1.2,0,1.28,0,1.5,-.55,1.42,-.57],[0,-.03,.6,.05,1]],
[[-.45,-.2,1.6,.4,0],[-.57,-.26,.12,.52,3],['p',3,1.15,-.26,1.34,-.34,1.34,.34,1.15,.26],['p',1,1.34,-.12,1.54,0,1.34,.12],[0,-.2,.08,.4,3],[.55,-.2,.08,.4,3],[.8,-.2,.18,.4,1],[.1,-.1,.42,.2,4]],
[[-.68,-.1,.58,.2,2],[-.1,-.15,.9,.3,0],[.8,-.16,.55,.32,0],[.88,-.08,.05,.16,4],[.98,-.08,.05,.16,4],[1.08,-.08,.05,.16,4],[1.35,-.05,.32,.1,3],[1.65,-.1,.17,.2,4],[.15,.14,.5,.34,1],[.3,.08,.1,.08,3],[0,-.08,.5,.16,0],['p',4,1,0,1.06,0,1.2,.5,1.14,.52],['p',4,1,0,1.06,0,1.2,-.5,1.14,-.52],[0,-.03,.75,.05,1]],
[[-.5,-.28,1.95,.56,0],[-.64,-.4,.14,.8,3],['p',1,1.45,-.36,1.75,-.36,2.08,0,1.75,.36,1.45,.36],[.2,-.28,.1,.56,3],[.75,-.28,.1,.56,3],[.35,-.28,.3,.1,1],[.1,-.12,.55,.24,4],[.62,-.1,.05,.2,5]]];
WP.forEach((w,i)=>w.td=TD[i]);
const ET={n:{hp:30,sp:2,sc:1,dm:10,pt:10,c:'#ee3333'},f:{hp:20,sp:4.2,sc:.8,dm:8,pt:15,c:'#ff9900'},b:{hp:160,sp:1.2,sc:1.8,dm:25,pt:50,c:'#aa22ee'},j:{hp:40,sp:2.4,sc:1,dm:12,pt:20,c:'#d946a8'},
 s:{hp:25,sp:2,sc:1,dm:20,pt:40,c:'#44aadd'},x:{hp:25,sp:3.4,sc:.9,dm:30,pt:25,c:'#ffdd00'},h:{hp:70,sp:1.8,sc:1.3,dm:22,pt:35,c:'#cc8800'},B:{hp:500,sp:1.3,sc:2.6,dm:35,pt:300,c:'#dd2222'}};
const PU=[{k:'heal',c:'#44ee44',s:'+'},{k:'run',c:'#44ccff',s:'RUN'},{k:'boost',c:'#ffdd33',s:'x2'},{k:'jump',c:'#cc66ff',s:'JMP'}];
const TH=[{k:'g',n:'Grenade',i:'💣',cost:3000,c:'#4a7a3a',d:'Big blast'},{k:'f',n:'Fire Bottle',i:'🍾',cost:2500,c:'#ee8822',d:'Burning ground for 5s'},{k:'c',n:'Cryo Bomb',i:'❄️',cost:5000,c:'#77ccff',d:'Freezes a crowd for 4s'},
 {k:'h',n:'Gravity Bomb',i:'🌀',cost:8000,c:'#aa44ff',d:'Pulls enemies in, then blasts'},{k:'k',n:'Cluster Bomb',i:'🎇',cost:6500,c:'#ee9900',d:'Splits into 6 blasts'}];
const EFX=[{n:'Standard',r:0,price:0,gate:0,i:'🔫',d:'Classic tracers'},
{n:'Spark Coil',r:0,price:25000,gate:0,i:'✨',d:'POWER: 15% of hits arc to a nearby enemy'},
{n:'Inferno Evo',r:1,price:60000,gate:1000,i:'🔥',d:'POWER: hits set enemies on fire for 3s'},
{n:'Blast Core',r:2,price:120000,gate:3000,i:'💥',d:'POWER: every hit splashes nearby enemies'},
{n:'Storm Arc',r:3,price:250000,gate:6000,i:'⚡',d:'POWER: lightning chains to 3 nearby enemies'},
{n:'Void Relic',r:4,price:600000,gate:10000,i:'🌌',d:'POWER: every 12th shot opens a black hole'},
{n:'Frost Shard',r:1,price:70000,gate:1000,i:'🧊',d:'POWER: 20% chance to freeze on hit'},
{n:'Blood Fang',r:3,price:280000,gate:6000,i:'🩸',d:'POWER: every kill heals 2 HP'},
{n:'Solar Relic',r:4,price:750000,gate:10000,i:'☀️',d:'POWER: every 10th shot is a 3x piercing solar beam'},
{n:'Champion Gold',r:4,price:0,gate:0,ex:1,i:'👑',d:'POWER: golden rounds, kills drop 25% more diamonds'},{n:'Elite Silver',r:3,price:0,gate:0,ex:1,i:'🥈',d:'POWER: silver rounds, +10% fire rate'}];
const ARTORD=EFX.map((_,i)=>i).filter(i=>i&&!EFX[i].ex).sort((a,b)=>EFX[a].price-EFX[b].price);
const OUT=[{n:'None',r:0,price:0,gate:0,c:'#55ccff',i:'🙂',d:'Use your score costume'},
{n:'Ninja',r:1,price:40000,gate:1000,c:'#2a2a33',i:'🥷',d:'PERK: +20% move speed'},
{n:'Knight',r:2,price:90000,gate:3000,c:'#9aa7b8',i:'🛡️',d:'PERK: +40 max HP'},
{n:'Pyro',r:3,price:180000,gate:6000,c:'#ff7a1a',i:'🔥',d:'PERK: fire aura burns nearby enemies'},
{n:'Cyber Overlord',r:4,price:400000,gate:10000,c:'#33e0ff',i:'🤖',d:'PERK: diamond magnet x2 and +20% damage'},
{n:'Season Champion',r:4,price:0,gate:0,ex:1,c:'#ffd700',i:'👑',d:'PERK: +15% damage'},{n:'Season Elite',r:3,price:0,gate:0,ex:1,c:'#b8c4ff',i:'⭐',d:'PERK: +10% speed and +20 max HP'}];
const bodyCol=()=>outf?OUT[outf].c:TIERS[cos][1];
const GR={n:[12,40],f:[20,50],j:[20,50],x:[25,60],s:[30,70],h:[35,75],b:[50,120],B:[400,900]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=a=>a[Math.floor(Math.random()*a.length)],hash=(i,j)=>((i*73856093)^(j*19349663))>>>0;
let S='home',paused=false,score=0,hp=100,maxHp=100,t=0,en=[],fx=[],pa=[],mines=[],sup=[],pk=[],gh=[],dn=[],th=[],zn=[],ev=null,evT=12,shield=0,rapidT=0,rapidLeft=0,cd=0,sp=1,dmgMul=1,flash=0,id=0,kL=0,kR=0,kU=0,kD=0,joy=null,SX=0,SY=0,wOv=null;
let supT=20,pkT=4,runT=0,boostT=0,jumpT=0,bossN=0,bn='',bnT=0,shake=0,spdMul=1,puMul=1,thSel=0,achT=1;
let pxp=0,plv=1,ups={},lvQ=0,allies=[],allyAt=60,dropN=0,supAt=180,hstop=0,gunCol=null,lastK=0,novaT=6;
let kRun=0,comboN=0,comboT=0,maxCombo=0,snipeMax=0,frzMax=0,supCalled=0,coresRun=0,newAch=[],newSkin='';
const P={x:0,y:0,fa:0,ph:0,a:-1.57,z:0,vz:0,air:0,fl:0,rc:0,land:0,run:0,mx:0};
let gm=[],lastG=0,magR=2.8,auraT=0,vc=0;
let hRing,hSp,hSky,hFar,hNear,hGlow,hGlowKey=-1,hEn=[],hpar=[],hTr=null,hFire=1.2,homeAcc=0,frameN=0,panelOpen=false,gfx=+ld('gfx',0),fpsV=0,fpsA=0,fpsN=0,sT=0,homeSeasEnd=0,homeOff=0;
const hStars=[],hEm=[],showFps=typeof location!='undefined'&&/[?&]fps/.test(location.search);
for(let i=0;i<16;i++)hStars.push([Math.random(),Math.random()]);for(let i=0;i<20;i++)hEm.push({x:Math.random(),y:Math.random(),v:.4+Math.random()});
lowQ=gfx==1;if(lowQ)rs();
const wpn=()=>wOv||WP.reduce((r,w)=>score>=w.at?w:r,WP[0]);
const CYF=.5,angLerp=(a,b,s)=>{let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));return a+d*Math.min(1,s)};
const S2=(x,y)=>{SX=W/2+(x-P.x)*U;SY=H*CYF+(y-P.y)*U};
const ks=(sy,sc)=>U*.6*(sc||1);
const nearest=(x,y,r)=>{let b=null;for(const e of en)if(!e.dead){const d=Math.hypot(e.x-x,e.y-y);if(d<r){r=d;b=e}}return b};
// ---------- audio
let AX=null,lastS=0;
function sfx(f,d,ty,v,sl){if(mute)return;try{AX=AX||new(window.AudioContext||window.webkitAudioContext)();const o=AX.createOscillator(),n=AX.createGain(),c=AX.currentTime;o.type=ty||'square';o.frequency.setValueAtTime(f,c);o.frequency.exponentialRampToValueAtTime(Math.max(30,f*(sl||.5)),c+d);n.gain.setValueAtTime(v||.04,c);n.gain.exponentialRampToValueAtTime(.001,c+d);o.connect(n);n.connect(AX.destination);o.start(c);o.stop(c+d)}catch(e){}}
function shotSfx(w){const n=performance.now();if(n-lastS<70)return;lastS=n;if(w.r)sfx(140,.25,'sawtooth',.07,.3);else if(w.pierce)sfx(600,.3,'sawtooth',.05,.15);else sfx(260+Math.random()*80,.07,'square',.025,.4)}
// ---------- achievements
const bs=()=>Math.max(best,Math.floor(score));
const AC=[['first','First Blood','Defeat 1 enemy',5,()=>st.kills>=1],['k100','Crowd Control','Defeat 100 enemies in total',20,()=>st.kills>=100],['k1000','Slayer','Defeat 1000 enemies in total',80,()=>st.kills>=1000],
['t60','Survivor','Survive 60 seconds in one run',15,()=>t>=60],['t180','Marathon','Survive 3 minutes in one run',50,()=>t>=180],['boss','Boss Hunter','Defeat a boss',50,()=>st.boss>=1],
['snipe','Line Shot','Hit 5 enemies with one sniper shot',30,()=>snipeMax>=5],['bomb','Bomb Squad','Throw 10 explosives',20,()=>st.throws>=10],['freeze','Cold Snap','Freeze 8 enemies with one Cryo Bomb',25,()=>frzMax>=8],
['scav','Scavenger','Pick up 10 powerups',15,()=>st.picks>=10],['combo','Combo Master','Reach a 25 kill combo',25,()=>maxCombo>=25],['air','Air Support','Call in a support drop',20,()=>supCalled>0],
['r1','Epic Rank','Reach 1000 score',20,()=>bs()>=1000],['r2','Legendary Rank','Reach 3000 score',40,()=>bs()>=3000],['r3','Mythic Rank','Reach 6000 score',80,()=>bs()>=6000],['r4','Grand Rank','Reach 10000 score',150,()=>bs()>=10000]];
const AR=a=>a[3]*25;
function checkAch(){for(const a of AC)if(!ach[a[0]]&&a[4]()){ach[a[0]]=1;gems+=AR(a);coresRun+=AR(a);newAch.push(a[1]+'  +'+AR(a));toast('🏆 '+a[1]+'  +'+AR(a)+' 💎');sv('ach',ach);sv('gems',gems)}}
let toastT=0;function toast(m){const e=$('toast');e.textContent=m;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,2600)}
// ---------- run control
// ---------- run upgrades, allies, hit feel
const ul=id=>ups[id]||0,XPN=l=>10+l*l*4+l*8;
const UPS=[
{id:'dmg',n:'Heavy Rounds',i:'💥',max:5,d:l=>'+'+15*l+'% damage'},
{id:'rate',n:'Rapid Trigger',i:'⚡',max:5,d:l=>'+'+12*l+'% fire rate'},
{id:'multi',n:'Twin Shot',i:'🔱',max:3,d:l=>'shots also hit '+l+' more enem'+(l>1?'ies':'y')},
{id:'pierce',n:'Piercing',i:'🏹',max:3,d:l=>'bullets pass through '+l+' enem'+(l>1?'ies':'y')},
{id:'crit',n:'Deadeye',i:'🎯',max:5,d:l=>l*8+'% chance of double damage'},
{id:'rico',n:'Ricochet',i:'🔁',max:3,d:l=>'hits bounce to '+l+' nearby enem'+(l>1?'ies':'y')},
{id:'blades',n:'Orbit Blades',i:'🌀',max:5,d:l=>(l+1)+' blades spin around you'},
{id:'hp',n:'Vitality',i:'❤️',max:5,d:l=>'+'+20*l+' max HP and heal now'},
{id:'speed',n:'Swift Boots',i:'👟',max:4,d:l=>'+'+8*l+'% move speed'},
{id:'regen',n:'Regeneration',i:'💚',max:4,d:l=>'heal '+(l*.6).toFixed(1)+' HP per second'},
{id:'greed',n:'Greed',i:'💎',max:4,d:l=>'+'+20*l+'% diamonds, bigger magnet'},
{id:'nova',n:'Shockwave',i:'🌊',max:4,d:l=>'blast every '+(11-1.5*l).toFixed(1)+'s that knocks enemies back'},
{id:'ally',n:'Reinforcements',i:'🪂',max:3,d:l=>'allies arrive '+12*l+'s sooner, hit '+20*l+'% harder'}];
const AL=[{n:'Rifleman',wi:3,rate:3.2,d:12,rg:8,hp:70,c:'#5fd68a'},{n:'Shotgunner',wi:2,rate:1.3,d:48,rg:5,hp:110,c:'#f5b942'},{n:'Sniper',wi:5,rate:.75,d:75,rg:12,hp:55,c:'#6ab7ff',pierce:1},
{n:'Medic',wi:0,rate:2.4,d:9,rg:7,hp:80,c:'#ff7aa8',med:1},{n:'Heavy Gunner',wi:7,rate:9,d:8,rg:8,hp:130,c:'#c58cff'},{n:'Grenadier',wi:6,rate:1,d:36,rg:8,hp:90,c:'#ff9a4a',ex:1.4}];
function gainXp(v){pxp+=v;while(pxp>=XPN(plv)){pxp-=XPN(plv);plv++;lvQ++}if(lvQ>0&&!paused&&S=='play')openLevel()}
function openLevel(){if(lvQ<=0||S!='play')return;paused=true;joy=null;const pool=UPS.filter(u=>ul(u.id)<u.max),opts=[];while(opts.length<3&&pool.length)opts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 if(!opts.length){lvQ=0;paused=false;return}
 fx.push({ring:1,x:P.x,y:P.y,h:0,r:3,l:.5,d:.5,c:'#ffd84a'});sfx(660,.18,'sine',.06,2);
 const o=$('lv');o.replaceChildren();const bx=E('div','lvbox',null,o);E('div','ovt','LEVEL UP',bx);E('div','big lvn',''+(plv-lvQ+1),bx);E('div','sd','Choose an upgrade',bx);
 const row=E('div','lvrow',null,bx);for(const u of opts){const L=ul(u.id)+1,cd=E('button','lvc',null,row);E('div','lvi',u.i,cd);E('b','',u.n,cd);E('div','lvp','Lv '+L+' / '+u.max,cd);E('div','sm',u.d(L),cd);
  cd.onclick=()=>{ups[u.id]=L;applyUp(u.id);lvQ--;sfx(520,.12,'triangle',.05,2);if(lvQ>0)openLevel();else{paused=false;show(null)}}}
 show('lv')}
function applyUp(id){if(id=='hp'){maxHp+=20;hp=Math.min(maxHp,hp+maxHp*.4)}else if(id=='greed')magR=(outf==4?5.6:2.8)*(1+.2*ul('greed'))}
function shove(e,x,y,m){const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1,k=m/(e.sc*e.sc);e.kx+=dx/d*k;e.ky+=dy/d*k}
function killSfx(){const n=performance.now();if(n-lastK<35)return;lastK=n;sfx(260+Math.min(comboN,24)*24,.06,'triangle',.03,.6)}
function bite(e,ta){if(ta){ta.hp-=e.dm;ta.fl=.12;if(ta.hp<=0)allyDown(ta)}else hurt(e.dm)}
function extraShots(tgt,tot,mx_,my_){const nm=ul('multi'),np=ul('pierce'),nr=ul('rico');if(!nm&&!np&&!nr)return;
 if(nm){const seen=[tgt];for(let i=0;i<nm;i++){const e=nearestEx(P,wpn().range||7.5,seen);if(!e)break;hit(e,tot*.6);S2(e.x,e.y);fx.push({x1:mx_,y1:my_,x2:SX,y2:SY,l:.06,c:TIERS[skin][1],w:2,m:efx});seen.push(e)}}
 if(np){const dx=tgt.x-P.x,dy=tgt.y-P.y,mm=Math.hypot(dx,dy)||1,ux=dx/mm,uy=dy/mm,lst=[];for(const e of en)if(!e.dead&&e!==tgt){const qx=e.x-P.x,qy=e.y-P.y,a2=qx*ux+qy*uy;if(a2>mm&&a2<mm+7&&Math.abs(qx*uy-qy*ux)<.6)lst.push([a2,e])}
  lst.sort((a,b)=>a[0]-b[0]);for(let i=0;i<Math.min(np,lst.length);i++)hit(lst[i][1],tot*.7)}
 if(nr){let prev=tgt;const seen=[tgt];for(let i=0;i<nr;i++){const n=nearestEx(prev,3.2,seen);if(!n)break;hit(n,tot*.6);bolt(prev,n,0,2.5);seen.push(n);prev=n}}}
const allyInt=()=>Math.max(30,60-12*ul('ally'));
function dropAlly(){const T=AL[dropN%AL.length],sc=1+.12*Math.floor(dropN/AL.length)+.2*ul('ally'),a=Math.random()*6.3,r=3+Math.random()*2;dropN++;
 allies.push({ally:1,T,w:WP[T.wi],x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,z:12,st:0,hp:T.hp*sc,mh:T.hp*sc,dm:T.d*sc,cd:.5,a:0,ph:0,run:0,dir:1,fl:0,fa:0,mv:0,col:'#6dff9a'});
 bn='ALLY ARRIVING: '+T.n.toUpperCase();bnT=2.5;sfx(500,.3,'sine',.05,1.5)}
function allyShot(a,e){const k=ks(),T=a.T;S2(e.x,e.y);const tx=SX,ty=SY;S2(a.x,a.y);const L=.42+a.w.len,x1=SX+Math.cos(a.a)*k*L,y1=SY+Math.sin(a.a)*k*L;
 if(T.pierce){const dx=e.x-a.x,dy=e.y-a.y,mm=Math.hypot(dx,dy)||1,ux=dx/mm,uy=dy/mm;for(const o of en)if(!o.dead){const qx=o.x-a.x,qy=o.y-a.y,a2=qx*ux+qy*uy;if(a2>0&&a2<14&&Math.abs(qx*uy-qy*ux)<.5+o.sc*.25){shove(o,a.x,a.y,2);hit(o,a.dm)}}fx.push({x1,y1,x2:tx,y2:ty,l:.15,c:T.c,w:5})}
 else if(T.ex){explode(e.x,e.y,T.ex,a.dm,0);fx.push({x1,y1,x2:tx,y2:ty,l:.08,c:T.c,w:3})}
 else{if(T.n=='Shotgunner'){for(const o of en)if(!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<1.1)hit(o,a.dm*.45)}shove(e,a.x,a.y,1.2);hit(e,a.dm);fx.push({x1,y1,x2:tx,y2:ty,l:.06,c:T.c,w:3})}}
function allyDown(a){if(a.dead)return;a.dead=1;if(gh.length<40)gh.push({x:a.x,y:a.y,k:ks(),c:a.col,l:.7,vx:0,vy:0,sp:2});pop(a.x,a.y,10,a.col,U*1.2);bn='ALLY DOWN: '+a.T.n.toUpperCase();bnT=2;sfx(140,.3,'sawtooth',.05,.4);allies=allies.filter(q=>!q.dead)}
function updAllies(dt){const n=allies.length;let idx=0;
 for(const a of allies){a.fl-=dt;
  if(a.st==0){a.z-=4*dt;if(a.z<=0){a.z=0;a.st=1;pop(a.x,a.y,8,'#a9bda3',0)}continue}
  const ang=idx*(6.283/Math.max(1,n))+t*.12,tx=P.x+Math.cos(ang)*2.7,ty=P.y+Math.sin(ang)*2.7,dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);idx++;
  a.run=0;if(d>.5){const s=Math.min(d,(d>6?9:4.6)*dt)/d;a.x+=dx*s;a.y+=dy*s;a.run=1;a.ph+=dt*10;a.mv=Math.atan2(dy,dx)}
  a.cd-=dt;const e=nearest(a.x,a.y,a.T.rg);
  if(e){a.a=Math.atan2(e.y-a.y,e.x-a.x);a.fa=angLerp(a.fa,a.a,dt*12);if(a.cd<=0){a.cd=1/a.T.rate;allyShot(a,e)}}else{if(a.run)a.fa=angLerp(a.fa,a.mv,dt*8);a.a=a.fa}
  if(a.T.med&&Math.hypot(P.x-a.x,P.y-a.y)<4.5&&hp<maxHp)hp=Math.min(maxHp,hp+2.5*dt)}}
function chute(x,y,k,z,col){const cy=y-z*U*.12,R=k*(1.1+Math.min(z,12)*.03);g.save();g.translate(x,cy);g.globalAlpha=.9;for(let i=0;i<8;i++){g.fillStyle=i%2?'#e8e8ff':(col||'#5fd68a');g.beginPath();g.moveTo(0,0);g.arc(0,0,R,i*.7854,(i+1)*.7854);g.closePath();g.fill()}
 g.globalAlpha=1;g.strokeStyle='#00000066';g.lineWidth=2;g.beginPath();g.arc(0,0,R,0,7);g.stroke();g.fillStyle='#ffffffcc';g.beginPath();g.arc(0,0,R*.12,0,7);g.fill();g.restore()}
function resetWorld(){gm=[];en=[];fx=[];pa=[];mines=[];sup=[];pk=[];gh=[];dn=[];th=[];zn=[];ev=null;evT=12;sp=1;cd=0;P.x=P.y=P.z=P.vz=P.air=0;t=0;supT=20;supAt=180;allyAt=60;allies=[];pkT=4;runT=boostT=jumpT=0;bossN=0;bnT=0;shield=0;rapidT=0;comboN=0;flash=0}
function start(){homeMode=false;if(wantDpr()!=DPR)rs();resetWorld();S='play';paused=false;score=0;pxp=0;plv=1;ups={};lvQ=0;dropN=0;hstop=0;novaT=6;kRun=0;maxCombo=0;snipeMax=0;frzMax=0;supCalled=0;coresRun=0;newAch=[];newSkin='';achT=1;
 maxHp=(cos>=2?120:100)+(outf==2?40:0)+(outf==6?20:0);hp=maxHp;spdMul=(cos>=1?1.1:1)*(outf==1?1.2:1)*(outf==6?1.1:1);magR=outf==4?5.6:2.8;auraT=0;vc=0;puMul=cos>=3?1.5:1;shield=skin>=2?10:0;rapidLeft=skin>=1?1:0;dmgMul=(skin>=3?2:1)*(outf==4?1.2:1)*(outf==5?1.15:1);
 for(let i=0;i<10;i++)spawn(1);show(null);$('btns').style.display='flex';$('pause').style.display='block';$('rapid').style.display=rapidLeft?'flex':'none';hudBtns();runTok=null;if(API)api('/run/start',{method:'POST'}).then(j=>runTok=j.token).catch(()=>{})}
function goHome(){S='home';homeMode=true;if(wantDpr()!=DPR)rs();paused=false;resetWorld();score=best;hp=maxHp=100;dmgMul=1;puMul=1;spdMul=1;magR=2.8;t=0;hFull=true;hFire=1.2;hpar.length=0;$('btns').style.display='none';$('pause').style.display='none';updHome();show('home');checkRewards();
 if(API)api('/').then(j=>{homeSeasEnd=j.season.endsAt;homeOff=j.season.now-Date.now();updSeason()}).catch(()=>{})}
function saveAll(){sv('gems',gems);sv('st',st);sv('best',best);sv('inv',inv)}
function over(){if(S!='play')return;S='over';joy=null;paused=false;lvQ=0;const sc=Math.floor(score),old=tierOf(best),isBest=sc>best&&sc>0;best=Math.max(best,sc);st.runs++;checkAch();
 if(tierOf(best)>old){skin=cos=tierOf(best);newSkin=TIERS[skin][0];sv('skin',skin);sv('cos',cos)}
 saveAll();sv('ach',ach);$('btns').style.display='none';$('pause').style.display='none';
 const name=pname();let lb=ld('lb',[]);lb.push({name,score:sc});lb.sort((a,b)=>b.score-a.score);lb=lb.slice(0,10);sv('lb',lb);
 
 const o=$('over');o.replaceChildren();const c=E('div','ov',null,o);E('div','ovt','RUN OVER',c);E('div','big',fmt(sc),c);if(isBest)E('div','',' ⭐ NEW BEST ⭐',c).style.color='#fc3';
 const gr=E('div','grid2',null,c);for(const q of[['Best',fmt(best)],['Kills',kRun],['Time',Math.floor(t)+'s'],['Max combo','x'+maxCombo],['Level',plv],['Allies called',dropN]]){const d=E('div','st',null,gr);E('b','',''+q[1],d);E('small','',q[0],d)}
 E('div','earn','💎 +'+fmt(coresRun),c);const rk=E('div','sd','',c);if(API)post('/score',{pid:PID,name,score:sc,t:Math.floor(t),token:runTok}).then(j=>{rk.textContent=j.ok?'Season rank #'+j.rank+' · season best '+fmt(j.best):''}).catch(()=>{});if(newSkin)E('div','','Unlocked: '+newSkin+' skin & costume!',c).style.color='#8f8';for(const a of newAch)E('div','sm','🏆 '+a+' 💎',c);
 const r=E('div','row',null,c);E('button','','▶ Play Again',r).onclick=start;E('button','','Home',r).onclick=goHome;E('button','','🏆',r).onclick=()=>panelLB('over');show('over')}
function pauseGame(p){if(S!='play')return;if(!p&&lvQ>0){paused=true;openLevel();return}paused=p;if(p){const u=$('pzu');u.replaceChildren();for(const x of UPS)if(ul(x.id))E('span','pzi',x.i+' '+ul(x.id),u)}show(p?'pz':null)}
// ---------- effects
function pop(x,y,n,c,h){if(pa.length>(lowQ?70:150))return;for(let i=0;i<n;i++){const a=Math.random()*6.3,v=30+Math.random()*100;pa.push({x,y,oy:0,ox:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.4,c})}}
function dropGem(e){const r=GR[e.ty]||GR.n;let v=r[0]+Math.floor(Math.random()*(r[1]-r[0]+1));v=Math.round(v*(1+Math.min(.5,comboN*.02)));v=Math.round(v*(1+.2*ul('greed')));if(efx==9)v=Math.round(v*1.25);
 if(gm.length>=80){const o=gm.shift();gems+=o.v;coresRun+=o.v}gm.push({x:e.x+(Math.random()-.5)*.6,y:e.y+(Math.random()-.5)*.4,v,l:20,z:1.2,vz:4,mag:0})}
function efxHit(x,y,h){if(!efx)return;const R=(c,r)=>fx.push({ring:1,x,y,h,r,l:.18,d:.18,c});
 if(efx==1)pop(x,y,3,'#ffee88',h);else if(efx==2){pop(x,y,3,'#ff7722',h);pop(x,y,2,'#ffcc33',h)}else if(efx==3){pop(x,y,5,'#ffaa33',h);R('#ffcc66',.5)}else if(efx==4){pop(x,y,4,'#88ccff',h);R('#aaddff',.4)}
 else if(efx==5){pop(x,y,4,'#cc88ff',h);pop(x,y,2,'#ffdd66',h);R('#bb66ff',.55)}else if(efx==6){pop(x,y,5,'#aaeeff',h);R('#88ddff',.45)}else if(efx==7)pop(x,y,5,'#cc2233',h);else if(efx==8){pop(x,y,4,'#ffdd55',h);R('#ffcc33',.6)}else if(efx==9){pop(x,y,5,'#ffd700',h);pop(x,y,2,'#ffffff',h);R('#ffd700',.6)}else if(efx==10){pop(x,y,4,'#c8d4ff',h);R('#aab8ff',.5)}}
function nearestEx(e,r,ex){let b=null;for(const o of en)if(!o.dead&&o!==e&&!(ex&&ex.includes(o))){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<r){r=d;b=o}}return b}
function ch(e){S2(e.x,e.y);return[SX,SY]}
function bolt(a,b,m,w){const p=ch(a),q=ch(b);fx.push({x1:p[0],y1:p[1],x2:q[0],y2:q[1],l:.12,c:'#aaddff',w:w||3,m})}
function beam(e,d){const dx=e.x-P.x,dy=e.y-P.y,mm=Math.hypot(dx,dy)||1,ux=dx/mm,uy=dy/mm;for(const o of en)if(!o.dead){const qx=o.x-P.x,qy=o.y-P.y,al=qx*ux+qy*uy;if(al>0&&al<14&&Math.abs(qx*uy-qy*ux)<.6+o.sc*.25)hit(o,d)}
 S2(P.x+ux*14,P.y+uy*14);fx.push({x1:W/2,y1:H*CYF,x2:SX,y2:SY,l:.25,c:'#ffdd55',w:10,m:8});shake=Math.min(.25,shake+.05)}
function artHit(e,d){if(!efx)return;
 if(efx==1){if(Math.random()<.15){const n=nearestEx(e,2.6);if(n){hit(n,d*.5);bolt(e,n,4,2.5)}}}
 else if(efx==2){if(!e.dead)e.burn=3}
 else if(efx==3){fx.push({ring:1,x:e.x,y:e.y,h:e.k*1.2,r:1.2,l:.2,d:.2,c:'#ffaa44'});for(const o of en)if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<1.2)hit(o,d*.4)}
 else if(efx==4){let prev=e;const seen=[e];for(let i=0;i<3;i++){const n=nearestEx(prev,3.5,seen);if(!n)break;hit(n,d*.6);bolt(prev,n,4,3);seen.push(n);prev=n}}
 else if(efx==5){vc++;if(vc%12==0)zn.push({ty:'h',x:e.x,y:e.y,r:3,l:2})}
 else if(efx==6){if(!e.dead&&Math.random()<.2)e.frz=1.5}
 else if(efx==8){vc++;if(vc%10==0)beam(e,d*3)}}
function hit(e,d){if(e.dead)return;e.hp-=d;e.fl=.08;if(d>=30&&dn.length<20)dn.push({x:e.x,y:e.y,v:Math.round(d),l:.7,h:e.k*2.4});
 if(e.hp<=0){e.dead=1;score+=e.pt;pop(e.x,e.y,6,e.c,e.k*1.3);if(gh.length<40)gh.push({x:e.x,y:e.y,k:e.k,c:e.c,l:.7,f0:e.fa||0,vx:(e.kx||0)*.6+(Math.random()-.5)*1.2,vy:(e.ky||0)*.6+(Math.random()-.5)*1.2,sp:(Math.random()<.5?-1:1)*(2+Math.random()*1.5)});
  if(S=='play'){st.kills++;kRun++;comboN++;comboT=2.5;maxCombo=Math.max(maxCombo,comboN);dropGem(e);gainXp(Math.max(1,Math.round(e.pt/5)));killSfx();if(e.ty=='B'||e.ty=='b')hstop=Math.max(hstop,.06);if(efx==7)hp=Math.min(maxHp,hp+2);if(e.ty=='B'){st.boss++;bn='BOSS DEFEATED!';bnT=2.5}}}}
function explode(x,y,r,d,h){shake=Math.min(.25,shake+.03);pop(x,y,12,'#ffaa33',h);fx.push({ring:1,x,y,h,r,l:.25});if(S=='play')sfx(90,.25,'sawtooth',.06,.3);if(d>=60&&r>=1.5)hstop=Math.max(hstop,.035);for(const e of en)if(!e.dead&&Math.hypot(e.x-x,e.y-y)<r+.3){shove(e,x,y,Math.min(7,2+d*.05));hit(e,d)}}
function hurt(d){if(shield>0||P.z>.35)return;hp-=d;flash=.2;shake=Math.min(.3,shake+.08);hstop=Math.max(hstop,.03);sfx(120,.15,'sawtooth',.06,.5);if(hp<=0)over()}
const rx=()=>W/(2*U)+2,ry=()=>H*.55/U+2;
function place(e){const a=Math.random()*6.3;e.x=P.x+Math.cos(a)*rx();e.y=P.y+Math.sin(a)*ry()}
function spawn(near,force){const p=['n','n','n'];if(t>10)p.push('f','j');if(t>15)p.push('x');if(t>25)p.push('b');if(t>35)p.push('s');if(t>45)p.push('h');
 const ty=force||rnd(p),T=ET[ty],h=T.hp*(1+t/100),wt='fsxBh'.includes(ty)?(ty=='B'?3:0):(Math.random()<.5?1+(Math.random()*3|0):0);
 const e={id:id++,ty,hp:h,mh:h,sp:T.sp,sc:T.sc,dm:T.dm+[0,0,4,10][wt],pt:T.pt+wt*3,c:T.c,k:U*.8,at:0,fl:0,d:99,x:0,y:0,hop:0,wt,reach:'sx'.includes(ty)?0:.8+[0,.2,.5,.7][wt],cd:1.5+Math.random()*2,chg:0,born:.4,frz:0,wind:0,dash:0,kx:0,ky:0,bc:0,fa:0,rc:0};place(e);
 if(near){const a=Math.random()*6.3,r=5+Math.random()*6;e.x=P.x+Math.cos(a)*r;e.y=P.y+Math.sin(a)*r}en.push(e)}
function startEvent(){const k=rnd(['sky','mines','raid']);ev={k,t:k=='mines'?10:6,n:0,ban:2,name:{sky:'RAPID FIRE FROM SKY',mines:'UNDERGROUND MINES',raid:'AIR RAID'}[k]};
 if(k=='mines')for(let i=0;i<6;i++){const a=Math.random()*6.3,r=2.5+Math.random()*3.5;mines.push({x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r})}}
function jump(){if(S=='play'&&!paused&&P.z<=0){P.vz=jumpT>0?9:6;P.air=1;sfx(300,.15,'sine',.04,2)}}
function hudBtns(){const T=TH[thSel];$('tI').textContent=T.i;$('tC').textContent=inv[T.k]||0}
function swap(){if(S!='play')return;for(let i=1;i<=TH.length;i++){const n=(thSel+i)%TH.length;if(inv[TH[n].k]>0||i==TH.length){thSel=n;break}}hudBtns()}
function throwIt(){if(S!='play'||paused)return;const T=TH[thSel];if(!(inv[T.k]>0)){toast('Out of '+T.n+' — try ⟳ or buy more in the Shop');return}
 let bx=P.x+Math.cos(P.a)*4,by=P.y+Math.sin(P.a)*4,b=-1;for(const e of en)if(!e.dead&&e.d<9){let c=0;for(const f of en)if(!f.dead&&Math.hypot(f.x-e.x,f.y-e.y)<2)c++;if(c>b){b=c;bx=e.x;by=e.y}}
 inv[T.k]--;sv('inv',inv);st.throws++;th.push({k:T.k,x0:P.x,y0:P.y,x1:bx,y1:by,t:0,dur:.55});sfx(220,.2,'triangle',.05,2);hudBtns()}
function land(o){const x=o.x1,y=o.y1;
 if(o.k=='g')explode(x,y,2.2,90,0);
 else if(o.k=='f'){zn.push({ty:'f',x,y,r:1.7,l:5,tk:0});pop(x,y,10,'#ff7722',0);sfx(160,.3,'sawtooth',.05,.5)}
 else if(o.k=='c'){let n=0;for(const e of en)if(!e.dead&&Math.hypot(e.x-x,e.y-y)<2.6){e.frz=4;hit(e,15);n++}frzMax=Math.max(frzMax,n);fx.push({ring:1,x,y,h:0,r:2.6,l:.4,d:.4,c:'#88ddff'});zn.push({ty:'c',x,y,r:2.6,l:4});sfx(900,.3,'sine',.05,.3)}
 else if(o.k=='h')zn.push({ty:'h',x,y,r:4,l:3});
 else zn.push({ty:'k',x,y,r:2,l:1,tk:0,n:0})}
// ---------- update
function update(dt){
 t+=dt;flash-=dt;shield-=dt;rapidT-=dt;runT-=dt;boostT-=dt;jumpT-=dt;bnT-=dt;comboT-=dt;P.fl-=dt;P.rc-=dt;P.land-=dt;shake=Math.max(0,shake-dt);if(comboT<=0)comboN=0;
 if(ul('regen')&&hp<maxHp)hp=Math.min(maxHp,hp+.6*ul('regen')*dt);
 let mx=kR-kL,my=kD-kU;if(joy){mx+=joy.dx;my+=joy.dy}
 const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
 const spd=5*(runT>0?1.6:1)*spdMul*(1+.08*ul('speed'));P.x+=mx*spd*dt;P.y+=my*spd*dt;P.mx=mx;P.run+=((m>.05?Math.min(1.25,spd/5):0)-P.run)*Math.min(1,dt*10);if(m>.05)P.ph+=dt*Math.min(15,spd*2.3);
 if(m>.1&&P.z<=0&&pa.length<120&&Math.random()<dt*10*P.run)pa.push({x:P.x-mx*.25,y:P.y,oy:0,ox:0,vx:-mx*16+(Math.random()-.5)*14,vy:-8-Math.random()*10,l:.3,c:'#a9bda3'});
 if(P.z>0||P.vz>0){P.vz-=20*dt;P.z+=P.vz*dt;if(P.z<=0){P.z=0;P.vz=0;if(P.air){P.air=0;P.land=.16;if(jumpT>0)explode(P.x,P.y,1.8,50,0)}}}
 sp-=dt;if(sp<=0&&en.length<(lowQ?60:90)){sp=Math.max(.25,.8-t/240);for(let i=t>70?3:t>30?2:1;i>0;i--)spawn()}
 if(t>=75*(bossN+1)){bossN++;spawn(0,'B');bn='BOSS APPEARS!';bnT=2.5;sfx(80,.6,'sawtooth',.08,.5)}
 const w=wpn();let tgt=null,bd=w.range||7.5;
 const alv=allies.filter(a=>a.st==1);
 for(const e of en){let tx=P.x,ty=P.y,ta=null;const dP=Math.hypot(P.x-e.x,P.y-e.y)||.01;e.d=dP;
  if(alv.length&&e.ty!='s'&&e.ty!='x'){let b2=dP-1.2;for(const a of alv){const da=Math.hypot(a.x-e.x,a.y-e.y);if(da<b2){b2=da;ta=a;tx=a.x;ty=a.y}}}
  const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||.01;e.fl-=dt;e.at-=dt;e.born-=dt;e.bc-=dt;e.rc-=dt;e.fa=angLerp(e.fa||0,Math.atan2(dy,dx),dt*10);e.x+=e.kx*dt;e.y+=e.ky*dt;{const dc=Math.exp(-dt*9);e.kx*=dc;e.ky*=dc}
  const fr=e.frz>0;if(fr)e.frz-=dt;if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.5;hit(e,6)}}
  if(!fr&&e.born<=0){let sg=1;const mul=e.ty=='j'?1+Math.sin(t*5+e.id)*.8:1;
   if(e.ty=='s'){if(d<6)sg=-1;else if(d<8)sg=0}
   if(e.ty=='h'){if(e.wind>0){e.wind-=dt;sg=0;if(e.wind<=0){e.dash=.6;e.ddx=dx/d;e.ddy=dy/d}}else if(e.dash>0){e.dash-=dt;e.x+=e.ddx*9*dt;e.y+=e.ddy*9*dt;sg=0;if(d<1.1&&e.at<=0){e.at=.8;bite(e,ta)}}else{e.cd-=dt;if(e.cd<=0&&d<8&&d>2.5){e.wind=.7;e.cd=4}}}
   e.x+=dx/d*e.sp*mul*sg*dt;e.y+=dy/d*e.sp*mul*sg*dt;e.hop=e.ty=='j'?Math.abs(Math.sin(t*4+e.id)):0;
   if(e.ty=='s'){e.cd-=dt;S2(e.x,e.y);
    if(e.chg>0){e.chg-=dt;if(e.chg<=0){const lx=e.lx,ly=e.ly,ex=SX,ey=SY;S2(lx,ly);fx.push({x1:ex,y1:ey,x2:SX,y2:SY,l:.1,c:'#ff4444',w:4});pop(lx,ly,5,'#ff6666',0);sfx(700,.2,'sawtooth',.05,.2);if(Math.hypot(P.x-lx,P.y-ly)<.9)hurt(e.dm);e.cd=2.5+Math.random()*1.5}}
    else if(e.cd<=0&&SX>0&&SX<W&&SY>0&&SY<H&&d<13){e.chg=.9;e.lx=P.x;e.ly=P.y}}
   else if(e.ty=='x'){if(d<1&&!e.dead){e.dead=1;explode(e.x,e.y,1.6,40,e.k);if(d<1.8)hurt(e.dm)}}
   else if(d<e.reach&&e.at<=0){e.at=.8;bite(e,ta)}}
  if(dP>rx()+ry()+6)place(e);
  if(!e.dead&&e.born<=0&&dP<bd){bd=dP;tgt=e}}
 if(ul('blades')){const nb=ul('blades')+1,R=1.5+.1*ul('blades'),ba=t*3.4;for(let i=0;i<nb;i++){const a=ba+i*6.2832/nb,bx=P.x+Math.cos(a)*R,by=P.y+Math.sin(a)*R;for(const e of en)if(!e.dead&&!(e.bc>0)&&Math.abs(e.x-bx)<.7&&Math.abs(e.y-by)<.7&&Math.hypot(e.x-bx,e.y-by)<.65){hit(e,14+3*ul('dmg'));e.bc=.28;shove(e,P.x,P.y,1.6)}}}
 if(ul('nova')){novaT-=dt;if(novaT<=0){novaT=11-1.5*ul('nova');fx.push({ring:1,x:P.x,y:P.y,h:0,r:3.4,l:.35,d:.35,c:'#66ddff'});shake=Math.min(.3,shake+.1);for(const e of en)if(!e.dead&&e.d<3.4){shove(e,P.x,P.y,7);hit(e,25+10*ul('nova'))}sfx(180,.3,'sine',.07,.4)}}
 if(outf==3&&S=='play'){auraT-=dt;if(auraT<=0){auraT=.4;for(const e of en)if(!e.dead&&e.d<1.6)hit(e,8)}}
 if(tgt){P.a=Math.atan2(tgt.y-P.y,tgt.x-P.x);P.fa=angLerp(P.fa,P.a,dt*14)}else{if(m>.05)P.fa=angLerp(P.fa,Math.atan2(my,mx),dt*10);P.a=P.fa}
 cd-=dt;
 if(cd<=0&&tgt){cd=1/(w.rate*(rapidT>0?2.5:1)*(boostT>0?1.8:1)*(efx==10?1.1:1)*(1+.12*ul('rate')));const k=ks(),n=w.pierce?1:Math.min(w.p,3),zo=0,crit=ul('crit')>0&&Math.random()<.08*ul('crit'),tot=w.d*w.p*dmgMul*(1+.15*ul('dmg'))*(crit?2:1);S2(tgt.x,tgt.y);let tx=SX,ty=SY;
  if(w.pierce){const dx=tgt.x-P.x,dy=tgt.y-P.y,mm=Math.hypot(dx,dy)||1,ux=dx/mm,uy=dy/mm;let c=0;
   for(const e of en)if(!e.dead){const qx=e.x-P.x,qy=e.y-P.y,al=qx*ux+qy*uy;if(al>0&&al<14&&Math.abs(qx*uy-qy*ux)<.5+e.sc*.25){shove(e,P.x,P.y,Math.min(5,1.5+tot*.04));hit(e,tot);c++}}
   snipeMax=Math.max(snipeMax,c);S2(P.x+ux*14,P.y+uy*14);tx=SX;ty=SY}
  const mxx=W/2+Math.cos(P.a)*(k*.42+w.len*k),myy=H*CYF+Math.sin(P.a)*(k*.42+w.len*k);
  for(let i=0;i<n;i++)fx.push({x1:mxx-Math.sin(P.a)*(i-(n-1)/2)*k*(w.dbl?.72:.3),y1:myy+Math.cos(P.a)*(i-(n-1)/2)*k*(w.dbl?.72:.3),x2:tx,y2:ty,l:w.pierce?.15:.06,c:TIERS[skin][1],w:w.pierce?5:3,m:efx});
  P.fl=.05;P.rc=.08;shotSfx(w);if(!w.r&&pa.length<110&&(w.rate<9||Math.random()<.4)){pa.push({x:P.x,y:P.y,oy:0,ox:0,vx:Math.cos(P.a+1.5)*(30+Math.random()*30),vy:Math.sin(P.a+1.5)*(30+Math.random()*30),s:3,l:.45,c:'#e3b94a'})}efxHit(tgt.x,tgt.y,tgt.k*1.3);
  if(!w.pierce){if(w.r)explode(tgt.x,tgt.y,w.r,tot,tgt.k*1.3);else{shove(tgt,P.x,P.y,Math.min(5,1.2+tot*.05));hit(tgt,tot);artHit(tgt,tot);extraShots(tgt,tot,mxx,myy)}}else{artHit(tgt,tot);extraShots(tgt,tot,mxx,myy)}
  if(crit){dn.push({x:tgt.x,y:tgt.y,v:'CRIT',c:'#ffe14a',l:.7,h:tgt.k*2.9});hstop=Math.max(hstop,.04)}}
 for(const o of th){o.t+=dt;if(o.t>=o.dur){o.done=1;land(o)}}th=th.filter(o=>!o.done);
 for(const z of zn){z.l-=dt;
  if(z.ty=='f'){z.tk-=dt;if(z.tk<=0){z.tk=.35;for(const e of en)if(!e.dead&&Math.hypot(e.x-z.x,e.y-z.y)<z.r)hit(e,14)}}
  else if(z.ty=='h'){for(const e of en)if(!e.dead){const dx=z.x-e.x,dy=z.y-e.y,d=Math.hypot(dx,dy);if(d<z.r&&d>.2){e.x+=dx/d*3.5*dt;e.y+=dy/d*3.5*dt}}if(z.l<=0)explode(z.x,z.y,2,70,0)}
  else if(z.ty=='k'){z.tk-=dt;if(z.tk<=0&&z.n<6){z.tk=.14;z.n++;explode(z.x+(Math.random()-.5)*3,z.y+(Math.random()-.5)*2.5,1.1,45,0)}}}
 zn=zn.filter(z=>z.l>0);
 if(t>=supAt){supAt+=120;const k=t>=300&&Math.random()<.5?'heli':'car',a=Math.random()*6.3,r=2+Math.random()*2;supCalled++;
  sup.push({sup:1,k,x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,z:12,st:0,t:0,life:40,cd:0,a:0,h:Math.random()*6.283,v:0,odo:0,ta:0,steer:0,trk:[]});bn='SUPPORT DROP: '+(k=='heli'?'HELICOPTER':'ARMED CAR');bnT=2.5}
 if(t>=allyAt){if(allies.length<4){dropAlly();allyAt=t+allyInt()}else allyAt=t+8}
 updAllies(dt);
 for(const u of sup){
  if(!u.st){u.z-=4*dt;if(u.z<=0){u.z=0;u.st=1;pop(u.x,u.y,10,'#b0a58a',0)}continue}
  u.t+=dt;u.life-=dt;u.fl=(u.fl||0)-dt;u.cd-=dt;const car=u.k=='car',e=nearest(u.x,u.y,9);
  if(car){let gx=P.x+Math.cos(u.t*.4)*4.5,gy=P.y+Math.sin(u.t*.4)*3.5;const e0=nearest(u.x,u.y,12);if(e0&&Math.hypot(u.x-P.x,u.y-P.y)<16){gx=e0.x;gy=e0.y}
   let df=Math.atan2(gy-u.y,gx-u.x)-u.h;df=Math.atan2(Math.sin(df),Math.cos(df));u.h+=clamp(df,-2.8*dt,2.8*dt);u.steer=clamp(df,-.5,.5);
   const vt=7*(1-Math.min(.55,Math.abs(df)/Math.PI));u.v+=(vt-u.v)*Math.min(1,dt*2.5);u.x+=Math.cos(u.h)*u.v*dt;u.y+=Math.sin(u.h)*u.v*dt;u.odo+=u.v*dt;
   if(!u.trk)u.trk=[];const lt=u.trk[u.trk.length-1];if(!lt||Math.hypot(lt.x-u.x,lt.y-u.y)>.5){u.trk.push({x:u.x,y:u.y,h:u.h});if(u.trk.length>26)u.trk.shift()}
   if(u.v>3&&Math.random()<dt*18&&pa.length<110)pa.push({x:u.x-Math.cos(u.h)*.9,y:u.y-Math.sin(u.h)*.9,oy:0,ox:0,vx:(Math.random()-.5)*26,vy:(Math.random()-.5)*26,l:.4,c:'#b0a58a',s:4});
   if(u.v>2.5)for(const o of en)if(!o.dead&&!(o.rc>0)){const dx=o.x-u.x,dy=o.y-u.y,al=dx*Math.cos(u.h)+dy*Math.sin(u.h),la=-dx*Math.sin(u.h)+dy*Math.cos(u.h);if(Math.abs(al)<1.2&&Math.abs(la)<.75){hit(o,45);o.rc=.5;shove(o,u.x,u.y,Math.min(9,u.v*1.1));shake=Math.min(.3,shake+.04)}}
   if(e)u.ta=Math.atan2(e.y-u.y,e.x-u.x);else u.ta=angLerp(u.ta||0,u.h,dt*4);
   if(e&&u.cd<=0){u.cd=.2;u.fl=.05;hit(e,12);S2(e.x,e.y);const x2=SX,y2=SY;S2(u.x,u.y);fx.push({x1:SX+Math.cos(u.ta)*U*.9,y1:SY+Math.sin(u.ta)*U*.9,x2,y2,l:.08,c:'#ffdd55',w:3})}}
  else{u.z=clamp((u.t-1)*2.5,0,2.8);
   if(u.t>1){const gx=P.x+Math.cos(u.t*.7)*4.2,gy=P.y+Math.sin(u.t*.7)*3.4,dx=gx-u.x,dy=gy-u.y,d=Math.hypot(dx,dy);if(d>.3){const s=Math.min(d,5.5*dt)/d;u.x+=dx*s;u.y+=dy*s}}
   u.h=angLerp(u.h,e?Math.atan2(e.y-u.y,e.x-u.x):u.h,dt*3);
   if(e&&u.cd<=0&&u.z>2){u.cd=.7;S2(e.x,e.y);const x2=SX,y2=SY;S2(u.x,u.y);fx.push({x1:SX+Math.cos(u.h)*U,y1:SY+Math.sin(u.h)*U,x2,y2,l:.1,c:'#ffaa33'});explode(e.x,e.y,1,40,0)}}}
 sup=sup.filter(u=>u.life>0);
 pkT-=dt;if(pkT<=0){pkT=8+Math.random()*6;if(pk.length<4){const a=Math.random()*6.3,r=3+Math.random()*4;pk.push({x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,ty:hp<maxHp*.5&&Math.random()<.5?PU[0]:rnd(PU),l:20})}}
 pk=pk.filter(p=>{p.l-=dt;if(Math.hypot(p.x-P.x,p.y-P.y)<1.1){const k=p.ty.k;if(k=='heal')hp=Math.min(maxHp,hp+35);else if(k=='run')runT=8*puMul;else if(k=='boost')boostT=8*puMul;else jumpT=10*puMul;if(S=='play')st.picks++;pop(p.x,p.y,8,p.ty.c,U*.7);sfx(700,.12,'sine',.05,2);return false}return p.l>0});
 for(const q of gm){q.l-=dt;if(q.z>0||q.vz>0){q.vz-=14*dt;q.z+=q.vz*dt;if(q.z<0){q.z=0;q.vz=0}}const dx=P.x-q.x,dy=P.y-q.y,d=Math.hypot(dx,dy);if(d<magR)q.mag=1;if(q.mag&&d>.01){const s=Math.min(d,9*dt)/d;q.x+=dx*s;q.y+=dy*s}
  if(d<.7&&S=='play'){q.got=1;gems+=q.v;coresRun+=q.v;dn.push({x:P.x,y:P.y,v:'+'+q.v,c:'#66e0ff',l:.7,h:U*2.8});const n=performance.now();if(n-lastG>45){lastG=n;sfx(900+Math.random()*500,.07,'sine',.03,1.6)}}}
 gm=gm.filter(q=>!q.got&&q.l>0);
 evT-=dt;if(!ev&&evT<=0){startEvent();evT=18+Math.random()*10}
 if(ev){ev.t-=dt;ev.ban-=dt;ev.n-=dt;
  if(ev.k=='sky'&&ev.n<=0){const c=en.filter(e=>!e.dead&&e.d<9);if(c.length){ev.n=.12;const e=rnd(c);S2(e.x,e.y);fx.push({x1:SX,y1:0,x2:SX,y2:SY,l:.08,c:'#ffff66'});hit(e,18)}}
  if(ev.k=='raid'&&ev.n<=0){ev.n=.5;const a=Math.random()*6.3,r=Math.random()*6,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;S2(x,y);fx.push({x1:SX,y1:0,x2:SX,y2:SY,l:.1,c:'#ffffff'});explode(x,y,2.2,80,0)}
  if(ev.t<=0){ev=null;mines=[]}}
 mines=mines.filter(mn=>{for(const e of en)if(!e.dead&&Math.hypot(e.x-mn.x,e.y-mn.y)<.7){explode(mn.x,mn.y,1.6,120,0);return false}return true});
 for(let i=en.length-1;i>=0;i--)if(en[i].dead){en[i]=en[en.length-1];en.pop()}
 for(const f of fx)f.l-=dt;fx=fx.filter(f=>f.l>0);
 for(const p of pa){p.ox+=p.vx*dt;p.oy+=p.vy*dt;if(p.gv)p.vy+=p.gv*dt;p.l-=dt}pa=pa.filter(p=>p.l>0);
 for(const q of gh){q.l-=dt;q.x+=(q.vx||0)*dt;q.y+=(q.vy||0)*dt;q.vx*=.93;q.vy*=.93}gh=gh.filter(q=>q.l>0);for(const q of dn)q.l-=dt;dn=dn.filter(q=>q.l>0);
 achT-=dt;if(achT<=0&&S=='play'){achT=1;checkAch()}}
// ---------- drawing
function drawShapes(w,k,pal,oy){const sg=g.createLinearGradient(0,(-.5+oy)*k,0,(.55+oy)*k);sg.addColorStop(0,'rgba(255,255,255,.24)');sg.addColorStop(.45,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(0,0,0,.28)');for(const r of w.sh){
 if(r[0]==='p'){g.beginPath();g.moveTo(r[2]*k,(r[3]+oy)*k);for(let i=4;i<r.length;i+=2)g.lineTo(r[i]*k,(r[i+1]+oy)*k);g.closePath();g.fillStyle=pal[r[1]];g.fill();
  if(r[1]!=5){g.fillStyle=sg;g.fill();g.stroke()}}
 else{const x=r[0]*k,y=(r[1]+oy)*k,ww=r[2]*k,hh=r[3]*k;g.fillStyle=pal[r[4]];g.fillRect(x,y,ww,hh);if(r[4]!=5){g.fillStyle='rgba(255,255,255,.17)';g.fillRect(x,y,ww,hh*.3);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,y+hh*.75,ww,hh*.25);g.strokeRect(x,y,ww,hh)}}}}
function gun(hx,hy,a,k,td){const w=wpn();g.save();g.translate(hx,hy);g.rotate(a);if(!td&&Math.cos(a)<0)g.scale(1,-1);if(P.rc>0&&wOv===null){const rc=P.rc/.08;g.translate(-rc*k*.22,0);g.rotate(-rc*.07)}
 g.lineWidth=Math.max(1,k*.035);g.strokeStyle='#000b';const em=gunCol?0:efxPrev>=0?efxPrev:efx,pal=gunPal(gunCol||TIERS[skin][1]);if(em==5||em>=8){const cx0=w.len*k*.45,rg=g.createRadialGradient(cx0,0,0,cx0,0,k*1.3),gc=em==5?'#8844ff':em==9?'#ffd700':em==10?'#aabbff':'#ffcc22';rg.addColorStop(0,gc+'77');rg.addColorStop(1,gc+'00');g.fillStyle=rg;g.fillRect(cx0-k*1.4,-k*1.4,k*2.8,k*2.8)}
 for(const o of w.dbl?(td?[-.36,.36]:[-.3,.3]):[0])drawShapes(td?{sh:w.td}:w,k,pal,o);
 if(em){const tx=w.len*k,tt=t*(em==2?20:6);
  if(em==2){g.fillStyle='#ff6a00';for(let i=0;i<3;i++){const h=k*(.35+.2*Math.sin(tt+i*2));g.beginPath();g.moveTo(tx,(i-1)*k*.1-k*.06);g.lineTo(tx+h,(i-1)*k*.1);g.lineTo(tx,(i-1)*k*.1+k*.06);g.fill()}}
  else if(em==1){g.fillStyle='#fff6c0';for(let i=0;i<3;i++){const x=(.2+((tt*.3+i*.33)%1))*tx;g.fillRect(x-2,-k*.25-Math.sin(tt+i)*k*.1,4,4)}}
  else if(em==3){g.fillStyle='#ffaa33';for(let i=0;i<4;i++){const x=tx*(i/4+.1),y=-k*.2-((tt*.5+i*.3)%1)*k*.5;g.fillRect(x,y,3,3)}}
  else if(em==4){g.strokeStyle='#aaddff';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-k*.2);for(let i=1;i<6;i++)g.lineTo(tx*i/5,-k*.2+(Math.random()-.5)*k*.35);g.stroke()}
  else if(em==5){for(let i=0;i<4;i++){const a=tt*.7+i*1.57,x=tx*.45+Math.cos(a)*k*1.0,y=Math.sin(a)*k*.55;g.fillStyle=i%2?'#ffe066':'#bb66ff';g.beginPath();g.moveTo(x,y-k*.14);g.lineTo(x+k*.1,y);g.lineTo(x,y+k*.14);g.lineTo(x-k*.1,y);g.fill()}}}
 if(skin>=3&&!gunCol){g.fillStyle='#ffffffcc';for(let i=0;i<(skin==4?4:2);i++){const x=w.len*k*((t*.35+i*.27)%1),y=-k*.12+Math.sin(t*4+i)*k*.04;g.fillRect(x-1.5,y-1.5,3,3)}}
 if(em==6){g.fillStyle='#cceeff';for(let i=0;i<4;i++){const x=w.len*k*((i*.27+t*.4)%1),y=-k*.3-Math.sin(t*3+i)*k*.15;g.fillRect(x,y,3,3)}}
 else if(em==7){g.fillStyle='#cc1122';for(let i=0;i<3;i++){const x=w.len*k*(.2+i*.3),y=k*.1+((t*1.2+i*.4)%1)*k*.4;g.fillRect(x,y,3,5)}}
 else if(em==8){g.strokeStyle='#ffdd55';g.lineWidth=2;const cx=w.len*k*.45;for(let i=0;i<8;i++){const a=t*2+i*.785;g.beginPath();g.moveTo(cx+Math.cos(a)*k*.55,Math.sin(a)*k*.55);g.lineTo(cx+Math.cos(a)*k*.85,Math.sin(a)*k*.85);g.stroke()}}
 if(em==9||em==10){g.fillStyle=em==9?'#ffe680':'#dde6ff';for(let i=0;i<5;i++){const x=w.len*k*((t*.4+i*.2)%1),y=Math.sin(t*3+i*2)*k*.3;g.beginPath();g.moveTo(x,y-k*.1);g.lineTo(x+k*.07,y);g.lineTo(x,y+k*.1);g.lineTo(x-k*.07,y);g.fill()}}
 if(P.fl>0&&wOv===null){g.fillStyle='#ffee88';g.beginPath();g.arc(w.len*k+k*.1,0,k*(.18+Math.random()*.15),0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(w.len*k+k*.1,0,k*.1,0,7);g.fill()}
 g.restore()}
function elbow(ax,ay,bx,by,L,side){const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1e-3,h=Math.sqrt(Math.max(0,L*L/4-d*d/4));let px=-dy/d,py=dx/d;if(py*side<0){px=-px;py=-py}return[(ax+bx)/2+px*h,(ay+by)/2+py*h]}
// straight top-down stickman. a = aim angle (null = arms swing), face = body angle, ph = walk phase, amp = stride 0..1.4, air = jump 0..1. Returns the right-hand point.
function man(x,y,k,c,a,ph,eyes,pl,amp,lean,face,air,eg){
 amp=amp||0;lean=lean||0;air=air||0;
 const aim=a!=null,f=face!=null?face:(aim?a:0),cs=pl&&!outf?cos:-1,oo=pl?outf:0,sc=1+air*.22,w=aim?(wOv||wpn()):null,
  sway=Math.sin(ph)*.09*amp,br=1+Math.sin(t*2.4+(pl?0:ph*.2))*.012,wsh=.56*k,hr=.42*k,hx0=.04*k+lean*k,AL=1.45*k,gx=.42*k,dk=mixc(c,'#000000',.78);
 g.save();g.translate(x,y);g.scale(sc*br,sc*br);g.rotate(f);g.lineCap='round';g.lineJoin='round';
 if(cs>=3){const fl=Math.sin(t*6)*.12*k;g.fillStyle=TIERS[cs][1]+'99';g.beginPath();g.moveTo(-.2*k,-.5*k);g.lineTo(-.2*k,.5*k);g.lineTo(-1.15*k-fl,.85*k);g.lineTo(-1.3*k+fl,-.85*k);g.closePath();g.fill()}
 if(air<.6)for(let i=0;i<2;i++){const side=i?1:-1,fx=Math.sin(ph+i*Math.PI)*.45*k*amp-.1*k*(1-amp);g.fillStyle=mixc(c,'#000000',.55);g.strokeStyle='#000a';g.lineWidth=Math.max(1,k*.05);g.beginPath();g.ellipse(fx,side*.3*k,.3*k,.17*k,0,0,7);g.fill();g.stroke()}
 g.save();g.rotate(sway);
 g.strokeStyle='#000a';g.lineWidth=k*.64;g.beginPath();g.moveTo(0,-wsh);g.lineTo(0,wsh);g.stroke();g.strokeStyle=c;g.lineWidth=k*.46;g.stroke();
 g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=k*.1;g.beginPath();g.moveTo(.06*k,-wsh*.8);g.lineTo(.06*k,wsh*.8);g.stroke();
 let hL,hR;
 if(aim){const da=a-f,cd=Math.cos(da),sd=Math.sin(da);
  if(w.dbl){const o=.36*k;hL=[gx+sd*o,-cd*o];hR=[gx-sd*o,cd*o]}   // dual pistols: one pistol in each hand
  else{hR=[gx,.04*k];hL=w.len>=1.2?[gx+cd*.8*k,sd*.8*k-.06*k]:[.2*k+Math.sin(ph+Math.PI)*.3*k*amp,-wsh-.1*k]}}
 else{hR=[.45*k+Math.sin(ph)*.35*k*amp,wsh+.06*k];hL=[.45*k+Math.sin(ph+Math.PI)*.35*k*amp,-wsh-.06*k]}
 const arm=(sx,sy,h,side,col)=>{const tx=h[0]-sx,ty=h[1]-sy,d=Math.hypot(tx,ty),hh=h,e=elbow(sx,sy,hh[0],hh[1],d*1.1+.08*k,side);g.beginPath();g.moveTo(sx,sy);g.lineTo(e[0],e[1]);g.lineTo(hh[0],hh[1]);g.strokeStyle='#000a';g.lineWidth=k*.36;g.stroke();g.strokeStyle=col;g.lineWidth=k*.24;g.stroke();g.fillStyle=col;g.beginPath();g.arc(hh[0],hh[1],k*.14,0,7);g.fill()};
 arm(0,-wsh,hL,-1,dk);arm(0,wsh,hR,1,c);
 if(aim)gun(gx,0,a-f,k,true);
 g.restore();
 // head + gear
 g.fillStyle='#000a';g.beginPath();g.arc(hx0,0,hr+k*.07,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(hx0,0,hr,0,7);g.fill();
 if(eyes){g.fillStyle='#fff';g.beginPath();g.arc(hx0+hr*.58,-hr*.4,hr*.24,0,7);g.fill();g.beginPath();g.arc(hx0+hr*.58,hr*.4,hr*.24,0,7);g.fill();g.fillStyle='#200';g.beginPath();g.arc(hx0+hr*.66,-hr*.4,hr*.1,0,7);g.fill();g.beginPath();g.arc(hx0+hr*.66,hr*.4,hr*.1,0,7);g.fill()}
 const fl2=Math.sin(t*8)*.08*k;
 if(cs==0){g.strokeStyle='#e22';g.lineWidth=k*.13;g.beginPath();g.arc(hx0,0,hr*.86,Math.PI*.62,Math.PI*1.38);g.stroke();g.lineWidth=k*.08;g.beginPath();g.moveTo(hx0-hr*.85,-.05*k);g.lineTo(hx0-hr*.85-.55*k,-.16*k+fl2);g.moveTo(hx0-hr*.85,.05*k);g.lineTo(hx0-hr*.85-.5*k,.16*k-fl2);g.stroke()}
 else if(cs==1){g.fillStyle='#223';g.beginPath();g.arc(hx0-.03*k,0,hr*1.03,0,7);g.fill();g.fillStyle='#34406a';g.beginPath();g.arc(hx0-.03*k,0,hr*.7,0,7);g.fill();g.fillStyle='#161c34';g.beginPath();g.ellipse(hx0+hr*.9,0,.2*k,hr*.8,0,-1.5,1.5);g.fill()}
 else if(cs==2){g.strokeStyle='#ffcc22';g.lineWidth=k*.12;g.beginPath();g.arc(hx0,0,hr*.92,0,7);g.stroke();g.fillStyle='#ffcc22';for(let i=0;i<6;i++){g.beginPath();g.arc(hx0+Math.cos(i*1.047)*hr*.95,Math.sin(i*1.047)*hr*.95,k*.1,0,7);g.fill()}g.fillStyle='#ff4466';g.beginPath();g.arc(hx0,0,k*.09,0,7);g.fill()}
 else if(cs==3){g.strokeStyle='#ff4455';g.lineWidth=k*.15;g.beginPath();g.moveTo(hx0+.05*k,-hr*.85);g.quadraticCurveTo(hx0+.4*k,-hr*1.55,hx0+.8*k,-hr*1.3);g.moveTo(hx0+.05*k,hr*.85);g.quadraticCurveTo(hx0+.4*k,hr*1.55,hx0+.8*k,hr*1.3);g.stroke()}
 else if(cs==4){g.strokeStyle='rgba(255,255,170,'+(.55+Math.sin(t*4)*.3)+')';g.lineWidth=k*.1;g.beginPath();g.arc(hx0,0,hr*1.4,0,7);g.stroke()}
 if(oo==1){g.fillStyle='#14141c';g.beginPath();g.arc(hx0,0,hr*1.04,0,7);g.fill();g.fillStyle='#ff3344';g.fillRect(hx0+hr*.5,-hr*.5,hr*.28,hr*.22);g.fillRect(hx0+hr*.5,hr*.28,hr*.28,hr*.22);g.strokeStyle='#e22';g.lineWidth=k*.12;g.beginPath();g.arc(hx0,0,hr*.9,Math.PI*.58,Math.PI*1.42);g.stroke();g.lineWidth=k*.09;g.beginPath();g.moveTo(hx0-hr*.9,-.06*k);g.lineTo(hx0-hr*.9-.8*k,-.2*k+fl2);g.moveTo(hx0-hr*.9,.06*k);g.lineTo(hx0-hr*.9-.7*k,.2*k-fl2);g.stroke()}
 else if(oo==2){g.fillStyle='#c0c8d4';g.beginPath();g.arc(hx0,0,hr*1.05,0,7);g.fill();g.strokeStyle='#8a94a4';g.lineWidth=k*.1;g.beginPath();g.moveTo(hx0-hr,0);g.lineTo(hx0+hr*.9,0);g.stroke();g.fillStyle='#222';g.fillRect(hx0+hr*.5,-hr*.55,hr*.14,hr*1.1);g.fillStyle='#ee3333';g.beginPath();g.ellipse(hx0-hr*1.2,0,.5*k,.17*k,fl2*2,0,7);g.fill()}
 else if(oo==3){for(let i=0;i<6;i++){const an=Math.PI+(i-2.5)*.5,len=hr*(.9+.55*Math.sin(t*12+i*1.7));g.fillStyle=i%2?'#ffdd33':'#ff6a1a';g.beginPath();g.moveTo(hx0+Math.cos(an-.2)*hr,Math.sin(an-.2)*hr);g.lineTo(hx0+Math.cos(an)*(hr+len),Math.sin(an)*(hr+len));g.lineTo(hx0+Math.cos(an+.2)*hr,Math.sin(an+.2)*hr);g.fill()}}
 else if(oo==4){g.fillStyle='#0a2a33';g.fillRect(hx0+hr*.3,-hr*.78,hr*.62,hr*1.56);g.fillStyle='#66ffff';g.fillRect(hx0+hr*.46,-hr*.6,hr*.28,hr*1.2);g.strokeStyle='#66ffff';g.lineWidth=k*.06;g.beginPath();g.moveTo(hx0-hr*.5,hr*.6);g.lineTo(hx0-hr*1.1,hr*1.1);g.stroke();g.fillStyle='#ff4466';g.beginPath();g.arc(hx0-hr*1.1,hr*1.1,k*.08,0,7);g.fill()}
 else if(oo==5){g.strokeStyle='#ffd700';g.lineWidth=k*.15;g.beginPath();g.arc(hx0,0,hr*.95,0,7);g.stroke();g.fillStyle='#ffd700';for(let i=0;i<7;i++){const an=i*.8976;g.beginPath();g.moveTo(hx0+Math.cos(an-.18)*hr*.95,Math.sin(an-.18)*hr*.95);g.lineTo(hx0+Math.cos(an)*hr*1.4,Math.sin(an)*hr*1.4);g.lineTo(hx0+Math.cos(an+.18)*hr*.95,Math.sin(an+.18)*hr*.95);g.fill()}g.fillStyle='#ff3366';g.beginPath();g.arc(hx0,0,k*.1,0,7);g.fill();g.strokeStyle='rgba(255,230,120,'+(.5+Math.sin(t*4)*.3)+')';g.lineWidth=k*.08;g.beginPath();g.arc(hx0,0,hr*1.75,0,7);g.stroke()}
 else if(oo==6){g.fillStyle='#d0d8ff';g.beginPath();g.arc(hx0,0,hr*1.05,0,7);g.fill();g.strokeStyle='#e8ecff';g.lineWidth=k*.12;g.beginPath();g.moveTo(hx0-hr*.2,-hr);g.quadraticCurveTo(hx0-hr*.9,-hr*1.7,hx0-hr*1.5,-hr*1.9);g.moveTo(hx0-hr*.2,hr);g.quadraticCurveTo(hx0-hr*.9,hr*1.7,hx0-hr*1.5,hr*1.9);g.stroke()}
 if(eg=='h'){g.strokeStyle='#e8d9a0';g.lineWidth=k*.14;g.beginPath();g.moveTo(hx0+hr*.1,-hr*.8);g.quadraticCurveTo(hx0+hr*.6,-hr*1.5,hx0+hr*1.3,-hr*1.2);g.moveTo(hx0+hr*.1,hr*.8);g.quadraticCurveTo(hx0+hr*.6,hr*1.5,hx0+hr*1.3,hr*1.2);g.stroke()}
 else if(eg=='B'){g.fillStyle='#ffcc22';for(let i=0;i<8;i++){const an=i*.7854;g.beginPath();g.moveTo(hx0+Math.cos(an-.2)*hr,Math.sin(an-.2)*hr);g.lineTo(hx0+Math.cos(an)*hr*1.45,Math.sin(an)*hr*1.45);g.lineTo(hx0+Math.cos(an+.2)*hr,Math.sin(an+.2)*hr);g.fill()}}
 g.restore();
 const cf=Math.cos(f),sf=Math.sin(f);return[x+(hR[0]*cf-hR[1]*sf)*sc,y+(hR[0]*sf+hR[1]*cf)*sc]}
function tracer(m,x1,y1,x2,y2,w,c){g.lineCap='round';const L=(col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
 if(m==1){L('#ffee8855',w*2);L('#fff6c0',w*.6)}else if(m==2){L('#ff550088',w*2.2);L('#ffcc33',w*.9)}else if(m==3){L('#ffaa3366',w*2);L('#ffffff',w*.5);L(c,w*.9)}
 else if(m==4){const n=6,dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;for(const q of[['#66aaff',w*1.3],['#ffffff',w*.45]]){g.strokeStyle=q[0];g.lineWidth=q[1];g.beginPath();g.moveTo(x1,y1);for(let i=1;i<n;i++){const o=(Math.random()-.5)*l*.1;g.lineTo(x1+dx*i/n+nx*o,y1+dy*i/n+ny*o)}g.lineTo(x2,y2);g.stroke()}}
 else if(m==5){L('#9944ff66',w*2.4);L('#ffe066',w*.7);g.fillStyle='#ffffcc';for(let i=0;i<3;i++){const q=Math.random();g.fillRect(x1+(x2-x1)*q-2,y1+(y2-y1)*q-2,4,4)}}else if(m==6){L('#88ddff77',w*2.2);L('#ffffff',w*.6)}else if(m==7){L('#aa001177',w*2.2);L('#ff4455',w*.8)}else if(m==8){L('#ffbb2266',w*3);L('#fff3b0',w*1.1)}else if(m==9){L('#ffd70077',w*3);L('#fff6c0',w*1.1);g.fillStyle='#fff';for(let i=0;i<4;i++){const q=Math.random();g.fillRect(x1+(x2-x1)*q-2,y1+(y2-y1)*q-2,4,4)}}else if(m==10){L('#8899ff66',w*2.6);L('#e8ecff',w*.9)}else L(c||'#fff',w)}
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function panelBox(x,y,w,h,r,f){rr(x,y,w,h,r);g.fillStyle=f||'#0b1220cc';g.fill();g.strokeStyle='#ffffff30';g.lineWidth=1.5;g.stroke()}
function txt(s,x,y,size,col,al,bold){g.font=(bold?'800 ':'600 ')+size+'px system-ui,sans-serif';g.textAlign=al||'left';g.lineWidth=size*.18;g.strokeStyle='#000a';g.strokeText(s,x,y);g.fillStyle=col||'#fff';g.fillText(s,x,y)}
function ribbon(s,y,col,a,hs){g.globalAlpha=clamp(a,0,1);const tw=(s.length*11+50)*hs;panelBox(W/2-tw/2,y-18*hs,tw,36*hs,18*hs,'#0b1220ee');txt(s,W/2,y+6*hs,16*hs,col,'center',1);g.globalAlpha=1}
function drawAvatar(c,cx,cy,r){const old=g;g=c;g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.clip();const gr=g.createLinearGradient(0,cy-r,0,cy+r);gr.addColorStop(0,'#3a4a6a');gr.addColorStop(1,'#222233');g.fillStyle=gr;g.fillRect(cx-r,cy-r,r*2,r*2);man(cx,cy+r*.05,r*1.25,bodyCol(),null,0,0,1,0,0,-1.5708,0);g.restore();g=old}
const mixc=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v*t+B[i]*(1-t)).toString(16).padStart(2,'0')).join('')};
const gunPal=c=>[mixc(c,'#1e2228',.4),c,mixc(c,'#7a4a24',.3),mixc(c,'#9aa3b2',.38),'#16181c','#88ccff'];
function gunIcon(w,k,col){g.lineWidth=Math.max(1,k*.035);g.strokeStyle='#000b';const pal=gunPal(col||TIERS[skin][1]);for(const o of w.dbl?[-.3,.3]:[0])drawShapes(w,k,pal,o)}
function shadow(x,y,k){g.fillStyle='#0000004d';g.beginPath();g.ellipse(x+k*.1,y+k*.14,k*.78,k*.7,0,0,7);g.fill()}
function wep(x,y,k,o,face){const sw=o.at>.55?clamp((.8-o.at)/.14,0,1):0,a=face-1+2.1*sw,L=[0,.8,1.3,1.5][o.wt]*k,ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);
 g.strokeStyle='#000a';g.lineWidth=k*.3;g.stroke();g.strokeStyle=o.wt==1?'#dde':'#a73';g.lineWidth=k*.18;g.stroke();
 if(o.wt==3){g.fillStyle='#bbb';g.beginPath();g.arc(ex,ey,k*.3,0,7);g.fill()}}
// armed car, seen from above: body, wheels with moving tread, steering front wheels, turret
function carBody(u,k){
 for(const fx of[.62,-.62])for(const sd of[-1,1]){g.save();g.translate(fx*k,sd*.52*k);if(fx>0)g.rotate(u.steer||0);g.fillStyle='#14161a';rr(-.27*k,-.16*k,.54*k,.32*k,.08*k);g.fill();
  g.strokeStyle='#454b55';g.lineWidth=2;for(let i=0;i<3;i++){const tx=(((i*.18+(u.odo||0)*.34)%.54)+.54)%.54-.27;g.beginPath();g.moveTo(tx*k,-.14*k);g.lineTo(tx*k,.14*k);g.stroke()}g.restore()}
 g.fillStyle='#4b6b3a';g.strokeStyle='#1a2614';g.lineWidth=2;rr(-.95*k,-.42*k,1.9*k,.84*k,.16*k);g.fill();g.stroke();
 g.fillStyle='#5c7f47';rr(.35*k,-.38*k,.58*k,.76*k,.12*k);g.fill();
 g.fillStyle='#9fd4e6';g.beginPath();g.moveTo(.3*k,-.34*k);g.lineTo(.12*k,-.28*k);g.lineTo(.12*k,.28*k);g.lineTo(.3*k,.34*k);g.closePath();g.fill();
 g.fillStyle='#3a5530';rr(-.5*k,-.36*k,.62*k,.72*k,.1*k);g.fill();
 g.fillStyle='#6d5a3a';g.fillRect(-.9*k,-.3*k,.34*k,.6*k);
 g.fillStyle='#ffe58a';g.fillRect(.92*k,-.34*k,.07*k,.16*k);g.fillRect(.92*k,.18*k,.07*k,.16*k);g.fillStyle='#ff3b3b';g.fillRect(-.99*k,-.34*k,.06*k,.14*k);g.fillRect(-.99*k,.2*k,.06*k,.14*k);
 g.save();g.translate(-.12*k,0);g.rotate((u.ta||0)-(u.h||0));g.fillStyle='#2b3827';g.beginPath();g.arc(0,0,.27*k,0,7);g.fill();g.fillStyle='#1d261a';g.fillRect(0,-.07*k,.8*k,.14*k);g.fillStyle='#444';g.fillRect(.78*k,-.09*k,.12*k,.18*k);
 if(u.fl>0){g.fillStyle='#ffe58a';g.beginPath();g.arc(1.0*k,0,.17*k,0,7);g.fill()}g.restore()}
function heliBody(u,k){
 g.strokeStyle='#1c1f26';g.lineWidth=k*.08;g.lineCap='round';g.beginPath();g.moveTo(-.8*k,-.52*k);g.lineTo(.9*k,-.52*k);g.moveTo(-.8*k,.52*k);g.lineTo(.9*k,.52*k);g.stroke();
 g.fillStyle='#4a5a6a';g.fillRect(-2.3*k,-.1*k,1.6*k,.2*k);g.fillStyle='#3a4856';g.fillRect(-2.36*k,-.3*k,.3*k,.6*k);
 g.save();g.translate(-2.28*k,0);g.rotate(t*40);g.strokeStyle='#cfd6de';g.lineWidth=k*.05;g.beginPath();g.moveTo(0,-.3*k);g.lineTo(0,.3*k);g.stroke();g.restore();
 g.fillStyle='#55677a';g.strokeStyle='#1c2430';g.lineWidth=2;g.beginPath();g.ellipse(0,0,1.05*k,.55*k,0,0,7);g.fill();g.stroke();
 g.fillStyle='#9fd9ff';g.beginPath();g.ellipse(.55*k,0,.5*k,.38*k,0,0,7);g.fill();g.fillStyle='#3b4a5a';g.beginPath();g.ellipse(-.35*k,0,.4*k,.3*k,0,0,7);g.fill()}
function drawSup(u,x,y){const car=u.k=='car',k=U;
 if(!u.st){shadow(x+u.z*U*.15,y+u.z*U*.2,k*(car?1.3:1.5));g.save();g.translate(x,y);g.rotate(u.h||0);if(car)carBody(u,k);else heliBody(u,k);g.restore();chute(x,y,k*1.5,u.z,'#ee4444');return}
 if(car){shadow(x,y,k*1.25);g.save();g.translate(x,y);g.rotate(u.h);carBody(u,k);g.restore();return}
 const z=u.z,sp=Math.min(1,u.t*1.2),s=1+z*.1;
 g.fillStyle='#00000040';g.beginPath();g.ellipse(x+z*U*.35,y+z*U*.5,k*1.2*s,k*.65*s,u.h,0,7);g.fill();
 g.save();g.translate(x,y-z*U*.12);g.scale(s,s);g.rotate(u.h);heliBody(u,k);g.restore();
 g.save();g.translate(x,y-z*U*.12);g.scale(s,s);const ra=t*(4+36*sp);g.fillStyle='rgba(230,240,255,'+(.04+.12*sp)+')';g.beginPath();g.arc(0,0,k*2,0,7);g.fill();
 g.strokeStyle='rgba(30,36,48,'+(.9-.45*sp)+')';g.lineWidth=k*.14;g.lineCap='round';g.beginPath();for(let i=0;i<2;i++){const an=ra+i*Math.PI;g.moveTo(Math.cos(an)*k*.18,Math.sin(an)*k*.18);g.lineTo(Math.cos(an)*k*2,Math.sin(an)*k*2)}g.stroke();
 g.fillStyle='#1c1f26';g.beginPath();g.arc(0,0,k*.16,0,7);g.fill();g.restore()}
function drawTh(o){const q=o.t/o.dur,x=o.x0+(o.x1-o.x0)*q,y=o.y0+(o.y1-o.y0)*q,z=Math.sin(Math.PI*q)*3;S2(x,y);const sx=SX,sy=SY,k=U*.26;
 g.fillStyle='#0000004d';g.beginPath();g.ellipse(sx+z*7,sy+z*9,k*1.1,k*.95,0,0,7);g.fill();
 g.save();g.translate(sx,sy);g.scale(1+z*.28,1+z*.28);g.rotate(o.t*14);
 if(o.k=='g'){g.fillStyle='#4a7a3a';g.beginPath();g.ellipse(0,0,k,k*1.2,0,0,7);g.fill();g.fillStyle='#222';g.fillRect(-k*.3,-k*1.5,k*.6,k*.5)}
 else if(o.k=='f'){g.fillStyle='#7a4a1a';g.fillRect(-k*.5,-k*.5,k,k*1.4);g.fillRect(-k*.25,-k*1.2,k*.5,k*.7);g.fillStyle='#ff9933';g.beginPath();g.moveTo(-k*.3,-k*1.2);g.lineTo(0,-k*2.2);g.lineTo(k*.3,-k*1.2);g.fill()}
 else if(o.k=='c'){g.fillStyle='#77ccff';g.beginPath();g.arc(0,0,k*1.1,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-k*.3,-k*.3,k*.35,0,7);g.fill()}
 else if(o.k=='h'){g.fillStyle='#111';g.beginPath();g.arc(0,0,k*1.1,0,7);g.fill();g.strokeStyle='#cc88ff';g.lineWidth=2;g.beginPath();g.ellipse(0,0,k*1.6,k*.5,0,0,7);g.stroke()}
 else{g.fillStyle='#ee9900';g.beginPath();g.arc(0,0,k*1.1,0,7);g.fill();g.fillStyle='#ffee66';for(let i=0;i<5;i++)g.fillRect(Math.cos(i*1.26)*k*.8-2,Math.sin(i*1.26)*k*.8-2,4,4)}
 g.restore()}
function drawZn(z){S2(z.x,z.y);const rr_=z.r*U;
 if(z.ty=='f'){g.fillStyle='#ff550033';g.beginPath();g.arc(SX,SY,rr_,0,7);g.fill();for(let i=0;i<14;i++){const an=i*.9+z.l*.2,rad=rr_*(.2+.7*((i*37%10)/10)),fx_=SX+Math.cos(an)*rad,fy=SY+Math.sin(an)*rad,sz=U*(.2+.1*Math.sin(t*11+i*2));
   g.fillStyle='#ff8822';g.beginPath();g.arc(fx_,fy,sz,0,7);g.fill();g.fillStyle='#ffee66';g.beginPath();g.arc(fx_,fy,sz*.5,0,7);g.fill()}}
 else if(z.ty=='h'){g.fillStyle='#30105088';g.beginPath();g.arc(SX,SY,rr_,0,7);g.fill();g.strokeStyle='#cc88ff';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.arc(SX,SY,rr_*(.4+i*.25),t*3+i*2,t*3+i*2+3.5);g.stroke()}g.fillStyle='#000';g.beginPath();g.arc(SX,SY,U*.35,0,7);g.fill()}
 else if(z.ty=='c'){g.fillStyle='#88ddff33';g.beginPath();g.arc(SX,SY,rr_,0,7);g.fill();g.fillStyle='#cceeff';for(let i=0;i<7;i++){const an=i*.9,x=SX+Math.cos(an)*rr_*.7,y=SY+Math.sin(an)*rr_*.7;g.save();g.translate(x,y);g.rotate(an);g.beginPath();g.moveTo(0,-U*.3);g.lineTo(U*.12,0);g.lineTo(0,U*.3);g.lineTo(-U*.12,0);g.fill();g.restore()}}}
const amb=[];for(let i=0;i<28;i++)amb.push({x:Math.random(),y:Math.random(),v:.2+Math.random()});
const dr=[];
function drawTrk(u){const T=u.trk;if(!T||T.length<2)return;g.strokeStyle='#00000030';g.lineWidth=Math.max(2,U*.11);g.lineCap='round';for(let sd=-1;sd<=1;sd+=2){g.beginPath();for(let i=0;i<T.length;i++){const q=T[i];S2(q.x-Math.sin(q.h)*sd*.4,q.y+Math.cos(q.h)*sd*.4);if(i)g.lineTo(SX,SY);else g.moveTo(SX,SY)}g.stroke()}}
function draw(){
 g.save();if(shake>0)g.translate((Math.random()-.5)*shake*30,(Math.random()-.5)*shake*30);
 g.fillStyle='#2d5a37';g.fillRect(-20,-20,W+40,H+40);
 const cyp=H*CYF,c0=Math.floor((P.x-W/2/U)/2)-1,c1=Math.ceil((P.x+W/2/U)/2)+1,r0=Math.floor((P.y-cyp/U)/2)-1,r1=Math.ceil((P.y+(H-cyp)/U)/2)+1;dr.length=0;
 for(let j=r0;j<=r1;j++)for(let i=c0;i<=c1;i++){const h=hash(i,j);S2(i*2,j*2);
  if((i+j)&1){g.fillStyle='#326340';g.fillRect(SX,SY,2*U+1,2*U+1)}
  if(h%5==2){g.strokeStyle='#3f7a4a';g.lineWidth=2;g.beginPath();const a=SX+(h%97)/97*2*U,b=SY+(h%89)/89*2*U;g.moveTo(a,b);g.lineTo(a-4,b-3);g.moveTo(a,b);g.lineTo(a+4,b-3);g.moveTo(a,b);g.lineTo(a,b-5);g.stroke()}
  if(h%13==4){g.fillStyle='#2a5233';g.beginPath();g.arc(SX+(h%71)/71*2*U,SY+(h%61)/61*2*U,U*.12,0,7);g.fill()}}
 for(const u of sup)if(u.k=='car'&&u.trk)drawTrk(u);
 for(const z of zn)drawZn(z);
 for(const m of mines){S2(m.x,m.y);g.fillStyle='#00000040';g.beginPath();g.arc(SX+2,SY+3,U*.34,0,7);g.fill();g.fillStyle='#2a2d33';g.beginPath();g.arc(SX,SY,U*.32,0,7);g.fill();g.strokeStyle='#555';g.lineWidth=2;g.stroke();g.fillStyle='#ff3333';g.beginPath();g.arc(SX,SY,U*.09,0,7);g.fill()}
 for(const q of gh){S2(q.x,q.y);const f=1-q.l/.7;g.save();g.translate(SX,SY);g.rotate(f*(q.sp||1.5));g.globalAlpha=Math.min(1,q.l/.35);man(0,0,q.k,q.c,null,0,0,0,0,0,q.f0||0,0);g.restore()}
 g.textAlign='center';g.font='bold '+U*.3+'px sans-serif';
 for(const p of pk){S2(p.x,p.y);const c=p.ty.c,pul=1+Math.sin(t*4+p.x)*.06;shadow(SX,SY,U*.5);g.fillStyle=c+'66';g.beginPath();g.arc(SX,SY,U*.5*pul,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(SX,SY,U*.36,0,7);g.fill();g.fillStyle='#000';g.fillText(p.ty.s,SX,SY+U*.1)}
 for(const q of gm){S2(q.x,q.y);const big=q.v>=60,s_=U*(big?.26:.2)*(1+q.z*.4);shadow(SX+q.z*U*.2,SY+q.z*U*.25,s_*1.5);g.save();g.translate(SX,SY);g.rotate(t*1.2+q.x);g.fillStyle=big?'#ff77ee':'#66e0ff';g.beginPath();g.moveTo(0,-s_);g.lineTo(s_*.8,0);g.lineTo(0,s_);g.lineTo(-s_*.8,0);g.closePath();g.fill();g.fillStyle='#ffffffaa';g.beginPath();g.moveTo(0,-s_);g.lineTo(s_*.35,-s_*.1);g.lineTo(0,0);g.lineTo(-s_*.35,-s_*.1);g.fill();g.restore()}
 for(const e of en)dr.push(e);for(const a of allies)dr.push(a);for(const u of sup)if(u.k=='car')dr.push(u);dr.push(P);dr.sort((a,b)=>a.y-b.y);
 for(const o of dr){S2(o.x,o.y);
  if(o===P){const k=ks(),z=P.z;
   if(outf>=3){const rr_=U*(outf==3?1.5:1.1)*(1+Math.sin(t*6)*.05);g.strokeStyle=outf==3?'#ff8822aa':outf==5?'#ffd700aa':outf==6?'#aabbffaa':'#66ffffaa';g.lineWidth=3;g.beginPath();g.arc(SX,SY,rr_,0,7);g.stroke()}
   shadow(SX+z*U*.3,SY+z*U*.4,k*(1+Math.min(.25,z*.15)));
   const sq=Math.max(0,P.land)/.16;g.save();g.translate(SX,SY);g.scale(1+.14*sq,1+.14*sq);g.translate(-SX,-SY);
   man(SX,SY,k,bodyCol(),P.a,P.ph,0,1,P.run,P.run*.07,P.fa,clamp(z/.5,0,1));g.restore();
   if(shield>0&&shield<500){g.strokeStyle='#44ffff88';g.lineWidth=3;g.beginPath();g.arc(SX,SY,k*1.5,0,7);g.stroke()}}
  else if(o.ally){const k=ks(),z=o.z,col=o.fl>0?'#ffffff':o.col;
   if(o.st==0){shadow(SX+z*U*.2,SY+z*U*.3,k);man(SX,SY,k,col,null,0,1,0,0,0,o.fa,1);chute(SX,SY,k*1.3,z)}
   else{g.strokeStyle=o.T.c+'99';g.lineWidth=2;g.beginPath();g.arc(SX,SY,k*1.2,0,7);g.stroke();shadow(SX,SY,k);const ow=wOv,og=gunCol;wOv=o.w;gunCol=o.T.c;man(SX,SY,k,col,o.a,o.ph,1,0,o.run*.9,o.run*.06,o.fa,0);wOv=ow;gunCol=og;
    const bw=k*1.5;g.fillStyle='#0008';g.fillRect(SX-bw/2,SY-k*1.55,bw,4);g.fillStyle=o.T.c;g.fillRect(SX-bw/2,SY-k*1.55,bw*clamp(o.hp/o.mh,0,1),4);
    const my=SY-k*1.95+Math.sin(t*5)*2;g.fillStyle=o.T.c;g.beginPath();g.moveTo(SX-k*.22,my-k*.3);g.lineTo(SX+k*.22,my-k*.3);g.lineTo(SX,my);g.fill()}}
  else if(o.sup){drawSup(o,SX,SY)}
  else{let k=ks(0,o.sc);if(o.born>0)k*=1-o.born/.4*.8;o.k=k;if(SX<-k*3||SX>W+k*3||SY<-k*3||SY>H+k*3)continue;
   const fa=o.fa||0,fz=o.frz>0,sp8=o.ty=='f'?13:o.ty=='b'||o.ty=='B'?5:o.ty=='x'?11:8,amp=fz?0:o.ty=='f'?1.3:o.ty=='b'||o.ty=='B'?.8:1,ln=o.ty=='f'?.12:o.ty=='h'&&o.dash>0?.2:o.ty=='h'&&o.wind>0?-.1:.04;
   const col=o.fl>0?'#ffffff':fz?'#99ddff':o.wind>0&&(t*20|0)%2?'#ffffff':o.c;
   if(o.wind>0){g.save();g.translate(SX,SY);g.rotate(fa);g.fillStyle='rgba(255,60,40,.22)';g.fillRect(0,-k*.7,U*7,k*1.4);g.fillStyle='rgba(255,60,40,.5)';for(let i=1;i<5;i++){const x=U*i*1.6;g.beginPath();g.moveTo(x,-k*.4);g.lineTo(x+k*.5,0);g.lineTo(x,k*.4);g.fill()}g.restore()}
   shadow(SX,SY,k);
   let hd;if(o.ty=='s'){const ow=wOv,og=gunCol;wOv=WP[5];gunCol='#44aadd';hd=man(SX,SY,k,col,fa,fz?0:t*sp8+o.id,1,0,amp,ln,fa,o.hop,o.ty);wOv=ow;gunCol=og}
   else hd=man(SX,SY,k,col,null,fz?0:t*sp8+o.id,1,0,amp,ln,fa,o.hop,o.ty);
   if(o.wt)wep(hd[0],hd[1],k,o,fa);
   if(o.burn>0){for(let i=0;i<3;i++){const an=t*9+i*2.1;g.fillStyle=i%2?'#ff8822':'#ffdd33';g.beginPath();g.arc(SX+Math.cos(an)*k*.6,SY+Math.sin(an)*k*.6,k*.22,0,7);g.fill()}}
   if(o.ty=='x'){const bx=hd[0]+Math.cos(fa)*k*.3,by=hd[1]+Math.sin(fa)*k*.3;g.fillStyle='#111';g.beginPath();g.arc(bx,by,k*.34,0,7);g.fill();g.fillStyle=(t*8|0)%2?'#ff3333':'#ffff00';g.beginPath();g.arc(bx,by,k*.1,0,7);g.fill()}
   if(o.ty=='b'||o.ty=='B'){const bw=k*2;g.fillStyle='#440000';g.fillRect(SX-bw/2,SY-k*1.5,bw,5);g.fillStyle='#ff5555';g.fillRect(SX-bw/2,SY-k*1.5,bw*Math.max(0,o.hp/o.mh),5)}}}
 for(const u of sup)if(u.k=='heli'){S2(u.x,u.y);drawSup(u,SX,SY)}
 for(const o of th)drawTh(o);
 if(ul('blades')){const nb=ul('blades')+1,R=1.5+.1*ul('blades'),ba=t*3.4;g.fillStyle='#bfe9ff';g.strokeStyle='#4aa3d8';g.lineWidth=1.5;for(let i=0;i<nb;i++){const a=ba+i*6.2832/nb;S2(P.x+Math.cos(a)*R,P.y+Math.sin(a)*R);const k=ks();g.save();g.translate(SX,SY);g.rotate(t*12+i);g.beginPath();g.moveTo(0,-k*.5);g.lineTo(k*.26,0);g.lineTo(0,k*.5);g.lineTo(-k*.26,0);g.closePath();g.fill();g.stroke();g.restore()}}
 for(const e of en)if(e.chg>0){S2(e.lx,e.ly);const lx=SX,ly=SY;S2(e.x,e.y);g.strokeStyle='#ff4444aa';g.lineWidth=2;g.beginPath();g.moveTo(SX,SY);g.lineTo(lx,ly);g.stroke();g.beginPath();g.arc(lx,ly,U*.9,0,7);g.stroke()}
 for(const f of fx){if(f.ring){S2(f.x,f.y);const r=f.r*U*(1-f.l/(f.d||.25));g.strokeStyle=f.c||'#ffff88';g.lineWidth=3;g.beginPath();g.arc(SX,SY,r,0,7);g.stroke()}
  else tracer(f.m||0,f.x1,f.y1,f.x2,f.y2,f.w||3,f.c)}
 for(const p of pa){S2(p.x,p.y);g.fillStyle=p.c;const s5=p.s||5;g.fillRect(SX+p.ox,SY+p.oy,s5,s5)}
 g.font='bold '+U*.34+'px sans-serif';g.textAlign='center';for(const q of dn){S2(q.x,q.y);g.fillStyle=q.c||'#ffee44';g.fillText(q.v,SX,SY-q.h-(.7-q.l)*U*1.5)}
 if(!lowQ){const tt=performance.now()/1000;g.fillStyle='#ffffff30';for(const a of amb){g.fillRect((a.x*W+tt*a.v*12)%W,(a.y*H+Math.sin(tt*a.v+a.x*9)*14+tt*a.v*5)%H,2.5,2.5)}}
 g.restore();if(!lowQ)g.drawImage(vg,0,0,W,H);
 if(flash>0){g.fillStyle='#ff000033';g.fillRect(0,0,W,H)}
 if(S=='home'||S=='over')return;
 const hs=clamp(U/40,.9,1.5),w=wpn(),r=24*hs,ax=12*hs+r,ay=10*hs+r,hr=clamp(hp/maxHp,0,1),hc=hr>.5?'#44dd66':hr>.25?'#ffbb33':'#ff4444';
 if(hr<.3){g.fillStyle='rgba(255,0,0,'+(.08+.06*Math.sin(t*6))+')';g.fillRect(0,0,W,H)}
 if(joy){g.strokeStyle='#fff6';g.lineWidth=3;g.beginPath();g.arc(joy.ox,joy.oy,U*1.5,0,7);g.stroke();g.fillStyle='#fff5';g.beginPath();g.arc(joy.ox+joy.dx*U*1.5,joy.oy+joy.dy*U*1.5,U*.5,0,7);g.fill()}
 g.fillStyle='#0b1220';g.beginPath();g.arc(ax,ay,r+4*hs,0,7);g.fill();g.lineWidth=5*hs;g.strokeStyle='#ffffff22';g.beginPath();g.arc(ax,ay,r+1,0,7);g.stroke();g.strokeStyle=hc;g.beginPath();g.arc(ax,ay,r+1,-1.57,-1.57+6.283*hr);g.stroke();drawAvatar(g,ax,ay,r-3*hs);
 const bx=ax+r+10*hs,bw=96*hs,bh=18*hs;rr(bx,ay-bh-2,bw,bh,bh/2);g.fillStyle='#0b1220cc';g.fill();rr(bx+2,ay-bh,Math.max(0,(bw-4)*hr),bh-4,(bh-4)/2);g.fillStyle=hc;g.fill();txt(Math.ceil(hp)+' / '+maxHp,bx+bw/2,ay-5*hs,11*hs,'#fff','center',1);
 if(shield>0&&shield<500){rr(bx,ay+4,bw,8*hs,4*hs);g.fillStyle='#0b1220cc';g.fill();rr(bx+1,ay+5,Math.max(0,(bw-2)*Math.min(1,shield/10)),8*hs-2,3*hs);g.fillStyle='#44ffff';g.fill()}
 const sy=ay+r+10*hs;panelBox(12*hs,sy,150*hs,36*hs,10*hs);txt('SCORE',20*hs,sy+14*hs,9*hs,'#9ab','left',1);txt(fmt(Math.floor(score)),20*hs,sy+31*hs,18*hs,'#fff','left',1);
 const xy=sy+36*hs+6*hs;rr(12*hs,xy,150*hs,10*hs,5*hs);g.fillStyle='#0b1220cc';g.fill();rr(12*hs,xy,Math.max(4,150*hs*Math.min(1,pxp/XPN(plv))),10*hs,5*hs);g.fillStyle='#e0a800';g.fill();txt('LV '+plv,18*hs,xy+9*hs,8.5*hs,'#fff','left',1);
 let cx=12*hs+16*hs;const cy=xy+10*hs+22*hs;
 for(const q of[['🛡',shield,10,'#44ffff'],['🏃',runT,8*puMul,'#44ccff'],['⚡',boostT,8*puMul,'#ffdd33'],['🦘',jumpT,10*puMul,'#cc66ff'],['🔥',rapidT,6*puMul,'#ffaa33']])if(q[1]>0&&q[1]<500){g.fillStyle='#0b1220cc';g.beginPath();g.arc(cx,cy,15*hs,0,7);g.fill();g.strokeStyle=q[3];g.lineWidth=3*hs;g.beginPath();g.arc(cx,cy,15*hs,-1.57,-1.57+6.283*clamp(q[1]/q[2],0,1));g.stroke();g.font=14*hs+'px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(q[0],cx,cy+5*hs);cx+=36*hs}
 if(allies.length<4){const rem=Math.max(0,allyAt-t);txt('🪂 Ally in '+Math.floor(rem/60)+':'+String(Math.floor(rem%60)).padStart(2,'0'),14*hs,cy+34*hs,11*hs,'#9fe8b4','left',1)}
 const gs=fmt(gems),gw=(gs.length*10+48)*hs,gx=W-64-gw;panelBox(gx,12*hs,gw,30*hs,15*hs);txt('💎 '+gs,gx+gw/2,33*hs,15*hs,'#88ffff','center',1);
 const wh=58*hs,ww=190*hs,wx=12*hs,wy=H-wh-12*hs;panelBox(wx,wy,ww,wh,14*hs);g.save();g.translate(wx+14*hs,wy+wh*.42);gunIcon(w,Math.min(26*hs,52*hs/w.len));g.restore();
 txt(w.n,wx+88*hs,wy+20*hs,13*hs,'#fff','left',1);const nx=WP.find(q=>q.at>score);
 if(nx){const pr=clamp((score-w.at)/(nx.at-w.at),0,1);rr(wx+88*hs,wy+27*hs,96*hs,7*hs,3.5*hs);g.fillStyle='#ffffff22';g.fill();rr(wx+88*hs,wy+27*hs,Math.max(2,96*hs*pr),7*hs,3.5*hs);g.fillStyle='#ffbb33';g.fill();txt('Next: '+nx.n,wx+88*hs,wy+48*hs,10*hs,'#aab','left',0)}else txt('MAX POWER',wx+88*hs,wy+44*hs,11*hs,'#ffbb33','left',1);
 const B=en.find(e=>e.ty=='B'&&!e.dead);if(B){const bw2=Math.min(W*.4,280),bx2=W/2-bw2/2,by=H*.2;panelBox(bx2-4,by-4,bw2+8,20*hs,8*hs);rr(bx2,by,Math.max(2,bw2*clamp(B.hp/B.mh,0,1)),12*hs,6*hs);g.fillStyle='#ee3333';g.fill();txt('BOSS',W/2,by+11*hs,10*hs,'#fff','center',1)}
 if(ev&&ev.ban>0)ribbon(ev.name,H*.27,'#ffcc33',ev.ban*2,hs);else if(bnT>0)ribbon(bn,H*.27,/^(ALLY ARR|SUPPORT)/.test(bn)?'#8ff0a8':'#ff7777',bnT*2,hs);
 if(comboN>=3){const sz=(22+Math.min(10,comboN*.3))*hs*(1+Math.min(.15,comboT*.06));txt('x'+comboN,W/2,H*.35,sz,comboN>=25?'#ff5533':comboN>=10?'#ffaa33':'#ffdd44','center',1);txt('COMBO',W/2,H*.35+14*hs,10*hs,'#fff','center',1)}}
// ---------- home scene: a top-down arena (cached floor, sprite crowd, one animated hero), 30fps, no game simulation
let hArena=null,hAng=0;
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
function spawnH(big,init){const an=Math.random()*6.283,R0=Math.hypot(W,H)*.55,R=init?R0*(.45+Math.random()*.5):R0;return{x:W/2+Math.cos(an)*R,y:H*.5+Math.sin(an)*R,hp:big?3:1,big,sp:(big?24:38)+Math.random()*18,ph:Math.random()*6.28,fa:0}}
function buildHome(){const d=DPR;hArena=mkc(W*d,H*d);const c=hArena.getContext('2d');c.scale(d,d);
 let gr=c.createRadialGradient(W/2,H*.5,10,W/2,H*.5,Math.max(W,H)*.75);gr.addColorStop(0,'#26304f');gr.addColorStop(.5,'#161c33');gr.addColorStop(1,'#0a0d1a');c.fillStyle=gr;c.fillRect(0,0,W,H);
 const T=Math.max(34,U*1.6);c.strokeStyle='#ffffff12';c.lineWidth=1;for(let x=(W/2)%T;x<W;x+=T){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=(H*.5)%T;y<H;y+=T){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
 let seed=7;const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;c.fillStyle='#ffffff0a';for(let i=0;i<46;i++)c.fillRect(Math.floor(rn()*(W/T+1))*T+(W/2)%T-T,Math.floor(rn()*(H/T+1))*T+(H*.5)%T-T,T,T);
 c.fillStyle='#ffffff18';for(let i=0;i<30;i++){c.beginPath();c.arc(rn()*W,rn()*H,1.5,0,7);c.fill()}
 gr=c.createRadialGradient(W/2,H*.5,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.8);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000b');c.fillStyle=gr;c.fillRect(0,0,W,H);
 hEn=[];for(let i=0;i<9;i++)hEn.push(spawnH(i==4,true));buildSpr();hGlowKey=-1}
function buildSpr(){const d=DPR,hk=clamp(H*.058,32,58),mk=(k,col)=>{const fw=Math.ceil(k*3.6),fh=fw,c=mkc(fw*8*d,fh*d),q=c.getContext('2d');q.scale(d,d);const o=g;g=q;for(let i=0;i<8;i++)man(fw*(i+.5),fh/2,k,col,null,i*Math.PI/4,1,0,1,.05,0,0);g=o;return{c,fw,fh}};
 hSp=[mk(hk*.6,'#7a2030'),mk(hk*1.05,'#8a1a40')]}
function buildGlow(){const c=mkc(128,128),q=c.getContext('2d'),col=TIERS[skin][1],gr=q.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,col+'88');gr.addColorStop(.55,col+'33');gr.addColorStop(1,col+'00');q.fillStyle=gr;q.fillRect(0,0,128,128);hGlow=c;
 const k=clamp(H*.058,32,58),d=DPR,sz=Math.ceil(k*6.4),c2=mkc(sz*d,sz*d),q2=c2.getContext('2d');q2.scale(d,d);q2.strokeStyle=col;q2.lineWidth=2;q2.setLineDash([k*.4,k*.28]);q2.beginPath();q2.arc(sz/2,sz/2,k*1.9,0,7);q2.stroke();
 q2.globalAlpha=.5;q2.setLineDash([k*.2,k*.3]);q2.beginPath();q2.arc(sz/2,sz/2,k*2.6,0,7);q2.stroke();q2.globalAlpha=1;q2.setLineDash([]);q2.fillStyle=col;for(let i=0;i<12;i++){const an=i*.5236;q2.fillRect(sz/2+Math.cos(an)*k*3.05-2,sz/2+Math.sin(an)*k*3.05-2,4,4)}
 hRing={c:c2,w:sz,h:sz};hGlowKey=skin}
function drawHome(dt){if(!hBuilt){buildHome();hBuilt=1}if(hGlowKey!=skin)buildGlow();
 const tt=t,k=clamp(H*.058,32,58),hx=W/2,hy=H*.5,rc=TIERS[skin][1],w=wpn(),d=DPR;
 g.drawImage(hArena,0,0,W,H);
 g.globalAlpha=.55+.15*Math.sin(tt*2);const R=k*4;g.drawImage(hGlow,hx-R,hy-R,R*2,R*2);g.globalAlpha=.85;g.save();g.translate(hx,hy);g.rotate(tt*.25);g.drawImage(hRing.c,-hRing.w/2,-hRing.h/2,hRing.w,hRing.h);g.restore();g.globalAlpha=1;
 g.fillStyle=rc;for(let i=0;i<6;i++){const th=tt*1.3+i*1.047;g.fillRect(hx+Math.cos(th)*k*2.6-1.5,hy+Math.sin(th)*k*2.6-1.5,3,3)}
 let tg=null,td=1e9;
 for(const e of hEn){const dx=hx-e.x,dy=hy-e.y,dd=Math.hypot(dx,dy)||1;e.fa=Math.atan2(dy,dx);e.x+=dx/dd*e.sp*dt;e.y+=dy/dd*e.sp*dt;
  if(dd<k*1.2){Object.assign(e,spawnH(e.big,false));continue}
  const sp=hSp[e.big?1:0],f=((tt*(e.big?5:8)+e.ph)/6.2832*8|0)&7;g.save();g.translate(e.x,e.y);g.rotate(e.fa);g.drawImage(sp.c,f*sp.fw*d,0,sp.fw*d,sp.fh*d,-sp.fw/2,-sp.fh/2,sp.fw,sp.fh);g.restore();
  if(dd<td&&e.x>-20&&e.x<W+20&&e.y>-20&&e.y<H+20){td=dd;tg=e}}
 hAng=angLerp(hAng,tg?Math.atan2(tg.y-hy,tg.x-hx):hAng+dt*.5,dt*10);
 shadow(hx,hy,k);
 if(outf>=3){const rr_=k*(outf==3?1.6:1.2)*(1+Math.sin(tt*6)*.05);g.strokeStyle=outf==3?'#ff8822aa':outf==5?'#ffd700aa':outf==6?'#aabbffaa':'#66ffffaa';g.lineWidth=3;g.beginPath();g.arc(hx,hy,rr_,0,7);g.stroke()}
 const hd=man(hx,hy,k,bodyCol(),hAng,tt*1.2,0,1,0,0,hAng,0);
 hFire-=dt;if(hFire<=0&&tg){hFire=clamp(1/(w.rate*.7),.25,.9);P.fl=.05;P.rc=.08;const mx=hx+Math.cos(hAng)*(k*.42+w.len*k),my=hy+Math.sin(hAng)*(k*.42+w.len*k);hTr={x1:mx,y1:my,x2:tg.x,y2:tg.y,l:.1};tg.hp--;
  for(let i=0;i<6;i++)hpar.push({x:tg.x,y:tg.y,vx:(Math.random()-.5)*120,vy:(Math.random()-.5)*120,l:.4,c:'#ff6a3a',g:0,s:3});
  if(tg.hp<=0)Object.assign(tg,spawnH(tg.big,false));hpar.push({x:hd[0],y:hd[1],vx:Math.cos(hAng+1.5)*50,vy:Math.sin(hAng+1.5)*50,l:.45,c:'#e3b94a',g:0,s:3})}
 if(hTr&&hTr.l>0){tracer(efx,hTr.x1,hTr.y1,hTr.x2,hTr.y2,3,rc);hTr.l-=dt}
 for(let i=hpar.length-1;i>=0;i--){const p=hpar[i];p.l-=dt;if(p.l<=0){hpar.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;g.fillStyle=p.c;g.fillRect(p.x,p.y,p.s,p.s)}
 if(!lowQ){g.fillStyle='#ffb066';for(let i=0;i<hEm.length;i++){const e=hEm[i];g.globalAlpha=.25+.3*Math.sin(tt*e.v*2+i);g.fillRect((e.x*W+Math.sin(tt*.7*e.v+i)*16)%W,H-((e.y*H+tt*22*e.v)%H),2,2)}g.globalAlpha=1}}
// ---------- UI
const E=(tag,cls,txt_,par)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt_!=null)e.textContent=txt_;if(par)par.appendChild(e);return e};
const fmt=n=>Number(n).toLocaleString('en-US'),pname=()=>localStorage.name||'Player',lvl=()=>Math.floor(Math.sqrt(st.kills/5))+1;
function show(idn){panelOpen=idn=='panel';for(const s of['home','panel','over','pz','lv'])$(s).style.display=s==idn?'flex':'none'}
function avatar(c){const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);drawAvatar(x,c.width/2,c.height/2,c.width/2-3)}
function updHome(){const lv=lvl(),a=5*(lv-1)*(lv-1),n=5*lv*lv,bw=WP.reduce((r,w)=>best>=w.at?w:r,WP[0]);
 $('pn').textContent=pname();$('pl').textContent=TIERS[tierOf(best)][0]+' rank';$('lvb').textContent=lv;$('xpb').style.width=clamp((st.kills-a)/(n-a),0,1)*100+'%';$('gv').textContent=fmt(gems);
 $('best').textContent='🏆 '+fmt(best);$('gn').textContent='🔫 '+bw.n;avatar($('av'))}
function updSeason(){const e=$('seas');if(!homeSeasEnd){e.style.display='none';return}e.style.display='inline-flex';e.textContent='⏳ '+fmtCd(homeSeasEnd-(Date.now()+homeOff)).replace(/ \d+s$/,'')}
function panel(title,fill,back){pvCtx=null;pvStage=false;efxPrev=-1;outPrev=-1;lbEl=null;const b=$('pbox');b.replaceChildren();const h=E('div','ph',null,b);E('button','back','‹',h).onclick=()=>{pvCtx=null;pvStage=false;efxPrev=-1;outPrev=-1;lbEl=null;if(back=='over')show('over');else{updHome();show('home')}};E('h2','',title,h);const gp=E('div','pill',null,h);E('span','','💎 '+fmt(gems),gp);fill(E('div','pc',null,b));show('panel')}
const fmtCd=ms=>{ms=Math.max(0,ms);const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4),s=Math.floor(ms%6e4/1e3);return(d?d+'d ':'')+h+'h '+m+'m '+s+'s'};
function applyReward(r){gems+=r.diamonds||0;if(r.kind=='champion'){own[9]=1;ownO[5]=1;exs.champ.push(r.season);efx=9;outf=5}else if(r.kind=='elite'){own[10]=1;ownO[6]=1;exs.elite.push(r.season);efx=10;outf=6}
 sv('gems',gems);sv('own',own);sv('ownO',ownO);sv('exs',exs);sv('efx',efx);sv('outf',outf)}
function rewardText(r){const n='Season '+r.season,d=' · 💎 '+fmt(r.diamonds);if(r.kind=='champion')return '👑 '+n+' CHAMPION'+d+' + exclusive outfit & gun effect';if(r.kind=='elite')return '⭐ '+n+' ELITE (#'+r.rank+')'+d+' + exclusive outfit & gun effect';if(r.kind=='bonus')return '🏅 '+n+' Top 10 (#'+r.rank+')'+d;return n+' participation'+d}
function claimReward(x,back){return post('/claim',{pid:PID,season:x.season}).then(k=>{if(k.ok){applyReward(k.reward);toast('Reward claimed! 💎 '+fmt(k.reward.diamonds));panelLB(back)}}).catch(()=>toast('Could not claim. Try again.'))}
function checkRewards(){if(!API)return;api('/rewards?pid='+PID).then(j=>{const has=!!(j.rewards&&j.rewards.length);$('dLb').style.display=has?'block':'none';if(has)toast('🎁 Season rewards are waiting in the Leaderboard!')}).catch(()=>{})}
function seasonView(box,j,back){box.replaceChildren();lbOff=j.season.now-Date.now();lbEnd=j.season.endsAt;
 const hd=E('div','lbh',null,box);E('div','sn2','Season '+j.season.id,hd);lbEl=E('div','cd','',hd);const rw=E('div','',null,box);
 E('div','note','👑 #1 and ⭐ #2-5 earn exclusive items nobody else can get · #6-10 bonus 💎 · everyone who plays earns 💎',box);
 if(j.you)E('div','you','You: #'+j.you.rank+' · '+fmt(j.you.score),box);
 j.rows.forEach(x=>{const r=E('div','rw'+(x.rank<=5?' top':'')+(x.me?' me':''),null,box);E('span','',(x.rank==1?'🥇':x.rank==2?'🥈':x.rank==3?'🥉':x.rank+'.')+' '+x.name+(x.badge=='champion'?' 👑':x.badge=='elite'?' ⭐':'')+(x.me?' (you)':''),r);E('b','',fmt(x.score),r)});
 if(!j.rows.length)E('div','note','No scores yet this season. Be the first!',box);
 api('/rewards?pid='+PID).then(r=>{$('dLb').style.display=(r.rewards&&r.rewards.length)?'block':'none';for(const x of r.rewards||[]){const c=E('div','rewbox',null,rw);E('div','',rewardText(x),c);E('button','act','Claim',c).onclick=()=>claimReward(x,back)}}).catch(()=>{})}
function hallView(box,j){box.replaceChildren();if(!j.seasons||!j.seasons.length){E('div','note','No past seasons yet. The first winners appear here when this season ends.',box);return}
 for(const s of j.seasons){const c=E('div','hall',null,box);E('div','hs','Season '+s.season+' · ended '+new Date(s.endsAt).toLocaleDateString(),c);for(const x of s.top){const r=E('div','rw'+(x.rank==1?' top':''),null,c);E('span','',(x.rank==1?'👑 ':'⭐ ')+x.name,r);E('b','',fmt(x.score),r)}}
 E('div','note','Winners received exclusive outfits and gun effects that nobody else can get.',box)}
function panelLB(back){panel('Leaderboard',b=>{
 const tb=E('div','tabs',null,b);for(const q of[['season','🏆 This Season'],['hall','👑 Hall of Fame']])E('button',lbTab==q[0]?'on':'',q[1],tb).onclick=()=>{lbTab=q[0];panelLB(back)};
 const box=E('div','',null,b);
 if(!API){E('div','note','📱 Offline mode: scores are saved on this device only. Connect the online leaderboard (see README) for 2-day seasons, a Hall of Fame and exclusive winner rewards.',box);E('div','sd','Your best: '+fmt(best),box);const rows=ld('lb',[]);
  rows.forEach((x,i)=>{const me=x.name==pname(),r=E('div','rw'+(i<5?' top':'')+(me?' me':''),null,box);E('span','',(i==0?'👑 ':i<5?'⭐ ':(i+1)+'. ')+x.name+(me?' (you)':''),r);E('b','',fmt(x.score),r)});if(!rows.length)E('div','note','No scores yet. Play a run!',box);return}
 E('div','note','Loading…',box);const fail=()=>{box.replaceChildren();E('div','note','Could not reach the leaderboard. Check your connection.',box)};
 if(lbTab=='season')api('/top?limit=20&pid='+PID).then(j=>seasonView(box,j,back)).catch(fail);else api('/winners?limit=10').then(j=>hallView(box,j)).catch(fail)},back)}
function panelAch(){panel('Achievements',b=>{let n=0;for(const a of AC)if(ach[a[0]])n++;E('div','note',n+' / '+AC.length+' unlocked',b);for(const a of AC){const d=!!ach[a[0]],r=E('div','rw'+(d?' done':''),null,b);E('span','',(d?'✅ ':'🔒 ')+a[1]+' — '+a[2],r);E('b','','💎 '+fmt(AR(a)),r)}})}
function panelProfile(){panel('Profile',b=>{const c=E('canvas','',null,b);c.width=c.height=110;c.style.cssText='display:block;margin:0 auto 10px;border-radius:50%;border:3px solid #fc3';avatar(c);
 const row=E('div','row',null,b),inp=E('input','',null,row);inp.value=pname();inp.maxLength=12;E('button','','Save',row).onclick=()=>{localStorage.name=(inp.value.trim()||'Player').slice(0,12);toast('Name saved');updHome()};
 const gfxb=E('button','act',null,b),gl=()=>gfx==1?'⚡ Graphics: Low (battery saver)':lowQ?'⚡ Graphics: Auto (now Low)':'✨ Graphics: Auto';gfxb.textContent=gl();gfxb.onclick=()=>{gfx=gfx==1?0:1;lowQ=gfx==1;sv('gfx',gfx);rs();gfxb.textContent=gl();toast(gfx==1?'Low graphics on':'Auto graphics')};
 const gr=E('div','grid2',null,b);for(const q of[['Level',lvl()],['Best score',fmt(best)],['Enemies defeated',fmt(st.kills)],['Runs',st.runs],['Bosses defeated',st.boss],['Achievements',Object.keys(ach).length+'/'+AC.length],['Season titles','👑 '+exs.champ.length+'  ⭐ '+exs.elite.length]]){const d=E('div','st',null,gr);E('b','',''+q[1],d);E('small','',q[0],d)}})}
let pvW=3,pvCtx=null,stTab='ex',pvE=1,pvStage=false;
function on(c,f){const o=g;g=c;g.save();f();g.restore();g=o}
function miniAv(c,i,isOut){on(c.getContext('2d'),()=>{const oc=cos,oo=outf;if(isOut)outf=i;else{outf=0;cos=i}drawAvatar(g,c.width/2,c.height/2,c.width/2-3);cos=oc;outf=oo})}
function preview(){if(!pvCtx)return;if(pvStage){stageDraw();return}const old=g;g=pvCtx;g.clearRect(0,0,220,150);const gr=g.createLinearGradient(0,0,0,150);gr.addColorStop(0,'#2a3a55');gr.addColorStop(1,'#2d5a37');g.fillStyle=gr;g.fillRect(0,0,220,150);
 wOv=WP[pvW];const so=outf;if(outPrev>=0)outf=outPrev;const k=40,w=wOv;man(60,100,k,bodyCol(),0,t*9,0,1,.7,.06,0,0);const mx=60+k*.42+w.len*k,my=100;
 if((t*2)%2<1.2)tracer(efxPrev>=0?efxPrev:efx,mx,my,214,my-8,w.pierce?5:3,TIERS[skin][1]);wOv=null;outf=so;g=old}
function pvCanvas(b){const c=E('canvas','',null,b);c.width=220;c.height=150;c.style.cssText='display:block;margin:0 auto;border-radius:12px;cursor:pointer;max-width:100%';pvCtx=c.getContext('2d');const lab=E('div','note','Tap preview to switch weapon · '+WP[pvW].n,b);lab.style.textAlign='center';c.onclick=()=>{pvW=(pvW+1)%WP.length;lab.textContent='Tap preview to switch weapon · '+WP[pvW].n}}
function artCard(gr,i,store,re){const F=EFX[i],rc=TIERS[F.r][1],o=own[i],cd=E('div','item'+(efx==i?' sel':''),null,gr);cd.style.borderColor=rc;
 E('div','ico',F.i,cd).style.background='radial-gradient(circle,'+rc+'66,#0000 70%)';E('div','rar',i?TIERS[F.r][0].toUpperCase()+' · ARTIFACT':'DEFAULT',cd).style.color=rc;E('b','',F.n,cd);E('div','sm',F.d,cd);
 if(o)E('button','price'+(efx==i?' no':''),efx==i?'✔ Equipped':'Equip',cd).onclick=()=>{efx=i;sv('efx',efx);toast(F.n+' equipped');re()};
 else if(!store)E('div','sm','🛒 Buy in the Store',cd);
 else if(best<F.gate)E('div','sm','🔒 Reach '+fmt(F.gate)+' score',cd);
 else E('button','price'+(gems<F.price?' no':''),'💎 '+fmt(F.price),cd).onclick=()=>{if(gems<F.price){toast('Not enough 💎');return}gems-=F.price;own[i]=1;efx=i;sv('gems',gems);sv('own',own);sv('efx',efx);toast(F.n+' unlocked!');re()};
 cd.onclick=()=>{efxPrev=i;pvE=i}}
function outCard(gr,i,store,re){const F=OUT[i],rc=TIERS[F.r][1],o=i==0||ownO[i],cd=E('div','item'+(outf==i?' sel':''),null,gr);cd.style.borderColor=rc;const c=E('canvas','',null,cd);c.width=c.height=60;c.style.borderRadius='50%';miniAv(c,i,1);
 E('div','rar',i?TIERS[F.r][0].toUpperCase()+' · OUTFIT':'DEFAULT',cd).style.color=rc;E('b','',F.n,cd);E('div','sm',F.d,cd);
 if(o)E('button','price'+(outf==i?' no':''),outf==i?'✔ Equipped':'Equip',cd).onclick=()=>{outf=i;sv('outf',outf);toast(F.n+' equipped');re()};
 else if(!store)E('div','sm','🛒 Buy in the Store',cd);
 else if(best<F.gate)E('div','sm','🔒 Reach '+fmt(F.gate)+' score',cd);
 else E('button','price'+(gems<F.price?' no':''),'💎 '+fmt(F.price),cd).onclick=()=>{if(gems<F.price){toast('Not enough 💎');return}gems-=F.price;ownO[i]=1;outf=i;sv('gems',gems);sv('ownO',ownO);sv('outf',outf);toast(F.n+' unlocked!');re()};
 cd.onclick=()=>{outPrev=i}}
let shTab='skin',shI={skin:0,art:0},stK='skin',stI=0;
const rcOf=(k,i)=>k=='skin'||k=='cos'?TIERS[i][1]:k=='art'?TIERS[EFX[i].r][1]:TIERS[OUT[i].r][1];
function stageDraw(){const old=g;g=pvCtx;const Wc=320,Hc=170,rc=rcOf(stK,stI),ch=stK=='cos'||stK=='out';g.clearRect(0,0,Wc,Hc);
 const bg=g.createLinearGradient(0,0,0,Hc);bg.addColorStop(0,'#10182a');bg.addColorStop(1,'#1c2438');g.fillStyle=bg;g.fillRect(0,0,Wc,Hc);
 const gl=g.createRadialGradient(Wc/2,Hc*.55,5,Wc/2,Hc*.55,150);gl.addColorStop(0,rc+'66');gl.addColorStop(1,'#0000');g.fillStyle=gl;g.fillRect(0,0,Wc,Hc);
 g.strokeStyle=rc+'88';g.lineWidth=2;g.beginPath();if(ch)g.arc(Wc/2-20,Hc*.5,52,0,7);else g.ellipse(Wc/2,Hc*.9,100,15,0,0,7);g.stroke();
 g.fillStyle=rc;for(let i=0;i<14;i++){const px=(i*53+t*14*(1+i%3*.3))%Wc,py=(i*37+Math.sin(t*1.5+i)*10+t*(6+i%4*3))%Hc;g.globalAlpha=.25+.25*Math.sin(t*3+i);g.fillRect(px,Hc-py,2,2)}g.globalAlpha=1;
 const ow=wOv,os=skin,oe=efxPrev,oc=cos,oo=outf;wOv=WP[pvW];
 if(ch){if(stK=='cos'){cos=stI;outf=0}else outf=stI;const k=44,fa=t*.7,px=Wc/2-20,py=Hc*.5;
  man(px,py,k,bodyCol(),fa,t*9,0,1,.5,.06,fa,0);
  if((t*1.6)%3<.5){const w=wOv,mx=px+Math.cos(fa)*(k*.42+w.len*k),my=py+Math.sin(fa)*(k*.42+w.len*k);tracer(efx,mx,my,mx+Math.cos(fa)*220,my+Math.sin(fa)*220,w.pierce?6:4,TIERS[skin][1]);g.fillStyle='#ffee88';g.beginPath();g.arc(mx,my,7,0,7);g.fill()}}
 else{if(stK=='skin'){skin=stI;efxPrev=0}else efxPrev=stI;
  const w=wOv,k=Math.min(66,200/(w.len+.9)),a=-.06+Math.sin(t*1.6)*.03,gx=Wc/2-w.len*k*.42,gy=Hc*.55+Math.sin(t*2)*3;gun(gx,gy,a,k);
  if((t*1.6)%3<.5){const mx=gx+Math.cos(a)*w.len*k,my=gy+Math.sin(a)*w.len*k;tracer(efxPrev,mx,my,Wc-4,my-10,w.pierce?7:4,TIERS[skin][1]);g.fillStyle='#ffee88';g.beginPath();g.arc(mx,my,8,0,7);g.fill()}}
 wOv=ow;skin=os;efxPrev=oe;cos=oc;outf=oo;g=old}
function tileImg(c,kind,i){on(c.getContext('2d'),()=>{const ow=wOv,os=skin,oe=efxPrev,oc=cos,oo=outf,rc=rcOf(kind,i),ch=kind=='cos'||kind=='out',H2=ch?90:60;wOv=WP[pvW];
 if(kind=='skin'){skin=i;efxPrev=0}else if(kind=='art')efxPrev=i;else if(kind=='cos'){cos=i;outf=0}else outf=i;
 g.clearRect(0,0,120,H2);const gr=g.createRadialGradient(60,H2*.55,2,60,H2*.55,62);gr.addColorStop(0,rc+'55');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,120,H2);
 if(ch)man(60,H2*.5,24,bodyCol(),-.5,0,0,1,0,0,-.5,0);else{const w=wOv,k=Math.min(30,100/(w.len+.9));gun(60-w.len*k*.42,32,0,k)}
 wOv=ow;skin=os;efxPrev=oe;cos=oc;outf=oo})}
function showcase(b,store,re){const kind=store?'art':shTab;
 if(!store){const tb=E('div','tabs',null,b);for(const q of[['skin','🎨 Skins'],['art','⚡ Artifacts']])E('button',shTab==q[0]?'on':'',q[1],tb).onclick=()=>{shTab=q[0];re()}}
 const c=E('canvas','stage',null,b);c.width=320;c.height=170;pvCtx=c.getContext('2d');pvStage=true;
 const info=E('div','sinfo',null,b),chips=E('div','chips',null,b),grid=E('div','tg',null,b),tiles=[],cvs=[];
 const items=kind=='skin'?[0,1,2,3,4]:store?ARTORD:[0].concat(ARTORD,[9,10]);let cur=items.includes(shI[kind])?shI[kind]:items[0];
 const stt=i=>kind=='skin'?{own:best>=TIERS[i][2],eq:skin==i,gate:TIERS[i][2]}:{own:!!own[i],eq:efx==i,gate:EFX[i].gate};
 const nm=i=>kind=='skin'?TIERS[i][0]:EFX[i].n;
 const paint=()=>{for(const q of tiles){const s=stt(q.i);q.tl.className='tile'+(q.i==cur?' sel':'')+(s.own?'':' dim');q.bd.textContent=s.eq?'✔':!s.own?(kind=='art'&&EFX[q.i].ex?'🏆':kind=='skin'||best<s.gate?'🔒':store?'💎':'🛒'):''}};
 const renderInfo=()=>{info.replaceChildren();const i=cur,s=stt(i),rc=rcOf(kind,i);E('div','sn',kind=='skin'?TIERS[i][0]+' Skin':EFX[i].n,info).style.color=rc;
  if(kind=='skin')E('div','sd',GP[i],info);else{E('div','rarp',i?(EFX[i].ex?'SEASON EXCLUSIVE':TIERS[EFX[i].r][0].toUpperCase()+' ARTIFACT'):'DEFAULT',info).style.color=rc;E('div','sd',i?'⚡ '+EFX[i].d.replace('POWER: ',''):EFX[i].d,info)}
  const act=(txt,fn,dis)=>{const bt=E('button','act'+(dis?' no':''),txt,info);if(!dis)bt.onclick=fn;return bt};
  if(s.eq)act('✔ Equipped',null,1);
  else if(s.own)act('Equip',()=>{if(kind=='skin'){skin=i;sv('skin',skin)}else{efx=i;sv('efx',efx)}toast(nm(i)+' equipped');re()});
  else if(kind=='art'&&EFX[i].ex)act('🏆 Season exclusive: finish Top 5',null,1);
  else if(kind=='skin'||best<s.gate)act('🔒 Reach '+fmt(s.gate)+' score',null,1);
  else if(store){const bt=act('💎 '+fmt(EFX[i].price),()=>{if(gems<EFX[i].price){toast('Not enough 💎');return}gems-=EFX[i].price;own[i]=1;efx=i;sv('gems',gems);sv('own',own);sv('efx',efx);toast(EFX[i].n+' unlocked!');re()});if(gems<EFX[i].price)bt.className='act no'}
  else act('🛒 Get it in the Store',()=>panelStore('art'))};
 const pick=i=>{cur=i;shI[kind]=i;stK=kind;stI=i;paint();renderInfo()};
 for(const i of items){const tl=E('div','tile',null,grid),cv2=E('canvas','',null,tl);cv2.width=120;cv2.height=60;E('div','tn',nm(i),tl);const bd=E('span','bdg','',tl);tl.style.borderColor=rcOf(kind,i);tl.onclick=()=>pick(i);tiles.push({i,tl,bd});cvs.push([cv2,i])}
 const redraw=()=>{for(const q of cvs)tileImg(q[0],kind,q[1])};
 WP.forEach((w,wi)=>{const cc=E('canvas','chip'+(pvW==wi?' on':''),null,chips);cc.width=64;cc.height=30;on(cc.getContext('2d'),()=>{g.translate(10,16);gunIcon(w,Math.min(14,46/(w.len+.8)),'#aab')});cc.onclick=()=>{pvW=wi;for(const x of chips.children)x.className='chip';cc.className='chip on';redraw()}});
 redraw();pick(cur)}
function panelArmory(){panel('Armory',b=>showcase(b,0,panelArmory))}
let wdTab='cos',wdI={cos:0,out:1};
function wardrobe(b,store,re){const kind=store?'out':wdTab;
 if(!store){const tb=E('div','tabs',null,b);for(const q of[['cos','🧍 Costumes'],['out','⭐ Outfits']])E('button',wdTab==q[0]?'on':'',q[1],tb).onclick=()=>{wdTab=q[0];re()}}
 const c=E('canvas','stage',null,b);c.width=320;c.height=170;pvCtx=c.getContext('2d');pvStage=true;
 const info=E('div','sinfo',null,b),grid=E('div','tg',null,b),tiles=[],cvs=[];
 const items=kind=='cos'?[0,1,2,3,4]:store?[1,2,3,4]:[0,1,2,3,4,5,6];let cur=items.includes(wdI[kind])?wdI[kind]:items[0];
 const stt=i=>kind=='cos'?{own:best>=TIERS[i][2],eq:cos==i&&!outf,gate:TIERS[i][2]}:{own:i==0||!!ownO[i],eq:outf==i,gate:OUT[i].gate};
 const nm=i=>kind=='cos'?TIERS[i][0]:i?OUT[i].n:'Score Costume';
 const paint=()=>{for(const q of tiles){const s=stt(q.i);q.tl.className='tile'+(q.i==cur?' sel':'')+(s.own?'':' dim');q.bd.textContent=s.eq?'✔':!s.own?(kind=='out'&&OUT[q.i].ex?'🏆':best<s.gate?'🔒':store?'💎':'🛒'):''}};
 const renderInfo=()=>{info.replaceChildren();const i=cur,s=stt(i),rc=rcOf(kind,i);E('div','sn',nm(i)+(kind=='cos'?' Costume':''),info).style.color=rc;
  if(kind=='cos')E('div','sd',CP[i],info);else{E('div','rarp',i?(OUT[i].ex?'SEASON EXCLUSIVE':TIERS[OUT[i].r][0].toUpperCase()+' OUTFIT'):'DEFAULT',info).style.color=rc;E('div','sd',i?'⭐ '+OUT[i].d.replace('PERK: ',''):'Wear the costume you earned by score',info)}
  const act=(txt,fn,dis)=>{const bt=E('button','act'+(dis?' no':''),txt,info);if(!dis)bt.onclick=fn;return bt};
  if(s.eq)act('✔ Equipped',null,1);
  else if(s.own)act('Equip',()=>{if(kind=='cos'){cos=i;outf=0;sv('cos',cos)}else outf=i;sv('outf',outf);toast(nm(i)+' equipped');re()});
  else if(kind=='out'&&OUT[i].ex)act('🏆 Season exclusive: finish Top 5',null,1);
  else if(best<s.gate)act('🔒 Reach '+fmt(s.gate)+' score',null,1);
  else if(store){const bt=act('💎 '+fmt(OUT[i].price),()=>{if(gems<OUT[i].price){toast('Not enough 💎');return}gems-=OUT[i].price;ownO[i]=1;outf=i;sv('gems',gems);sv('ownO',ownO);sv('outf',outf);toast(OUT[i].n+' unlocked!');re()});if(gems<OUT[i].price)bt.className='act no'}
  else act('🛒 Get it in the Store',()=>panelStore('out'))};
 const pick=i=>{cur=i;wdI[kind]=i;stK=kind;stI=i;paint();renderInfo()};
 for(const i of items){const tl=E('div','tile',null,grid),cv2=E('canvas','',null,tl);cv2.width=120;cv2.height=90;E('div','tn',nm(i),tl);const bd=E('span','bdg','',tl);tl.style.borderColor=rcOf(kind,i);tl.onclick=()=>pick(i);tiles.push({i,tl,bd});cvs.push([cv2,i])}
 for(const q of cvs)tileImg(q[0],kind,q[1]);pick(cur)}
function panelWardrobe(){panel('Wardrobe',b=>wardrobe(b,0,panelWardrobe))}
function panelStore(tab){if(tab)stTab=tab;panel('Store',b=>{let fi=-1;for(const i of ARTORD)if(!own[i])fi=i;
 if(fi>0){const ft=E('div','feat',null,b);const l=E('div','',null,ft);E('span','ftl','FEATURED ARTIFACT',l);E('div','',EFX[fi].i+' '+EFX[fi].n,l).style.cssText='font-weight:800;margin-top:6px';E('b','','💎 '+fmt(EFX[fi].price),ft);ft.onclick=()=>{shI.art=fi;panelStore('art')}}
 const tb=E('div','tabs',null,b);for(const q of[['ex','💣 Explosives'],['art','🔫 Artifact Guns'],['out','👕 Outfits']])E('button',stTab==q[0]?'on':'',q[1],tb).onclick=()=>panelStore(q[0]);
 if(stTab=='ex'){E('div','note','Packs of 3 · earn 💎 by defeating enemies and bosses',b);const gr=E('div','grid',null,b);for(const T of TH){const cd=E('div','item',null,gr);cd.style.borderColor=T.c;E('div','ico',T.i,cd).style.background='radial-gradient(circle,'+T.c+'88,#0000 70%)';E('b','',T.n,cd);E('div','sm',T.d,cd);E('div','own','Owned: '+(inv[T.k]||0),cd);
   E('button','price'+(gems<T.cost?' no':''),'💎 '+fmt(T.cost)+' · x3',cd).onclick=()=>{if(gems>=T.cost){gems-=T.cost;inv[T.k]=(inv[T.k]||0)+3;sv('gems',gems);sv('inv',inv);toast(T.n+' x3 added!');panelStore()}else toast('Not enough 💎')}}}
 else if(stTab=='art')showcase(b,1,()=>panelStore());
 else wardrobe(b,1,()=>panelStore());})}
// ---------- input
$('home').onclick=e=>{if(!e.target.closest('button,.prof,.pill'))start()};$('bPlay').onclick=start;
$('bLb').onclick=()=>panelLB('home');$('bAc').onclick=panelAch;$('bAr').onclick=()=>panelArmory();$('bWr').onclick=()=>panelWardrobe();$('bSh').onclick=()=>panelStore();$('bPlus').onclick=()=>panelStore();$('prof').onclick=panelProfile;
$('bSn').onclick=()=>{mute=mute?0:1;sv('mute',mute);$('bSn').textContent=mute?'🔇':'🔊'};$('bSn').textContent=mute?'🔇':'🔊';
$('jump').onpointerdown=jump;$('throw').onpointerdown=throwIt;$('swap').onpointerdown=swap;$('pause').onpointerdown=()=>pauseGame(true);$('bRs').onclick=()=>pauseGame(false);$('bQt').onclick=()=>{paused=false;over()};
function rapid(){if(S=='play'&&!paused&&rapidLeft>0&&rapidT<=0){rapidLeft--;rapidT=6*puMul;$('rapid').style.display='none'}}
$('rapid').onpointerdown=rapid;
const jv=e=>{if(!joy)return;const dx=(e.clientX-joy.ox)/(U*1.5),dy=(e.clientY-joy.oy)/(U*1.5),m=Math.hypot(dx,dy)||1,s=m>1?1/m:1;joy.dx=dx*s;joy.dy=dy*s};
cv.addEventListener('pointerdown',e=>{if(S!='play'||paused)return;joy={ox:e.clientX,oy:e.clientY,dx:0,dy:0,id:e.pointerId};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(joy&&joy.id==e.pointerId)jv(e)});
const up=e=>{if(joy&&joy.id==e.pointerId)joy=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const kk=(e,v)=>{const k=e.key.toLowerCase();if(k=='a'||k=='arrowleft')kL=v;if(k=='d'||k=='arrowright')kR=v;if(k=='w'||k=='arrowup')kU=v;if(k=='s'||k=='arrowdown')kD=v;
 if(v){if(k==' ')jump();if(k=='r')rapid();if(k=='g'||k=='f')throwIt();if(k=='q')swap();if(k=='p'||k=='escape')pauseGame(!paused)}};
addEventListener('keydown',e=>kk(e,1));addEventListener('keyup',e=>kk(e,0));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame(true)});
let last=performance.now();
function fpsTick(dt){fpsA+=dt;fpsN++;if(fpsA>=1.5){fpsV=Math.round(fpsN/fpsA);const avg=fpsA/fpsN;fpsA=0;fpsN=0;if(S=='play'&&!paused&&!lowQ&&gfx==0&&t>3&&avg>.03){lowQ=true;toast('⚡ Performance mode on');rs()}}}
function drawFps(){g.fillStyle='#000a';g.fillRect(W-80,H-26,76,20);g.fillStyle='#8f8';g.font='12px monospace';g.textAlign='left';g.fillText('FPS '+fpsV+(lowQ?' L':''),W-74,H-11)}
(function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;fpsTick(dt);frameN++;
 if(S=='play'&&!paused){let sdt=dt;if(hstop>0){hstop-=dt;sdt=dt*.1}update(sdt);draw();if(showFps)drawFps()}
 else if(S=='home'){t+=dt;if(!panelOpen){homeAcc+=dt;if(homeAcc>=(lowQ?.05:.033)){P.fl-=homeAcc;P.rc-=homeAcc;drawHome(homeAcc);if(showFps)drawFps();homeAcc=0}}}
 else if(needDraw){draw();needDraw=false}
 if(lbEl&&lbEnd)lbEl.textContent='Ends in '+fmtCd(lbEnd-(Date.now()+lbOff));
 if(pvCtx&&(frameN&1)==0)preview();
 sT-=dt;if(sT<=0){sT=1;if(S=='home'&&!panelOpen)updSeason()}
 requestAnimationFrame(loop)})(last);
goHome();
