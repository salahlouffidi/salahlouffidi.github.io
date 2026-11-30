const get=s=>document.querySelector(s), canvas=get('canvas'), c=canvas.getContext('2d');
let w,h,f,time=0,last=0,x=0,y=0,tx=0,ty=0,bank=0,shipScale=1,attack=0,cool=0,grace=0,distance=0,lives=3,rocks=[],bits=[],timer=0,travel=0,mode='title',drag=null;
let kickTime=0,armed=false,shots=[],rings=[],chains=0;
let gustCooldown=0;
function rotorGust(){
 if(mode!=='play'||scope||gustCooldown>0||round===4)return;
 gustCooldown=1.6;
 for(const rock of rocks){
  if(!rock.dead&&!rock.kick&&rock.z>=2.8&&rock.z<=8&&Math.hypot(rock.x-x,rock.y-y)<1)
   rock.drift=rock.x<x?-3:3;
 }
}
function gustLines(){
 if(gustCooldown<1.18||mode!=='play'||scope)return;
 const [cx,cy]=project(x,y,3),t=(1.6-gustCooldown)/.42;
 c.save();c.translate(cx,cy);c.scale(shipScale,shipScale);c.globalAlpha=1-t;c.strokeStyle='#171717';c.lineWidth=1.5;
 for(const side of [-1,1])for(let i=0;i<3;i++){
  c.beginPath();c.moveTo(side*(24+18*t),-50+i*4);
  c.quadraticCurveTo(side*(54+30*t),-49+i*4,side*(60+48*t),-31+i*6);c.stroke()
 }
 c.restore()
}
get('#gust').onclick=rotorGust;
const chainTest=new URLSearchParams(location.search).has('chain');
const flyerTest=new URLSearchParams(location.search).has('flyer');
const stormTest=new URLSearchParams(location.search).has('storm');
const landParam=new URLSearchParams(location.search).get('land'),landTest=landParam!==null;
const roundSelect=get('#round'),roundParam=new URLSearchParams(location.search).get('round');
roundSelect.value=roundParam==='14'?'14':roundParam==='13'?'13':roundParam==='12'?'12':roundParam==='11'?'11':roundParam==='10'?'10':roundParam==='7'?'7':roundParam==='6'?'6':roundParam==='5'?'5':landTest||roundParam==='4'?'4':stormTest||roundParam==='3'?'3':flyerTest||roundParam==='2'?'2':'1';
let storm=null,strikes=[];
let round=1;
function roundIntro(){get('#note').textContent={7:'Cours vers les hauteurs et saute les failles avant la vague.',6:'Survole la lagune. Repère le bord brillant des miroirs et penche du côté ouvert.',2:'Un pilote approche. Observe son rotor avant qu’il traverse ta trajectoire.',3:'L’orage. Un éclair bleu montre où la grêle va tomber. La pluie penche avec le vent.',4:'Des corbeaux sortent des crêtes. Ouvre la voile et pose-toi dans la clairière.',5:'Le gardien du ciel. Un pilote SOS t’emmène au-dessus d’un stade sur le toit d’une tour : garde les buts.'}[roundSelect.value]||'Survole les crêtes. Esquive les rochers ou brise-les au dernier instant.'}
roundSelect.onchange=roundIntro;roundIntro();
let flyers=[],flyerTimer=0,flyerAt=120;
let scope=null;
const keys=new Set(), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){w=canvas.clientWidth;h=canvas.clientHeight;let d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);f=Math.min(w*.84,h*.93);shipScale=f/310}
onresize=resize;resize();
const mobile=matchMedia('(pointer:coarse)').matches;
const defaultHint=mobile?'Glisse pour piloter · 2e doigt : pied':'ZQSD · K poing · L pied · G souffle · O armer / tirer'+(flyerTest?' · F volant':'')+(stormTest?' · E éclair · N neige':'')+(landTest?' · R rejouer 4 · T au sol · C combat':'');get('#hint').textContent=defaultHint;
if(landTest)for(const [id,label,g] of [['replay4','Rejouer 4',false],['ground4','Au sol',true],['fight4','Combat','fight']]){const b=document.createElement('button');b.id=id;b.textContent=label;get('#actions').append(b);b.onclick=()=>{if(mode==='play')startRound4(g)}}
if(stormTest)for(const [id,label,fn] of [['bolt','Éclair',()=>strike()],['snowBtn','Neige',()=>snowNow()]]){const b=document.createElement('button');b.id=id;b.textContent=label;get('#actions').append(b);b.onclick=fn}
if(flyerTest){const b=document.createElement('button');b.id='flyer';b.textContent='Volant';get('#actions').append(b);b.onclick=()=>callFlyer()}
function project(X,Y,Z){if(scope&&mode==='play'){const zoom=f*2/Math.max(.35,Z-2.65);return [w/2+(X-scope.x)*zoom,h/2-(Y-scope.y)*zoom]}return [w*.5+(X-x*.66)*f/Z,h*.46-(Y-y*.66)*f/Z]}
function obstacle(X,Y,Z){return {x:X,y:Y,z:Z,a:Math.random()*6}}
function spawn(z){return obstacle(clamp(x+(Math.random()-.5)*2,-1.75,1.75),clamp(y+(Math.random()-.5)*1.2,-1,1),z)}
function stats(){if(round===14&&typeof R12!=='undefined'&&R12&&R12.amazon){get('output').textContent='LE MONDE D’INKFLIGHT · '+teamsAlive14().length+' DUOS';return}if(round===13&&typeof R12!=='undefined'&&R12&&typeof K13!=='undefined'&&K13){get('output').textContent='MANCHE 13 · ŌNAMAZU · '+Math.max(0,Math.round(K13.hp));return}if(round===12&&typeof R12!=='undefined'&&R12){get('output').textContent='MANCHE 12 · TOUR DE PISE · '+R12.score[0]+' – '+R12.score[1];return}if((round===10||round===11)&&typeof R10!=='undefined'&&R10){get('output').textContent=hud10();return}if(round===7){get("output").textContent=typeof hud7==='function'?hud7():"道祖神 · "+lives+(lives===1?" VIE":" VIES");return}if(round===6&&typeof lagoon!=='undefined'&&lagoon){get('output').textContent=typeof hud6==='function'?hud6():'LAGUNE · '+lives+' VIE'+(lives===1?'':'S');return}if(round===5&&typeof R5!=='undefined'&&R5){get('output').textContent=hud5();return}const g=round===4&&typeof R4!=='undefined'&&R4?.g;get('output').textContent=g?'MANCHE 4 · '+lives+(lives===1?' VIE':' VIES')+' · '+g.ammo+' CART. · '+g.nades+' GREN.'+(g.diamond?' · ◆':''):'MANCHE '+round+' · '+Math.floor(distance)+' M · '+lives+(lives===1?' VIE':' VIES')+(chains?' · CHAÎNE '+chains:'')}
function play(){if(mode!=='paused'){round=Number(roundSelect.value);x=y=tx=ty=distance=attack=cool=grace=0;gustCooldown=0;kickTime=0;shots=[];rings=[];chains=0;flyers=[];flyerTimer=1.5;flyerAt=120;storm=round===3?newStorm():null;strikes=[];armed=false;rocketLabel();lives=get('#explore').checked?100:3;rocks=round>=2?[]:[obstacle(0,0,16),spawn(25)];bits=[];timer=round>=2?6:2;stats()}const fresh=mode!=='paused';if(fresh){rotorA=null;R4=null;if(typeof R5!=='undefined')R5=null;canvas.classList.remove('shore','lagoon','r5','r5intro','r5play','r5horse','race10','tower12','amazon14');if(typeof R10!=='undefined')R10=null;if(typeof R12!=='undefined')R12=null;get('#hint').textContent=defaultHint}mode='play';if(fresh&&round===10&&typeof startRace10==='function')startRace10();if(fresh&&round===11&&typeof startRace11==='function')startRace11();if(fresh&&round===12&&typeof startRound12==='function')startRound12();if(fresh&&round===13&&typeof startRound13==='function')startRound13();if(fresh&&round===14&&typeof startRound14==='function')startRound14();if(fresh&&round===7)startWave7();if(fresh&&round===6)startLagoon();if(fresh&&round===4)startRound4(['ground','fight'].includes(landParam)?landParam:false);if(fresh&&round===2)callFlyer();if(fresh&&round===5&&typeof startRound5==='function')startRound5();get('section').hidden=true;get('#actions').hidden=get('#pause').hidden=false}
function menu(state){if(R4)R4.coverHeld=false;get('#roundChoice').hidden=get('#exploreChoice').hidden=state==='paused';if(state==='over')scope=null;mode=state;keys.clear();drag=null;tx=x;ty=y;get('section').hidden=false;get('#pause').hidden=get('#actions').hidden=true;get('#note').textContent=state==='paused'?(round===5?'Match en pause.':'Vol en pause.'):'Distance parcourue : '+Math.floor(distance)+' m.';get('#start').textContent=state==='paused'?'Reprendre':'Rejouer'}
function punch(){if(mode==='play'&&cool<=0){attack=.29;cool=.4}}
get('#start').onclick=play;get('#pause').onclick=()=>menu('paused');get('#hit').onpointerdown=punch;get('#hit').onclick=e=>{if(e.detail===0)punch()};
function kick(){if(mode==='play'&&cool<=0){kickTime=.38;cool=.56}}
function rocketLabel(){const r4=round===4;get('#rocket').textContent=r4||armed?'Tirer':'Armer';get('#rocket').classList.toggle('armed',!r4&&armed)}
if(new URLSearchParams(location.search).has('explore'))get('#explore').checked=true; // ?explore ticks Exploration · 100 vies
function rocket(){
 if(round===4)return rifle4(); // on the ground, O shoulders and fires the ink rifle
 if(mode!=='play')return;
 if(scope)return;
 if(armed){
  const shot={x:x+.12,y:y+.18,z:3.1};
  shots.push(shot);scope={x,y,shot,linger:.36};tx=x;ty=y;drag=null
 }
 armed=!armed;rocketLabel()
}
get('#kick').onclick=kick;get('#rocket').onclick=rocket;
const directions={z:'ArrowUp',s:'ArrowDown',q:'ArrowLeft',d:'ArrowRight'};
onkeydown=e=>{
 if(mode!=='play')return;
 const key=e.key.toLowerCase(), direction=directions[key]||e.key;
 if(round===7&&key!=='escape'&&!direction.startsWith('Arrow')){if(typeof r7Key==='function'&&r7Key(key,e))return;if(key===' '){e.preventDefault();if(!e.repeat)jumpShore()}return}
 if(round===6&&!direction.startsWith('Arrow')&&key!=='escape')return;
 if(round>=12&&round<=14&&typeof r12Key==='function'&&r12Key(key,e))return; // Round 12 keeps its own keys: ZQSD fly, arrows look, J fire…
 if((round===10||round===11)&&typeof r10Key==='function'&&r10Key(key,e))return; // Rounds 10–11: K / L kick, J fire, Space shield
 if(round===5&&typeof r5Key==='function'&&r5Key(key,e))return; // Round 5: Space parade / next line, P skip, F mount
 if(round===4&&typeof r4Key==='function'&&r4Key(key,e))return; // Round 4: F grab, H ink grenade, O sniper camera, M fire
 if(direction.startsWith('Arrow')){e.preventDefault();if(round===4&&typeof R4!=='undefined'&&R4){if(e.repeat&&R4.blockRepeat)return;if(!e.repeat)R4.blockRepeat=false} // after the lens closes, a key still held does not walk until pressed again
if(round===4&&typeof r4Stance==='function')r4Stance(direction);if(round===7&&typeof r7Stance==='function')r7Stance(direction);keys.add(direction);return}
 if(key==='g'){e.preventDefault();if(!e.repeat)rotorGust();return}
 if(key==='f'&&flyerTest){e.preventDefault();callFlyer();return}
 if(landTest&&'rtc'.includes(key)&&key){e.preventDefault();if(!e.repeat)startRound4(key==='t'?true:key==='c'?'fight':false);return}
 if(stormTest&&(key==='e'||key==='n')){e.preventDefault();if(e.repeat)return;key==='e'?strike():snowNow();return}
 if(['k','l','o',' '].includes(key)){e.preventDefault();if(e.repeat)return;
 if(key==='l')kick();else if(key==='o')rocket();else punch()}
 if(key==='escape'){e.preventDefault();if(round===4&&R4?.sight){closeSight4();return}menu('paused')} // Esc first closes the lens, keeping your spot and stance
};
onkeyup=e=>keys.delete(directions[e.key.toLowerCase()]||e.key);onblur=()=>{if(mode==='play')menu('paused')};
canvas.onpointerdown=e=>{if(round>=12&&round<=14){if(typeof r12Pointer==='function')r12Pointer(e,'down');return}if(round===7){if(typeof r7Pointer==='function')r7Pointer(e,'down');return}if(round===5&&typeof r5Pointer==='function'&&r5Pointer(e,'down'))return;if(round===4&&typeof r4Pointer==='function'&&r4Pointer(e,'down'))return;if(mode==='play'){if(!drag)lastPtr=[e.clientX,e.clientY];if(drag&&drag[0]!==e.pointerId){kick();return}drag=[e.pointerId,e.clientX,e.clientY,tx,ty];canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{if(round>=12&&round<=14){if(typeof r12Pointer==='function')r12Pointer(e,'move');return}if(round===7){if(typeof r7Pointer==='function')r7Pointer(e,'move');return}if(round===5&&typeof r5Pointer==='function'&&r5Pointer(e,'move'))return;if(round===4&&typeof r4Pointer==='function'&&r4Pointer(e,'move'))return;if(drag&&drag[0]===e.pointerId){lastPtr=[e.clientX,e.clientY];tx=clamp(drag[3]+(e.clientX-drag[1])*5/w,-1.75,1.75);ty=clamp(drag[4]-(e.clientY-drag[2])*4/h,-1,1)}};
canvas.onlostpointercapture=e=>{if(round===4&&typeof r4Pointer==='function'&&r4Pointer(e,'up'))return;if(drag&&drag[0]===e.pointerId)drag=null};
function update(dt){if(round===14&&typeof step14==='function'&&typeof R12!=='undefined'&&R12&&R12.amazon){step14(dt);stats();return}if(round===13&&typeof step13==='function'&&typeof R12!=='undefined'&&R12&&R12.kaiju){step13(dt);stats();return}if(round===12&&typeof step12==='function'&&typeof R12!=='undefined'&&R12){step12(dt);stats();return}if((round===10||round===11)&&typeof step10==='function'&&typeof R10!=='undefined'&&R10){step10(dt);stats();return}if(round===7){stepWave7(dt);return}if(round===6){stepLagoon(dt);stats();return}if(round===5&&typeof update5==='function'&&R5){update5(dt);stats();return}if(round===4){update4(dt);if(R4?.toR5&&typeof startRound5==='function')startRound5({from4:true});stats();return}gustCooldown=Math.max(0,gustCooldown-dt);get("#gust").disabled=gustCooldown>0;if(!scope){tx=clamp(tx+3*dt*(keys.has('ArrowRight')-keys.has('ArrowLeft')),-1.75,1.75);ty=clamp(ty+2*dt*(keys.has('ArrowUp')-keys.has('ArrowDown')),-1,1);bank=clamp((tx-x)*.3,-.2,.2);x+=(tx-x)*Math.min(1,dt*9);y+=(ty-y)*Math.min(1,dt*9);}kickTime-=dt;attack-=dt;cool-=dt;grace-=dt;let speed=baseSpeed()*(storm&&storm.phase==='snow'?.85:1);distance+=dt*speed;travel+=dt*speed;timer-=dt;if(timer<=0){const r=spawn(24);rocks.push(r);if(chainTest)rocks.push(obstacle(clamp(r.x+(Math.random()-.5)*.9,-1.75,1.75),r.y,30));timer=flyers.some(o=>'hover tell cross'.includes(o.state))?2.6:chainTest?2.2:round===3?2:1.45}
for(const shot of shots){
 const end=shot.z+dt*23;
 const target=rocks.filter(r=>!r.dead && r.z+.34>=shot.z && r.z-.34<=end+speed*dt && Math.hypot(r.x-shot.x,r.y-shot.y)<.4).sort((a,b)=>a.z-b.z)[0];
 if(target){burst(target);shot.dead=true}
 shot.z=end
}
shots=shots.filter(s=>!s.dead&&s.z<37);
if(scope&&!shots.includes(scope.shot)){scope.linger-=dt;if(scope.linger<=0){scope=null;tx=x;ty=y}}
for(const r of rocks){if(r.dead)continue;r.z-=dt*speed;r.a+=dt*.55;
if(r.drift){r.x+=r.drift*dt;r.drift*=Math.exp(-3*dt)}
if(r.vy)r.y+=r.vy*dt; // hail and snow fall from the sky
if(r.kick){
 // kicked rock: flies away from the foot, tumbles, leaves a streak, chains into the next rock
 const k=r.kick;r.x+=k.vx*dt;r.y+=k.vy*dt;r.z+=k.vz*dt;r.a+=dt*7;
 k.trail.push([r.x,r.y,r.z]);if(k.trail.length>12)k.trail.shift();
 const hit=rocks.find(o=>o!==r&&!o.dead&&!o.kick&&Math.hypot(o.x-r.x,o.y-r.y,o.z-r.z)<.68);
 if(hit){burst(r);burst(hit);rings.push({x:(r.x+hit.x)/2,y:(r.y+hit.y)/2,z:(r.z+hit.z)/2,t:0});chains++}
 continue
}
let gap=Math.hypot(r.x-x,r.y-y);
const footReach=kickTime>0&&Math.hypot(r.x-x,r.y-y+.21)<.64&&r.z<4.9;
if(r.z>2.65&&footReach){r.kick={vx:(r.x-x)*3,vy:(r.y-y+.21)*3,vz:14,trail:[]}}
else if(r.z>2.65&&attack>0&&gap<.56&&r.z<4.65){burst(r)}else if(grace<=0&&gap<.43&&Math.abs(r.z-3)<.32){r.dead=true;lives--;grace=1.2;if(!lives){menu('over');break}}}rocks=rocks.filter(r=>r.z>.72&&r.z<40&&r.y>-3&&!r.dead);
updateFlyers(dt,speed);updateStorm(dt,speed);
if(round===3&&!stormTest&&distance>=520){startRound4(false);return} // the crows come after the storm
// amber ring lives 0.12 s, then breaks into black ink droplets
rings=rings.filter(g=>{g.t+=dt;if(g.t<.12)return true;for(let k=0;k<10;k++){const a=k*Math.PI/5;bits.push({x:g.x+Math.cos(a)*.6,y:g.y+Math.sin(a)*.6,z:g.z,dx:Math.cos(a)*1.1,dy:Math.sin(a)*1.1-.6,t:.5,drop:1})}return false});for(const b of bits){b.x+=b.dx*dt;b.y+=b.dy*dt;b.z-=dt;b.t-=dt}bits=bits.filter(b=>b.t>0);stats()}
// ---- other flyers: hover far off to one side → tell (rotor tilts, legs swing) → cross your lane → leave
function callFlyer(){if(round<2||mode!=='play'||flyers.length)return;const side=Math.random()<.5?-1:1;
 flyers.push({flyer:1,state:'hover',side,hx:x,x:x+side*7,y:clamp(y+.45,-.6,1.3),z:24,t:0,tilt:0,roll:0,spin:0,leg:0,legV:0,spinA:0,rot:16,wave:0,bob:Math.random()*6})}
function puff(o){for(let k=0;k<8;k++)bits.push({x:o.x,y:o.y,z:o.z,dx:Math.cos(k*.8)*1.4,dy:Math.sin(k*.8)*1.4,t:.4})}
function tumble(o,state,vx,vy,vz){o.state=state;o.vx=vx;o.vy=vy;o.vz=vz;o.spin=(vx>=0?1:-1)*9;o.rot=4;puff(o)}
function updateFlyers(dt,speed){
 if(round===1){if(distance<120)return;round=2;callFlyer();flyerAt=distance+100}

 if(flyerTest){if(!flyers.length&&(flyerTimer-=dt)<=0){callFlyer();flyerTimer=1.5}}
 else if(distance>=flyerAt){callFlyer();flyerAt=distance+(round===3?160+Math.random()*60:65+Math.random()*35)}
 if(round===2&&!flyerTest&&distance>=320){round=3;storm=newStorm()} // the storm rolls in
 for(const o of flyers){
  o.t+=dt;o.z-=dt*speed*('cross passed'.includes(o.state)?.55:.8);o.spinA+=dt*o.rot;o.rot+=(16-o.rot)*dt*1.5;
  const dir=-o.side;let tiltTo=0,legTo=Math.sin(o.t*1.7)*.15;
  if(o.state==='hover'){o.y+=Math.sin(o.t*2+o.bob)*.12*dt;o.x=o.hx+o.side*Math.min(7,.3*o.z); // angles in from the side, stays clear of the pilot on screen
   if(o.z<9){o.state='tell';o.laneX=x;o.laneY=y;o.sx=o.x;o.sy=o.y;o.legV-=dir*7}} // lane locks when the tell starts: dodge after you see it
  if(o.state==='tell'){tiltTo=dir*.55;legTo=-dir*.5;if(o.z<7)o.state='cross'}
  if(o.state==='cross'||o.state==='passed'){
   const u=clamp((7-o.z)/8,0,1),e=u*u*(3-2*u),v=Math.min(1,2*u),ev=v*v*(3-2*v); // reaches your lane at z=3
   o.x=o.sx+2*(o.laneX-o.sx)*e;o.y=o.sy+(o.laneY-o.sy)*ev;
   tiltTo=dir*(o.state==='passed'?.25:.55);legTo=-dir*.45;
   if(o.state==='passed')o.wave+=dt;else if(o.z<2.4)o.state='passed'}
  if('hover tell cross'.includes(o.state)){
   const gap=Math.hypot(o.x-x,o.y-y);
   if(o.z>2.65&&o.z<5&&kickTime>0&&Math.hypot(o.x-x,o.y-y+.21)<.7)tumble(o,'kicked',(o.x-x)*3,(o.y-y+.21)*3+.6,13);
   else if(o.z>2.65&&o.z<4.8&&attack>0&&gap<.6)tumble(o,'shoved',(Math.sign(o.x-x)||o.side)*3.2,1.6,0);
   else if(o.state==='cross'&&grace<=0&&gap<.45&&Math.abs(o.z-3)<.35){lives--;grace=1.2;tumble(o,'bumped',(Math.sign(o.x-x)||o.side)*2.5,1.2,0);if(!lives){menu('over');return}}
  }
  if(o.vx!==undefined){ // knocked away: tumbles, rotor stutters, then it rights itself
   o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const damp=1-dt*1.2;o.vx*=damp;o.vy*=damp;o.vz*=1-dt*.5;
   o.roll+=o.spin*dt;o.spin*=1-dt*2.4;if(Math.abs(o.spin)<1.5)o.roll+=(Math.round(o.roll/(2*Math.PI))*2*Math.PI-o.roll)*dt*3;
   legTo=-o.spin*.08;
   if(o.state==='kicked'&&o.vz>4){const r=rocks.find(r=>!r.dead&&!r.kick&&Math.hypot(r.x-o.x,r.y-o.y,r.z-o.z)<.75);
    if(r){burst(r);rings.push({x:(r.x+o.x)/2,y:(r.y+o.y)/2,z:(r.z+o.z)/2,t:0});chains++}}
  }
  o.tilt+=(tiltTo-o.tilt)*Math.min(1,dt*6);
  o.legV+=((legTo-o.leg)*28-o.legV*3.2)*dt;o.leg+=o.legV*dt; // legs hang like a pendulum
 }
 flyers=flyers.filter(o=>o.z>.9&&o.z<40&&Math.abs(o.x)<9&&o.y<4.5)
}
function depth(list,keep){[...list,...(mode==='play'||mode==='paused'?flyers:[])].filter(keep).sort((a,b)=>b.z-a.z).forEach(o=>o.flyer?flyer(o):o.sky==='snow'?snowball(o):(stone(o),o.sky&&fallLines(o)))}
// ---- round 3, the storm: rain leans with the wind and pushes you; a blue lightning fork marks where
// hail will fall; sometimes snow follows a strike, the sky goes quiet and white, then the rain returns.
function baseSpeed(){return 4+Math.min(3,distance/140)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let audioCtx=null;
get('#sound').onclick=async()=>{
 try{
  if(!audioCtx)audioCtx=new AudioContext();
  if(audioCtx.state==='running'&&get('#sound').getAttribute('aria-pressed')==='true')await audioCtx.suspend();else await audioCtx.resume();
  const enabled=audioCtx.state==='running';get('#sound').setAttribute('aria-pressed',String(enabled));get('#sound').textContent=enabled?'Son activé':'Activer le son'
 }catch{get('#sound').textContent='Son indisponible'}
};
function thunder(){
 if(audioCtx?.state!=='running')return;
 const duration=1.55,start=audioCtx.currentTime+.18,buf=audioCtx.createBuffer(1,Math.ceil(audioCtx.sampleRate*duration),audioCtx.sampleRate),samples=buf.getChannelData(0);
 let rumble=0;for(let i=0;i<samples.length;i++){rumble=.97*rumble+.03*(Math.random()*2-1);samples[i]=rumble*3}
 const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();source.buffer=buf;
 gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.65,start+.06);gain.gain.exponentialRampToValueAtTime(.001,start+duration);
 source.connect(gain);gain.connect(audioCtx.destination);source.onended=()=>{source.disconnect();gain.disconnect()};source.start(start)
}
function newStorm(){return {phase:'rain',t:0,next:2.2,wind:(Math.random()<.5?-1:1)*.35,snowLeft:0}}
function skyRock(X,Z,ty,kind){const r=obstacle(X,3.2,Z);r.vy=-(3.2-ty)/Math.max(.6,(Z-3)/baseSpeed());r.sky=kind;return r}
function strike(){if(mode!=='play'||!storm)return;
 strikes.push({x:clamp(x+(Math.random()-.5)*1.4,-1.75,1.75),ty:clamp(y+(Math.random()-.5)*.6,-1,1),z:13,t:0,state:'warn',seed:Math.random()*99})}
function snowNow(){if(mode==='play'&&storm){storm.phase='snow';storm.snowLeft=6}}
function updateStorm(dt,speed){
 if(!storm)return;storm.t+=dt;
 if(storm.phase==='rain'){
  const push=storm.wind*dt;if(!scope){tx=clamp(tx+push,-1.75,1.75);if(drag)drag[3]+=push} // keep touch steering in step with the wind
  if((storm.next-=dt)<=0){strike();storm.next=stormTest?2.4:3.2+Math.random()*2.5}
 }else{
  if(Math.random()<dt*1.1)rocks.push(skyRock(clamp(x+(Math.random()-.5)*2.4,-1.75,1.75),18+Math.random()*4,clamp(y+(Math.random()-.5)*.8,-1,1),'snow'));
  if((storm.snowLeft-=dt)<=0){storm.phase='rain';storm.wind=(Math.random()<.5?-1:1)*.35;storm.next=1.2}
 }
 for(const s of strikes){s.t+=dt;s.z-=dt*speed;
  if(s.state==='warn'&&s.t>=.7){s.state='bolt';s.t=0;thunder();rocks.push(skyRock(s.x,s.z,s.ty,'hail'));
   if(storm.phase==='rain'&&Math.random()<(stormTest?.5:.3)){storm.phase='snow';storm.snowLeft=6}}}
 strikes=strikes.filter(s=>!(s.state==='bolt'&&s.t>.65)&&s.z>3.2)
}
function boltPath(s,yEnd){const pts=[];for(let k=0;k<=7;k++){const yy=4.6-(4.6-yEnd)*k/7,j=k&&k<7?Math.sin(s.seed+k*12.9)*.2:0;pts.push(project(s.x+j,yy,s.z))}return pts}
function drawStrike(s){
 c.save();
 if(s.state==='warn'){ // blue: the one cue you act on — get out of this column
  c.globalAlpha=.45+.45*Math.min(1,s.t/.7);c.strokeStyle='#2f6fd6';c.lineWidth=1.6;c.setLineDash([6,5]);line(boltPath(s,s.ty));
  c.setLineDash([]);const [a,b]=project(s.x,s.ty,s.z),r=Math.abs(project(s.x+.3,s.ty,s.z)[0]-a);c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.stroke()
 }else{
  const age=s.t/.65,pts=boltPath(s,s.ty),root=pts[0];
  c.globalAlpha=Math.max(0,1-age);c.strokeStyle='#151515';c.lineWidth=1.6;
  c.beginPath();c.moveTo(root[0]-36,root[1]+1);c.bezierCurveTo(root[0]-45,root[1]-11,root[0]-24,root[1]-17,root[0]-16,root[1]-13);c.bezierCurveTo(root[0]-8,root[1]-32,root[0]+13,root[1]-26,root[0]+20,root[1]-13);c.bezierCurveTo(root[0]+46,root[1]-16,root[0]+51,root[1]+9,root[0]-36,root[1]+1);c.stroke();
  const visible=pts.slice(0,Math.min(pts.length,2+Math.floor(s.t*120)));
  c.strokeStyle='#1955db';c.shadowColor='#367fff';c.shadowBlur=reduced.matches?0:8;c.lineWidth=2.7;line(visible);
  for(let i=2;i<visible.length-1;i+=2){
   const [px,py]=pts[i],side=i===4?1:-1,len=Math.min(w,h)*.055;
   line([[px,py],[px+side*len*.5,py+len*.28],[px+side*len*.65,py+len*.2],[px+side*len,py+len*.7]])
  }
  c.shadowBlur=0;c.strokeStyle='#333';c.lineWidth=1;
  for(const side of [-1,1]){c.beginPath();c.arc(root[0],root[1],46+age*24,side===1?-.33:Math.PI-.33,side===1?.33:Math.PI+.33);c.stroke()}
 }
 c.restore()
}
function fallLines(o){c.strokeStyle='#979797';c.lineWidth=1;for(const d of [-.15,0,.15])line([project(o.x+d,o.y+.42,o.z),project(o.x+d,o.y+.78,o.z)])}
function snowball(o){const [a,b]=project(o.x,o.y,o.z),r=Math.abs(project(o.x+.3,o.y,o.z)[0]-a);
 c.fillStyle='white';c.strokeStyle='#171717';c.lineWidth=clamp(f/o.z*.027,.8,3);c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fill();c.stroke();
 c.lineWidth=1;for(let k=0;k<3;k++){const q=o.a+k*Math.PI/3;line([[a-Math.cos(q)*r*.5,b-Math.sin(q)*r*.5],[a+Math.cos(q)*r*.5,b+Math.sin(q)*r*.5]])}}
function weatherBack(){if(!storm||storm.phase!=='rain')return; // grey slanted rain: its lean is the wind's direction
 c.strokeStyle='#9b9b9b';c.lineWidth=1;const dx=storm.wind*34;
 for(let i=0;i<70;i++){const yy=(i*61.7+time*820)%(h+60)-30,xx=((i*137.5-yy*storm.wind*.16)%w+w)%w;line([[xx,yy],[xx+dx,yy+18]])}}
function weatherFront(){if(!storm||storm.phase!=='snow')return;
 c.strokeStyle='#171717';c.lineWidth=1.2;
 for(let i=0;i<55;i++){const yy=(i*53.3+time*55)%(h+20)-10,xx=(i*131.7%w)+Math.sin(time*1.3+i)*14,r=2+i%3;
  for(let k=0;k<3;k++){const q=k*Math.PI/3+i;line([[xx-Math.cos(q)*r,yy-Math.sin(q)*r],[xx+Math.cos(q)*r,yy+Math.sin(q)*r]])}}}
function burst(r){r.dead=true;for(let k=0;k<12;k++)bits.push({x:r.x,y:r.y,z:r.z,dx:Math.cos(k)*1.8,dy:Math.sin(k)*1.8,t:.55})}
function fx(minZ){
 const size=(X,Y,Z,d)=>Math.abs(project(X+d,Y,Z)[0]-project(X,Y,Z)[0]);
 c.strokeStyle=c.fillStyle='#171717';c.lineWidth=1;
 for(const r of rocks)if(r.kick&&!r.dead)line(r.kick.trail.filter(p=>p[2]>minZ).map(p=>project(...p)));
 c.lineWidth=1.8;
 for(const b of bits){if(b.z<=minZ)continue;const [a,q]=project(b.x,b.y,b.z);
  if(b.drop){c.beginPath();c.arc(a,q,clamp(size(b.x,b.y,b.z,.035),1.2,6),0,Math.PI*2);c.fill()}else line([[a,q],project(b.x+.04,b.y+.06,b.z)])}
 c.strokeStyle='#d9901f';c.lineWidth=3;
 for(const g of rings){if(g.z<=minZ)continue;const [a,q]=project(g.x,g.y,g.z);c.beginPath();c.arc(a,q,size(g.x,g.y,g.z,.25+g.t*3),0,Math.PI*2);c.stroke()}
}
function drawRocket(s){
 const [a,b]=project(s.x,s.y,s.z),n=scope?Math.max(2,f*.15/Math.max(.5,s.z-2.65)):f/s.z*.09;
 c.save();c.translate(a,b);c.strokeStyle='#171717';c.fillStyle='#171717';c.lineWidth=1.6;
 line([[-n,2*n],[0,-n],[n,2*n],[0,n],[-n,2*n]]);
 line([[-n*.45,2*n],[0,3.4*n],[n*.45,2*n]]);c.restore()
}
function sky(){c.lineWidth=1;c.strokeStyle='#979797';for(let i=0;i<17;i++){let z=1+(i*5.71+80-travel%80)%80,side=i%2?1:-1;let X=side*(3+i%5),Y=1+i%4;const [a,b]=project(X,Y,z),s=f/z*.35;c.beginPath();c.moveTo(a-s*2,b);c.bezierCurveTo(a-s*3,b-s,a-s,b-2*s,a,b-s);c.bezierCurveTo(a+s,b-3*s,a+2*s,b-s,a+3*s,b);c.closePath();c.stroke()}
for(let i=0;i<38;i++){const z=.8+(i*2.91+96-travel%96)%96,side=i%2?1:-1,X=side*(3.4+(i*7%9));const p=[project(X-2,-2.3,z+1),project(X,-1.1+(i%5)*.38,z),project(X+2,-2.3,z+1)];line(p);line([p[1],project(X+.5,-1.5,z-.5)])}}
function stone(r){const v=Array.from({length:5},(_,i)=>{let a=r.a+i*2*Math.PI/5;return [r.x+.34*Math.cos(a),r.y+.3*Math.sin(a),r.z+.1*Math.sin(2*a)]});let tip=[r.x+.09,r.y-.04,r.z-.23];c.fillStyle='white';c.strokeStyle='#171717';c.lineWidth=clamp(f/r.z*.027,.8,3);const pts=v.map(p=>project(...p));c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill();c.stroke();for(let i of [0,2,4])line([pts[i],project(...tip)])}
function drawLens(){
 const cx=w/2,cy=h/2,r=Math.min(w,h)*.43;
 c.save();c.fillStyle='#101010';c.fillRect(0,0,w,h);
 c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.clip();c.fillStyle='white';c.fillRect(0,0,w,h);
 sky();weatherBack();depth(rocks,o=>o.z>3.1);strikes.forEach(drawStrike);weatherFront();shots.forEach(drawRocket);
 fx(3);
 c.translate(cx,cy);c.strokeStyle='#29824b';c.lineWidth=1.5;
 for(let i=0;i<4;i++){line([[9,0],[r,0]]);for(let j=1;j<6;j++){const tick=r*j/7;line([[tick,-3],[tick,3]])}c.rotate(Math.PI/2)}
 c.fillStyle='#d52e37';c.beginPath();c.arc(0,0,3,0,Math.PI*2);c.fill();c.restore()
}
function frame(now){try{frameBody(now)}catch(e){console.error(e);requestAnimationFrame(frame)}} // one bad frame must never stop the loop (the c9c65a8 lesson)
function frameBody(now){let dt=Math.min(.035,(now-last)/1000);last=now;if(mode==='play')update(dt);if(mode==='title')travel+=dt*1.1;if(mode==='title'||mode==='play')time+=dt;c.clearRect(0,0,w,h);c.lineJoin=c.lineCap='round';canvas.classList.toggle('valley',round===4&&!!R4?.g);canvas.classList.toggle('scoped',Boolean(scope&&mode==='play'));if(round===14&&typeof R12!=='undefined'&&R12&&R12.amazon&&mode!=='title'){draw14();requestAnimationFrame(frame);return}if(round===13&&typeof R12!=='undefined'&&R12&&R12.kaiju&&mode!=='title'){draw13();requestAnimationFrame(frame);return}if(round===12&&typeof R12!=='undefined'&&R12&&mode!=='title'){draw12();requestAnimationFrame(frame);return}if((round===10||round===11)&&typeof R10!=='undefined'&&R10&&mode!=='title'){draw10();requestAnimationFrame(frame);return}if(round===7&&mode!=='title'){drawWave7();requestAnimationFrame(frame);return}if(round===6&&lagoon&&mode!=='title'){drawLagoon();requestAnimationFrame(frame);return}if(round===5&&typeof draw5==='function'&&typeof R5!=='undefined'&&R5&&mode!=='title'){draw5();requestAnimationFrame(frame);return}if(round===4&&typeof draw4==='function'&&R4&&mode!=='title'){draw4();requestAnimationFrame(frame);return}if(scope&&mode==='play'){drawLens();requestAnimationFrame(frame);return}c.save();const impact=strikes.find(s=>s.state==='bolt'&&s.t<.22);
 if(mode==='play'&&impact&&!reduced.matches){const k=1-impact.t/.22;c.translate(2*k*Math.sin(impact.t*75),3*k*Math.cos(impact.t*65))}
 sky();let items=mode==='title'?[obstacle(.8,.3,8),obstacle(-1,.6,14)].map((r,i)=>({...r,a:time*.19+i})):rocks;const drawPilot=()=>{const [a,b]=project(x,y,3);c.strokeStyle='#141414';if(grace<=0||Math.floor(time*10)%2)pilot(a,b+3*Math.sin(time*3))};
const live=mode==='play'||mode==='paused';if(live)weatherBack();depth(items,r=>r.z>=3);shots.forEach(drawRocket);drawPilot();gustLines();depth(items,r=>r.z<3);fx(.5);if(live)strikes.forEach(drawStrike);if(live)weatherFront();c.restore();requestAnimationFrame(frame)}requestAnimationFrame(frame)

