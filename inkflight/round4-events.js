// Round 4 · objective and events.
// Take the diamond from the bird that leaves the mountain cave, survive until an SOS rotor pilot arrives
// (one every minute of combat, once the diamond is yours), grab his ankles, and get carried out of the valley
// while the fight goes on. Ali Baba's carpet still drops supplies (cartouches or ink grenades).
// Combat time only runs while the fight is on, so Pause freezes it.
const evQ=new URLSearchParams(location.search),sosTest=evQ.has('sos');
const EV={every:sosTest?15:60,birdAt:sosTest?2:8,carpetFirst:sosTest?[6,6]:[18,30],carpetGap:sosTest?[10,14]:[25,45],start:{ammo:6,nades:0},hover:8};
const rr=(a,b)=>a+Math.random()*(b-a);
function initEvents4(S){S.ev={combatT:0,nextSOS:EV.every,rescue:null,rescues:0,bird:null,gem:null,carpet:null,nextCarpet:rr(...EV.carpetFirst),parcels:[],pops:[]}}
function pop4(txt,x,y,z){R4.ev.pops.push({txt,x,y,z,t:0})}
const log4=(kind,o={})=>R4.log.push({t:+R4.t.toFixed(2),kind,...o});

// ---------- sound (only when "Activer le son" is on): the carpet flutters, the rescue rotor chops ----------
function noiseHit4(len,freq,lfo,gain){if(audioCtx?.state!=='running')return;const t0=audioCtx.currentTime,buf=audioCtx.createBuffer(1,Math.ceil(audioCtx.sampleRate*len),audioCtx.sampleRate),s=buf.getChannelData(0);
 for(let i=0;i<s.length;i++){const t=i/audioCtx.sampleRate;s[i]=(Math.random()*2-1)*(.5+.5*Math.sin(t*2*Math.PI*lfo))*Math.sin(Math.PI*t/len)}
 const src=audioCtx.createBufferSource(),bp=audioCtx.createBiquadFilter(),g=audioCtx.createGain();bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=.8;g.gain.value=gain;src.buffer=buf;src.connect(bp);bp.connect(g);g.connect(audioCtx.destination);src.start(t0)}
const flutter4=()=>noiseHit4(1.1,900,17,.18),chop4=()=>noiseHit4(1.6,180,9,.3);

// ---------- the diamond bird ----------
function cave4(){const c0=R4.crev;return [c0.x,1.45,c0.z-.05]}               // the widest point of the crack (drawn by cliff4)
function spawnBird4(){const S=R4,[x,y,z]=cave4();S.ev.bird={state:'emerge',t:0,x,y,z,flap:0,size:.3,big:1.5,face:-1,gem:true,dir:-1,passes:0};log4('bird')}
function birdReach4(){const S=R4,b=S.ev?.bird,me=S.g;if(!b||!b.gem||b.state!=='swoop'||!me||me.hang||me.chute||S.sight)return false;
 return Math.abs(b.x-me.x)<.55&&b.y<1.15&&Math.abs(b.z-me.z)<.4}
function updateBird4(dt){const S=R4,b=S.ev.bird,me=S.g;if(!b)return;b.t+=dt;b.flap+=dt*(b.state==='emerge'?5:13);
 if(b.state==='emerge'){const e=sm(b.t/1.2),[x,y,z]=cave4();b.x=x-.75*e;b.y=y+.25*e;b.z=z-.6*e;b.size=.3+.7*e;if(b.t>1.2)startSwoop4(b)}
 else if(b.state==='swoop'){const u=Math.min(1,b.t/b.dur),P=b.path,q=1-u; // a cubic dive that bottoms out within arm's reach, then climbs away
  b.x=q*q*q*P[0][0]+3*q*q*u*P[1][0]+3*q*u*u*P[2][0]+u*u*u*P[3][0];b.y=q*q*q*P[0][1]+3*q*q*u*P[1][1]+3*q*u*u*P[2][1]+u*u*u*P[3][1];b.z=P[0][2]+(P[3][2]-P[0][2])*u+Math.sin(Math.PI*u)*(me.z-P[0][2]);
  b.face=Math.sign(P[3][0]-P[0][0])||-1;if(u>=1){b.state='circle';b.t=0;b.passes++;b.c0=[b.x,b.y,b.z]}}
 else if(b.state==='circle'){const u=Math.min(1,b.t/2.4),a=Math.PI*2*u;b.x=b.c0[0]+Math.sin(a)*1.1*b.dir;b.y=b.c0[1]+.5*Math.sin(a*.5)+.25*(1-Math.cos(a));b.face=Math.cos(a)>0?b.dir:-b.dir;if(u>=1)startSwoop4(b)} // a miss: it circles back
 else if(b.state==='flee'){const [x,y,z]=cave4();b.x+=(x-b.x)*dt*1.2;b.y+=(y+.4-b.y)*dt*1.2;b.z+=(z-b.z)*dt*1.2;b.face=Math.sign(x-b.x)||1;if(b.t>3.5)S.ev.bird=null}
 const g=S.ev.gem;if(g){g.t+=dt;if(g.t>=.45){S.ev.gem=null;me.diamond=true;pop4('◆ Diamant !',me.x,1,me.z);log4('diamond')}}} // claw to hand, then it is yours
function startSwoop4(b){const me=R4.g;b.dir=-b.dir;const tx=me.x+me.face*.1,from=[b.x,b.y,b.z],to=[tx-b.dir*3.6,2.7,R4.clear.z+1.3];
 b.path=[from,[from[0]+(tx-from[0])*.6,.3,from[2]],[tx+b.dir*.2,.55,me.z],to];b.state='swoop';b.t=0;b.dur=2.1}
function grab4(){const S=R4,me=S.g,E=S.ev;if(!me||mode!=='play'||S.phase!=='ground'||me.down)return;
 if(rescueReach4()){catchAnkles4();return}
 if(E.bird?.gem&&!me.diamond){me.reachT=.45; // both hands up: a deliberate grab
  if(birdReach4()){const b=E.bird;b.gem=false;b.state='flee';b.t=0;E.gem={t:0,from:[b.x,b.y-.12,b.z]};log4('grab-diamond')}
  else{pop4('Raté',me.x,.9,me.z);log4('grab-miss')}}}

// ---------- the SOS rescue pilot ----------
function spawnRescue4(){const S=R4,E=S.ev,ch=makeChar({id:'sos',team:'pilot',x:S.cam.x+11,y0:3.4,z:S.g.z,hp:3,face:-1});E.rescue={ch,state:'approach',t:0,leg:0,legV:0,th:0,om:0};
 S.chars.push(ch);E.rescues++;chop4();log4('sos',{n:E.rescues})}
function rescueReach4(){const S=R4,r=S.ev?.rescue,me=S.g;return !!r&&r.state==='hover'&&!r.ch.down&&!!me&&!me.hang&&!me.chute&&!me.crouch&&!S.sight&&Math.abs(r.ch.x-me.x)<.45}
function catchAnkles4(){const S=R4,r=S.ev.rescue,me=S.g;closeSight4();me.hang=true;me.reachT=.6;r.state='carry';r.t=0;r.th=0;r.om=0;S.stance='stand';log4('caught')}
function fireFromRescue(ch){
 const target=nearestFighter();
 if(!target)return;
 ch.face=Math.sign(target.x-ch.x)||ch.face;
 ch.aiming=true;
 tryFire(ch,{x:target.x,y:target.y0+.4,z:target.z});
}
function drawFreeHandGun(x,y,face){
 line([[x,y],[x+face*6,y+8],[x+face*14,y+7]]);
 c.save();c.translate(x+face*14,y+7);c.scale(face,1);c.rotate(.3);
 c.fillStyle='#171717';c.fillRect(-2,-2,13,3);c.fillRect(0,0,3,4);c.restore();
}
function updateRescue4(dt){const S=R4,E=S.ev,r=E.rescue,me=S.g;if(!r)return;const ch=r.ch;r.t+=dt;
 r.legV+=((Math.sin(S.t*2.2)*.25-r.leg)*20-r.legV*2.5)*dt;r.leg+=r.legV*dt; // the legs dangle
 if(ch.down&&r.state!=='fall'){ // the rescuer is hit: the grip breaks, the player drops under a parachute and keeps the diamond
  if(me.hang){me.hang=false;me.chute={t:0,vx:(r.vx||0)*.4};pop4('Le pilote est touché !',me.x,me.y0+1,me.z)}
  r.state='fall';r.t=0;r.vy=0;log4('sos-down')}
 if(r.state==='approach'){const tx=me.x,ty=1.12;ch.x+=(tx-ch.x)*Math.min(1,dt*1.1);ch.y0+=(ty-ch.y0)*Math.min(1,dt*1.4);if(Math.abs(ch.x-tx)<.35&&Math.abs(ch.y0-ty)<.1){r.state='hover';r.t=0}}
 else if(r.state==='hover'){ch.x+=(me.x-ch.x)*Math.min(1,dt*1.6);ch.y0=1.12+Math.sin(S.t*3)*.04;if(r.t>EV.hover){r.state='leave';r.t=0;log4('sos-missed')}} // ignored or missed: he leaves
 else if(r.state==='leave'){ch.x+=2.6*dt;ch.y0+=1.4*dt;if(ch.y0>7){S.chars=S.chars.filter(c2=>c2!==ch);E.rescue=null}}
 else if(r.state==='carry'){const ax=(keys.has('ArrowRight')-keys.has('ArrowLeft')),ay=(keys.has('ArrowUp')-keys.has('ArrowDown')); // Q/D swing, Z/S height
  ch.cool-=dt;if(ch.cool<=0){fireFromRescue(ch);ch.cool=2.4}
  r.vx=1.5+ax*.35;ch.vx=r.vx;ch.x+=r.vx*dt;const want=clamp(1.2+r.t*.55,1.2,3.1)+ay*.7;ch.y0+=(want-ch.y0)*Math.min(1,dt*1.5);
  r.om+=(-8*r.th-1.2*r.om+ax*5)*dt;r.th=clamp(r.th+r.om*dt,-.8,.8);
  me.x=ch.x+Math.sin(r.th)*.62;me.y0=ch.y0-.62+(1-Math.cos(r.th))*.62;me.vx=r.vx+r.om*.62*Math.cos(r.th); // hanging from his ankles
  if(ch.x>S.exit+.8&&me.diamond&&lives>0){log4('extracted');if(typeof startRound5==='function'){S.toR5=true;return} // the SOS pilot carries you on to Round 5 (switched once update4 has finished)
   menu('won');get('#note').textContent='Extraction réussie · le diamant a quitté la vallée !';return}}
 else if(r.state==='fall'){r.vy-=6*dt;ch.y0+=r.vy*dt;ch.x+=.6*dt;r.spin=(r.spin||0)+dt*6;if(ch.y0<0){splash(ch.x,0,ch.z,10,'drop');S.chars=S.chars.filter(c2=>c2!==ch);E.rescue=null}}}
function updateChute4(dt){const me=R4.g,C=me.chute;if(!C)return;C.t+=dt;me.y0=Math.max(0,me.y0-.75*dt);me.x+=C.vx*dt;C.vx*=1-dt;
 if(me.y0<=0){me.chute=null;me.y0=0;R4.stance='stand';log4('landed')}}

// ---------- the update ----------
function updateEvents4(dt){const S=R4,E=S.ev,me=S.g;if(!E||!me)return;
 const active=S.fight.stage!=='wait'; // from the first shot on, even once the fighters are down
 if(active){E.combatT+=dt;
  if(!E.bird&&!me.diamond&&!E.gem&&E.combatT>=EV.birdAt)spawnBird4();
  if(!E.rescue&&E.combatT>=E.nextSOS){E.nextSOS+=EV.every;if(me.diamond&&!me.hang)spawnRescue4();else log4('sos-skip')} // one opportunity a minute, once the diamond is yours
  if(!E.carpet&&E.combatT>=E.nextCarpet)spawnCarpet4()}
 updateBird4(dt);updateRescue4(dt);if(mode!=='play')return;updateChute4(dt);
 const k=E.carpet;if(k){k.x-=3.2*dt;k.ph+=dt;if(!k.tossed&&k.x<=k.tx+.9){k.tossed=true;tossParcel4(k)}if(k.x<S.cam.x-13.5){E.carpet=null;E.nextCarpet=E.combatT+rr(...EV.carpetGap)}}
 for(const p of E.parcels){if(p.state!=='rest'){p.vy-=6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=(S.clear.z-p.z)*Math.min(1,dt*3);
   if(p.y<=0){p.y=0;if(p.state==='air'){p.state='bounced';p.vy=Math.abs(p.vy)*.42;p.vx*=.5;splash(p.x,0,p.z,3,'dust')}else{p.state='rest';p.vx=p.vy=0}}} // bounces once, then lies still
  if(p.state!=='air'&&!me.hang&&!me.chute&&Math.abs(me.x-p.x)<.35){p.taken=true;
   if(p.kind==='ammo'){me.ammo+=3;pop4('+3 cartouches',p.x,.7,p.z)}else{me.nades+=1;pop4('+1 grenade d’encre',p.x,.7,p.z)}log4('pickup',{what:p.kind})}}
 E.parcels=E.parcels.filter(p=>!p.taken);
 for(const q of E.pops)q.t+=dt;E.pops=E.pops.filter(q=>q.t<1.8);
 me.lobT=Math.max(0,(me.lobT||0)-dt);me.reachT=Math.max(0,(me.reachT||0)-dt)}
const sosOn4=()=>['approach','hover','carry'].includes(R4?.ev?.rescue?.state);
const sosIn4=()=>{const E=R4?.ev;return E?Math.max(0,E.nextSOS-E.combatT):0};

// ---------- Ali Baba's carpet ----------
function spawnCarpet4(){const S=R4,E=S.ev,me=S.g;let tx=clamp(me.x+rr(-1.8,1.8),S.clear.x-6,S.exit-1);
 for(const r of S.boulders)if(r.cover&&Math.abs(r.x-tx)<rockHW(r)+.25)tx+=(tx>=r.x?1:-1)*(rockHW(r)+.3); // somewhere you can walk to
 E.carpet={x:S.cam.x+13,y:2.55,z:S.clear.z+.7,tx:clamp(tx,S.clear.x-6,S.exit-1),ph:0,tossed:false,kind:'both'};flutter4();log4('carpet',{supply:'ammo+nade'})}
function tossParcel4(k){for(const [kind,d] of [['ammo',-.25],['nade',.25]])R4.ev.parcels.push({x:k.x-.1+d,y:k.y-.15,z:k.z,vx:(k.tx+d-k.x)/.95,vy:.4,state:'air',kind})} // Ali Baba drops both: cartouches and an ink grenade

// ---------- the player's own supplies ----------
function throw4(){const S=R4,me=S?.g;if(!me||mode!=='play'||S.phase!=='ground'||me.hang||me.chute||me.down)return;
 if(me.nades<=0){pop4('Pas de grenade',me.x,.8,me.z);return}
 const t=nearestFighter();me.nades--;me.lobT=.45;throwNade(me,t?t.x:me.x+me.face*4);pop4('Grenade lancée',me.x,.9,me.z)} // same lob rule the fighters use

// ---------- input ----------
function r4Key(key,e){const S=R4;if(!S||round!==4||S.phase!=='ground'||!S.g)return false;
 if(key==='f'){e.preventDefault();if(!e.repeat)grab4();return true}                 // F: grab the diamond / catch the rescuer's ankles
 if(key==='h'){e.preventDefault();if(!e.repeat)throw4();return true}                // H: ink grenade
 if(key==='o'){e.preventDefault();if(!e.repeat&&!S.sight)toggleAim4();return true}  // O: open the sniper camera (Esc closes it)
 if(key==='m'){e.preventDefault();if(!e.repeat)rifle4();return true}                // M: fire — through the sight, from the wide view, or hanging
 return false}

// ---------- drawing ----------
function drawDiamond4(x,y,z,s0){const [a,b,k]=P4(x,y,z),s=Math.max(4,k*(s0||.07));c.save();c.fillStyle='white';c.strokeStyle='#121212';c.lineWidth=1.4;
 c.beginPath();c.moveTo(a,b-s);c.lineTo(a+s*.8,b-s*.35);c.lineTo(a,b+s);c.lineTo(a-s*.8,b-s*.35);c.closePath();c.fill();c.stroke();line([[a-s*.8,b-s*.35],[a+s*.8,b-s*.35]]);line([[a-s*.3,b-s*.35],[a,b+s]]);line([[a+s*.3,b-s*.35],[a,b+s]]);
 const tw=.5+.5*Math.sin(time*9+x),r=s*(1.4+tw*.8);c.lineWidth=1.2;for(let i=0;i<4;i++){const q=i*Math.PI/2+time*1.5;line([[a+Math.cos(q)*s*1.15,b+Math.sin(q)*s*1.15],[a+Math.cos(q)*r,b+Math.sin(q)*r]])} // it sparkles
 c.restore()}
function drawBird4(){const b=R4.ev.bird;if(!b)return;crow4(b);if(b.gem)drawDiamond4(b.x,b.y-.13,b.z,.06);
 if(birdReach4()){const [a,q]=P4(b.x,b.y,b.z);c.save();c.strokeStyle='#121212';c.lineWidth=1.6;c.setLineDash([3,3]);c.beginPath();c.arc(a,q,16,0,7);c.stroke();c.restore()}} // within reach
function drawGem4(){const S=R4,g=S.ev.gem,me=S.g;if(!g)return;const u=sm(g.t/.45),h=[me.x+me.face*.05,me.y0+.72,me.z];drawDiamond4(g.from[0]+(h[0]-g.from[0])*u,g.from[1]+(h[1]-g.from[1])*u+Math.sin(Math.PI*u)*.15,g.from[2]+(h[2]-g.from[2])*u,.07)} // claw → hand
// the SOS pilot: the same overhead-rotor silhouette as Rounds 1–3, with a small SOS pennant and dangling legs
function drawRescue4(){const S=R4,r=S.ev.rescue;if(!r)return;const ch=r.ch,[sx,sy,k]=P4(ch.x,ch.y0,ch.z),s=k/UNIT,blink=ch.hitT>0&&Math.floor(time*20)%2;
 c.save();c.translate(sx,sy);if(r.state==='fall')c.rotate(r.spin);c.scale(s,s);c.strokeStyle='#121212';c.fillStyle='white';c.lineWidth=2.6;
 const by=-62,spin=r.state==='fall'?time*3:time*16;                       // body origin: feet at 0, rotor above the head
 c.save();c.translate(0,by+38);line([[-35,-33],[-34,-45],[32,-47],[34,-34],[-35,-33]]);line([[0,-46],[0,-54]]);oval(0,-55,42,8);
 for(let i=0;i<4;i++){const a=spin+i*Math.PI/2;c.beginPath();c.moveTo(0,-55);c.quadraticCurveTo(24*Math.cos(a-.32),-55+5*Math.sin(a-.32),39*Math.cos(a),-55+7*Math.sin(a));c.quadraticCurveTo(24*Math.cos(a+.38),-55+5*Math.sin(a+.38),0,-55);c.fillStyle='#121212';c.fill()}
 c.fillStyle='white';oval(0,-55,4,2);for(let i=0;i<3;i++)line([[-27+i*6,-42],[-28+i*6,-37]]);
 line([[36,-40],[52,-36+Math.sin(time*8)*3],[36,-30]]);c.font='bold 9px monospace';c.fillStyle='#121212';c.fillText('SOS',38,-34);c.fillStyle='white'; // the pennant
 c.restore();
 if(!blink){oval(0,-44,7.8,8.3);line([[-20*ch.face,-57],[-14*ch.face,-41],[0,-35]]);drawFreeHandGun(0,-35,ch.face);line([[0,-35],[0,-17]]); // arms up to the frame, the body
  for(const d of [-1,1]){const g=r.leg+d*.12,kn=[Math.sin(g)*9+d*3,-8];line([[0,by+78],kn,[kn[0]+Math.sin(g+.3)*8,0]])}} // dangling legs, feet at 0
 c.restore();
 if(rescueReach4()){const [a,q]=P4(ch.x,ch.y0,ch.z);c.save();c.strokeStyle='#121212';c.lineWidth=1.6;c.setLineDash([3,3]);c.beginPath();c.ellipse(a,q,k*.28,k*.1,0,0,7);c.stroke();c.restore()}}
function drawChute4(){const me=R4.g;if(!me?.chute)return;const [a,b,k]=P4(me.x,me.y0+.95,me.z),W=k*.55,H=k*.32;c.save();c.fillStyle='white';c.strokeStyle='#121212';c.lineWidth=clamp(k*.02,1,2.2);
 c.beginPath();c.moveTo(a-W,b);c.bezierCurveTo(a-W,b-H*1.3,a+W,b-H*1.3,a+W,b);for(let i=4;i>0;i--){const x0=a-W+2*W*i/5,x1=a-W+2*W*(i-1)/5;c.quadraticCurveTo((x0+x1)/2,b-H*.2,x1,b)}c.closePath();c.fill();c.stroke();
 const [px,py]=P4(me.x,me.y0+.5,me.z);c.lineWidth=1;for(const d of [-1,-.4,.4,1])line([[a+d*W,b],[px,py]]);c.restore()}
function drawCarpet4(){const k=R4.ev.carpet;if(!k)return;const L=1.9,[,, kk]=P4(k.x,k.y,k.z),seg=12,top=[],bot=[];
 for(let i=0;i<=seg;i++){const f=i/seg,x=k.x-L/2+L*f,rip=Math.sin(k.ph*11+f*9)*.06*(.4+f);top.push(P4(x,k.y+rip,k.z));bot.push(P4(x,k.y+rip-.09,k.z))} // the rippling edge
 c.save();c.fillStyle='white';c.strokeStyle='#121212';c.lineWidth=clamp(kk*.02,1,2.4);c.beginPath();[...top,...bot.reverse()].forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.stroke();bot.reverse();
 c.fillStyle='#121212';for(let i=0;i<seg;i+=2){const a=top[i],b=top[i+1],d=bot[i+1],e=bot[i];c.beginPath();c.moveTo((a[0]+b[0])/2,a[1]);c.lineTo(b[0],(b[1]+d[1])/2);c.lineTo((e[0]+d[0])/2,d[1]);c.lineTo(a[0],(a[1]+e[1])/2);c.closePath();c.fill()} // a diamond pattern
 for(const end of [0,seg]){const p=bot[end],dir=end?1:-1;for(let j=0;j<3;j++)line([[p[0]+dir*j*2,p[1]-j*3],[p[0]+dir*(6+j*2),p[1]-j*3+2+Math.sin(k.ph*14+j)*2]])} // tassels
 const [rx,ry]=P4(k.x+.15,k.y,k.z);c.translate(rx,ry);c.rotate(-.45); // the rider leans forward into the flight
 fig(0,0,kk/UNIT*1.05,{face:-1,squat:.9,kind:'cap'});c.restore();
 const [cx,cy]=P4(k.x+.25,k.y+.5,k.z);c.save();c.strokeStyle='#121212';c.lineWidth=1.3;line([[cx,cy],[cx+kk*.25,cy+Math.sin(k.ph*12)*kk*.05],[cx+kk*.45,cy+Math.sin(k.ph*12+1)*kk*.07]]);c.restore()} // the scarf streams behind
function drawParcels4(){for(const p of R4.ev.parcels){const [a,b,k]=P4(p.x,p.y,p.z),s=clamp(k*.09,5,16);c.save();c.fillStyle='white';c.strokeStyle='#121212';c.lineWidth=1.6;
 c.beginPath();c.rect(a-s/2,b-s,s,s);c.fill();c.stroke();line([[a,b-s],[a,b]]);line([[a-s/2,b-s/2],[a+s/2,b-s/2]]);line([[a,b-s],[a-s*.35,b-s*1.35]]);line([[a,b-s],[a+s*.35,b-s*1.35]]); // a tied parcel
 if(p.state==='rest'){c.globalAlpha=.5+.5*Math.sin(time*6);line([[a-s,b-s*1.6],[a-s*.7,b-s*1.9]]);line([[a+s,b-s*1.6],[a+s*.7,b-s*1.9]])}c.restore()}}
function drawPops4(){for(const q of R4.ev.pops){let [a,b]=P4(q.x,q.y+q.t*.45,q.z);c.save();c.globalAlpha=Math.min(1,2-q.t*1.1);c.font='bold 15px system-ui';c.textAlign='center';
 const half=c.measureText(q.txt).width/2+8;a=clamp(a,half,w-half); // always fully on screen
 c.lineWidth=4;c.strokeStyle='white';c.strokeText(q.txt,a,b);c.fillStyle='#121212';c.fillText(q.txt,a,b);c.restore()}}

// ---------- touch buttons ----------
get('#grab4').onclick=()=>grab4();
get('#nade4').onclick=()=>throw4();

