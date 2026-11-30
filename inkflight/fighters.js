// Round 4 · Mountain Fighters — after the parachute landing, the ground opponents are human ink fighters.
// The file has four layers, in this order:
//   1. RULES     what any character can do: walk, crouch behind a rock, aim, stand to fire, get hit,
//                lob an ink grenade (round4-arms.js).
//                The pilot and the fighters use exactly these functions.
//   2. BRAIN     botThink() only fills a character's input (move / crouch / aim / fire). A human opponent
//                later replaces the brain with network input; the rules stay the same.
//   3. DIRECTOR  when each fighter joins the encounter.
//   4. DRAWING   fighters, ink bolts, ink marks left on rocks, the ridge.
// Walkers are civilians: they are not characters here, and ink passes through them.

const FIGHT={speed:1.6,bolt:12,reload:.9,standH:.48,crouchH:.22,muzzleY:.42,reach:.55,tuck:.14,bodyW:.17};

// ---------- 1. RULES (shared by everyone) ----------
const rockTop=r=>(r.y0||0)+r.r*.9, rockHW=r=>r.r*1.2;
function makeChar(o){return Object.assign({id:'?',team:'?',x:0,y0:0,z:7,face:1,vx:0,walk:0,crouch:false,aiming:false,aimPt:null,
 cool:0,recoil:0,hp:1,down:false,fall:0,hitT:0,fired:0,lastFire:-9,rock:null,input:{move:0,crouch:false,aim:null,fire:false}},o)}
function coverFor(ch){let best=null,bd=1e9;
 for(const r of R4.boulders){if(!r.cover||Math.abs(r.z-ch.z)>.7||Math.abs((r.y0||0)-ch.y0)>.05)continue;
  const d=Math.abs(r.x-ch.x);if(d<rockHW(r)+FIGHT.reach&&d<bd){bd=d;best=r}}return best}
const hitTop=ch=>ch.crouch?FIGHT.crouchH:FIGHT.standH;
const muzzleOf=ch=>[ch.x+ch.face*.3,ch.y0+FIGHT.muzzleY,ch.z];
function stepChar(ch,dt,threat){
 if(ch.down){ch.fall=Math.min(1,ch.fall+dt*3.5);ch.input.fire=false;return}
 const inp=ch.input;ch.cool-=dt;ch.recoil=Math.max(0,ch.recoil-dt*4);ch.hitT-=dt;
 const rock=coverFor(ch);ch.aiming=!!inp.aim;ch.crouch=!!inp.crouch&&!!rock;ch.rock=ch.crouch?rock:null; // aiming no longer stands you up
 const v=!ch.crouch?clamp(inp.move,-1,1)*FIGHT.speed*(ch.aiming?.7:1):0;ch.vx+=(v-ch.vx)*Math.min(1,dt*8);ch.x+=ch.vx*dt;
 if(Math.abs(ch.vx)>.05){ch.face=Math.sign(ch.vx);ch.walk+=Math.abs(ch.vx)*dt*6.5}
 if(ch.crouch){const side=threat||ch.face,tx=rock.x-side*(rockHW(rock)+FIGHT.tuck);ch.x+=(tx-ch.x)*Math.min(1,dt*10);ch.face=side} // tuck in on the far side of the rock
 if(ch.aiming){ch.aimPt=inp.aim;ch.face=Math.sign(inp.aim.x-ch.x)||ch.face}
 if(inp.fire)tryFire(ch,inp.aim);inp.fire=false}
function tryFire(ch,t){if(ch.down||!ch.aiming||!t||ch.cool>0||ch.crouch||ch.ammo<=0)return null;ch.cool=FIGHT.reload;if(ch.ammo!==undefined)ch.ammo--; // you fire standing, over your rock; a counted supply (the fighters' is unlimited)
 const m=muzzleOf(ch),d=[t.x-m[0],t.y-m[1],t.z-m[2]],n=Math.hypot(...d)||1;
 const b={owner:ch.id,team:ch.team,x:m[0],y:m[1],z:m[2],v:d.map(q=>q/n*FIGHT.bolt),from:m,life:2.2,trail:[m],over:coverFor(ch)}; // you fire over the rock you peek from
 R4.bolts.push(b);ch.recoil=1;ch.fired++;ch.lastFire=R4.t;gunFx('star',m,ch.face);return b}
function stepBolts(dt){const S=R4;
 for(const b of S.bolts){if(b.end){b.age+=dt;continue}
  for(let i=0;i<4&&!b.end;i++){const s=dt/4;b.x+=b.v[0]*s;b.y+=b.v[1]*s;b.z+=b.v[2]*s;b.life-=s;
   for(const r of S.boulders)if(r.cover&&r!==b.over&&Math.abs(b.x-r.x)<rockHW(r)&&b.y<rockTop(r)&&b.y>(r.y0||0)-.05&&Math.abs(b.z-r.z)<.6){endBolt(b,'rock',r);break} // cover stops ink, whoever fired it
   if(b.end)break;
   for(const ch of S.chars)if(ch.team!==b.team&&!ch.down&&!ch.away&&Math.abs(b.x-ch.x)<FIGHT.bodyW&&b.y>ch.y0&&b.y<ch.y0+hitTop(ch)&&Math.abs(b.z-ch.z)<.6){endBolt(b,'hit',ch);hitChar(ch,b);break}
   if(!b.end&&(b.y<0||b.life<=0))endBolt(b,b.y<0?'ground':'fade')}
  b.trail.push([b.x,b.y,b.z]);if(b===S.shot)S.lastShot=[b.x,b.y,b.z]}
 S.bolts=S.bolts.filter(b=>!b.end||b.age<.3)}
function endBolt(b,kind,what){const S=R4;b.end=kind;b.age=0;b.trail.push([b.x,b.y,b.z]);
 const dir=Math.sign(b.v[0])||1; // each surface answers differently: chips, dust, ink
 if(kind==='rock'){(what.marks??=[]).push([b.x-what.x,b.y-(what.y0||0),Math.random()*6]);if(what.marks.length>16)what.marks.shift();gunFx('chips',[b.x,b.y,b.z-.03],dir)}
 if(kind==='ground')gunFx('dust',[b.x,0,b.z],dir);
 S.log.push({t:+S.t.toFixed(2),kind,team:b.team,owner:b.owner,on:what?.id??null});
 if(b===S.shot)S.shot=null}
function hitChar(ch,b){gunFx('splat',[b.x,b.y,b.z-.03],Math.sign(b.v[0])||1);ch.hitT=.45;
 if(ch.id==='me'){if(grace<=0){lives--;grace=1.2;if(!lives)menu('over')}}
 else if(--ch.hp<=0){ch.down=true;ch.vx=0}}

// ---------- 2. BRAIN (bots only decide; they act through the same input as the player) ----------
function botThink(f,dt){const S=R4,me=S.g,b=f.brain,inp=f.input;inp.move=0;inp.fire=false;
 if(f.down||!b.on||me.away){inp.crouch=true;inp.aim=null;return}
 b.t-=dt;
 if(botNade(f,dt))return; // occasionally an ink grenade instead of a shot
 const T=b.tgt&&!b.tgt.down&&S.chars.includes(b.tgt)?b.tgt:me,lead=Math.abs(T.x-f.x)/FIGHT.bolt; // the target: you, or (during the extraction) your rescuer
 const see=()=>({x:T.x+(T.vx||0)*lead+(Math.random()-.5)*(T.y0>.5?1.05:.05),y:T.y0+(T.crouch?FIGHT.crouchH*.55:FIGHT.standH*.84),z:T.z}); // aims where a moving target will be
 if(b.state==='enter'){inp.crouch=false;inp.aim=null;const dx=f.post-f.x;inp.move=Math.abs(dx)>.08?Math.sign(dx):0;if(!inp.move){b.state='hide';b.t=1}}
 else if(b.state==='hide'){inp.crouch=true;inp.aim=null;b.waited+=dt;if(b.t<=0&&b.ready(f,me)){b.state='peek';b.t=.7;const sos=S.ev?.rescue?.state==='carry'?S.ev.rescue.ch:null;b.tgt=sos&&!sos.down&&Math.random()<.5?sos:me}}
 else if(b.state==='peek'){inp.crouch=false;inp.aim=see();if(b.t<=0){inp.fire=true;b.state='hold';b.t=.45}} // rifle up for 0.7 s: the tell
 else if(b.state==='hold'){inp.crouch=false;if(b.t<=0){b.state='hide';b.t=1.5+Math.random()*1.3;b.waited=0}}}

// ---------- 3. DIRECTOR ----------
function setupFight(S,Z,cx){
 S.boulders=S.boulders.filter(b=>!b.cover); // the fight brings its own cover rocks
 const rock=(id,x,o={})=>{const r={id,x,z:Z+.05,r:.34,seed:x*1.7,cover:1,...o};S.boulders.push(r);return r};
 S.cover=cx+4.5;rock('scout',S.cover,{r:.45});            // the scout's rock
 S.rockP=rock('P',cx+6.4);                                // your first rock
 S.ridge={x0:cx+8.6,x1:cx+11.8,y:.2,z:Z+.3};              // the left ridge
 S.rockA=rock('A',cx+10.2,{y0:.2});                       // fighter 1, behind a boulder on the ridge
 rock('step',cx+12.2);rock('mid',cx+13.9);S.rockB=rock('B',cx+16.2); // past the ridge: two stones 1.7 apart (somewhere to run from a grenade), then fighter 2 farther right
 const post=r=>r.x+rockHW(r)+FIGHT.tuck;
 S.fA=makeChar({id:'A',team:'fighters',x:post(S.rockA),y0:.2,z:Z+.05,face:-1,crouch:true,
  brain:{on:false,state:'hide',t:0,waited:0,ready:(f,me)=>f.fired>0||(me.crouch&&me.rock===S.rockP)||f.brain.waited>3.5}}); // first shot waits until you are behind your rock
 S.fB=makeChar({id:'B',team:'fighters',x:S.rockB.x+3.6,z:Z+.05,face:-1,post:post(S.rockB),brain:{on:false,state:'enter',t:0,waited:0,ready:()=>true}});
 S.foes=[S.fA,S.fB];S.chars=[...S.foes];S.bolts=[];S.log=[];S.gfx=[];S.nades=[];S.sameRockT=0;S.fight={stage:'wait',t:0}}
function directFight(dt){const S=R4,F=S.fight,me=S.g,A=S.fA,B=S.fB;F.t+=dt;
 if(F.stage==='wait'&&S.rifle.got&&S.beat!=='pickup'&&me.x>S.rockP.x-1.7){F.stage='first';F.t=0;A.brain.on=true;A.brain.t=.8;
  for(const k of S.walkers){if(k.scout){k.state='duck';k.duck=0}else{k.lo=S.clear.x-7;k.hi=S.rockP.x-2.6}}} // civilians keep clear
 if(F.stage==='first'&&(A.down||A.fired>0&&(me.fired>0||S.t-A.lastFire>5))){F.stage='second';F.t=0;B.brain.on=true} // the second fighter joins after the first exchange
 if(F.stage==='second'&&A.down&&B.down)F.stage='clear';
 S.sameRockT=me.crouch&&me.rock&&me.rock===S.lastRock?S.sameRockT+dt:0;S.lastRock=me.crouch?me.rock:null; // how long you have stayed behind the same rock
 for(const f of S.foes){botThink(f,dt);stepChar(f,dt,Math.sign(me.x-f.x)||-1)}}
const liveFighters=()=>R4.foes.filter(f=>!f.down&&f.brain.on);
function nearestFighter(){const me=R4.g;return liveFighters().sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x))[0]||null}

// ---------- 4. DRAWING ----------
function drawFighter(f){const [sx,sy,k]=P4(f.x,f.y0,f.z);
 const ang=f.aiming&&f.aimPt?clamp(Math.atan2(f.aimPt.y-(f.y0+FIGHT.muzzleY),Math.abs(f.aimPt.x-f.x)+.01),-.6,.7):.12;
 fig(sx-f.recoil*f.face*k*.05,sy,k/UNIT,{ph:f.walk,moving:Math.abs(f.vx)>.05,face:f.face,duck:f.crouch?1:0,rifle:!f.lob,lob:f.lob,aim:ang,band:1,fall:f.fall,jolt:f.hitT>0})}
function drawRidge(){const r=R4.ridge,pts=[[r.x0-.5,0],[r.x0,r.y],[r.x0+.8,r.y+.04],[r.x1-.6,r.y-.02],[r.x1,r.y],[r.x1+.5,0]].map(([a,b])=>P4(a,b,r.z));
 c.fillStyle='white';c.strokeStyle='#171717';c.lineWidth=1.6;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.fill();c.stroke();
 c.strokeStyle='#9a9a9a';c.lineWidth=1;for(let x=r.x0;x<r.x1;x+=.45)line([P4(x,r.y-.03,r.z),P4(x+.18,.06,r.z)])}
function drawMarks(r){if(!r.marks)return;c.fillStyle='#121212';
 for(const [dx,dy,s] of r.marks){const [a,b,k]=P4(r.x+dx,(r.y0||0)+dy,r.z-.02),q=clamp(k*.03,1.5,5);c.beginPath();c.arc(a,b,q,0,Math.PI*2);c.fill();
  for(let i=0;i<3;i++){const g=s+i*2.1;c.beginPath();c.arc(a+Math.cos(g)*q*1.6,b+Math.sin(g)*q*1.2,q*.38,0,Math.PI*2);c.fill()}
  c.fillRect(a-q*.18,b,q*.36,q*1.6)}} // a drip: the rock wears every shot it stopped
function drawBolt(b){drawTrail(b)} // the broken ink trail points back at the shooter (round4-arms.js)
