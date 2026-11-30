// Round 4 · arms — the sniper sight, gunfire ink effects and AI ink grenades.
// Two modes. Walking: ZQSD drive the pilot. Lens (the green scope, kept for fighters up in the mountains):
// opened standing, it locks position and stance; ZQSD, arrows, the mouse and touch drag only move the aim;
// O fires and the lens stays open through the reload; Esc / Fermer returns to walking on the same spot.
// A fighter on the road is aimed in the wide view with a small ink marker, as before.
const nadeTest=new URLSearchParams(location.search).has('nade');
const NADE={flight:1,fuse:1.5,r:.95,after:nadeTest?1.2:4.5,cool:nadeTest?3:10}; // ~2.5 s from throw to burst

// a tap is enough: stance is set on the key press, not read once per frame; the lens locks it
function r4Stance(d){const S=R4;if(!S||S.phase!=='ground'||!S.g||S.sight==='lens'||S.g.hang||S.g.chute)return;if(d==='ArrowDown')S.stance='crouch';if(d==='ArrowUp')S.stance='stand'}
// ---------- sight ----------
const onRidge=f=>!!f&&f.y0>R4.g.y0+.1;                       // "hidden in the mountains"
function openSight4(){const S=R4,me=S.g,t=nearestFighter();
 if(onRidge(t)&&me.crouch){S.needStand=1.6;pop4('Z : debout pour viser',me.x,.8,me.z);return} // the lens is opened standing
 armed=true;S.sight=onRidge(t)?'lens':'road';S.mouseAim=0;if(S.sight==='lens'){me.vx=0;S.lockX=me.x;S.lockStance=S.stance}
 S.aim=t?{x:t.x,y:rockTop(t.rock||coverFor(t)||{r:.34,y0:t.y0})-.05,z:t.z}:{x:me.x+me.face*3,y:.4,z:me.z};
 me.input.aim=S.aim} // raising the rifle keeps your stance: crouched stays crouched
function closeSight4(){const S=R4;if(!S)return;const was=S.sight;armed=false;S.sight=null;S.aimDrag=null;if(scope?.r4)scope=null;if(S.g)S.g.input.aim=null;rocketLabel();
 if(was==='lens'){keys.clear();drag=null;lastPtr=null;S.blockRepeat=true;if(S.g){S.g.vx=0;S.g.input.move=0}}} // back to walking: no held key carries over, so no lurch
function fireSight4(){const S=R4,me=S.g;
 if(me.crouch){S.needStand=1.6;return}                          // you fire over cover, not through it: stand first
 if(me.ammo!==undefined&&me.ammo<=0){pop4('Plus de cartouches',me.x,.9,me.z);return}
 if(me.cool>0){S.reloadMsg=.6;return}                             // still reloading: the lens stays up
 const b=tryFire(me,S.aim);if(!b)return;S.shot=b;S.fired++;
 if(S.sight!=='lens')closeSight4();rocketLabel()}                // the lens stays open; the road marker drops after the shot
// O from the wide view: no sight needed — the pilot shoulders the rifle for a moment and fires at the nearest fighter
function fireWide4(){const S=R4,me=S.g,t=nearestFighter();if(!t){pop4('Aucune cible',me.x,.9,me.z);return}
 if(me.crouch){S.needStand=1.6;pop4('Z : debout pour tirer',me.x,.8,me.z);return}
 if(me.ammo!==undefined&&me.ammo<=0){pop4('Plus de cartouches',me.x,.9,me.z);return}
 if(me.cool>0){S.reloadMsg=.6;return}
 const aim={x:t.x,y:t.crouch?rockTop(t.rock||coverFor(t)||{r:.34,y0:t.y0})-.05:t.y0+.4,z:t.z,t:.45};
 S.wideAim=aim;me.aiming=true;me.face=Math.sign(t.x-me.x)||me.face;const b=tryFire(me,aim);if(b){S.shot=b;S.fired++}}
function updateSight4(dt){const S=R4;if(S.wideAim)S.wideAim.t-=dt;S.needStand=Math.max(0,(S.needStand||0)-dt);S.reloadMsg=Math.max(0,(S.reloadMsg||0)-dt);
 if(S.sight==='lens'&&S.aim){const k=dt*1.5;S.aim.x=clamp(S.aim.x+k*(keys.has('ArrowRight')-keys.has('ArrowLeft')),S.g.x-12,S.g.x+14);S.aim.y=clamp(S.aim.y+k*.8*(keys.has('ArrowUp')-keys.has('ArrowDown')),.02,5)} // ZQSD and arrows aim
 if(S.sight==='road'&&S.aim){const t=liveFighters().filter(f=>!onRidge(f)).sort((a,b)=>Math.abs(a.x-S.g.x)-Math.abs(b.x-S.g.x))[0];
  if(t&&!(S.mouseAim>0)){const y=t.crouch?rockTop(t.rock||{r:.34,y0:t.y0})-.05:t.y0+.34;S.aim.x+=(t.x-S.aim.x)*Math.min(1,dt*10);S.aim.y+=(y-S.aim.y)*Math.min(1,dt*10);S.aim.z=t.z}} // touch: the marker settles on the road fighter
 S.mouseAim=Math.max(0,(S.mouseAim||0)-dt);const sb=get('#shelter'),lab=S.stance==='crouch'?'Debout':'Abri';if(sb.textContent!==lab)sb.textContent=lab}
const lensOpen4=()=>!!R4&&mode==='play'&&R4.sight==='lens';
const lensGeom=()=>({cx:w/2,cy:h/2,r:Math.min(w,h)*.43});
// pointer: inside the lens a drag (or the mouse) pans the aim; everywhere else the old walking drag applies
function r4Pointer(e,kind){const S=R4;if(!S||round!==4||mode!=='play'||!S.g||S.phase!=='ground')return false;
 if(S.g.hang||S.g.chute)return false;
 const L=lensGeom(),inside=Math.hypot(e.clientX-L.cx,e.clientY-L.cy)<L.r;
 if(lensOpen4()&&S.aim){
  if(kind==='down'){S.aimDrag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);return true}
  if(kind==='move'&&S.aimDrag&&e.pointerId===S.aimDrag.id){panAim(e.clientX-S.aimDrag.x,e.clientY-S.aimDrag.y,2.6);S.aimDrag.x=e.clientX;S.aimDrag.y=e.clientY;return true}
  if(kind==='move'&&e.pointerType==='mouse'&&!drag){panAim(e.movementX||0,e.movementY||0,2.6);return true}
  if(kind==='up'&&S.aimDrag&&e.pointerId===S.aimDrag.id){S.aimDrag=null;return true}
  return true} // in the lens every pointer aims; none of them walks
 if(S.sight==='road'&&e.pointerType==='mouse'&&kind==='move'&&S.aim){const k=P4(S.aim.x,S.aim.y,S.aim.z)[2];
  S.aim.x=S.cam.x+(e.clientX-w/2)/k;S.aim.y=clamp(S.cam.y-(e.clientY-h*.46)/k,.02,5);S.mouseAim=1.5;return false}
 return false}
function panAim(dx,dy,zoom){const S=R4,k=P4(S.aim.x,S.aim.y,S.aim.z)[2]*zoom;S.aim.x=clamp(S.aim.x+dx/k,S.g.x-12,S.g.x+14);S.aim.y=clamp(S.aim.y-dy/k,.02,5)}

// ---------- gunfire ink effects (short, black and white) ----------
function gunFx(kind,p,dir,extra={}){R4.gfx.push({kind,x:p[0],y:p[1],z:p[2],dir:dir||1,t:0,dur:{star:.12,chips:.4,dust:.5,splat:.5,burst:.6}[kind],seed:Math.random()*9,...extra})}
function updateGfx(dt){const S=R4;for(const g of S.gfx)g.t+=dt;S.gfx=S.gfx.filter(g=>g.t<g.dur);S.shake=Math.max(0,(S.shake||0)-dt)}
function drawGfx(g){const [a,b,k]=P4(g.x,g.y,g.z),u=g.t/g.dur;c.save();
 if(g.kind==='star'){ // a sharp hand-drawn star at the barrel
  const R=k*.16*(u<.35?u/.35:1)*(1.15-u*.4),n=8;c.fillStyle='#121212';c.beginPath();
  for(let i=0;i<n*2;i++){const q=g.seed+i*Math.PI/n,rr=i%2?R*.28:R*(i%4?1:1.35);c.lineTo(a+Math.cos(q)*rr+g.dir*R*.4,b+Math.sin(q)*rr*.8)}c.closePath();c.fill();
  c.strokeStyle='#121212';c.lineWidth=1.4;for(const d of [-.22,0,.22])line([[a+g.dir*R*1.1,b+d*R],[a+g.dir*R*(2.1+u),b+d*R*1.6]])}
 else if(g.kind==='chips'){ // the rock chips: angular shards kick back toward the shooter
  c.fillStyle='#121212';for(let i=0;i<7;i++){const q=g.seed+i*.9,v=k*(.35+.25*Math.sin(g.seed*3+i)),px=a-g.dir*Math.abs(Math.cos(q))*v*u,py=b-Math.abs(Math.sin(q))*v*u+k*.5*u*u,s=k*.025*(1-u*.6);
   c.beginPath();c.moveTo(px,py-s);c.lineTo(px+s*.9,py+s*.6);c.lineTo(px-s*.7,py+s*.4);c.closePath();c.fill()}
  c.strokeStyle='#121212';c.lineWidth=1.2;line([[a,b],[a-g.dir*k*.04,b-k*.03],[a-g.dir*k*.02,b-k*.07]])}
 else if(g.kind==='dust'){ // the ground throws up grey dust
  c.strokeStyle='#8a8a8a';c.lineWidth=1.2;for(let i=0;i<5;i++){const q=Math.PI*(.15+.7*i/4),r=k*(.05+.22*u);c.beginPath();c.arc(a+Math.cos(q)*r*.8,b-Math.sin(q)*r*.9,k*.03*(1+u),0,Math.PI*2);c.stroke()}
  line([[a-k*.1*u,b],[a+k*.1*u,b]])}
 else if(g.kind==='splat'||g.kind==='burst'){ // a hit, or a grenade: an ink splash with drips
  const R=k*(g.kind==='burst'?NADE.r*.9:.12)*Math.min(1,u*5),n=11;c.fillStyle='#121212';c.globalAlpha=1-Math.max(0,u-.6)/.4;c.beginPath();
  for(let i=0;i<n;i++){const q=g.seed+i*2*Math.PI/n,rr=R*(.55+.45*Math.abs(Math.sin(g.seed*5+i*1.7)));c.lineTo(a+Math.cos(q)*rr,b+Math.sin(q)*rr*(g.kind==='burst'?.45:.85))}c.closePath();c.fill();
  for(let i=0;i<9;i++){const q=g.seed*2+i*.7,d=R*(1.1+u*1.2);c.beginPath();c.arc(a+Math.cos(q)*d,b+Math.sin(q)*d*(g.kind==='burst'?.4:.8)-(g.kind==='burst'?R*.6*u:0),Math.max(1,k*.012),0,Math.PI*2);c.fill()}}
 c.restore()}
// a broken ink trail: dashes that point back at the shooter, gone a moment after impact
function drawTrail(b){const pts=[b.from,...b.trail.slice(-8)].map(p=>P4(...p)),k=P4(b.x,b.y,b.z)[2];
 c.save();c.globalAlpha=b.end?Math.max(0,1-b.age/.28):1;c.strokeStyle='#3a3a3a';c.lineWidth=clamp(k*.012,1,2.2);c.setLineDash([Math.max(3,k*.1),Math.max(2,k*.06)]);line(pts);c.setLineDash([]);
 if(!b.end){const [a,q]=pts[pts.length-1],n=Math.hypot(b.v[0],b.v[1])||1;c.strokeStyle='#121212';c.lineWidth=clamp(k*.04,2,5);line([[a,q],[a-b.v[0]/n*k*.12,q+b.v[1]/n*k*.12]])}
 c.restore()}

// ---------- ink grenades: a rule anyone could use; for now only the bots decide to throw ----------
function throwNade(ch,tx){const S=R4,from=[ch.x+ch.face*.15,ch.y0+.55,ch.z];
 S.nades.push({team:ch.team,owner:ch.id,from,to:[tx,0,S.g.z],t:0,state:'air',hit:false});S.log.push({t:+S.t.toFixed(2),kind:'nade',owner:ch.id,at:+tx.toFixed(2)})}
function stepNades(dt){const S=R4;
 for(const n of S.nades){n.t+=dt;
  if(n.state==='air'&&n.t>=NADE.flight)n.state='armed';
  if(n.state==='armed'&&n.t>=NADE.flight+NADE.fuse){n.state='burst';gunFx('burst',n.to,1);S.shake=.14;
   for(const ch of S.chars)if(ch.team!==n.team&&!ch.down&&!ch.away&&Math.abs(ch.x-n.to[0])<NADE.r){ // cover does not stop a grenade; walkers are not characters
    if(ch.id==='me'){if(!n.hit&&grace<=0){n.hit=true;lives--;grace=1.2;ch.hitT=.45;if(!lives)menu('over')}}else{ch.down=true}}
   S.log.push({t:+S.t.toFixed(2),kind:'burst',owner:n.owner,hitMe:n.hit})}}
 S.nades=S.nades.filter(n=>n.state!=='burst')}
function nadePos(n){const u=Math.min(1,n.t/NADE.flight),[x0,y0,z0]=n.from,[x1,,z1]=n.to;return [x0+(x1-x0)*u,y0*(1-u)+Math.sin(Math.PI*u)*1.4,z0+(z1-z0)*u]}
function drawNadeMark(n){const S=R4,[gx,,gz]=n.to,left=1-clamp((n.t)/(NADE.flight+NADE.fuse),0,1),ring=NADE.r*(1+left*.9);
 const ell=(r,dash,lw)=>{c.setLineDash(dash);c.lineWidth=lw;c.beginPath();for(let i=0;i<=36;i++){const q=i/36*Math.PI*2,[a,b]=P4(gx+Math.cos(q)*r,0,gz+Math.sin(q)*r*.35);i?c.lineTo(a,b):c.moveTo(a,b)}c.stroke();c.setLineDash([])};
 c.save();c.strokeStyle='#121212';ell(NADE.r,[],1.2);ell(ring,[7,5],2.6);                    // the blast edge, and the warning ring closing on it
 const [a,b,k]=P4(gx,0,gz),s=k*.1;c.lineWidth=2.4;line([[a-s,b-s*.45],[a+s,b+s*.45]]);line([[a-s,b+s*.45],[a+s,b-s*.45]]);c.restore()} // the landing mark
function drawNade(n){const [a,b,k]=P4(...nadePos(n)),r=clamp(k*.05,2.5,9);c.fillStyle='#121212';c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fill();
 c.fillStyle='white';c.beginPath();c.arc(a-r*.35,b-r*.35,r*.28,0,Math.PI*2);c.fill();c.strokeStyle='#121212';c.lineWidth=1.3;const f=Math.sin(time*40)*r*.4;line([[a+r*.6,b-r*.8],[a+r*1.1+f,b-r*1.5],[a+r*1.5,b-r*1.4-f]])} // a fizzing fuse
// the bot's decision only: lob when you stay behind the same rock too long
function botNade(f,dt){const S=R4,me=S.g,b=f.brain;f.nadeCool=(f.nadeCool??(NADE.cool*.5))-dt;
 if(b.state==='lob'){f.input.crouch=false;f.input.aim=null;f.lob=1;if(b.t<=0){throwNade(f,me.x);f.lob=0;b.state='hide';b.t=1.2;f.nadeCool=NADE.cool+Math.random()*4}return true}
 if(b.state==='hide'&&b.t<=0&&!S.nades.length&&f.nadeCool<=0&&me.crouch&&!me.hang&&!me.chute&&S.sameRockT>NADE.after&&!f.down){b.state='lob';b.t=.55;return true}
 return false}

// ---------- lens drawing ----------
function lensHud4(){const S=R4,me=S.g,L=lensGeom();c.save();
 if(me.crouch){ // crouched: your own rock fills the bottom of the lens — you are safe, and you must stand to fire
  c.save();c.beginPath();c.arc(L.cx,L.cy,L.r,0,Math.PI*2);c.clip();c.fillStyle='#151515';c.beginPath();c.moveTo(L.cx-L.r,L.cy+L.r);
  for(let i=0;i<=8;i++){const x=L.cx-L.r+2*L.r*i/8,yy=L.cy+L.r*(.38-.12*Math.sin(i*1.3+.6)-.06*(i%2));c.lineTo(x,yy)}c.lineTo(L.cx+L.r,L.cy+L.r);c.closePath();c.fill();c.restore()}
 c.fillStyle='white';c.font='bold 13px monospace';c.textAlign='left';
 const lines=[me.cool>0||S.reloadMsg?'RECHARGE…':'POSITION VERROUILLÉE',mobile?'GLISSE : VISER':'ZQSD · SOURIS : VISER',mobile?'TIRER · FERMER':'M : TIRER · ÉCHAP : MARCHER'];
 if(w>h)lines.forEach((t,i)=>c.fillText(t,16,L.cy-14+i*18)); // in the dark margin, clear of the buttons
 else c.fillText(lines[0],Math.max(12,L.cx-L.r),Math.max(70,L.cy-L.r-14));c.restore()}
function roadMarker4(){const [a,b]=P4(R4.aim.x,R4.aim.y,R4.aim.z);c.save();c.strokeStyle='#121212';c.fillStyle='#121212';c.lineWidth=1.4; // small, monochrome
 c.beginPath();c.arc(a,b,6,0,Math.PI*2);c.stroke();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])line([[a+dx*8,b+dy*8],[a+dx*11,b+dy*11]]);c.beginPath();c.arc(a,b,1.3,0,Math.PI*2);c.fill();c.restore()}

// ---------- touch controls for the valley ----------
for(const [id,key] of [['left4','ArrowLeft'],['right4','ArrowRight']]){const b=get('#'+id);
 b.onpointerdown=e=>{if(mode!=='play')return;b.setPointerCapture(e.pointerId);keys.add(key)};b.onlostpointercapture=()=>keys.delete(key)}
get('#shelter').onpointerdown=null;get('#shelter').onlostpointercapture=null;
get('#shelter').onclick=()=>{if(R4&&mode==='play'&&R4.g)R4.stance=R4.stance==='crouch'?'stand':'crouch'}; // one control: Abri ↔ Debout
get('#closeLens').onclick=()=>closeSight4();
get('#aim4').onclick=()=>toggleAim4(); // wired here, after round4.js has defined it (the button toggles; the O key only opens)
