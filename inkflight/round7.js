// Positions are world units, increasing uphill. A landing requires crossing a rock's top from above.
const shoreRocks=[
 [0,225,0],[268,406,16],[456,645,36],[694,846,52],
 [903,1120,75],[1166,1302,90],[1360,1497,107],[1548,1775,128],
 [1822,2044,140],[2092,2284,148],[2338,2590,152],[2639,2844,144],
 [2900,3135,152],[3183,3385,163],[3434,3660,169],[3715,3915,177],
 [3962,4180,184],[4234,4460,190],[4505,4700,197],[4752,5080,205]
];
let shore=null;
function resetShore(){
 const ledge=shoreRocks[shore.checkpoint];
 Object.assign(shore,{x:ledge[0]+32,y:ledge[2],vx:0,vy:0,on:true,wave:ledge[0]-160,age:0,flight:false,bolts:[],burst:0,guard:0,ambush:0,stance:'stand',face:1,bleed:0});shore.blood=shore.blood||[];shore.stains=shore.stains||[];
}
function startWave7(){
 get('#shoreDown').setAttribute('aria-label','Se baisser');get('#shoreJump').textContent='Sauter';round=7;roundSelect.value='7';keys.clear();drag=null;shore={checkpoint:0,t:0};resetShore();
 canvas.classList.remove('lagoon','r5','r5play','r5horse','r5intro');canvas.classList.add('shore');

 get('#hint').textContent=mobile?'◀ ▶ marcher · Sauter · ↓ se baisser':'Q / D : marcher · Espace : sauter · S : se baisser · Z : debout';stats();
}
// Round 4 stance rules: S / ↓ crouches (a tap is enough, it stays), Z / ↑ stands, walking out of a crouch stands you up
function crouchedShore(){return !!shore&&shore.on&&!shore.flight&&shore.stance==='crouch'}
function r7Stance(d){const s=shore;if(!s||s.flight||round!==7||mode!=='play')return;if(d==='ArrowDown')s.stance='crouch';if(d==='ArrowUp')s.stance='stand'}
function jumpShore(){if(round===7&&mode==='play'&&shore.flight){shore.vy=95;return}if(round===7&&mode==='play'&&shore.on){shore.stance='stand';shore.vy=244;shore.on=false}}
function stepWave7(dt){
 const s=shore;s.age+=dt;s.t+=dt;
 const axis=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
 if(!s.flight){if(axis&&s.stance==='crouch'&&!keys.has('ArrowDown'))s.stance='stand';if(keys.has('ArrowDown')&&s.on)s.stance='crouch'}
 const want=s.flight?axis*154:crouchedShore()?0:axis*154; // Round 4 walking: 1.6 units/s, the same easing, no walking while crouched
 s.vx+=(want-s.vx)*Math.min(1,dt*8);s.x=Math.max(0,s.x+s.vx*dt);if(Math.abs(s.vx)>4)s.face=Math.sign(s.vx);s.ph=(s.ph||0)+dt*Math.abs(s.vx)/154*9;
 stepBlood7(dt);
 s.burst=Math.max(0,s.burst-dt);s.guard=Math.max(0,s.guard-dt);
 if(s.flight){
  stepSea7(dt); // over the last cliff, across the orca sea, to the island of Epsilon
  return;
 }
 const old=s.y;s.vy-=580*dt;s.y+=s.vy*dt;s.on=false;
 for(let i=0;i<shoreRocks.length;i++){
  const [left,right,top]=shoreRocks[i];
  if(s.x>=left&&s.x<=right&&s.vy<=0&&old>=top-.001&&s.y<=top){
   s.y=top;s.vy=0;s.on=true;if([4,8,12,16].includes(i))s.checkpoint=Math.max(i,s.checkpoint);break;
  }
 }
 if(s.age>1&&!duelHolds7())s.wave+=dt*117; // the wave holds its breath while its fighter duels
 if(s.y< -78||s.x<s.wave+5){lives--;stats();keys.clear();if(lives<=0){menu('over');get('#note').textContent='La vague a rattrapé le coureur.'}else resetShore();return}
 if(!s.duel)stepKami(dt);stepDuel7(dt);if(mode!=='play')return;
 if(mode==='play'&&s.on&&s.x>=4950&&(!s.duel||s.duel.done)){s.flight=true;s.on=false;get('#shoreDown').setAttribute('aria-label','Descendre');s.vy=80;s.bolts=[];rotorA=null;bank=0;get('#shoreJump').textContent='Monter';get('#hint').textContent=mobile?'Rotor retrouvé · ▶ voler · Monter / ↓':'Rotor retrouvé · D : voler · Z / ↑ monter · S / ↓ descendre';takeoff7()}
}
const shoreDown=document.createElement('button');
shoreDown.id='shoreDown';
shoreDown.className='shoreBtn';
shoreDown.textContent='↓';
get('#shoreJump').before(shoreDown);
for(const [id,key] of [['shoreDown','ArrowDown'],['shoreLeft','ArrowLeft'],['shoreRight','ArrowRight']]){
 const b=get('#'+id);b.onpointerdown=e=>{if(mode!=='play'||round!==7)return;e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(key);if(key==='ArrowDown')r7Stance('ArrowDown')};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(key);
}
get('#shoreJump').onpointerdown=e=>{e.preventDefault();if(round===7&&shore?.flight){get('#shoreJump').setPointerCapture(e.pointerId);keys.add('ArrowUp');return}jumpShore()}; // in flight it is held: the mobile up control
get('#shoreJump').onpointerup=get('#shoreJump').onpointercancel=get('#shoreJump').onlostpointercapture=()=>{if(round===7&&shore?.flight)keys.delete('ArrowUp')};

// Each mountain lookout peeks once, then sends a visible ink pellet across the path.
const kamiLedges=[2,5,8,10,13,15,18];
function stepKami(dt){
 const s=shore;
 while(s.ambush<kamiLedges.length){
  const [left,right,top]=shoreRocks[kamiLedges[s.ambush]], perch=right-22;
  if(s.x<left-65)break;
  s.ambush++;
  if(s.x>perch)continue;
  s.bolts.push({x:perch,y:top+47,vx:-205,vy:-15,life:2});
 }
 for(const b of s.bolts){
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  if(b.life>0&&!s.guard&&Math.abs(b.x-s.x)<9&&b.y>=s.y-2&&b.y<=s.y+(crouchedShore()?19:46)){
   b.life=0;s.burst=.65;s.guard=1.2;bleed7(b);lives--;stats();
   if(lives<=0){menu('over');get('#note').textContent='Touché dans le défilé.';return}
  }
 }
 s.bolts=s.bolts.filter(b=>b.life>0);
}
// ---------------------------------------------------------------------------------------------------------
// Round 7 drawn the Round 4 way: a wide perspective valley in ink, the path at depth 7, peaks and clouds far
// behind, the runner drawn with Round 4's figure. Logic stays in shore units (px); U of them make one world unit.
const U7=96,Z7=7,SEA7=-1.35;
function focal7(){return w>=h?f:Math.max(f,w*1.6)}
function cam7(){const s=shore;if(!s.cam)s.cam={x:s.x/U7+1.2,y:2.3+s.y/U7*.85};return s.cam}
function P7(X,Y,Z){const C=cam7(),d=Math.max(.3,Z+2),k=focal7()*(shore?.zoom||1)/d;return [w/2+(X-C.x)*k,h*(w>=h?.46:.4)-(Y-C.y)*k,k]}
const rnd7=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// the kami landscape: far ridges, a snow cone, a pagoda on a spur, cedar groves, torii, lanterns, shimenawa rocks
const KAMI7=(()=>{const peaks=[],sugi=[],torii=[],toro=[],rope=[];
 for(let i=0;i<26;i++)peaks.push({x:-12+i*3.6+rnd7(i)*2,z:55+rnd7(i+9)*70,hgt:7+rnd7(i+3)*11});
 for(let i=0;i<70;i++)sugi.push({x:-6+i*.95+rnd7(i+40)*.8,z:13+rnd7(i+70)*16,hgt:1.6+rnd7(i+90)*1.8});
 for(const i of [1,4,7,11,14,17,19])torii.push(i);
 for(const i of [0,3,6,9,12,15,18])toro.push(i);
 for(const i of [2,8,13,16])rope.push(i);
 return {peaks,sugi,torii,toro,rope}})();
function sky7(){const C=cam7();c.fillStyle='#fff';c.fillRect(0,0,w,h);
 // Fuji-like snow cone, very far
 const F0=P7(C.x*0+30,0,190),F1=P7(30,16,190),Fw=24;const L=P7(30-Fw,0,190),Rr=P7(30+Fw,0,190);
 c.strokeStyle='#c4c4c4';c.lineWidth=1.2;c.fillStyle='#fff';c.beginPath();c.moveTo(L[0],L[1]);c.lineTo(P7(30-3,16,190)[0],F1[1]);c.lineTo(P7(30+3,16,190)[0],F1[1]);c.lineTo(Rr[0],Rr[1]);c.closePath();c.fill();c.stroke();
 for(let i=0;i<6;i++){const a=P7(30-3-i*.9,16-i*1.6,190),b=P7(30-1.5-i*.6+rnd7(i)*1.2,13-i*1.5-rnd7(i+3)*1.4,190);line([a,b])} // snow streaks
 // clouds and long mist bands (Round 4's cloud stroke)
 c.strokeStyle='#a9a9a9';c.lineWidth=1;for(let i=0;i<12;i++){const [a,b,k]=P7(C.x-30+i*6+((time*.25+i*3)%8),7+i%3*1.6,40+i*3),s=k*.9;
  c.beginPath();c.moveTo(a-s*2,b);c.bezierCurveTo(a-s*3,b-s,a-s,b-2*s,a,b-s);c.bezierCurveTo(a+s,b-3*s,a+2*s,b-s,a+3*s,b);c.closePath();c.stroke()}
 const fadeM=clamp(1-(C.x-54)/14,0,1);c.save();c.globalAlpha=fadeM; // the mountains fade behind you over the sea
 for(const p of [...KAMI7.peaks].sort((a,b)=>b.z-a.z)){if(fadeM<=0)break;if(Math.abs(p.x-C.x)>p.z*1.2)continue;const L=P7(p.x-p.hgt*.9,0,p.z+2),A=P7(p.x,p.hgt,p.z),R=P7(p.x+p.hgt*.8,0,p.z+2);
  c.fillStyle='white';c.strokeStyle=p.z>95?'#c2c2c2':'#8c8c8c';c.lineWidth=1.2;c.beginPath();c.moveTo(L[0],L[1]);c.lineTo(A[0],A[1]);c.lineTo(R[0],R[1]);c.closePath();c.fill();line([L,A,R]);line([A,P7(p.x+p.hgt*.22,p.hgt*.45,p.z-1)])}
 c.strokeStyle='#d2d2d2';for(let i=0;i<5;i++){const z=34+i*9,y=1.2+i*.9,x0=C.x-26+Math.sin(time*.08+i)*2;line([P7(x0,y,z),P7(x0+18+i*3,y,z)]);line([P7(x0+24,y+.4,z),P7(x0+40,y+.4,z)])} // mist
 if(fadeM>0)pagoda7(C.x*.35+14,4.2,62);c.restore()}
function pagoda7(x,y0,z){const [a,b,k]=P7(x,y0,z);if(a<-80||a>w+80)return;c.save();c.strokeStyle='#8a8a8a';c.fillStyle='white';c.lineWidth=1.1;
 line([P7(x-2,0,z+3),P7(x,y0,z),P7(x+2.5,0,z+3)]); // the spur it stands on
 for(let i=0;i<5;i++){const yy=y0+i*.62,ww=1.05-i*.15,p1=P7(x-ww,yy+.32,z),p2=P7(x+ww,yy+.32,z),q1=P7(x-ww*.55,yy,z),q2=P7(x+ww*.55,yy,z);
  c.beginPath();c.moveTo(q1[0],q1[1]);c.lineTo(q2[0],q2[1]);c.lineTo(q2[0],P7(0,yy+.3,z)[1]);c.lineTo(q1[0],P7(0,yy+.3,z)[1]);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(p1[0],p1[1]-2);c.quadraticCurveTo((p1[0]+p2[0])/2,p1[1]-k*.28,p2[0],p2[1]-2);c.quadraticCurveTo((p1[0]+p2[0])/2,p1[1]-k*.12,p1[0],p1[1]-2);c.fill();c.stroke()}
 line([P7(x,y0+3.4,z),P7(x,y0+4.3,z)]);c.restore()}
function sugi7(t){const [a,b,k]=P7(t.x,SEA7+.4,t.z);if(a<-60||a>w+60)return;const H=t.hgt*k,W=H*.28;c.save();c.strokeStyle=t.z>22?'#9b9b9b':'#6a6a6a';c.fillStyle='white';c.lineWidth=1;
 line([[a,b],[a,b-H*.25]]);for(let i=0;i<4;i++){const y1=b-H*(.2+i*.2),y2=y1-H*.34,ww=W*(1-i*.2);c.beginPath();c.moveTo(a-ww,y1);c.lineTo(a,y2);c.lineTo(a+ww,y1);c.closePath();c.fill();c.stroke()}c.restore()}
function sea7(){const C=cam7();c.strokeStyle='#9c9c9c';c.lineWidth=1;const t=shore.t;
 for(let z=2.2;z<60;z*=1.13){const step=.45+z*.1;for(let X=Math.floor((C.x-14-z*.6)/step)*step;X<C.x+14+z*.6;X+=step){const j=rnd7(X*3+z),[a,b,k]=P7(X+j*.4,SEA7+Math.sin(X*1.7+t*2+z)*.05,z);if(a<-10||a>w+10)continue;const s=clamp(k*.18,3,18);line([[a-s,b],[a-s*.3,b-s*.15],[a+s*.4,b]])}}}
function ledgeFace7(i){const [a0,b0,t0]=shoreRocks[i],a=a0/U7,b=b0/U7,top=t0/U7,zf=6.25,zb=7.75,n=Math.max(3,Math.round((b-a)/.35)),j=k=>(rnd7(i*31+k)-.5);
 // a rock outcrop over the sea: a flat walkable top with a broken back edge, a front face that narrows down into the water
 const front=[],back=[];for(let q=0;q<=n;q++){const X=a+(b-a-.06)*q/n;front.push(P7(X,top,zf+(q&&q<n?j(q)*.08:0)));back.push(P7(X+j(q+50)*.08,top+(q&&q<n?j(q+20)*.05:0),zb+j(q+70)*.22))}
 const k0=front[0][2];c.strokeStyle='#202020';c.lineWidth=clamp(k0*.022,1,2.4);
 c.fillStyle='#fff';c.beginPath();front.forEach((p,q)=>q?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let q=back.length-1;q>=0;q--)c.lineTo(back[q][0],back[q][1]);c.closePath();c.fill();c.stroke();
 const face=[...front];for(let q=6;q>=0;q--){const u=q/6,X=b-.04-u*.0+(-(b-a)*u),Y=top-.06-(top-SEA7)*(1-Math.abs(u-.5)*.0);}
 const side=[P7(b,top-.05,zf),P7(b-.12+j(3)*.1,top*.4+SEA7*.6,zf-.05),P7(b-.22+j(4)*.1,SEA7,zf-.1),P7(a+.2+j(5)*.1,SEA7,zf-.1),P7(a+.1+j(6)*.1,top*.5+SEA7*.5,zf-.05),P7(a,top,zf)];
 c.fillStyle='#fafafa';c.beginPath();front.forEach((p,q)=>q?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));side.forEach(p=>c.lineTo(p[0],p[1]));c.closePath();c.fill();c.stroke();
 c.lineWidth*=.6;c.strokeStyle='#3a3a3a';for(let xx=a+.13;xx<b-.1;xx+=.26){const v=rnd7(xx*9)*.06;line([P7(xx,top,zf+.05),P7(xx-.06,top-.1-v,zf)])} // Round 4 rock hatching
 c.strokeStyle='#9a9a9a';for(let q=0;q<3;q++){const xx=a+(b-a)*(.2+q*.3),y1=top-.3-rnd7(i+q)*.5;line([P7(xx,y1,zf),P7(xx+.15,y1-.35,zf),P7(xx+.05,y1-.7,zf)])}
 c.strokeStyle='#8a8a8a';c.lineWidth=1;for(let q=0;q<5;q++){const xx=a+.2+(b-a-.4)*q/4,ph=Math.sin(shore.t*2+q+i);line([P7(xx-.25,SEA7+.03+ph*.02,zf-.25),P7(xx,SEA7+.08+ph*.03,zf-.2),P7(xx+.25,SEA7+.03,zf-.25)])}} // the swell breaking on the rock
function torii7(i){const [a0,b0,t0]=shoreRocks[i],x=(a0+b0)/2/U7,y=t0/U7,z=9.4,H=1.45,W=.85;const p=(X,Y)=>P7(x+X,y+Y,z);const [,,k]=p(0,0);if(p(0,0)[0]<-80||p(0,0)[0]>w+80)return;
 c.save();c.strokeStyle='#1d1d1d';c.lineWidth=clamp(k*.075,1.5,5);line([p(-W*.8,0),p(-W*.72,H)]);line([p(W*.8,0),p(W*.72,H)]);c.lineWidth=clamp(k*.06,1.2,4);line([p(-W*1.02,H*.8),p(W*1.02,H*.8)]);
 c.lineWidth=clamp(k*.09,1.8,6);c.beginPath();const l=p(-W*1.25,H*1.02),r=p(W*1.25,H*1.02),m=p(0,H*.96);c.moveTo(l[0],l[1]-k*.06);c.quadraticCurveTo(m[0],m[1],r[0],r[1]-k*.06);c.stroke(); // kasagi
 c.lineWidth=clamp(k*.03,1,2);line([p(0,H*.8),p(0,H*.96)]);c.restore()}
function toro7(i){const [,b0,t0]=shoreRocks[i],x=b0/U7-.5,y=t0/U7,z=7.65;const p=(X,Y)=>P7(x+X,y+Y,z),[,,k]=p(0,0);c.save();c.strokeStyle='#2a2a2a';c.fillStyle='white';c.lineWidth=clamp(k*.025,1,2.2);
 const box=(x0,y0,x1,y1)=>{const A=p(x0,y0),B=p(x1,y1);c.beginPath();c.rect(A[0],B[1],B[0]-A[0],A[1]-B[1]);c.fill();c.stroke()};
 box(-.09,0,.09,.06);box(-.035,.06,.035,.3);box(-.08,.3,.08,.34);box(-.06,.34,.06,.46);c.fillStyle='#2a2a2a';const L=p(-.025,.37),Q=p(.025,.43);c.fillRect(L[0],Q[1],Q[0]-L[0],L[1]-Q[1]);
 c.fillStyle='white';c.beginPath();const r1=p(-.14,.46),r2=p(.14,.46),r3=p(0,.56);c.moveTo(r1[0],r1[1]);c.quadraticCurveTo(r3[0],r3[1]+k*.04,r2[0],r2[1]);c.closePath();c.fill();c.stroke();c.restore()}
function rope7(i){const [a0,b0,t0]=shoreRocks[i],x=(a0*.3+b0*.7)/U7,y=t0/U7,z=7.75,R=.32;const p=(X,Y)=>P7(x+X,y+Y,z),[,,k]=p(0,0);c.save();c.strokeStyle='#202020';c.fillStyle='white';c.lineWidth=clamp(k*.025,1,2.2);
 c.beginPath();for(let n=0;n<=10;n++){const q=Math.PI-n*Math.PI/10,P=p(Math.cos(q)*R*1.25,Math.sin(q)*R*1.1);n?c.lineTo(P[0],P[1]):c.moveTo(P[0],P[1])}c.closePath();c.fill();c.stroke(); // the sacred rock
 c.lineWidth=clamp(k*.04,1.4,3.2);c.beginPath();const l=p(-R*1.2,R*.62),r=p(R*1.2,R*.62),m=p(0,R*.5);c.moveTo(l[0],l[1]);c.quadraticCurveTo(m[0],m[1]+k*.05,r[0],r[1]);c.stroke(); // shimenawa
 c.lineWidth=clamp(k*.015,.8,1.4);for(const u of [-.6,-.2,.2,.6]){const q=p(R*u,R*.52);line([q,[q[0]+k*.025,q[1]+k*.05],[q[0]-k*.01,q[1]+k*.09],[q[0]+k*.02,q[1]+k*.14]])}c.restore()} // shide paper zigzags
function dosojin7(){const [a,b,k]=P7(1.04,0,7.7),s=k/UNIT*1.05;c.save();c.translate(a,b);c.scale(s,s);c.fillStyle='#f8f8f8';c.strokeStyle='#272727';c.lineWidth=2.4;
 c.beginPath();c.moveTo(-37,0);c.quadraticCurveTo(-48,-99,-8,-112);c.bezierCurveTo(30,-126,42,-65,41,-2);c.closePath();c.fill();c.stroke();
 for(const dx of [-14,10]){c.beginPath();c.arc(dx,-74,6,Math.PI,2*Math.PI);c.stroke()}c.beginPath();c.moveTo(-13,-58);c.quadraticCurveTo(0,-51,16,-60);c.stroke();
 c.fillStyle='#353535';c.textAlign='center';c.font='15px serif';c.fillText('道祖神',0,-26);c.restore()}
// the guardian wave: a black wall of ink rolling in from the left across the whole valley depth
function wave7(layerNear){if(shore.flight&&shore.x>5250)return; // out at sea the guardian wave sinks back behind the cliffs
 const s=shore,C=cam7(),wx=s.wave/U7,H=1.9+Math.max(0,s.x/U7*.065)+.06*Math.sin(s.t*4);
 for(const z of layerNear?[4.6]:[40,24,15,9.5]){const top=C.y*.0+H*(z>20?1.5:1),p=(X,Y)=>P7(wx+X,SEA7+Y,z),k=p(0,0)[2];
  c.fillStyle=z>20?'#5d5d5d':z>12?'#3a3a3a':'#1b1b1b';c.beginPath();const a0=p(-40,-.3);c.moveTo(a0[0],a0[1]);
  const back=p(-40,top+1.4);c.lineTo(back[0],back[1]);const c1=p(-1.2,top+.95),c2=p(-.85,top+1.6),tip=p(.15,top+1.15),c3=p(-.35,top+1.05),c4=p(-.28,top*.45),base=p(.05,-.3);
  c.bezierCurveTo(c1[0],c1[1],c2[0],c2[1],tip[0],tip[1]);c.bezierCurveTo(c3[0],c3[1],c4[0],c4[1],base[0],base[1]);c.closePath();c.fill();
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;for(let n=1;n<7;n++){const yy=top*n/7,sh=Math.sin(s.t*1.5+n+z)*.4;line([p(-14+sh,yy),p(-4+sh,yy+.05)]);line([p(-9-sh,yy+.25),p(-1.4,yy+.3)])} // the water's body: long white streaks, not a flat wall
  c.strokeStyle='white';c.lineWidth=clamp(k*.025,.8,2.2);for(let n=0;n<5;n++){const f1=p(-1.6-n*.08,top*.6+n*.06),f2=p(-.9,top+.8+n*.03),f3=p(-.15-n*.04,top+1.08-n*.03);c.beginPath();c.moveTo(f1[0],f1[1]);c.quadraticCurveTo(f2[0],f2[1],f3[0],f3[1]);c.stroke()} // foam lines
  c.fillStyle=z>12?'#bdbdbd':'#fff';for(let n=0;n<9;n++){const q=p(.1+rnd7(n+z)*.5+Math.sin(s.t*3+n)*.08,top+1.15+rnd7(n*3+z)*.5-((s.t*1.2+n*.13)%1)*.4);c.beginPath();c.arc(q[0],q[1],clamp(k*.02,.8,3),0,7);c.fill()}}} // spray
function runner7(){const s=shore,[a,b,k]=P7(s.x/U7,s.y/U7,Z7),sc=k/UNIT*1.3;const air=!s.on;
 if(s.on&&Math.abs(s.vx)>40){c.strokeStyle='#8a8a8a';c.lineWidth=1;for(let n=0;n<4;n++){const u=(s.t*3+n*.25)%1;line([[a-s.face*(6+u*14)*sc*3,b-u*(1-u)*10*sc*3],[a-s.face*(7+u*14)*sc*3,b-u*(1-u)*10*sc*3-2]])}} // dust kicked up, Round 4 style
 fig(a,b,sc,{ph:s.ph||0,moving:s.on&&Math.abs(s.vx)>15,face:s.face||1,duck:crouchedShore()?1:0,squat:air?.35:0,reach:air&&s.vy>60,jolt:s.burst>.45,band:true});
 if(s.bleed>0){c.save();c.globalAlpha=Math.min(1,s.bleed);c.fillStyle='#9b0f1b';c.beginPath();c.ellipse(a+(s.face||1)*1.5*sc,b-(crouchedShore()?16:28)*sc,3.2*sc,5*sc,0,0,7);c.fill();c.restore()}} // the wound stains the shirt
function kami7(index){const s=shore,[left,right,top]=shoreRocks[index],px=right-22;if(Math.abs(px-s.x)>1100)return;
 const peek=clamp((s.x-left+225)/85,0,1)*clamp((px+30-s.x)/65,0,1),X=px/U7,Y=top/U7;
 const [a,b,k]=P7(X,Y,7.55),sc=k/UNIT;c.save();c.translate(a,b);c.scale(sc,sc);c.strokeStyle='#222';c.fillStyle='white';c.lineWidth=clamp(2.2,.8/sc,8);
 c.save();c.translate(0,-peek*18);oval(1,-32,9,11);line([[-7,-36],[-9,-46],[-2,-40]]);line([[6,-39],[12,-47],[10,-34]]); // kitsune mask ears
 c.fillStyle='#222';c.beginPath();c.moveTo(-5,-34);c.lineTo(-1,-31);c.lineTo(-5,-30);c.fill();c.beginPath();c.moveTo(5,-34);c.lineTo(9,-31);c.lineTo(5,-30);c.fill();
 c.fillRect(-23,-29,22,3);line([[-3,-26],[1,-21],[6,-29]]);c.restore();
 c.fillStyle='#fafafa';c.beginPath();c.moveTo(-40,1);c.lineTo(-25,-19);c.lineTo(-9,-24);c.lineTo(5,-38);c.lineTo(30,-24);c.lineTo(47,1);c.closePath();c.fill();c.stroke();c.restore()}
function bolts7(){const s=shore;c.strokeStyle='#161616';c.fillStyle='#161616';for(const b of s.bolts){const [a,y,k]=P7(b.x/U7,b.y/U7,Z7),[a2,y2]=P7((b.x+13)/U7,b.y/U7,Z7);c.lineWidth=clamp(k*.02,1,2.4);line([[a2,y2],[a,y]]);c.beginPath();c.arc(a,y,clamp(k*.035,2,4),0,7);c.fill()}}
function rotor7(){const s=shore;if(s.flight)return;const [a,b,k]=P7(4950/U7,230/U7,Z7),sc=k/UNIT*1.2;c.save();c.translate(a,b);c.scale(sc,sc);c.strokeStyle='#171717';c.fillStyle='white';c.lineWidth=2.4;
 c.strokeRect(-23,-8,46,11);line([[0,-8],[0,-14]]);oval(0,-16,30,4);line([[-14,3],[-14,8],[-10,8]]);line([[14,3],[14,8],[10,8]]);c.restore()}
// ---------- blood: a hit bleeds red — a spurt along the shot, drops that fall and spatter where they land ----------
function bleed7(bolt){const s=shore,X=s.x/U7,Y=s.y/U7+(crouchedShore()?.16:.32),dir=Math.sign(bolt.vx)||-1;s.bleed=1.6;
 for(let n=0;n<34;n++){const sp=.5+Math.random()*2.1,q=(Math.random()-.35)*1.5;s.blood.push({x:X,y:Y,z:Z7+(Math.random()-.5)*.25,vx:dir*sp*Math.cos(q)+(Math.random()-.5)*.6,vy:sp*Math.sin(q)+1+Math.random()*1.6,vz:(Math.random()-.5)*.8,r:.012+Math.random()*.03,t:0})}}
function groundAt7(X){const px=X*U7;for(const [l,r,t] of shoreRocks)if(px>=l&&px<=r)return t/U7;return SEA7}
function stepBlood7(dt){const s=shore;if(!s?.blood)return;s.bleed=Math.max(0,(s.bleed||0)-dt);
 if(s.bleed>0&&Math.random()<dt*9)s.blood.push({x:s.x/U7-(s.face||1)*.05,y:s.y/U7+.26,z:Z7,vx:s.vx/U7*.6,vy:0,vz:0,r:.01+Math.random()*.012,t:0}); // it keeps dripping for a moment
 for(const d of s.blood){d.t+=dt;d.vy-=9.8*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const g=groundAt7(d.x);if(d.y<=g&&d.vy<0){d.dead=true;if(g>SEA7)s.stains.push({x:d.x,y:g,z:clamp(d.z,6.3,7.9),r:d.r*(1.6+Math.min(2,Math.hypot(d.vx,d.vy)*.35)),a:Math.atan2(d.vz,d.vx),el:1+Math.hypot(d.vx,d.vz)*.35,t:0,seed:Math.random()*9,ink:d.ink})}}
 s.blood=s.blood.filter(d=>!d.dead&&d.t<4);for(const st of s.stains)st.t+=dt;s.stains=s.stains.filter(st=>st.t<14);if(s.stains.length>260)s.stains.splice(0,s.stains.length-260)}
function blood7(){const s=shore;if(!s.blood)return;
 for(const st of s.stains){const [a,b,k]=P7(st.x,st.y,st.z),r=Math.max(1.2,st.r*k),fade=st.t>10?1-(st.t-10)/4:1;c.save();c.globalAlpha=fade;c.fillStyle=st.ink?'#141414':st.t>3?'#6e0a12':'#9b0f1b'; // fresh red darkens as it dries
  c.beginPath();c.ellipse(a,b,r*st.el,r*.42,0,0,7);c.fill();for(let n=0;n<3;n++){const q=st.seed+n*2.1;c.beginPath();c.arc(a+Math.cos(q)*r*st.el*1.5,b+Math.sin(q)*r*.5,r*.22,0,7);c.fill()}c.restore()}
 for(const d of s.blood){const [a,b,k]=P7(d.x,d.y,d.z),[a2,b2]=P7(d.x-d.vx*.025,d.y-d.vy*.025,d.z),r=Math.max(1,d.r*k);c.strokeStyle=c.fillStyle=d.ink?'#111':'#b3121f';c.lineWidth=r*1.6;c.lineCap='round';line([[a2,b2],[a,b]]);c.beginPath();c.arc(a,b,r,0,7);c.fill()}} // drops stretch with their speed
function drawWave7(){const s=shore;if(!s)return;const C=cam7(),D=s.duel,zoomed=D&&!D.done&&D.state!=='rise',zw=zoomed?1.75:1;canvas.classList.toggle('duel',!!zoomed);s.zoom=(s.zoom||1)+(zw-(s.zoom||1))*.05;
 let tx=s.x/U7+(w>=h?1.3:.7),ty=2.3+s.y/U7*.85;if(s.zoom>1.02){const kz=focal7()*s.zoom/9,mid=D&&!D.done?(s.x+D.x)/2/U7:s.x/U7;tx=mid;ty=s.y/U7+.35+h*.12/kz} // the duel: the camera closes in on both fighters
C.x+=(tx-C.x)*Math.min(1,.06+Math.abs(tx-C.x)*.02);C.y+=(ty-C.y)*.05; // the wide view holds, like Round 4's
 c.lineJoin=c.lineCap='round';sky7();
 for(const t of [...KAMI7.sugi].sort((a,b)=>b.z-a.z))if(t.z>17)sugi7(t);
 wave7(false);sea7();islandBack7();
 for(const t of KAMI7.sugi)if(t.z<=17)sugi7(t);
 for(const i of KAMI7.torii)torii7(i);
 for(let i=0;i<shoreRocks.length;i++){const [l,r]=shoreRocks[i];const A=P7(l/U7,0,6.25)[0],B=P7(r/U7,0,6.25)[0];if(B<-40||A>w+40)continue;ledgeFace7(i)}
 dosojin7();for(const i of KAMI7.rope)rope7(i);for(const i of KAMI7.toro)toro7(i);for(const i of kamiLedges)kami7(i);rotor7();
 blood7();
 seaDraw7('under');islandFront7();
 if(s.sea?.landed)landed7();else if(s.flight){const [a,b,k]=P7(s.x/U7,s.y/U7,Z7);c.strokeStyle='#171717';bank=s.tilt||0;pilot(a+(s.shake>0?Math.sin(s.t*70)*3*s.shake/.6:0),b,k/UNIT*.95)}else{duelBody7();runner7();arms7()}
 seaDraw7('over');
 duel7();bolts7();wave7(true)}
// ---------------------------------------------------------------------------------------------------------
// The ink duel. Near the end, part of the black wave rises onto the path and stands up as a living ink fighter
// whose arm stretches into a sword. It steps aside as if to let you reach your rotor, then slides back across the
// path and draws its blade. K swings your sword; your other hand holds a shield against the hidden kami's bullets
// (hold M and move the mouse to aim it; on touch, drag on the screen). Three sword hits break it into a puddle.
const DUEL7={start:4752,land:4890,arena:19,hp:3,swing:{dur:.26,on:.06,off:.18,cool:.42,reach:72},
 atk:{wind:.45,slash:.18,rec:.45,reach:58},bullet:{speed:330,every:[1.25,1.9]}};
const duelHolds7=()=>!!shore?.duel&&!shore.duel.done;
const escorts7=[{x:4810,y:322},{x:5035,y:336}];
function startDuel7(){const s=shore;s.bolts=[];s.duel={state:'rise',t:0,x:DUEL7.land,z:Z7,hp:DUEL7.hp,face:-1,blade:0,atk:null,cool:1.4,hit:0,kt:1.8,bul:[],drip:0,bow:0,log:[]};
 log7('rise')}
function log7(kind,o={}){const D=shore.duel;if(D)D.log.push({t:+shore.t.toFixed(2),kind,...o})}
function arenaTop7(){return shoreRocks[DUEL7.arena][2]}
function stepDuel7(dt){const s=shore;if(!s||s.flight)return;
 if(!s.duel){if(s.x>=DUEL7.start)startDuel7();return}
 const D=s.duel;D.t+=dt;D.hit=Math.max(0,D.hit-dt);s.swing&&(s.swing.t+=dt);if(s.swing&&s.swing.t>DUEL7.swing.dur)s.swing=null;s.swingCool=Math.max(0,(s.swingCool||0)-dt);
 if(D.done){if(D.state==='broken'){D.melt=Math.min(1,(D.melt||0)+dt*2)}return}
 const top=arenaTop7(),alive=D.state!=='rise';
 // ink drips from its body as it moves
 D.drip-=dt*(1+Math.abs(D.vx||0)/60);if(alive&&D.drip<=0){D.drip=.09;s.blood.push({x:D.x/U7+(Math.random()-.5)*.12,y:top/U7+.2+Math.random()*.35,z:D.z,vx:(D.vx||0)/U7*.3+(Math.random()-.5)*.3,vy:Math.random()*.4,vz:0,r:.012+Math.random()*.02,t:0,ink:true})}
 const prevX=D.x;
 if(D.state==='rise'){if(D.t>2.4){D.state='tease';D.t=0;log7('tease');get('#hint').textContent='Le guerrier d’encre s’écarte… comme pour te laisser passer.'}}
 else if(D.state==='tease'){D.z+=(8.75-D.z)*Math.min(1,dt*5);D.bow=Math.min(1,D.bow+dt*2.5); // steps aside, bows, waves you toward the rotor
  if(s.x>D.x-95||D.t>5){D.state='block';D.t=0;D.tx=clamp(s.x+80,DUEL7.land-40,5030);log7('block');s.checkpoint=Math.max(s.checkpoint,DUEL7.arena);
   get('#hint').textContent=mobile?'Gardes de l’encre · Épée pour frapper':'Gardes de l’encre · K : épée'}}
 else if(D.state==='block'){D.bow=Math.max(0,D.bow-dt*4);D.z+=(Z7-D.z)*Math.min(1,dt*9);D.x+=(D.tx-D.x)*Math.min(1,dt*8);D.blade=Math.min(1,D.blade+dt*1.8); // slides back across the path and draws
  if(D.t>.75){D.state='duel';D.t=0;D.cool=.9;log7('duel')}}
 else if(D.state==='duel'){D.blade=1;D.face=Math.sign(s.x-D.x)||-1;const gap=Math.abs(D.x-s.x);
  if(!D.atk){D.cool-=dt;const want=s.x-D.face*74;D.x+=clamp(want-D.x,-60*dt,60*dt); // keeps its distance, taunting
   if(D.cool<=0&&gap<120){D.atk={t:0};log7('windup')}}
  else{const A=D.atk;A.t+=dt;const T=DUEL7.atk;
   if(A.t>T.wind&&A.t<T.wind+T.slash){D.x+=D.face*150*dt; // the lunge
    if(!A.landed&&Math.abs(D.x-s.x)<T.reach&&!s.guard){A.landed=true;s.guard=1;s.burst=.65;bleed7({vx:D.face});lives--;stats();s.knock=D.face*160;log7('cut');if(lives<=0){menu('over');get('#note').textContent='La lame d’encre t’a eu.';return}}}
   if(A.t>T.wind+T.slash+T.rec){D.atk=null;D.cool=1.1+Math.random()*.6}}
  if(s.knock){s.x+=s.knock*dt;s.knock*=Math.pow(.02,dt);if(Math.abs(s.knock)<5)s.knock=0}
  // your sword
  if(s.swing&&!s.swing.done&&s.swing.t>DUEL7.swing.on&&s.swing.t<DUEL7.swing.off&&Math.abs(D.x-s.x)<DUEL7.swing.reach&&Math.sign(D.x-s.x)===(s.face||1)){s.swing.done=true;D.hp--;D.hit=.25;D.x+=(s.face||1)*34;if(D.atk&&D.atk.t<DUEL7.atk.wind)D.atk=null;D.cool=Math.max(D.cool,.5);splashInk7(D,s.face||1,D.hp?18:70);log7('slash-hit',{hp:D.hp});
   if(D.hp<=0){D.state='broken';D.done=true;D.t=0;D.melt=0;D.blade=0;s.checkpoint=Math.max(s.checkpoint,DUEL7.arena);log7('broken');get('#hint').textContent=mobile?'Le chemin est libre · ▶ vers ton rotor':'Le chemin est libre — attrape ton rotor';return}}}
 D.x=clamp(D.x,DUEL7.land-120,5060);D.vx=(D.x-prevX)/dt;
 // it bars the path: you cannot walk through the ink
 if(D.state==='block'||D.state==='duel'){if(s.x<D.x&&s.x>D.x-30){s.x=D.x-30;s.vx=Math.min(s.vx,0)}}
 // the hidden kami fire from the cliffs; your shield takes them
 if(D.state==='duel'||D.state==='block'){D.kt-=dt;if(D.kt<=0){D.kt=DUEL7.bullet.every[0]+Math.random()*(DUEL7.bullet.every[1]-DUEL7.bullet.every[0]);
   const guard=escorts7[D.nextGuard||0];D.nextGuard=((D.nextGuard||0)+1)%escorts7.length;
   const sx=guard.x,sy=guard.y,tx=s.x+(Math.random()-.5)*8,ty=s.y+20+Math.random()*16,dx=tx-sx,dy=ty-sy,n=Math.hypot(dx,dy);
   D.bul.push({x:sx,y:sy,vx:dx/n*DUEL7.bullet.speed,vy:dy/n*DUEL7.bullet.speed,life:3.2});log7('bullet',{from:sx>s.x?'right':'left'})}}
 for(const b of D.bul){const x0=b.x,y0=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0)continue;
  const hb={x0:s.x-8,x1:s.x+8,y0:s.y,y1:s.y+(crouchedShore()?19:46)},ht=segBox7(x0,y0,b.x,b.y,hb);
  if(ht!==null&&!s.guard){b.life=0;s.guard=1;s.burst=.65;bleed7(b);lives--;stats();log7('shot');if(lives<=0){menu('over');get('#note').textContent='Touché par un garde du guerrier d’encre.';return}}}
 D.bul=D.bul.filter(b=>b.life>0)}
function segBox7(x0,y0,x1,y1,b){let t0=0,t1=1;const dx=x1-x0,dy=y1-y0; // slab test: the first point where the bullet's path enters the box
 for(const [p,d,lo,hi] of [[x0,dx,b.x0,b.x1],[y0,dy,b.y0,b.y1]]){if(Math.abs(d)<1e-9){if(p<lo||p>hi)return null;continue}let a=(lo-p)/d,c2=(hi-p)/d;if(a>c2)[a,c2]=[c2,a];t0=Math.max(t0,a);t1=Math.min(t1,c2);if(t0>t1)return null}return t0}
function splashInk7(D,dir,n){const top=arenaTop7();for(let i=0;i<n;i++){const sp=.6+Math.random()*2.4,q=(Math.random()-.3)*1.6;shore.blood.push({x:D.x/U7,y:top/U7+.3+Math.random()*.25,z:D.z+(Math.random()-.5)*.3,vx:dir*sp*Math.cos(q),vy:sp*Math.sin(q)+1,vz:(Math.random()-.5)*.6,r:.015+Math.random()*.035,t:0,ink:true})}snd7(.12,300,.5)}
function snd7(len,freq,gain){if(audioCtx?.state!=='running')return;const t0=audioCtx.currentTime,n=Math.ceil(audioCtx.sampleRate*len),buf=audioCtx.createBuffer(1,n,audioCtx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
 const src=audioCtx.createBufferSource(),fl=audioCtx.createBiquadFilter(),g=audioCtx.createGain();fl.type='bandpass';fl.frequency.value=freq;g.gain.value=gain;src.buffer=buf;src.connect(fl);fl.connect(g);g.connect(audioCtx.destination);src.start(t0)}
function sword7(){const s=shore;if(!s?.duel||s.duel.done||s.flight||round!==7||mode!=='play'||s.swing||s.swingCool>0)return;if(s.duel.state==='rise')return;s.swing={t:0};s.swingCool=DUEL7.swing.cool;s.stance='stand';log7('swing');snd7(.09,900,.2)}
function r7Key(key,e){const s=shore;if(!s||round!==7)return false;
 if(key==='k'){e.preventDefault();if(!e.repeat)sword7();return true}
 return false}
// ---------- drawing ----------
function arms7(){const s=shore,D=s.duel;if(!D||D.done&&D.melt>=1&&!s.swing||D.state==='rise'||s.flight)return;if(D.done&&D.state==='broken'&&D.t>3)return;
 const crouch=crouchedShore(),[a,b,k]=P7(s.x/U7,s.y/U7,Z7),sc=k/UNIT*1.3,F=s.face||1,chest=[a,b-(crouch?17:31)*sc];
 // the sword, in the front hand: rest low, sweep on K
 const sw=s.swing,u=sw?Math.min(1,sw.t/DUEL7.swing.dur):0,ang=sw?(-1.4+u*2.6):.55,L=34*sc;c.save();c.strokeStyle='#121212';c.lineCap='round';
 const hx=chest[0]+F*9*sc,hy=chest[1]+5*sc,tipx=hx+F*Math.cos(ang)*L,tipy=hy+Math.sin(ang)*L;c.lineWidth=Math.max(1.5,2.4*sc);line([[chest[0],chest[1]],[hx,hy]]);
 c.lineWidth=Math.max(2,3.2*sc);line([[hx,hy],[tipx,tipy]]);c.lineWidth=Math.max(1.5,2.2*sc);line([[hx-F*Math.sin(ang)*4*sc,hy+Math.cos(ang)*4*sc],[hx+F*Math.sin(ang)*4*sc,hy-Math.cos(ang)*4*sc]]); // blade and guard
 if(sw&&sw.t<DUEL7.swing.off+.05){c.strokeStyle='rgba(18,18,18,.35)';c.lineWidth=1.3;c.beginPath();c.arc(hx,hy,L*.95,F>0?-1.4:Math.PI+1.4-2.6,F>0?-1.4+u*2.6:Math.PI+1.4,F<0);c.stroke()}
 c.restore()}
function duelBody7(){const s=shore,D=s.duel;if(!D||s.flight)return;const top=arenaTop7(),[a,b,k]=P7(D.x/U7,top/U7,D.z),sc=k/UNIT*1.45;
 if(D.state==='broken'){const m=D.melt||0;c.save();c.fillStyle='#111';c.beginPath();c.ellipse(a,b,(18+m*30)*sc,(5+m*4)*sc,0,0,7);c.fill();
  for(let i=0;i<7;i++){const q=i*.9+1.3;c.beginPath();c.arc(a+Math.cos(q)*(26+m*26)*sc,b+Math.sin(q)*(3+m*3)*sc,(2+rnd7(i)*3)*sc,0,7);c.fill()}
  if(m<1){c.globalAlpha=1-m;inkMan7(a,b,sc,D,1-m)}c.restore();return}
 const rise=D.state==='rise'?clamp((D.t-1.3)/1.1,0,1):1;
 if(D.state==='rise'&&D.t>.95){const pr=clamp((D.t-.95)/.5,0,1);c.fillStyle='#111';c.beginPath();c.ellipse(a,b,(10+pr*14)*sc,(3+pr*2)*sc,0,0,7);c.fill()} // the puddle it rises from
 if(rise>0)inkMan7(a,b,sc,D,rise)}
function inkMan7(a,b,sc,D,rise){const s=shore,F=D.face||-1,t=s.t,hit=D.hit>0?Math.sin(t*90)*3:0;c.save();c.translate(a+hit*sc,b);c.scale(sc,sc*rise);
 const bow=D.bow||0,A=D.atk,T=DUEL7.atk,wind=A?Math.min(1,A.t/T.wind):0,slash=A&&A.t>T.wind?Math.min(1,(A.t-T.wind)/T.slash):0;
 const lean=bow*14+(A?(slash?-10:6*wind):0),hip=[0,-20],sh=[F*lean*.4,-42+bow*8],head=[sh[0]+F*(3+bow*8),sh[1]-11+bow*4];
 c.strokeStyle='#0e0e0e';c.fillStyle='#0e0e0e';c.lineCap='round';c.lineJoin='round';
 c.lineWidth=4.6;const sw=Math.sin(t*6)*(Math.abs(D.vx||0)>8?.5:.08);line([hip,[Math.sin(sw)*8,-9],[Math.sin(sw)*12+2,0]]);line([hip,[-Math.sin(sw)*8,-9],[-Math.sin(sw)*12-2,0]]); // thick ink legs
 c.lineWidth=7;line([hip,sh]);c.lineWidth=4;line([[hip[0]-2,hip[1]+2],[sh[0]-3,sh[1]+4]]); // torso, with a ragged edge
 c.beginPath();c.ellipse(head[0],head[1],6.8,7.8,F*.25,0,7);c.fill();line([[head[0]-F*4,head[1]-6],[head[0]-F*9,head[1]-12]]); // head, with an inky horn of a top-knot
 c.fillStyle='white';c.save();c.translate(head[0],head[1]);c.scale(F,1);c.beginPath();c.moveTo(-1,-2);c.lineTo(6,-4);c.lineTo(5,-1);c.closePath();c.fill();c.beginPath();c.moveTo(-5,-1);c.lineTo(0,-3);c.lineTo(-1,0);c.closePath();c.fill();
 c.strokeStyle='white';c.lineWidth=1.2;c.beginPath();c.moveTo(-3,4);c.quadraticCurveTo(2,7,6,3);c.stroke();c.restore(); // narrow white eyes and a crooked grin
 c.strokeStyle='#0e0e0e';c.fillStyle='#0e0e0e';c.lineWidth=4.2;
 // the off arm: in the tease it sweeps toward the rotor, "après toi"
 if(bow>.05&&!D.blade){line([sh,[sh[0]+F*-10,sh[1]+8],[sh[0]-F*(12+bow*12),sh[1]+2-bow*6]])}else line([sh,[sh[0]-F*8,sh[1]+12],[sh[0]-F*5,sh[1]+22]]);
 // the sword arm: the arm itself stretches into a blade
 const ang=A?(slash?lerp7(-1.9,.7,slash):lerp7(.35,-1.9,wind)):(D.blade?.35+Math.sin(t*3)*.08:1.2),bl=D.blade*48,elbow=[sh[0]+F*10,sh[1]+6];c.lineWidth=4.6;line([sh,elbow]);
 c.save();c.translate(elbow[0],elbow[1]);c.scale(F,1);c.rotate(ang);c.beginPath();c.moveTo(0,-2.6);c.quadraticCurveTo(8+bl*.5,-4.2,12+bl,0);c.quadraticCurveTo(8+bl*.5,1.6,0,2.6);c.closePath();c.fill();if(bl>8){c.strokeStyle='white';c.lineWidth=.8;line([[10,-.8],[6+bl*.9,-.6]])}c.restore();
 for(let i=0;i<5;i++){const u=((t*1.3+i*.2)%1),x=(rnd7(i+3)-.5)*14,y=-38+rnd7(i)*30+u*10;c.beginPath();c.ellipse(x,y,1.6,2.6+u*2,0,0,7);c.fill()} // drips hanging off its body
 c.restore()}
const lerp7=(a,b,u)=>a+(b-a)*u;
function duel7(){const s=shore,D=s.duel;if(!D||s.flight)return;
 if(D.state==='rise'&&D.t<1.3){const C=cam7(),u=clamp(D.t/1.05,0,1),top=arenaTop7(),end=P7(D.x/U7,top/U7,Z7),wx=s.wave/U7,wH=1.9+Math.max(0,s.x/U7*.065),cr=P7(wx+.15,SEA7+wH+1.15,4.6),start=[clamp(cr[0],-20,w*.6),clamp(cr[1],0,h*.8)],ctrl=[(start[0]+end[0])/2,Math.min(start[1],end[1])-h*.35]; // a tongue of the wave arcs over and lands on the path
  c.save();c.strokeStyle='#111';c.lineCap='round';const N=24;for(let i=0;i<N*u;i++){const q=i/N,q2=(i+1)/N,P=(q)=>[(1-q)*(1-q)*start[0]+2*(1-q)*q*ctrl[0]+q*q*end[0],(1-q)*(1-q)*start[1]+2*(1-q)*q*ctrl[1]+q*q*end[1]];
   c.lineWidth=Math.max(4,end[2]*.3*(1-Math.abs(q-u*.8)*.6));line([P(q),P(Math.min(q2,u))])}
  c.fillStyle='#111';for(let i=0;i<8;i++){const q=Math.max(0,u-.1-i*.08),x=(1-q)*(1-q)*start[0]+2*(1-q)*q*ctrl[0]+q*q*end[0],y=(1-q)*(1-q)*start[1]+2*(1-q)*q*ctrl[1]+q*q*end[1]+i*6;c.beginPath();c.arc(x,y,2+i%3,0,7);c.fill()}c.restore()}
 // Two horned ink guards occupy fixed perches above the final ledge.
 if(!D.done&&D.state!=='rise')for(const g of escorts7){
  const [x,y,k]=P7(g.x/U7,g.y/U7,Z7),r=k*.10,side=Math.sign(s.x-g.x)||1;
  c.save();c.translate(x,y);c.scale(side*r,r);c.fillStyle='#151515';c.strokeStyle='#151515';c.lineWidth=.2;
  c.beginPath();c.moveTo(-1.4,2);c.lineTo(-.9,-.1);c.lineTo(-1,-1.7);c.lineTo(-.2,-1);c.lineTo(.7,-1.5);c.lineTo(.9,-.3);c.lineTo(1.2,2);c.closePath();c.fill();
  c.strokeStyle='white';line([[0,-.5],[.7,-.6]]);c.strokeStyle='#171717';line([[.3,.4],[1.4,.1],[1.9,0]]);c.restore();
 }
 // bullets from the hidden kami, and the black sparks where they meet the shield
 c.save();c.fillStyle='#111';c.strokeStyle='#111';for(const b of D.bul){const [x,y,k]=P7(b.x/U7,b.y/U7,Z7),[x2,y2]=P7((b.x-b.vx*.04)/U7,(b.y-b.vy*.04)/U7,Z7);c.lineWidth=Math.max(1,k*.02);line([[x2,y2],[x,y]]);c.beginPath();c.arc(x,y,Math.max(2,k*.035),0,7);c.fill()}
 c.restore()}
// touch: an Épée button, shown only during the duel
{const b=document.createElement('button');b.id='shoreSword';b.className='shoreBtn duelBtn';b.textContent='Épée';get('#shoreJump').after(b);b.onpointerdown=e=>{e.preventDefault();sword7()}}

// ---------------------------------------------------------------------------------------------------------
// The orca sea and the island of Epsilon. After the ink fighter dissolves you take your rotor, fly over the last
// cliff and out to sea. Orcas show ripples, burst out on a 180° half-circle and dive nose-first; once airborne they
// are committed, so you can lure one by flying low and pull back so its jaws miss. A small jet rises at the jump,
// a big plume at re-entry; water that reaches you tilts the rotor, shakes you and shoves you down (Z / ↑ to
// recover). A bite or touching the sea costs a life and sends you back to the coast. Land on Epsilon's beach.
const SEA7Y=SEA7*U7,FEET7=32,HEAD7=48; // sea level in shore units; the hero's feet hang ~32 below the flight point, the rotor ~48 above
const SEA7C={coast:5160,checkY:130,R:250,T:1.9,
 orcas:[{at:5520,dir:-1},{at:6330,dir:1},{at:7150,dir:-1,pair:0},{at:7150,dir:1,pair:1,delay:.85}],
 beach:[8880,9580],sand:-112,islandSeen:7700};
function takeoff7(){const s=shore;s.sea={orcas:SEA7C.orcas.map((o,i)=>({...o,i,state:'idle',t:0})),fx:[],log:[],check:false,tilt:0,shake:0,landed:null};if(typeof initDia7==='function')initDia7(s.sea);s.tilt=0;s.shake=0;logS7('takeoff')}
function logS7(kind,o={}){const S=shore.sea;if(S)S.log.push({t:+shore.t.toFixed(2),kind,x:Math.round(shore.x),...o})}
function respawnSea7(why){const s=shore,S=s.sea;lives--;stats();logS7('life',{why});if(lives<=0){menu('over');get('#note').textContent=why==='bite'?'Une orque t’a happé.':'La mer t’a englouti.';return true}
 const back=typeof diaRespawn7==='function'?diaRespawn7():null; // past the orca pair you come back at the diamond zone, diamonds kept
 Object.assign(s,{x:back?back.x:SEA7C.coast,y:back?back.y:SEA7C.checkY,vx:0,vy:0,flight:true,on:false,guard:1.2,tilt:0,shake:0});keys.clear();
 S.orcas=SEA7C.orcas.map((o,i)=>({...o,i,state:back?'gone':'idle',t:back?9:0,missLogged:!!back}));S.fx=[];get('#hint').textContent=back?'Retour devant l’île · l’orque garde ses diamants':'Retour à la côte · les orques attendent';return true}
function arc7(o,phi){const r=o.R||SEA7C.R;return [o.cx-o.dir*r*Math.cos(phi),SEA7Y+r*Math.sin(phi)]} // the half-circle: φ 0 (leaves the sea) → π (re-enters)
function plan7(o){const s=shore,R=200,T=1.75,body=s.y+8,hp=clamp(body-SEA7Y,25,R*.97),nose=105/R; // aim the jaws (not the body) at where you will be
 let phi=Math.asin(hp/R),tp=(phi-nose)/Math.PI*T;if(tp<.45){phi=Math.PI-phi;tp=(phi-nose)/Math.PI*T} // too low to meet on the way up: it arcs over and comes down on you
 const xp=s.x+s.vx*tp;o.R=R;o.T=T;o.phiT=phi;o.cx=xp+o.dir*R*Math.cos(phi)}
function stepSea7(dt){const s=shore,S=s.sea;if(!S)return;
 if(S.landed){S.landed.t+=dt;s.vx=0;s.vy=0;if(S.landed.t>2.6&&mode==='play'){menu('won');get('#note').textContent='Île Epsilon — Manche 7 terminée'}return}
 s.tilt*=Math.pow(.15,dt);s.shake=Math.max(0,s.shake-dt);bank=s.tilt;
 // vertical: Z / ↑ lifts, S / ↓ descends, otherwise a slow sink; a plume's shove can push faster than you can fall
 s.vy=clamp(s.vy+dt*(keys.has('ArrowUp')?(s.vy<0?330:240):keys.has('ArrowDown')?-220:-35),-210,110);s.y=Math.min(380,s.y+s.vy*dt); // pulling up out of a fall bites harder
 if(s.x<5080&&s.y-FEET7<205){s.y=205+FEET7;s.vy=Math.max(0,s.vy)} // still above the last rock
 if(!S.check&&s.x>=SEA7C.coast){S.check=true;logS7('checkpoint');get('#hint').textContent='Une ombre sous l’eau… vole bas pour l’attirer, puis recule'}
 for(const f of S.fx){f.t+=dt}S.fx=S.fx.filter(f=>f.t<f.d);
 for(const o of S.orcas){o.t+=dt;
  if(o.state==='idle'){if(s.x>=o.at-(o.pair!==undefined?0:240)){o.state='shadow';o.t=0;if(o.pair!==undefined)o.fixed=s.x+440;logS7('shadow',{i:o.i})}}
  else if(o.state==='shadow'||o.state==='ripple'){
   if(o.pair!==undefined){o.R=SEA7C.R;o.T=SEA7C.T;o.cx=o.fixed+(o.pair?480:0);o.phiT=Math.PI/2} // the pair: two fixed arcs from opposite sides, with a gap between them
   else plan7(o);
   if(o.state==='shadow'&&o.t>1.1+(o.delay||0)){o.state='ripple';o.t=0;logS7('ripple',{i:o.i})}
   else if(o.state==='ripple'&&o.t>.9){o.state='jump';o.t=0;o.hit=false;const [ex]=arc7(o,0);S.fx.push({kind:'jet',x:ex,t:0,d:.6,w:22,h:70,o:o.i,hit:false});logS7('jump',{i:o.i,cx:Math.round(o.cx)});snd7(.25,700,.3)}}
  else if(o.state==='jump'){const u=o.t/(o.T||SEA7C.T),phi=u*Math.PI;o.phi=phi;
   if(u>=1){o.state='gone';o.t=0;const [rx]=arc7(o,Math.PI);S.fx.push({kind:'plume',x:rx,t:0,d:1.4,w:58,h:175,o:o.i,hit:false});logS7('reentry',{i:o.i});snd7(.5,400,.5);continue}
   const head=arc7(o,Math.min(Math.PI,phi+105/(o.R||SEA7C.R)));if(!o.hit&&!s.guard&&phi>.05&&phi+105/(o.R||SEA7C.R)<Math.PI){const dx=head[0]-s.x,dy=head[1]-(s.y+6);if(Math.hypot(dx,dy*1.1)<44){o.hit=true;s.guard=1.4;s.burst=.65;bleed7({vx:o.dir});s.vy=Math.min(s.vy,-60);s.tilt=o.dir*.5;s.shake=.5;logS7('bite',{i:o.i});if(respawnSea7('bite'))return}}}
  else if(o.state==='gone'&&o.t>.01&&!o.missLogged){o.missLogged=true;if(!o.hit)logS7('missed',{i:o.i})}}
 // water: the jet and the plume push you down once each, tilt the rotor and shake the hero
 for(const f of S.fx){if(f.hit)continue;const h=waterH7(f);if(h<=0)continue;const top=SEA7Y+h;if(Math.abs(s.x-f.x)<f.w/2+10&&s.y-FEET7<top){f.hit=true;s.vy=Math.min(s.vy,0)-(f.kind==='plume'?115:65);s.tilt=(Math.sign(s.x-f.x)||1)*(f.kind==='plume'?.6:.35);s.shake=.6;logS7('splash',{water:f.kind});snd7(.3,1200,.35)}}
 // the orca's diamonds and the glass before the island (round7-diamonds.js)
 if(typeof stepDia7==='function'&&stepDia7(dt))return;
 // the sea and the island
 const onBeach=s.x>=SEA7C.beach[0]&&s.x<=SEA7C.beach[1];
 if(onBeach&&s.y-FEET7<=SEA7C.sand){s.y=SEA7C.sand+FEET7;S.landed={t:0,x:s.x};s.vy=0;keys.clear();logS7('landed');get('#hint').textContent='Île Epsilon';snd7(.4,250,.3);return}
 if(s.x>5080&&!onBeach&&s.y-FEET7<=SEA7Y){S.fx.push({kind:'plume',x:s.x,t:0,d:.8,w:40,h:90,hit:true});logS7('sea');if(respawnSea7('sea'))return}
 if(s.x>=SEA7C.islandSeen&&!S.seen){S.seen=true;logS7('island');get('#hint').textContent=mobile?'Une île à l’horizon · ↓ pour descendre et te poser':'Une île à l’horizon · Q pour ralentir · S / ↓ pour descendre et te poser'}
 s.x=Math.min(s.x,9900)}
function waterH7(f){const u=f.t/f.d;return f.h*(u<.35?u/.35:1-(u-.35)/.65)}
// ---------- drawing the sea section ----------
function orcaShape7(open){ // local units: nose at +80, tail at -80
 c.fillStyle='#111';c.beginPath();c.moveTo(80,0);c.bezierCurveTo(76,-14,52,-26,10,-27);c.bezierCurveTo(-30,-27,-60,-14,-78,-5);c.lineTo(-108,-24);c.quadraticCurveTo(-104,-6,-112,8);c.lineTo(-80,4);
 c.bezierCurveTo(-52,18,-10,26,30,22);c.bezierCurveTo(56,20,74,12,80,0);c.closePath();c.fill();
 c.beginPath();c.moveTo(4,-26);c.quadraticCurveTo(12,-58,22,-66);c.quadraticCurveTo(18,-42,26,-25);c.closePath();c.fill(); // tall dorsal fin
 c.beginPath();c.moveTo(20,16);c.quadraticCurveTo(14,34,2,40);c.quadraticCurveTo(26,32,34,17);c.closePath();c.fill(); // pectoral fin
 c.fillStyle='white';c.beginPath();c.ellipse(50,-10,11,5.5,-.15,0,7);c.fill(); // eye patch
 c.beginPath();c.moveTo(70,8);c.bezierCurveTo(40,22,-10,24,-48,12);c.bezierCurveTo(-10,18,40,14,70,8);c.fill(); // white belly
 if(open>0){c.fillStyle='white';c.beginPath();c.moveTo(80,0);c.lineTo(46,4+open*3);c.lineTo(80,6+open*14);c.closePath();c.fill();c.strokeStyle='#111';c.lineWidth=1.4;
  for(let i=0;i<6;i++){const x=78-i*5.5;line([[x,1+i*.6],[x-2.5,4+i*.7],[x-5,1.4+i*.6]]);line([[x,6+open*14-i*1.6],[x-2.5,3+open*12-i*1.6],[x-5,5.6+open*13-i*1.6]])}}} // open jaws, teeth
function orca7(o){const S=shore.sea;if(o.state==='jump'){const phi=o.phi,p=arc7(o,phi),q=arc7(o,Math.min(Math.PI,phi+.02)),ang=Math.atan2(-(q[1]-p[1]),q[0]-p[0]),[a,b,k]=P7(p[0]/U7,p[1]/U7,Z7),sc=k*2.3/160;
  c.save();c.translate(a,b);c.rotate(ang);if(o.dir<0)c.scale(1,-1);c.scale(sc,sc);orcaShape7(phi>.3&&phi<2.3?1:.25);c.restore() // the body turns with the arc
  if(phi<1.2&&phi>.05){c.save();c.strokeStyle='rgba(20,20,20,.5)';c.lineWidth=1.3;const tail=arc7(o,Math.max(0,phi-.35)),t2=P7(tail[0]/U7,tail[1]/U7,Z7);for(let i=-1;i<=1;i++)line([[t2[0]-o.dir*6,t2[1]+i*5],[t2[0]-o.dir*22,t2[1]+i*7+6]]);c.restore()}} // speed lines behind
 else if(o.state==='shadow'||o.state==='ripple'||o.state==='gone'){const u=o.state==='gone'?Math.min(1,o.t/1.4):0,ex=o.state==='gone'?arc7(o,Math.PI)[0]+o.dir*u*260:arc7(o,0)[0]-o.dir*(o.state==='shadow'?(1-o.t/1.1)*240:0);if(o.state==='gone'&&u>=1)return;
  const [a,b,k]=P7(ex/U7,SEA7+.02,Z7-.3),sc=k*2.2/160;c.save();c.globalAlpha=.28*(o.state==='gone'?1-u:1);c.translate(a,b+k*.06);c.scale(o.dir*sc,sc*.32);orcaShape7(0);c.restore()} // the shadow under the water
 if(o.state==='ripple'){const [ex]=arc7(o,0),[a,b,k]=P7(ex/U7,SEA7+.01,Z7);c.save();c.strokeStyle='#222';c.lineWidth=1.4;for(let i=0;i<3;i++){const r=((o.t*1.3+i*.33)%1);c.globalAlpha=1-r;c.beginPath();c.ellipse(a,b,(8+r*40)*k/74,(2+r*8)*k/74,0,0,7);c.stroke()}c.restore()}} // ripples: a jump is coming here
function water7(f){const h=waterH7(f);if(h<=0)return;const [a,b,k]=P7(f.x/U7,SEA7,Z7),px=k/U7,W=f.w*px,H=h*px,u=f.t/f.d;
 c.save();c.fillStyle='white';c.strokeStyle='#161616';c.lineWidth=Math.max(1.2,k*.018);c.beginPath();c.moveTo(a-W*.6,b);c.quadraticCurveTo(a-W*.45,b-H*.6,a-W*.15,b-H);c.quadraticCurveTo(a,b-H*1.08,a+W*.15,b-H);c.quadraticCurveTo(a+W*.45,b-H*.6,a+W*.6,b);c.closePath();c.fill();c.stroke();
 c.lineWidth=1;for(let i=-2;i<=2;i++)line([[a+i*W*.12,b-2],[a+i*W*.09,b-H*.75]]);
 c.fillStyle='#161616';for(let i=0;i<10;i++){const q=i/9*Math.PI,r=W*.4+u*W*1.4;c.beginPath();c.arc(a+Math.cos(q)*r*(i%2?1:.7),b-H*.8+Math.sin(q)*-H*.25+u*H*.6,1.5+(i%3),0,7);c.fill()}
 c.strokeStyle='#333';for(let i=0;i<2;i++){c.beginPath();c.ellipse(a,b,W*(.8+i*.5+u),W*(.12+i*.06),0,0,7);c.stroke()}c.restore()} // spray drops and the ring it leaves
function palm7(x,y,z,hgt,lean,seed){const [a,b,k]=P7(x,y,z);if(a<-80||a>w+80)return;const H=hgt*k,sw=Math.sin(time*1.8+seed)*.18;c.save();c.strokeStyle='#1b1b1b';c.lineWidth=Math.max(1,k*.05);
 const top=[a+lean*H*.35,b-H];c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+lean*H*.05,b-H*.6,top[0],top[1]);c.stroke();
 c.lineWidth=Math.max(.6,k*.012);for(let i=1;i<6;i++){const t=i/6,px=a+(top[0]-a)*t*t,py=b+(top[1]-b)*t;line([[px-k*.05,py],[px+k*.05,py-k*.02]])} // trunk rings
 c.fillStyle='#1b1b1b';for(let i=0;i<7;i++){const q=-Math.PI*.95+i*Math.PI*.95/3.2+sw*(1+i%2),L=H*.55*(.8+rnd7(seed+i)*.4),ex=top[0]+Math.cos(q)*L,ey=top[1]+Math.sin(q)*L*.55+L*.35,
  mx=top[0]+Math.cos(q)*L*.5,my=top[1]+Math.sin(q)*L*.5-L*.1;c.beginPath();c.moveTo(top[0],top[1]);c.quadraticCurveTo(mx,my-H*.05,ex,ey);c.quadraticCurveTo(mx,my+H*.04,top[0],top[1]);c.fill(); // fronds in the wind
  c.lineWidth=.8;c.strokeStyle='white';line([[mx,my],[ex*.7+mx*.3,ey*.7+my*.3]]);c.strokeStyle='#1b1b1b'}
 c.restore()}
function islandBack7(){const s=shore;if(!s.sea||s.x<6600)return;const v=clamp((s.x-6600)/1100,0,1),[x0,x1]=SEA7C.beach.map(q=>q/U7),sy=SEA7C.sand/U7;c.save();c.globalAlpha=v;
 const P=(x,y,z)=>P7(x,y,z);c.fillStyle='white';c.strokeStyle='#7b7b7b';c.lineWidth=1.2; // the volcano, far behind the beach
 const cone=[P(86,SEA7,50),P(93,3.4,48),P(96.3,6.4,48),P(98.6,6.2,48),P(102,3.1,48),P(110,SEA7,50)];c.beginPath();cone.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.fill();c.stroke();
 c.fillStyle='#4a4a4a';for(let i=0;i<4;i++){const a=P(95+i*1.5,4.9-i*.9,47.5),b=P(95.6+i*1.5,3.3-i*.9,47.5);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(b[0]+4,b[1]);c.closePath();c.fill()} // dark lava streaks
 // the island's body: low green-less hills drawn in ink, from the back of the beach to the volcano's foot
 const ridge=[];for(let i=0;i<=14;i++){const u=i/14,x=x1+7-(x1-x0+14)*u;ridge.push(P(x,sy+.55+Math.sin(u*Math.PI)*1.3+Math.sin(u*9)*.2,30+Math.sin(u*Math.PI)*8))}
 const edge=[];for(let i=0;i<=10;i++){const u=i/10,x=x0-1.6+(x1-x0+3.2)*u;edge.push(P(x,sy,9.9+Math.pow(Math.abs(u-.5)*2,2)*1.8))}
 c.fillStyle='white';c.strokeStyle='#555';c.beginPath();edge.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));ridge.forEach(p=>c.lineTo(p[0],p[1]));c.closePath();c.fill();c.stroke();
 c.strokeStyle='#b5b5b5';c.lineWidth=1;for(let j=1;j<4;j++){const pts=[];for(let i=0;i<=10;i++){const u=i/10,x=x0-1+(x1-x0+2)*u;pts.push(P(x,sy+.15*j+Math.sin(u*Math.PI)*.3*j,10+j*5))}line(pts)} // contour hatching
 const grove=[[30,34],[22,29],[15,22],[11.5,15]];let n=0;for(const [za,zb] of grove)for(let i=0;i<(za>20?8:5);i++){n++;const z=za+rnd7(n)*(zb-za),x=x0-1+(x1-x0+2)*rnd7(n+50);palm7(x,sy+.1+(z-10)*.03,z,1.3+rnd7(n+9)*.6,(rnd7(n+5)-.5)*.9,n)} // palm groves, smaller with distance
 c.restore()}
function islandFront7(){const s=shore;if(!s.sea||s.x<7400)return;const [x0,x1]=SEA7C.beach.map(v=>v/U7),sy=SEA7C.sand/U7;
 // the curved beach: its front edge bows toward you, its ends curl back into the depth
 const front=[],back=[];for(let i=0;i<=16;i++){const u=i/16,x=x0-.3+(x1-x0+.6)*u,z=6.45+Math.pow(Math.abs(u-.5)*2,2)*2.2;front.push(P7(x,sy-.02,z));back.push(P7(x,sy+.05,z+3.5))}
 c.save();c.fillStyle='#fbfbfb';c.strokeStyle='#1b1b1b';c.lineWidth=1.6;c.beginPath();front.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=back.length-1;i>=0;i--)c.lineTo(back[i][0],back[i][1]);c.closePath();c.fill();c.stroke();
 c.fillStyle='#b9b9b9';for(let i=0;i<60;i++){const u=rnd7(i),zz=6.8+rnd7(i+7)*3,[a,b]=P7(x0+(x1-x0)*u,sy,zz);c.fillRect(a,b,1.4,1.4)} // sand stipple
 c.strokeStyle='#8a8a8a';c.lineWidth=1;for(let i=0;i<14;i++){const u=i/13,x=x0-.2+(x1-x0+.4)*u,z=6.3+Math.pow(Math.abs(u-.5)*2,2)*2.2,ph=Math.sin(s.t*2+i);line([P7(x-.18,SEA7+.04+ph*.02,z-.15),P7(x,SEA7+.08,z-.1),P7(x+.18,SEA7+.04,z-.15)])} // surf on the shore
 for(const [x,z,r] of [[x0-.5,7,.55],[x1+.4,7.3,.7],[x0-1.6,8.6,.45],[x1+1.3,6.6,.4]]){const pts=[];for(let i=0;i<=6;i++){const q=Math.PI-i*Math.PI/6,rr=r*(1+.25*Math.sin(i*2.3+x));pts.push(P7(x+Math.cos(q)*rr*1.3,SEA7+Math.sin(q)*rr,z))}
  c.fillStyle='#262626';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.strokeStyle='#262626';c.lineWidth=1;c.strokeStyle='white';c.lineWidth=.8;line([pts[2],pts[3]])} // dark volcanic rocks
 for(const [u,z,hh,lean] of [[.06,9.6,1.7,.5],[.32,9.8,1.5,-.3],[.78,9.7,1.8,-.55],[.95,9.4,1.4,.35]])palm7(x0+(x1-x0)*u,sy,z,hh,lean,Math.round(u*90)); // a few palms at the back of the sand, leaning in the wind
 c.restore()}
function landed7(){const s=shore,L=s.sea.landed,[a,b,k]=P7(s.x/U7,SEA7C.sand/U7,Z7),sc=k/UNIT*1.3,spin=Math.max(0,1-L.t/1.6);
 rotorA=(rotorA??0)+spin*.6; // the rotor winds down
 fig(a,b,sc,{moving:false,face:1,band:true,ph:0});const rx=a+22*sc,ry=b-2*sc;c.save();c.translate(rx,ry);c.scale(sc*1.1,sc*1.1);c.strokeStyle='#171717';c.fillStyle='white';c.lineWidth=2.4;
 c.strokeRect(-23,-8,46,11);line([[0,-8],[0,-14]]);oval(0,-16,30,4);c.fillStyle='#171717';for(let i=0;i<2;i++){const q=rotorA+i*Math.PI;line([[0,-16],[Math.cos(q)*28,-16+Math.sin(q)*3.5]])}c.restore();
 if(L.t>.9&&mode==='play'){const v=Math.min(1,(L.t-.9)/.6);c.save();c.globalAlpha=v;c.fillStyle='white';c.fillRect(0,h*.36,w,h*.16);c.fillStyle='#121212';c.textAlign='center';c.font=`italic bold ${clamp(w*.055,24,54)}px Georgia`;c.fillText('Île Epsilon — Manche 7 terminée',w/2,h*.455);c.restore()}}
function seaDraw7(phase){const s=shore,S=s.sea;if(!S)return;
 if(phase==='under'){for(const o of S.orcas)if(o.state!=='jump')orca7(o);if(typeof diaDraw7==='function')diaDraw7('under');return}
 for(const o of S.orcas)if(o.state==='jump')orca7(o);for(const f of S.fx)water7(f);if(typeof diaDraw7==='function')diaDraw7('over')}
// test-only entry points: ?r7=sea starts at the coast with the rotor, ?r7=island before the last approach
{const q=new URLSearchParams(location.search).get('r7');if(q){const orig=startWave7;startWave7=function(){orig();const s=shore;if(q==='duel'){s.checkpoint=18;resetShore()}
 if(q==='sea'||q==='island'){s.checkpoint=19;resetShore();Object.assign(s,{x:q==='sea'?SEA7C.coast-120:7650,y:q==='sea'?240:150,flight:true,on:false,duel:{done:true,state:'broken',melt:1,t:9,log:[],sparks:[],bul:[]}});takeoff7();get('#shoreJump').textContent='Monter';get('#shoreDown').setAttribute('aria-label','Descendre');if(q==='island')shore.sea.orcas.forEach(o=>o.state='gone')}}}}
