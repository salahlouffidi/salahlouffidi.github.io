// Round 6 mosquitoes. They come head-on out of the depth of the lagoon, grow as they near, aim at the pilot,
// then lunge on a line they can no longer change. Feint (left, right, up, down) and the mosquito flies past you,
// straight into the screen itself: the picture cracks where it lands, the cracks stay on the screen while the
// lagoon moves on behind them, then fade. If it reaches you first, it stings and you lose a life.
// World units: lateral like x (one unit = `unit` px at k=1), depth z with the pilot at z=0 and the camera at z=-8,
// height hy measured down from the horizon in the same units.
const WAVES6=[1,2,2,3,3,3];
const BUG6={aim:.8,lunge:.5,reach:.3,reachY:.26,gap:.45,fly:.2};
function k6(z){return 8/(8+z)}
function unit6(){return Math.min(w*.22,h*.36)}
function cx6(){return w*.5-x*unit6()*.20}
function php6(){return (pilotY6()-h*.34)/unit6()}
function log6(kind,o){if(lagoon&&round===6)lagoon.log.push(Object.assign({kind,t:+time.toFixed(2)},o||{}))}
function hud6(){const s=lagoon;return 'LAGUNE · ESSAIM '+Math.min(WAVES6.length,s.wave+(s.swarm?1:0))+' / '+WAVES6.length+' · '+lives+' VIE'+(lives===1?'':'S')}

function swarm6(){
 const s=lagoon,n=WAVES6[s.wave],ph=php6();s.swarm={t:0,n};s.bugs=[];
 for(let j=0;j<n;j++){const a=(j-(n-1)/2);
  s.bugs.push({id:j,state:'wait',delay:j*.5,t:0,flap:Math.random()*6,hl:a*.85+(Math.random()-.5)*.3,hz:7+Math.abs(a)*.9+Math.random()*.6,hh:(Math.random()-.5)*.5,
   lat:0,z:40,hy:ph})}
 log6('swarm',{wave:s.wave+1,n});stats();
}

function stepBugs6(dt){
 const s=lagoon;s.sting=Math.max(0,s.sting-dt);s.shake=Math.max(0,s.shake-dt);
 for(const cr of s.cracks)stepCrack6(cr,dt);s.cracks=s.cracks.filter(cr=>cr.t<cr.life);
 if(!s.swarm){
  if(s.done)return;s.next-=dt;
  if(s.next<=0){if(s.wave<WAVES6.length)swarm6();else{s.done=true;log6('crossed');startWave7()}}
  return}
 const W=s.swarm,ph=php6(),cx=cx6(),unit=unit6();W.t+=dt;
 let busy=s.bugs.some(b=>b.state==='aim'||b.state==='charge');
 for(const b of s.bugs){
  b.t+=dt;b.flap+=dt*62;
  if(b.state==='wait'){if(b.t>=b.delay){b.state='come';b.t=0;b.from=[b.hl*.35+(Math.random()-.5)*.8,40,ph+b.hh-.6];buzz6(b,true);log6('come',{i:b.id})}continue}
  if(b.state==='come'){
   // out of the far haze, growing as it nears
   const q=Math.min(1,b.t/1.5),e=1-(1-q)**2.2;
   b.lat=b.from[0]+(b.hl-b.from[0])*e+Math.sin(b.t*5+b.id)*.08*(1-q);b.z=b.from[1]+(b.hz-b.from[1])*e;b.hy=b.from[2]+(ph+b.hh-b.from[2])*e;
   if(q>=1){b.state='hover';b.t=0}}
  else if(b.state==='hover'){
   b.lat=b.hl+(x-b.hl)*.15+Math.sin(W.t*2.3+b.id*2)*.08;b.z=b.hz+Math.sin(W.t*1.7+b.id)*.15;b.hy=ph+b.hh+Math.sin(W.t*3.1+b.id*1.3)*.05;
   if(!busy&&b.t>BUG6.gap){b.state='aim';b.t=0;b.ax=x;b.ah=ph;busy=true;log6('aim',{i:b.id,x:+x.toFixed(2),y:+y.toFixed(2)})}}
  else if(b.state==='aim'){
   // it follows you with a lag, so a quick change of direction right before the lunge leaves it pointing at the old spot
   const r=Math.min(1,dt*4.2);b.ax+=(x-b.ax)*r;b.ah+=(ph-b.ah)*r;b.z+=(b.hz+.6-b.z)*Math.min(1,dt*3);
   if(b.t>=BUG6.aim){const T=BUG6.lunge;b.vl=(b.ax-b.lat)/T;b.vz=-b.z/T;b.vh=(b.ah-b.hy)/T;
    b.state='charge';b.t=0;log6('charge',{i:b.id,aimx:+b.ax.toFixed(2),x:+x.toFixed(2),y:+y.toFixed(2)})}}
  else if(b.state==='charge'){
   const z0=b.z;b.lat+=b.vl*dt;b.z+=b.vz*dt;b.hy+=b.vh*dt;
   if(z0>0&&b.z<=0){
    const dl=(b.lat-x)/BUG6.reach,dh=(b.hy-ph)/BUG6.reachY;
    if(dl*dl+dh*dh<1&&s.sting<=0){b.state='sting';b.t=0;b.off=[b.lat-x,b.hy-ph];lives--;s.sting=.9;log6('sting',{i:b.id,x:+x.toFixed(2),y:+y.toFixed(2)});pik6();buzz6(b,false);stats();
     if(!lives){menu('over');return}continue}
    // missed: from here it keeps its line on screen, rushes at the viewer and grows until it meets the screen
    const p0=[cx+b.lat*unit,h*.34+b.hy*unit],k1=k6(-.6),p1=[cx+(b.lat+b.vl*.04)*unit*k1,h*.34+(b.hy+b.vh*.04)*unit*k1];
    let vx=(p1[0]-p0[0])/.04,vy=(p1[1]-p0[1])/.04;const sp=Math.hypot(vx,vy),cap=Math.min(w,h)*1.6;if(sp>cap){vx*=cap/sp;vy*=cap/sp}
    b.state='fly';b.t=0;b.sx=p0[0];b.sy=p0[1];b.vx=vx;b.vy=vy;
    log6('dodge',{i:b.id,x:+x.toFixed(2),y:+y.toFixed(2),lat:+b.lat.toFixed(2),hy:+b.hy.toFixed(2)})}}
  else if(b.state==='fly'){
   b.sx+=b.vx*dt;b.sy+=b.vy*dt;const mx=w*.08,my=h*.1;
   if(b.t>=BUG6.fly||b.sx<mx||b.sx>w-mx||b.sy<my||b.sy>h-my){b.sx=clamp(b.sx,mx,w-mx);b.sy=clamp(b.sy,my,h-my);
    b.state='splat';b.t=0;buzz6(b,false);crunch6();s.shake=.3;s.cracks.push(crack6(b.sx,b.sy));log6('screen-hit',{i:b.id,sx:Math.round(b.sx),sy:Math.round(b.sy)})}}
  else if(b.state==='sting'){b.lat=x+b.off[0];b.z=0;b.hy=ph+b.off[1];if(b.t>.45){b.state='leave';b.t=0}}
  else if(b.state==='leave'){b.z+=dt*9;b.hy-=dt*.6;if(b.t>1.4)b.state='gone'}
  else if(b.state==='splat'){b.vy2=(b.vy2||0)+(b.t>.5?dt*40:0);b.sy+=b.vy2*dt;if(b.t>2.4)b.state='gone'}
  buzz6(b);
 }
 if(s.bugs.length&&s.bugs.every(b=>b.state==='gone'||(b.state==='splat'&&b.t>.8))){s.wave++;s.swarm=null;s.next=s.wave<WAVES6.length?1.6:1.4;log6('swarm-clear',{wave:s.wave});stats()}
}

// ---------- the cracked screen ----------
// Uneven radial cracks that wobble and branch, joined by broken rings into irregular pieces. Sizes are in
// screen units S (a fraction of the shorter screen side), so the crack is fixed to the screen, not the world.
function crack6(X0,Y0){
 const segs=[],rad=[],n=8+(Math.random()*5|0),base=Math.random()*6.283,R=[.06+Math.random()*.04,.2+Math.random()*.09,.42+Math.random()*.16];
 const branch=(p,ang,len,d0,depth)=>{let q=p,a=ang,d=d0,r=0;while(r<len){const st=.03+Math.random()*.05;a+=(Math.random()-.5)*.4;const nq=[q[0]+Math.cos(a)*st,q[1]+Math.sin(a)*st];
  segs.push({a:q,b:nq,d0:d,d1:d+st,w:.9-.25*depth});q=nq;d+=st;r+=st;
  if(depth<2&&Math.random()<.18)branch(q,a+(Math.random()<.5?-1:1)*(.35+Math.random()*.5),len*.45,d,depth+1)}};
 for(let i=0;i<n;i++){
  let a=base+i*6.283/n+(Math.random()-.5)*6.283/n*.7;const len=.26+Math.random()**1.5*1.3,pts=[[0,0]];let r=0,d=0;
  while(r<len){const st=.035+Math.random()*.06;a+=(Math.random()-.5)*.26;const p=pts[pts.length-1],q=[p[0]+Math.cos(a)*st,p[1]+Math.sin(a)*st];pts.push(q);
   segs.push({a:p,b:q,d0:d,d1:d+st,w:1.7-1.1*Math.min(1,d/len)});d+=st;r=Math.hypot(q[0],q[1]);
   if(pts.length>3&&r<len-.05&&Math.random()<.2)branch(q,a+(Math.random()<.5?-1:1)*(.3+Math.random()*.6),.06+Math.random()*.3,d,1)}
  rad.push({pts,len});
 }
 const at=(rd,r)=>{for(let j=1;j<rd.pts.length;j++)if(Math.hypot(...rd.pts[j])>=r)return j;return -1};
 const ring=rad.map(()=>[]);
 R.forEach((r,ri)=>{for(let i=0;i<n;i++){const A=rad[i],B=rad[(i+1)%n],ja=at(A,r),jb=at(B,r);
  if(ja<0||jb<0||Math.random()>(ri===2?.55:.82))continue;const P=A.pts[ja],Q=B.pts[jb],m=[(P[0]+Q[0])/2*(.92+Math.random()*.08)+(Math.random()-.5)*.015,(P[1]+Q[1])/2*(.92+Math.random()*.08)+(Math.random()-.5)*.015];
  segs.push({a:P,b:m,d0:r*1.1,d1:r*1.1+.05,w:.8},{a:m,b:Q,d0:r*1.1+.05,d1:r*1.1+.1,w:.8});ring[i][ri]=[ja,jb]}});
 // shards: the pieces between two neighbouring radial cracks and two rings; each shows the picture a little shifted
 const shards=[];
 for(let i=0;i<n;i++){const A=rad[i],B=rad[(i+1)%n];let prev=null;
  for(let ri=0;ri<R.length;ri++){const g=ring[i][ri];if(!g)break;const [ja,jb]=g;
   const pa=prev?A.pts.slice(prev[0],ja+1):A.pts.slice(0,ja+1),pb=prev?B.pts.slice(prev[1],jb+1):B.pts.slice(1,jb+1);
   shards.push({poly:[...pa,...pb.reverse()],ox:(Math.random()-.5)*.03,oy:(Math.random()-.5)*.025,shade:Math.random()*.16,d:R[ri]*1.15,hole:ri===0&&Math.random()<.3});prev=g}}
 const crush=[];for(let i=0;i<16;i++){const a=Math.random()*6.283,r=Math.random()*.045;crush.push({a:[Math.cos(a)*r,Math.sin(a)*r],b:[Math.cos(a+1)*r*1.6,Math.sin(a+1)*r*1.6]})}
 const cr={X0,Y0,t:0,life:4.6,segs,shards,crush,chips:[],spawned:false};
 log6('glass',{cracks:n,segs:segs.length,shards:shards.length});return cr;
}
function stepCrack6(cr,dt){
 cr.t+=dt;
 if(!cr.spawned&&cr.t>.08){cr.spawned=true;
  for(let i=0;i<9;i++){const a=Math.random()*6.283,r=Math.random()*.12,sz=.008+Math.random()*.02;
   cr.chips.push({u:Math.cos(a)*r,v:Math.sin(a)*r,vu:(Math.random()-.5)*.5,vv:-.12+Math.random()*.2,rot:Math.random()*6,vr:(Math.random()-.5)*14,sz,life:1.1+Math.random()*.6,
    pts:[[0,-sz],[sz*.9,sz*(.2+Math.random()*.6)],[-sz*(.5+Math.random()*.6),sz*.7]]})}}
 for(const p of cr.chips){p.vv+=dt*2.4;p.u+=p.vu*dt;p.v+=p.vv*dt;p.rot+=p.vr*dt;p.life-=dt}
 cr.chips=cr.chips.filter(p=>p.life>0);
}
function drawCracks6(){
 const list=lagoon.cracks;if(!list.length)return;const S=Math.min(w,h)*.46;
 for(const cr of list)drawCrack6(cr,cr.X0,cr.Y0,S,cr.t<2.2?1:Math.max(0,1-(cr.t-2.2)/(cr.life-2.2)));
}
// one crack drawn at screen point (X0,Y0) with size S px per crack unit; also used by Round 7's island barrier
function drawCrack6(cr,X0,Y0,S,fade){
 const d=canvas.width/w,reach=cr.t*4.6,X=u=>X0+u*S,Y=v=>Y0+v*S;
 c.save();c.globalAlpha*=fade;
 for(const s of cr.shards){if(reach<s.d)continue;
  const xs=s.poly.map(p=>X(p[0])),ys=s.poly.map(p=>Y(p[1])),dx=s.ox*S,dy=s.oy*S,
   x0=Math.max(0,Math.min(...xs)-14),y0=Math.max(0,Math.min(...ys)-14),x1=Math.min(w,Math.max(...xs)+14),y1=Math.min(h,Math.max(...ys)+14);
  if(x1<x0+2||y1<y0+2)continue;
  c.save();c.beginPath();s.poly.forEach((p,j)=>j?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.closePath();c.clip();
  c.drawImage(canvas,(x0-dx)*d,(y0-dy)*d,(x1-x0)*d,(y1-y0)*d,x0,y0,x1-x0,y1-y0);
  const g=s.shade>.08?120:255;c.fillStyle=s.hole?'rgba(60,60,60,.16)':`rgba(${g},${g},${g},${s.shade*.9})`;c.fill();c.restore()}
 c.lineCap='round';const lw=Math.max(.8,Math.min(w,h)*.0024);
 c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(X(0),Y(0),.02*S,0,7);c.fill();
 c.strokeStyle='#222';c.lineWidth=lw*.7;for(const q of cr.crush)line([[X(q.a[0]),Y(q.a[1])],[X(q.b[0]),Y(q.b[1])]]);
 for(const pass of [0,1]){c.strokeStyle=pass?'#141414':'rgba(255,255,255,.9)';
  for(const s of cr.segs){if(reach<=s.d0)continue;const f=Math.min(1,(reach-s.d0)/(s.d1-s.d0)),bx=s.a[0]+(s.b[0]-s.a[0])*f,by=s.a[1]+(s.b[1]-s.a[1])*f;
   c.lineWidth=pass?Math.max(.45,s.w*lw):s.w*lw+1.6;const o=pass?0:.9;line([[X(s.a[0])+o,Y(s.a[1])+o],[X(bx)+o,Y(by)+o]])}}
 for(const p of cr.chips){c.save();c.globalAlpha=fade*Math.min(1,p.life/.4);c.translate(X(p.u),Y(p.v));c.rotate(p.rot);c.scale(S,S);
  c.fillStyle='white';c.strokeStyle='#222';c.lineWidth=1/S;c.beginPath();p.pts.forEach((q,j)=>j?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill();c.stroke();c.restore()}
 c.restore();
}

// ---------- drawing ----------
// far: mosquitoes still in front of the pilot (smallest first). near: those that passed him and the ones crushed on the screen.
function drawBugs6(cx,unit,horizon,layer){
 const s=lagoon,list=s.bugs.filter(b=>b.state!=='wait'&&b.state!=='gone');
 const P=b=>{const k=k6(b.z);return [cx+b.lat*unit*k,horizon+b.hy*unit*k,k]};
 const base=Math.max(unit*.0042,.75);
 if(layer==='far'){
  for(const b of list.filter(b=>['come','hover','aim','charge'].includes(b.state)).sort((a,b)=>b.z-a.z)){
   const [sx,sy,k]=P(b);if(b.state==='aim')aimMark6(b,sx,sy,k,cx,unit,horizon);bugFront6(sx,sy,base*k,b,b.state==='charge'?1:0)}
  return}
 for(const b of list.filter(b=>b.state==='sting'||b.state==='leave')){const [sx,sy,k]=P(b);bugFront6(sx,sy,base*k,b,0)}
 for(const b of list.filter(b=>b.state==='fly')){const q=b.t/BUG6.fly,sz=base*(1+3.6*q*q);bugFront6(b.sx,b.sy-7*sz*q,sz,b,1)}
 for(const b of list.filter(b=>b.state==='splat'))splat6(b,base);
 if(s.sting>0){const a=cx+x*unit,y0=pilotY6(),r=Math.min(w,h)*.05;c.save();c.globalAlpha=Math.min(1,s.sting/.4);c.strokeStyle='#1a1a1a';c.lineWidth=1.6;
  for(let i=0;i<5;i++){const q=i*1.257+.3;line([[a+Math.cos(q)*r*.55,y0-r*.3+Math.sin(q)*r*.55],[a+Math.cos(q)*r,y0-r*.3+Math.sin(q)*r]])}
  c.fillStyle='#1a1a1a';c.font=`italic bold ${Math.round(r*.55)}px Georgia`;c.textAlign='center';c.fillText('pic !',a+r*1.3,y0-r*1.1);c.restore()}
}
function aimMark6(b,sx,sy,k,cx,unit,horizon){
 const ax=cx+b.ax*unit,ay=horizon+b.ah*unit,q=Math.min(1,b.t/BUG6.aim),r=(26-15*q)*Math.min(w,h)*.0016;
 c.save();c.strokeStyle='#333';c.lineWidth=1;c.setLineDash([4,5]);line([[sx,sy+8*k],[ax,ay]]);c.setLineDash([]);c.lineWidth=1.3;
 c.beginPath();c.arc(ax,ay,r,0,7);c.stroke();line([[ax-r-4,ay],[ax-r+3,ay]]);line([[ax+r-3,ay],[ax+r+4,ay]]);line([[ax,ay-r-4],[ax,ay-r+3]]);line([[ax,ay+r-3],[ax,ay+r+4]]);c.restore();
}
// A head-on mosquito in ink: veined wings spread in a V, a dark humped thorax, the striped abdomen rising behind,
// big eyes, feathery antennae, the long proboscis pointing at you and six long bent legs.
function bugFront6(sx,sy,size,b,rush){
 const fl=Math.sin(b.flap),lw=1/size;c.save();c.translate(sx,sy);c.scale(size,size);c.lineJoin=c.lineCap='round';
 if(rush){c.strokeStyle='#aaa';c.lineWidth=.8*lw;for(let i=0;i<8;i++){const a=i*.785+.4;line([[Math.cos(a)*34,Math.sin(a)*30],[Math.cos(a)*48,Math.sin(a)*42]])}}
 const wing=(dir,ang,a)=>{c.save();c.scale(dir,1);c.translate(5,-8);c.rotate(ang);c.globalAlpha*=a;c.fillStyle='rgba(255,255,255,.8)';c.strokeStyle='#2a2a2a';c.lineWidth=.95*lw;
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(10,-10,36,-22,52,-20);c.bezierCurveTo(58,-16,52,-8,34,-2);c.closePath();c.fill();c.stroke();
  c.lineWidth=.55*lw;line([[2,-1],[50,-18]]);line([[14,-6],[30,-3]]);line([[22,-11],[44,-7]]);line([[30,-15],[36,-3]]);line([[40,-17],[46,-8]]);c.restore()};
 for(const dir of [-1,1]){wing(dir,-.25+fl*.5,.95);wing(dir,-.25-fl*.5,.4)}
 // abdomen behind, foreshortened upward
 c.strokeStyle='#121212';c.lineWidth=1.2*lw;c.fillStyle='white';c.beginPath();c.ellipse(0,-14,5.2,10,0,0,7);c.fill();c.stroke();
 c.fillStyle='#161616';for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,-9-i*5.5,5,1.6,0,0,7);c.fill()}
 // legs
 c.strokeStyle='#161616';c.lineWidth=1*lw;
 for(const dir of [-1,1])for(const g of [[3,-2,16,-10,28,6],[4,2,20,4,30,22],[3,5,12,14,18,32]]){const sw=Math.sin(b.flap*.05+g[1])*1.2;line([[dir*g[0],g[1]],[dir*g[2],g[3]+sw],[dir*g[4],g[5]+sw]])}
 // thorax, head, eyes
 c.fillStyle='#1c1c1c';c.beginPath();c.ellipse(0,-1,8,7,0,0,7);c.fill();
 c.fillStyle='white';c.beginPath();c.ellipse(-2.5,-4,2.2,1.2,-.3,0,7);c.fill();
 c.fillStyle='#161616';c.beginPath();c.arc(0,7,5.4,0,7);c.fill();
 for(const dir of [-1,1]){c.beginPath();c.arc(dir*3.6,6,3.3,0,7);c.fill();c.fillStyle='white';c.beginPath();c.arc(dir*3.1,5,1.05,0,7);c.fill();c.fillStyle='#161616'}
 c.strokeStyle='#161616';c.lineWidth=.7*lw;for(const dir of [-1,1]){line([[dir*2,3],[dir*7,-4],[dir*9,-9]]);for(let i=0;i<3;i++)line([[dir*(4+i*1.6),-1-i*2.6],[dir*(6.5+i*1.6),-2-i*2.6]])}
 c.lineWidth=1.3*lw;line([[0,11],[0,30]]);c.lineWidth=.8*lw;line([[0,30],[0,36]]);
 c.restore();
}
// crushed on the screen: the body flattened against it, ink spattered around, then it slides down and fades
function splat6(b,base){
 if(!b.spots){b.spots=[];for(let i=0;i<26;i++){const a=Math.random()*6.283,r=14+Math.random()**.7*70;b.spots.push([Math.cos(a)*r,Math.sin(a)*r*.85,.6+Math.random()*2.6,a])}}
 const size=base*4.6,fade=b.t<1.2?1:Math.max(0,1-(b.t-1.2)/1.2);c.save();c.globalAlpha=fade;
 c.save();c.translate(b.sx,b.sy-7*size);c.scale(size,size);c.fillStyle='#141414';
 for(const [sx,sy,r,a] of b.spots){c.beginPath();c.ellipse(sx*.45,sy*.45,r*.55,r*.32,a,0,7);c.fill()}
 c.strokeStyle='#141414';c.lineWidth=.8/size;for(let i=0;i<10;i++){const a=i*.628+.2;line([[Math.cos(a)*9,Math.sin(a)*8],[Math.cos(a)*(16+(i%3)*5),Math.sin(a)*(14+(i%3)*4)]])}
 c.restore();
 bugFront6(b.sx,b.sy-7*size,size,{flap:1.2},0);c.restore();
}

// ---------- sound ----------
// a whining buzz per mosquito (two detuned saws through a band-pass, pulsed at the wingbeat), louder and higher
// as it nears and during the lunge; a dry crack when it hits the screen, with a few tinkling chips; "pic" on a sting
const BZ6=new Set();
function snd6(){return typeof audioCtx!=='undefined'&&audioCtx&&audioCtx.state==='running'?audioCtx:null}
function buzz6(b,on){
 const A=snd6();
 if(on===true){if(!A||b.au)return;const o1=A.createOscillator(),o2=A.createOscillator(),bp=A.createBiquadFilter(),am=A.createGain(),lfo=A.createOscillator(),ld=A.createGain(),g=A.createGain();
  const f=560+b.id*47;o1.type=o2.type='sawtooth';o1.frequency.value=f;o2.frequency.value=f*1.012;bp.type='bandpass';bp.frequency.value=f*1.6;bp.Q.value=1.4;
  lfo.frequency.value=36+b.id*3;ld.gain.value=.35;am.gain.value=.65;g.gain.value=0;lfo.connect(ld);ld.connect(am.gain);
  o1.connect(bp);o2.connect(bp);bp.connect(am);am.connect(g);g.connect(A.destination);o1.start();o2.start();lfo.start();b.au={o1,o2,g,f,parts:[o1,o2,lfo]};BZ6.add(b.au);log6('buzz',{i:b.id});return}
 if(!b.au){if(on===undefined&&A&&['come','hover','aim','charge','fly'].includes(b.state))buzz6(b,true);return}const t=A?A.currentTime:0;
 if(on===false){const au=b.au;b.au=null;BZ6.delete(au);if(!A){au.parts.forEach(p=>{try{p.stop()}catch{}});return}
  au.g.gain.cancelScheduledValues(t);au.g.gain.setTargetAtTime(0,t,.03);au.parts.forEach(p=>p.stop(t+.25));return}
 if(!A)return;const k=b.state==='fly'?2.5:k6(b.z),near=clamp((k-.2)/1.4,0,1),pitch=b.state==='charge'||b.state==='fly'?1.25:b.state==='aim'?1.06:1;
 b.au.g.gain.setTargetAtTime(.006+.13*near*near,t,.05);b.au.o1.frequency.setTargetAtTime(b.au.f*pitch,t,.05);b.au.o2.frequency.setTargetAtTime(b.au.f*pitch*1.012,t,.05);
}
// silence every buzz when the flight pauses, ends or leaves the lagoon; they come back on the next update
setInterval(()=>{if(round===6&&mode==='play')return;for(const au of BZ6){try{au.parts.forEach(p=>p.stop())}catch{}}BZ6.clear();
 if(typeof lagoon!=='undefined'&&lagoon)for(const b of lagoon.bugs)b.au=null},200);
function crunch6(){
 const A=snd6();log6('crack-sound',{on:!!A});if(!A)return;const t=A.currentTime,sr=A.sampleRate,len=Math.ceil(sr*.45),buf=A.createBuffer(1,len,sr),d=buf.getChannelData(0);
 for(let i=0;i<len;i++){const s=i/sr;d[i]=(Math.random()*2-1)*(Math.exp(-s/.010)*1.0+Math.exp(-s/.06)*.22)}
 for(let j=0;j<9;j++){const at=Math.floor(sr*(.01+Math.random()*.16));for(let i=0;i<160&&at+i<len;i++)d[at+i]+=(Math.random()*2-1)*.7*Math.exp(-i/30)}
 const src=A.createBufferSource(),hp=A.createBiquadFilter(),g=A.createGain();src.buffer=buf;hp.type='highpass';hp.frequency.value=1500;g.gain.value=.55;
 src.connect(hp);hp.connect(g);g.connect(A.destination);src.start(t);
 for(let j=0;j<5;j++){const o=A.createOscillator(),gg=A.createGain(),at=t+.12+Math.random()*.7;o.type='sine';o.frequency.value=3200+Math.random()*3200;
  gg.gain.setValueAtTime(0,at);gg.gain.linearRampToValueAtTime(.05,at+.004);gg.gain.exponentialRampToValueAtTime(.0005,at+.18);o.connect(gg);gg.connect(A.destination);o.start(at);o.stop(at+.2)}
}
function pik6(){const A=snd6();if(!A)return;const t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.setValueAtTime(1500,t);o.frequency.exponentialRampToValueAtTime(500,t+.09);
 g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+.14)}

// test entry: ?r6=swarm sends the first swarm right away
{const q=new URLSearchParams(location.search).get('r6');if(q){const orig=startLagoon;startLagoon=function(){orig();if(q==='swarm')lagoon.next=.3}}}
