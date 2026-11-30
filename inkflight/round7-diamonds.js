// Round 7 « Les diamants de l’orque ». Past the orca pair, a last orca guards the island of Epsilon.
// With a flick of its tail it throws a diamond up into the air: a weak throw stays low, inside the height its jump
// can reach; a strong throw rises above that reach. The diamonds fly in an arc (up, slowing at the top, falling back)
// and are caught in flight with the usual controls. Dive into the low zone and the orca rises to bite — ripples and
// a "!" give you time to climb out. A glass barrier stands before the island until you hold 3 diamonds.
// Units are Round 7's shore units (U7 px per world unit at the hero's depth), y up, sea level SEA7Y.
const DIA7={start:7700,bar:8560,need:3,g:300,R:200,size:24,
 low:[300,330],high:[465,495]};                   // launch speeds: apex ≈ 50–75 (inside reach) / 270–320 (above)
DIA7.reach=SEA7Y+DIA7.R+44-6;                     // highest flight point the jaws can touch (R = arc radius, 44 = bite radius)
function logD7(kind,o={}){const S=shore?.sea;if(S)S.log.push({t:+shore.t.toFixed(2),kind,x:Math.round(shore.x),y:Math.round(shore.y),...o})}
function initDia7(S){S.dia={count:0,taken:[],gem:null,tail:null,next:.6,k:0,zone:false,open:null,cracks:[],fx:[],msg:null,lastHit:-9,msgT:-9,banner:null,
 orca:{i:'dia',dir:-1,state:'swim',t:0,cool:.8,sx:DIA7.start+260}}}
function hud7(){const S=shore?.sea,base='道祖神 · '+lives+(lives===1?' VIE':' VIES');return S?.dia?.zone?base+' · ◇ '+S.dia.count+'/'+DIA7.need:base}
function missing7(n){const m=DIA7.need-n;return n===0?'Récupère 3 diamants pour accéder à l’île Epsilon.':m===1?'Encore 1 diamant !':'Encore '+m+' diamants !'}
// respawn point once the diamond zone is reached: the count is kept, the earlier orcas stay behind you
function diaRespawn7(){const D=shore?.sea?.dia;if(!D?.zone)return null;D.gem=null;D.tail=null;D.next=1;Object.assign(D.orca,{state:'swim',t:0,cool:1.5});return {x:DIA7.start,y:210}}

function stepDia7(dt){
 const s=shore,S=s.sea,D=S.dia;if(!D)return false;const A=D.orca;
 for(const cr of D.cracks){stepCrack6(cr,dt)}D.cracks=D.cracks.filter(cr=>cr.t<1.8);
 for(const f of D.fx)f.t+=dt;D.fx=D.fx.filter(f=>f.t<f.d);
 if(D.banner)D.banner.t+=dt;if(D.msg)D.msg.t+=dt;if(D.open)D.open.t+=dt;
 if(!D.zone&&s.x>=DIA7.start-200){D.zone=true;S.seen=true;logD7('zone');get('#hint').textContent='L’orque lance des diamants · attrape-en 3 pour ouvrir l’île Epsilon';stats()}
 if(!D.zone)return false;
 // ---- the barrier: below 3 diamonds it pushes you back (never holds you), at any height
 if(!D.open){const lim=DIA7.bar-16;if(s.x>lim){s.x=lim;s.vx=Math.min(s.vx,-170);s.tilt=-.3;
  if(s.t-D.lastHit>.7){D.lastHit=s.t;s.shake=.35;const cr=crack6(0,0);cr.y=clamp(s.y-6,SEA7Y+40,560);D.cracks.push(cr);knock7();logD7('barrier',{have:D.count})}
  const txt=missing7(D.count);if(!D.msg||D.msg.text!==txt||s.t-D.msgT>2.4){D.msgT=s.t;D.msg={text:txt,t:0,y:clamp(s.y+40,SEA7Y+90,420)};get('#hint').textContent=txt}}}
 // ---- the guardian orca
 A.t+=dt;A.cool=Math.max(0,A.cool-dt);D.next-=dt;
 const ahead=clamp(s.x+250,DIA7.start+120,DIA7.bar-70);A.sx+=(ahead-A.sx)*Math.min(1,dt*1.5);
 if(A.state==='swim'){
  if(!D.tail&&A.cool<=0&&D.count<DIA7.need&&!D.open&&s.y<DIA7.reach+35){A.state='ripple';A.t=0;plan7(A);logD7('warn')}
  else if(!D.tail&&!D.gem&&D.next<=0&&D.count<DIA7.need){D.k++;const kind=D.k%2?'high':'low';D.tail={t:0,x:A.sx,kind,thrown:false};logD7('tail',{power:kind})}}
 else if(A.state==='ripple'){plan7(A);if(A.t>.8){A.state='jump';A.t=0;A.hit=false;const [ex]=arc7(A,0);S.fx.push({kind:'jet',x:ex,t:0,d:.6,w:22,h:70,o:'dia',hit:true});logD7('jump',{cx:Math.round(A.cx)});snd7(.25,700,.3)}}
 else if(A.state==='jump'){const u=A.t/A.T,phi=u*Math.PI;A.phi=phi;
  if(u>=1){A.state='gone';A.t=0;const [rx]=arc7(A,Math.PI);S.fx.push({kind:'plume',x:rx,t:0,d:1.2,w:50,h:140,o:'dia',hit:false});logD7('reentry',{bit:!!A.hit});snd7(.5,400,.5)}
  else{const nose=105/A.R,head=arc7(A,Math.min(Math.PI,phi+nose));
   if(!A.hit&&!s.guard&&phi>.05&&phi+nose<Math.PI){const dx=head[0]-s.x,dy=head[1]-(s.y+6);if(Math.hypot(dx,dy*1.1)<44){A.hit=true;s.guard=1.4;s.burst=.65;bleed7({vx:A.dir});s.vy=Math.min(s.vy,-60);s.tilt=A.dir*.5;s.shake=.5;logD7('bite');if(respawnSea7('bite'))return true}}}}
 else if(A.state==='gone'&&A.t>1.3){A.state='swim';A.t=0;A.cool=1.3}
 // ---- the tail flick and the throw
 const T=D.tail;if(T){T.t+=dt;T.x+=(A.sx-T.x)*Math.min(1,dt*.8);
  if(!T.thrown&&T.t>=.6){T.thrown=true;const r=DIA7[T.kind],vy=r[0]+Math.random()*(r[1]-r[0]),tip=SEA7Y+46,air=(vy+Math.sqrt(vy*vy+2*DIA7.g*(tip-SEA7Y)))/DIA7.g,
   to=Math.min(s.x+60,DIA7.bar-50),vx=clamp((to-T.x)/air*.75,-150,150);
   D.gem={id:D.k,x:T.x,y:tip,vx,vy,spin:0,kind:T.kind,apex:Math.round(tip+vy*vy/2/DIA7.g)};logD7('throw',{power:T.kind,apex:D.gem.apex,inReach:D.gem.apex<DIA7.reach});whoosh7(T.kind)}
  if(T.t>=1.05)D.tail=null}
 // ---- the diamond in flight
 const G=D.gem;if(G){G.vy-=DIA7.g*dt;G.x+=G.vx*dt;G.y+=G.vy*dt;G.spin+=dt*5;
  if(Math.hypot(G.x-s.x,G.y-(s.y-10))<38&&!D.taken.includes(G.id)){
   D.taken.push(G.id);D.count=Math.min(DIA7.need,D.count+1);D.gem=null;D.next=1.1;D.fx.push({kind:'catch',x:G.x,y:G.y,t:0,d:1,n:D.count});chime7(D.count);stats();
   logD7('catch',{power:G.kind,count:D.count});
   if(D.count>=DIA7.need){D.open={t:0,bits:Array.from({length:26},()=>({y:SEA7Y+Math.random()*560,dx:(Math.random()-.5)*60,vy:-Math.random()*40,r:Math.random()*6}))};D.msg=null;D.banner={t:0};
    get('#hint').textContent='Passage débloqué ! Rejoins l’île Epsilon.';logD7('open');unlock7()}
   else get('#hint').textContent='◇ '+D.count+'/3 · '+missing7(D.count)}
  else if(G.y<SEA7Y){S.fx.push({kind:'drop',x:G.x,t:0,d:.7,w:24,h:36,hit:true});logD7('lost',{power:G.kind});D.gem=null;D.next=1}}
 return false}

// ---------- drawing ----------
function diaDraw7(phase){
 const s=shore,D=s.sea?.dia;if(!D||!D.zone&&s.x<DIA7.start-700)return;const A=D.orca;
 if(phase==='under'){
  if(A.state==='swim'){const [a,b,k]=P7(A.sx/U7,SEA7+.02,Z7-.3),sc=k*2.2/160;c.save();c.globalAlpha=.26;c.translate(a,b+k*.06);c.scale(A.dir*sc,sc*.32);orcaShape7(0);c.restore()}
  else if(A.state!=='jump')orca7(A);
  return}
 // the reach of the jaws: a faint dotted line while diamonds are still needed
 if(D.zone&&!D.open){const [,ly]=P7(s.x/U7,DIA7.reach/U7,Z7);c.save();c.strokeStyle='rgba(60,60,60,.35)';c.lineWidth=1;c.setLineDash([2,9]);line([[0,ly],[w,ly]]);c.setLineDash([]);
  c.fillStyle='rgba(60,60,60,.55)';c.font=`italic ${clamp(w*.012,10,13)}px Georgia`;c.fillText('portée de l’orque',12,ly-5);c.restore()}
 if(D.tail)tail7(D.tail);
 if(A.state==='jump')orca7(A);
 if(A.state==='ripple'&&Math.sin(A.t*22)>-.3){const [ex]=arc7(A,0),[a,b,k]=P7(ex/U7,SEA7+.75,Z7);c.save();c.fillStyle='#111';c.textAlign='center';c.font=`bold ${Math.round(k*.42)}px Georgia`;c.fillText('!',a,b);c.restore()}
 if(D.gem)gem7(D.gem);
 for(const f of D.fx)if(f.kind==='catch')catch7(f);
 barrier7(D);
 if(D.banner&&D.banner.t<2.6){const v=Math.min(1,D.banner.t/.3,(2.6-D.banner.t)/.5);c.save();c.globalAlpha=v;c.fillStyle='white';c.fillRect(0,h*.2,w,h*.11);c.fillStyle='#121212';c.textAlign='center';
  c.font=`italic bold ${clamp(w*.034,18,36)}px Georgia`;c.fillText('Passage débloqué ! Rejoins l’île Epsilon.',w/2,h*.268);c.restore()}
}
// the tail rises out of the water, leans back, then flicks up and forward: the diamond leaves its tip at the flick
function tail7(T){
 const u=T.t,[a,b,k]=P7(T.x/U7,SEA7,Z7),px=k/U7;
 const H=(u<.3?u/.3:u<.75?1:Math.max(0,1-(u-.75)/.3))*58*px,ang=u<.3?.1:u<.52?.1+(u-.3)/.22*.55:u<.66?.65-(u-.52)/.14*1.4:-.75+(u-.66)*.6;
 const dir=T.x>shore.x?-1:1;c.save();c.translate(a,b);c.scale(dir,1);c.rotate(-ang);c.fillStyle='#111';
 c.beginPath();c.moveTo(-7*px,0);c.quadraticCurveTo(-5*px,-H*.6,-2.5*px,-H);c.lineTo(2.5*px,-H);c.quadraticCurveTo(5*px,-H*.6,8*px,0);c.closePath();c.fill(); // the tail stock
 c.translate(0,-H);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-10*px,-4*px,-26*px,-10*px,-30*px,-20*px);c.quadraticCurveTo(-16*px,-12*px,0,-6*px);
 c.quadraticCurveTo(16*px,-12*px,30*px,-20*px);c.bezierCurveTo(26*px,-10*px,10*px,-4*px,0,0);c.fill(); // the flukes
 c.restore();
 c.save();c.strokeStyle='#333';c.lineWidth=1.2;for(let i=0;i<2;i++){const r=(u*1.4+i*.4)%1;c.globalAlpha=1-r;c.beginPath();c.ellipse(a,b,(10+r*36)*px,(3+r*6)*px,0,0,7);c.stroke()}c.restore(); // rings round the tail
 if(u>.55&&u<.85){c.save();c.fillStyle='#161616';for(let i=0;i<9;i++){const q=(u-.55)/.3,ang2=-1.2-i*.18;c.beginPath();c.arc(a+dir*Math.cos(ang2)*q*50*px*(1+i%3*.3),b-H+Math.sin(ang2)*q*-40*px-30*px*q,1.3+(i%3)*.8,0,7);c.fill()}c.restore()} // spray off the flick
}
// a cut diamond in ink: crown and pavilion facets, turning as it flies, with a glint and a short trail
function gem7(G){
 const [a,b,k]=P7(G.x/U7,G.y/U7,Z7),r=DIA7.size*k/U7,sx=.35+.65*Math.abs(Math.cos(G.spin));
 c.save();c.strokeStyle='rgba(30,30,30,.35)';c.lineWidth=1;for(let i=1;i<4;i++){const [ta,tb]=P7((G.x-G.vx*.05*i)/U7,(G.y-G.vy*.05*i)/U7,Z7);c.beginPath();c.arc(ta,tb,r*(.28-i*.05),0,7);c.stroke()}c.restore();
 c.save();c.translate(a,b);c.scale(sx,1);c.fillStyle='white';c.strokeStyle='#111';c.lineWidth=1.8/sx;c.lineJoin='round';
 const P=[[-1,-.25],[-.55,-.7],[.55,-.7],[1,-.25],[0,1]];c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0]*r,p[1]*r):c.moveTo(p[0]*r,p[1]*r));c.closePath();c.fill();c.stroke();
 c.lineWidth=1/sx;line([[-r,-.25*r],[r,-.25*r]]);line([[-.55*r,-.7*r],[-.25*r,-.25*r],[0,-.7*r],[.25*r,-.25*r],[.55*r,-.7*r]]);line([[-.25*r,-.25*r],[0,r]]);line([[.25*r,-.25*r],[0,r]]);line([[-r,-.25*r],[0,r]]);line([[r,-.25*r],[0,r]]);
 c.fillStyle='#d8d8d8';c.beginPath();c.moveTo(.25*r,-.25*r);c.lineTo(r,-.25*r);c.lineTo(0,r);c.closePath();c.fill();c.restore();
 const gl=(Math.sin(G.spin*1.7)+1)/2;c.save();c.strokeStyle='#111';c.lineWidth=1.1;const gx=a+r*.75,gy=b-r*.95,gr=r*(.25+.35*gl);line([[gx-gr,gy],[gx+gr,gy]]);line([[gx,gy-gr],[gx,gy+gr]]);c.restore();
}
function catch7(f){const [a,b,k]=P7(f.x/U7,f.y/U7,Z7),u=f.t/f.d;c.save();c.globalAlpha=1-u;c.strokeStyle='#111';c.lineWidth=1.6;
 for(let i=0;i<10;i++){const q=i*.628,r0=8+u*30,r1=r0+10+(i%2)*8;line([[a+Math.cos(q)*r0,b+Math.sin(q)*r0],[a+Math.cos(q)*r1,b+Math.sin(q)*r1]])}
 c.fillStyle='#111';c.textAlign='center';c.font=`bold ${clamp(w*.022,14,22)}px Georgia`;c.fillText('◇ '+f.n+'/3',a,b-26-u*30);c.restore()}
// the glass before Epsilon: a pane standing just in front of your path from the sea to the sky, the island seen through it
function barrier7(D){
 const op=D.open?Math.max(0,1-D.open.t/.9):1,x0=DIA7.bar/U7,x1=(DIA7.bar+1400)/U7,zf=Z7-.35,zb=Z7+1.4,y0=SEA7,y1=8;
 if(op>0){const q=[P7(x0,y0,zf),P7(x1,y0,zf),P7(x1,y1,zf),P7(x0,y1,zf)],side=[P7(x0,y0,zf),P7(x0,y0,zb),P7(x0,y1,zb),P7(x0,y1,zf)];
  c.save();c.globalAlpha=op;c.fillStyle='rgba(190,190,190,.10)';c.strokeStyle='#777';c.lineWidth=1.2;
  c.beginPath();side.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.stroke(); // the edge you meet
  c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.strokeStyle='#555';c.lineWidth=2;line([q[0],q[3]]);
  c.strokeStyle='#444';c.lineWidth=1;const k=q[0][2];for(let i=0;i<4;i++){const gx=x0+.6+i*2.7,gy=y0+1.2+((i*1.9)%4.5),[a,b]=P7(gx,gy,zf);line([[a-6*k/74,b+10*k/74],[a+6*k/74,b-10*k/74]])} // glints
  c.save();c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.clip();
  for(const cr of D.cracks){const [a,b,kk]=P7(x0,cr.y/U7,zf),fade=cr.t<.7?1:Math.max(0,1-(cr.t-.7)/1.1);drawCrack6(cr,a,b,kk*1.1,fade)}
  c.restore();c.restore()}
 if(D.open&&D.open.t<1.6){const u=D.open.t;c.save();c.globalAlpha=Math.max(0,1-u/1.6);c.fillStyle='white';c.strokeStyle='#333';c.lineWidth=1; // the pane breaks into flakes that drift away
  for(const p of D.open.bits){const [a,b,k]=P7(x0+p.dx*u/U7,(p.y+p.vy*u-60*u*u)/U7,zf),r=(4+p.r)*k/74;c.save();c.translate(a,b);c.rotate(p.r+u*4);c.beginPath();c.moveTo(0,-r);c.lineTo(r*.8,r*.5);c.lineTo(-r*.7,r*.6);c.closePath();c.fill();c.stroke();c.restore()}c.restore()}
 if(D.msg&&D.msg.t<2.4&&!D.open){const [a,b]=P7(x0,D.msg.y/U7,zf),v=Math.min(1,(2.4-D.msg.t)/.5);c.save();c.globalAlpha=v;c.font=`italic bold ${clamp(w*.02,13,20)}px Georgia`;c.textAlign='right';
  const tw=c.measureText(D.msg.text).width;c.fillStyle='white';c.fillRect(a-tw-22,b-20,tw+16,28);c.fillStyle='#121212';c.fillText(D.msg.text,a-14,b);c.restore()}
}

// ---------- sound ----------
function tones7(fs,gap,dur,gain,type){if(audioCtx?.state!=='running')return;const t0=audioCtx.currentTime;fs.forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=t0+i*gap;o.type=type||'sine';o.frequency.value=f;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+dur+.02)})}
function chime7(n){tones7([1320,1760,2640].slice(0,1+n),.07,.35,.12)}             // a crystal ping, one note more per diamond
function unlock7(){tones7([880,1320,1760,2640,3520],.09,.6,.1);if(typeof crunch6==='function')crunch6()}
function knock7(){snd7(.12,2600,.25);tones7([180],0,.18,.25,'triangle')}           // a dull knock on thick glass
function whoosh7(kind){snd7(kind==='high'?.35:.22,900,.18)}
