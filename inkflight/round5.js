// Round 5 · Le gardien du ciel — after the Round 4 extraction the SOS pilot carries you over a skyline to a
// football pitch on the roof of a skyscraper (an imaginary stadium, Saudi Arabia 2034). You keep goal, wearing
// the rotor: Q/D across the goalmouth, Z lift, S down, Space / "Parade" to reach. 90-second exhibition match.
// Near full time a winged horse comes for you: F / "Monter" rides it out of the stadium (handoff to Round 6).
let R5=null;
const q5=new URLSearchParams(location.search);
const T5={clock:90,start:Number(q5.get('t5'))||0,force:(q5.get('shot5')||'').split(',').filter(Boolean)}; // test flags: ?t5=80 starts the clock late, ?shot5=low,curl,cross forces the attacks
const G5={gw:3.66,gh:2.44,br:.132,kz:.45,fw:34,fl:105,g:9.81};
const rr5=(a,b)=>a+Math.random()*(b-a),sm5=u=>u<=0?0:u>=1?1:u*u*(3-2*u),lerp5=(a,b,u)=>a+(b-a)*u;
const LINES5=[['sos','Regarde en bas, frère. Bienvenue en Arabie saoudite. Mondial 2034.'],['moi','En bas ? Je vois surtout le toit d’une tour.'],
 ['sos','Regarde mieux. Tu vois les deux poteaux ?'],['moi','Oui… mais il manque le gardien.'],['sos','C’est pour ça que je t’ai amené. Tiens, reprends ton rotor.'],
 ['moi','Et si je laisse passer le ballon ?'],['sos','Alors tu vas entendre trente mille personnes te le dire.']];

// ---------- sound (only with "Activer le son") ----------
function snd5(len,freq,lfo,gain,type='bandpass'){if(audioCtx?.state!=='running')return;const t0=audioCtx.currentTime,n=Math.ceil(audioCtx.sampleRate*len),buf=audioCtx.createBuffer(1,n,audioCtx.sampleRate),s=buf.getChannelData(0);
 for(let i=0;i<n;i++){const t=i/audioCtx.sampleRate;s[i]=(Math.random()*2-1)*(lfo?.55+.45*Math.sin(t*2*Math.PI*lfo):1)*Math.min(1,t/.02,(len-t)/(len*.6))}
 const src=audioCtx.createBufferSource(),fl=audioCtx.createBiquadFilter(),g=audioCtx.createGain();fl.type=type;fl.frequency.value=freq;fl.Q.value=.9;g.gain.value=gain;src.buffer=buf;src.connect(fl);fl.connect(g);g.connect(audioCtx.destination);src.start(t0)}
function whistle5(n=1,long=.32){if(audioCtx?.state!=='running')return;for(let i=0;i<n;i++){const t0=audioCtx.currentTime+i*(long+.12),o=audioCtx.createOscillator(),v=audioCtx.createOscillator(),vg=audioCtx.createGain(),g=audioCtx.createGain();
 o.frequency.value=2900;v.frequency.value=38;vg.gain.value=160;v.connect(vg);vg.connect(o.frequency);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.12,t0+.02);g.gain.setValueAtTime(.12,t0+long-.04);g.gain.linearRampToValueAtTime(0,t0+long);
 o.connect(g);g.connect(audioCtx.destination);o.start(t0);v.start(t0);o.stop(t0+long+.02);v.stop(t0+long+.02)}}
const roar5=(k=1)=>snd5(2.6*k,520,1.3,.32*k,'lowpass'),thud5=()=>snd5(.14,170,0,.6,'lowpass'),tip5=()=>snd5(.06,2600,0,.5),swish5=()=>snd5(.35,1400,0,.35),rotor5=()=>snd5(2.4,260,13,.25);

// ---------- start ----------
function startRound5(o={}){
 round=5;roundSelect.value='5';R4=null;scope=null;armed=false;rocks=[];flyers=[];shots=[];bits=[];rings=[];strikes=[];storm=null;rotorA=null;
 canvas.classList.remove('lens','scoped','grabok','grabnow','valley');keys.clear();drag=null;
 const crowd=[];const add=(x,y,z,side)=>crowd.push({x,y,z,side,sh:Math.random(),ph:Math.random()*6,a:Math.atan2(x,z-52.5)});
 for(let r=0;r<9;r++){const y=1+r*1.05,d=r*1.45;for(let z=-10;z<=116;z+=1.25)for(const s of [-1,1])add(s*(38+d)+rr5(-.2,.2),y,z+rr5(-.25,.25),'side');
  for(let x=-37;x<=37;x+=1.25){add(x+rr5(-.2,.2),y,111+d,'far');add(x+rr5(-.2,.2),y,-12-d,'near')}}
 const atk=[0,1,2,3].map(i=>({id:'a'+i,team:'atk',x:[-12,4,14,-3][i],z:[38,44,34,26][i],tx:0,tz:0,run:0,ph:i,kick:0})),
  def=[0,1,2].map(i=>({id:'d'+i,team:'def',x:[-8,2,10][i],z:[16,12,18][i],tx:0,tz:0,run:0,ph:i+.5,kick:0}));
 R5={phase:'fly',pt:0,from4:!!o.from4,crowd,players:[...atk,...def],atk,def,line:0,lineT:0,cam:{x:0,y:3,z:-7,pitch:.15},
  pilot:{x:0,y:7,z:-1,tilt:0,rotor:true},hand:0,
  M:{t:T5.start,score:0,saves:0,shots:0,A:null,wait:1.2,queue:T5.force.length?[...T5.force]:['low','curl','cross'],done:false,last:false,log:[],msg:null},
  ball:{x:4,y:G5.br,z:44,vx:0,vy:0,vz:0,curl:0,mode:'foot',owner:atk[1],trail:[],kin:null},
  K:{x:0,y:0,vx:0,vy:0,reach:null,cool:0,hold:0,ph:0},wave:null,erupt:0,shadow:null,horse:null,end:null,fx:[]};
 get('#hint').textContent=mobile?'Touche l’écran : suite · Passer':'Espace : suite · P : passer';
 if(R5.from4)pop5('Extraction réussie · le diamant a quitté la vallée !',3);
 rotor5()}
function log5(kind,o={}){R5.M.log.push({t:+R5.M.t.toFixed(2),kind,...o})}
function pop5(txt,d=1.6){R5.M.msg={txt,t:0,d}}

// ---------- camera ----------
function F5(){return Math.min(w*1.05,h*.95)}
function playCam5(){const F=F5();return {x:0,y:5,z:-Math.max(9,F*8.2/w),pitch:.26}} // just behind and above the keeper: posts, bar and the play beyond
function P5(X,Y,Z){const C=R5.cam,F=F5(),dx=X-C.x,dy=Y-C.y,dz=Z-C.z,cp=Math.cos(C.pitch),sp=Math.sin(C.pitch),zc=-dy*sp+dz*cp;
 if(zc<.25)return null;const yc=dy*cp+dz*sp;return [w/2+dx*F/zc,h*.42-yc*F/zc,F/zc]}
function lineW5(pts){let on=false;c.beginPath();for(const p of pts){const q=P5(...p);if(!q){on=false;continue}on?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);on=true}c.stroke()}
function poly5(pts){c.beginPath();let n=0;for(const p of pts){const C=R5.cam;const q=P5(p[0],p[1],Math.max(p[2],C.z+.6));if(!q)continue;n++?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}c.closePath()}

// ---------- update ----------
function update5(dt){const S=R5;if(S.hitstop>0){S.hitstop-=dt;return}S.pt+=dt;S.erupt=Math.max(0,S.erupt-dt);if(S.wave)S.wave.t+=dt;if(S.M.msg&&(S.M.msg.t+=dt)>S.M.msg.d)S.M.msg=null;
 for(const p of S.fx)p.t+=dt;S.fx=S.fx.filter(p=>p.t<p.d);
 if(S.phase==='fly'){if(S.pt>3&&!S.whistled){S.whistled=true;whistle5(1,.45)}S.pilot.tilt=sm5((S.pt-3.2)/1.3)*.35;if(S.pt>4.5)phase5('reveal')}
 else if(S.phase==='reveal'){const u=sm5(S.pt/4.5);S.cam={x:lerp5(-70,0,u),y:lerp5(230,16,u),z:lerp5(-190,-14,u),pitch:lerp5(.72,.62,u)};if(S.pt>4.5)phase5('talk')}
 else if(S.phase==='talk'){S.cam={x:0,y:16,z:-14,pitch:.62};S.lineT+=dt;S.pilot.y=7+Math.sin(S.pt*2)*.15;const L=LINES5[S.line];if(S.lineT>2.4+L[1].length*.045)advance5()}
 else if(S.phase==='lower'){const u=S.pt,C=playCam5(),k=sm5(u/2.6);S.cam={x:0,y:lerp5(16,C.y,k),z:lerp5(-14,C.z,k),pitch:lerp5(.62,C.pitch,k)};
  const P=S.pilot;if(u<1.6){const e=sm5(u/1.6);P.x=0;P.y=lerp5(7,2.6,e);P.z=lerp5(-1,G5.kz,e)}
  else{S.hand=clamp((u-1.6)/.6,0,1);if(u>2.2){const e=sm5((u-2.2)/1.6);P.x=lerp5(0,36,e);P.y=lerp5(2.6,22,e);P.z=lerp5(G5.kz,30,e);P.tilt=-.3}}
  stepPlayers5(dt,true);if(u>3.8){phase5('play');whistle5(1,.5);pop5('Coup d’envoi !',1.4);log5('kickoff')}}
 else if(S.phase==='play'||S.phase==='final'){S.cam=playCam5();match5(dt)}
 else if(S.phase==='horse')horse5(dt)}
function phase5(p){const S=R5;S.phase=p;S.pt=0;
 if(p==='talk'){S.line=0;S.lineT=0;S.cam={x:0,y:16,z:-14,pitch:.62}}
 if(p==='lower'){S.erupt=Math.max(S.erupt,2.5);S.pilot={x:0,y:7,z:-1,tilt:0,rotor:true};S.hand=0}
 if(p==='play')get('#hint').textContent=mobile?'◀ ▶ ▲ ▼ · Poing · Pied · Parade':'Q / D · Z monter · S descendre · K poing · L pied · Espace parade'}
function advance5(){const S=R5;if(S.phase==='fly')return phase5('reveal');if(S.phase==='reveal')return phase5('talk');if(S.phase!=='talk')return;
 if(S.lineT<.25)return; // a deliberate tap, not a double fire
 S.line++;S.lineT=0;if(S.line===LINES5.length-1){S.erupt=3.2;roar5(1.3)}if(S.line>=LINES5.length){S.line=LINES5.length-1;phase5('lower')}}
function skip5(){const S=R5;if(!S||!['fly','reveal','talk'].includes(S.phase))return;log5('skip');S.erupt=2.5;roar5(1);phase5('lower')}

// ---------- the match ----------
function match5(dt){const S=R5,M=S.M,b=S.ball;
 if(!M.done)M.t+=dt;
 if(M.t>=80&&!S.shadow){S.shadow={t:0};pop5('Une ombre d’ailes balaie le terrain…',2.4);log5('shadow')}if(S.shadow)S.shadow.t+=dt;
 if(M.t>=T5.clock&&!M.last){M.last=true;log5('time-up');if(M.A)M.A.last=true;else newAttack5()} // at 90′ the play in progress (or one more) is the last shot
 keeper5(dt);
 if(!M.A){M.wait-=dt;if(M.wait<=0){if(M.last)return fullTime5();newAttack5()}}
 else attack5(dt);
 ball5(dt);stepPlayers5(dt,false)}
function newAttack5(){const S=R5,M=S.M;const type=M.queue.length?M.queue.shift():(M.last?'curl':['low','curl','cross','low','curl'][Math.floor(Math.random()*5)]);
 const b=S.ball;let owner=b.mode==='foot'&&b.owner?.team==='atk'?b.owner:null;
 if(!owner){owner=S.atk[0];owner.x=rr5(-8,8);owner.z=rr5(40,46);b.mode='foot';b.owner=owner;b.x=owner.x;b.z=owner.z;b.y=G5.br}
 b.trail=[];b.curl=0;b.inNet=false;
 M.A={type,stage:'build',t:0,passes:1+Math.floor(Math.random()*2),last:M.last,contact:false,saved:false,scored:false,shooter:null};M.shots++;log5('attack',{type,last:M.last});
 const A=M.A,sh=S.atk.filter(p=>p!==owner)[Math.floor(Math.random()*3)],sp=shootSpot5(type);A.shooter=sh;A.spot=sp;sh.tx=sp.x;sh.tz=sp.z; // the shooter makes his run during the build-up
 if(type==='cross'){const st=S.atk.filter(p=>p!==owner&&p!==sh)[0];A.striker=st;A.far=-Math.sign(sp.x);st.tx=A.far*rr5(1.4,2.6);st.tz=7}}
function shootSpot5(type){const sd=Math.random()<.5?-1:1;return type==='low'?{x:rr5(-5,5),z:rr5(14,17)}:type==='curl'?{x:sd*rr5(8,11),z:rr5(19,22)}:{x:sd*rr5(20,24),z:rr5(6,10)}}
function attack5(dt){const S=R5,M=S.M,A=M.A,b=S.ball;A.t+=dt;
 if(A.stage==='build'){const o=b.owner;if(b.mode==='foot'&&A.t>rr5(.7,1.1)){A.t=0;
   if(A.passes>0){A.passes--;const pool=S.atk.filter(p=>p!==o&&p!==A.shooter&&p!==A.striker),to=pool[Math.floor(Math.random()*pool.length)];to.tx=clamp(o.x+rr5(-14,14),-26,26);to.tz=clamp(o.z+rr5(-9,3),24,48);passTo5(o,to,{x:to.tx,z:to.tz})}
   else A.stage='final'}}
 else if(A.stage==='final'){const sh=A.shooter;if(b.mode==='foot'&&Math.hypot(sh.x-sh.tx,sh.z-sh.tz)<4.5&&A.t>.5){passTo5(b.owner,sh,A.spot);A.stage='pass'}}
 else if(A.stage==='pass'){if(b.mode==='foot'&&b.owner===A.shooter){A.stage='touch';A.t=0;log5('touch',{type:A.type});const sh=A.shooter,d=Math.hypot(sh.x,sh.z)||1;b.kin={fx:b.x,fz:b.z,tx:sh.x-sh.x/d*.7,tz:sh.z-sh.z/d*.7,T:.4,t:0};b.mode='kin';b.after='foot'}}
 else if(A.stage==='touch'){if(A.t>.55){A.stage='windup';A.t=0;A.shooter.kick=-1}}
 else if(A.stage==='windup'){if(A.t>.35){A.shooter.kick=1;kick5(A)}}
 else if(A.stage==='header'){const st=A.striker;st.tz=Math.max(1.6,st.tz);
  const hd=[st.x,1.75,st.z];if(b.mode==='phys'&&!A.touched&&Math.hypot(b.x-hd[0],b.y-hd[1],b.z-hd[2])<.55){A.headed=true;header5(A)}
  else if(b.mode==='phys'&&b.z<st.z-1.2&&!A.headed&&!A.touched){A.stage='flight'}}
 else if(A.stage==='rebound'){const near=[...S.players].sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z));
  for(const p of S.players){if(p===near[0]||p===near[1]){p.tx=b.x;p.tz=b.z}}
  const first=near[0];if(Math.hypot(first.x-b.x,first.z-b.z)<.6&&b.y<.6&&b.mode==='phys'){
   if(first.team==='atk'){log5('rebound-shot');A.stage='windup';A.t=.15;A.shooter=first;A.type='low';A.reb=true;b.mode='foot';b.owner=first;first.kick=-1;A.contact=A.saved=A.touched=A.post=false;A.contactKind=null;R5.M.shots++}
   else{log5('cleared');b.mode='kin';b.kin={fx:b.x,fz:b.z,tx:rr5(-20,20),tz:60,T:1.4,t:0,lob:6};b.after='gone';A.stage='dead';A.t=0;pop5('Dégagé',1)}}}
 if(A.stage==='flight'||A.stage==='header'||A.stage==='rebound'){ // the ball's fate
  if(b.mode==='phys'){const sp=Math.hypot(b.vx,b.vy,b.vz);
   if(!A.scored&&b.z<-G5.br&&Math.abs(b.x)<G5.gw-G5.br&&b.y<G5.gh-G5.br)goal5(A);
   else if(!A.scored&&b.z<-G5.br-.05){out5(A,'Sortie de but')}
   else if(Math.abs(b.x)>G5.fw+1||b.z>G5.fl){out5(A,'Touche')}
   else if(A.contact&&b.z>22&&b.vz>0){A.stage='dead';A.t=.6;resolveSave5(A);pop5('Dégagé !',1);log5('cleared-far')} // struck well clear: play restarts
   else if(A.stage!=='rebound'&&A.contact&&b.z>1&&sp<9&&b.y<1){resolveSave5(A);A.stage='rebound';log5('rebound')}
   else if(A.stage==='flight'&&!A.contact&&b.z>1.5&&sp<2.5){A.stage='rebound'}}}
 if(A.stage==='dead'&&A.t>(A.scored?2.6:1.6)){resolveSave5(A);if(b.mode==='held'||b.mode==='kin')return;endAttack5()}}
function endAttack5(){const S=R5,M=S.M,b=S.ball;M.A=null;M.wait=M.last?.8:1.2;
 if(b.mode==='foot'&&b.owner?.team==='def'){const to=S.atk[0],d=b.owner;to.tx=rr5(-10,10);to.tz=44;b.mode='kin';b.kin={fx:b.x,fz:b.z,tx:to.tx,tz:to.tz,T:1.8,t:0,lob:9};b.after='foot';b.next=to;d.kick=1;if(!M.last)M.wait=2.2;log5('long-ball')} // the ball goes back into play upfield
 else if(!(b.mode==='foot'&&b.owner?.team==='atk')){b.inNet=false;const o=S.atk[0];o.x=rr5(-6,6);o.z=46;b.mode='foot';b.owner=o;b.x=o.x;b.z=46;b.y=G5.br}} // restart: kick-off or goal kick
function resolveSave5(A){const M=R5.M;if(A.contact&&!A.scored&&!A.saved){A.saved=true;M.saves++;log5('save',{how:A.contactKind})}}
function passTo5(from,to,spot){const b=R5.ball,d=Math.hypot(spot.x-b.x,spot.z-b.z);b.mode='kin';b.kin={fx:b.x,fz:b.z,tx:spot.x,tz:spot.z,T:Math.max(.5,d/15),t:0};b.after='foot';b.next=to;from.kick=1}
function kick5(A){const S=R5,b=S.ball,K=S.K,sh=A.shooter;b.mode='phys';b.owner=null;b.trail=[];b.y=G5.br;b.x=sh.x;b.z=sh.z-.4;
 const away=Math.abs(K.x)>.6?-Math.sign(K.x):(Math.random()<.5?-1:1);
 if(A.type==='low'){aim5(b,away*rr5(1.6,3.2),rr5(.15,.35),0,A.reb?.66:clamp(Math.hypot(b.x,b.z)/16,.85,1.15),0);A.stage='flight';log5('shot',{type:'low'})}
 else if(A.type==='curl'){const sd=Math.sign(b.x)||1,cu=-sd*rr5(5,7);aim5(b,-sd*rr5(2.6,3.25),rr5(1.85,2.25),0,1.12,cu);A.stage='flight';log5('shot',{type:'curl'})}
 else{const st=A.striker,tx=A.far*rr5(1.3,2.4);st.tx=tx;st.tz=1.5;aim5(b,tx,1.95,1.0,1.15,-Math.sign(b.x)*3);A.stage='header';log5('cross')}
 snd5(.08,700,0,.4)}
function header5(A){const S=R5,b=S.ball,K=S.K;const away=Math.abs(K.x)>.5?-Math.sign(K.x):-Math.sign(b.x)||1,miss=Math.random()<.2;
 aim5(b,miss?away*rr5(4,5):away*rr5(1.2,3),rr5(.4,1.9),0,.42,0);A.stage='flight';log5('header',{miss});snd5(.06,900,0,.4)}
function aim5(b,x,y,z,T,curl){b.curl=curl;b.spin=clamp(curl*2.2,-14,14)+rr5(-2,2);b.vx=(x-b.x-.5*curl*T*T)/T;b.vz=(z-b.z)/T;b.vy=(y-b.y+.5*G5.g*T*T)/T;b.mode='phys'}
function goal5(A){const S=R5,M=S.M;A.scored=true;M.score++;S.ball.inNet=true;A.stage='dead';A.t=0;S.erupt=3;S.fx.push({kind:'net',t:0,d:1.2,x:S.ball.x,y:S.ball.y});pop5('BUT !',2.2);swish5();roar5(1.4);whistle5(1,.3);log5('goal',{score:M.score})}
function out5(A,txt){A.stage='dead';A.t=0;resolveSave5(A);pop5(A.saved?'Arrêt !':txt,1.2);log5('out',{txt})}

function ball5(dt){const S=R5,b=S.ball;
 if(b.mode==='foot'){const o=b.owner;if(o){b.x=o.x+Math.sin(time*7)*.15*(o.run>.5);b.z=o.z-.35;b.y=G5.br}}
 else if(b.mode==='held'){const K=S.K;b.x=K.x;b.y=K.y+1.15;b.z=G5.kz-.05}
 else if(b.mode==='kin'){const k=b.kin;k.t+=dt;const u=Math.min(1,k.t/k.T);b.x=lerp5(k.fx,k.tx,u);b.z=lerp5(k.fz,k.tz,u);b.y=G5.br+(k.lob||0)*Math.sin(Math.PI*u)*.5;
  if(u>=1){if(b.after==='foot'&&b.next){b.mode='foot';b.owner=b.next;b.next=null}else if(b.after==='foot'){b.mode='phys';b.vx=b.vy=b.vz=0}else if(b.after==='gone'){b.mode='phys';b.vx=b.vz=0;b.vy=0}}}
 else if(b.mode==='phys'){for(let i=0;i<4;i++){const s=dt/4;
   if(b.y>G5.br+.01){b.vy-=G5.g*s;b.vx+=b.curl*s}else{b.vx*=1-.8*s;b.vz*=1-.8*s}
   b.x+=b.vx*s;b.y+=b.vy*s;b.z+=b.vz*s;
   if(b.y<G5.br){b.y=G5.br;if(b.vy<-1.2)b.vy=-b.vy*.45;else b.vy=0}
   frame5(b);contact5(b);if(b.mode!=='phys')break}
  if(b.inNet){b.x=clamp(b.x,-G5.gw+G5.br,G5.gw-G5.br);b.y=Math.min(b.y,G5.gh-G5.br);if(Math.abs(b.x)>=G5.gw-G5.br-.01)b.vx*=-.2}
  if(b.z<0&&Math.abs(b.x)<G5.gw&&b.y<G5.gh){ // inside the net: it takes the pace off
   if(b.z<-1.6){b.z=-1.6;b.vz=Math.abs(b.vz)*.1}b.vx*=1-3*dt;b.vz*=1-3*dt;if(b.y>G5.gh-.3)b.vy=Math.min(b.vy,0)}
  b.trail.push([b.x,b.y,b.z]);if(b.trail.length>9)b.trail.shift()
  const ground=b.y<G5.br+.02,want=ground?clamp(-b.vx/G5.br*.12,-14,14):clamp(b.curl*2.2,-14,14);b.spin=(b.spin||0)+(want-(b.spin||0))*Math.min(1,dt*(ground?6:1.2))} // sidespin from the curl, roll on the grass
 b.rot=(b.rot||0)+(b.spin||0)*dt}
function frame5(b){const r=G5.br+.06; // posts and crossbar ring the ball back into play
 for(const sx of [-G5.gw,G5.gw]){const dx=b.x-sx,dz=b.z;if(b.y<G5.gh&&Math.hypot(dx,dz)<r){const n=Math.hypot(dx,dz)||1,nx=dx/n,nz=dz/n,dot=b.vx*nx+b.vz*nz;if(dot<0){b.vx-=1.7*dot*nx;b.vz-=1.7*dot*nz;b.x=sx+nx*r;b.z=nz*r;postHit5()}}}
 if(Math.abs(b.x)<G5.gw){const dy=b.y-G5.gh,dz=b.z;if(Math.hypot(dy,dz)<r){const n=Math.hypot(dy,dz)||1,ny=dy/n,nz=dz/n,dot=b.vy*ny+b.vz*nz;if(dot<0){b.vy-=1.7*dot*ny;b.vz-=1.7*dot*nz;b.y=G5.gh+ny*r;b.z=nz*r;postHit5()}}}}
function postHit5(){const A=R5.M.A;if(A&&!A.post){A.post=true;pop5('Poteau !',1);snd5(.25,1900,0,.35);log5('post')}}

// ---------- the keeper ----------
function keeper5(dt){const S=R5,K=S.K,b=S.ball;K.ph+=dt;K.cool-=dt;
 const ax=keys.has('ArrowRight')-keys.has('ArrowLeft'),up=keys.has('ArrowUp'),down=keys.has('ArrowDown');
 K.vx+=(ax*5.6-K.vx)*Math.min(1,dt*(ax?9:7));K.x=clamp(K.x+K.vx*dt,-G5.gw+.25,G5.gw-.25);
 K.vy=up?2.6:down?-4.2:(K.y>0?-.9:0);K.y=clamp(K.y+K.vy*dt,0,1.6); // the rotor: Z lifts, S comes down, otherwise a slow sink
 if(K.reach){const R=K.reach;R.t+=dt;if(R.t>.72)K.reach=null}
 K.scool=(K.scool||0)-dt;if(K.strike){const T=K.strike;T.t+=dt;if(T.t>STRIKE5[T.kind].dur){if(!T.hit)log5(T.kind+'-miss',{md:+(T.md??9).toFixed(2)});K.strike=null}}
 if(b.mode==='held'){K.hold-=dt;if(K.hold<=0)throw5()}}
// ---------- active strikes: K / Poing and L / Pied, on Round 1's timing (punch live .29 s / cool .4 s, kick .38 s / .56 s) ----------
const STRIKE5={punch:{dur:.29,cool:.4,peak:.1,hold:.19,live:.22,reach:1.35,r:.15},kick:{dur:.38,cool:.56,peak:.15,hold:.26,live:.3,reach:1.15,r:.16}};
function hip5(){const K=R5.K;return [K.x,K.y+.95,G5.kz]}
function closest5(o,T){const b=R5.ball;if(b.mode!=='phys')return null;let p={...b},best=null,bd=1e9;for(let i=1;i<=T*240;i++){const s=1/240;if(p.y>G5.br)p.vy-=G5.g*s,p.vx+=p.curl*s;p.x+=p.vx*s;p.y=Math.max(G5.br,p.y+p.vy*s);p.z+=p.vz*s;
 const d=Math.hypot(p.x-o[0],p.y-o[1],p.z-o[2]);if(d<bd){bd=d;best=[p.x,p.y,p.z]}}return best&&{p:best,d:bd}}
function strike5(kind){const S=R5;if(!S||mode!=='play'||(S.phase!=='play'&&S.phase!=='final'))return;const K=S.K;if(K.strike||K.reach||S.ball.mode==='held'||K.scool>0)return;
 const C=STRIKE5[kind],o=kind==='punch'?shoulder5():hip5(),cl=closest5(o,.5);
 let tgt=cl&&cl.d<C.reach+.7?cl.p:null;const side=tgt?Math.sign(tgt[0]-K.x)||1:Math.sign(K.vx)||(K.x>0?-1:1);
 if(!tgt)tgt=kind==='punch'?[K.x+side*.75,o[1]+.3,G5.kz+.35]:[K.x+side*.8,K.y+.3,G5.kz+.3]; // nothing near: a swing at the air, toward where you lean
 const v=[tgt[0]-o[0],tgt[1]-o[1],tgt[2]-o[2]],n=Math.hypot(...v)||1;K.strike={kind,t:0,dir:v.map(q=>q/n),L:Math.min(C.reach,n),side,hit:false};K.scool=C.cool;
 log5(kind,{L:+Math.min(C.reach,n).toFixed(2)});snd5(.07,kind==='punch'?520:300,0,.18)}
function strikePt5(){const K=R5.K,T=K.strike;if(!T)return null;const C=STRIKE5[T.kind],t=T.t,e=t<C.peak?t/C.peak:t<C.hold?1:Math.max(0,1-(t-C.hold)/(C.dur-C.hold));
 if(T.kind==='punch'){const o=shoulder5();o[0]+=T.side*.12;return {p:[o[0]+T.dir[0]*T.L*e,o[1]+T.dir[1]*T.L*e,o[2]+T.dir[2]*T.L*e],e,live:t<C.live&&e>.2,kind:'punch'}}
 const o=hip5(),back=[-T.side*.35,-1,-.25],d=back.map((q,i)=>q+(T.dir[i]-q)*e),n=Math.hypot(...d)||1,len=lerp5(.85,T.L,e); // the leg swings from under the hips out to the ball
 return {p:[o[0]+d[0]/n*len,o[1]+d[1]/n*len,o[2]+d[2]/n*len],e,live:t<C.live&&e>.25,kind:'kick'}}
function strikeHit5(b,P,A){const S=R5,K=S.K,T=K.strike,sp=Math.hypot(b.vx,b.vy,b.vz);T.hit=true;A.contact=true;A.touched=true;A.contactKind=P.kind;
 const aw=[b.x-P.p[0],b.y-P.p[1],b.z-P.p[2]],an=Math.hypot(...aw)||1;let n=aw.map((q,i)=>q/an*.7+T.dir[i]*.6+[0,P.kind==='punch'?.35:.2,.55][i]);n[2]=Math.max(n[2],.45);const nn=Math.hypot(...n);n=n.map(q=>q/nn); // away from the point of impact
 const v=clamp(sp*.45+(P.kind==='kick'?12:10),10,24);b.vx=n[0]*v;b.vy=n[1]*v;b.vz=n[2]*v;b.curl=0;b.spin=(P.kind==='kick'?-1:1)*T.side*14;b.y=Math.max(b.y,G5.br+.01);
 S.fx.push({kind:'ink',t:0,d:.3,x:P.p[0]*.4+b.x*.6,y:P.p[1]*.4+b.y*.6,z:P.p[2]*.4+b.z*.6,seed:Math.random()*6});S.hitstop=.05;
 snd5(.09,P.kind==='punch'?380:160,0,.6,'lowpass');pop5(P.kind==='punch'?'Poing !':'Dégagé du pied !',1.1);log5(P.kind+'-hit',{q:+(Math.hypot(...aw)).toFixed(2),y:+b.y.toFixed(2)})}
function shoulder5(){const K=R5.K;return [K.x,K.y+1.2,G5.kz]} // reach from the chest: a dive covers the ground as well as the top corner
function parade5(){const S=R5;if(!S||mode!=='play')return;if(['fly','reveal','talk'].includes(S.phase))return advance5();
 if(S.phase!=='play'&&S.phase!=='final')return;const K=S.K;if(K.reach||K.strike||K.cool>0||S.ball.mode==='held')return;
 const b=S.ball,sh=shoulder5();let best=null,bd=1e9;
 if(b.mode==='phys'){let p={...b};for(let i=1;i<=144;i++){const s=1/240;if(p.y>G5.br)p.vy-=G5.g*s,p.vx+=p.curl*s;p.x+=p.vx*s;p.y=Math.max(G5.br,p.y+p.vy*s);p.z+=p.vz*s;const d=Math.hypot(p.x-sh[0],p.y-sh[1],p.z-sh[2]);if(d<bd){bd=d;best=[p.x,p.y,p.z]}}}
 if(!best)best=[K.x+Math.sign(K.vx||0)*.6,K.y+2.1,G5.kz+.4];
 const v=[best[0]-sh[0],best[1]-sh[1],best[2]-sh[2]],n=Math.hypot(...v)||1,L=Math.min(1.55,n);
 K.reach={t:0,dir:v.map(q=>q/n),L,hit:false};K.cool=.95;log5('parade',{L:+L.toFixed(2),gap:+(n-L).toFixed(2)})}
function hands5(){const K=R5.K,sh=shoulder5();if(!K.reach)return null;const R=K.reach,e=R.t<.12?R.t/.12:R.t<.42?1:Math.max(0,1-(R.t-.42)/.3);
 return {p:[sh[0]+R.dir[0]*R.L*e,sh[1]+R.dir[1]*R.L*e,sh[2]+R.dir[2]*R.L*e],live:R.t<.42,hold:R.t>=.1&&R.t<.42}}
function contact5(b){const S=R5,K=S.K,M=S.M,A=M.A;if(!A||A.scored||b.mode!=='phys')return;
 const P=strikePt5();if(P&&!K.strike.hit){const dd=Math.hypot(b.x-P.p[0],b.y-P.p[1],b.z-P.p[2]);K.strike.md=Math.min(K.strike.md??9,dd);if(P.live&&dd<STRIKE5[P.kind].r+G5.br)return strikeHit5(b,P,A)} // the fist or foot has to meet the ball
 const H=hands5(),sp=Math.hypot(b.vx,b.vy,b.vz);
 if(H&&H.live&&!K.reach.hit){const d=Math.hypot(b.x-H.p[0],b.y-H.p[1],b.z-H.p[2]),rad=.26+G5.br;
  if(d<rad){K.reach.hit=true;A.contact=true;A.touched=true;const rel=[H.p[0]-b.x,H.p[1]-b.y,H.p[2]-b.z],u=[b.vx/(sp||1),b.vy/(sp||1),b.vz/(sp||1)],cx=rel[1]*u[2]-rel[2]*u[1],cy=rel[2]*u[0]-rel[0]*u[2],cz=rel[0]*u[1]-rel[1]*u[0],q=Math.min(1,Math.hypot(cx,cy,cz)/rad), // how centred: the ball's line past the gloves, not where it first touched
   stretch=K.reach.L,high=H.p[1]>2;
   if(H.hold&&q<.7&&sp<26&&!high){b.mode='held';K.hold=1.1;A.contactKind='catch';A.stage='dead';A.t=-.4;resolveSave5(A);thud5();pop5('Arrêt !',1.2);S.fx.push({kind:'catch',t:0,d:.5});log5('catch',{q:+q.toFixed(2)});
    if(stretch>1.1)wave5();return}
   // fingertip: the ball keeps some pace but is turned away from the goal
   const out=Math.sign(b.x-K.x)||1;b.vz=Math.abs(b.vz)*.35+rr5(1.5,3);b.vx=out*Math.abs(b.vx)*.5+out*rr5(1.5,3.5);b.vy=high?Math.abs(b.vy)*.4+rr5(2.5,4):Math.abs(b.vy)*.3+rr5(.5,2);b.curl=0;
   A.contactKind='tip';tip5();pop5(high?'Parade du bout des doigts !':'Repoussé !',1.4);S.fx.push({kind:'tip',t:0,d:.4,x:b.x,y:b.y,z:b.z});log5('tip',{q:+q.toFixed(2),high});if(high||stretch>1)wave5();return}}
 // the body blocks a ball it did not reach for
 const top=K.y+1.75,cy=clamp(b.y,K.y+.1,top);if(Math.hypot(b.x-K.x,b.y-cy,b.z-G5.kz)<.22+G5.br&&b.vz<0){A.contact=true;A.touched=true;A.contactKind='body';b.vz=-b.vz*.4+1.5;b.vx+=(b.x-K.x)*6;b.vy=Math.abs(b.vy)*.3+1;thud5();pop5('Bloqué !',1);log5('block')}}
function throw5(){const S=R5,b=S.ball,M=S.M,d=S.def[Math.floor(Math.random()*3)];d.tx=rr5(-16,16);d.tz=rr5(12,18);
 b.mode='kin';b.kin={fx:b.x,fz:b.z,tx:d.tx,tz:d.tz,T:1,t:0,lob:2.2};b.after='foot';b.next=d;log5('throw');
 if(M.A){M.A.stage='dead';M.A.t=.9}
}
function wave5(){const S=R5;if(S.wave&&S.wave.t<3)return;S.wave={t:0};roar5(1.1);log5('wave')}
function fullTime5(){const S=R5,M=S.M;M.done=true;S.phase='horse';S.pt=0;whistle5(3,.42);pop5('Coup de sifflet final · '+'0 – '+M.score,3);log5('fulltime',{score:M.score,saves:M.saves});
 S.horse={state:'circle',t:0,x:-40,y:30,z:100,face:1,flap:0,fold:0,rider:false};get('#hint').textContent='Un cheval ailé tourne autour des projecteurs…'}

// ---------- outfield players ----------
function stepPlayers5(dt,idle){const S=R5,b=S.ball,A=S.M.A;
 for(const p of S.players){p.kick*=Math.pow(.02,dt);
  if(idle||!A){p.tx=p.team==='atk'?clamp(p.x,-22,22):clamp(b.x*.5+(p.id==='d0'?-8:p.id==='d1'?0:8),-20,20);if(p.team==='atk')p.tz=clamp(p.z,24,48);else p.tz=14}
  else if(p.team==='def'&&A.stage!=='rebound'){const m=S.atk[{d0:3,d1:2,d2:1}[p.id]]||S.atk[0];p.tx=m.x*.85;p.tz=Math.max(4,m.z*.7)}
  else if(p.team==='atk'&&b.owner===p&&b.mode==='foot'&&A.stage==='build'){p.tx=p.x;p.tz=p.z-1.5}
  const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz),v=Math.min(d*2,p.team==='atk'?7:6.4);
  if(d>.05){p.x+=dx/d*v*dt;p.z+=dz/d*v*dt}p.run=v/7;p.ph+=dt*(3+v*1.6)}}

// ---------- the winged horse ----------
function horse5(dt){const S=R5,H=S.horse,K=S.K;H.t+=dt;
 const want=H.state==='circle'||H.state==='glide'?{x:0,y:6,z:-12,pitch:-.05}:H.state==='fly'?{x:0,y:6,z:-12,pitch:lerp5(.04,-.14,sm5(H.t/3.5))}:{x:0,y:4,z:-Math.max(10,F5()*12/w),pitch:.08}; // on a narrow phone it pulls back further so horse and goal both fit
 const k=Math.min(1,dt*1.6);for(const q of ['x','y','z','pitch'])S.cam[q]+=(want[q]-S.cam[q])*k; // the camera pulls back to follow the horse
 for(const p of S.players){p.tx=p.x;p.tz=p.z}stepPlayers5(dt,false);K.vx=0;
 if(H.state==='circle'){const a=-Math.PI+H.t*.9;H.x=Math.cos(a)*40;H.z=96+Math.sin(a)*16;H.y=28+Math.sin(H.t*1.3)*2;H.face=Math.sign(-Math.sin(a))||1;H.flap+=dt*7;
  if(H.t>5.2){H.state='glide';H.t=0;H.from=[H.x,H.y,H.z];log5('horse-circle')}}
 else if(H.state==='glide'){const u=sm5(H.t/3),[x0,y0,z0]=H.from;H.x=lerp5(x0,4.9,u);H.y=lerp5(y0,0,u);H.z=lerp5(z0,1.3,u);H.face=Math.sign(4.9-x0)||1;H.flap+=dt*(7-5*u);
  if(H.t>3){H.state='land';H.t=0;H.y=0;log5('horse-landed');pop5('Le cheval ailé se pose et replie ses ailes',2.4)}}
 else if(H.state==='land'){H.fold=Math.min(1,H.t/.8);H.face=-1;if(H.t>.8){H.state='wait';H.t=0;get('#hint').textContent=mobile?'Monter : attrape la crinière':'F : monter — attrape la crinière'}}
 else if(H.state==='mount'){const u=H.t;K.x=lerp5(K.mx,4.45,sm5(u/.6));K.y=u<.6?Math.sin(Math.PI*u/.6)*.4:lerp5(0,.95,sm5((u-.6)/.7));
  if(u>1.3){H.rider=true;H.state='fly';H.t=0;H.from=[H.x,H.y,H.z];roar5(1.4);S.erupt=4;log5('takeoff')}}
 else if(H.state==='fly'){const u=H.t,e=sm5(u/4.2),[x0,y0,z0]=H.from;H.fold=Math.max(0,1-u/.5);H.flap+=dt*8;H.face=1;H.x=lerp5(x0,-6,e);H.y=y0+e*44+Math.sin(u*3)*.3;H.z=lerp5(z0,124,e);
  if(u>3.6&&!S.end){S.end={t:0};log5('end')}}
 if(S.end){S.end.t+=dt;if(S.end.t>3.2&&mode==='play'){startLagoon()}}}
function mount5(){const S=R5;if(!S||mode!=='play'||S.phase!=='horse'||S.horse?.state!=='wait')return;S.horse.state='mount';S.horse.t=0;S.K.mx=S.K.x;S.K.reach=null;get('#hint').textContent='';log5('mount')}

// ---------- drawing ----------
function draw5(){const S=R5;c.lineJoin=c.lineCap='round';
 const play=S.phase==='play'||S.phase==='final';canvas.classList.toggle('r5',true);canvas.classList.toggle('r5intro',['fly','reveal','talk'].includes(S.phase));canvas.classList.toggle('r5play',play);canvas.classList.toggle('r5horse',S.phase==='horse'&&S.horse?.state==='wait');
 c.fillStyle='white';c.fillRect(0,0,w,h);
 if(S.phase==='fly'){flyScene5();overlay5();return}
 world5();
 if(S.phase==='talk'){const L=LINES5[S.line],P=S.pilot,who=L[0]==='sos'?P5(P.x,P.y+.55,P.z):P5(P.x+.1,P.y-1.3,P.z);if(who)bubble5(who[0],who[1],L[1],L[0])}
 overlay5()}
function flyScene5(){const S=R5,u=S.pt,fade=1-sm5((u-.4)/3);
 c.save();c.strokeStyle='#9a9a9a';c.lineWidth=1.2;c.globalAlpha=fade; // the mountain ridges fade…
 for(let k=0;k<3;k++){c.beginPath();for(let i=0;i<=12;i++){const X=i/12*w,Y=h*(.62+k*.08)-Math.abs(Math.sin(i*1.7+k*2.1))*h*(.16-k*.03);i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()}
 c.globalAlpha=1-fade;c.strokeStyle='#8a8a8a'; // …into a skyline
 for(let i=0;i<16;i++){const bw=w*(.035+.02*((i*7)%3)),bx=(i/16)*w*1.05-w*.02,bh=h*(.12+.22*((i*37)%11)/11)+(i===8?h*.2:0),by=h*.82;c.strokeRect(bx,by-bh,bw,bh);for(let j=1;j<bh/14;j++)line([[bx+3,by-j*14],[bx+bw-3,by-j*14]])}
 c.restore();
 const s=shipScale*.85,P=S.pilot,px=w*.5+Math.sin(u*.8)*w*.03,py=h*.3;sosPilot5(px,py,s,P.tilt,true);hanger5(px+6*s,py+52*s,s,Math.sin(u*2.1)*.12,true);
 if(u<2.6){c.save();c.font='italic 15px Georgia';c.fillStyle='#555';c.textAlign='center';c.globalAlpha=Math.min(1,u)*(1-sm5((u-2)/.6));c.fillText('… un grondement au loin, comme un autre rotor',w/2,h*(w<520?.7:.88));c.restore()}
 if(u>3&&u<4.4){c.save();c.font='bold 16px monospace';c.textAlign='center';c.fillStyle='#151515';c.fillText('— FUIIIT ! —',w/2,h*(w<520?.7:.88));c.restore()}}
function world5(){const S=R5,C=S.cam,high=C.y>25;
 if(high)city5();
 // roof slab and the building's edge
 c.strokeStyle='#2b2b2b';c.lineWidth=1.6;c.fillStyle='#fbfbfb';poly5([[-56,0,-32],[56,0,-32],[56,0,138],[-56,0,138]]);c.fill();c.stroke();
 lineW5([[-56,1.2,-32],[56,1.2,-32]]);lineW5([[-56,1.2,-32],[-56,1.2,138]]);lineW5([[56,1.2,-32],[56,1.2,138]]);
 pitch5();stands5();lights5();
 const items=[];for(const p of S.players)items.push([p.z,()=>man5(p)]);
 const b=S.ball;items.push([b.z,()=>ball5d(b)]);items.push([G5.kz,()=>keeper5d()]);items.push([0,()=>posts5()]);items.push([-1,()=>net5()]);
 if(['talk','lower'].includes(S.phase)||(S.phase==='reveal'&&S.pt>2)){const P=S.pilot;items.push([P.z-.01,()=>pilot5d()])}
 if(S.horse)items.push([S.horse.z-.02,()=>horse5d()]);
 items.sort((a,b2)=>b2[0]-a[0]).forEach(i=>i[1]());
 if(S.shadow&&S.shadow.t<3.2)wingShadow5(S.shadow.t/3.2);
 for(const f of S.fx)if(f.kind==='ink')inkMark5(f)}
// the strike's ink mark: a brief black splat where fist or foot met the ball
function inkMark5(f){const q=P5(f.x,f.y,f.z);if(!q)return;const u=f.t/f.d,r=Math.max(6,q[2]*.2)*(1+u*.6);c.save();c.globalAlpha=1-u*u;c.fillStyle='#0d0d0d';c.beginPath();c.arc(q[0],q[1],r*.55,0,Math.PI*2);c.fill();
 for(let i=0;i<7;i++){const a=f.seed+i*.9,l=r*(1+.5*Math.sin(i*2.3+f.seed));c.lineWidth=Math.max(1.5,r*.18);c.strokeStyle='#0d0d0d';line([[q[0]+Math.cos(a)*r*.4,q[1]+Math.sin(a)*r*.4],[q[0]+Math.cos(a)*l,q[1]+Math.sin(a)*l]]);c.beginPath();c.arc(q[0]+Math.cos(a)*l*1.2,q[1]+Math.sin(a)*l*1.2,r*.09,0,Math.PI*2);c.fill()}c.restore()}
function city5(){const S=R5;c.strokeStyle='#b5b5b5';c.lineWidth=1;const Y=-420;
 for(let x=-640;x<=640;x+=80)lineW5([[x,Y,-700],[x,Y,800]]);for(let z=-700;z<=800;z+=80)lineW5([[-640,Y,z],[640,Y,z]]);
 c.fillStyle='#777';for(let i=0;i<40;i++){const t=(time*.05+i*.37)%1,on=i%2,x=on?-640+t*1280:-640+80*((i*3)%16),z=on?-700+80*((i*5)%18):-700+t*1500,q=P5(x,Y,z);if(q)c.fillRect(q[0]-1,q[1]-1,2,2)} // cars far below
 c.strokeStyle='#9d9d9d';for(const [x,z,hh,wd] of [[-170,-120,180,40],[160,-60,240,46],[-200,170,140,52],[210,220,200,40],[-60,-330,120,60],[100,330,260,44],[-320,40,90,70],[330,-200,160,50]]){
  const top=Y+hh;for(const [a,b2] of [[[x,Y,z],[x,top,z]],[[x+wd,Y,z],[x+wd,top,z]],[[x,Y,z+wd],[x,top,z+wd]],[[x+wd,Y,z+wd],[x+wd,top,z+wd]]])lineW5([a,b2]);
  lineW5([[x,top,z],[x+wd,top,z],[x+wd,top,z+wd],[x,top,z+wd],[x,top,z]])}
 c.strokeStyle='#2b2b2b';c.lineWidth=1.6;for(const [x,z] of [[-56,-32],[56,-32],[-56,138],[56,138]])lineW5([[x,0,z],[x,Y,z]]); // our tower falls away to the street
 c.strokeStyle='#c8c8c8';c.lineWidth=1;for(let y=-12;y>Y;y-=14){lineW5([[-56,y,-32],[56,y,-32]]);lineW5([[-56,y,-32],[-56,y,138]])}}
function pitch5(){c.fillStyle='#f1f1f1';for(let z=0;z<G5.fl;z+=10.5)if((z/10.5)%2===0){poly5([[-G5.fw,0,z],[G5.fw,0,z],[G5.fw,0,z+10.5],[-G5.fw,0,z+10.5]]);c.fill()} // mown stripes
 c.strokeStyle='#a9a9a9';c.lineWidth=1.3;const F=G5.fw,L=G5.fl;
 lineW5([[-F,0,0],[F,0,0],[F,0,L],[-F,0,L],[-F,0,0]]);lineW5([[-F,0,L/2],[F,0,L/2]]);
 lineW5([[-20.16,0,0],[-20.16,0,16.5],[20.16,0,16.5],[20.16,0,0]]);lineW5([[-9.16,0,0],[-9.16,0,5.5],[9.16,0,5.5],[9.16,0,0]]);
 lineW5([[-20.16,0,L],[-20.16,0,L-16.5],[20.16,0,L-16.5],[20.16,0,L]]);
 const arc=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI*2;arc.push([Math.cos(a)*9.15,0,L/2+Math.sin(a)*9.15])}lineW5(arc);
 const pa=[];for(let i=0;i<=12;i++){const a=.93+i/12*(Math.PI-1.86);pa.push([Math.cos(a)*9.15,0,11+Math.sin(a)*9.15])}lineW5(pa);
 const q=P5(0,0,11);if(q){c.fillStyle='#a9a9a9';c.fillRect(q[0]-1.5,q[1]-1,3,2)}
 lineW5([[-3.66,0,L],[-3.66,2.44,L],[3.66,2.44,L],[3.66,0,L]])} // the far goal
function stands5(){const S=R5,wv=S.wave,er=S.erupt;c.strokeStyle='#c4c4c4';c.lineWidth=1;
 for(let r=0;r<9;r+=2){const y=.6+r*1.05,d=r*1.45;for(const s of [-1,1])lineW5([[s*(37.5+d),y,-10],[s*(37.5+d),y,116]]);lineW5([[-37,y,110.5+d],[37,y,110.5+d]])}
 const list=S.crowd;for(let i=0;i<list.length;i++){const p=list[i];let lift=0;
  if(wv&&wv.t<3.2){const ph=-Math.PI+wv.t/3*Math.PI*2,da=Math.atan2(Math.sin(p.a-ph),Math.cos(p.a-ph));lift=Math.max(0,1-Math.abs(da)/.45)*.9}
  if(er>0)lift=Math.max(lift,Math.abs(Math.sin(time*9+p.ph))*.55*Math.min(1,er));
  const q=P5(p.x,p.y+lift,p.z);if(!q)continue;const r=Math.max(.7,q[2]*.2);if(r>7)continue; // no giant heads right under the lens
  c.fillStyle=p.sh<.55?'#262626':p.sh<.85?'#6d6d6d':'#a9a9a9';
  if(r<1.6)c.fillRect(q[0]-r,q[1]-r,r*2,r*2);else{c.beginPath();c.arc(q[0],q[1],r,0,Math.PI*2);c.fill();if(lift>.3){c.strokeStyle=c.fillStyle;c.lineWidth=Math.max(.8,r*.5);line([[q[0]-r*1.6,q[1]-r*2.4],[q[0],q[1]],[q[0]+r*1.6,q[1]-r*2.4]])}}}}
function lights5(){c.strokeStyle='#3a3a3a';c.lineWidth=1.4;for(const [x,z] of [[-44,108],[44,108],[-44,-14],[44,-14]]){lineW5([[x,0,z],[x,32,z]]);lineW5([[x-.8,0,z],[x,24,z],[x+.8,0,z]]);
  const q=P5(x,33,z);if(q){const s=Math.max(4,q[2]*2.2);c.fillStyle='white';c.fillRect(q[0]-s,q[1]-s*.6,s*2,s*1.2);c.strokeRect(q[0]-s,q[1]-s*.6,s*2,s*1.2);c.fillStyle='#3a3a3a';for(let i=0;i<3;i++)for(let j=0;j<2;j++)c.fillRect(q[0]-s+s*.2+i*s*.6,q[1]-s*.6+s*.15+j*s*.5,s*.4,s*.35)}}}
function man5(p){const S=R5,f=P5(p.x,0,p.z),hd=P5(p.x,1.8,p.z);if(!f||!hd)return;const s=f[2],H=f[1]-hd[1],x=f[0];if(H<2)return;
 const lw=clamp(s*.06,1,3.4),run=Math.sin(p.ph)*.5*Math.min(1,p.run+.2),hip=f[1]-H*.5,sh=f[1]-H*.8;c.strokeStyle='#151515';c.lineWidth=lw;
 const kick=p.kick;line([[x,hip],[x+Math.sin(run+(kick>.2?.9:kick<-.2?-.8:0))*H*.28,f[1]]]);line([[x,hip],[x-Math.sin(run)*H*.28,f[1]]]);
 c.lineWidth=p.team==='atk'?lw*2.2:lw;line([[x,hip],[x,sh]]);c.lineWidth=lw;line([[x-H*.16,sh+H*.12+run*H*.1],[x,sh],[x+H*.16,sh+H*.12-run*H*.1]]);
 c.fillStyle=p.team==='atk'?'#151515':'white';c.beginPath();c.arc(x,hd[1]+H*.06,H*.07,0,Math.PI*2);c.fill();c.stroke()}
function ball5d(b){const S=R5;if(b.mode==='held')return;const q=P5(b.x,b.y,b.z),g=P5(b.x,0,b.z);if(!q)return;const r=Math.max(3.5,q[2]*G5.br);
 if(b.mode==='phys'&&b.trail.length>2){c.fillStyle='#9a9a9a';b.trail.forEach((t,i)=>{const p=P5(...t);if(p){const rr=r*.35*(i/b.trail.length);c.fillRect(p[0]-rr,p[1]-rr,rr*2,rr*2)}})}
 if(g){c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(g[0],g[1],r*1.1,r*.35,0,0,Math.PI*2);c.fill()} // the shadow tells the height
 c.fillStyle='white';c.beginPath();c.arc(q[0],q[1],r+2.5,0,Math.PI*2);c.fill(); // a white halo keeps it clear of the dark crowd
 rihlaine5(q[0],q[1],r,b.rot||0)}
// the Rihlaine: an original panel design — three ink swirls around a dot, so the spin reads even at a few pixels
function rihlaine5(x,y,r,rot){c.save();c.translate(x,y);c.fillStyle='white';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
 c.save();c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();c.rotate(rot);c.fillStyle='#111';
 for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI*2/3);c.beginPath();c.moveTo(r*.18,0);c.quadraticCurveTo(r*.75,-r*.55,r*1.05,-r*.1);c.quadraticCurveTo(r*.7,-r*.05,r*.62,r*.32);c.quadraticCurveTo(r*.5,r*.08,r*.18,0);c.fill();c.restore()}
 c.beginPath();c.arc(0,0,r*.2,0,Math.PI*2);c.fill();c.restore();
 c.strokeStyle='#111';c.lineWidth=Math.max(1.3,r*.16);c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();c.restore()}
function keeper5d(){const S=R5,K=S.K;if(S.horse?.rider)return;if(['fly','reveal','talk'].includes(S.phase)||(S.phase==='lower'&&S.pt<1.6))return;
 const f=P5(K.x,K.y,G5.kz),hd=P5(K.x,K.y+1.68,G5.kz);if(!f||!hd)return;const s=f[2],x=f[0],H=f[1]-hd[1],lw=clamp(s*.05,1.6,5);
 const Hn=hands5(),hp=Hn?P5(...Hn.p):null,SP=strikePt5(),spp=SP?P5(...SP.p):null,T=K.strike;
 const lean=hp?clamp((hp[0]-x)/(H*1.4),-.6,.6):SP?.6*T.side*SP.e*(SP.kind==='punch'?1:-.5):0; // lean toward the punch; the hips swing against a kick
 c.save();c.strokeStyle='#121212';c.lineWidth=lw;const hip=[x-(SP?.kind==='kick'?lean*H*.15:0),f[1]-H*.52],sh=[x+lean*H*.35,f[1]-H*.82],air=K.y>.05,mast=[sh[0],sh[1]-H*.4];
 const legL=[x-H*.12,f[1]-(air?H*.05:0)],legR=[x+H*.12,f[1]-(air?H*.08:0)];
 if(SP?.kind==='kick'&&spp){const kneeY=(hip[1]+spp[1])/2-H*.06,knee=[(hip[0]+spp[0])/2,kneeY];line([hip,T.side>0?legL:legR]);c.lineWidth=lw*1.25;line([hip,knee,[spp[0],spp[1]]]);c.lineWidth=lw;
  c.fillStyle='#121212';c.beginPath();c.ellipse(spp[0],spp[1],Math.max(3.5,H*.065),Math.max(2.2,H*.035),T.side*.4,0,Math.PI*2);c.fill()} // the extended foot, inked solid
 else{line([hip,legL]);line([hip,legR])}
 c.lineWidth=lw*1.9;line([hip,sh]);c.lineWidth=lw;
 let hands;if(SP?.kind==='punch'&&spp){const rotorHand=T.side>0?0:1;hands=[null,null];hands[rotorHand]=[mast[0]-T.side*H*.03,mast[1]];hands[1-rotorHand]=[spp[0],spp[1]]}
 else if(SP?.kind==='kick')hands=[[mast[0]-H*.04,mast[1]],[mast[0]+H*.04,mast[1]]]; // both hands on the rotor for a kick
 else hands=hp?[[hp[0]-H*.05,hp[1]],[hp[0]+H*.05,hp[1]]]:[[sh[0]-H*.28,sh[1]+H*.12],[sh[0]+H*.28,sh[1]+H*.12]];
 line([[sh[0]-H*.1,sh[1]],hands[0]]);line([[sh[0]+H*.1,sh[1]],hands[1]]);
 c.fillStyle='white';c.beginPath();c.arc(sh[0],sh[1]-H*.16,H*.085,0,Math.PI*2);c.fill();c.stroke();
 hands.forEach((g,i)=>{const fist=SP?.kind==='punch'&&spp&&g[0]===spp[0]&&g[1]===spp[1];c.fillStyle=fist?'#121212':'white';c.beginPath();c.arc(g[0],g[1],Math.max(fist?4:3,H*(fist?.075:.055)),0,Math.PI*2);c.fill();c.stroke()}); // gloves; the punching fist inked solid
 if(SP&&spp&&SP.e>.3){c.save();c.strokeStyle='rgba(18,18,18,.35)';c.lineWidth=1.2;const o=SP.kind==='punch'?sh:hip;for(const k of [-.12,0,.12])line([[o[0]+(spp[0]-o[0])*.45,o[1]+(spp[1]-o[1])*.45+k*H*.3],[o[0]+(spp[0]-o[0])*.8,o[1]+(spp[1]-o[1])*.8+k*H*.3]]);c.restore()} // speed lines
 if(S.ball.mode==='held'){const r=Math.max(4,s*G5.br*1.1);c.beginPath();c.arc(sh[0],sh[1]+H*.1,r,0,Math.PI*2);c.fill();c.stroke()}
 if(S.phase!=='lower'||S.hand>=1)rotorOn5(sh[0],sh[1]-H*.16,H,K.vy>0?22:14);
 else if(S.hand>0){const P=S.pilot,pp=P5(P.x,P.y+.5,P.z);if(pp){const u=S.hand;rotorOn5(lerp5(pp[0],sh[0],u),lerp5(pp[1],sh[1]-H*.16,u)-Math.sin(Math.PI*u)*H*.4,H,14)}}
 c.restore()}
function rotorOn5(x,y,H,spin){c.save();c.strokeStyle='#121212';c.lineWidth=Math.max(1.4,H*.025);line([[x,y-H*.08],[x,y-H*.3]]);c.fillStyle='white';c.beginPath();c.ellipse(x,y-H*.3,H*.42,H*.06,0,0,Math.PI*2);c.fill();c.stroke();
 c.fillStyle='#151515';for(let i=0;i<4;i++){const a=time*spin+i*Math.PI/2,ex=Math.cos(a)*H*.4,ey=Math.sin(a)*H*.05;c.beginPath();c.moveTo(x,y-H*.3);c.quadraticCurveTo(x+ex*.6,y-H*.3+ey*.6-H*.02,x+ex,y-H*.3+ey);c.quadraticCurveTo(x+ex*.6,y-H*.3+ey*.6+H*.02,x,y-H*.3);c.fill()}c.restore()}
function posts5(){c.strokeStyle='#121212';c.fillStyle='white';const a=P5(-G5.gw,0,0),b=P5(-G5.gw,G5.gh,0),d=P5(G5.gw,G5.gh,0),e=P5(G5.gw,0,0);if(!a||!b||!d||!e)return;
 const lw=Math.max(3,a[2]*.12);c.lineWidth=lw+2.4;line([a,b,d,e]);c.strokeStyle='white';c.lineWidth=lw;line([a,b,d,e])} // white posts with an ink outline
function net5(){c.save();c.strokeStyle='rgba(60,60,60,.28)';c.lineWidth=1;const D=-1.8,gw=G5.gw,gh=G5.gh,fx=R5.fx.find(f=>f.kind==='net'),bul=fx?Math.sin(Math.PI*fx.t/fx.d)*.5:0;
 for(let i=0;i<=12;i++){const x=-gw+i*gw/6;lineW5([[x,gh,0],[x,gh-.5,D-bul*(1-Math.abs(x)/gw)],[x,0,D]])}
 for(let j=0;j<=5;j++){const y=j*gh/5;lineW5([[-gw,y,0],[-gw,y,D],[gw,y,D-bul*.6],[gw,y,0]])}c.restore()}
function pilot5d(){const S=R5,P=S.pilot,q=P5(P.x,P.y,P.z);if(!q)return;const s=q[2]*.018;sosPilot5(q[0],q[1],s,P.tilt,true);
 const hold=S.phase!=='lower'||S.pt<1.6;if(hold)hanger5(q[0]+6*s,q[1]+52*s,s,Math.sin(S.pt*2)*.1,S.phase!=='lower'||S.hand<1)}
function sosPilot5(x,y,s,tilt,rotor){c.save();c.translate(x,y);c.scale(s,s);c.rotate(tilt);c.strokeStyle='#151515';c.fillStyle='white';c.lineWidth=2.6;
 line([[0,-30],[0,-40]]);oval(0,-40,30,5.5);c.fillStyle='#151515';for(let i=0;i<2;i++){const a=time*16+i*Math.PI;c.beginPath();c.moveTo(0,-40);c.quadraticCurveTo(16*Math.cos(a-.3),-40+3*Math.sin(a-.3),29*Math.cos(a),-40+5*Math.sin(a));c.quadraticCurveTo(16*Math.cos(a+.35),-40+3*Math.sin(a+.35),0,-40);c.fill()}
 c.fillStyle='white';line([[-11,-30],[11,-30]]);line([[-10,-30],[-4,-14]]);line([[10,-30],[4,-14]]);oval(0,-20,6,6.5);line([[0,-13],[0,8]]);
 line([[0,8],[-7,24],[-6,38]]);line([[0,8],[5,26],[6,46]]); // the right leg hangs straight: that ankle is the grip
 c.font='bold 9px monospace';c.fillStyle='#151515';c.fillText('SOS',-9,2);c.restore()}
function hanger5(x,y,s,sw,withRotor){c.save();c.translate(x,y);c.scale(s,s);c.rotate(sw);c.strokeStyle='#151515';c.fillStyle='white';c.lineWidth=2.6;
 line([[-3,-4],[-2,16]]);line([[3,-4],[2,16]]);oval(0,24,6.5,7);line([[0,31],[0,54]]);line([[0,54],[-6,72],[-4,86]]);line([[0,54],[7,70],[10,84]]);
 if(withRotor){line([[-6,34],[-14,30]]);c.fillStyle='white';oval(-19,28,9,2.5)} // your rotor, folded on your back
 c.restore()}
function bubble5(sx,sy,text,who){const fs=w<520?13:15;c.save();c.font=`600 ${fs}px system-ui`;const maxW=Math.min(w*.72,330),words=text.split(' '),lines=[];let cur='';
 for(const wd of words){const t=cur?cur+' '+wd:wd;if(c.measureText(t).width>maxW&&cur){lines.push(cur);cur=wd}else cur=t}lines.push(cur);
 const bw=Math.max(...lines.map(l=>c.measureText(l).width))+24,bh=lines.length*(fs+5)+30,left=who==='sos';
 let bx=clamp(left?sx-bw-18:sx+18,8,w-bw-8),by=clamp(sy-bh-(left?24:-6),60,h-bh-150);
 c.fillStyle='white';c.strokeStyle='#121212';c.lineWidth=2;c.beginPath();c.roundRect(bx,by,bw,bh,12);c.fill();c.stroke();
 const tx=clamp(sx,bx+16,bx+bw-16),ty=by+bh;c.beginPath();c.moveTo(tx-8,ty-1);c.lineTo(sx,sy);c.lineTo(tx+8,ty-1);c.closePath();c.fill();c.stroke();c.fillRect(tx-7,ty-3,14,4);
 c.fillStyle='#777';c.font=`bold ${fs-3}px monospace`;c.fillText(who==='sos'?'SOS':'MOI',bx+12,by+15);c.fillStyle='#121212';c.font=`600 ${fs}px system-ui`;lines.forEach((l,i)=>c.fillText(l,bx+12,by+22+(i+1)*(fs+5)-4));
 const S=R5,k=Math.min(1,S.lineT/(2.4+text.length*.045));c.fillStyle='#bbb';c.fillRect(bx+12,by+bh-7,(bw-24)*k,2); // reading time left
 c.restore()}
function wingShadow5(u){const x=lerp5(-45,45,u),z=lerp5(30,8,u);c.save();c.fillStyle='rgba(20,20,20,.16)';
 c.beginPath();const pts=[[-9,0],[-4,2.5],[0,1],[4,2.5],[9,0],[4,-.8],[0,.2],[-4,-.8]].map(([a,b2])=>P5(x+a,0,z+b2));if(pts.every(Boolean)){pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()}c.restore()}
function horse5d(){const S=R5,H=S.horse,q=P5(H.x,H.y+1.4,H.z);if(!q)return;const far=1+clamp((F5()/q[2]-20)/30,0,1.6);pegasus5(q[0],q[1],q[2]*.032*far,H.face,Math.sin(H.flap)*.7,H.fold,H.rider,H.y<.05&&H.state!=='fly')}
function pegasus5(x,y,s,face,flap,fold,rider,standing){c.save();c.translate(x,y);c.scale(s*face,s);c.strokeStyle='#121212';c.fillStyle='white';c.lineWidth=2.6;
 const wing=(near)=>{c.save();c.translate(4,-12);const a=fold?lerp5(-.2-flap,.35,fold):-.2-flap;c.rotate(a);c.scale(1,fold?lerp5(1,.35,fold):1);c.fillStyle=near?'white':'#e2e2e2';
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-10,-38,-44,-62);c.quadraticCurveTo(-36,-40,-48,-36);c.quadraticCurveTo(-34,-26,-42,-16);c.quadraticCurveTo(-24,-12,-26,-2);c.quadraticCurveTo(-12,-2,0,0);c.fill();c.stroke();
  c.lineWidth=1.3;for(let i=1;i<4;i++)line([[-8*i,-6*i+2],[-14-8*i,-18-10*i]]);c.restore()};
 wing(false);
 const legY=standing?44:30,lg=(lx,ph)=>{const t=standing?0:Math.sin(flap*2+ph)*.6;line([[lx,8],[lx+(standing?0:10)*Math.cos(t),24],[lx+(standing?-2:16),legY]])};
 lg(-26,0);lg(-18,1.5);lg(20,.7);lg(28,2.2);
 c.beginPath();c.ellipse(0,0,36,15,0,0,Math.PI*2);c.fill();c.stroke(); // body
 c.beginPath();c.moveTo(24,-8);c.quadraticCurveTo(36,-24,44,-36);c.lineTo(52,-30);c.quadraticCurveTo(42,-14,34,4);c.fill();c.stroke(); // neck
 c.beginPath();c.ellipse(56,-36,13,6.5,.45,0,Math.PI*2);c.fill();c.stroke();line([[46,-44],[47,-52],[51,-45]]);c.fillStyle='#121212';c.beginPath();c.arc(56,-39,1.6,0,Math.PI*2);c.fill(); // head, ear, eye
 c.lineWidth=1.8;for(let i=0;i<5;i++)line([[27+i*4,-12-i*5],[22+i*4,-6-i*5]]); // mane
 c.lineWidth=2.4;c.beginPath();c.moveTo(-35,-4);c.quadraticCurveTo(-54,-2,-56,22);c.moveTo(-35,-2);c.quadraticCurveTo(-48,6,-46,26);c.stroke(); // tail
 if(rider){c.lineWidth=2.6;c.fillStyle='white';line([[-2,-14],[2,-36]]);c.beginPath();c.arc(3,-44,6,0,Math.PI*2);c.fill();c.stroke();line([[1,-30],[24,-16]]);line([[-2,-14],[8,4],[4,18]]);rotorOn5(3,-50,46,18)} // the keeper on its back, hands in the mane
 wing(true);c.restore()}
function overlay5(){const S=R5,M=S.M;
 if(M.msg){const k=M.msg.t<.15?M.msg.t/.15:M.msg.t>M.msg.d-.3?(M.msg.d-M.msg.t)/.3:1;c.save();c.globalAlpha=Math.max(0,k);c.font=`bold ${M.msg.txt==='BUT !'?42:w<520?15:18}px system-ui`;c.textAlign='center';
  const y=h*(M.msg.txt==='BUT !'?.3:.2),tw=c.measureText(M.msg.txt).width;c.fillStyle='white';c.fillRect(w/2-tw/2-10,y-24,tw+20,34);c.fillStyle='#121212';c.fillText(M.msg.txt,w/2,y);c.restore()}
 if(S.end){c.save();const k=Math.min(1,S.end.t/.8);c.globalAlpha=k;c.fillStyle='white';c.fillRect(0,h*.36,w,h*.2);c.fillStyle='#121212';c.textAlign='center';c.font=`italic bold ${clamp(w*.07,30,64)}px Georgia`;c.fillText('Manche 6 — Le mirage des flamants',w/2,h*.47);c.font='13px monospace';c.fillText('LE CHEVAL AILÉ T’EMPORTE AU-DESSUS DES TRIBUNES',w/2,h*.52);c.restore()}}
function hud5(){const S=R5,M=S.M;if(['fly','reveal','talk','lower'].includes(S.phase))return 'MANCHE 5 · AVANT-MATCH';
 const min=M.done?'FIN':M.t>=T5.clock?'90+′':Math.floor(M.t)+'′';return 'MANCHE 5 · '+min+' · 0 – '+M.score+' · '+M.saves+(M.saves===1?' ARRÊT':' ARRÊTS')}

// ---------- input (registered here, after everything above exists) ----------
function r5Key(key,e){const S=R5;if(!S||round!==5)return false;
 if(key===' '||key==='enter'){e.preventDefault();if(!e.repeat)parade5();return true}
 if(key==='p'){e.preventDefault();skip5();return true}
 if(key==='f'){e.preventDefault();if(!e.repeat)mount5();return true}
 if(key==='k'||key==='l'){e.preventDefault();if(!e.repeat)strike5(key==='k'?'punch':'kick');return true} // K / Poing, L / Pied
 if(['o','g','m','h'].includes(key)){e.preventDefault();return true}
 return false}
function r5Pointer(e,kind){const S=R5;if(!S||round!==5||mode!=='play')return false;if(kind==='down'&&['fly','reveal','talk'].includes(S.phase))advance5();return true}
get('#parade5').onpointerdown=e=>{e.preventDefault();parade5()};get('#parade5').onclick=e=>{if(e.detail===0)parade5()};
for(const [id,k] of [['#poing5','punch'],['#pied5','kick']]){get(id).onpointerdown=e=>{e.preventDefault();strike5(k)};get(id).onclick=e=>{if(e.detail===0)strike5(k)}}
get('#skip5').onclick=()=>skip5();get('#mount5').onclick=()=>mount5();
for(const [id,k] of [['#left5','ArrowLeft'],['#right5','ArrowRight'],['#up5','ArrowUp'],['#down5','ArrowDown']]){const el=get(id);
 el.onpointerdown=e=>{e.preventDefault();keys.add(k);el.setPointerCapture?.(e.pointerId)};el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>keys.delete(k)}

