const $=id=>document.getElementById(id),cv=$('c');let g=cv.getContext('2d',{alpha:false});
let W,H,U,vg;
function rs(){const d=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(d,0,0,d,0,0);U=Math.min(W,H*.8)/10;
 vg=document.createElement('canvas');vg.width=W;vg.height=H;const c=vg.getContext('2d'),r=c.createRadialGradient(W/2,H*.55,Math.min(W,H)*.3,W/2,H*.55,Math.max(W,H)*.75);r.addColorStop(0,'#0000');r.addColorStop(1,'#000a');c.fillStyle=r;c.fillRect(0,0,W,H)}
addEventListener('resize',rs);rs();
const API=window.LEADERBOARD_URL||'';
const ld=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch(e){return d}},sv=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
let best=+ld('best',0),cores=+ld('cores',0),inv=ld('inv',{g:3,f:2,c:0,h:0,k:0}),st=ld('st',{kills:0,runs:0,boss:0,throws:0,picks:0}),ach=ld('ach',{}),skin=+ld('skin',0),cos=+ld('cos',0),mute=+ld('mute',0);
const TIERS=[['Heroic','#55ccff',0],['Epic','#bb66ff',1000],['Legendary','#ffbb22',3000],['Mythic','#ff4455',6000],['Grand','#ffffff',10000]];
const GP=['No perk','Rapid Fire x1','+ Shield 10s','+ Double damage','All perks'],CP=['No perk','+10% speed','+20 max HP','+50% longer powerups','All perks + cape'];
const tierOf=b=>TIERS.reduce((r,x,i)=>b>=x[2]?i:r,0);
if(tierOf(best)<skin)skin=0;if(tierOf(best)<cos)cos=0;
// gun shapes: [x,y,w,h,color] units of k. color 0 metal,1 skin accent,2 wood,3 light metal,4 black,5 glass
const WP=[
{n:'Pistol',at:0,rate:3,d:10,p:1,len:.75,sh:[[0,.03,.5,.1,3],[0,-.14,.62,.17,0],[.62,-.12,.1,.12,4],[0,.03,.17,.36,2],[.2,.1,.14,.04,4],[.08,-.12,.4,.04,1],[.55,-.19,.05,.05,4],[0,-.19,.05,.05,4]]},
{n:'Double Pistol',at:200,rate:3,d:10,p:2,dbl:1,len:.75,sh:[[0,.03,.5,.1,3],[0,-.14,.62,.17,0],[.62,-.12,.1,.12,4],[0,.03,.17,.36,2],[.2,.1,.14,.04,4],[.08,-.12,.4,.04,1],[.55,-.19,.05,.05,4]]},
{n:'Shotgun',at:500,rate:1.6,d:9,p:5,len:1.35,sh:[[-.6,-.05,.55,.18,2],[-.62,-.1,.08,.3,4],[-.05,-.13,.5,.24,0],[.4,-.1,.9,.1,3],[.4,.03,.8,.08,0],[.6,0,.32,.15,2],[1.3,-.13,.06,.16,4],[-.05,-.13,.5,.04,1],[1.25,-.17,.04,.05,4]]},
{n:'Rifle',at:1000,rate:5,d:16,p:1,len:1.7,sh:[[-.55,-.05,.5,.2,0],[-.57,-.1,.06,.3,4],[-.05,-.13,.8,.24,0],[.7,-.11,.55,.2,3],[1.25,-.07,.35,.09,4],[1.58,-.1,.09,.15,4],[.25,.1,.15,.38,4],[-.05,.1,.12,.3,0],[0,-.21,.5,.08,3],[.1,-.11,.6,.04,1],[.25,-.33,.32,.12,4],[.55,-.33,.05,.12,5]]},
{n:'SMG',at:1800,rate:11,d:8,p:1,len:1.35,sh:[[-.5,-.05,.4,.05,4],[-.1,-.13,.7,.26,0],[.6,-.1,.4,.2,3],[1,-.09,.32,.17,4],[.2,.12,.14,.5,4],[-.05,.12,.12,.28,0],[0,-.13,.6,.04,1],[0,-.2,.5,.07,3]]},
{n:'Sniper',at:2500,rate:.9,d:80,p:1,pierce:1,range:12,len:2.05,sh:[[-.72,-.06,.67,.24,2],[-.62,-.14,.3,.08,2],[-.74,-.1,.06,.34,4],[-.05,-.13,.62,.24,0],[.55,-.08,1.3,.1,3],[1.85,-.13,.16,.2,4],[0,-.4,.9,.15,4],[.9,-.42,.08,.19,5],[-.06,-.42,.06,.19,5],[.1,-.26,.06,.14,4],[.7,-.26,.06,.14,4],[.3,-.04,.12,.06,3],[.2,.1,.1,.2,4],[1.2,.02,.04,.32,4],[0,-.13,.6,.04,1],[-.05,.1,.12,.28,2]]},
{n:'Launcher',at:3200,rate:1.3,d:40,p:1,r:1.6,len:1.5,sh:[[-.4,-.2,1.6,.4,0],[-.5,-.25,.12,.5,3],[1.2,-.27,.25,.54,3],[1.3,-.12,.25,.24,1],[.2,-.34,.3,.1,4],[.2,.2,.12,.3,2],[.5,-.2,.12,.4,1],[0,-.2,.08,.4,3],[-.2,.2,.5,.08,2]]},
{n:'Machine Gun',at:4500,rate:14,d:12,p:1,len:1.75,sh:[[-.6,-.06,.5,.22,2],[-.1,-.14,.8,.28,0],[.7,-.08,.95,.12,3],[.9,-.15,.5,.26,0],[1.62,-.11,.1,.22,4],[.15,.14,.45,.35,1],[.1,.0,.1,.14,3],[.0,-.27,.5,.08,0],[1,.1,.04,.3,4],[-.1,.14,.12,.28,4]]},
{n:'Big Launcher',at:7000,rate:1.6,d:90,p:1,r:2.4,len:2.1,sh:[[-.5,-.27,1.9,.54,0],[-.62,-.32,.14,.64,3],[1.4,-.35,.4,.7,1],[1.8,-.2,.2,.4,3],[.1,-.47,.5,.15,4],[.55,-.45,.05,.12,5],[.1,.27,.14,.3,2],[.2,-.27,.08,.54,3],[.7,-.27,.08,.54,3],[.3,-.27,.3,.1,1]]}];
const ET={n:{hp:30,sp:2,sc:1,dm:10,pt:10,c:'#ee3333'},f:{hp:20,sp:4.2,sc:.8,dm:8,pt:15,c:'#ff9900'},b:{hp:160,sp:1.2,sc:1.8,dm:25,pt:50,c:'#aa22ee'},j:{hp:40,sp:2.4,sc:1,dm:12,pt:20,c:'#22cc66'},
 s:{hp:25,sp:2,sc:1,dm:20,pt:40,c:'#44aadd'},x:{hp:25,sp:3.4,sc:.9,dm:30,pt:25,c:'#ffdd00'},h:{hp:70,sp:1.8,sc:1.3,dm:22,pt:35,c:'#cc8800'},B:{hp:500,sp:1.3,sc:2.6,dm:35,pt:300,c:'#dd2222'}};
const PU=[{k:'heal',c:'#44ee44',s:'+'},{k:'run',c:'#44ccff',s:'RUN'},{k:'boost',c:'#ffdd33',s:'x2'},{k:'jump',c:'#cc66ff',s:'JMP'}];
const TH=[{k:'g',n:'Grenade',i:'💣',cost:30,c:'#4a7a3a',d:'Big blast'},{k:'f',n:'Fire Bottle',i:'🍾',cost:24,c:'#ee8822',d:'Burning ground for 5s'},{k:'c',n:'Cryo Bomb',i:'❄️',cost:40,c:'#77ccff',d:'Freezes a crowd for 4s'},
 {k:'h',n:'Gravity Bomb',i:'🌀',cost:60,c:'#aa44ff',d:'Pulls enemies in, then blasts'},{k:'k',n:'Cluster Bomb',i:'🎇',cost:50,c:'#ee9900',d:'Splits into 6 blasts'}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=a=>a[Math.floor(Math.random()*a.length)],hash=(i,j)=>((i*73856093)^(j*19349663))>>>0;
let S='home',paused=false,score=0,hp=100,maxHp=100,t=0,en=[],fx=[],pa=[],mines=[],sup=[],pk=[],gh=[],dn=[],th=[],zn=[],ev=null,evT=12,shield=0,rapidT=0,rapidLeft=0,cd=0,sp=1,dmgMul=1,flash=0,id=0,kL=0,kR=0,kU=0,kD=0,joy=null,SX=0,SY=0,wOv=null;
let supT=20,pkT=4,runT=0,boostT=0,jumpT=0,bossN=0,bn='',bnT=0,shake=0,spdMul=1,puMul=1,thSel=0,achT=1;
let kRun=0,comboN=0,comboT=0,maxCombo=0,snipeMax=0,frzMax=0,supCalled=0,coresRun=0,newAch=[],newSkin='';
const P={x:0,y:0,ph:0,a:-1.57,z:0,vz:0,air:0,fl:0,rc:0};
const wpn=()=>wOv||WP.reduce((r,w)=>score>=w.at?w:r,WP[0]);
const S2=(x,y)=>{SX=W/2+(x-P.x)*U;SY=H*.55+(y-P.y)*U*.75};
const ks=(sy,sc)=>U*.8*(.8+.4*sy/H)*(sc||1);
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
function checkAch(){for(const a of AC)if(!ach[a[0]]&&a[4]()){ach[a[0]]=1;cores+=a[3];newAch.push(a[1]+' +'+a[3]);toast('🏆 '+a[1]+'  +'+a[3]+' ◆');sv('ach',ach);sv('cores',cores)}}
let toastT=0;function toast(m){const e=$('toast');e.textContent=m;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,2600)}
// ---------- run control
function resetWorld(){en=[];fx=[];pa=[];mines=[];sup=[];pk=[];gh=[];dn=[];th=[];zn=[];ev=null;evT=12;sp=1;cd=0;P.x=P.y=P.z=P.vz=P.air=0;t=0;supT=20;pkT=4;runT=boostT=jumpT=0;bossN=0;bnT=0;shield=0;rapidT=0;comboN=0;flash=0}
function start(){resetWorld();S='play';paused=false;score=0;kRun=0;maxCombo=0;snipeMax=0;frzMax=0;supCalled=0;coresRun=0;newAch=[];newSkin='';achT=1;
 maxHp=cos>=2?120:100;hp=maxHp;spdMul=cos>=1?1.1:1;puMul=cos>=3?1.5:1;shield=skin>=2?10:0;rapidLeft=skin>=1?1:0;dmgMul=skin>=3?2:1;
 for(let i=0;i<10;i++)spawn(1);show(null);$('btns').style.display='flex';$('pause').style.display='block';$('rapid').style.display=rapidLeft?'block':'none';hudBtns()}
function goHome(){S='home';paused=false;resetWorld();score=0;hp=maxHp=100;shield=9999;dmgMul=1;puMul=1;spdMul=1;for(let i=0;i<10;i++)spawn(1);$('btns').style.display='none';$('pause').style.display='none';updHome();show('home')}
function over(){if(S!='play')return;S='over';joy=null;paused=false;const sc=Math.floor(score),old=tierOf(best);best=Math.max(best,sc);st.runs++;cores+=coresRun;checkAch();
 if(tierOf(best)>old){skin=cos=tierOf(best);newSkin=TIERS[skin][0];sv('skin',skin);sv('cos',cos)}
 sv('best',best);sv('cores',cores);sv('st',st);sv('ach',ach);$('btns').style.display='none';$('pause').style.display='none';
 const name=($('name').value||'').trim()||'Player';localStorage.name=name;
 let lb=ld('lb',[]);lb.push({name,score:sc});lb.sort((a,b)=>b.score-a.score);lb=lb.slice(0,10);sv('lb',lb);
 if(API)fetch(API+'/score',{method:'POST',body:JSON.stringify({name,score:sc,t:Math.floor(t)})}).catch(()=>{});
 const o=$('over');o.replaceChildren();E('h1','','GAME OVER',o);E('div','big',''+sc,o);E('div','','Best '+best+' · '+kRun+' kills · '+Math.floor(t)+'s · Max combo '+maxCombo,o);E('div','','+'+coresRun+' ◆ cores earned (total '+cores+')',o).style.margin='8px';
 if(sc>=best&&sc>0)E('div','','⭐ NEW BEST ⭐',o).style.color='#fc3';if(newSkin)E('div','',' New skin & costume unlocked: '+newSkin,o).style.color='#8f8';
 for(const a of newAch)E('div','','🏆 '+a+' ◆',o);
 const r=E('div','row',null,o);E('button','','Play Again',r).onclick=start;E('button','','Home',r).onclick=goHome;E('button','','🏆 Leaderboard',r).onclick=()=>panelLB('over');show('over')}
function pauseGame(p){if(S!='play')return;paused=p;show(p?'pz':null)}
// ---------- effects
function pop(x,y,n,c,h){if(pa.length>150)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,v=30+Math.random()*100;pa.push({x,y,oy:-h,ox:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.4,c})}}
function hit(e,d){if(e.dead)return;e.hp-=d;e.fl=.08;if(d>=30&&dn.length<20)dn.push({x:e.x,y:e.y,v:Math.round(d),l:.7,h:e.k*2.4});
 if(e.hp<=0){e.dead=1;score+=e.pt;pop(e.x,e.y,6,e.c,e.k*1.3);if(gh.length<40)gh.push({x:e.x,y:e.y,k:e.k,c:e.c,l:.6});
  if(S=='play'){st.kills++;kRun++;comboN++;comboT=2.5;maxCombo=Math.max(maxCombo,comboN);coresRun+=(e.ty=='B'?25:'bsxh'.includes(e.ty)?3:1)+(comboN>=10?1:0);if(e.ty=='B'){st.boss++;bn='BOSS DEFEATED +25 ◆';bnT=2.5}}}}
function explode(x,y,r,d,h){shake=Math.min(.25,shake+.03);pop(x,y,12,'#ffaa33',h);fx.push({ring:1,x,y,h,r,l:.25});if(S=='play')sfx(90,.25,'sawtooth',.06,.3);for(const e of en)if(!e.dead&&Math.hypot(e.x-x,e.y-y)<r+.3)hit(e,d)}
function hurt(d){if(shield>0||P.z>.35)return;hp-=d;flash=.2;sfx(120,.15,'sawtooth',.06,.5);if(hp<=0)over()}
const rx=()=>W/(2*U)+2,ry=()=>H*.6/(U*.75)+2;
function place(e){const a=Math.random()*6.3;e.x=P.x+Math.cos(a)*rx();e.y=P.y+Math.sin(a)*ry()}
function spawn(near,force){const p=['n','n','n'];if(t>10)p.push('f','j');if(t>15)p.push('x');if(t>25)p.push('b');if(t>35)p.push('s');if(t>45)p.push('h');
 const ty=force||rnd(p),T=ET[ty],h=T.hp*(1+t/100),wt='fsxBh'.includes(ty)?(ty=='B'?3:0):(Math.random()<.5?1+(Math.random()*3|0):0);
 const e={id:id++,ty,hp:h,mh:h,sp:T.sp,sc:T.sc,dm:T.dm+[0,0,4,10][wt],pt:T.pt+wt*3,c:T.c,k:U*.8,at:0,fl:0,d:99,x:0,y:0,hop:0,wt,reach:'sx'.includes(ty)?0:.8+[0,.2,.5,.7][wt],cd:1.5+Math.random()*2,chg:0,born:.4,frz:0,wind:0,dash:0};place(e);
 if(near){const a=Math.random()*6.3,r=5+Math.random()*6;e.x=P.x+Math.cos(a)*r;e.y=P.y+Math.sin(a)*r}en.push(e)}
function startEvent(){const k=rnd(['sky','mines','raid']);ev={k,t:k=='mines'?10:6,n:0,ban:2,name:{sky:'RAPID FIRE FROM SKY',mines:'UNDERGROUND MINES',raid:'AIR RAID'}[k]};
 if(k=='mines')for(let i=0;i<6;i++){const a=Math.random()*6.3,r=2.5+Math.random()*3.5;mines.push({x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r})}}
function jump(){if(S=='play'&&!paused&&P.z<=0){P.vz=jumpT>0?9:6;P.air=1;sfx(300,.15,'sine',.04,2)}}
function hudBtns(){const T=TH[thSel];$('throw').textContent=T.i+' '+(inv[T.k]||0)}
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
 t+=dt;flash-=dt;shield-=dt;rapidT-=dt;runT-=dt;boostT-=dt;jumpT-=dt;bnT-=dt;comboT-=dt;P.fl-=dt;P.rc-=dt;shake=Math.max(0,shake-dt);if(comboT<=0)comboN=0;
 let mx=kR-kL,my=kD-kU;if(joy){mx+=joy.dx;my+=joy.dy}
 const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
 const spd=5*(runT>0?1.6:1)*spdMul;P.x+=mx*spd*dt;P.y+=my*spd*dt;if(m>.05)P.ph+=dt*10;
 if(P.z>0||P.vz>0){P.vz-=20*dt;P.z+=P.vz*dt;if(P.z<=0){P.z=0;P.vz=0;if(P.air){P.air=0;if(jumpT>0)explode(P.x,P.y,1.8,50,0)}}}
 sp-=dt;if(sp<=0&&en.length<90){sp=Math.max(.25,.8-t/240);for(let i=t>70?3:t>30?2:1;i>0;i--)spawn()}
 if(t>=75*(bossN+1)){bossN++;spawn(0,'B');bn='BOSS APPEARS!';bnT=2.5;sfx(80,.6,'sawtooth',.08,.5)}
 const w=wpn();let tgt=null,bd=w.range||7.5;
 for(const e of en){const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||.01;e.d=d;e.fl-=dt;e.at-=dt;e.born-=dt;const fr=e.frz>0;if(fr)e.frz-=dt;
  if(!fr&&e.born<=0){let sg=1;const mul=e.ty=='j'?1+Math.sin(t*5+e.id)*.8:1;
   if(e.ty=='s'){if(d<6)sg=-1;else if(d<8)sg=0}
   if(e.ty=='h'){if(e.wind>0){e.wind-=dt;sg=0;if(e.wind<=0){e.dash=.6;e.ddx=dx/d;e.ddy=dy/d}}else if(e.dash>0){e.dash-=dt;e.x+=e.ddx*9*dt;e.y+=e.ddy*9*dt;sg=0;if(d<1.1&&e.at<=0){e.at=.8;hurt(e.dm)}}else{e.cd-=dt;if(e.cd<=0&&d<8&&d>2.5){e.wind=.7;e.cd=4}}}
   e.x+=dx/d*e.sp*mul*sg*dt;e.y+=dy/d*e.sp*mul*sg*dt;e.hop=e.ty=='j'?Math.abs(Math.sin(t*4+e.id)):0;
   if(e.ty=='s'){e.cd-=dt;S2(e.x,e.y);
    if(e.chg>0){e.chg-=dt;if(e.chg<=0){const lx=e.lx,ly=e.ly,ex=SX,ey=SY-e.k*1.5;S2(lx,ly);fx.push({x1:ex,y1:ey,x2:SX,y2:SY-U,l:.1,c:'#ff4444',w:4});pop(lx,ly,5,'#ff6666',0);sfx(700,.2,'sawtooth',.05,.2);if(Math.hypot(P.x-lx,P.y-ly)<.9)hurt(e.dm);e.cd=2.5+Math.random()*1.5}}
    else if(e.cd<=0&&SX>0&&SX<W&&SY>0&&SY<H&&d<13){e.chg=.9;e.lx=P.x;e.ly=P.y}}
   else if(e.ty=='x'){if(d<1&&!e.dead){e.dead=1;explode(e.x,e.y,1.6,40,e.k);if(d<1.8)hurt(e.dm)}}
   else if(d<e.reach&&e.at<=0){e.at=.8;hurt(e.dm)}}
  if(d>rx()+ry()+6)place(e);
  if(!e.dead&&e.born<=0&&d<bd){bd=d;tgt=e}}
 if(tgt)P.a=Math.atan2((tgt.y-P.y)*.75,tgt.x-P.x);
 cd-=dt;
 if(cd<=0&&tgt){cd=1/(w.rate*(rapidT>0?2.5:1)*(boostT>0?1.8:1));const k=ks(H*.55),n=w.pierce?1:Math.min(w.p,3),zo=P.z*U,tot=w.d*w.p*dmgMul;S2(tgt.x,tgt.y);let tx=SX,ty=SY-tgt.k*1.5;
  if(w.pierce){const dx=tgt.x-P.x,dy=tgt.y-P.y,mm=Math.hypot(dx,dy)||1,ux=dx/mm,uy=dy/mm;let c=0;
   for(const e of en)if(!e.dead){const qx=e.x-P.x,qy=e.y-P.y,al=qx*ux+qy*uy;if(al>0&&al<14&&Math.abs(qx*uy-qy*ux)<.5+e.sc*.25){hit(e,tot);c++}}
   snipeMax=Math.max(snipeMax,c);S2(P.x+ux*14,P.y+uy*14);tx=SX;ty=SY-U}
  const mxx=W/2+Math.cos(P.a)*(k*.9+w.len*k),myy=H*.55-zo-k*1.7+Math.sin(P.a)*(k*.9+w.len*k);
  for(let i=0;i<n;i++)fx.push({x1:mxx,y1:myy+(i-(n-1)/2)*k*.3,x2:tx,y2:ty,l:w.pierce?.15:.06,c:TIERS[skin][1],w:w.pierce?5:3});
  P.fl=.05;P.rc=.08;shotSfx(w);
  if(!w.pierce){if(w.r)explode(tgt.x,tgt.y,w.r,tot,tgt.k*1.3);else hit(tgt,tot)}}
 for(const o of th){o.t+=dt;if(o.t>=o.dur){o.done=1;land(o)}}th=th.filter(o=>!o.done);
 for(const z of zn){z.l-=dt;
  if(z.ty=='f'){z.tk-=dt;if(z.tk<=0){z.tk=.35;for(const e of en)if(!e.dead&&Math.hypot(e.x-z.x,e.y-z.y)<z.r)hit(e,14)}}
  else if(z.ty=='h'){for(const e of en)if(!e.dead){const dx=z.x-e.x,dy=z.y-e.y,d=Math.hypot(dx,dy);if(d<z.r&&d>.2){e.x+=dx/d*3.5*dt;e.y+=dy/d*3.5*dt}}if(z.l<=0)explode(z.x,z.y,2,70,0)}
  else if(z.ty=='k'){z.tk-=dt;if(z.tk<=0&&z.n<6){z.tk=.14;z.n++;explode(z.x+(Math.random()-.5)*3,z.y+(Math.random()-.5)*2.5,1.1,45,0)}}}
 zn=zn.filter(z=>z.l>0);
 supT-=dt;if(score>=2500&&supT<=0){supT=35;const k=score>=7000&&Math.random()<.5?'heli':'car',a=Math.random()*6.3,r=2+Math.random()*2;supCalled++;
  sup.push({sup:1,k,x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,z:12,st:0,t:0,life:25,cd:0,a:0});bn='SUPPORT DROP: '+(k=='heli'?'HELICOPTER':'ARMED CAR');bnT=2.5}
 for(const u of sup){if(!u.st){u.z-=4*dt;if(u.z<=0){u.z=0;u.st=1}}else{u.t+=dt;u.life-=dt;const car=u.k=='car',tx=P.x+(car?2.5:-2),ty=P.y+1.5;
  if(car||u.t>1){const dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy);if(d>.3){const s=Math.min(d,(car?6:5)*dt)/d;u.x+=dx*s;u.y+=dy*s}}
  if(!car)u.z=clamp((u.t-1)*2.5,0,2.8);
  u.cd-=dt;if(u.cd<=0&&(car||u.z>2)){const e=nearest(u.x,u.y,9);if(e){u.cd=car?.2:.7;S2(e.x,e.y);const x2=SX,y2=SY-e.k*1.5;S2(u.x,u.y);u.a=Math.atan2(y2-(SY-u.z*U-U),x2-SX);
   fx.push({x1:SX,y1:SY-u.z*U-U*.6,x2,y2,l:.08,c:car?'#ffdd55':'#ffaa33'});if(car)hit(e,12);else explode(e.x,e.y,1,40,e.k)}}}}
 sup=sup.filter(u=>u.life>0);
 pkT-=dt;if(pkT<=0){pkT=8+Math.random()*6;if(pk.length<4){const a=Math.random()*6.3,r=3+Math.random()*4;pk.push({x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,ty:hp<maxHp*.5&&Math.random()<.5?PU[0]:rnd(PU),l:20})}}
 pk=pk.filter(p=>{p.l-=dt;if(Math.hypot(p.x-P.x,p.y-P.y)<1.1){const k=p.ty.k;if(k=='heal')hp=Math.min(maxHp,hp+35);else if(k=='run')runT=8*puMul;else if(k=='boost')boostT=8*puMul;else jumpT=10*puMul;if(S=='play')st.picks++;pop(p.x,p.y,8,p.ty.c,U*.7);sfx(700,.12,'sine',.05,2);return false}return p.l>0});
 evT-=dt;if(!ev&&evT<=0){startEvent();evT=18+Math.random()*10}
 if(ev){ev.t-=dt;ev.ban-=dt;ev.n-=dt;
  if(ev.k=='sky'&&ev.n<=0){const c=en.filter(e=>!e.dead&&e.d<9);if(c.length){ev.n=.12;const e=rnd(c);S2(e.x,e.y);fx.push({x1:SX,y1:0,x2:SX,y2:SY-e.k,l:.08,c:'#ffff66'});hit(e,18)}}
  if(ev.k=='raid'&&ev.n<=0){ev.n=.5;const a=Math.random()*6.3,r=Math.random()*6,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;S2(x,y);fx.push({x1:SX,y1:0,x2:SX,y2:SY,l:.1,c:'#ffffff'});explode(x,y,2.2,80,0)}
  if(ev.t<=0){ev=null;mines=[]}}
 mines=mines.filter(mn=>{for(const e of en)if(!e.dead&&Math.hypot(e.x-mn.x,e.y-mn.y)<.7){explode(mn.x,mn.y,1.6,120,0);return false}return true});
 for(let i=en.length-1;i>=0;i--)if(en[i].dead){en[i]=en[en.length-1];en.pop()}
 for(const f of fx)f.l-=dt;fx=fx.filter(f=>f.l>0);
 for(const p of pa){p.ox+=p.vx*dt;p.oy+=p.vy*dt;p.l-=dt}pa=pa.filter(p=>p.l>0);
 for(const q of gh)q.l-=dt;gh=gh.filter(q=>q.l>0);for(const q of dn)q.l-=dt;dn=dn.filter(q=>q.l>0);
 achT-=dt;if(achT<=0&&S=='play'){achT=1;checkAch()}}
// ---------- drawing
function gun(hx,hy,a,k){const w=wpn();g.save();g.translate(hx,hy);g.rotate(a);if(Math.cos(a)<0)g.scale(1,-1);if(P.rc>0&&wOv===null)g.translate(-P.rc/.08*k*.2,0);
 g.lineWidth=Math.max(1,k*.035);g.strokeStyle='#000b';
 for(const o of w.dbl?[-.3,.3]:[0])for(const r of w.sh){g.fillStyle=['#3b3f46',TIERS[skin][1],'#8a5a2b','#6b7280','#16181c','#88ccff'][r[4]];g.fillRect(r[0]*k,(r[1]+o)*k,r[2]*k,r[3]*k);if(r[4]!=5)g.strokeRect(r[0]*k,(r[1]+o)*k,r[2]*k,r[3]*k)}
 if(P.fl>0&&wOv===null){g.fillStyle='#ffee88';g.beginPath();g.arc(w.len*k+k*.1,0,k*(.18+Math.random()*.15),0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(w.len*k+k*.1,0,k*.1,0,7);g.fill()}
 g.restore()}
function man(x,y,k,c,a,ph,eyes,pl){
 g.lineCap='round';const sw=Math.sin(ph)*k*.4,cs=pl?cos:-1;
 if(cs>=3){g.fillStyle=TIERS[cs][1]+'99';g.beginPath();g.moveTo(x-k*.3,y-k*1.8);g.lineTo(x+k*.3,y-k*1.8);g.lineTo(x+Math.sin(t*6)*k*.3-k*.3,y-k*.5);g.lineTo(x+Math.sin(t*6+1)*k*.3-k*.8,y-k*.6);g.fill()}
 g.beginPath();g.moveTo(x,y-k*2);g.lineTo(x,y-k);g.moveTo(x,y-k);g.lineTo(x-k*.5+sw,y);g.moveTo(x,y-k);g.lineTo(x+k*.5-sw,y);
 let hx=0,hy=0;
 if(a==null){g.moveTo(x,y-k*1.8);g.lineTo(x-k*.7,y-k*1.3+sw);g.moveTo(x,y-k*1.8);g.lineTo(x+k*.7,y-k*1.3-sw)}
 else{hx=x+Math.cos(a)*k*.9;hy=y-k*1.7+Math.sin(a)*k*.9;g.moveTo(x,y-k*1.8);g.lineTo(hx,hy)}
 g.strokeStyle='#000a';g.lineWidth=k*.42;g.stroke();g.strokeStyle=c;g.lineWidth=k*.28;g.stroke();
 g.fillStyle='#000a';g.beginPath();g.arc(x,y-k*2.4,k*.5,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y-k*2.4,k*.42,0,7);g.fill();
 if(eyes){g.fillStyle='#fff';g.fillRect(x-k*.22,y-k*2.5,k*.14,k*.14);g.fillRect(x+k*.08,y-k*2.5,k*.14,k*.14)}
 if(cs==0){g.fillStyle='#e22';g.fillRect(x-k*.44,y-k*2.52,k*.88,k*.1);g.fillRect(x+k*.4,y-k*2.5+Math.sin(t*8)*2,k*.4,k*.06)}
 else if(cs==1){g.fillStyle='#223';g.beginPath();g.arc(x,y-k*2.45,k*.46,Math.PI,0);g.fill();g.fillRect(x-k*.1,y-k*2.5,k*.65,k*.07)}
 else if(cs==2){g.fillStyle='#ffcc22';g.beginPath();g.moveTo(x-k*.4,y-k*2.75);g.lineTo(x-k*.4,y-k*3.15);g.lineTo(x-k*.2,y-k*2.95);g.lineTo(x,y-k*3.2);g.lineTo(x+k*.2,y-k*2.95);g.lineTo(x+k*.4,y-k*3.15);g.lineTo(x+k*.4,y-k*2.75);g.fill()}
 else if(cs==3){g.strokeStyle='#ff4455';g.lineWidth=k*.14;g.beginPath();g.moveTo(x-k*.3,y-k*2.7);g.lineTo(x-k*.55,y-k*3.2);g.moveTo(x+k*.3,y-k*2.7);g.lineTo(x+k*.55,y-k*3.2);g.stroke()}
 else if(cs==4){g.strokeStyle='rgba(255,255,160,'+(.7+Math.sin(t*4)*.3)+')';g.lineWidth=k*.1;g.beginPath();g.ellipse(x,y-k*3.15,k*.45,k*.14,0,0,7);g.stroke()}
 if(a!=null)gun(hx,hy,a,k)}
function shadow(x,y,k){g.fillStyle='#0004';g.beginPath();g.ellipse(x,y,k*.7,k*.25,0,0,7);g.fill()}
function wep(x,y,k,o){const a=o.at>.55?.7:-1.1,L=[0,.6,1.1,1.2][o.wt]*k,ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);
 g.strokeStyle='#000a';g.lineWidth=k*.3;g.stroke();g.strokeStyle=o.wt==1?'#dde':'#a73';g.lineWidth=k*.18;g.stroke();
 if(o.wt==3){g.fillStyle='#bbb';g.beginPath();g.arc(ex,ey,k*.3,0,7);g.fill()}}
function drawSup(u,x,y){const k=ks(y)*1.1,z=u.z*U;shadow(x,y,k*1.3);let top;
 if(u.k=='car'){const b=y-z;g.fillStyle='#222';for(const o of[-.8,.8]){g.beginPath();g.arc(x+o*k,b-k*.3,k*.32,0,7);g.fill()}
  g.fillStyle='#4b6b3a';g.fillRect(x-k*1.2,b-k*.95,k*2.4,k*.65);g.fillStyle='#3a5530';g.fillRect(x-k*.7,b-k*1.4,k*1.2,k*.5);g.fillStyle='#99ccdd';g.fillRect(x-k*.55,b-k*1.32,k*.9,k*.28);
  const px=x+k*.3,py=b-k*1.45;g.strokeStyle='#222';g.lineWidth=k*.16;g.lineCap='round';g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(u.a)*k,py+Math.sin(u.a)*k);g.stroke();
  g.fillStyle='#333';g.beginPath();g.arc(px,py,k*.27,0,7);g.fill();top=b-k*1.5}
 else{const hy=y-z-k*1.3;g.fillStyle='#4a5a6a';g.beginPath();g.ellipse(x,hy,k*1.1,k*.55,0,0,7);g.fill();g.fillRect(x+k*.8,hy-k*.15,k*1.5,k*.22);
  g.fillStyle='#222';g.fillRect(x+k*2.2,hy-k*.5,k*.12,k*.75);g.fillStyle='#99ddff';g.beginPath();g.ellipse(x-k*.5,hy-k*.1,k*.5,k*.33,0,0,7);g.fill();
  g.strokeStyle='#222';g.lineWidth=3;g.beginPath();g.moveTo(x-k*.9,hy+k*.8);g.lineTo(x+k*.8,hy+k*.8);g.moveTo(x-k*.5,hy+k*.45);g.lineTo(x-k*.5,hy+k*.8);g.moveTo(x+k*.4,hy+k*.45);g.lineTo(x+k*.4,hy+k*.8);g.stroke();
  const w=k*1.8*(u.st&&u.t>.3?Math.max(.25,Math.abs(Math.cos(t*30))):Math.abs(Math.cos(t*3)));g.fillStyle='#222';g.fillRect(x-2,hy-k*.75,4,k*.25);g.fillStyle='#ccc';g.fillRect(x-w,hy-k*.78,w*2,3);top=hy-k*.8}
 if(!u.st){const cy=top-k*1.2;g.fillStyle='#ee4444';g.beginPath();g.arc(x,cy,k*1.6,Math.PI,0);g.fill();g.strokeStyle='#eee';g.lineWidth=2;g.beginPath();
  g.moveTo(x-k*1.6,cy);g.lineTo(x-k*.4,top);g.moveTo(x+k*1.6,cy);g.lineTo(x+k*.4,top);g.moveTo(x,cy);g.lineTo(x,top);g.stroke()}}
function drawTh(o){const q=o.t/o.dur,x=o.x0+(o.x1-o.x0)*q,y=o.y0+(o.y1-o.y0)*q,z=Math.sin(Math.PI*q)*3;S2(x,y);const sx=SX,sy=SY,k=U*.28;shadow(sx,sy,k*1.5);
 g.save();g.translate(sx,sy-z*U-k*2);g.rotate(o.t*14);
 if(o.k=='g'){g.fillStyle='#4a7a3a';g.beginPath();g.ellipse(0,0,k,k*1.2,0,0,7);g.fill();g.fillStyle='#222';g.fillRect(-k*.3,-k*1.5,k*.6,k*.5)}
 else if(o.k=='f'){g.fillStyle='#7a4a1a';g.fillRect(-k*.5,-k*.5,k,k*1.4);g.fillRect(-k*.25,-k*1.2,k*.5,k*.7);g.fillStyle='#ff9933';g.beginPath();g.moveTo(-k*.3,-k*1.2);g.lineTo(0,-k*2.2);g.lineTo(k*.3,-k*1.2);g.fill()}
 else if(o.k=='c'){g.fillStyle='#77ccff';g.beginPath();g.arc(0,0,k*1.1,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-k*.3,-k*.3,k*.35,0,7);g.fill()}
 else if(o.k=='h'){g.fillStyle='#111';g.beginPath();g.arc(0,0,k*1.1,0,7);g.fill();g.strokeStyle='#cc88ff';g.lineWidth=2;g.beginPath();g.ellipse(0,0,k*1.6,k*.5,0,0,7);g.stroke()}
 else{g.fillStyle='#ee9900';g.beginPath();g.arc(0,0,k*1.1,0,7);g.fill();g.fillStyle='#ffee66';for(let i=0;i<5;i++)g.fillRect(Math.cos(i*1.26)*k*.8-2,Math.sin(i*1.26)*k*.8-2,4,4)}
 g.restore()}
function drawZn(z){S2(z.x,z.y);const rr=z.r*U,ry=rr*.75;
 if(z.ty=='f'){g.fillStyle='#ff550033';g.beginPath();g.ellipse(SX,SY,rr,ry,0,0,7);g.fill();for(let i=0;i<9;i++){const a=i*.7+z.l*.3,fx_=SX+Math.cos(a)*rr*.75*((i%3+1)/3),fy=SY+Math.sin(a)*ry*.75*((i%3+1)/3),h=U*(.5+.3*Math.sin(t*11+i*2));
   g.fillStyle='#ff8822';g.beginPath();g.moveTo(fx_-U*.18,fy);g.lineTo(fx_,fy-h);g.lineTo(fx_+U*.18,fy);g.fill();g.fillStyle='#ffee66';g.beginPath();g.moveTo(fx_-U*.08,fy);g.lineTo(fx_,fy-h*.55);g.lineTo(fx_+U*.08,fy);g.fill()}}
 else if(z.ty=='h'){g.fillStyle='#30105088';g.beginPath();g.ellipse(SX,SY,rr,ry,0,0,7);g.fill();g.strokeStyle='#cc88ff';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.ellipse(SX,SY,rr*(.4+i*.25),ry*(.4+i*.25),t*3+i*2,0,3.5);g.stroke()}g.fillStyle='#000';g.beginPath();g.arc(SX,SY-U*.3,U*.35,0,7);g.fill()}
 else if(z.ty=='c'){g.fillStyle='#88ddff33';g.beginPath();g.ellipse(SX,SY,rr,ry,0,0,7);g.fill();g.fillStyle='#cceeff';for(let i=0;i<7;i++){const a=i*.9,x=SX+Math.cos(a)*rr*.7,y=SY+Math.sin(a)*ry*.7;g.beginPath();g.moveTo(x,y-U*.4);g.lineTo(x+U*.12,y);g.lineTo(x,y+U*.05);g.lineTo(x-U*.12,y);g.fill()}}}
const amb=[];for(let i=0;i<28;i++)amb.push({x:Math.random(),y:Math.random(),v:.2+Math.random()});
const dr=[];
function draw(){
 g.save();if(shake>0)g.translate((Math.random()-.5)*shake*30,(Math.random()-.5)*shake*30);
 g.fillStyle='#2d5a37';g.fillRect(-20,-20,W+40,H+40);
 const c0=Math.floor((P.x-W/2/U)/2)-1,c1=Math.ceil((P.x+W/2/U)/2)+1,r0=Math.floor((P.y-H*.55/(U*.75))/2)-1,r1=Math.ceil((P.y+H*.45/(U*.75))/2)+1;dr.length=0;
 for(let j=r0;j<=r1;j++)for(let i=c0;i<=c1;i++){const h=hash(i,j);S2(i*2,j*2);
  if((i+j)&1){g.fillStyle='#326340';g.fillRect(SX,SY,2*U,1.5*U+1)}
  if(h%5==2){g.strokeStyle='#3f7a4a';g.lineWidth=2;g.beginPath();const a=SX+(h%97)/97*2*U,b=SY+(h%89)/89*1.5*U;g.moveTo(a,b);g.lineTo(a-3,b-7);g.moveTo(a,b);g.lineTo(a+3,b-7);g.stroke()}}
 for(const z of zn)drawZn(z);
 for(const m of mines){S2(m.x,m.y);g.fillStyle='#222';g.beginPath();g.ellipse(SX,SY,U*.4,U*.18,0,0,7);g.fill();g.fillStyle='#ff3333';g.beginPath();g.arc(SX,SY,U*.09,0,7);g.fill()}
 for(const q of gh){S2(q.x,q.y);const f=1-q.l/.6;g.save();g.translate(SX,SY);g.rotate(f*1.5);g.globalAlpha=q.l/.6;man(0,0,q.k,q.c,null,0,0,0);g.restore()}
 g.textAlign='center';g.font='bold '+U*.3+'px sans-serif';
 for(const p of pk){S2(p.x,p.y);const y=SY-U*.7+Math.sin(t*4+p.x)*4,c=p.ty.c;shadow(SX,SY,U*.5);g.fillStyle=c+'66';g.beginPath();g.arc(SX,y,U*.5,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(SX,y,U*.36,0,7);g.fill();g.fillStyle='#000';g.fillText(p.ty.s,SX,y+U*.1)}
 for(const e of en)dr.push(e);for(const u of sup)dr.push(u);dr.push(P);dr.sort((a,b)=>a.y-b.y);
 for(const o of dr){S2(o.x,o.y);
  if(o===P){const k=ks(SY),z=P.z*U,bob=S=='play'?0:0;shadow(SX,SY,k*(1-Math.min(.4,z/U/3)));man(SX,SY-z+Math.sin(t*3)*k*.02+bob,k,TIERS[cos][1],P.a,P.ph,0,1);
   if(shield>0&&shield<500){g.strokeStyle='#44ffff88';g.lineWidth=3;g.beginPath();g.arc(SX,SY-z-k*1.4,k*2,0,7);g.stroke()}}
  else if(o.sup){if(SX>-U*4&&SX<W+U*4)drawSup(o,SX,SY)}
  else{let k=ks(SY,o.sc);if(o.born>0)k*=1-o.born/.4*.8;o.k=k;if(SX<-k*2||SX>W+k*2||SY<-k*4||SY>H+k)continue;const hop=o.hop*k*1.2;shadow(SX,SY,k);
   const col=o.fl>0?'#ffffff':o.frz>0?'#99ddff':o.wind>0&&(t*20|0)%2?'#ffffff':o.c;
   man(SX,SY-hop,k,col,null,o.frz>0?0:t*8+o.id,1,0);
   if(o.wt)wep(SX+k*.7,SY-hop-k*1.3-Math.sin(t*8+o.id)*k*.4,k,o);
   if(o.ty=='x'){g.fillStyle='#111';g.beginPath();g.arc(SX,SY-hop-k*1.2,k*.35,0,7);g.fill();g.fillStyle=(t*8|0)%2?'#ff3333':'#ffff00';g.fillRect(SX-2,SY-hop-k*1.65,4,5)}
   if(o.ty=='s'){g.fillStyle='#222';g.fillRect(SX-k*.2,SY-hop-k*1.5,k*1.4,k*.14)}
   if(o.ty=='b'||o.ty=='B'){g.fillStyle='#440000';g.fillRect(SX-k,SY-k*3.3,k*2,k*.2);g.fillStyle='#ff5555';g.fillRect(SX-k,SY-k*3.3,k*2*Math.max(0,o.hp/o.mh),k*.2)}}}
 for(const o of th)drawTh(o);
 for(const e of en)if(e.chg>0){S2(e.lx,e.ly);const lx=SX,ly=SY;S2(e.x,e.y);g.strokeStyle='#ff4444aa';g.lineWidth=2;g.beginPath();g.moveTo(SX,SY-e.k*1.5);g.lineTo(lx,ly-U);g.stroke();g.beginPath();g.ellipse(lx,ly,U*.9,U*.68,0,0,7);g.stroke()}
 for(const f of fx){if(f.ring){S2(f.x,f.y);const r=f.r*U*(1-f.l/(f.d||.25));g.strokeStyle=f.c||'#ffff88';g.lineWidth=3;g.beginPath();g.ellipse(SX,SY-f.h,r,r*.75,0,0,7);g.stroke()}
  else{g.strokeStyle=f.c;g.lineWidth=f.w||3;g.beginPath();g.moveTo(f.x1,f.y1);g.lineTo(f.x2,f.y2);g.stroke()}}
 for(const p of pa){S2(p.x,p.y);g.fillStyle=p.c;g.fillRect(SX+p.ox,SY+p.oy,5,5)}
 g.font='bold '+U*.34+'px sans-serif';g.textAlign='center';for(const q of dn){S2(q.x,q.y);g.fillStyle='#ffee44';g.fillText(q.v,SX,SY-q.h-(.7-q.l)*U*1.5)}
 const tt=performance.now()/1000;g.fillStyle='#ffffff30';for(const a of amb){g.fillRect((a.x*W+tt*a.v*12)%W,(a.y*H+Math.sin(tt*a.v+a.x*9)*14+tt*a.v*5)%H,2.5,2.5)}
 g.restore();g.drawImage(vg,0,0,W,H);
 if(flash>0){g.fillStyle='#ff000033';g.fillRect(0,0,W,H)}
 if(S=='home'||S=='over')return;
 if(joy){g.strokeStyle='#fff6';g.lineWidth=3;g.beginPath();g.arc(joy.ox,joy.oy,U*1.5,0,7);g.stroke();g.fillStyle='#fff5';g.beginPath();g.arc(joy.ox+joy.dx*U*1.5,joy.oy+joy.dy*U*1.5,U*.5,0,7);g.fill()}
 const w=wpn();g.fillStyle='#fff';g.font='bold '+U*.5+'px sans-serif';g.textAlign='left';g.fillText('Score '+Math.floor(score),12,U*.6);
 g.font=U*.38+'px sans-serif';g.fillText(w.n+' · '+TIERS[skin][0],12,U*1.1);
 g.fillStyle='#440000';g.fillRect(12,U*1.3,W*.4,U*.3);g.fillStyle='#44dd44';g.fillRect(12,U*1.3,W*.4*Math.max(0,hp/maxHp),U*.3);
 g.fillStyle='#66ddff';g.fillText('◆ '+coresRun,12,U*2.05);
 let ly=U*2.5;for(const q of[['Shield',shield,'#44ffff'],['Quick Run',runT,'#44ccff'],['Speed Up',boostT,'#ffdd33'],['High Jump',jumpT,'#cc66ff'],['RAPID',rapidT,'#ffaa33']])if(q[1]>0&&q[1]<500){g.fillStyle=q[2];g.fillText(q[0]+' '+Math.ceil(q[1])+'s',12,ly);ly+=U*.42}
 g.textAlign='center';g.font='bold '+U*.7+'px sans-serif';
 if(ev&&ev.ban>0){g.fillStyle='#ffcc33';g.fillText(ev.name,W/2,H*.2)}
 if(bnT>0){g.fillStyle='#ff6666';g.fillText(bn,W/2,H*.27)}
 if(comboN>=3){g.fillStyle='#ffdd44';g.font='bold '+U*(.6+Math.min(.4,comboT*.15))+'px sans-serif';g.fillText('x'+comboN+' COMBO',W/2,H*.12)}}
// ---------- UI
const E=(tag,cls,txt,par)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(par)par.appendChild(e);return e};
function show(idn){for(const s of['home','panel','over','pz'])$(s).style.display=s==idn?'flex':'none'}
function updHome(){$('stat').textContent='◆ '+cores+' cores · Best '+best+' · Gun: '+TIERS[skin][0]+' · Costume: '+TIERS[cos][0]}
function panel(title,fill,back){const b=$('pbox');b.replaceChildren();E('h2','',title,b);fill(b);E('button','','← Back',b).onclick=()=>{if(back=='over')show('over');else{updHome();show('home')}};show('panel')}
function panelLB(back){panel('🏆 Leaderboard',b=>{const l=E('div','',null,b),draw=rows=>{l.replaceChildren();rows.forEach((x,i)=>{const r=E('div','rw',null,l);E('span','',(i==0?'👑 ':i<5?'⭐ ':(i+1)+'. ')+x.name,r);E('b','',''+x.score,r)});if(!rows.length)E('div','','No scores yet. Be the first!',l);
  E('div','',null,l).style.height='8px';for(const s of['👑 Top 1: exclusive season reward (only one player)','⭐ Top 2-5: exclusive rewards only they have','Top 6-10: bonus rewards','Everyone else: normal rewards'])E('div','',s,l).style.cssText='font-size:12px;opacity:.7;margin-top:3px'};
 E('div','','Loading…',l);if(API)fetch(API+'/top').then(r=>r.json()).then(draw).catch(()=>draw(ld('lb',[])));else draw(ld('lb',[]))},back)}
function panelAch(){panel('🎖 Achievements',b=>{let n=0;for(const a of AC)if(ach[a[0]])n++;E('div','',n+' / '+AC.length+' unlocked',b);for(const a of AC){const r=E('div','rw',null,b),d=!!ach[a[0]];const l=E('span','',(d?'✅ ':'🔒 ')+a[1]+' — '+a[2],r);l.style.opacity=d?1:.7;E('b','','+'+a[3]+' ◆',r)}})}
let pvW=3,pvCtx=null;
function preview(){if(!pvCtx)return;const old=g;g=pvCtx;g.clearRect(0,0,150,150);const gr=g.createLinearGradient(0,0,0,150);gr.addColorStop(0,'#2a3a55');gr.addColorStop(1,'#2d5a37');g.fillStyle=gr;g.fillRect(0,0,150,150);wOv=WP[pvW];man(70,138,36,TIERS[cos][1],-.25,0,0,1);wOv=null;g=old}
function panelLocker(){panel('👕 Locker',b=>{const c=E('canvas','',null,b);c.width=c.height=150;c.style.cssText='display:block;margin:0 auto;border-radius:10px;cursor:pointer';pvCtx=c.getContext('2d');c.onclick=()=>{pvW=(pvW+1)%WP.length;preview();lab.textContent=WP[pvW].n+' (tap preview to change weapon)'};
 const lab=E('div','',WP[pvW].n+' (tap preview to change weapon)',b);lab.style.cssText='text-align:center;font-size:12px;opacity:.7';preview();
 const sec=(name,perks,get,set)=>{E('h2','',name,b).style.marginTop='10px';for(let i=0;i<5;i++){const T=TIERS[i],u=best>=T[2],cd=E('div','card'+(get()==i?' sel':'')+(u?'':' lock'),null,b);cd.style.borderColor=T[1];E('b','',T[0],cd).style.color=T[1];E('div','',perks[i],cd);E('div','',u?(get()==i?'Equipped':'Tap to equip'):'🔒 Score '+T[2],cd).style.opacity=.7;
  cd.onclick=()=>{if(u){set(i);sv('skin',skin);sv('cos',cos);panelLocker()}}}};
 sec('Gun Skins',GP,()=>skin,i=>skin=i);sec('Costumes',CP,()=>cos,i=>cos=i);E('div','','Skins unlock by reaching a best score — they are earned, not bought.',b).style.cssText='font-size:12px;opacity:.7;margin:6px 0'})}
function panelShop(){panel('💣 Shop',b=>{E('div','','◆ '+cores+' cores — earn them by defeating enemies, bosses and achievements',b).style.marginBottom='6px';
 for(const T of TH){const r=E('div','rw',null,b),l=E('span','',T.i+' '+T.n+' — '+T.d+' (owned '+(inv[T.k]||0)+')',r),bt=E('button','','Buy x3 · '+T.cost+' ◆',r);bt.style.cssText='margin:0;padding:6px 10px;font-size:13px';bt.disabled=cores<T.cost;bt.onclick=()=>{if(cores>=T.cost){cores-=T.cost;inv[T.k]=(inv[T.k]||0)+3;sv('cores',cores);sv('inv',inv);panelShop()}}}
 E('div','','In a run: THROW button throws the selected explosive at the biggest crowd, ⟳ switches type.',b).style.cssText='font-size:12px;opacity:.7;margin:6px 0'})}
// ---------- input
$('name').value=localStorage.name||'';
$('home').onclick=e=>{if(!e.target.closest('button,input'))start()};
$('bLb').onclick=()=>panelLB('home');$('bAc').onclick=panelAch;$('bLk').onclick=panelLocker;$('bSh').onclick=panelShop;$('bSn').onclick=()=>{mute=mute?0:1;sv('mute',mute);$('bSn').textContent=mute?'🔇 Sound off':'🔊 Sound on'};
$('bSn').textContent=mute?'🔇 Sound off':'🔊 Sound on';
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
(function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;
 if(S=='play'&&!paused)update(dt);
 else if(S=='home'){update(dt);P.x=Math.cos(t*.35)*4;P.y=Math.sin(t*.35)*2.5;P.ph+=dt*10;score+=dt*120;if(score>10500)score=0;hp=100;shield=9999}
 draw();requestAnimationFrame(loop)})(last);
goHome();
