// Round 11 « La Tbourida du ciel » — Morocco, from the Atlas to the dunes of Merzouga, on winged horses.
// Same engine and same racer record as Round 10 (round10.js), with a Moroccan theme and team play: you lead a sorba of
// three riders against a rival sorba of three. At every kasbah gate the whole sorba fires its mokahla together, as in a
// real Tbourida charge: the tighter the volley, the bigger the burst for the team; a ragged one leaves smoke and rearing
// horses. Between gates the riders throw smoke bombs at the other team; the burnous swung over your back stops them,
// but it covers your rear-view mirror. The horses kick (a "ruade") like the kites kicked in Round 10.
// Your teammates are bots that follow your volley; later each rider can be a player — the team must agree on the moment.
const TH11={round:11,names:['Toi','Driss','Yassine','Hamid','Mehdi','Rachid'],kites:[0,1,2,3,4,5],team:[0,0,0,1,1,1],
 grid:[[0,0],[-.85,.15],[.85,.15],[-.55,.55],[.55,.55],[0,.95]],
 pers:[null,{aggr:.25,line:.8,base:12.25,mate:1},{aggr:.3,line:.75,base:12.2,mate:1},{aggr:.9,line:.6,base:12.3},{aggr:.55,line:.9,base:12.4},{aggr:.75,line:.7,base:12.2}],
 first:'atlas',last:'camp',pool:['kasbah','dunes','atlas','storm','kasbah','dunes','atlas'],
 lvl:{atlas:2.6,kasbah:.6,dunes:0,storm:-.4,camp:.4},shieldFalls:false,mirrorCover:true,
 lim:k=>k==='atlas'?1.6:k==='kasbah'?1.75:2.15,gusty:k=>k==='storm'?2.2:k==='dunes'?.7:k==='atlas'?.6:0,
 groundOf:k=>k==='atlas'?'terraces':k==='kasbah'?'fort':'sand',
 row(q,S,R,lim,u,len,row){
  if(q.kind==='atlas'){const n=1+(R()<.3+u*.4?1:0);for(let i=0;i<n;i++)row.push({kind:'rock',x:(R()-.5)*2*lim,y:-.8+R()*1.9,r:.36+R()*.16})}
  else if(q.kind==='kasbah'){if(R()<.6)row.push({kind:'tower',x:(R()<.5?-1:1)*(lim-.35),y:-.3+R()*.8,r:.42});if(R()<.35)row.push({kind:'rock',x:(R()-.5)*1.2,y:.5+R()*.6,r:.32})}
  else if(q.kind==='dunes'){if(R()<.6)row.push({kind:'palm',x:(R()-.5)*2*lim,y:-.55+R()*.5,r:.42});if(R()<.3)row.push({kind:'rock',x:(R()-.5)*2*lim,y:.1+R()*1,r:.34})}
  else if(q.kind==='storm'){row.push({kind:'rock',x:(R()-.5)*2*lim,y:-.7+R()*1.8,r:.38});if(R()<.3)row.push({kind:'palm',x:(R()-.5)*2*lim,y:-.5,r:.42})}},
 // the kasbah gates (two per kasbah stretch and one before the camp), cleared of anything else around them; dune swell
 extra(C,R,len){C.gates=[];const add=S=>{C.gates.push({s:S,i:C.gates.length});for(let j=C.obs.length-1;j>=0;j--)if(Math.abs(C.obs[j].s-S)<7)C.obs.splice(j,1);C.obs.push({kind:'gate',x:0,y:0,r:.5,s:S,s0:S,hitBy:{}})};
  for(const q of C.secs){if(q.s0<100||q.kind==='camp')continue;if(q.kind==='kasbah'){add(q.s0+45);if(q.s1-q.s0>200)add(q.s0+(q.s1-q.s0)*.62)}else add(q.s0+(q.s1-q.s0)*.5)}
  add(len-60);C.gates.sort((a,b)=>a.s-b.s);C.gates.forEach((g,i)=>g.i=i);C.obs.sort((a,b)=>a.s-b.s);
  for(let i=0;i<C.elev.length;i++){const q=C.sec(i);if(q.kind==='dunes'||q.kind==='storm'){const u=clamp((i-q.s0)/30,0,1)*clamp((q.s1-i)/30,0,1);C.elev[i]+=u*(Math.sin(i/17)*1.3+Math.sin(i/7.3)*.35)}}},
 hint:()=>mobile?'Glisse pour voler · Baroud aux portes (avec ta sorba) · bombe ailleurs · Burnous · Ruade ◀ / ▶':'Q D Z S : voler · J : baroud aux portes, bombe fumigène ailleurs · Espace : burnous · K / L : ruade',
 init(){const S=R10;S.g={next:0,res:[],banner:null};S.bombs=[];S.clouds=[];S.blind=0;for(const r of S.racers){r.fired={};r.plan={};r.bombs=4}
  setBtn11('Baroud','Burnous','Ruade ◀','Ruade ▶')},
 hud(){const S=R10,m=me10(),p=place10(m),ts=teamPlace11(0),last=S.g.res.filter(r=>r.team===0).slice(-1)[0];
  return 'MANCHE 11 · SORBA '+(ts===1?'1re':'2e')+' · '+p+(p===1?'er':'e')+' / 6 · '+Math.max(0,Math.round(S.len-m.s))+' M · '+(last?'★'.repeat(last.stars)+'☆'.repeat(3-last.stars)+' · ':'')+'BOMBES '+m.bombs},
 place:()=>place10(me10()),
 endText:p=>teamPlace11(0)===1?'Ta sorba gagne à Merzouga !':'La sorba de Hamid gagne · tu es '+p+(p===1?'er':'e'),
 endNote:(p,m)=>(teamPlace11(0)===1?'Ta sorba gagne la Tbourida du ciel':'La sorba rivale gagne')+' · '+p+(p===1?'er':'e')+' · '+R10.g.res.filter(r=>r.team===0&&r.stars===3).length+' baroud parfait(s)',
 shieldText:()=>'Burnous sur le dos · rétroviseur caché'};

function setBtn11(f,s,l,r){const B=id=>get(id);if(B('#fire10'))B('#fire10').textContent=f;if(B('#shield10'))B('#shield10').textContent=s;if(B('#kick10L'))B('#kick10L').textContent=l;if(B('#kick10R'))B('#kick10R').textContent=r}
TH10.init=()=>setBtn11('Tirer','Bouclier','Pied ◀','Pied ▶');
function startRace11(){startRace10(TH11)}
function teamScore11(t){return R10.racers.filter(r=>r.team===t).reduce((a,r)=>a+(r.fin?3000-r.fin:r.s),0)}
function teamPlace11(t){return teamScore11(t)>=teamScore11(1-t)?1:2}

// ---------- the volley at the gates, smoke bombs, clouds ----------
function gateAhead11(r){const G=R10.course.gates;for(const g of G){const d=g.s-r.s;if(d>-2.5&&d<14)return g}return null}
TH11.fire=function(r){
 const S=R10;if(S.count>0||r.fin)return;const g=gateAhead11(r);
 if(g){if(r.fired[g.i]!==undefined)return;volley11(r,g);
  // your teammates follow your shot, each a little late (a real player would have to watch you)
  if(!r.bot)for(const o of S.racers)if(o.bot&&o.team===r.team&&o.fired[g.i]===undefined)o.plan[g.i]=S.t+.03+Math.random()*(o.p.mate?.16:.3);return}
 bomb11(r)};
function volley11(r,g){const S=R10;r.fired[g.i]=S.t;r.flash=.25;S.fx.push({kind:'powder',x:r.x+.15,y:r.y+.9,s:r.s+.4,t:0,d:1.2});log10('baroud',{who:r.name,gate:g.i});
 if(Math.abs(r.s-me10().s)<20)snd10(.22,160,r.bot?.25:.55)}
function bomb11(r,T){const S=R10;if(r.bombs<=0||r.gcd>0||r.sh>.3)return false;T=T||target10(r);let vx=0,vy=2.2;
 if(T){const tt=(T.s-r.s)/Math.max(4,22-T.v+r.v);vx=(T.x-r.x)/Math.max(.2,tt);vy=(T.y-r.y)/Math.max(.2,tt)+4.5*tt*.5}
 S.bombs.push({s:r.s+.5,x:r.x,y:r.y+.3,vs:r.v+22,vx,vy,own:r.id,team:r.team,t:0});r.bombs--;r.gcd=.6;log10('bomb',{who:r.name,at:T?T.name:'-'});return true}
TH11.step=function(dt){
 const S=R10,G=S.course.gates;S.blind=Math.max(0,S.blind-dt);
 // planned volleys of the teammates; riders who pass a gate without having fired fire late on their own
 for(const r of S.racers){for(const k in r.plan){if(r.fired[k]===undefined&&S.t>=r.plan[k])volley11(r,G[k])}
  for(const g of G){if(r.fired[g.i]!==undefined||!r.bot||r.s<g.s+1.5||r.s>g.s+34)continue;const lead=S.racers.find(o=>o.team===r.team&&!o.bot);
   const waitLead=lead&&lead.fired[g.i]===undefined&&lead.s<g.s+1.5&&r.s<g.s+30;if(!waitLead&&Math.random()<dt*6)volley11(r,g)}}
 // the rival sorba keeps its own rhythm: its leader fires a few metres before the gate, the others follow it
 for(const g of G){const B=S.racers.filter(r=>r.team===1),lead=B.reduce((a,b)=>a.s>b.s?a:b);if(lead.fired[g.i]===undefined&&lead.s>g.s-3&&lead.s<g.s+2){volley11(lead,g);for(const o of B)if(o!==lead&&o.fired[g.i]===undefined)o.plan[g.i]=S.t+.02+Math.random()*.33}}
 // judge each sorba's volley once its three riders are through: the spread of the three shots
 for(const g of G)for(const t of [0,1]){if(S.g.res.some(q=>q.g===g.i&&q.team===t))continue;const T=S.racers.filter(r=>r.team===t);if(!T.every(r=>r.s>g.s+3||r.fin))continue;
  const ts=T.map(r=>r.fired[g.i]).filter(v=>v!==undefined),spread=ts.length<3?9:Math.max(...ts)-Math.min(...ts),stars=spread<.14?3:spread<.32?2:1;
  S.g.res.push({g:g.i,team:t,stars,spread:+spread.toFixed(2)});log10('volley',{team:t,gate:g.i,stars,spread:+spread.toFixed(2)});
  for(const r of T){r.bombs=Math.min(6,r.bombs+2);if(stars===3)r.boost=2.6;else if(stars===2)r.boost=1.3;else{r.stun=.45;r.wob=1;r.v*=.8;S.clouds.push({s:r.s+1,x:r.x,y:r.y+.2,r:.9,t:0,d:2.5,thin:true})}}
  if(t===0){S.g.banner={t:0,stars};tone10(stars===3?[660,880,1320]:stars===2?[660,880]:[330],.08,.35,.1)}}
 if(S.g.banner)S.g.banner.t+=dt;
 // smoke bombs: a lob toward a rider ahead; on a hit it blinds and slows, unless the burnous is over the back; then a cloud
 for(const b of S.bombs){const s0=b.s;b.t+=dt;b.s+=b.vs*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy-=4.5*dt;
  for(const o of S.racers){if(o.team===b.team||o.fin||b.dead)continue;if(!(o.s>s0-.6&&o.s<=b.s+.6))continue;if(Math.hypot(o.x-b.x,o.y-b.y)<.55){b.dead=true;
   if(o.sh>.6){S.fx.push({kind:'block',x:b.x,y:b.y,s:o.s+.4,t:0,d:.35});log10('blocked',{who:o.name})}
   else{o.stun=.8;o.wob=1.2;o.v=Math.max(4,o.v-3);o.hits++;if(!o.bot){S.blind=1.8;snd10(.2,600,.4)}log10('smoked',{who:o.name,by:S.racers[b.own].name})}
   S.clouds.push({s:o.s+.6,x:b.x,y:b.y,r:1.1,t:0,d:3.5})}}
  if(!b.dead&&(b.y<-1.1||b.t>1.6)){b.dead=true;S.clouds.push({s:b.s,x:b.x,y:Math.max(-1,b.y),r:1.2,t:0,d:4})}}
 S.bombs=S.bombs.filter(b=>!b.dead);
 for(const q of S.clouds){q.t+=dt;q.r+=dt*.25;for(const o of S.racers){if(Math.abs(o.s-q.s)<q.r&&Math.hypot(o.x-q.x,o.y-q.y)<q.r){o.v-=1.6*dt*(q.thin?.5:1);if(!o.bot&&!q.thin)S.blind=Math.max(S.blind,.35)}}}
 S.clouds=S.clouds.filter(q=>q.t<q.d);
};
// smoke clouds ahead are avoided like obstacles when a bot picks its line
TH11.avoid=function(r,cx,cy){let p=0;for(const q of R10.clouds){const ds=q.s-r.s;if(ds>-1&&ds<16&&Math.hypot(cx-q.x,cy-q.y)<q.r+.4)p+=q.thin?1.5:4}return p};
// bots: teammates keep formation near you; riders of the other team lob bombs (with a short wind-up, the warning)
TH11.botAttack=function(r,dt){
 const S=R10,m=me10();
 if(r.p.mate&&!r.fin){const side=r.id===1?-1:1;if(Math.abs(r.s-m.s)<14){r.tx+=(m.x+side*.85-r.tx)*Math.min(1,dt*2.5);r.ty+=(m.y+.15-r.ty)*Math.min(1,dt*2.5)}}
 if(r.aim){r.aim.t+=dt;if(r.aim.t>=.45){bomb11(r,S.racers[r.aim.who]);r.aim=null}return}
 if(S.count>0||r.bombs<=0||r.gcd>0||r.sh>.2||gateAhead11(r))return;const T=target10(r);
 if(T&&T.s-r.s>2&&Math.random()<r.p.aggr*dt*(r.p.mate?.25:.4)){r.aim={t:0,who:T.id};if(!T.bot)log10('aimed',{by:r.name})}};

// ---------- drawing ----------
TH11.backdrop=function(C){
 const hz=HZ10(),ox=-C.x*18-(C.p?C.p.h:0)*w*1.1,k=R10.course.sec(C.s+30).kind;c.save();c.lineWidth=1.2;
 if(k==='atlas'||k==='kasbah'){const peaks=[[.05,.22],[.14,.36],[.25,.28],[.37,.45],[.48,.33],[.58,.48],[.69,.31],[.8,.4],[.92,.27]];
  c.fillStyle='white';c.strokeStyle='#8d8d8d';c.beginPath();c.moveTo(-20,hz);for(const [u,hh] of peaks)c.lineTo(u*w+ox,hz-hh*h*.36);c.lineTo(w+20,hz);c.closePath();c.fill();c.stroke();
  c.strokeStyle='#b0b0b0';for(const [u,hh] of peaks){const px=u*w+ox,py=hz-hh*h*.36;line([[px-12,py+14],[px,py+8],[px+11,py+16]])}} // the snowy Atlas
 else{c.strokeStyle='#a8a8a8';c.fillStyle='white';for(let j=0;j<3;j++){c.beginPath();c.moveTo(-20,hz);for(let i=0;i<=16;i++){const u=i/16;c.lineTo(u*w+ox*(.3+j*.2),hz-(.05+.04*j+.04*Math.sin(i*1.3+j*2))*h*.5)}c.lineTo(w+20,hz);c.closePath();c.fill();c.stroke()}
  c.strokeStyle='#999';c.beginPath();c.arc(w*.72+ox*.2,hz-h*.2,h*.06,0,7);c.stroke()} // dunes and a low sun
 c.strokeStyle='#999';line([[0,hz],[w,hz]]);c.restore()};
TH11.prop=function(p){
 if(!['atlas','kasbah','dunes','storm','camp'].includes(p.kind))return false;
 const lim=limit10(p.s),g=RACE10.ground,X=p.side*(lim+.9+p.v*1.5),b=P10(X,g,p.s);if(!b)return true;const k=b[2];if(b[0]<-260||b[0]>w+260)return true;
 c.save();c.strokeStyle='#2a2a2a';c.fillStyle='white';c.lineWidth=Math.max(.8,k*.012);
 if(p.kind==='atlas'){const hgt=.7+p.v*.6,A=P10(X,g,p.s),B=P10(X+p.side*.9,g+hgt,p.s);if(A&&B){c.fillRect(Math.min(A[0],B[0]),B[1],Math.abs(B[0]-A[0]),A[1]-B[1]);c.strokeRect(Math.min(A[0],B[0]),B[1],Math.abs(B[0]-A[0]),A[1]-B[1]);
   c.fillStyle='#2a2a2a';c.fillRect((A[0]+B[0])/2-k*.04,B[1]+k*.15,k*.08,k*.12);c.fillRect((A[0]+B[0])/2-k*.04,A[1]-k*.2,k*.1,k*.2)}} // a Berber house of earth, flat roof, small windows
 else if(p.kind==='kasbah'){const Xw=p.side*(lim+.45),A=P10(Xw,g,p.s),B=P10(Xw,g+2.2+p.v*.6,p.s),C2=P10(Xw,g+2.2+p.v*.6,p.s+7.4),D=P10(Xw,g,p.s+7.4);
  if(A&&B&&C2&&D){c.fillStyle='#f1f1f1';c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C2[0],C2[1]);c.lineTo(D[0],D[1]);c.closePath();c.fill();c.stroke();
   for(let i=0;i<5;i++){const u=i/5,u2=u+.1,p1=[B[0]+(C2[0]-B[0])*u,B[1]+(C2[1]-B[1])*u],p2=[B[0]+(C2[0]-B[0])*u2,B[1]+(C2[1]-B[1])*u2];c.fillStyle='#f1f1f1';c.beginPath();c.moveTo(p1[0],p1[1]);c.lineTo(p1[0],p1[1]-k*.16);c.lineTo(p2[0],p2[1]-k*.16);c.lineTo(p2[0],p2[1]);c.fill();c.stroke()} // merlons
   c.strokeStyle='#9a9a9a';for(let i=1;i<4;i++){const u=i/4,q1=[A[0]+(D[0]-A[0])*u,A[1]+(D[1]-A[1])*u],q2=[B[0]+(C2[0]-B[0])*u,B[1]+(C2[1]-B[1])*u];c.beginPath();c.moveTo(q1[0]*.5+q2[0]*.5-k*.04,q1[1]*.45+q2[1]*.55);c.lineTo(q1[0]*.5+q2[0]*.5,q1[1]*.35+q2[1]*.65);c.lineTo(q1[0]*.5+q2[0]*.5+k*.04,q1[1]*.45+q2[1]*.55);c.stroke()}}} // rammed-earth walls with merlons and carved chevrons
 else if(p.kind==='camp'){if(p.v>.4){const t=P10(X,g+.9,p.s+1);if(t){c.fillStyle='#262626';c.beginPath();c.moveTo(b[0]-k*.8,b[1]);c.lineTo(t[0],t[1]);c.lineTo(b[0]+k*.8,b[1]);c.closePath();c.fill();c.fillStyle='white';c.fillRect(t[0]-k*.1,b[1]-k*.35,k*.2,k*.35)}}} // Berber tents
 else{const t=P10(X+p.side*.7,g+.6+p.v*1.1,p.s+2);if(t){c.fillStyle='#fafafa';c.beginPath();c.moveTo(b[0]-p.side*k*.5,b[1]);c.quadraticCurveTo(t[0]-p.side*k*.4,t[1],t[0],t[1]);c.quadraticCurveTo(t[0]+p.side*k*.8,t[1]+k*.1,t[0]+p.side*k*1.8,b[1]);c.closePath();c.fill();c.strokeStyle='#8a8a8a';c.stroke();
  c.strokeStyle='#c4c4c4';line([[t[0],t[1]],[t[0]+p.side*k*.6,b[1]]])}} // dunes, the sharp crest and its shadow side
 c.restore();return true};
TH11.obs=function(o){
 if(o.kind!=='gate'&&o.kind!=='tower'&&o.kind!=='palm')return false;
 const p=P10(o.x,o.kind==='palm'?RACE10.ground:o.y,o.s);if(!p)return true;const [a,b,k]=p;c.save();c.strokeStyle='#161616';c.fillStyle='white';c.lineWidth=Math.max(1,k*.02);
 if(o.kind==='gate'){const L=P10(-3.2,RACE10.ground,o.s),Rr=P10(3.2,RACE10.ground,o.s),T=P10(0,1.75,o.s),o1=P10(-.95,RACE10.ground,o.s),o2=P10(.95,.72,o.s);if(L&&Rr&&T&&o1&&o2){
  c.fillStyle='#f6f6f6';c.beginPath();c.rect(L[0],T[1],Rr[0]-L[0],L[1]-T[1]);c.moveTo(o1[0],o1[1]);c.lineTo(o1[0],o2[1]+(o2[0]-o1[0])*.35);c.quadraticCurveTo(a,o2[1]-(o2[0]-o1[0])*.25,o2[0],o2[1]+(o2[0]-o1[0])*.35);c.lineTo(o2[0],o1[1]);c.closePath();c.fill('evenodd');
  c.beginPath();c.rect(L[0],T[1],Rr[0]-L[0],L[1]-T[1]);c.stroke();c.beginPath();c.moveTo(o1[0],o1[1]);c.lineTo(o1[0],o2[1]+(o2[0]-o1[0])*.35);c.quadraticCurveTo(a,o2[1]-(o2[0]-o1[0])*.25,o2[0],o2[1]+(o2[0]-o1[0])*.35);c.lineTo(o2[0],o1[1]);c.stroke(); // a horseshoe arch
  const W=Rr[0]-L[0];c.fillStyle='#f6f6f6';for(let i=0;i<9;i++){const x0=L[0]+W*(i/9),mw=W/18;c.fillRect(x0,T[1]-k*.18,mw,k*.18);c.strokeRect(x0,T[1]-k*.18,mw,k*.18)} // merlons
  c.lineWidth=1;for(let i=0;i<7;i++){const x0=L[0]+W*(.1+i*.13);line([[x0,T[1]+k*.2],[x0+k*.08,T[1]+k*.32],[x0+k*.16,T[1]+k*.2]])} // carved chevrons
  if(R10.course.gates.find(g=>g.s===o.s&&g.s-me10().s<16&&g.s-me10().s>0)){c.fillStyle='#111';c.textAlign='center';c.font=`italic bold ${Math.round(clamp(k*.22,12,34))}px Georgia`;c.fillText('Baroud !',a,T[1]-k*.3)}}}
 else if(o.kind==='tower'){const r=o.r*k;c.fillRect(a-r*.6,b-r*1.6,r*1.2,r*3.2);c.strokeRect(a-r*.6,b-r*1.6,r*1.2,r*3.2);c.fillStyle='#161616';c.fillRect(a-r*.12,b-r*.9,r*.24,r*.4);for(let i=0;i<3;i++){c.fillStyle='white';c.fillRect(a-r*.6+i*r*.42,b-r*1.85,r*.3,r*.25);c.strokeRect(a-r*.6+i*r*.42,b-r*1.85,r*.3,r*.25)}} // a pisé watch tower
 else{const top=P10(o.x,o.y+.9,o.s);if(top){c.lineWidth=Math.max(1.2,k*.03);c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+k*.12,(b+top[1])/2,top[0],top[1]);c.stroke();c.fillStyle='#1b1b1b';
  for(let i=0;i<7;i++){const q=-Math.PI*.95+i*Math.PI*.95/3,L=k*.6;c.beginPath();c.moveTo(top[0],top[1]);c.quadraticCurveTo(top[0]+Math.cos(q)*L*.5,top[1]+Math.sin(q)*L*.5-L*.1,top[0]+Math.cos(q)*L,top[1]+Math.sin(q)*L*.55+L*.25);c.quadraticCurveTo(top[0]+Math.cos(q)*L*.5,top[1]+Math.sin(q)*L*.5+L*.05,top[0],top[1]);c.fill()}}} // a date palm
 c.restore();return true};
TH11.items=function(items,C){const S=R10;
 for(const b of S.bombs)items.push({s:b.s,d:()=>{const p=P10(b.x,b.y,b.s);if(!p)return;const r=Math.max(3,Math.min(p[2],F10()/2.4)*.09);c.save();c.fillStyle='#1b1b1b';c.beginPath();c.arc(p[0],p[1],r,0,7);c.fill();c.strokeStyle='#777';line([[p[0],p[1]-r],[p[0]+r*.6,p[1]-r*1.8]]);c.restore()}});
 for(const q of S.clouds)items.push({s:q.s,d:()=>{const p=P10(q.x,q.y,q.s);if(!p)return;const u=q.t/q.d,R=q.r*p[2];c.save();c.globalAlpha=(q.thin?.45:.85)*(1-u);c.fillStyle='#e9e9e9';c.strokeStyle='#a8a8a8';
  for(let i=0;i<6;i++){const a=i*1.05+q.s;c.beginPath();c.arc(p[0]+Math.cos(a)*R*.45,p[1]+Math.sin(a)*R*.3,R*.45,0,7);c.fill();c.stroke()}c.restore()}})};
TH11.overlay=function(){const S=R10,m=me10(),k=S.course.sec(m.s).kind;
 if(k==='storm'){c.save();c.globalAlpha=.32;c.fillStyle='#f3f3f3';c.fillRect(0,0,w,h);c.globalAlpha=.5;c.strokeStyle='#bdbdbd';c.lineWidth=1;for(let i=0;i<40;i++){const yy=((i*97.3+S.t*60)%h),xx=((i*211.7+S.t*420)%(w+200))-100;line([[xx,yy],[xx+60,yy+6]])}c.restore()} // the sandstorm: haze and blowing sand
 if(S.blind>0){c.save();c.globalAlpha=Math.min(.92,S.blind/1.2);c.fillStyle='#ececec';c.fillRect(0,0,w,h);c.strokeStyle='#bbb';for(let i=0;i<14;i++){c.beginPath();c.arc(w*(.1+((i*.37)%1)*.8),h*(.2+((i*.53)%1)*.6),h*.12,0,7);c.stroke()}c.restore()} // a smoke bomb in the face
 const B=S.g.banner;if(B&&B.t<1.6){c.save();c.globalAlpha=Math.min(1,(1.6-B.t)/.4);c.fillStyle='#111';c.textAlign='center';c.font=`italic bold ${clamp(w*.045,22,46)}px Georgia`;
  c.fillText(B.stars===3?'★★★ Baroud parfait !':B.stars===2?'★★☆ Baroud':'★☆☆ Baroud raté',w/2,h*.3);c.restore()}
 if(R10.racers.some(o=>o.aim&&o.aim.who===0)&&Math.sin(S.t*20)>0){c.save();c.fillStyle='#111';c.font=`italic ${clamp(w*.013,11,15)}px Georgia`;c.textAlign='center';c.fillText('Une bombe arrive · burnous !',w/2,h*.79);c.restore()}};
// a winged horse from behind with its rider: wings out, tail, hind legs galloping (one bucks out to kick), a hooded djellaba,
// a turban and the long mokahla held up — fired with a puff of powder at the gates; the burnous covers both when it shields
TH11.drawRacer=function(r){
 const p=P10(r.x,r.y,r.s);if(!p)return;const [a,b,k0]=p,dz=r.s-R10.cam.s,k=Math.min(k0,F10()/2.4),sc=k/52,K=r.kick,kick=K?Math.sin(Math.min(1,K.t/.3)*Math.PI):0,side=K?K.side:0;
 const dark=r.team===1,robe=dark?'#1d1d1d':'white',line2=dark?'white':'#1d1d1d',fl=Math.sin(R10.t*9+r.id),wob=r.wob>0?Math.sin(R10.t*28)*r.wob*.3:0;
 c.save();if(dz<2.6)c.globalAlpha=clamp((dz-.9)/1.7,.15,1);c.translate(a,b);c.scale(sc,sc);c.rotate(clamp(r.vx*.07,-.3,.3)+wob);c.lineJoin=c.lineCap='round';c.strokeStyle='#151515';c.fillStyle='white';c.lineWidth=2.2;
 for(const d of [-1,1]){c.save();c.scale(d,1);c.translate(12,2);c.rotate(-.25+fl*.35);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(24,-26,52,-24);c.lineTo(46,-14);c.lineTo(50,-8);c.lineTo(40,-4);c.lineTo(42,2);c.quadraticCurveTo(20,4,0,6);c.closePath();c.fill();c.stroke();
  c.lineWidth=1;for(let i=1;i<4;i++)line([[i*11,-i*4],[i*11+6,2-i*1.2]]);c.restore()} // the wings
 const g=Math.sin(r.legs*3);c.lineWidth=2.4;
 if(kick>.05){line([[-side*7,18],[-side*9,30],[-side*8,40]]);line([[side*7,18],[side*22*kick,22],[side*40*kick,20]]);c.lineWidth=4;line([[side*36*kick,16],[side*41*kick,24]]);c.lineWidth=2.4}
 else{line([[-7,18],[-9-g*3,30],[-7-g*4,41]]);line([[7,18],[9+g*3,30],[7+g*4,41]])} // hind legs
 c.beginPath();c.ellipse(0,10,17,14,0,0,7);c.fill();c.stroke();line([[0,4],[0,16]]); // the rump
 c.lineWidth=1.4;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*1.5,18);c.quadraticCurveTo(i*3+Math.sin(R10.t*6+i)*3,28,i*4+Math.sin(R10.t*5+i)*4,38);c.stroke()}c.lineWidth=2.2; // the tail
 c.beginPath();c.moveTo(-5,-30);c.lineTo(-8,-38);c.lineTo(-2,-31);c.moveTo(5,-30);c.lineTo(8,-38);c.lineTo(2,-31);c.stroke(); // ears beyond the rider
 c.fillStyle=robe;c.beginPath();c.moveTo(-12,4);c.lineTo(-8,-20);c.lineTo(0,-27);c.lineTo(8,-20);c.lineTo(12,4);c.closePath();c.fill();c.stroke(); // djellaba and hood
 c.strokeStyle=line2;c.lineWidth=1;line([[0,-24],[0,2]]);line([[-6,-14],[0,-10],[6,-14]]);c.strokeStyle='#151515';c.lineWidth=2.2;
 if(!r.bot){c.fillStyle='#151515';c.fillRect(-11,-4,22,3)} // your sash
 c.fillStyle='white';c.beginPath();c.arc(0,-31,5.5,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(0,-34,7,3.2,0,0,7);c.fill();c.stroke(); // the turban
 const up=r.flash>0||(r.aim&&r.aim.t>.05);
 if(up){line([[8,-18],[13,-30]]);c.lineWidth=3;line([[10,-26],[22,-62]]);c.lineWidth=1.2;for(let i=0;i<3;i++)line([[13+i*2.6,-34-i*8],[16+i*2.6,-34-i*8]])} // mokahla raised to fire
 else{line([[8,-16],[13,-8]]);c.lineWidth=3;line([[16,10],[6,-48]]);c.lineWidth=1.2;for(let i=0;i<3;i++)line([[9+i*1.1,-6-i*12],[12+i*1.1,-6-i*12]])} // carried upright, silver rings on the stock
 if(r.sh>.05){c.save();c.globalAlpha*=Math.min(1,r.sh*1.4);c.fillStyle=dark?'#111':'#2b2b2b';c.beginPath();c.moveTo(-14,-30);c.quadraticCurveTo(0,-38,14,-30);c.lineTo(30,26);c.quadraticCurveTo(0,34,-30,26);c.closePath();c.fill();
  c.strokeStyle='#8a8a8a';c.lineWidth=1.2;for(let i=-2;i<=2;i++)line([[i*5,-30],[i*12,28]]);c.restore()} // the burnous over the back
 c.restore();
 if(r.bot&&k>30&&dz>2){c.save();c.font=`italic ${clamp(k*.16,9,14)}px Georgia`;c.fillStyle=dark?'#000':'#444';c.textAlign='center';c.fillText((dark?'◆ ':'◇ ')+r.name,a,b-k*1.35);c.restore()}};
TH11.mirrorIcon=function(o){const dark=o.team===1;c.strokeStyle='#151515';c.lineWidth=2.4;c.fillStyle='white';
 for(const d of [-1,1]){c.beginPath();c.moveTo(d*8,-6);c.quadraticCurveTo(d*30,-30,d*50,-24);c.lineTo(d*14,4);c.closePath();c.fill();c.stroke()}
 c.beginPath();c.ellipse(0,6,9,14,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(-4,-8);c.lineTo(-7,-15);c.moveTo(4,-8);c.lineTo(7,-15);c.stroke(); // the horse's head, coming at you
 c.fillStyle=dark?'#1d1d1d':'white';c.beginPath();c.moveTo(-9,-8);c.lineTo(0,-34);c.lineTo(9,-8);c.closePath();c.fill();c.stroke();c.fillStyle='white';c.beginPath();c.arc(0,-36,5,0,7);c.fill();c.stroke()};
TH11.finish=function(S){const p=P10(0,RACE10.ground,S);if(!p)return;const [a,b,k]=p;c.save();c.strokeStyle='#1b1b1b';c.fillStyle='white';c.lineWidth=Math.max(1,k*.02);
 // the desert camp at Merzouga: tents, a camel, and the finish banner between two palm-wood poles
 for(const [x0,z] of [[-3,4],[2.6,6],[-1.2,9],[3.6,11]]){const A=P10(x0,RACE10.ground,S+z),T=P10(x0+.6,RACE10.ground+1.1,S+z);if(A&&T){c.fillStyle='#262626';c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(T[0],T[1]);c.lineTo(A[0]+(T[0]-A[0])*2,A[1]);c.closePath();c.fill()}}
 const cm=P10(-2,RACE10.ground,S+2.5);if(cm){const q=cm[2];c.fillStyle='white';c.beginPath();c.ellipse(cm[0],cm[1]-q*.55,q*.4,q*.2,0,0,7);c.fill();c.stroke();c.beginPath();c.arc(cm[0]+q*.05,cm[1]-q*.78,q*.1,Math.PI,0);c.stroke();line([[cm[0]+q*.35,cm[1]-q*.6],[cm[0]+q*.55,cm[1]-q*.95],[cm[0]+q*.65,cm[1]-q*.9]]);for(const d of [-.25,-.1,.15,.3])line([[cm[0]+q*d,cm[1]-q*.4],[cm[0]+q*d,cm[1]]])}
 const L=P10(-2.3,1.5,S),R2=P10(2.3,1.5,S),L0=P10(-2.3,RACE10.ground,S),R0=P10(2.3,RACE10.ground,S);c.lineWidth=Math.max(1.5,k*.03);line([[L0[0],L0[1]],[L[0],L[1]]]);line([[R0[0],R0[1]],[R2[0],R2[1]]]);
 c.fillStyle='white';c.fillRect(L[0],L[1]-k*.35,R2[0]-L[0],k*.35);c.strokeRect(L[0],L[1]-k*.35,R2[0]-L[0],k*.35);for(let i=0;i<12;i++)if(i%2){c.fillStyle='#1b1b1b';c.fillRect(L[0]+(R2[0]-L[0])*i/12,L[1]-k*.35,(R2[0]-L[0])/12,k*.1)}
 c.fillStyle='#111';c.textAlign='center';c.font=`bold ${Math.round(k*.17)}px Georgia`;c.fillText('MERZOUGA · ARRIVÉE',(L[0]+R2[0])/2,L[1]-k*.08);c.restore()};
// the puff of powder over a rider when the mokahla fires
{const base=fx10;fx10=function(f2){if(f2.kind!=='powder')return base(f2);const p=P10(f2.x,f2.y,f2.s);if(!p)return;const k=Math.min(p[2],F10()/2.4),u=f2.t/f2.d;c.save();c.globalAlpha=.85*(1-u);c.fillStyle='#efefef';c.strokeStyle='#9a9a9a';
 for(let i=0;i<5;i++){const a=i*1.3,R=k*(.12+u*.35);c.beginPath();c.arc(p[0]+Math.cos(a)*R*.6,p[1]-u*k*.5+Math.sin(a)*R*.4,R*.55,0,7);c.fill();c.stroke()}
 if(u<.15){c.strokeStyle='#111';c.lineWidth=2;for(let i=0;i<6;i++){const a=i*1.05;line([[p[0],p[1]],[p[0]+Math.cos(a)*k*.18,p[1]+Math.sin(a)*k*.18]])}}c.restore()}}
