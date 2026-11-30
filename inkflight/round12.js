// Round 12 « La Tour penchée » — Pisa, Piazza dei Miracoli. Two teams of rotor pilots, five against five (or two against
// two with ?r12team=2), fight in rounds around the Leaning Tower, Counter-Strike style. Les Voleurs must take one of the
// seven bronze bells from the belfry and fly it back to the Porta; Les Gardiens must stop them. No respawn in a round;
// every pilot is the Inkflight pilot and fires Inkflight's rockets from its engine; the kind of rocket is bought with florins. The tower leans: on its galleries you
// slide toward the low side, and the bell is heavy to carry.
// As in Rounds 10–11, every player — you or a bot — is the same record driven only by its inputs
// {mx,mz,up,down,yaw,pitch,fire,grab,buy}: a network player can later replace any bot without touching the rules.
// World in metres: x east, y up, z north; the tower stands at the origin and leans toward +x.
let R12=null;
const TW12={R:7.5,G:1.8,H:56,lean:.094,levels:[0,11,17.5,24,30.5,37,43.5,50],belfryR:5.2,bellY:52.5};
// Every pilot is the Inkflight pilot: the cabin, its rotor, and the launch tube on the side of the engine. All fire leaves
// that tube as Inkflight's ink rockets; what you buy is the kind of rocket the engine loads.
const W12={pistola:{name:'Roquette légère',dmg:24,cd:.28,mag:8,rel:1.6,spread:.025,speed:55,price:0},
 balestra:{name:'Salve',dmg:28,cd:.5,mag:3,rel:1.4,spread:.05,speed:50,price:650,burst:3},
 archibugio:{name:'Roquette lourde',dmg:90,cd:.3,mag:1,rel:2.1,spread:.006,speed:42,price:1250,blast:2.4},
 fumogeno:{name:'Fumée',price:300}};
const MAP12={porta:{x:62,z:-48},spawnV:{x:58,z:-40},duomo:{x:-46,z:6,w:28,d:22,h:22},batt:{x:-92,z:4,r:10,h:28},half:{x:95,z:70}};
const NAMES12=[['Toi','Marco','Giulia','Luca','Sofia'],['Lorenzo','Chiara','Matteo','Elena','Paolo']];

function towerX12(y){return clamp(y,0,TW12.H)*Math.tan(TW12.lean)}
function coreR12(y){return y>TW12.levels[7]?TW12.belfryR:TW12.R}
function insideCore12(x,y,z,pad=0){if(y<0||y>TW12.H)return false;return Math.hypot(x-towerX12(y),z)<coreR12(y)+pad}
function bellPos12(){const y=TW12.bellY;return {x:towerX12(y)+TW12.belfryR+.9,y:y-.6,z:0}}
function inDuomo12(x,y,z,pad=0){const D=MAP12.duomo;return Math.abs(x-D.x)<D.w/2+pad&&Math.abs(z-D.z)<D.d/2+pad&&y<D.h+pad}
function inBatt12(x,y,z,pad=0){const B=MAP12.batt;return y<B.h+pad&&Math.hypot(x-B.x,z-B.z)<B.r+pad-Math.max(0,y-B.h*.6)*.5}
function solid12(x,y,z,pad=0){return insideCore12(x,y,z,pad)||inDuomo12(x,y,z,pad)||inBatt12(x,y,z,pad)||y<0}
// line of sight in 1 m steps; smoke clouds block sight (not bolts)
function sight12(a,b,smoke=true){const d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),n=Math.ceil(d);for(let i=1;i<n;i++){const u=i/n,x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u,z=a.z+(b.z-a.z)*u;
 if(solid12(x,y,z))return false;if(smoke)for(const s of R12.smokes)if(Math.hypot(x-s.x,y-s.y,z-s.z)<s.r)return false}return true}

// ---------- the match ----------
function startRound12(){
 round=12;roundSelect.value='12';R4=null;keys.clear();drag=null;if(get('#buy12'))get('#buy12').textContent='Acheter';if(get('#grab12'))get('#grab12').textContent='Saisir';
 const q=new URLSearchParams(location.search),n=clamp(Number(q.get('r12team'))||5,1,5),side=q.get('r12side')==='gardien'?0:1,seed=Number(q.get('seed'))||7;
 R12={autoplay:q.has('r12auto'),t:0,seed,rng:rng10(seed),n,side,round:0,score:[0,0],first:Number(q.get('r12rounds'))||5,players:[],bolts:[],smokes:[],blood:[],fx:[],feed:[],log:[],keys:new Set(),look:{dx:0,dy:0},touch:{},bell:null,phase:'buy',clock:0,banner:null,over:false};
 for(const team of [0,1])for(let i=0;i<n;i++){const me=team===side&&i===0;R12.players.push({id:R12.players.length,name:me?'Toi':NAMES12[team][i===0?(side===team?1:0):i],team,bot:!me,money:800,kills:0,deaths:0,
  ai:{skill:.55+R12.rng()*.4,react:.35+R12.rng()*.35,role:i,goal:null,seen:0,err:.25,think:0,strafe:R12.rng()<.5?-1:1}})}
 // make sure the names in each team are distinct
 for(const team of [0,1]){const used=new Set();for(const p of R12.players.filter(p=>p.team===team)){let k=0;while(used.has(p.name)&&k<6)p.name=NAMES12[team][k++];used.add(p.name)}}
 canvas.classList.remove('shore','lagoon','r5','r5intro','r5play','r5horse','race10');canvas.classList.add('tower12');
 get('#hint').textContent=mobile?'Gauche : voler · droite : viser · Tirer · Monter / Descendre · Saisir · Acheter':'ZQSD : voler · Espace / Maj : monter / descendre · souris : viser (clic) · clic ou J : roquette · R : recharger · F : cloche · 1-4 : acheter';
 newRound12();log12('match',{n,side});
}
function log12(kind,o={}){if(R12)R12.log.push({t:+R12.t.toFixed(2),kind,...o})}
function me12(){return R12.players.find(p=>!p.bot)}
function newRound12(){
 const S=R12;S.round++;S.phase='buy';S.clock=7;S.bolts=[];S.smokes=[];S.fx=[];S.bell={state:'home',...bellPos12(),carrier:null,prog:0,ret:0};S.banner={t:0,text:'Manche '+S.round+' · achats'};
 let ig=0,iv=0;
 for(const p of S.players){const g=p.team===0,k=g?ig++:iv++,a=k*1.2+(g?0:.3);
  Object.assign(p,{alive:true,hp:100,vx:0,vy:0,vz:0,stand:0,cd:0,reload:0,grab:0,carry:false,wob:0,hurt:0,flash:0,
   input:{mx:0,mz:0,up:0,down:0,fire:false,grab:false},weapon:p.weapon&&p.alive!==false?p.weapon:'pistola',smoke:p.smoke||0});
  if(g){const lv=[1,7,4,2,7][k%5],y=TW12.levels[lv]+1.2,r=TW12.R+TW12.G*.6;Object.assign(p,{x:towerX12(y)+Math.cos(a)*r,y,z:Math.sin(a)*r,yaw:a+Math.PI/2,pitch:0})}
  else Object.assign(p,{x:MAP12.spawnV.x+k*2.5,y:3,z:MAP12.spawnV.z+k*1.5,yaw:Math.atan2(-MAP12.spawnV.x,-MAP12.spawnV.z),pitch:.2});
  p.ammo=W12[p.weapon].mag;p.ai.goal=null;p.ai.target=null;p.ai.seen=0}
 log12('round',{n:S.round});
}
function buy12(p,item){
 const S=R12;if(S.phase!=='buy'||!p.alive)return false;const w=W12[item];if(!w||p.money<w.price)return false;
 if(item==='fumogeno'){if(p.smoke>=2)return false;p.smoke++}else{if(p.weapon===item)return false;p.weapon=item;p.ammo=w.mag;p.reload=0}
 p.money-=w.price;log12('buy',{who:p.name,item});if(!p.bot)snd12(.05,1800,.15);return true}

// ---------- stepping ----------
function step12(dt){
 const S=R12;S.t+=dt;if(S.banner)S.banner.t+=dt;for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<f.d);
 for(const b of S.blood){b.t+=dt;b.vy-=9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<0){b.y=0;b.vx=b.vy=b.vz=0}}S.blood=S.blood.filter(b=>b.t<b.d);
 for(const s of S.smokes){s.t+=dt;s.r=Math.min(6,s.r+dt*3)}S.smokes=S.smokes.filter(s=>s.t<14);S.feed=S.feed.filter(k=>S.t-k.t<6);
 if(S.phase==='end'){S.clock-=dt;if(S.clock<=0){if(S.score[0]>=S.first||S.score[1]>=S.first){if(!S.over){S.over=true;const m=me12(),won=S.score[m.team]>S.score[1-m.team];
   menu(won?'won':'over');get('#note').textContent=(won?'Victoire':'Défaite')+' '+S.score[m.team]+' – '+S.score[1-m.team]+' · '+m.kills+' élimination'+(m.kills>1?'s':'')+' · Tour de Pise'}return}newRound12()}return}
 S.clock-=dt;if(S.phase==='buy'&&S.clock<=0){S.phase='live';S.clock=90;S.banner={t:0,text:'Combat !'};log12('live');tone10([660,990],.08,.25,.12)}
 const m=me12();if(S.autoplay&&m.alive)bot12(m,dt);else playerInput12(m,dt); // ?r12auto lets your rider play itself (tests, demos)
 for(const p of S.players){if(!p.alive)continue;if(p.bot)bot12(p,dt);move12(p,dt);weapons12(p,dt)}
 stepBolts12(dt);bell12(dt);
 if(S.phase==='live'){const alive=t=>S.players.some(p=>p.team===t&&p.alive);
  if(S.bell.state==='escaped')endRound12(1,'La cloche a quitté la place');
  else if(!alive(1))endRound12(0,'Voleurs éliminés');
  else if(!alive(0))endRound12(1,'Gardiens éliminés');
  else if(S.clock<=0)endRound12(0,'Temps écoulé · la tour est gardée')}
}
function endRound12(team,why){const S=R12;S.phase='end';S.clock=4;S.score[team]++;S.banner={t:0,text:(team===0?'Les Gardiens':'Les Voleurs')+' gagnent · '+why,win:team};
 for(const p of S.players)p.money=Math.min(9000,p.money+(p.team===team?3000:1900));log12('roundEnd',{win:team,why,score:S.score.join('-')});
 tone10(team===me12().team?[660,880,1320]:[440,330],.1,.4,.12)}

function playerInput12(m,dt){
 const S=R12,K=S.keys,I=m.input;if(!m.alive){I.mx=I.mz=I.up=I.down=0;I.fire=false;return}
 const T=S.touch;
 I.mz=(K.has('z')||K.has('w')?1:0)-(K.has('s')?1:0)+(T.move?T.move.dy:0);I.mx=(K.has('d')?1:0)-(K.has('q')||K.has('a')?1:0)+(T.move?T.move.dx:0);
 I.up=K.has(' ')||T.up?1:0;I.down=K.has('shift')||K.has('c')||T.down?1:0;
 const ly=(K.has('arrowleft')?-1:0)+(K.has('arrowright')?1:0),lp=(K.has('arrowup')?1:0)-(K.has('arrowdown')?1:0);
 m.yaw+=S.look.dx*.0032+ly*dt*2.2;m.pitch=clamp(m.pitch-S.look.dy*.0032+lp*dt*1.6,-1.1,1.1);S.look.dx=S.look.dy=0;
 I.fire=K.has('j')||!!T.fire||!!S.mouseDown;I.grab=K.has('f')||!!T.grab}
function fwd12(p){return {x:Math.sin(p.yaw)*Math.cos(p.pitch),y:Math.sin(p.pitch),z:Math.cos(p.yaw)*Math.cos(p.pitch)}}
// rotor flight: move relative to where you look, climb and sink; around the tower, standing on a gallery makes you slide
function move12(p,dt){
 const S=R12,I=p.input,frozen=S.phase==='buy',sp=(p.carry?5.2:9)*(frozen?0:1),ux=Math.sin(p.yaw),uz=Math.cos(p.yaw);
 const mx=clamp(I.mx,-1,1),mz=clamp(I.mz,-1,1),wx=(ux*mz+uz*mx)*sp,wz=(uz*mz-ux*mx)*sp,wy=(((I.up?1:0)-(I.down?1:0))*(p.carry?3.5:6.5)-(I.up||I.down?0:.4))*(frozen?0:1);
 p.vx+=(wx-p.vx)*Math.min(1,dt*4);p.vz+=(wz-p.vz)*Math.min(1,dt*4);p.vy+=(wy-p.vy)*Math.min(1,dt*4);
 if(p.stand&&!I.up){p.vx+=4.2*Math.sin(TW12.lean)*dt*12*(mx||mz?.3:1)} // the lean: the floor runs downhill toward +x
 let nx=p.x+p.vx*dt,ny=p.y+p.vy*dt,nz=p.z+p.vz*dt;
 // galleries: an annulus around the core at each level, its floor tilted with the tower
 p.stand=0;for(let k=1;k<8;k++){const L=TW12.levels[k],rin=k===7?TW12.belfryR:TW12.R,d=Math.hypot(nx-towerX12(L),nz);if(d<rin||d>TW12.R+TW12.G)continue;
  const fy=L-(nx-towerX12(L))*Math.tan(TW12.lean)*.0+(-(nx-towerX12(L))*Math.tan(TW12.lean));if(p.y>=fy-.05&&ny<fy+.02&&p.vy<=0){ny=fy;p.vy=0;p.stand=k}}
 if(ny<0){ny=0;p.vy=Math.max(0,p.vy)}if(ny>70)ny=70;
 // solids push you out: the core of the tower, the Duomo, the Baptistery
 if(insideCore12(nx,ny,nz,.45)){const ox=towerX12(ny),a=Math.atan2(nz,nx-ox),r=coreR12(ny)+.46;nx=ox+Math.cos(a)*r;nz=Math.sin(a)*r;p.vx*=.3;p.vz*=.3}
 if(inDuomo12(nx,ny,nz,.4)){if(!inDuomo12(p.x,ny,nz,.4)){nx=p.x;p.vx=0}else if(!inDuomo12(nx,ny,p.z,.4)){nz=p.z;p.vz=0}else{ny=MAP12.duomo.h+.5;p.vy=0}}
 if(inBatt12(nx,ny,nz,.4)){nx=p.x;nz=p.z;p.vx=p.vz=0;if(inBatt12(nx,ny,nz,.4))ny=p.y}
 p.x=clamp(nx,-MAP12.half.x-20,MAP12.half.x);p.y=ny;p.z=clamp(nz,-MAP12.half.z,MAP12.half.z);p.wob=Math.max(0,p.wob-dt);p.hurt=Math.max(0,p.hurt-dt);p.flash=Math.max(0,p.flash-dt)}
function eye12(p){return {x:p.x,y:p.y+.25,z:p.z}}
// firing: rockets out of the engine's tube (spread grows when you move); a salvo fans three of them
function weapons12(p,dt){
 const S=R12,W=W12[p.weapon];p.cd=Math.max(0,p.cd-dt);
 if(p.reload>0){p.reload-=dt;if(p.reload<=0){p.reload=0;p.ammo=W.mag}return}
 if(S.phase!=='live'||!p.input.fire||p.cd>0||p.carry)return;if(p.ammo<=0){p.reload=W.rel;return}
 p.ammo--;p.cd=W.cd;p.flash=.08;if(p.ammo<=0)p.reload=W.rel;
 const f=fwd12(p),mv=Math.hypot(p.vx,p.vz)/9,sp=W.spread*(1+mv*2.5),dir={x:f.x+(S.rng()-.5)*2*sp,y:f.y+(S.rng()-.5)*2*sp,z:f.z+(S.rng()-.5)*2*sp},o=eye12(p);
 if(Math.hypot(o.x-me12().x,o.y-me12().y,o.z-me12().z)<60)snd12(p.weapon==='archibugio'?.22:.1,p.weapon==='archibugio'?240:900,p.bot?.18:.4);
 log12('shot',{who:p.name,w:p.weapon});
 const n=W.burst||1,ux=Math.cos(p.yaw),uz=-Math.sin(p.yaw),tube={x:o.x+ux*.35,y:o.y+.35,z:o.z+uz*.35}; // the tube sits on the right of the cabin
 for(let i=0;i<n;i++){const j=n>1?(i-(n-1)/2)*W.spread*1.4:0,dx=dir.x+ux*j,dz=dir.z+uz*j,L=Math.hypot(dx,dir.y,dz);
  S.bolts.push({x:tube.x,y:tube.y,z:tube.z,vx:dx/L*W.speed+p.vx*.3,vy:dir.y/L*W.speed,vz:dz/L*W.speed+p.vz*.3,own:p.id,t:0,w:p.weapon,trail:[]})}}
// rockets fly straight, leave a dotted ink trail, and burst on what they meet; the heavy one also hurts around it
function stepBolts12(dt){const S=R12;
 for(const b of S.bolts){b.t+=dt;const W=W12[b.w],sh=S.players[b.own],nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,nz=b.z+b.vz*dt;if(Math.floor(b.t*30)!==Math.floor((b.t-dt)*30))b.trail.push([b.x,b.y,b.z]);if(b.trail.length>8)b.trail.shift();
  let hitP=null;for(const q of S.players){if(!q.alive||q.team===sh.team)continue;if(Math.hypot(q.x-nx,q.y-ny,q.z-nz)<.7){hitP=q;break}}
  if(hitP||solid12(nx,ny,nz)){b.dead=true;S.fx.push({kind:'burst',x:nx,y:ny,z:nz,t:0,d:.45,big:!!W.blast});const d={x:b.vx/W.speed,y:b.vy/W.speed,z:b.vz/W.speed};
   if(hitP)hit12(hitP,sh,W.dmg,d);
   if(W.blast)for(const q of S.players){if(!q.alive||q===hitP||q.team===sh.team)continue;const r=Math.hypot(q.x-nx,q.y-ny,q.z-nz);if(r<W.blast)hit12(q,sh,W.dmg*.55*(1-r/W.blast),d)}
   if(Math.hypot(nx-me12().x,ny-me12().y,nz-me12().z)<45)snd12(W.blast?.3:.12,W.blast?140:520,W.blast?.45:.2);continue}
  b.x=nx;b.y=ny;b.z=nz}S.bolts=S.bolts.filter(b=>!b.dead&&b.t<2.6)}
function hit12(q,p,dmg,dir){const S=R12;q.hp-=dmg;q.hurt=.4;q.wob=.5;q.ai.target=q.ai.target||p.id;
 for(let i=0;i<16;i++)S.blood.push({x:q.x,y:q.y,z:q.z,vx:dir.x*3+(S.rng()-.5)*3,vy:S.rng()*3,vz:dir.z*3+(S.rng()-.5)*3,t:0,d:1.5+S.rng()});
 if(!q.bot)snd12(.12,380,.45);if(!p.bot)S.fx.push({kind:'hitmark',t:0,d:.25});log12('hit',{who:q.name,by:p.name,dmg:Math.round(dmg)});
 if(q.hp<=0){q.alive=false;q.deaths++;p.kills++;p.money=Math.min(9000,p.money+300);if(q.carry){q.carry=false;Object.assign(S.bell,{state:'dropped',x:q.x,y:Math.max(.5,q.y),z:q.z,carrier:null,ret:0})}
  S.feed.push({t:S.t,a:p.name,b:q.name,w:W12[p.weapon].name,ta:p.team});log12('kill',{by:p.name,who:q.name,w:p.weapon})}}
// the bell: a Voleur holds F beside it for 2.5 s to unhook it, then carries it (slow, no shooting) to the Porta;
// if the carrier falls it drops where he was; a Gardien who holds F on a dropped bell for 2 s hangs it back
function bell12(dt){
 const S=R12,B=S.bell;if(S.phase!=='live')return;
 if(B.state==='carried'){const c=S.players[B.carrier];B.x=c.x;B.y=c.y-1;B.z=c.z;if(Math.hypot(c.x-MAP12.porta.x,c.z-MAP12.porta.z)<9&&c.y<14){B.state='escaped';log12('escaped',{by:c.name})}return}
 for(const p of S.players){if(!p.alive)continue;const d=Math.hypot(p.x-B.x,p.y-B.y,p.z-B.z),near=d<3.2;
  if(p.team===1&&(B.state==='home'||B.state==='dropped')&&near&&p.input.grab){p.grab+=dt;if(p.grab>=(B.state==='home'?2:.6)){p.grab=0;p.carry=true;B.state='carried';B.carrier=p.id;log12('grabbed',{by:p.name});tone10([523,659],.1,.3,.1)}}
  else if(p.team===0&&B.state==='dropped'&&near&&p.input.grab){B.ret+=dt;if(B.ret>=2){Object.assign(B,{state:'home',...bellPos12(),ret:0});log12('returned',{by:p.name})}}
  else if(p.team===1)p.grab=Math.max(0,p.grab-dt*2)}}

// ---------- bots ----------
function goalAround12(p,g){ // a way around the tower when it stands between you and where you go
 const a=Math.atan2(p.z,p.x-towerX12(p.y)),b=Math.atan2(g.z,g.x-towerX12(g.y));let da=b-a;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
 const step=a+Math.sign(da)*Math.min(Math.abs(da),.9),r=TW12.R+TW12.G+3.5,y=p.y+(g.y-p.y)*.4;return {x:towerX12(y)+Math.cos(step)*r,y,z:Math.sin(step)*r}}
function bot12(p,dt){
 const S=R12,A=p.ai,I=p.input;I.fire=false;I.grab=false;
 if(S.phase==='buy'){if(A.bought!==S.round){A.bought=S.round;if(p.money>=1250+300&&S.rng()<.5)buy12(p,'archibugio');else if(p.money>=650)buy12(p,'balestra');if(p.money>=300&&S.rng()<.4)buy12(p,'fumogeno')}}
 A.think-=dt;
 // eyes: the nearest enemy in sight within reach, after a reaction delay
 const enemies=S.players.filter(q=>q.alive&&q.team!==p.team);let vis=null,vd=1e9;
 for(const q of enemies){const d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z);if(d<85&&d<vd&&sight12(eye12(p),q)){vd=d;vis=q}}
 if(vis){if(A.target!==vis.id){A.target=vis.id;A.seen=0;A.err=.35*(1.2-A.skill)}A.seen+=dt}else{A.seen=0;A.target=null}
 // where to go
 const B=S.bell,mine=p.team,carrier=B.state==='carried'?S.players[B.carrier]:null;let goal;
 // the Voleur nearest to a loose bell goes for it; the others cover him
 const thieves=S.players.filter(q=>q.alive&&q.team===1),grabber=thieves.length?thieves.reduce((a,b)=>Math.hypot(a.x-B.x,a.y-B.y,a.z-B.z)<=Math.hypot(b.x-B.x,b.y-B.y,b.z-B.z)?a:b):null,isGrab=grabber===p;
 if(mine===1){if(p.carry)goal={x:MAP12.porta.x,y:8,z:MAP12.porta.z};else if(B.state==='home'||B.state==='dropped')goal=isGrab?{x:B.x,y:B.y,z:B.z}:{x:B.x+Math.cos(A.role*1.3)*7,y:B.y+1+A.role*.4,z:B.z+Math.sin(A.role*1.3)*7};else goal={x:carrier.x-3+A.role,y:carrier.y+2,z:carrier.z+2*(A.role-2)}}
 else{if(carrier)goal={x:carrier.x,y:carrier.y+1,z:carrier.z};else if(B.state==='dropped')goal={x:B.x,y:B.y+.5,z:B.z};else{const lv=[7,4,2,7,5][A.role%5],a=A.role*1.25+Math.sin(S.t*.15+A.role)*.6,y=TW12.levels[lv]+1.2,r=TW12.R+TW12.G*.6;goal={x:towerX12(y)+Math.cos(a)*r,y,z:Math.sin(a)*r}}}
 if(vis&&!p.carry&&vd<40&&!(mine===1&&B.state!=='carried'&&isGrab&&Math.hypot(p.x-B.x,p.y-B.y,p.z-B.z)<25))goal={x:p.x+Math.cos(S.t+A.role)*2,y:p.y,z:p.z+Math.sin(S.t+A.role)*2}; // hold and fight
 if(!sight12(p,goal,false))goal=goalAround12(p,goal);
 A.goal=goal;
 // steer toward the goal in the frame of where it looks
 const dx=goal.x-p.x,dy=goal.y-p.y,dz=goal.z-p.z,dist=Math.hypot(dx,dz);
 let wantYaw=Math.atan2(dx,dz),wantPitch=Math.atan2(dy,Math.max(1,dist))*.5;
 if(vis&&A.seen>A.react){const e=eye12(p),lt=vd/W12[p.weapon].speed*.8,tx=vis.x+vis.vx*lt-e.x,ty=vis.y+vis.vy*lt-e.y,tz=vis.z+vis.vz*lt-e.z;wantYaw=Math.atan2(tx,tz);wantPitch=Math.atan2(ty,Math.hypot(tx,tz));
  A.err=Math.max(.012,A.err-dt*.35*A.skill);wantYaw+=Math.sin(S.t*7+p.id)*A.err;wantPitch+=Math.cos(S.t*5+p.id)*A.err*.7;
  if(S.phase==='live'&&Math.abs(angDiff12(p.yaw,wantYaw))<.06+A.err&&Math.abs(p.pitch-wantPitch)<.08+A.err)I.fire=true;
  if(p.smoke>0&&p.hp<45&&S.rng()<dt*.6){p.smoke--;S.smokes.push({x:p.x,y:p.y,z:p.z,r:1,t:0});log12('smoke',{who:p.name})}}
 p.yaw+=clamp(angDiff12(p.yaw,wantYaw),-dt*4,dt*4);p.pitch+=clamp(wantPitch-p.pitch,-dt*3,dt*3);
 const cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),fz=(dx*sy+dz*cy),fx=(dx*cy-dz*sy),L=Math.max(1,Math.hypot(fx,fz));
 I.mz=dist>1.5?clamp(fz/L,-1,1):0;I.mx=dist>1.5?clamp(fx/L,-1,1):0;if(vis&&A.seen>A.react){I.mx=A.strafe*.7;if(S.rng()<dt*.5)A.strafe*=-1}
 I.up=dy>.8?1:0;I.down=dy<-.8?1:0;
 if(mine===1&&!p.carry&&(B.state==='home'||B.state==='dropped')&&Math.hypot(p.x-B.x,p.y-B.y,p.z-B.z)<3.2)I.grab=true;
 if(mine===0&&B.state==='dropped'&&Math.hypot(p.x-B.x,p.y-B.y,p.z-B.z)<3.2&&!vis)I.grab=true}
function angDiff12(a,b){let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d}

// ---------- drawing ----------
function cam12(){const S=R12,m=me12();let v=m;if(!m.alive){const alive=S.players.filter(p=>p.alive&&p.team===m.team);if(alive.length)v=alive[Math.floor(S.t/6)%alive.length]}
 const f=fwd12(v),back=5.5,C={x:v.x-f.x*back,y:v.y-f.y*back+1.5,z:v.z-f.z*back,yaw:v.yaw,pitch:v.pitch,who:v};
 if(insideCore12(C.x,C.y,C.z,.3)){const ox=towerX12(C.y),a=Math.atan2(C.z,C.x-ox),r=coreR12(C.y)+.4;C.x=ox+Math.cos(a)*r;C.z=Math.sin(a)*r}
 if(C.y<.3)C.y=.3;const cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch);
 C.f={x:sy*cp,y:sp,z:cy*cp};C.r={x:cy,y:0,z:-sy};C.u={x:-sy*sp,y:cp,z:-cy*sp};C.F=Math.min(w,h)*(w>=h?.95:1.25);R12.cam=C;return C}
function P12(x,y,z){const C=R12.cam,vx=x-C.x,vy=y-C.y,vz=z-C.z,cz=vx*C.f.x+vy*C.f.y+vz*C.f.z;if(cz<.25)return null;const cx=vx*C.r.x+vy*C.r.y+vz*C.r.z,cyy=vx*C.u.x+vy*C.u.y+vz*C.u.z;return [w/2+cx*C.F/cz,h/2-cyy*C.F/cz,C.F/cz,cz]}
function poly12(pts,fill,stroke,lw){const q=pts.map(p=>P12(p[0],p[1],p[2]));if(q.some(v=>!v))return;c.beginPath();q.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke()}}
function draw12(){
 const S=R12,C=cam12();c.fillStyle='white';c.fillRect(0,0,w,h);c.lineJoin=c.lineCap='round';
 // the horizon and the grass of the Campo dei Miracoli in hatched strips
 const hz=P12(C.x+C.f.x*900,0,C.z+C.f.z*900);if(hz){c.strokeStyle='#999';c.lineWidth=1;line([[0,hz[1]],[w,hz[1]]]);c.strokeStyle='#cfcfcf';for(let i=0;i<14;i++){const d=6+i*i*2.2,p=P12(C.x+C.f.x*d,0,C.z+C.f.z*d);if(p)line([[0,p[1]],[w,p[1]]])}}
 const items=[],add=(x,y,z,d)=>{const v=P12(x,y,z);if(v)items.push({d:v[3],f:d})};
 // the city walls and the Porta
 for(let i=-6;i<=6;i++){const x0=i*16,z0=-MAP12.half.z;add(x0+8,3,z0,()=>poly12([[x0,0,z0],[x0+16,0,z0],[x0+16,7,z0],[x0,7,z0]],'#f3f3f3','#555',1.2))}
 add(MAP12.porta.x,4,MAP12.porta.z-4,()=>{const x=MAP12.porta.x,z=MAP12.porta.z-4;poly12([[x-7,0,z],[x+7,0,z],[x+7,12,z],[x-7,12,z]],'#ececec','#222',1.6);poly12([[x-3,0,z-.1],[x+3,0,z-.1],[x+3,7,z-.1],[x-3,7,z-.1]],'#2a2a2a',null);
  const lab=P12(x,13.5,z);if(lab){c.fillStyle='#111';c.textAlign='center';c.font=`bold ${clamp(lab[2]*1.2,9,22)}px Georgia`;c.fillText('PORTA',lab[0],lab[1])}});
 duomo12(add);batt12(add);tower12(add);
 for(const p of S.players)if(p.alive&&p!==C.who||(p===C.who&&p.alive))add(p.x,p.y,p.z,()=>pilot12(p));
 for(const p of S.players)if(!p.alive)add(p.x,Math.max(0,p.y*.0),p.z,()=>fallen12(p));
 const B=S.bell;if(B.state!=='carried'&&B.state!=='escaped')add(B.x,B.y,B.z,()=>bell12draw(B.x,B.y,B.z,1));
 for(const b of S.bolts)add(b.x,b.y,b.z,()=>rocket12(b));
 for(const d of S.blood)add(d.x,d.y,d.z,()=>{const p=P12(d.x,d.y,d.z);if(p){c.fillStyle='#9b0f1b';c.beginPath();c.arc(p[0],p[1],Math.max(1.3,p[2]*.05),0,7);c.fill()}});
 for(const s of S.smokes)add(s.x,s.y,s.z,()=>{const p=P12(s.x,s.y,s.z);if(!p)return;const R=s.r*p[2];c.save();c.globalAlpha=clamp(1-(s.t-10)/4,0,.92);c.fillStyle='#ededed';c.strokeStyle='#b5b5b5';for(let i=0;i<7;i++){const a=i*.9;c.beginPath();c.arc(p[0]+Math.cos(a)*R*.4,p[1]+Math.sin(a)*R*.3,R*.55,0,7);c.fill();c.stroke()}c.restore()});
 items.sort((a,b)=>b.d-a.d).forEach(it=>it.f());
 for(const f of S.fx){if(f.kind==='trace'){const a=P12(f.a.x,f.a.y,f.a.z),b=P12(f.b.x,f.b.y,f.b.z);if(a&&b){c.save();c.globalAlpha=1-f.t/f.d;c.strokeStyle='#333';c.lineWidth=1.2;line([[a[0],a[1]],[b[0],b[1]]]);c.restore()}}
  if(f.kind==='burst'){const p=P12(f.x,f.y,f.z);if(p){const u=f.t/f.d,r=clamp(Math.min(p[2],R12.cam.F/2.2)*(f.big?.5:.22),4,90)*(.4+u);c.save();c.globalAlpha=1-u;c.strokeStyle='#111';c.lineWidth=2;
   for(let i=0;i<10;i++){const a=i*.628;line([[p[0]+Math.cos(a)*r*.4,p[1]+Math.sin(a)*r*.4],[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r]])}if(f.big){c.fillStyle='#e6e6e6';c.beginPath();c.arc(p[0],p[1],r*.45,0,7);c.fill();c.stroke()}c.restore()}} // the ink burst
  if(f.kind==='spark'){const p=P12(f.x,f.y,f.z);if(p){c.strokeStyle='#111';for(let i=0;i<6;i++){const a=i*1.05;line([[p[0],p[1]],[p[0]+Math.cos(a)*6,p[1]+Math.sin(a)*6]])}}}}
 hud12();
}
// the tower: eight bands, each a ring of panels; arcades of columns on the galleries; the belfry and its bells on top
function tower12(add){
 const N=24,T=TW12,C=R12.cam;
 for(let k=0;k<7;k++){const y0=T.levels[k],y1=T.levels[k+1],top=k===6,R0=T.R,R1=top?T.belfryR:T.R;
  for(let i=0;i<N;i++){const a0=i/N*2*Math.PI,a1=(i+1)/N*2*Math.PI,am=(a0+a1)/2,ym=(y0+y1)/2,ox=towerX12(ym),cx=ox+Math.cos(am)*T.R,cz=Math.sin(am)*T.R;
   if((C.x-cx)*Math.cos(am)+(C.z-cz)*Math.sin(am)<0)continue; // only the side that faces you
   add(cx,ym,cz,()=>{const p=(a,y,r)=>[towerX12(y)+Math.cos(a)*r,y,Math.sin(a)*r];
    poly12([p(a0,y0,R0),p(a1,y0,R0),p(a1,y1,R1),p(a0,y1,R1)],'#fbfbfb','#c9c9c9',.8);
    if(k===0){poly12([p(a0+.05,y0+2,R0+.01),p(a1-.05,y0+2,R0+.01),p(a1-.05,y0+6,R0+.01),p(a0+.05,y0+6,R0+.01)],null,'#8a8a8a',1)} // the blind arcade at the foot
    else{const g=T.R+T.G;const b=P12(...p(am,y0,g)),t=P12(...p(am,y1-.8,g));if(b&&t){c.strokeStyle='#333';c.lineWidth=Math.max(1,b[2]*.06);line([[b[0],b[1]],[t[0],t[1]]])} // a column of the gallery
     const l=P12(...p(a0,y1-.8,g)),m=P12(...p(am,y1-.2,g)),r=P12(...p(a1,y1-.8,g));if(l&&m&&r){c.strokeStyle='#555';c.lineWidth=1;c.beginPath();c.moveTo(l[0],l[1]);c.quadraticCurveTo(m[0],m[1]-(l[1]-m[1]),r[0],r[1]);c.stroke()} // its arch
     const f0=P12(...p(a0,y0,g)),f1=P12(...p(a1,y0,g));if(f0&&f1){c.strokeStyle='#444';c.lineWidth=1.4;line([[f0[0],f0[1]],[f1[0],f1[1]]])}} // the gallery floor edge
    if(top&&i%3===0){const bp=p(am,T.bellY-.6,T.belfryR+.15),v=P12(...bp);if(v)bell12draw(...bp,.8)}})}}
 // the cornice at the very top
 for(let i=0;i<N;i++){const a=i/N*2*Math.PI,y=T.H,ox=towerX12(y);add(ox+Math.cos(a)*T.belfryR,y,Math.sin(a)*T.belfryR,()=>{const a1=a+2*Math.PI/N,p=(q)=>[towerX12(y)+Math.cos(q)*T.belfryR,y,Math.sin(q)*T.belfryR];const u=P12(...p(a)),v=P12(...p(a1));if(u&&v){c.strokeStyle='#222';c.lineWidth=1.6;line([[u[0],u[1]],[v[0],v[1]]])}})}}
function duomo12(add){const D=MAP12.duomo,x0=D.x-D.w/2,x1=D.x+D.w/2,z0=D.z-D.d/2,z1=D.z+D.d/2,H=D.h;
 const faces=[[[x0,0,z0],[x1,0,z0],[x1,H,z0],[x0,H,z0]],[[x1,0,z0],[x1,0,z1],[x1,H,z1],[x1,H,z0]],[[x0,0,z1],[x1,0,z1],[x1,H,z1],[x0,H,z1]],[[x0,0,z0],[x0,0,z1],[x0,H,z1],[x0,H,z0]],[[x0,H,z0],[x1,H,z0],[x1,H,z1],[x0,H,z1]]];
 for(const f of faces){const m=f.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4,a[2]+p[2]/4],[0,0,0]);add(m[0],m[1],m[2],()=>{poly12(f,'#f7f7f7','#333',1.3);
  if(f[0][1]===0&&f[2][1]===H){for(let i=1;i<8;i++){const u=i/8,a=[f[0][0]+(f[1][0]-f[0][0])*u,H*.15,f[0][2]+(f[1][2]-f[0][2])*u],b=[a[0],H*.85,a[2]],A=P12(...a),Bb=P12(...b);if(A&&Bb){c.strokeStyle='#9a9a9a';c.lineWidth=1;line([[A[0],A[1]],[Bb[0],Bb[1]]])}}}})} // pilasters of the Romanesque front
 add(D.x,H+4,D.z,()=>{const p=P12(D.x,H,D.z),t=P12(D.x,H+7,D.z);if(p&&t){c.fillStyle='#fafafa';c.strokeStyle='#333';c.beginPath();c.ellipse(p[0],p[1],Math.abs(p[1]-t[1])*.9+.1,Math.abs(p[1]-t[1])*.4+.1,0,Math.PI,0);c.lineTo(p[0],t[1]);c.closePath();c.fill();c.stroke()}})} // the dome
function batt12(add){const B=MAP12.batt;add(B.x,B.h*.5,B.z,()=>{const b=P12(B.x,0,B.z),m=P12(B.x,B.h*.6,B.z),t=P12(B.x,B.h,B.z),e=P12(B.x+B.r,0,B.z);if(!b||!m||!t||!e)return;const R=Math.abs(e[0]-b[0])||b[2]*B.r;
 c.fillStyle='#f7f7f7';c.strokeStyle='#333';c.lineWidth=1.3;c.beginPath();c.rect(b[0]-R,m[1],R*2,b[1]-m[1]);c.fill();c.stroke();c.beginPath();c.ellipse(m[0],m[1],R,R*.9,0,Math.PI,0);c.fill();c.stroke();
 c.strokeStyle='#999';for(let i=1;i<8;i++){const xx=b[0]-R+R*2*i/8;line([[xx,m[1]+4],[xx,b[1]-2]])}c.fillStyle='#333';c.fillRect(t[0]-2,t[1]-10,4,10)})} // the Baptistery
function rocket12(b){const a=P12(b.x,b.y,b.z),t=P12(b.x-b.vx*.03,b.y-b.vy*.03,b.z-b.vz*.03);if(!a||!t)return;
 c.save();c.fillStyle='#777';for(const q of b.trail){const v=P12(...q);if(v){c.beginPath();c.arc(v[0],v[1],Math.max(1,Math.min(v[2],R12.cam.F/2.2)*.03),0,7);c.fill()}} // the ink trail
 const ang=Math.atan2(a[1]-t[1],a[0]-t[0])+Math.PI/2,n=clamp(Math.min(a[2],R12.cam.F/2.2)*(W12[b.w].blast?.12:.08),2.5,22);c.translate(a[0],a[1]);c.rotate(ang);c.strokeStyle='#171717';c.lineWidth=1.6;
 line([[-n,2*n],[0,-n],[n,2*n],[0,n],[-n,2*n]]);line([[-n*.45,2*n],[0,3.4*n],[n*.45,2*n]]);c.restore()} // Inkflight's rocket
function bell12draw(x,y,z,s){const p=P12(x,y,z);if(!p)return;const k=p[2]*s;c.save();c.translate(p[0],p[1]);c.fillStyle='#3a3a3a';c.strokeStyle='#111';c.lineWidth=1;
 c.beginPath();c.moveTo(-k*.25,-k*.3);c.quadraticCurveTo(-k*.3,k*.2,-k*.5,k*.35);c.lineTo(k*.5,k*.35);c.quadraticCurveTo(k*.3,k*.2,k*.25,-k*.3);c.quadraticCurveTo(0,-k*.45,-k*.25,-k*.3);c.fill();c.stroke();
 c.fillStyle='#bbb';c.fillRect(-k*.4,k*.18,k*.8,k*.05);c.restore()}
// a rotor pilot in the round: the rotor, the figure, the team marked by the tunic (white Gardiens, black Voleurs), the weapon
function pilot12(p){const v=P12(p.x,p.y,p.z);if(!v)return;const k=Math.min(v[2],R12.cam.F/2.2),sc=k/85,dark=p.team===1||!!p.pirate,bk=clamp(p.vx*Math.cos(p.yaw)-p.vz*Math.sin(p.yaw),-6,6)*.03+Math.sin(R12.t*30)*p.wob*.3;
 c.save();c.translate(v[0],v[1]+30*sc);c.scale(sc,sc);c.rotate(bk+Math.sin(R12.t*3+p.id)*.023);c.lineWidth=2.6;c.fillStyle='white';c.strokeStyle='#151515';
 c.beginPath();c.moveTo(-35,-33);c.lineTo(-34,-45);c.lineTo(32,-47);c.lineTo(34,-34);c.closePath();c.fill();c.stroke(); // the cabin of the engine
 if(dark){c.fillStyle='#1b1b1b';c.beginPath();c.moveTo(-35,-33);c.lineTo(-34.5,-39);c.lineTo(33,-41);c.lineTo(34,-34);c.closePath();c.fill();c.fillStyle='white'} // the Voleurs' black band
 line([[-24,-34],[-23,-27],[-17,-27],[-17,-34]]);line([[17,-34],[17,-27],[23,-27],[24,-34]]);line([[0,-46],[0,-54]]);oval(0,-55,42,8);
 for(let i=0;i<4;i++){const a=R12.t*16+p.id+i*Math.PI/2;c.beginPath();c.moveTo(0,-55);c.quadraticCurveTo(24*Math.cos(a-.32),-55+5*Math.sin(a-.32),39*Math.cos(a),-55+7*Math.sin(a));c.quadraticCurveTo(24*Math.cos(a+.38),-55+5*Math.sin(a+.38),0,-55);c.fillStyle='#171717';c.fill()}
 c.fillStyle='white';oval(0,-55,4,2);for(let i=0;i<3;i++)line([[-27+i*6,-42],[-28+i*6,-37]]);oval(18,-40,10,4); // the launch tube
 if(p.reload<=0&&p.ammo>0)line([[20,-39],[29,-47],[35,-49],[33,-43],[24,-36],[20,-39]]); // a rocket loaded, as when you arm in Round 1
 if(p.flash>0){c.lineWidth=1.4;for(let i=0;i<6;i++){const a=-1.6+i*.5;line([[34,-46],[34+Math.cos(a)*10,-46+Math.sin(a)*10]])}c.lineWidth=2.6}
 oval(0,-12,7.8,8.3);line([[-20,-27],[-17,-13],[-2,-3],[-5,16],[-18,26],[-20,34]]);line([[-5,16],[8,23],[3,36]]);line([[-2,-3],[12,-12],[20,-27]]); // the pilot hanging below
 if(p.hurt>0){c.fillStyle='#9b0f1b';c.beginPath();c.arc(-3,-2,3.5,0,7);c.fill()}
 c.restore();
 if(p.carry)bell12draw(p.x,p.y-1.3,p.z,1);
 if(p!==R12.cam.who&&k>14){c.save();c.font=`italic ${clamp(k*.14,9,14)}px Georgia`;c.fillStyle=p.team===me12().team?'#555':'#000';c.textAlign='center';c.fillText((p.team===0?'◇ ':'◆ ')+p.name,v[0],v[1]-k*.55);
  if(p.team!==me12().team){c.fillStyle='#9b0f1b';c.fillRect(v[0]-k*.2,v[1]-k*.5,k*.4*clamp(p.hp/(p.maxhp||100),0,1),2)}c.restore()}}
function fallen12(p){const v=P12(p.x,.2,p.z);if(!v)return;const k=Math.min(v[2],R12.cam.F/2.2);c.save();c.fillStyle='#9b0f1b';c.globalAlpha=.8;c.beginPath();c.ellipse(v[0],v[1],k*.6,k*.18,0,0,7);c.fill();
 c.globalAlpha=1;c.strokeStyle='#151515';c.lineWidth=2;line([[v[0]-k*.45,v[1]-k*.05],[v[0]+k*.4,v[1]-k*.1]]);c.restore()}
function hud12(){
 const S=R12,m=me12(),W=W12[m.weapon],C=S.cam;c.save();c.fillStyle='#111';c.textAlign='center';
 // crosshair
 if(m.alive){const g=6+Math.hypot(m.vx,m.vz)*.8;c.strokeStyle='#111';c.lineWidth=1.6;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])line([[w/2+dx*g,h/2+dy*g],[w/2+dx*(g+7),h/2+dy*(g+7)]]);
  if(S.fx.some(f=>f.kind==='hitmark')){c.strokeStyle='#9b0f1b';for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]])line([[w/2+dx*5,h/2+dy*5],[w/2+dx*11,h/2+dy*11]])}}
 // score and clock
 const t=Math.max(0,Math.ceil(S.clock)),mm=Math.floor(t/60),ss=String(t%60).padStart(2,'0');c.font=`bold ${clamp(w*.022,15,24)}px monospace`;
 c.fillText('◇ GARDIENS '+S.score[0]+'  '+(S.phase==='buy'?'ACHATS ':'')+mm+':'+ss+'  '+S.score[1]+' VOLEURS ◆',w/2,h*.11);
 const al=tm=>S.players.filter(p=>p.team===tm&&p.alive).length;c.font=`${clamp(w*.012,10,13)}px monospace`;c.fillText('vivants '+al(0)+' · '+al(1)+'   ·   manche '+S.round+' · premier à '+S.first,w/2,h*.14);
 // bell status
 const B=S.bell,bt=B.state==='home'?'cloche au beffroi':B.state==='carried'?'cloche portée par '+S.players[B.carrier].name:B.state==='dropped'?'cloche à terre !':'cloche partie';
 c.fillText('🔔 '+bt,w/2,h*.17);
 // you: health, money, weapon
 c.textAlign='left';c.font=`bold ${clamp(w*.018,13,20)}px monospace`;c.fillText((m.alive?'♥ '+Math.max(0,Math.round(m.hp)):'✕ éliminé · tu regardes '+C.who.name),w*.04,h*.93);
 c.textAlign='right';c.fillText(W.name+' '+(m.reload>0?'· recharge':m.ammo+'/'+W.mag)+'   '+m.money+' fl'+(m.smoke?'  · fumée ×'+m.smoke:''),w*.96,h*.93);
 // buy menu during the buy phase
 if(S.phase==='buy'&&m.alive){c.textAlign='left';c.font=`${clamp(w*.013,11,15)}px Georgia`;const items=[['1','balestra'],['2','archibugio'],['3','fumogeno'],['4','pistola']];
  c.fillStyle='rgba(255,255,255,.9)';c.fillRect(w*.04,h*.22,clamp(w*.24,190,280),items.length*22+30);c.fillStyle='#111';c.fillText('Achats · '+m.money+' florins',w*.05,h*.22+20);
  items.forEach(([k,id],i)=>{const it=W12[id];c.fillStyle=m.money>=it.price?'#111':'#aaa';c.fillText(k+' · '+it.name+' — '+it.price+' fl',w*.05,h*.22+44+i*22)})}
 // kill feed
 c.textAlign='right';c.font=`${clamp(w*.012,10,13)}px Georgia`;S.feed.slice(-5).forEach((k,i)=>{c.fillStyle=k.ta===0?'#555':'#000';c.fillText(k.a+'  ✕  '+k.b+'  ('+k.w+')',w*.97,h*.22+i*17)});
 // grab progress
 if(m.grab>0||B.ret>0){const u=m.grab>0?m.grab/(B.state==='home'?2:.6):B.ret/2;c.strokeStyle='#111';c.lineWidth=3;c.beginPath();c.arc(w/2,h/2,24,-Math.PI/2,-Math.PI/2+u*2*Math.PI);c.stroke()}
 if(m.stand&&Math.hypot(m.vx,m.vz)>.4){c.textAlign='center';c.fillStyle='#555';c.font=`italic ${clamp(w*.012,10,14)}px Georgia`;c.fillText('la galerie penche · tu glisses',w/2,h*.62)}
 // radar
 const R=clamp(w*.07,48,80),rx=w*.04+R,ry=h*.3+R+(S.phase==='buy'?130:0);c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(rx,ry,R,0,7);c.fill();c.strokeStyle='#777';c.lineWidth=1;c.stroke();
 const sc=R/90,cy=Math.cos(-C.yaw),sy=Math.sin(-C.yaw),pt=(x,z)=>{const dx=(x-m.x)*sc,dz=(z-m.z)*sc;return [rx+dx*cy-dz*sy,ry-(dx*sy+dz*cy)]};
 c.save();c.beginPath();c.arc(rx,ry,R,0,7);c.clip();const tp=pt(0,0);c.fillStyle='#ddd';c.beginPath();c.arc(tp[0],tp[1],TW12.R*sc,0,7);c.fill();
 for(const p of S.players){if(!p.alive)continue;if(p.team!==m.team&&!(m.alive&&sight12(eye12(m),p)))continue;const q=pt(p.x,p.z);c.fillStyle=p.team===m.team?'#888':'#9b0f1b';c.beginPath();c.arc(q[0],q[1],p===m?4:3,0,7);c.fill()}
 const bq=pt(B.x,B.z);c.fillStyle='#111';c.fillRect(bq[0]-2.5,bq[1]-2.5,5,5);c.restore();
 // banner
 if(S.banner&&S.banner.t<3){c.textAlign='center';c.globalAlpha=Math.min(1,(3-S.banner.t)/.6);c.fillStyle='white';c.fillRect(0,h*.36,w,h*.1);c.fillStyle=S.banner.win===undefined?'#111':S.banner.win===m.team?'#111':'#9b0f1b';
  c.font=`italic bold ${clamp(w*.03,16,32)}px Georgia`;c.fillText(S.banner.text,w/2,h*.425);c.globalAlpha=1}
 if(S.keys.has('tab')){c.fillStyle='rgba(255,255,255,.95)';c.fillRect(w*.25,h*.25,w*.5,h*.5);c.fillStyle='#111';c.textAlign='left';c.font=`${clamp(w*.013,11,15)}px monospace`;
  [0,1].forEach(tm=>{S.players.filter(p=>p.team===tm).forEach((p,i)=>c.fillText((tm?'◆ ':'◇ ')+p.name.padEnd(9)+' '+p.kills+' / '+p.deaths+(p.alive?'':' ✕'),w*(.28+tm*.24),h*.32+i*20))})}
 c.restore()}
function snd12(len,freq,gain){if(typeof snd7==='function')snd7(len,freq,gain)}

// ---------- input ----------
function r12Key(key,e,up){if(!R12||(round<12||round>14))return false;const k=key.toLowerCase();
 if(up){R12.keys.delete(k);return true}
 if(k==='escape')return false;e.preventDefault();R12.keys.add(k);const m=me12();
 if(!e.repeat){if(R12.onKey&&R12.onKey(k))return true;if('1234'.includes(k)&&k.length===1)buy12(m,['balestra','archibugio','fumogeno','pistola'][+k-1]);if(k==='r'&&m.reload<=0&&m.ammo<W12[m.weapon].mag)m.reload=W12[m.weapon].rel;
  if(k==='g'&&m.smoke>0&&R12.phase==='live'){m.smoke--;const f=fwd12(m);R12.smokes.push({x:m.x+f.x*8,y:m.y+f.y*8,z:m.z+f.z*8,r:1,t:0})}}return true}
addEventListener('keyup',e=>{if(R12&&(round>=12&&round<=14))R12.keys.delete(e.key.toLowerCase())});
addEventListener('mousemove',e=>{if(R12&&(round>=12&&round<=14)&&document.pointerLockElement===canvas){R12.look.dx+=e.movementX;R12.look.dy+=e.movementY}});
addEventListener('mouseup',()=>{if(R12)R12.mouseDown=false});
canvas.addEventListener('pointerup',e=>{if(R12&&(round>=12&&round<=14))r12Pointer(e,'up')});canvas.addEventListener('pointercancel',e=>{if(R12&&(round>=12&&round<=14))r12Pointer(e,'up')});
setInterval(()=>{if(document.pointerLockElement===canvas&&((round<12||round>14)||mode!=='play'))document.exitPointerLock()},250);
// touch: the left half moves you (a stick), the right half turns your view; the buttons fire, climb, sink, grab, buy
function r12Pointer(e,kind){if(!R12||(round<12||round>14)||mode!=='play')return false;const T=R12.touch;
 if(e.pointerType==='mouse'){if(kind==='down'){if(document.pointerLockElement!==canvas)canvas.requestPointerLock?.();else if(e.button!==2)R12.mouseDown=true}return true}
 if(kind==='down'){if(e.clientX<w/2)T.mv={id:e.pointerId,x:e.clientX,y:e.clientY};else T.lk={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
 else if(kind==='move'){if(T.mv&&T.mv.id===e.pointerId)T.move={dx:clamp((e.clientX-T.mv.x)/50,-1,1),dy:clamp(-(e.clientY-T.mv.y)/50,-1,1)};if(T.lk&&T.lk.id===e.pointerId){R12.look.dx+=(e.clientX-T.lk.x)*2;R12.look.dy+=(e.clientY-T.lk.y)*2;T.lk.x=e.clientX;T.lk.y=e.clientY}}
 else{if(T.mv&&T.mv.id===e.pointerId){T.mv=null;T.move=null}if(T.lk&&T.lk.id===e.pointerId)T.lk=null}return true}
{const hold=(id,key)=>{const b=get(id);if(!b)return;b.onpointerdown=e=>{e.preventDefault();if(R12)R12.touch[key]=true;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(R12)R12.touch[key]=false}};
 hold('#fire12','fire');hold('#up12','up');hold('#down12','down');hold('#grab12','grab');
 const bb=get('#buy12');if(bb)bb.onclick=()=>{if(!R12)return;if(R12.onKey&&R12.onKey('buybtn'))return;const m=me12();buy12(m,m.money>=1250?'archibugio':'balestra')||buy12(m,'fumogeno')}}
