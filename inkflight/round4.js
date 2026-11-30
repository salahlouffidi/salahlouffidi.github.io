// Round 4 · L’atterrissage — crows jam the rotor, the parachute opens, and one continuous camera move
// pulls back while you steer the canopy to a clearing among walkers. On the valley floor the wide view
// holds, you walk, pick up the ink rifle and meet the Mountain Fighters (fighters.js) behind the rocks.
// One perspective camera looks down the valley the whole time (+Z): the pilot glides away from it while
// it dollies back, so he shrinks to the walkers' scale exactly when his feet touch the ground.
const UNIT=103.3, CORD=1.45; // sprite units per world unit at the pilot's starting depth; canopy → pilot
let R4=null,lastPtr=null;
const sm=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
function seeded(n){let s=n;return()=>{s=(s*16807)%2147483647;return s/2147483647}}
// Portrait phones: the same continuous pull-back, but it settles a little tighter so small figures stay readable.
function focal4(){const S=R4;if(w>=h)return f;const g=Math.max(f,w*1.25),e=S.phase==='crows'||S.phase==='open'?0:S.phase==='descent'?sm(S.pt/7):1;return f+(g-f)*e}
function P4(X,Y,Z){const d=Math.max(.3,Z-R4.cam.z),k=focal4()/d;return [w/2+(X-R4.cam.x)*k,h*.46-(Y-R4.cam.y)*k,k]}

function startRound4(ground){
 round=4;rocks=[];flyers=[];storm=null;strikes=[];shots=[];bits=[];rings=[];scope=null;armed=false;rocketLabel();bank=0;
 const rnd=seeded(11+Math.floor(Math.random()*5000)),side=rnd()<.5?-1:1,cx=side*1.9;
 const rifleX=cx+3.1,coverX=rifleX+3.3,crevX=rifleX+4.9;
 const Z=7; // depth of the valley path the pilot lands on
 const crows=[0,1,2].map(i=>({sx:(i%2?1:-1)*(5+i*2),sy:6+i*.8,sz:40-i*5,delay:.2+i*.55,t:0,state:'fly',flap:i*2}));
 const walkers=[{x:cx-2.3,z:Z+.4,v:.42,dir:1,ph:0,kind:'hat'},{x:cx+1.5,z:Z-.3,v:.33,dir:-1,ph:1,kind:'stick'},
  {x:cx-.8,z:Z+1.1,v:.38,dir:1,ph:2,kind:'bag'},{x:coverX-2.4,z:Z-.15,v:.3,dir:1,ph:3,kind:'hat',scout:1,state:'walk'}];
 const boulders=[];
 for(let X=cx-26;X<cx+40;X+=2.8+rnd()*2.4)boulders.push({x:X,z:3.5+rnd()*1,r:.2+rnd()*.2,seed:rnd()*9}); // near: slide fast
 for(let X=cx-26;X<cx+40;X+=1.7+rnd()*2.3){if(Math.abs(X-cx)<1.4||Math.abs(X-rifleX)<.8||Math.abs(X-coverX)<1.1)continue;boulders.push({x:X,z:Z+.9+rnd()*1.8,r:.25+rnd()*.35,seed:rnd()*9})}
 boulders.push({x:coverX,z:Z+.2,r:.52,seed:3.3,cover:1});
 const peaks=[];for(let i=0;i<24;i++)peaks.push({x:cx-80+i*7.5+rnd()*4,z:48+rnd()*70,hgt:6+rnd()*10});
 peaks.sort((a,b)=>b.z-a.z);
 R4={t:0,pt:0,phase:'crows',side,cam:{x:0,y:3,z:0},p:{x:0,y:3,z:3},vx:0,vy:0,rot:16,rotA:0,jam:0,
  C:null,th:0,om:0,open:0,sag:1,tight:0,fold:0,heap:null,heapFrom:null,g:null,face:1,walk:0,squat:0,land:'',beat:'',bt:0,
  clear:{x:cx,z:Z},rifle:{x:rifleX,z:Z+.05,got:false},crev:{x:crevX,y:2.55,z:15},cover:coverX,
  crows,walkers,boulders,peaks,ink:[],crow:null,aim:null,shot:null,lastShot:null,hits:0,fired:0};
 R4.exit=cx+19;R4.nextCrow=0;R4.coverHeld=false;R4.hidden=false;R4.stance='stand';R4.sight=null;
 setupFight(R4,Z,cx);initEvents4(R4);
 if(ground){const S=R4;S.phase='ground';S.g=makeChar({id:'me',team:'pilot',x:cx,z:Z,...EV.start});S.chars.unshift(S.g);S.cam={x:cx+.9,y:2.3,z:-2};S.heap={x:cx+.8,z:Z+.12};S.heapFrom={x:cx+.8,y:.3,z:Z+.12};S.fold=1;S.open=1;S.jam=3;S.rot=0;S.land='soft';S.crows=[];
  if(ground==='fight'){S.rifle.got=true;S.g.x=S.rockP.x-1.5;S.cam.x=S.g.x+2.2}} // test start: rifle in hand, a few steps from your first rock
 hint4()
}
const hint4=()=>{if(!R4)return;const S=R4,m=mobile,F=S.fight,me=S.g,t=hintText4(S,m,F,me);if(t!==S.lastHint){S.lastHint=t;get('#hint').textContent=t}};
function hintText4(S,m,F,me){return(
 S.phase==='crows'?'Des corbeaux sortent des crêtes…':S.phase==='open'?'Le rotor cale — la voile s’ouvre':
 S.phase==='descent'?(m?'Glisse : dirige la voile vers la clairière':'Q / D : dirige la voile vers la clairière'):
 S.phase==='landed'?(S.land==='soft'?'Posé dans la clairière':'Atterrissage rude — vise la clairière'):
 !S.rifle.got?(m?'Glisse : marcher · ramasse le fusil':'Q / D : marcher · ramasse le fusil d’encre'):
 me.hang?(m?'Accroché ! ◀ ▶ : balancer · Tirer':'Accroché ! Q / D : se balancer · Z / S : altitude · M : tirer'):
 me.chute?'Le pilote est touché — parachute ! Le diamant est toujours à toi':
 rescueReach4()?(m?'S’accrocher : attrape ses chevilles':'F : s’accrocher à ses chevilles'):
 S.ev?.rescue?.state==='approach'?'Un pilote SOS arrive, jambes ballantes…':
 S.ev?.rescue?.state==='hover'?(m?'Le pilote SOS attend : rejoins-le, debout, puis S’accrocher':'Le pilote SOS attend : rejoins-le, debout, puis F'):
 birdReach4()?(m?'Saisir : maintenant !':'F : saisir le diamant — maintenant !'):
 S.ev?.bird?.gem?'Un oiseau sort de la fissure avec un diamant… debout, prêt à le saisir':
 me.diamond&&!sosOn4()&&me.x>S.exit-1.2?'Le col est gardé : attends un pilote SOS':
 me.diamond&&!sosOn4()?'◆ Diamant ! Tiens bon : pilote SOS dans '+Math.ceil(sosIn4())+' s':
 !me.diamond&&me.x>S.exit-1.2?'Le col est gardé : il te faut le diamant de la fissure':
 S.sight==='road'?(m?'Repère sur le tireur · Tirer · Baisser':'Souris : viser · M : tirer · Échap : baisser'):
 S.nades?.length?(m?'Grenade ! ◀ ▶ vers un autre rocher':'Grenade ! Q / D vers un autre rocher'):
 F.stage==='wait'?(m?'Glisse : avance jusqu’au rocher':'D : avance jusqu’au rocher'):
 F.stage==='clear'?(me.diamond?'Voie libre · attends le pilote SOS':'Voie libre · le diamant est dans la fissure'):
 me.crouch?(m?'À couvert · Debout : se lever pour tirer':'À couvert · Z : se lever · O : viser · M : tirer'):
 F.stage==='second'&&F.t<3?'Un second tireur arrive à droite':
 (m?'Abri : se cacher · Viser · Tirer':'S : se cacher · Z : debout · O : viser · M : tirer · H : grenade'))}
function axis4(){let a=keys.has('ArrowRight')-keys.has('ArrowLeft');if(drag&&lastPtr)a=clamp((lastPtr[0]-drag[1])/(w*.12),-1,1);return a}
function axisY4(){let a=keys.has('ArrowUp')-keys.has('ArrowDown');if(drag&&lastPtr)a=clamp(-(lastPtr[1]-drag[2])/(h*.12),-1,1);return a}
function splash(x,y,z,n,kind='feather'){for(let i=0;i<n;i++){const q=i*2.4+Math.random();R4.ink.push({x,y,z,vx:Math.cos(q)*(1+Math.random()),vy:Math.sin(q)*1.2+.6,t:.9+Math.random()*.5,kind,a:q})}}
function pendulum(dt,accel){const S=R4;S.om+=(-9*S.th-1.5*S.om+accel*.35+Math.sin(S.t*1.4)*.25)*dt;S.th=clamp(S.th+S.om*dt,-.6,.6)}
function pilotPos4(){const S=R4;return S.C?[S.C.x-Math.sin(S.th)*CORD,S.C.y-Math.cos(S.th)*CORD,S.C.z]:[S.p.x,S.p.y,S.p.z]}

function update4(dt){
 const S=R4;S.t+=dt;S.pt+=dt;attack-=dt;kickTime-=dt;cool-=dt;grace-=dt;
 const a=axis4();
 S.rot+=((S.jam>=3?0:16-S.jam*4.5)-S.rot)*dt*2;S.rotA+=S.rot*dt+(S.jam&&S.jam<3?Math.sin(S.t*45)*.06:0);rotorA=S.rotA;
 if(S.phase==='crows'){
  S.p.x=clamp(S.p.x+a*dt*.9,-1,1);S.cam.x+=(S.p.x*.66-S.cam.x)*Math.min(1,dt*6); // same framing as the flight camera
  for(const k of S.crows){const hub=[S.p.x,S.p.y+.53,S.p.z+.15];
   if(k.state==='fly'){const u=clamp((k.t-k.delay)/1.75,0,1),e=sm(u),arc=Math.sin(Math.PI*e);
    k.x=k.sx+(hub[0]-k.sx)*e+arc*(k.sx>0?-1.4:1.4);k.y=k.sy+(hub[1]-k.sy)*e+arc*.7;k.z=k.sz+(hub[2]-k.sz)*e;k.face=k.sx>0?-1:1;
    if(u>=1){k.state='hit';S.jam++;splash(...hub,9);k.vx=(k.sx>0?1:-1)*3;k.vy=2.6}}} // into the blades: feathers, the rotor stutters
  if(S.jam>=3&&S.rot<4){S.phase='open';S.pt=0;S.C={x:S.p.x,y:S.p.y+CORD,z:S.p.z};S.vy=0}
 }else if(S.phase==='open'){ // canopy unfurls; a short drop until the cords bite, then the swing
  S.open=sm(S.pt/.6);
  if(S.pt<.42){S.vy-=dt*6;S.C.y+=S.vy*dt;S.sag=1}
  else{if(!S.tight){S.tight=1;S.vy=0;S.C.y+=.07;S.om+=2.4*S.side}S.sag=Math.max(0,1-(S.pt-.42)/.14)}
  pendulum(dt,0);
  if(S.pt>=.85){S.phase='descent';S.pt=0;S.y0=S.C.y}
 }else if(S.phase==='descent'){ // one continuous move: pilot glides into the valley, camera dollies back and lowers
  const u=clamp(S.pt/7,0,1),e=sm(u),ax=(a*1.3-S.vx)*Math.min(1,dt*2.5);
  S.vx+=ax;S.C.x+=S.vx*dt;S.C.z=3+(S.clear.z-3)*e;S.C.y=S.y0-(S.y0-(CORD+.35))*u;pendulum(dt,ax/dt);
  S.cam.z=-2*e;S.cam.y=3-.7*e;const want=S.C.x*.66+((S.C.x+S.clear.x)/2-S.C.x*.66)*e;S.cam.x+=(want-S.cam.x)*Math.min(1,dt*2.2);
  if(u>=1)touchdown()
 }else{
  if(S.phase==='landed'){S.fold=sm(S.pt/1.3);if(S.pt>=1.45){S.phase='ground';S.pt=0}}
  S.squat=Math.max(0,S.squat-dt*(S.land==='rough'?.9:1.8));
  const me=S.g,inp=me.input,lens=S.sight==='lens',air=!!(me.hang||me.chute); // two modes: walking, or the locked lens (ZQSD aim there)
  const canWalk=S.phase==='ground'&&S.beat!=='pickup'&&!lens&&!air; // the player's controller fills the same input a bot's brain does
  if(!lens&&!air){if(keys.has('ArrowDown'))S.stance='crouch';if(keys.has('ArrowUp'))S.stance='stand'} // S/↓ crouch, Z/↑ stand
  inp.move=canWalk?a:0;if(inp.move&&S.stance==='crouch'&&!keys.has('ArrowDown'))S.stance='stand'; // walking out of cover stands you up
  inp.crouch=S.phase==='ground'&&S.stance==='crouch';inp.aim=armed&&S.aim?S.aim:S.wideAim?.t>0?S.wideAim:null;
  if(lens){inp.move=0;me.vx=0;me.x=S.lockX;S.stance=S.lockStance} // locked: position and stance do not change while the lens is up
  const foe=nearestFighter();if(!air){stepChar(me,dt,foe?Math.sign(foe.x-me.x):me.face);me.x=clamp(me.x,S.clear.x-10,S.exit-.4)}else{me.crouch=false;me.cool-=dt;me.hitT-=dt} // the col is guarded: no walking out
  S.vx=me.vx;S.face=me.face;S.walk=me.walk;S.hidden=me.crouch;
  const bird=S.ev?.bird?.gem?S.ev.bird:null,resc=S.ev?.rescue&&S.ev.rescue.state!=='fall'?S.ev.rescue.ch:null;
  const lead=air?1.4:resc?clamp((resc.x-me.x)*.5,-3,3):bird?clamp((bird.x-me.x)*.35,-2.6,2.6):foe?clamp((foe.x-me.x)*.45,-3.2,3.2):S.face*.9;
  if(!lens)S.cam.x+=(me.x+lead-S.cam.x)*Math.min(1,dt*1.6); // the wide view holds and frames the exchange (or the extraction)
  const wantY=2.3+(air?me.y0*.6:0),wantZ=air?-3.2:-2;S.cam.y+=(wantY-S.cam.y)*Math.min(1,dt*1.5);S.cam.z+=(wantZ-S.cam.z)*Math.min(1,dt*1.2);
  directFight(dt);stepBolts(dt);stepNades(dt);updateSight4(dt);updateGfx(dt);updateEvents4(dt);if(mode!=='play')return;
  if(!S.rifle.got&&S.phase==='ground'&&Math.abs(S.g.x-S.rifle.x)<.35){S.rifle.got=true;S.beat='pickup';S.bt=0;S.squat=1}
  if(S.beat==='pickup'&&(S.bt+=dt)>.8)S.beat=''
 }
 for(const k of S.crows){k.t+=dt;k.flap+=dt*15;if(k.state==='hit'){k.x+=k.vx*dt;k.y+=k.vy*dt;k.z+=dt*1.5;k.face=Math.sign(k.vx)}} // shaken off, they flap away
 S.crows=S.crows.filter(k=>!(k.state==='hit'&&(k.y>9||Math.abs(k.x-S.cam.x)>14)));
 for(const k of S.walkers){ // walkers keep crossing the valley; the scout takes cover when the crow appears
  if(k.state==='duck'){const dx=S.cover-.05-k.x;k.moving=Math.abs(dx)>.05;if(k.moving){k.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*1.8);k.dir=Math.sign(dx);k.ph+=dt*12}else{k.duck=Math.min(1,(k.duck||0)+dt*4);k.dir=1}}
  else if(k.state==='wave'){k.duck=Math.max(0,(k.duck||0)-dt*3);k.wave=(k.wave||0)+dt;k.moving=false}
  else{k.x+=k.v*k.dir*dt;k.ph+=k.v*dt*7;k.moving=true;const lo=k.lo??(k.scout?S.cover-3.4:S.clear.x-4),hi=k.hi??(k.scout?S.cover-.8:S.clear.x+4);if(k.x>hi)k.dir=-1;if(k.x<lo)k.dir=1}}
 const cr=S.crow;if(cr){cr.t+=dt;cr.flap+=dt*(cr.state==='emerge'?3:12);
  if(cr.state==='emerge'){const e=sm(cr.t/1.4);cr.x=S.crev.x-.25*e;cr.y=S.crev.y+.15*e;cr.z=S.crev.z-.5*e;cr.size=.35+.65*e;if(cr.t>1.4){cr.state='hop';cr.t=0;cr.from=[cr.x,cr.y,cr.z]}}
  else if(cr.state==='hop'){const e=sm(cr.t/1);cr.x=cr.from[0]+(cr.hx-cr.from[0])*e;cr.y=cr.from[1]+(cr.hy-cr.from[1])*e+Math.sin(Math.PI*e)*.5;cr.z=cr.from[2]+(cr.hz-cr.from[2])*e;if(cr.t>1){cr.state='hover';cr.t=0}}
  else if(cr.state==='hover'){cr.x+=(cr.hx+Math.sin(S.t*.8)*.45-cr.x)*dt*2;cr.y+=(cr.hy+Math.sin(S.t*3)*.12-cr.y)*dt*3}
  if(cr.state==='hover'&&cr.t>2){cr.state='dive';cr.t=0;cr.from=[cr.x,cr.y,cr.z];cr.target=S.g.x}
  if(cr.state==='dive'){const u=sm(cr.t/1.1);cr.x=cr.from[0]+(cr.target-cr.from[0])*u;cr.y=cr.from[1]+(.3-cr.from[1])*u;cr.z=cr.from[2]+(S.g.z-cr.from[2])*u;
   if(cr.t>=1.1){if(!S.hidden&&Math.abs(S.g.x-cr.target)<.65&&grace<=0){lives--;grace=1.2;if(!lives){menu('over');return}}splash(cr.x,.3,cr.z,5);S.crow=null;S.nextCrow=2}}
  else if(cr.state==='hit'){cr.x+=cr.vx*dt;cr.y+=cr.vy*dt;cr.vy-=dt*6;cr.spin+=dt*9;if(cr.y<0){splash(cr.x,.05,cr.z,6,'dust');S.crow=null;S.nextCrow=2}}
  if(cr.state!=='hit')cr.face=Math.sign(S.g.x-cr.x)||-1}
 if(scope&&scope.r4&&!S.shot&&(scope.linger-=dt)<=0)scope=null;
 for(const i of S.ink){i.x+=i.vx*dt;i.y+=i.vy*dt;i.vy-=dt*(i.kind==='feather'?1.6:3.5);i.vx*=1-dt*1.5;i.t-=dt;i.a+=dt*4}
 S.ink=S.ink.filter(i=>i.t>0&&i.y>-.1);
 hint4()
}
function touchdown(){const S=R4,[px]=pilotPos4();
 S.g=makeChar({id:'me',team:'pilot',x:px,z:S.C.z,face:S.vx>=0?1:-1,...EV.start});S.chars.unshift(S.g);S.phase='landed';S.pt=0;S.heapFrom={x:S.C.x,y:S.C.y,z:S.C.z};S.face=S.vx>=0?1:-1;S.heap={x:px+S.face*.8,z:S.C.z+.12};S.vx=0;S.squat=1;
 S.land=Math.abs(px-S.clear.x)<.85?'soft':'rough';
 if(S.land==='rough'){splash(px,.05,S.C.z,12,'dust');if(grace<=0){lives--;grace=1.2;if(!lives)menu('over')}}else splash(px,.05,S.C.z,5,'dust')}
function emergeCrow(){const S=R4,cv=S.crev;S.crow={state:'emerge',t:0,x:cv.x,y:cv.y,z:cv.z,flap:0,size:.35,big:1.6,hx:cv.x-1.7,hy:cv.y+1.4,hz:cv.z-2.6,face:-1};
 for(const k of S.walkers)if(k.scout){k.state='duck';k.duck=0}}
function ridgeInSight(S){
 if(!S.aim)return false;
 const target=liveFighters().filter(f=>Math.abs(f.x-S.aim.x)<.85&&Math.abs(f.y0+.3-S.aim.y)<.8)
  .sort((a,b)=>Math.abs(a.x-S.aim.x)-Math.abs(b.x-S.aim.x))[0];
 return !!target&&target.y0>S.g.y0+.1&&target.x>=S.ridge.x0&&target.x<=S.ridge.x1
}
function rifle4(){const S=R4;if(mode!=='play'||!S||!S.g||S.g.down||!S.rifle.got||S.beat==='pickup'||S.g.chute)return;const me=S.g;if(me.hang){fireFromRescue(me);return} // only the reload limits shots; none while hanging or under the parachute
 if(S.sight)fireSight4();else fireWide4(); // O / Tirer always fires: through the open sight, or from the wide view at the nearest fighter
 rocketLabel();hint4()}
// M / Viser opens the sight (the lens for the mountains, the marker on the road) and closes it again; it never fires
function toggleAim4(){const S=R4;if(mode!=='play'||!S||S.phase!=='ground'||!S.g||S.g.down||S.g.hang||S.g.chute||!S.rifle.got||S.beat==='pickup')return;
 if(S.sight)closeSight4();else openSight4();rocketLabel();hint4()}
function muzzle4(){const S=R4;return [S.g.x+S.face*.42,.42,S.g.z]}

// ---------- drawing ----------
function draw4(){c.lineJoin=c.lineCap='round';if(R4.ev&&R4.g){const E=R4.ev,me=R4.g,gb=get('#grab4'),nb=get('#nade4'),resc=E.rescue?.state==='hover',bird=E.bird?.gem&&E.bird.state==='swoop'&&!me.diamond,t1=resc?'S’accrocher':'Saisir',t2='Grenade ×'+(me.nades||0);
 const ab=get('#aim4'),at=R4.sight==='road'?'Baisser':'Viser',aoff=!!(me.hang||me.chute||me.down||!R4.rifle.got);if(ab.textContent!==at)ab.textContent=at;if(ab.disabled!==aoff)ab.disabled=aoff;canvas.classList.toggle('grabok',!!(mode==='play'&&!R4.sight&&!me.hang&&!me.chute&&(resc||bird)));canvas.classList.toggle('grabnow',birdReach4()||rescueReach4());if(gb.textContent!==t1)gb.textContent=t1;if(nb.textContent!==t2)nb.textContent=t2}
const L=lensOpen4()||(mode==='play'&&!!scope?.r4);canvas.classList.toggle('lens',L);canvas.classList.toggle('scoped',L);
 c.save();if(R4.shake&&!reduced.matches)c.translate(Math.sin(time*90)*2.5*R4.shake/.14,Math.cos(time*80)*2*R4.shake/.14);if(L)lens4();else scene4();c.restore()}
// sharper sniper camera: at 2.6× zoom every ink line would grow 2.6× thick and blur the target; thin them back to ~1.4×
const lwDesc=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'lineWidth');
function thinInk(k,draw){Object.defineProperty(c,'lineWidth',{configurable:true,get(){return lwDesc.get.call(c)*k},set(v){lwDesc.set.call(c,v/k)}});const lw=c.lineWidth;c.lineWidth=lw;
 try{draw()}finally{delete c.lineWidth}}
function lens4(){const S=R4,cx=w/2,cy=h/2,r=Math.min(w,h)*.43,t=S.aim?P4(S.aim.x,S.aim.y,S.aim.z):[cx,cy];
 c.save();c.fillStyle='#101010';c.fillRect(0,0,w,h);c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.clip();c.fillStyle='white';c.fillRect(0,0,w,h);
 c.translate(cx,cy);c.scale(2.6,2.6);c.translate(-t[0],-t[1]);thinInk(1.9,scene4);c.restore();
 c.save();c.translate(cx,cy);c.strokeStyle='#29824b';c.lineWidth=1.5; // same reticle as the rocket scope
 for(let i=0;i<4;i++){line([[9,0],[r,0]]);for(let j=1;j<6;j++){const k=r*j/7;line([[k,-3],[k,3]])}c.rotate(Math.PI/2)}
 c.fillStyle='#d52e37';c.beginPath();c.arc(0,0,3,0,Math.PI*2);c.fill();c.restore();if(R4.g)lensHud4()}
function scene4(){const S=R4;
 clouds4();peaks4();cliff4();ground4();
 const items=[];
 if(S.ridge)items.push([S.ridge.z,drawRidge]);
 for(const b of S.boulders)items.push([b.z,()=>{boulder4(b);drawMarks(b)}]);
 for(const f of S.chars||[])if(f!==S.g)items.push([f.z-.02,()=>drawFighter(f)]);
 for(const b of S.bolts||[])items.push([b.z-.03,()=>drawBolt(b)]);
 for(const k of S.walkers)items.push([k.z-.01,()=>{const [sx,sy,kk]=P4(k.x,0,k.z);fig(sx,sy,kk/UNIT,{ph:k.ph,moving:k.moving,face:k.dir,kind:k.kind,duck:k.duck,wave:k.wave})}]);
 if(!S.rifle.got)items.push([S.rifle.z,rifleOnGround]);
 if(S.heap&&S.fold>=1)items.push([S.heap.z,heap4]);
 items.push([pilotPos4()[2]-.02,pilot4]);
 for(const k of S.crows)if(k.x!==undefined&&k.y>-1)items.push([k.z,()=>crow4(k)]);
 if(S.crow)items.push([S.crow.z,()=>crow4(S.crow)]);
 for(const g of S.gfx||[])items.push([g.z-.04,()=>drawGfx(g)]);
 for(const n of S.nades||[])items.push([nadePos(n)[2]-.05,()=>drawNade(n)]);
 for(const n of S.nades||[])drawNadeMark(n); // landing marks lie on the ground, under everyone
 if(S.ev&&S.g){if(S.ev.bird)items.push([S.ev.bird.z-.03,drawBird4]);if(S.ev.rescue)items.push([S.ev.rescue.ch.z-.04,drawRescue4]);if(S.ev.carpet)items.push([S.ev.carpet.z,drawCarpet4]);items.push([S.clear.z-.06,drawParcels4])}
 items.sort((a,b)=>b[0]-a[0]).forEach(i=>i[1]());
 if(S.g){const [a,b,k]=P4(S.exit,0,S.g.z);c.strokeStyle='#171717';c.fillStyle='white';c.lineWidth=2;line([[a,b],[a,b-k*.95],[a+k*.55,b-k*.85],[a,b-k*.68]]);c.fillStyle='#171717';c.font='bold 13px monospace';c.fillText('COL',a+3,b-k)}
 if(S.crow?.state==='dive'){const [a,b,k]=P4(S.crow.target,.02,S.g.z);c.save();c.globalAlpha=.35;c.fillStyle='#171717';c.beginPath();c.ellipse(a,b,k*.3,k*.05,0,0,7);c.fill();c.restore()}
 ink4();if(armed&&S.aim&&S.sight==='road')roadMarker4();if(S.ev&&S.g){drawChute4();drawGem4();drawPops4()}}
function clouds4(){c.strokeStyle='#979797';c.lineWidth=1;for(let i=0;i<9;i++){const [a,b,k]=P4(R4.clear.x-30+i*8+((time*.25+i*3)%8),7+i%3*1.6,38+i*3),s=k*.9;
 c.beginPath();c.moveTo(a-s*2,b);c.bezierCurveTo(a-s*3,b-s,a-s,b-2*s,a,b-s);c.bezierCurveTo(a+s,b-3*s,a+2*s,b-s,a+3*s,b);c.closePath();c.stroke()}}
function peaks4(){for(const p of R4.peaks){const L=P4(p.x-p.hgt*.9,0,p.z+2),A=P4(p.x,p.hgt,p.z),R=P4(p.x+p.hgt*.8,0,p.z+2);
 c.fillStyle='white';c.strokeStyle=p.z>85?'#b9b9b9':'#8c8c8c';c.lineWidth=1.2;c.beginPath();c.moveTo(L[0],L[1]);c.lineTo(A[0],A[1]);c.lineTo(R[0],R[1]);c.closePath();c.fill();
 line([L,A,R]);line([A,P4(p.x+p.hgt*.22,p.hgt*.45,p.z-1)])}}
function cliff4(){const {x,z}=R4.crev,pts=[[-2,0],[-1.6,2.8],[-.9,4.2],[.3,4.6],[1.4,3.7],[2,1.3],[2.3,0]].map(([a,b])=>P4(x+a,b,z+(b?0:.5)));
 c.fillStyle='white';c.strokeStyle='#2b2b2b';c.lineWidth=1.6;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.fill();c.stroke();
 c.strokeStyle='#9a9a9a';c.lineWidth=1;for(const [a,b,d] of [[-1.3,1.2,.6],[-.6,3.4,.5],[1.1,2.4,.6],[1.6,.8,.4]])line([P4(x+a,b,z),P4(x+a+d,b-.35,z)]);
 // the cave is a crack (chq) split down the cliff: a dark zigzag fissure, widest where the bird slips out
 const yy=[.12,.45,.8,1.1,1.45,1.8,2.15,2.5,2.85,3.2,3.5],off=[.02,-.06,.05,-.04,0,.06,-.03,.05,-.02,.03,0],half=[.01,.05,.1,.17,.24,.19,.12,.08,.05,.025,0];
 const L=yy.map((y,i)=>P4(x+off[i]-half[i],y,z-.01)),R=yy.map((y,i)=>P4(x+off[i]+half[i]+.02,y,z-.01)).reverse();
 c.fillStyle='#151515';c.beginPath();[...L,...R].forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();
 c.strokeStyle='#2b2b2b';c.lineWidth=1.4;for(const [y0,dx,dy] of [[.8,-.35,.25],[1.8,.4,.3],[2.6,-.3,-.2],[1.3,.3,-.25]]){const i=yy.findIndex(v=>v>=y0);line([P4(x+off[i]+(dx<0?-half[i]:half[i]),y0,z-.01),P4(x+off[i]+dx,y0+dy,z-.01)])} // hairline cracks
 const E=R4.ev,b=E?.bird;if(E&&!R4.g?.diamond&&!E.gem&&!b){const [gx,gy]=P4(x+.02,1.42,z-.02),k=P4(x,1.42,z)[2],r=Math.max(2.5,k*.05);
  c.fillStyle='white';c.beginPath();c.moveTo(gx,gy-r);c.lineTo(gx+r*.8,gy);c.lineTo(gx,gy+r);c.lineTo(gx-r*.8,gy);c.closePath();c.fill();
  if(Math.sin(time*6)>.6){c.strokeStyle='white';c.lineWidth=1;line([[gx-r*1.8,gy],[gx+r*1.8,gy]]);line([[gx,gy-r*1.8],[gx,gy+r*1.8]])}} // the diamond glints inside the crack until the bird takes it out
 c.lineWidth=1.6}
function ground4(){const S=R4;c.strokeStyle='#a3a3a3';c.lineWidth=1;
 for(const z of [6.2,11,17,26])line([P4(S.cam.x-40,0,z),P4(S.cam.x+40,0,z)].map(p=>[p[0],p[1]+Math.sin(z)*2]));
 for(let z=5;z<34;z+=1.3){const step=.9+z*.09;for(let X=Math.floor((S.cam.x-12-z*.5)/step)*step;X<S.cam.x+12+z*.5;X+=step){
  const j=Math.sin(X*12.9898+z*78.233)*43758.5453%1,[a,b,k]=P4(X+j*.6,0,z+j*.4),s=clamp(k*.05,1.5,5);if(a<-10||a>w+10)continue;line([[a-s*.6,b],[a-s*.2,b-s]]);line([[a+s*.1,b],[a+s*.5,b-s*.8]])}}
 if(S.phase!=='ground'){const fade=S.phase==='landed'?1-S.fold:1;if(fade>0){ // the clearing: a dashed ring on the valley floor
  c.save();c.globalAlpha=fade;c.strokeStyle='#171717';c.lineWidth=1.4;c.setLineDash([5,6]);c.beginPath();
  for(let i=0;i<=32;i++){const q=i/32*Math.PI*2,[a,b]=P4(S.clear.x+Math.cos(q)*.95,0,S.clear.z+Math.sin(q)*.55);i?c.lineTo(a,b):c.moveTo(a,b)}c.stroke();c.restore()}}}
function boulder4(b){const pts=[],y0=b.y0||0;for(let i=0;i<=7;i++){const q=Math.PI-i*Math.PI/7,r=b.r*(b.cover?1:1+.16*Math.sin(b.seed+i*2.1));pts.push(P4(b.x+Math.cos(q)*r*(b.cover?1.2:1.25),y0+Math.sin(q)*r*(b.cover?.9:.95),b.z))} // cover rocks are drawn to the size the rules use
 const k=P4(b.x,0,b.z)[2];c.fillStyle='white';c.strokeStyle='#171717';c.lineWidth=clamp(k*.025,.8,3);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.stroke();
 c.lineWidth*=.6;line([pts[2],P4(b.x+b.r*.1,y0+b.r*.3,b.z)]);line([pts[5],P4(b.x+b.r*.35,y0+b.r*.45,b.z)])}
// a figure in the same sprite units as the pilot (feet at 0, ~50 tall): walkers, and the pilot once he lands
function fig(sx,sy,s,o){c.save();c.translate(sx+(o.jolt?Math.sin(time*70)*2:0),sy);c.scale(s,s);if(o.fall)c.rotate(-(o.face||1)*o.fall*1.45);c.strokeStyle='#171717';c.fillStyle='white';c.lineWidth=clamp(2.6,.8/s,9);
 const F=o.face||1,sq=o.squat||0,du=o.duck||0,low=Math.max(sq,du),sw=Math.sin(o.ph||0)*(o.moving?.55:.06);
 const hip=-16+low*8,sh=-37+low*11+du*6,hx=F*du*7,hy=-44+low*11+du*8+(o.lean||0)*4;
 for(const g of [sw,-sw]){const kn=[Math.sin(g)*7+F*low*6,hip+9-low*3];line([[0,hip],kn,[Math.sin(g)*13+F*low*2,0]])}
 line([[0,hip],[hx*.7+F*(o.lean||0)*6,sh]]);
 if(o.pack){c.save();c.translate(hx*.7-F*4,sh+1);c.scale(F,1);line([[-1,0],[-11,0],[-11,12],[-1,12],[-1,0]]);for(let i=0;i<3;i++)line([[-8+i*3,3],[-8+i*3,8]]);line([[-6,0],[-6,-7]]);line([[-14,-9],[-6,-7],[3,-10]]);c.restore()}
 const S0=[hx*.7,sh+2];
 if(o.hang){line([S0,[0,-57]]);drawFreeHandGun(S0[0],S0[1],F)}
 else if(o.reach){line([S0,[S0[0]-4,S0[1]-21]]);line([S0,[S0[0]+4,S0[1]-21]])} // both arms up: reaching, or holding on
 else if(o.rifle){const ang=o.aim??0.12;c.save();c.translate(S0[0]+F*2,S0[1]+5);c.scale(F,1);c.rotate(-ang);line([[-8,1],[24,0]]);line([[-12,3],[-4,1],[-4,5],[-13,6],[-12,3]]);line([[9,0],[9,3]]);c.restore();
  line([S0,[S0[0]+F*6,S0[1]+8]]);line([S0,[S0[0]+F*13,S0[1]+5-ang*10]])}
 else if(o.lob){line([S0,[S0[0]-F*9,S0[1]-12]]);c.fillStyle='#121212';oval(S0[0]-F*10,S0[1]-14,3.4,3.4);c.fillStyle='white';line([S0,[S0[0]+F*8,S0[1]+10]])} // arm back with the ink grenade
 else if(du>.3){line([S0,[hx-5,hy-6]]);line([S0,[hx+5,hy-7]])}
 else if(o.wave){line([S0,[S0[0]-F*5,S0[1]+13]]);line([S0,[S0[0]+F*9+Math.sin(o.wave*14)*3,S0[1]-12]])}
 else if(o.punch){line([S0,[S0[0]+F*19,S0[1]+1]]);oval(S0[0]+F*21,S0[1]+1,3,3);line([S0,[S0[0]-F*5,S0[1]+12]])}
 else{line([S0,[S0[0]+sw*-9,S0[1]+14]]);line([S0,[S0[0]+sw*9,S0[1]+14]]);if(o.kind==='stick')line([[S0[0]+sw*9+F*1,S0[1]+14],[S0[0]+sw*9+F*5,0]])}
 if(o.kind==='bag')oval(hx*.7-F*6,sh+7,5,6);
 oval(hx,hy,6,6.6);
 if(o.band){line([[hx-6,hy-2],[hx+6,hy-3]]);const t=Math.sin(time*9)*2;line([[hx-F*6,hy-2],[hx-F*15,hy-4+t],[hx-F*19,hy-1+t]]);line([[hx-F*6,hy-2],[hx-F*13,hy+2-t]])} // fighters: a headband whose tails flutter
 if(o.kind==='cap'){c.beginPath();c.arc(hx,hy-3,6.5,Math.PI,0);c.fill();c.stroke();line([[hx,hy-9.5],[hx,hy-12]])} // the carpet rider's round cap
 if(o.kind==='hat'){line([[hx-9,hy-4],[hx+9,hy-4]]);line([[hx-5,hy-4],[hx-4,hy-10],[hx+4,hy-10],[hx+5,hy-4]])}
 c.restore()}
function pilot4(){const S=R4;
 if(S.g?.hang&&S.ev?.rescue){const r=S.ev.rescue,ch=r.ch,[hx,hy,k]=P4(ch.x,ch.y0,ch.z);c.save();c.translate(hx,hy);c.rotate(-r.th);fig(0,k*.57,k/UNIT,{face:S.g.face,hang:1,pack:1,moving:false,jolt:S.g.hitT>0});c.restore(); // both hands on his ankles
  if(S.g.diamond)drawDiamond4(S.g.x-.14,S.g.y0+.3,S.g.z,.045);return}
 if(S.g){const [sx,sy,k]=P4(S.g.x,0,S.g.z),blink=grace>0&&Math.floor(time*10)%2===0;
  if(S.fold<1)canopy4(); // still folding beside him
  if(!blink)fig(sx,sy,k/UNIT,{ph:S.walk,moving:Math.abs(S.vx)>.05,face:S.face,duck:S.g.crouch?1:0,jolt:S.g.hitT>0,squat:S.squat*(S.land==='rough'?1:.8),lean:S.land==='rough'?S.squat:0,pack:1,lob:S.g.lobT>0,reach:S.g.reachT>0&&!S.g.crouch,
   rifle:S.rifle.got&&S.beat!=='pickup'&&!(S.g.lobT>0),aim:armed&&S.aim?clamp(Math.atan2(S.aim.y-.42,Math.abs(S.aim.x-S.g.x)+.01)*.6,-.2,.7):.12,punch:attack>0});
  return}
 const [px,py,pz]=pilotPos4(),[sx,sy,k]=P4(px,py,pz),s=k/UNIT;
 if(!S.C){c.strokeStyle='#141414';pilot(sx,sy+3*Math.sin(time*3)*s/shipScale,s);return}
 canopy4()}
function canopy4(){const S=R4;
 if(S.g){ // folding: the canopy sinks, deflates and drifts to his side
  const q=S.fold,F=S.heapFrom,H=S.heap,cx=F.x+(H.x-F.x)*q,cy=F.y+(.3-F.y)*q,cz=F.z+(H.z-F.z)*q,[a,b,k]=P4(cx,cy,cz),W=.95*k*(1-.3*q),Hh=.55*k*(1-q)+.12*k;
  dome(a,b,W,Hh,(H.x>F.x?1:-1)*q*.5,q);
  const [gx,gy,gk]=P4(S.g.x,.42,S.g.z);c.strokeStyle='#4a4a4a';c.lineWidth=1;for(const d of [-1,-.4,.4,1])quadLine([a+d*W,b],[gx,gy],.35+q*.4,gk);return}
 const [cx,cy,k]=P4(S.C.x,S.C.y,S.C.z),s=k/UNIT,op=S.open,W=.95*k*Math.pow(op,1.4),Hh=.55*k*op;
 const O=[cx-Math.sin(S.th)*CORD*k,cy+Math.cos(S.th)*CORD*k],rot=([u,v])=>[O[0]+(u*Math.cos(S.th)-v*Math.sin(S.th))*s,O[1]+(u*Math.sin(S.th)+v*Math.cos(S.th))*s];
 const hl=rot([-34,-45]),hr=rot([32,-47]);
 c.strokeStyle='#3a3a3a';c.lineWidth=clamp(1.1*s/shipScale,.6,1.2);for(const [d,to] of [[-1,hl],[-.45,hl],[.45,hr],[1,hr]])quadLine([cx+d*W,cy],to,S.sag,k); // cords: slack, then tight
 if(W>2)dome(cx,cy,W,Hh,-S.th*.25,0);
 c.save();c.translate(cx,cy);c.rotate(S.th);c.strokeStyle='#141414';pilot(0,CORD*k,s);c.restore()}
function quadLine(p,q,sag,k){const m=[(p[0]+q[0])/2+sag*k*.18,(p[1]+q[1])/2+sag*k*.3];c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(m[0],m[1],q[0],q[1]);c.stroke()}
function dome(cx,cy,W,Hh,tilt,droop){c.save();c.translate(cx,cy);c.rotate(tilt);c.fillStyle='white';c.strokeStyle='#171717';c.lineWidth=clamp(W*.035,1,2.6);
 c.beginPath();c.moveTo(-W,droop*Hh*.6);c.bezierCurveTo(-W,-Hh*1.3,W,-Hh*1.3,W,droop*Hh*.6);
 for(let i=5;i>0;i--){const x0=-W+2*W*i/5,x1=-W+2*W*(i-1)/5;c.quadraticCurveTo((x0+x1)/2,-Hh*.2,x1,i===1?droop*Hh*.6:0)}
 c.closePath();c.fill();c.stroke();c.lineWidth*=.55;for(const d of [-.6,-.2,.2,.6]){c.beginPath();c.moveTo(0,-Hh*.98);c.quadraticCurveTo(d*W*.7,-Hh*.75,d*W,0);c.stroke()}
 c.restore()}
function heap4(){const S=R4,[a,b,k]=P4(S.heap.x,0,S.heap.z),W=.66*k;c.fillStyle='white';c.strokeStyle='#171717';c.lineWidth=clamp(k*.03,1,2.4);
 c.beginPath();c.moveTo(a-W,b);c.quadraticCurveTo(a-W*.8,b-W*.32,a-W*.35,b-W*.22);c.quadraticCurveTo(a-W*.05,b-W*.45,a+W*.3,b-W*.25);c.quadraticCurveTo(a+W*.75,b-W*.3,a+W,b);c.closePath();c.fill();c.stroke();
 c.lineWidth*=.5;line([[a-W*.4,b-W*.18],[a-W*.2,b-2]]);line([[a+W*.25,b-W*.22],[a+W*.05,b-2]]);
 const [gx,gy]=P4(S.g?S.g.x:S.heap.x,0,S.heap.z-.05),end=Math.abs(S.g.x-S.heap.x)<.9?P4(S.g.x,.42,S.g.z):[a+(gx>a?1:-1)*W*1.4,b+2];
 c.strokeStyle='#4a4a4a';c.lineWidth=1;for(const d of [-.3,.1,.4])quadLine([a+d*W,b-W*.15],end,.6,k*.4)}
function crow4(o){const [a,b,k]=P4(o.x,o.y,o.z),s=k*(o.size??1)*(o.big||1),F=o.face||1,fl=Math.sin(o.flap)*(o.state==='emerge'?.25:1);
 if(s<1.5)return;c.save();c.translate(a,b);if(o.spin)c.rotate(o.spin);c.fillStyle=c.strokeStyle='#121212';c.lineWidth=Math.max(1,s*.012);
 c.beginPath();c.moveTo(-.32*s,-fl*.2*s);c.quadraticCurveTo(-.16*s,.04*s-fl*.06*s,-.04*s,0);c.lineTo(.04*s,0);c.quadraticCurveTo(.16*s,.04*s-fl*.06*s,.32*s,-fl*.2*s);c.quadraticCurveTo(.12*s,-.02*s,0,-.03*s);c.quadraticCurveTo(-.12*s,-.02*s,-.32*s,-fl*.2*s);c.fill();
 c.beginPath();c.ellipse(0,.01*s,.12*s,.05*s,F*.1,0,Math.PI*2);c.fill();c.beginPath();c.arc(F*.11*s,-.03*s,.045*s,0,Math.PI*2);c.fill();
 c.beginPath();c.moveTo(F*.15*s,-.04*s);c.lineTo(F*.23*s,-.02*s);c.lineTo(F*.15*s,-.01*s);c.fill();
 c.beginPath();c.moveTo(-F*.1*s,.01*s);c.lineTo(-F*.2*s,.05*s);c.lineTo(-F*.19*s,-.01*s);c.fill();
 c.fillStyle='white';c.beginPath();c.arc(F*.12*s,-.04*s,Math.max(.8,.011*s),0,Math.PI*2);c.fill();c.restore()}
function rifleOnGround(){const S=R4,[a,b,k]=P4(S.rifle.x,.03,S.rifle.z),s=k/UNIT;c.save();c.translate(a,b);c.scale(s,s);c.strokeStyle='#171717';c.fillStyle='white';c.lineWidth=2.4;
 line([[-10,-3],[26,-4]]);line([[-26,0],[-10,-5],[-10,0],[-27,3],[-26,0]]);line([[8,-4],[8,-1]]);
 const p=1+.35*Math.sin(time*6);c.lineWidth=1.6;for(const d of [-1,0,1])line([[d*7*p,-12*p],[d*10*p,-18*p]]);c.restore()}
function shot4(){const S=R4,s=S.shot,[a,b,k]=P4(s.x,s.y,s.z);c.strokeStyle='#a0a0a0';c.lineWidth=1;line(s.trail.map(p=>P4(...p)));
 c.fillStyle='#121212';c.beginPath();c.arc(a,b,clamp(k*.04,1.5,7),0,Math.PI*2);c.fill()}
function aim4(){const [a,b]=P4(R4.aim.x,R4.aim.y,R4.aim.z);c.strokeStyle='#171717';c.lineWidth=1.5;c.beginPath();c.arc(a,b,8,0,Math.PI*2);c.stroke();line([[a-14,b],[a-5,b]]);line([[a+5,b],[a+14,b]]);line([[a,b-14],[a,b-5]]);line([[a,b+5],[a,b+14]])}
function ink4(){for(const i of R4.ink){const [a,b,k]=P4(i.x,i.y,i.z),s=clamp(k*.06,2,9);
 if(i.kind==='dust'){c.strokeStyle='#8a8a8a';c.lineWidth=1;line([[a,b],[a+Math.cos(i.a)*s,b-Math.abs(Math.sin(i.a))*s]])}
 else if(i.kind==='drop'){c.fillStyle='#121212';c.beginPath();c.arc(a,b,s*.28,0,Math.PI*2);c.fill()}
 else{c.strokeStyle='#121212';c.lineWidth=1.4;c.beginPath();c.moveTo(a-Math.cos(i.a)*s,b-Math.sin(i.a)*s);c.quadraticCurveTo(a+s*.3,b-s*.3,a+Math.cos(i.a)*s,b+Math.sin(i.a)*s);c.stroke()}}}

// the Abri / Debout control lives in round4-arms.js

