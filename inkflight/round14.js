// Round 14 « Le Monde d'Inkflight » — the whole game in one world, opened as soon as the site loads.
// Five duos of Inkflight pilots (you and Youssef for Morocco, a bot partner) fight a battle royale over the Amazon forest,
// the sea and its islands (as in Round 7) and a great stadium. Every pilot flies his engine and shoots from its tube:
// assault rifle, sniper (lens) and Inkflight's own rocket. A storm circle closes; crates hold ammunition, first aid, smoke.
// The earlier rounds come back as events, sometimes, never all at once:
//   threats — the mosquitoes of Round 6 (they crack your screen), the flying rocks of Round 1 (break them), rival pilots
//   of Round 2 who come for you, the fantasia of Round 11 in the stadium (the crowd roars, the ground shakes),
//   the orca of Round 7 jumping by the islands;
//   weather — night falls, snow, a thunderstorm as in Round 3 (lightning strikes).
const NAT14=[['Maroc','Toi','Youssef'],['Japon','Aiko','Kenji'],['Pakistan','Bilal','Sana'],['Brésil','Lucas','Bia'],['Italie','Giulia','Marco']];
const GUNS14={ar:{name:'Fusil d’assaut',dmg:10,head:2,cd:.095,mag:30,rel:2.3,speed:300,range:130,spread:.036,tight:.008,recoil:.011,zoom:2},
 sn:{name:'Sniper',dmg:46,head:2.3,cd:1.15,mag:5,rel:2.4,speed:240,range:260,spread:.022,tight:.0025,recoil:.05,zoom:5},
 rk:{name:'Roquette',dmg:75,head:1,cd:.8,mag:1,rel:2.2,speed:55,range:220,spread:.012,tight:.006,recoil:.04,zoom:1,blast:4.5}};
const MAXHP14=220,STADE14={x:-95,z:-92,rx:22,rz:15},SEA14=150;
const ISLES14=[{x:205,z:-70,r:16},{x:235,z:30,r:20},{x:275,z:-25,r:13}];
let A14=null,UNIQUE14=!new URLSearchParams(location.search).get('round');
function startRound14(){
 round=14;roundSelect.value='14';R4=null;keys.clear();drag=null;
 const q=new URLSearchParams(location.search),seed=Number(q.get('seed'))||(UNIQUE14?(Date.now()%100000):14),rng=rng10(seed);
 R12={amazon:true,autoplay:q.has('r12auto'),t:0,seed,rng,round:1,score:[0,0],players:[],bolts:[],smokes:[],blood:[],fx:[],feed:[],log:[],keys:new Set(),look:{dx:0,dy:0},touch:{},
  bell:{state:'home',x:0,y:-99,z:0},phase:'live',over:false,banner:{t:0,text:'Le Monde d’Inkflight · 5 duos · le dernier en vie gagne'},onKey:key14,scope:false,mark:null,grabWas:false,
  smk:[],nades:[],puffs:[],supp:0,hm:0,hitDir:[],sfx:0,amb:{next:2.5,mg:4},shake:0,rocks:[],mosq:[],cracks:[],orca:null,flash:0,bolt:null,cheer:.15,riders:[],
  th:{kind:null,t:0,d:0,next:Number(q.get('r14evt'))||18,force:q.get('r14ev'),last:null},wx:{kind:null,t:0,d:0,k:0,next:Number(q.get('r14wxt'))||40,force:q.get('r14wx'),last:null,strike:3}};
 A14=world14(rng);
 for(let i=0;i<10;i++){const tm=i>>1,a=tm/5*Math.PI*2+.3,r=95+(i&1)*6,N=NAT14[tm];
  R12.players.push(machine14({id:i,team:tm,name:N[1+(i&1)],nat:N[0],bot:i>0,x:Math.cos(a)*r+(i&1)*4,y:14+rng()*8,z:Math.sin(a)*r,yaw:Math.atan2(-Math.cos(a),-Math.sin(a)),skill:.55+rng()*.4,rng}))}
 canvas.classList.remove('shore','lagoon','r5','r5intro','r5play','r5horse','race10','tower12');canvas.classList.add('tower12','amazon14');
 setBtn14();get('#hint').textContent=mobile?'Gauche : voler · droite : viser · Tirer · Lunette · Arme · Fumée':'ZQSD voler · Espace / Maj monter-descendre · souris viser · clic / J tirer · 1 fusil · 2 sniper · 3 roquette · E lunette · G fumée · X cible · R recharger';
 log12('amazon',{seed});stats()}
function machine14(o){const sk=o.skill,rg=o.rng;delete o.skill;delete o.rng;return Object.assign({vx:0,vy:0,vz:0,pitch:.05,alive:true,hp:MAXHP14,maxhp:MAXHP14,ammo:0,reload:0,w:'ar',mags:{ar:30,sn:5,rk:1},res:{ar:90,sn:15,rk:3},smoke:2,rec:0,
  rl:0,cd:0,wob:0,hurt:0,flash:0,kills:0,heads:0,prime:0,place:0,input:{mx:0,mz:0,up:0,down:0,fire:false},
  ai:{skill:sk,target:null,lock:0,orbit:rg()*6.28,alt:10+rg()*16,think:0,seen:false,retreat:0,smCd:0,bt:0}},o)}
function setBtn14(){const S=R12;if(get('#grab12'))get('#grab12').textContent=S.scope?'Fermer':'Lunette';if(get('#buy12'))get('#buy12').textContent='Cible'}
// ---------- the world: forest and river, the stadium clearing, ruins with crates; the sea and its islands to the east ----------
function river14(x){return 26*Math.sin(x/38)+10*Math.sin(x/17+1)}
function stade14(x,z){const S=STADE14;return Math.hypot((x-S.x)/S.rx,(z-S.z)/S.rz)}
function standH14(x,z){const e=stade14(x,z);return e>1.12&&e<1.6?(e-1.12)/.48*9:-1} // the stands rise from the track to the top tier
function sea14(x,z){return x>SEA14&&!ISLES14.some(i=>Math.hypot(x-i.x,z-i.z)<i.r)}
function world14(rng){const trees=[],ruins=[],crates=[];
 for(const [x,z] of [[-60,-30],[55,-60],[-5,70],[70,40],[-75,55],[235,30]]){const bl=[];for(let i=0;i<5;i++){const bx=x+(rng()-.5)*14,bz=z+(rng()-.5)*14,s=2+rng()*3;bl.push({x:bx,z:bz,w:s,d:s*(.6+rng()*.6),h:2+rng()*7})}ruins.push({x,z,bl});
  for(let i=0;i<2;i++)crates.push({x:x+(rng()-.5)*10,y:.6,z:z+(rng()-.5)*10,kind:['munitions','trousse','fumigène'][(i+ruins.length)%3],taken:false})}
 ruins.forEach((r,i)=>r.fire=i%2===0);
 for(const I of ISLES14)crates.push({x:I.x+3,y:.6,z:I.z-2,kind:'munitions',taken:false});
 let tries=0;while(trees.length<95&&tries++<3000){const x=(rng()-.5)*290-5,z=(rng()-.5)*290;if(x>138)continue;if(Math.abs(z-river14(x))<11)continue;if(ruins.some(r=>Math.hypot(r.x-x,r.z-z)<16))continue;
  if(stade14(x,z)<2.1)continue;if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<13))continue;const h=24+rng()*22;trees.push({x,z,r:1.1+rng()*1.2,h,cr:6+rng()*5,lia:rng()})}
 const palms=[];for(const I of ISLES14)for(let i=0;i<3;i++){const a=rng()*6.28,d=rng()*I.r*.6;palms.push({x:I.x+Math.cos(a)*d,z:I.z+Math.sin(a)*d,h:8+rng()*5,lean:rng()-.5})}
 const crowd=[];for(let i=0;i<110;i++){const a=i/110*6.283,e=1.2+(i%4)*.1;crowd.push({x:STADE14.x+Math.cos(a)*STADE14.rx*e,z:STADE14.z+Math.sin(a)*STADE14.rz*e,ph:rng()*6.28})}
 // the zone ends in the forest, or sometimes on an island
 let fx,fz;if(rng()<.3){const I=ISLES14[Math.floor(rng()*3)];fx=I.x-60;fz=I.z}else{const a=rng()*6.28,d=rng()*30;fx=Math.cos(a)*d;fz=Math.sin(a)*d}
 return {trees,ruins,crates,palms,crowd,zone:{x:0,z:0,r:160,fx,fz,stage:0,next:35,target:160}}}
function solid14(x,y,z){if(y<0)return true;for(const t of A14.trees){const dx=x-t.x,dz=z-t.z;if(Math.abs(dx)>t.cr+1||Math.abs(dz)>t.cr+1)continue;
  if(y<t.h&&dx*dx+dz*dz<t.r*t.r)return true;const dy=y-t.h;if(dx*dx+dy*dy*1.8+dz*dz<t.cr*t.cr*.8)return true}
 for(const r of A14.ruins)for(const b of r.bl)if(y<b.h&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2)return true;
 const sh=standH14(x,z);if(sh>0&&y<sh)return true;return false}
function los14(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),n=Math.ceil(d/1.4);for(let i=1;i<n;i++){const u=i/n;if(solid14(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.z+(b.z-a.z)*u))return false}return true}
function sight14(a,b){if(Math.hypot(b.x-a.x,b.z-a.z)>seeRange14())return false;if(!los14(a,b))return false;for(const s2 of R12.smk){const R=s2.r*7,vx=b.x-a.x,vy=b.y-a.y,vz=b.z-a.z,L=Math.hypot(vx,vy,vz),t=clamp(((s2.x-a.x)*vx+(s2.y-a.y)*vy+(s2.z-a.z)*vz)/L/L,0,1);if(Math.hypot(a.x+vx*t-s2.x,a.y+vy*t-s2.y,a.z+vz*t-s2.z)<R*.8&&s2.a>.4)return false}return true}
function seeRange14(){const W=R12.wx;return W.kind==='nuit'?240-170*W.k:W.kind==='neige'?240-90*W.k:W.kind==='orage'?240-60*W.k:240}
function eye14(p){return {x:p.x,y:p.y+.2,z:p.z}}
function head14(p){return {x:p.x,y:p.y-.22,z:p.z}}
function teamsAlive14(){return [...new Set(R12.players.filter(p=>p.alive&&!p.pirate).map(p=>p.team))]}
// ---------- the step ----------
function step14(dt){
 const S=R12;S.t+=dt;if(S.banner)S.banner.t+=dt;for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<f.d);
 for(const b of S.blood){b.t+=dt;b.vy-=9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<0){b.y=0;b.vx=b.vy=b.vz=0}}S.blood=S.blood.filter(b=>b.t<b.d);
 for(const p of S.players)if(!p.alive&&p.y>0){p.vy-=12*dt;p.y=Math.max(0,p.y+p.vy*dt)}
 for(const cr of S.cracks)stepCrack6(cr,dt);S.cracks=S.cracks.filter(cr=>cr.t<cr.life);
 if(S.over)return;zone14(dt);events14(dt);weather14(dt);
 const m=me12(),slow=S.wx.kind==='neige'?1-.15*S.wx.k:1;
 for(const p of S.players){if(!p.alive)continue;p.cd=Math.max(0,p.cd-dt);p.hurt=Math.max(0,p.hurt-dt);p.flash=Math.max(0,p.flash-dt);p.wob=Math.max(0,p.wob-dt);
  p.rec=Math.max(0,p.rec-dt*2.2);if(p.rl>0){p.rl-=dt;if(p.rl<=0){const G=GUNS14[p.w],n=Math.min(G.mag-p.mags[p.w],p.res[p.w]);p.mags[p.w]+=n;p.res[p.w]-=n}}
  if(p===m&&!S.autoplay)input14(p,dt);else bot14(p,dt);
  move14(p,dt,slow);if(p.input.fire)fire14(p);loot14(p);p.ammo=p.w==='rk'&&p.mags.rk>0&&p.rl<=0?1:0}
 S.look.dx=S.look.dy=0;rockets14(dt);war14(dt);
 const T=teamsAlive14();if(!T.includes(m.team))end14(false);else if(T.length<=1)end14(true)}
function zone14(dt){const S=R12,Z=A14.zone,ST=[[0,160],[35,112],[75,76],[115,46],[150,26],[185,12]];
 let i=0;while(i+1<ST.length&&S.t>=ST[i+1][0])i++;const prev=i?ST[i-1][1]:160,u=clamp((S.t-ST[i][0])/14,0,1);Z.r=i?prev+(ST[i][1]-prev)*u:160;
 const k=1-(Z.r-12)/148;Z.x=Z.fx*k;Z.z=Z.fz*k;Z.next=i+1<ST.length?ST[i+1][0]-S.t:0;Z.target=ST[Math.min(i+1,ST.length-1)][1];
 if(i!==Z.stage){Z.stage=i;S.banner={t:0,text:'La zone se referme · rayon '+ST[i][1]+' m'};log12('zone',{r:ST[i][1]})}
 for(const p of S.players)if(p.alive&&Math.hypot(p.x-Z.x,p.z-Z.z)>Z.r){p.hp-=(4+i*2.5)*dt;p.hurt=.2;if(p.hp<=0)kill14(p,null,'la zone')}}
function move14(p,dt,slow){const I=p.input,sp=11*slow,ux=Math.sin(p.yaw),uz=Math.cos(p.yaw),mx=clamp(I.mx,-1,1),mz=clamp(I.mz,-1,1);
 let wx=(ux*mz+uz*mx)*sp,wz=(uz*mz-ux*mx)*sp;if(I.slow){wx*=.25;wz*=.25}const wy=((I.up?1:0)-(I.down?1:0))*6.5;
 p.vx+=(wx-p.vx)*Math.min(1,dt*3);p.vz+=(wz-p.vz)*Math.min(1,dt*3);p.vy+=(wy-p.vy)*Math.min(1,dt*3);
 let nx=p.x+p.vx*dt,ny=clamp(p.y+p.vy*dt,1.2,60),nz=p.z+p.vz*dt;
 for(const t of A14.trees){const dx=nx-t.x,dz=nz-t.z;if(Math.abs(dx)>t.cr+2||Math.abs(dz)>t.cr+2)continue;const d=Math.hypot(dx,dz);if(ny<t.h&&d<t.r+.9){nx=t.x+dx/d*(t.r+.9);nz=t.z+dz/d*(t.r+.9);p.vx*=.3;p.vz*=.3}
  const dy=ny-t.h,R=t.cr*.85+.5,dd=Math.hypot(dx,dy*1.34,dz);if(dd<R){const kk=R/dd;nx=t.x+dx*kk;ny=t.h+dy*kk;nz=t.z+dz*kk;p.vy*=.3}}
 for(const r of A14.ruins)for(const b of r.bl)if(ny<b.h+.8&&Math.abs(nx-b.x)<b.w/2+.8&&Math.abs(nz-b.z)<b.d/2+.8)ny=b.h+.8;
 const sh=standH14(nx,nz);if(sh>0&&ny<sh+.8)ny=sh+.8;
 p.x=clamp(nx,-148,295);p.y=ny;p.z=clamp(nz,-148,148)}
function input14(p,dt){const S=R12,K=S.keys,T=S.touch,I=p.input,z=S.scope?GUNS14[p.w].zoom:1;
 I.mz=(K.has('z')||K.has('w')?1:0)-(K.has('s')?1:0)+(T.move?T.move.dy:0);I.mx=(K.has('d')?1:0)-(K.has('q')||K.has('a')?1:0)+(T.move?T.move.dx:0);I.up=K.has(' ')||T.up?1:0;I.down=K.has('shift')||K.has('c')||T.down?1:0;I.slow=false;
 const ly=(K.has('arrowleft')?-1:0)+(K.has('arrowright')?1:0),lp=(K.has('arrowup')?1:0)-(K.has('arrowdown')?1:0);
 p.yaw+=(S.look.dx*.0032+ly*dt*2.2)/z;p.pitch=clamp(p.pitch-(S.look.dy*.0032-lp*dt*1.6)/z,-1.1,1);
 I.fire=K.has('j')||!!T.fire||!!S.mouseDown;
 if(!!T.grab&&!S.grabWas){S.scope=!S.scope;setBtn14()}S.grabWas=!!T.grab}
// ---------- firing: bullets are straight lines from the engine's tube; the rocket is Inkflight's own, a flying shell ----------
function spread14(p){const G=GUNS14[p.w],sp=Math.hypot(p.vx,p.vy,p.vz),scoped=p===me12()&&!R12.autoplay?R12.scope:p.ai.lock>1;return (scoped?G.tight:G.spread)+sp*(scoped?.0016:.0028)+p.rec*.035}
function fire14(p){const S=R12,G=GUNS14[p.w];if(p.cd>0||p.rl>0)return;
 if(p.mags[p.w]<=0){if(p.res[p.w]>0){p.rl=G.rel;if(p===me12())sfx14('reload')}else{const o=['ar','sn','rk'].find(k=>p.mags[k]+p.res[k]>0);if(o&&o!==p.w){p.w=o;p.cd=.6}}return}
 p.mags[p.w]--;p.cd=G.cd;p.flash=.07;if(p.mags[p.w]<=0&&p.res[p.w]>0)p.rl=G.rel;
 const a=fwd12(p),s=spread14(p),d={x:a.x+(S.rng()-.5)*2*s,y:a.y+(S.rng()-.5)*2*s,z:a.z+(S.rng()-.5)*2*s},L=Math.hypot(d.x,d.y,d.z);d.x/=L;d.y/=L;d.z/=L;
 const o=eye14(p),ux=Math.cos(p.yaw),uz=-Math.sin(p.yaw);o.x+=ux*.35+d.x*.7;o.y+=.15+d.y*.7;o.z+=uz*.35+d.z*.7; // the tube on the right of the cabin
 p.pitch=clamp(p.pitch+G.recoil*(.7+S.rng()*.6),-1.1,1);p.yaw+=(S.rng()-.5)*G.recoil*.7;p.rec=Math.min(1,p.rec+G.recoil*5);
 const m=me12(),C=S.cam||{x:0,y:0,z:0,r:{x:1,z:0}},ds=Math.hypot(o.x-C.x,o.y-C.y,o.z-C.z),pan=((o.x-C.x)*C.r.x+(o.z-C.z)*C.r.z)/Math.max(1,ds);
 sfx14(p.w,p===m?0:ds,pan,p===m?0:ds/340);if(p===m)S.shake=Math.max(S.shake,p.w==='ar'?.18:.5);log12('shot14',{who:p.name,w:p.w});
 if(p.w==='rk'){S.bolts.push({x:o.x,y:o.y,z:o.z,vx:d.x*G.speed,vy:d.y*G.speed,vz:d.z*G.speed,own:p.id,t:0,w:'archibugio',trail:[]});return}
 if(p===m&&S.rng()<.5)sfx14('casing',0,.3,.25);
 S.fx.push({kind:'casing',x:o.x,y:o.y,z:o.z,vx:ux*1.5+(S.rng()-.5),vy:1.5+S.rng(),vz:uz*1.5+(S.rng()-.5),t:0,d:.8});
 // the first thing on the line: a machine (its pilot's head counts double), a rock, a mosquito, or what blocks
 let best=null,bt=G.range;const test=(c0,r)=>{const vx=c0.x-o.x,vy=c0.y-o.y,vz=c0.z-o.z,t=vx*d.x+vy*d.y+vz*d.z;if(t<0||t>bt)return false;return Math.hypot(vx-d.x*t,vy-d.y*t,vz-d.z*t)<r?t:false};
 for(const q of S.players){if(!q.alive||q.team===p.team)continue;for(const [c0,r,head] of [[head14(q),.26,true],[{x:q.x,y:q.y+.12,z:q.z},.62,false]]){const t=test(c0,r);if(t!==false&&(t<bt||head&&best&&best.q===q)){best={q,head,t};bt=t}}}
 for(const rk of S.rocks){const t=test(rk,rk.r);if(t!==false&&t<bt){best={rock:rk,t};bt=t}}
 for(const mq of S.mosq){const t=test(mq,.7);if(t!==false&&t<bt){best={mosq:mq,t};bt=t}}
 let end=G.range,blocked=false;for(let t=1;t<(best?best.t:G.range);t+=.9){if(solid14(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t)){end=t;best=null;blocked=true;break}}
 if(best)end=best.t;const hit={x:o.x+d.x*end,y:o.y+d.y*end,z:o.z+d.z*end};
 if(p.w==='sn'||S.rng()<.45)S.fx.push({kind:'tracer',a:o,b:hit,t:0,d:p.w==='sn'?.35:.12,me:p===m});
 if(blocked||hit.y<.5||best&&best.rock)dust14(hit,p.w==='sn'?1.4:.8);
 if(m.alive&&p.team!==m.team){const vx=m.x-o.x,vy=m.y-o.y,vz=m.z-o.z,t=clamp(vx*d.x+vy*d.y+vz*d.z,0,end),mis=Math.hypot(vx-d.x*t,vy-d.y*t,vz-d.z*t);if(mis<4&&!(best&&best.q===m)){S.supp=Math.min(1,S.supp+.35);sfx14('crack',0,pan*.5);S.shake=Math.max(S.shake,.25)}}
 if(!best)return;
 if(best.rock){hitRock14(best.rock,G.dmg,p);return}
 if(best.mosq){splat14(best.mosq,p);return}
 const q=best.q,dmg=G.dmg*(best.head?G.head:1)*(1-best.t/G.range*.35);if(best.head)p.heads++;
 for(let i=0;i<(best.head?18:8);i++)S.blood.push({x:hit.x,y:hit.y,z:hit.z,vx:d.x*3+(S.rng()-.5)*3,vy:S.rng()*3,vz:d.z*3+(S.rng()-.5)*3,t:0,d:1.4+S.rng()});
 if(p.w==='sn'||best.head)S.fx.push({kind:'tag',x:hit.x,y:hit.y,z:hit.z,t:0,d:.9,txt:best.head?'TÊTE ×'+G.head:'−'+Math.round(dmg)});
 hurt14(q,dmg,p,best.head?'tête':G.name)}
function hurt14(q,dmg,p,how){const S=R12,m=me12();if(!q.alive)return;q.hp-=dmg;q.hurt=.4;q.wob=.6;
 if(p===m){S.hm=.18;sfx14('hit',0,0,.02)}
 if(q===m){if(p)S.hitDir.push({a:Math.atan2(p.x-q.x,p.z-q.z),t:1.2});S.shake=Math.max(S.shake,.4);sfx14('hit',0,0)}
 if(p&&q.ai.target==null)q.ai.target=p.team;log12('hit14',{who:q.name,by:p?p.name:how,dmg:Math.round(dmg),w:p?p.w:how});
 if(q.hp<=0){kill14(q,p,how);if(p===m)S.hm=.6}}
function rockets14(dt){const S=R12;
 for(const b of S.bolts){b.t+=dt;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,nz=b.z+b.vz*dt;if(Math.floor(b.t*30)!==Math.floor((b.t-dt)*30))b.trail.push([b.x,b.y,b.z]);if(b.trail.length>9)b.trail.shift();
  const sh=S.players[b.own];let hit=solid14(nx,ny,nz)||sea14(nx,nz)&&ny<.4;
  for(const q of S.players)if(q.alive&&q.team!==sh.team&&Math.hypot(q.x-nx,q.y-ny,q.z-nz)<1.2)hit=true;
  for(const rk of S.rocks)if(Math.hypot(rk.x-nx,rk.y-ny,rk.z-nz)<rk.r+.5)hit=true;
  if(hit||b.t>4){b.dead=true;blast14(nx,ny,nz,sh);continue}b.x=nx;b.y=ny;b.z=nz}
 S.bolts=S.bolts.filter(b=>!b.dead)}
function blast14(x,y,z,sh){const S=R12,G=GUNS14.rk,C=S.cam||{x,y,z};S.fx.push({kind:'boom',x,y,z,t:0,d:.7,small:true});for(let i=0;i<5;i++)S.puffs.push({x:x+(S.rng()-.5)*3,y:y+S.rng()*2,z:z+(S.rng()-.5)*3,r:1.6,vy:1.2,t:0,d:3,a:.8,col:'#c8c8c8',grow:1.4});
 const ds=Math.hypot(x-C.x,y-C.y,z-C.z);sfx14('boom',ds*1.6,0,ds/340);if(ds<40)S.shake=Math.max(S.shake,.6*(1-ds/40));
 for(const q of S.players){if(!q.alive||q.team===sh.team)continue;const r=Math.hypot(q.x-x,q.y-y,q.z-z);if(r<G.blast)hurt14(q,G.dmg*(1-r/G.blast*.6),sh,'roquette')}
 for(const rk of S.rocks){const r=Math.hypot(rk.x-x,rk.y-y,rk.z-z);if(r<G.blast+rk.r)hitRock14(rk,200,sh)}
 for(const mq of S.mosq)if(Math.hypot(mq.x-x,mq.y-y,mq.z-z)<G.blast)splat14(mq,sh);log12('blast',{by:sh.name})}
function kill14(q,p,how){const S=R12;if(!q.alive)return;q.alive=false;q.vy=0;
 for(let i=0;i<20;i++)S.blood.push({x:q.x,y:q.y,z:q.z,vx:(S.rng()-.5)*5,vy:S.rng()*4,vz:(S.rng()-.5)*5,t:0,d:2});
 if(p){p.kills++;if(p===me12()&&(S.mark===q.team||q.pirate)){p.prime+=q.pirate?150:250;S.banner={t:0,text:(q.pirate?'Pirate abattu · prime +150':'CIBLE touchée · prime +250 · '+q.name+' ('+q.nat+')')}}}
 if(stade14(q.x,q.z)<3)S.cheer=1; // the crowd saw it
 const gone=!S.players.some(z=>z.alive&&z.team===q.team);
 for(const o of S.players)if(o.ai.target===q.team&&gone)o.ai.target=null;
 if(S.mark===q.team&&gone)S.mark=null;
 S.feed.push({t:S.t,a:p?p.name:'',b:q.name,w:how});log12('dead14',{who:q.name,team:q.nat,by:p?p.name:how,how})}
function end14(win){const S=R12;S.over=true;const m=me12(),pl=win?1:Math.max(2,teamsAlive14().length+1);
 S.banner={t:0,text:pl===1?'BOOYAH ! Maroc · dernier duo en vie':'Duo Maroc éliminé · '+pl+'e sur 5',win:pl===1?0:1};log12('end14',{place:pl,kills:m.kills,heads:m.heads});
 setTimeout(()=>{if(round!==14||!R12)return;menu(pl===1?'won':'over');get('#note').textContent=(pl===1?'Victoire':'Défaite')+' · duo Maroc '+pl+(pl===1?'er':'e')+' sur 5 · '+m.kills+' abattu'+(m.kills>1?'s':'')+' · '+m.heads+' tirs à la tête'+(m.prime?' · prime '+m.prime:'')},3000)}
function loot14(p){for(const k of A14.crates){if(k.taken||Math.hypot(p.x-k.x,p.y-k.y,p.z-k.z)>3.2)continue;k.taken=true;
 if(k.kind==='munitions'){p.res.ar+=60;p.res.sn+=8;p.res.rk+=2}else if(k.kind==='fumigène')p.smoke+=2;else p.hp=Math.min(MAXHP14,p.hp+60);
 if(p===me12()){R12.fx.push({kind:'tag',x:k.x,y:k.y+1,z:k.z,t:0,d:1.2,txt:k.kind==='munitions'?'+60 · +8 · +2 roquettes':k.kind==='fumigène'?'+2 fumigènes':'+60 soins'});sfx14('reload')}log12('loot',{who:p.name,item:k.kind})}}
// ---------- the bots: each pilot flies and aims at once; your partner sticks with you ----------
function enemies14(p){return R12.players.filter(q=>q.alive&&q.team!==p.team)}
function nearestOf14(p,team){return R12.players.filter(q=>q.alive&&q.team===team).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]}
function pickTarget14(p){const S=R12,A=p.ai,m=me12();
 if(p.pirate){if(m.alive)return m;return nearestOf14(p,m.team)||null}
 if(p.team===m.team&&S.mark!=null){const t=nearestOf14(p,S.mark);if(t)return t}
 if(p.team===m.team){const pir=S.players.find(q=>q.alive&&q.pirate&&Math.hypot(q.x-p.x,q.z-p.z)<90);if(pir)return pir}
 if(A.target!=null){const t=nearestOf14(p,A.target);if(t)return t;A.target=null}
 let best=null,bs=S.t<25?60:1e9;for(const q of enemies14(p)){if(q.pirate&&p.team!==m.team)continue;const d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)-(q.hp<60?25:0);if(d<bs){bs=d;best=q}}if(best&&!best.pirate)A.target=best.team;return best}
function bot14(p,dt){const S=R12,A=p.ai,I=p.input,Z=A14.zone,m=me12(),T=pickTarget14(p);I.fire=false;
 // ---- where to fly
 A.orbit+=dt*.25;let gx,gz,gy=A.alt;const dz=Math.hypot(p.x-Z.x,p.z-Z.z),low=p.res.ar+p.mags.ar+p.res.sn+p.mags.sn<10||p.hp<70;
 const crate=low||S.t<25&&!T?A14.crates.filter(k=>!k.taken&&Math.hypot(k.x-Z.x,k.z-Z.z)<Z.r*.9).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]:null;
 const dT=T?Math.hypot(T.x-p.x,T.z-p.z):1e9,mate=p.team===m.team&&p!==m&&m.alive;
 if(dz>Z.r*.75||(Z.next<8&&dz>Z.target*.8)){gx=Z.x;gz=Z.z}
 else if(A.retreat>0&&T){A.retreat-=dt;const a=Math.atan2(p.z-T.z,p.x-T.x);gx=p.x+Math.cos(a)*30;gz=p.z+Math.sin(a)*30}
 else if(crate){gx=crate.x;gz=crate.z;gy=Math.hypot(crate.x-p.x,crate.z-p.z)<14?crate.y:A.alt}
 else if(mate&&(!T||dT>110||Math.hypot(m.x-p.x,m.z-p.z)>45)){const a=m.yaw+Math.PI+.7;gx=m.x+Math.sin(a)*7;gz=m.z+Math.cos(a)*7;gy=m.y+1.5} // your partner flies at your shoulder
 else if(T){const want=p.pirate?22:40+A.skill*25,a=Math.atan2(p.z-T.z,p.x-T.x)+Math.sin(A.orbit)*.6;gx=T.x+Math.cos(a)*want;gz=T.z+Math.sin(a)*want;if(dT>want+40){gx=T.x;gz=T.z}gy=p.pirate?T.y+2:A.alt}
 else{gx=Z.x+Math.cos(A.orbit)*Z.r*.4;gz=Z.z+Math.sin(A.orbit)*Z.r*.4}
 for(const rk of S.rocks)if(Math.hypot(rk.x-p.x,rk.y-p.y,rk.z-p.z)<rk.r+8)gy=p.y+(p.y>rk.y?8:-6);
 let vx=gx-p.x,vz=gz-p.z;const L=Math.hypot(vx,vz)||1;vx/=L;vz/=L;let up=gy-p.y;
 for(const ahead of [5,10]){if(solid14(p.x+vx*ahead,p.y,p.z+vz*ahead)){if(!solid14(p.x+vx*ahead,p.y+8,p.z+vz*ahead))up=8;else{const s=p.id%2?1:-1,nx=vx*Math.cos(.9*s)-vz*Math.sin(.9*s),nz=vx*Math.sin(.9*s)+vz*Math.cos(.9*s);vx=nx;vz=nz}break}}
 // ---- where to aim (the view and the gun are one)
 let seen=false,aimYaw=Math.atan2(vx,vz),aimPitch=0,err=.05;
 if(T){const o=eye14(p),at=A.skill>.8?head14(T):{x:T.x,y:T.y,z:T.z},d=Math.hypot(at.x-o.x,at.y-o.y,at.z-o.z);
  const want=d<75&&p.mags.ar+p.res.ar>0?'ar':d>=75&&p.mags.sn+p.res.sn>0?'sn':p.mags.ar+p.res.ar>0?'ar':'sn';if(want!==p.w&&p.rl<=0&&p.cd<=0){p.w=want;p.cd=.6}const G=GUNS14[p.w];
  A.think-=dt;if(A.think<=0){A.think=.25;A.seen=d<G.range*.9&&sight14(o,at)}seen=A.seen;
  A.smCd-=dt;if(p.smoke>0&&p.hurt>0&&p.hp<75&&A.smCd<=0){A.smCd=12;throw14(p,true);A.retreat=4}
  const tt=d/G.speed,ax=at.x+T.vx*tt,ay=at.y+T.vy*tt,az=at.z+T.vz*tt;if(seen||d<60){aimYaw=Math.atan2(ax-o.x,az-o.z);aimPitch=Math.atan2(ay-o.y,Math.hypot(ax-o.x,az-o.z))}
  if(seen)A.lock=Math.min(1.6,A.lock+dt*(.22+A.skill*.3)*(p.w==='ar'?1.2:1));else A.lock=Math.max(0,A.lock-dt*2);
  err=(1.6-A.lock)*(p.w==='ar'?.05:.03)+Math.hypot(p.vx,p.vz)*.002}else A.lock=0;
 p.yaw+=clamp(angDiff12(p.yaw,aimYaw+Math.sin(S.t*2.3+p.id)*err),-dt*2.6,dt*2.6);p.pitch+=clamp(aimPitch+Math.cos(S.t*1.9+p.id)*err*.6-p.pitch,-dt*2.2,dt*2.2);
 if(p===m&&S.autoplay){const sc=seen&&A.lock>.4&&p.w==='sn';if(sc!==S.scope){S.scope=sc;setBtn14()}}
 // no enemy in sight: break the rocks that fly at you, swat the mosquitoes
 if(!seen){const th=S.rocks.concat(S.mosq).filter(o=>Math.hypot(o.x-p.x,o.y-p.y,o.z-p.z)<45).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  if(th){const o=eye14(p),wy=Math.atan2(th.x-o.x,th.z-o.z);p.yaw+=clamp(angDiff12(p.yaw,wy),-dt*3,dt*3);p.pitch+=clamp(Math.atan2(th.y-o.y,Math.hypot(th.x-o.x,th.z-o.z))-p.pitch,-dt*3,dt*3);if(p.w!=='ar'&&p.mags.ar+p.res.ar>0&&p.cd<=0){p.w='ar';p.cd=.4}I.fire=Math.abs(angDiff12(p.yaw,wy))<.08}}
 if(T&&seen){if(p.w==='ar'){A.bt-=dt;if(A.bt<-.4)A.bt=.5+S.rng()*.5;if(A.lock>.55&&A.bt>0&&Math.abs(angDiff12(p.yaw,aimYaw))<.07+err)I.fire=true}
  else if(A.lock>1.15&&Math.abs(angDiff12(p.yaw,aimYaw))<.03+err&&p.cd<=0)I.fire=true}
 const cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),f=L>3?1:L/3;I.mz=(vx*sy+vz*cy)*f;I.mx=(vx*cy-vz*sy)*f;I.up=up>1?1:0;I.down=up<-1?1:0;I.slow=A.lock>.9&&p.w==='sn'&&!crate&&dz<Z.r*.75}
function key14(k){const S=R12;if(!S.amazon)return false;const m=me12();
 if(k==='e'){S.scope=!S.scope;setBtn14();return true}
 if(k==='x'||k==='buybtn'){const C=S.cam;let best=null,bd=.35;for(const q of enemies14(m)){if(q.pirate)continue;const v={x:q.x-C.x,y:q.y-C.y,z:q.z-C.z},L=Math.hypot(v.x,v.y,v.z),a=Math.acos(clamp((v.x*C.f.x+v.y*C.f.y+v.z*C.f.z)/L,-1,1));if(a<bd){bd=a;best=q}}
  if(!best)best=enemies14(m).filter(q=>!q.pirate).sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0];if(best){S.mark=best.team;S.banner={t:0,text:'CIBLE : duo '+best.nat};log12('mark',{who:best.nat})}return true}
 if(k==='r'){if(m.rl<=0&&m.mags[m.w]<GUNS14[m.w].mag&&m.res[m.w]>0){m.rl=GUNS14[m.w].rel;sfx14('reload')}return true}
 if(k==='1'||k==='2'||k==='3'||k==='weap'){const L=['ar','sn','rk'],nw=k==='weap'?L[(L.indexOf(m.w)+1)%3]:L[+k-1];if(nw!==m.w){m.w=nw;m.cd=.6;m.rl=0;S.scope=false;setBtn14();S.banner={t:0,text:GUNS14[nw].name}}return true}
 if(k==='g'||k==='smoke'){if(m.smoke>0&&m.alive)throw14(m,false);return true}
 return k==='4'||k==='v'}
canvas.addEventListener('mousedown',e=>{if(round===14&&R12&&R12.amazon&&e.button===2){R12.scope=!R12.scope;setBtn14()}});
canvas.addEventListener('contextmenu',e=>{if(round===14)e.preventDefault()});
// ---------- the old rounds, back as events ----------
function events14(dt){const S=R12,H=S.th,m=me12();H.next-=dt;
 if(H.kind){H.t+=dt;if(H.t>=H.d||H.kind==='rivaux'&&H.t>4&&!S.players.some(p=>p.pirate&&p.alive)){log12('eventEnd',{ev:H.kind});H.last=H.kind;H.kind=null;H.next=16+S.rng()*12;S.mosq=[]}}
 if(!H.kind&&H.next<=0&&m.alive){const L=['moustiques','rochers','rivaux','fantasia','orque'].filter(k=>k!==H.last);let k=H.force||L[Math.floor(S.rng()*L.length)];H.force=null;
  if(k==='orque'&&m.x<SEA14-60)k=H.last==='moustiques'?'rochers':'moustiques'; // the orca only where the sea is near
  H.kind=k;H.t=0;H.d={moustiques:14,rochers:16,rivaux:40,fantasia:22,orque:18}[k];H.spawn=0;
  S.banner={t:0,text:{moustiques:'Les moustiques arrivent ! (manche 6)',rochers:'Pluie de rochers ! Brise-les (manche 1)',rivaux:'Des pilotes pirates viennent pour toi (manche 2)',fantasia:'Fantasia au grand stade ! (manche 11)',orque:'L’orque saute près des îles (manche 7)'}[k]};log12('event',{ev:k});
  if(k==='rivaux'){const f=fwd12(m);for(let i=0;i<3;i++){const id=S.players.length,P=machine14({id,team:9,pirate:true,name:'Pirate '+(i+1),nat:'Pirates',bot:true,x:clamp(m.x-f.x*60+(i-1)*8,-145,290),y:clamp(m.y+6,8,40),z:clamp(m.z-f.z*60+(i-1)*8,-145,145),yaw:m.yaw,skill:.5+S.rng()*.3,rng:S.rng});
   P.hp=P.maxhp=90;P.res.sn=P.mags.sn=0;S.players.push(P)}log12('pirates',{})}
  if(k==='fantasia')S.cheer=1}
 const K=H.kind;
 if(K==='moustiques'){H.spawn-=dt;if(H.spawn<=0&&H.t<H.d-4&&S.mosq.length<9){H.spawn=.9;const a=(S.rng()-.5)*1.4,d=32+S.rng()*12;S.mosq.push({x:m.x+Math.sin(m.yaw+a)*d,y:m.y+(S.rng()-.5)*8,z:m.z+Math.cos(m.yaw+a)*d,ph:S.rng()*6.28,feint:S.rng()*6.28,sp:7+S.rng()*4})}}
 for(const q of S.mosq){q.ph+=dt*30;const dx=m.x-q.x,dy=m.y+.2-q.y,dz=m.z-q.z,L=Math.hypot(dx,dy,dz)||1;q.feint+=dt*1.7;
  const side=Math.sin(q.feint)*(L>6?3:.5);q.x+=(dx/L*q.sp+Math.cos(m.yaw)*side)*dt;q.y+=(dy/L*q.sp+Math.cos(q.feint*1.3)*side*.5)*dt;q.z+=(dz/L*q.sp-Math.sin(m.yaw)*side)*dt;
  if(L<1.5&&m.alive){q.dead=true;const v=S.cam&&P12(q.x,q.y,q.z)||[w/2+(S.rng()-.5)*w*.4,h/2+(S.rng()-.5)*h*.4];if(S.cracks.length<3)S.cracks.push(crack6(clamp(v[0],w*.15,w*.85),clamp(v[1],h*.15,h*.85)));sfx14('glass');hurt14(m,6,null,'moustique');log12('sting',{})}
  else if(L<14&&S.rng()<dt*2)sfx14('buzz',L,0)}
 S.mosq=S.mosq.filter(q=>!q.dead);
 if(K==='rochers'){H.spawn-=dt;if(H.spawn<=0&&H.t<H.d-3){H.spawn=1.1+S.rng()*.8;const a=(S.rng()-.5)*.8,d=90,r=1.4+S.rng()*2,sx=m.x+Math.sin(m.yaw+a)*d,sz=m.z+Math.cos(m.yaw+a)*d,sy=clamp(m.y+10+S.rng()*12,6,60),tx=m.x+(S.rng()-.5)*6,ty=m.y+(S.rng()-.5)*3,tz=m.z+(S.rng()-.5)*6,L=Math.hypot(tx-sx,ty-sy,tz-sz),sp=20+S.rng()*8;
  S.rocks.push({x:sx,y:sy,z:sz,vx:(tx-sx)/L*sp,vy:(ty-sy)/L*sp+3,vz:(tz-sz)/L*sp,r,hp:r*55,spin:S.rng()*6,seed:S.rng()*99,t:0})}}
 for(const rk of S.rocks){rk.t+=dt;rk.vy-=1.2*dt;rk.x+=rk.vx*dt;rk.y+=rk.vy*dt;rk.z+=rk.vz*dt;rk.spin+=dt*2;if(rk.t<.6)continue; // a rock spawned inside a crown gets a moment to come out
  for(const p of S.players)if(p.alive&&!rk.dead&&Math.hypot(p.x-rk.x,p.y-rk.y,p.z-rk.z)<rk.r+.7){hurt14(p,28*rk.r/2,null,'rocher');p.vx+=rk.vx*.5;p.vz+=rk.vz*.5;breakRock14(rk);log12('rockhit',{who:p.name})}
  if(rk.y<rk.r*.5||rk.t>12)breakRock14(rk)} // they smash through the leaves, as in Round 1 nothing stops them but you
 S.rocks=S.rocks.filter(rk=>!rk.dead);
 if(K==='orque'&&(!S.orca||S.orca.t>S.orca.d+1.5)){const near=ISLES14.slice().sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0],a=S.rng()*6.28,over=m.x>SEA14,px=over?m.x+Math.sin(m.yaw)*25:near.x+Math.cos(a)*(near.r+12),pz=over?m.z+Math.cos(m.yaw)*25:near.z+Math.sin(a)*(near.r+12);
  S.orca={x:Math.max(SEA14+6,px),z:pz,dir:S.rng()*6.28,t:0,d:2.4,hit:{}};sfx14('splash',Math.hypot(px-m.x,pz-m.z),0);log12('orca',{})}
 if(S.orca){const O=S.orca;O.t+=dt;if(O.t<O.d){const u=O.t/O.d;O.px=O.x+Math.cos(O.dir)*(u-.5)*24;O.pz=O.z+Math.sin(O.dir)*(u-.5)*24;O.py=Math.sin(u*Math.PI)*16;
   for(const p of S.players)if(p.alive&&!O.hit[p.id]&&Math.hypot(p.x-O.px,p.y-O.py,p.z-O.pz)<4.5){O.hit[p.id]=1;hurt14(p,45,null,'orque');p.vy+=6;log12('orcahit',{who:p.name})}}
  else if(O.t>O.d+3&&K!=='orque')S.orca=null}
 if(K==='fantasia'){H.spawn-=dt;S.cheer=Math.max(S.cheer,.85);if(H.spawn<=0){H.spawn=5.5;volley14()}
  H.charge=(H.charge||0)-dt;if(H.charge<=0&&H.t<H.d-5){H.charge=9;const a=m.yaw+(S.rng()<.5?1:-1)*Math.PI/2,ax=Math.sin(m.yaw),az=Math.cos(m.yaw),cx=m.x+ax*45,cz=m.z+az*45;
   S.riders=[];for(let i=0;i<7;i++){const off=(i-3)*3.2;S.riders.push({x:cx-Math.sin(a)*60+ax*off,z:cz-Math.cos(a)*60+az*off,vx:Math.sin(a)*16,vz:Math.cos(a)*16,i,t:0,fired:false})}log12('charge',{})}
  for(const r of S.riders||[]){r.t+=dt;r.x+=r.vx*dt;r.z+=r.vz*dt;const d=Math.hypot(r.x-m.x,r.z-m.z);if(d<70&&S.rng()<dt*4)S.shake=Math.max(S.shake,.25*(1-d/70));
   for(const p of S.players)if(p.alive&&p.y<4&&Math.hypot(p.x-r.x,p.z-r.z)<2.2&&!(r.hit||(r.hit={}))[p.id]){r.hit[p.id]=1;hurt14(p,30,null,'cavalier')}
   if(!r.fired&&r.t>3.6){r.fired=true;S.puffs.push({x:r.x,y:2.6,z:r.z,r:1.3,vy:1.4,t:0,d:3,a:.85,col:'#cfcfcf',grow:1.3});if(r.i===3){sfx14('sn',d,0,d/340);sfx14('boom',d*1.3,0,d/340);S.shake=Math.max(S.shake,.4);log12('volley',{charge:true})}}} // the synchronized shot of the line
  if(S.riders&&S.riders.length&&S.riders[0].t>8)S.riders=[];const d=Math.hypot(m.x-STADE14.x,m.z-STADE14.z);if(d<110&&S.rng()<dt*3)S.shake=Math.max(S.shake,.18*(1-d/110));if(S.rng()<dt*1.6)sfx14('drum',d,0)}
 if(K!=='fantasia')S.riders=[];S.cheer=Math.max(.15,S.cheer-dt*.08);const ds=Math.hypot(m.x-STADE14.x,m.z-STADE14.z);if(ds<140&&S.rng()<dt*(S.cheer>.5?1.4:.25))sfx14('cheer',ds,0)}
function volley14(){const S=R12,m=me12();for(let i=0;i<6;i++){const a=S.t*.5+i/6*6.283,x=STADE14.x+Math.cos(a)*STADE14.rx*.8,z=STADE14.z+Math.sin(a)*STADE14.rz*.8;S.puffs.push({x,y:3,z,r:1.2,vy:1.6,t:0,d:3.5,a:.85,col:'#cfcfcf',grow:1.3})}
 const d=Math.hypot(m.x-STADE14.x,m.z-STADE14.z);sfx14('sn',d,0,d/340);sfx14('boom',d*1.4,0,d/340+.02);if(d<90)S.shake=Math.max(S.shake,.5*(1-d/90));S.cheer=1;log12('volley',{})} // the tbourida riders fire together
function hitRock14(rk,dmg,p){if(rk.dead)return;rk.hp-=dmg;if(rk.hp<=0){breakRock14(rk);if(p)p.prime+=20;if(p===me12()){R12.hm=.3;R12.fx.push({kind:'tag',x:rk.x,y:rk.y,z:rk.z,t:0,d:.9,txt:'rocher brisé'})}log12('rockbreak',{by:p?p.name:''})}}
function breakRock14(rk){const S=R12;if(rk.dead)return;rk.dead=true;for(let i=0;i<8;i++)S.fx.push({kind:'shard',x:rk.x,y:rk.y,z:rk.z,vx:(S.rng()-.5)*10,vy:S.rng()*6,vz:(S.rng()-.5)*10,s:rk.r*.35,t:0,d:1.4});dust14(rk,rk.r);const C=S.cam||rk;sfx14('rock',Math.hypot(rk.x-C.x,rk.y-C.y,rk.z-C.z),0)}
function splat14(q,p){const S=R12;if(q.dead)return;q.dead=true;S.fx.push({kind:'splat',x:q.x,y:q.y,z:q.z,t:0,d:.6});S.blood.push({x:q.x,y:q.y,z:q.z,vx:0,vy:0,vz:0,t:0,d:.8});if(p===me12())S.hm=.15;log12('swat',{by:p?p.name:''})}
// ---------- the weather: night, snow, thunderstorm ----------
function weather14(dt){const S=R12,W=S.wx,m=me12();W.next-=dt;
 if(W.kind){W.t+=dt;W.k=clamp(Math.min(W.t/3,(W.d-W.t)/3),0,1);if(W.t>=W.d){log12('weatherEnd',{ev:W.kind});W.last=W.kind;W.kind=null;W.k=0;W.next=30+S.rng()*15}}
 if(!W.kind&&W.next<=0){const L=['nuit','neige','orage'].filter(k=>k!==W.last),k=W.force||L[Math.floor(S.rng()*L.length)];W.force=null;W.kind=k;W.t=0;W.d=k==='nuit'?32:28;W.strike=3;
  S.banner={t:0,text:{nuit:'La nuit tombe sur la forêt',neige:'Il neige sur l’Amazonie',orage:'L’orage éclate (manche 3)'}[k]};log12('weather',{ev:k})}
 S.flash=Math.max(0,S.flash-dt*2.5);if(S.bolt){S.bolt.t+=dt;if(S.bolt.t>.35)S.bolt=null}
 if(W.kind==='orage'&&W.k>.5){W.strike-=dt;if(W.strike<=0){W.strike=3+S.rng()*3;const al=S.players.filter(p=>p.alive),T=al[Math.floor(S.rng()*al.length)];if(T){const x=T.x+(S.rng()-.5)*14,z=T.z+(S.rng()-.5)*14;
   S.bolt={x,z,t:0,seed:S.rng()*99};S.flash=1;for(const p of al){const d=Math.hypot(p.x-x,p.z-z);if(d<7)hurt14(p,50*(1-d/7)+10,null,'foudre')}
   const ds=Math.hypot(x-m.x,z-m.z);if(ds<30)S.shake=Math.max(S.shake,.7);if(typeof thunder==='function')setTimeout(()=>{if(R12&&round===14)thunder()},Math.min(3000,ds/340*1000));log12('lightning',{d:Math.round(ds)})}}}}
// ---------- smoke grenades, dust, and the war ambience ----------
function throw14(p,self){const S=R12,a=fwd12(p),o=eye14(p),sp=self?2:16;S.nades.push({x:o.x,y:o.y,z:o.z,vx:self?p.vx*.3:a.x*sp+p.vx,vy:self?-1:a.y*sp+4,vz:self?p.vz*.3:a.z*sp+p.vz,t:0});p.smoke--;log12('nade',{who:p.name,self})}
function dust14(pt,k){const S=R12;for(let i=0;i<3;i++)S.puffs.push({x:pt.x+(S.rng()-.5),y:pt.y+.3,z:pt.z+(S.rng()-.5),r:.5*k,vy:.6,t:0,d:1+S.rng(),a:.8,col:'#d8d8d8',grow:1.2})}
function war14(dt){const S=R12,C=S.cam||{x:0,y:0,z:0,r:{x:1,z:0}};S.supp=Math.max(0,S.supp-dt*.9);S.hm=Math.max(0,S.hm-dt);S.shake=Math.max(0,S.shake-dt*1.6);for(const h2 of S.hitDir)h2.t-=dt;S.hitDir=S.hitDir.filter(h2=>h2.t>0);
 for(const n of S.nades){n.t+=dt;n.vy-=9.8*dt;n.x+=n.vx*dt;n.y+=n.vy*dt;n.z+=n.vz*dt;if(n.y<.3||n.t>1.8||solid14(n.x,n.y,n.z)){n.dead=true;const sm={x:n.x,y:Math.max(1.5,n.y),z:n.z,r:.15,t:0,d:16,a:1,pf:[]};for(let i=0;i<14;i++)sm.pf.push({x:(S.rng()-.5)*9,y:S.rng()*5,z:(S.rng()-.5)*9,r:2.4+S.rng()*1.4});S.smk.push(sm);
  sfx14('smoke',Math.hypot(n.x-C.x,n.y-C.y,n.z-C.z),0);log12('smoke14',{})}}S.nades=S.nades.filter(n=>!n.dead);
 for(const s2 of S.smk){s2.t+=dt;s2.r=Math.min(1,s2.r+dt*.6);s2.a=s2.t>s2.d-3?Math.max(0,(s2.d-s2.t)/3):1;for(const pf of s2.pf){pf.y+=dt*.15;pf.x+=Math.sin(S.t*.3+pf.r)*dt*.3}}S.smk=S.smk.filter(s2=>s2.t<s2.d);
 for(const pf of S.puffs){pf.t+=dt;pf.y+=pf.vy*dt;pf.r+=dt*(pf.grow||1);pf.x+=dt*.6}S.puffs=S.puffs.filter(pf=>pf.t<pf.d);
 for(const r of A14.ruins)if(r.fire&&S.rng()<dt*2.5&&S.puffs.length<170)S.puffs.push({x:r.x+(S.rng()-.5)*4,y:3,z:r.z+(S.rng()-.5)*4,r:1.5,vy:2.2,t:0,d:7,a:.75,col:'#bdbdbd',grow:.9});
 const A=S.amb;A.next-=dt;A.mg-=dt;
 if(A.next<=0){A.next=6+S.rng()*8;const a=S.rng()*6.283,d=180+S.rng()*90,x=C.x+Math.cos(a)*d,z=C.z+Math.sin(a)*d;S.fx.push({kind:'boom',x,y:2,z,t:0,d:1.1});
  for(let i=0;i<9;i++)S.puffs.push({x:x+(S.rng()-.5)*8,y:4+i*3,z:z+(S.rng()-.5)*8,r:5+i,vy:2.5,t:0,d:10+S.rng()*4,a:.8,col:'#9e9e9e',grow:1.5});
  sfx14('boom',d,((x-C.x)*C.r.x+(z-C.z)*C.r.z)/d,d/340);if(d<210)S.shake=Math.max(S.shake,.3);log12('boom',{d:Math.round(d)})}
 if(A.mg<=0){A.mg=3+S.rng()*6;sfx14('distmg',200+S.rng()*120,S.rng()*2-1,0)}}
// ---------- drawing ----------
function cam14(){const S=R12,m=me12();let v=m;if(!m.alive){const al=S.players.filter(p=>p.alive&&p.team===m.team).concat(S.players.filter(p=>p.alive));if(al.length)v=al[0]}
 const sc=v===m&&m.alive&&S.scope,yaw=v.yaw,pitch=v.pitch,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),f={x:sy*cp,y:sp,z:cy*cp};
 let C;if(sc){const o=eye14(v);C={x:o.x+f.x*.6,y:o.y+f.y*.6,z:o.z+f.z*.6}}else C={x:v.x-f.x*7,y:Math.max(.6,v.y-f.y*7+1.8),z:v.z-f.z*7};
 if(S.shake>0){const k=S.shake*.35;C.x+=(S.rng()-.5)*k;C.y+=(S.rng()-.5)*k;C.z+=(S.rng()-.5)*k}
 Object.assign(C,{yaw,pitch,who:v,f,r:{x:cy,y:0,z:-sy},u:{x:-sy*sp,y:cp,z:-cy*sp}});C.F=Math.min(w,h)*(w>=h?.95:1.25)*(sc?GUNS14[v.w].zoom:1);R12.cam=C;return C}
function draw14(){
 const S=R12,C=cam14(),W=S.wx;c.fillStyle='white';c.fillRect(0,0,w,h);c.lineJoin=c.lineCap='round';
 const hz=P12(C.x+C.f.x*900,0,C.z+C.f.z*900);if(hz){c.strokeStyle='#aaa';c.lineWidth=1;line([[0,hz[1]],[w,hz[1]]]);
  for(let i=0;i<30;i++){const d=4+i*i*.45,x=C.x+C.f.x*d+C.r.x*((i*37)%11-5),z=C.z+C.f.z*d+C.r.z*((i*37)%11-5),p=P12(x,0,z);if(!p)continue;
   if(sea14(x,z)){c.strokeStyle='#9a9a9a';c.beginPath();c.moveTo(p[0]-p[2]*1.2,p[1]);c.quadraticCurveTo(p[0],p[1]-p[2]*.25,p[0]+p[2]*1.2,p[1]);c.stroke()}else{c.strokeStyle='#cfcfcf';line([[p[0]-p[2]*.7,p[1]],[p[0]-p[2]*.3,p[1]-p[2]*.25]])}}} // undergrowth, or waves over the sea
 const items=[],add=(x,y,z,f)=>{const v=P12(x,y,z);if(v)items.push({d:v[3],f})};
 for(let x=-150;x<SEA14;x+=6)add(x+3,0,river14(x+3),((x)=>()=>{const a=P12(x,0,river14(x)-6),b=P12(x+6,0,river14(x+6)-6),a2=P12(x,0,river14(x)+6),b2=P12(x+6,0,river14(x+6)+6);if(!a||!b||!a2||!b2)return;
  c.fillStyle='#f2f2f2';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(b2[0],b2[1]);c.lineTo(a2[0],a2[1]);c.closePath();c.fill();c.strokeStyle='#333';c.lineWidth=1.2;line([[a[0],a[1]],[b[0],b[1]]]);line([[a2[0],a2[1]],[b2[0],b2[1]]])})(x));
 for(let z=-150;z<150;z+=8)add(SEA14,0,z+4,((z)=>()=>{const a=P12(SEA14,0,z),b=P12(SEA14,0,z+8);if(a&&b){c.strokeStyle='#222';c.lineWidth=1.6;line([[a[0],a[1]],[b[0],b[1]]])}})(z)); // the coast
 for(const I of ISLES14)add(I.x,0,I.z,()=>isle14(I));
 for(const p of A14.palms)add(p.x,p.h*.6,p.z,()=>palm14(p));
 for(const t of A14.trees){add(t.x,t.h*.5,t.z,()=>trunk14(t));add(t.x,t.h,t.z,()=>crown14(t,W.kind==='neige'?W.k:0))}
 for(const r of A14.ruins)for(const b of r.bl)add(b.x,b.h/2,b.z,()=>{const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2;
  for(const f of [[[x0,0,z0],[x1,0,z0],[x1,b.h,z0],[x0,b.h,z0]],[[x0,0,z1],[x1,0,z1],[x1,b.h,z1],[x0,b.h,z1]],[[x0,0,z0],[x0,0,z1],[x0,b.h,z1],[x0,b.h,z0]],[[x1,0,z0],[x1,0,z1],[x1,b.h,z1],[x1,b.h,z0]],[[x0,b.h,z0],[x1,b.h,z0],[x1,b.h,z1],[x0,b.h,z1]]])poly12(f,'#efefef','#333',1.2)});
 stadium14(add);
 for(const k of A14.crates)if(!k.taken)add(k.x,k.y,k.z,()=>{const p=P12(k.x,k.y,k.z);if(!p)return;const s=p[2]*.6;c.fillStyle='white';c.strokeStyle='#111';c.lineWidth=1.6;c.fillRect(p[0]-s,p[1]-s,s*2,s*2);c.strokeRect(p[0]-s,p[1]-s,s*2,s*2);
  c.beginPath();if(k.kind==='trousse'){c.moveTo(p[0]-s*.6,p[1]);c.lineTo(p[0]+s*.6,p[1]);c.moveTo(p[0],p[1]-s*.6);c.lineTo(p[0],p[1]+s*.6)}else if(k.kind==='fumigène'){c.arc(p[0],p[1],s*.5,0,7)}else{c.moveTo(p[0]-s,p[1]-s);c.lineTo(p[0]+s,p[1]+s);c.moveTo(p[0]+s,p[1]-s);c.lineTo(p[0]-s,p[1]+s)}c.stroke()});
 const Z=A14.zone;for(let i=0;i<72;i++){const a=i/72*6.283,x=Z.x+Math.cos(a)*Z.r,z=Z.z+Math.sin(a)*Z.r;add(x,8,z,()=>{const p0=P12(x,0,z),p1=P12(x,30,z),q0=P12(Z.x+Math.cos(a+.087)*Z.r,0,Z.z+Math.sin(a+.087)*Z.r);if(!p0||!p1)return;c.save();c.strokeStyle='#555';c.lineWidth=1;c.setLineDash([4,6]);line([[p0[0],p0[1]],[p1[0],p1[1]]]);c.setLineDash([]);if(q0){c.lineWidth=2;c.strokeStyle='#222';line([[p0[0],p0[1]],[q0[0],q0[1]]])}c.restore()})}
 for(const p of S.players){if(p.alive||p.y>0)add(p.x,p.y,p.z,()=>{if(p===C.who&&S.scope&&p.alive)return;pilot12(p)});else add(p.x,0,p.z,()=>fallen12(p))}
 for(const rk of S.rocks)add(rk.x,rk.y,rk.z,()=>rock14(rk));
 for(const q of S.mosq)add(q.x,q.y,q.z,()=>mosq14(q));
 if(S.orca&&S.orca.t<S.orca.d&&S.orca.px!==undefined)add(S.orca.px,S.orca.py,S.orca.pz,()=>orca14(S.orca));
 for(const b of S.bolts)add(b.x,b.y,b.z,()=>rocket12(b));
 for(const s2 of S.smk)for(const pf of s2.pf)add(s2.x+pf.x,s2.y+pf.y,s2.z+pf.z,()=>puff14(s2.x+pf.x,s2.y+pf.y,s2.z+pf.z,pf.r*s2.r,s2.a,'#e6e6e6'));
 for(const pf of S.puffs)add(pf.x,pf.y,pf.z,()=>puff14(pf.x,pf.y,pf.z,pf.r,(1-pf.t/pf.d)*pf.a,pf.col));
 for(const r of A14.ruins)if(r.fire)add(r.x,1,r.z,()=>fire14draw(r));
 for(const n of S.nades)add(n.x,n.y,n.z,()=>{const p=P12(n.x,n.y,n.z);if(p){c.fillStyle='#111';c.beginPath();c.arc(p[0],p[1],Math.max(2,p[2]*.15),0,7);c.fill()}});
 for(const d of S.blood)add(d.x,d.y,d.z,()=>{const p=P12(d.x,d.y,d.z);if(p){c.fillStyle='#9b0f1b';c.beginPath();c.arc(p[0],p[1],Math.max(1.2,Math.min(p[2],C.F/2.2)*.04),0,7);c.fill()}});
 items.sort((a,b)=>b.d-a.d).forEach(it=>it.f());
 for(const f of S.fx){if(f.kind==='tracer'){const a=P12(f.a.x,f.a.y,f.a.z),b=P12(f.b.x,f.b.y,f.b.z);if(a&&b){c.save();c.globalAlpha=1-f.t/f.d;c.strokeStyle='#111';c.lineWidth=f.me?2:1.2;c.setLineDash([10,7]);line([[a[0],a[1]],[b[0],b[1]]]);c.restore()}}
  if(f.kind==='casing'||f.kind==='shard'){const u=f.t,p=P12(f.x+f.vx*u,f.y+f.vy*u-4.9*u*u,f.z+f.vz*u);if(p){c.save();c.strokeStyle='#333';c.fillStyle='#ddd';c.lineWidth=1.4;if(f.kind==='shard'){const s=Math.max(2,p[2]*f.s);c.beginPath();c.moveTo(p[0]-s,p[1]);c.lineTo(p[0],p[1]-s*.8);c.lineTo(p[0]+s*.7,p[1]+s*.4);c.closePath();c.fill();c.stroke()}else line([[p[0],p[1]],[p[0]+Math.max(2,p[2]*.06),p[1]-Math.max(1,p[2]*.03)]]);c.restore()}}
  if(f.kind==='splat'){const p=P12(f.x,f.y,f.z);if(p){c.save();c.globalAlpha=1-f.t/f.d;c.fillStyle='#111';for(let i=0;i<6;i++){const a=i*1.05;c.beginPath();c.arc(p[0]+Math.cos(a)*6,p[1]+Math.sin(a)*6,1.5,0,7);c.fill()}c.restore()}}
  if(f.kind==='boom'){const p=P12(f.x,f.y,f.z);if(p){const u=f.t/f.d,r=clamp(p[2]*(f.small?4:14),10,260)*(.3+u);c.save();c.globalAlpha=(1-u)*.9;c.fillStyle='white';c.strokeStyle='#111';c.lineWidth=2;c.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283,rr=r*(i%2?.55:1);i?c.lineTo(p[0]+Math.cos(a)*rr,p[1]+Math.sin(a)*rr*.7):c.moveTo(p[0]+rr,p[1])}c.closePath();c.fill();c.stroke();c.restore()}}
  if(f.kind==='tag'){const p=P12(f.x,f.y,f.z);if(p){c.save();c.globalAlpha=1-f.t/f.d;c.fillStyle='#9b0f1b';c.font=`italic bold ${clamp(p[2]*.4,11,22)}px Georgia`;c.textAlign='center';c.fillText(f.txt,p[0],p[1]-18-f.t*26);c.restore()}}}
 sky14();
 if(S.scope&&me12().alive)scope14();
 for(const cr of S.cracks)drawCrack6(cr,cr.X0,cr.Y0,Math.min(w,h)*.46,cr.t<2.2?1:Math.max(0,1-(cr.t-2.2)/(cr.life-2.2)));
 ambience14();hud14()}
function trunk14(t){const b=P12(t.x,0,t.z),top=P12(t.x,t.h,t.z);if(!b||!top)return;const k=b[2],kt=top[2];c.save();c.fillStyle='white';c.strokeStyle='#161616';c.lineWidth=clamp(k*.12,1,3);
 c.beginPath();c.moveTo(b[0]-k*t.r*1.6,b[1]);c.quadraticCurveTo(b[0]-k*t.r*.7,b[1]-k*2,top[0]-kt*t.r*.8,top[1]);c.lineTo(top[0]+kt*t.r*.8,top[1]);c.quadraticCurveTo(b[0]+k*t.r*.7,b[1]-k*2,b[0]+k*t.r*1.6,b[1]);c.closePath();c.fill();c.stroke();
 c.strokeStyle='#888';c.lineWidth=1;for(let i=1;i<6;i++){const u=i/6,x=b[0]+(top[0]-b[0])*u,y=b[1]+(top[1]-b[1])*u,rr=(k+(kt-k)*u)*t.r*.6;line([[x-rr,y],[x-rr*.2,y-rr*.4]])}
 if(t.lia>.4){c.strokeStyle='#333';c.lineWidth=clamp(kt*.06,1,3);const l0=P12(t.x+t.cr*.6,t.h-1,t.z),l1=P12(t.x+t.cr*.7,t.h*.35,t.z+1);if(l0&&l1){c.beginPath();c.moveTo(l0[0],l0[1]);c.quadraticCurveTo(l0[0]+(l1[0]-l0[0])*.3+8,(l0[1]+l1[1])/2,l1[0],l1[1]);c.stroke()}}
 c.restore()}
function crown14(t,snow){const p=P12(t.x,t.h,t.z);if(!p)return;const R=p[2]*t.cr;if(R>w*3)return;c.save();c.fillStyle='white';c.strokeStyle='#1a1a1a';c.lineWidth=clamp(p[2]*.1,1,3);
 for(let i=0;i<7;i++){const a=i/7*6.283+t.x;c.beginPath();c.arc(p[0]+Math.cos(a)*R*.55,p[1]+Math.sin(a)*R*.28,R*.45,0,7);c.fill();c.stroke()}
 c.beginPath();c.ellipse(p[0],p[1],R*.7,R*.4,0,0,7);c.fill();
 if(snow<.3){c.strokeStyle='#a0a0a0';c.lineWidth=1;for(let i=0;i<9;i++){const a=i*.7+t.z,rx=p[0]+Math.cos(a)*R*.4,ry=p[1]+Math.sin(a)*R*.2;line([[rx,ry],[rx+R*.08,ry+R*.06]])}} // leaf hatching (snow hides it)
 else{c.strokeStyle='#bbb';c.lineWidth=1;for(let i=0;i<7;i++){const a=i/7*6.283+t.x;c.beginPath();c.arc(p[0]+Math.cos(a)*R*.55,p[1]+Math.sin(a)*R*.28+R*.2,R*.42,Math.PI*.15,Math.PI*.85);c.stroke()}} // snow-laden undersides
 c.restore()}
function isle14(I){const pts=[];for(let i=0;i<24;i++){const a=i/24*6.283,r=I.r*(1+.12*Math.sin(a*3+I.x)),p=P12(I.x+Math.cos(a)*r,0,I.z+Math.sin(a)*r);if(!p)return;pts.push(p)}
 c.save();c.fillStyle='#f6f6f6';c.strokeStyle='#222';c.lineWidth=1.6;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.stroke();
 c.strokeStyle='#bbb';c.lineWidth=1;const m=P12(I.x,0,I.z);if(m)for(let i=0;i<6;i++){const a=i*1.1;c.beginPath();c.arc(m[0]+Math.cos(a)*m[2]*I.r*.4,m[1]+Math.sin(a)*m[2]*I.r*.1,2,0,7);c.stroke()}c.restore()} // sand dots
function palm14(p){const b=P12(p.x,0,p.z),t=P12(p.x+p.lean*3,p.h,p.z);if(!b||!t)return;c.save();c.strokeStyle='#161616';c.lineWidth=clamp(b[2]*.35,1,4);c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo(b[0]+(t[0]-b[0])*.2+b[2]*p.lean*2,(b[1]+t[1])/2,t[0],t[1]);c.stroke();
 c.lineWidth=clamp(t[2]*.15,1,3);for(let i=0;i<6;i++){const a=i/6*6.283,L=t[2]*4;c.beginPath();c.moveTo(t[0],t[1]);c.quadraticCurveTo(t[0]+Math.cos(a)*L*.6,t[1]-L*.4,t[0]+Math.cos(a)*L,t[1]+Math.abs(Math.sin(a))*L*.5);c.stroke()}c.restore()}
// the great stadium: an oval of stands full of people; when the fantasia runs, they jump and roar
function stadium14(add){const S=R12,ST=STADE14,N=36;
 for(let i=0;i<N;i++){const a0=i/N*6.283,a1=(i+1)/N*6.283,P=(a,e,y)=>[ST.x+Math.cos(a)*ST.rx*e,y,ST.z+Math.sin(a)*ST.rz*e],am=(a0+a1)/2;
  add(ST.x+Math.cos(am)*ST.rx*1.36,4,ST.z+Math.sin(am)*ST.rz*1.36,()=>{poly12([P(a0,1.12,0),P(a1,1.12,0),P(a1,1.6,9),P(a0,1.6,9)],'#f4f4f4','#333',1.1);poly12([P(a0,1.6,0),P(a1,1.6,0),P(a1,1.6,9),P(a0,1.6,9)],'#e2e2e2','#222',1.2);
   for(let r=1;r<4;r++){const e=1.12+r*.12,q0=P12(...P(a0,e,r*2.25)),q1=P12(...P(a1,e,r*2.25));if(q0&&q1){c.strokeStyle='#999';c.lineWidth=1;line([[q0[0],q0[1]],[q1[0],q1[1]]])}}})}
 for(const pp of A14.crowd)add(pp.x,4,pp.z,()=>{const y=standH14(pp.x,pp.z)+.6+(S.cheer>.5?Math.max(0,Math.sin(S.t*9+pp.ph))*.7*S.cheer:0),p=P12(pp.x,y,pp.z);if(!p)return;const r=Math.max(1.2,p[2]*.35);
  c.fillStyle='#1a1a1a';c.beginPath();c.arc(p[0],p[1],r,0,7);c.fill();if(S.cheer>.5&&p[2]>3){c.strokeStyle='#1a1a1a';c.lineWidth=Math.max(1,r*.4);line([[p[0]-r,p[1]],[p[0]-r*1.8,p[1]-r*2]]);line([[p[0]+r,p[1]],[p[0]+r*1.8,p[1]-r*2]])}}); // raised arms
 add(ST.x,0,ST.z,()=>{const pts=[];for(let i=0;i<=32;i++){const a=i/32*6.283,p=P12(ST.x+Math.cos(a)*ST.rx*.85,0,ST.z+Math.sin(a)*ST.rz*.85);if(p)pts.push([p[0],p[1]])}if(pts.length<2)return;c.save();c.strokeStyle='#777';c.lineWidth=1.2;c.setLineDash([6,5]);line(pts);c.restore()}); // the track
 for(const r of S.riders||[])add(r.x,1.5,r.z,()=>horse14(r.x,r.z,r.i,Math.atan2(r.vz,r.vx)));
 if(S.th.kind==='fantasia')for(let i=0;i<6;i++){const a=S.t*.5+i/6*6.283,x=ST.x+Math.cos(a)*ST.rx*.8,z=ST.z+Math.sin(a)*ST.rz*.8;add(x,1.5,z,()=>horse14(x,z,i))}}
function horse14(x,z,i,dir){const p=P12(x,1.4,z);if(!p)return;const k=Math.min(p[2],R12.cam.F/2.2),s=k*.9,g=Math.sin(R12.t*14+i)*.35;c.save();c.translate(p[0],p[1]);if(dir!==undefined){const C=R12.cam,sx=Math.cos(dir)*C.r.x+Math.sin(dir)*C.r.z;if(sx<0)c.scale(-1,1)}c.strokeStyle='#121212';c.fillStyle='white';c.lineWidth=Math.max(1,s*.08);
 c.beginPath();c.ellipse(0,0,s*1.1,s*.42,0,0,7);c.fill();c.stroke();line([[s*.9,-s*.2],[s*1.4,-s*.8]]);c.beginPath();c.ellipse(s*1.55,-s*.85,s*.35,s*.18,-.5,0,7);c.fill();c.stroke();
 for(const lx of [-.7,-.4,.5,.8])line([[s*lx,s*.3],[s*(lx+g*(lx>0?1:-1)*.4),s*1.1]]);line([[-s*1.05,-s*.1],[-s*1.6,s*.5]]);
 c.lineWidth=Math.max(1,s*.06);line([[0,-s*.4],[0,-s*1.3]]);c.beginPath();c.arc(0,-s*1.5,s*.2,0,7);c.fill();c.stroke();line([[0,-s*1.1],[s*.9,-s*1.7]]);c.restore()} // a tbourida rider raises his long rifle
function rock14(rk){const p=P12(rk.x,rk.y,rk.z);if(!p)return;const R=p[2]*rk.r;if(R>w*2)return;c.save();c.translate(p[0],p[1]);c.rotate(rk.spin);c.fillStyle='white';c.strokeStyle='#111';c.lineWidth=clamp(R*.06,1.4,3);c.beginPath();
 for(let i=0;i<9;i++){const a=i/9*6.283,rr=R*(.78+.22*Math.sin(rk.seed+i*2.3));i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(rr,0)}c.closePath();c.fill();c.stroke();
 c.strokeStyle='#888';c.lineWidth=1;for(let i=0;i<4;i++)line([[-R*.4+i*R*.25,-R*.2],[-R*.3+i*R*.25,R*.3]]);c.restore()} // Round 1's rocks, hatched
function mosq14(q){const p=P12(q.x,q.y,q.z);if(!p)return;const s=clamp(p[2]*.6,3,90);c.save();c.translate(p[0],p[1]);c.strokeStyle='#111';c.fillStyle='#111';c.lineWidth=Math.max(1,s*.06);
 c.beginPath();c.ellipse(0,0,s*.35,s*.14,0,0,7);c.fill();line([[s*.3,0],[s*.85,s*.08]]);const fl=Math.sin(q.ph)*.6;c.fillStyle='rgba(255,255,255,.7)';
 for(const sd of [-1,1]){c.beginPath();c.ellipse(-s*.05,-s*.25*sd*(.6+fl*.4),s*.32,s*.12,sd*.4,0,7);c.fill();c.stroke()}for(let i=0;i<3;i++)line([[-s*.1+i*s*.1,s*.1],[-s*.3+i*s*.15,s*.5]]);c.restore()} // Round 6's mosquito
function orca14(O){const u=O.t/O.d,p=P12(O.px,O.py,O.pz);if(!p)return;const s=Math.min(p[2],R12.cam.F/2.2)*3;c.save();c.translate(p[0],p[1]);c.rotate(-Math.cos(u*Math.PI)*.8);c.fillStyle='#141414';
 c.beginPath();c.ellipse(0,0,s,s*.33,0,0,7);c.fill();c.fillStyle='white';c.beginPath();c.ellipse(s*.15,s*.12,s*.55,s*.13,0,0,7);c.fill();c.beginPath();c.ellipse(s*.6,-s*.08,s*.12,s*.06,0,0,7);c.fill(); // belly and eye patch
 c.fillStyle='#141414';c.beginPath();c.moveTo(-s*.1,-s*.3);c.lineTo(-s*.3,-s*.85);c.lineTo(-s*.45,-s*.28);c.fill();c.beginPath();c.moveTo(-s*.95,0);c.lineTo(-s*1.35,-s*.3);c.lineTo(-s*1.3,s*.3);c.fill();c.restore();
 if(u<.15||u>.85){const q=P12(O.px,0,O.pz);if(q){c.save();c.strokeStyle='#444';c.lineWidth=1.5;for(let i=0;i<6;i++){const a=-Math.PI+i*.6;line([[q[0],q[1]],[q[0]+Math.cos(a)*q[2]*5,q[1]+Math.sin(a)*q[2]*4]])}c.restore()}}} // the splash
function puff14(x,y,z,r,a,col){const p=P12(x,y,z);if(!p)return;const R=p[2]*r;if(R<1||R>w*2)return;c.save();c.globalAlpha=clamp(a,0,1)*.85;c.fillStyle=col;c.strokeStyle='#8a8a8a';c.lineWidth=1;
 for(let i=0;i<4;i++){const q=i*1.6+x;c.beginPath();c.arc(p[0]+Math.cos(q)*R*.35,p[1]+Math.sin(q)*R*.25,R*.6,0,7);c.fill();c.stroke()}c.restore()}
function fire14draw(r){const p=P12(r.x,0,r.z);if(!p)return;const k=Math.min(p[2],R12.cam.F/2.2),t=R12.t;c.save();c.fillStyle='#151515';for(let i=0;i<5;i++){const x=p[0]+(i-2)*k*.9,hh=k*(2.2+Math.sin(t*9+i*2)*.7);c.beginPath();c.moveTo(x-k*.5,p[1]);c.quadraticCurveTo(x-k*.4,p[1]-hh*.6,x+Math.sin(t*7+i)*k*.3,p[1]-hh);c.quadraticCurveTo(x+k*.4,p[1]-hh*.6,x+k*.5,p[1]);c.fill()}
 c.fillStyle='white';for(let i=0;i<5;i++){const x=p[0]+(i-2)*k*.9,hh=k*(1.1+Math.sin(t*11+i)*.4);c.beginPath();c.moveTo(x-k*.2,p[1]);c.quadraticCurveTo(x,p[1]-hh,x+k*.2,p[1]);c.fill()}c.restore()} // ink flames, white hearts
// night, snow, rain and lightning laid over the scene
function sky14(){const S=R12,W=S.wx,k=W.k,t=S.t;if(!W.kind||k<=0){if(S.flash>0){c.save();c.globalAlpha=S.flash*.75;c.fillStyle='white';c.fillRect(0,0,w,h);c.restore()}return}c.save();
 if(W.kind==='nuit'){const me=me12(),lit=(me.flash>0?.12:0)+(S.fx.some(f=>f.kind==='boom'&&f.t<.3)?.2:0)+S.flash*.5;
  const g=c.createRadialGradient(w/2,h*.55,Math.min(w,h)*.05,w/2,h*.55,Math.max(w,h)*.55);g.addColorStop(0,`rgba(8,8,14,${Math.max(0,.2-lit)*k})`);g.addColorStop(.35,`rgba(8,8,14,${Math.max(0,.82-lit)*k})`);g.addColorStop(1,`rgba(4,4,8,${Math.max(0,.96-lit)*k})`);c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#fff';for(let i=0;i<60;i++){const x=(i*173)%w,y=(i*97)%(h*.35);c.globalAlpha=k*(.4+.6*Math.abs(Math.sin(t*.7+i)));c.fillRect(x,y,1.6,1.6)}c.globalAlpha=1;
  const R=Math.min(w,h)*.04;c.fillStyle=`rgba(255,255,255,${.9*k})`;c.beginPath();c.arc(w*.7,h*.12,R,0,7);c.fill();c.fillStyle=`rgba(8,8,14,${.9*k})`;c.beginPath();c.arc(w*.7+R*.45,h*.12-R*.25,R*.9,0,7);c.fill()} // stars and a crescent moon
 if(W.kind==='neige'){c.strokeStyle='#7a7a7a';c.fillStyle='white';c.lineWidth=1;c.globalAlpha=k;for(let i=0;i<140;i++){const x=((i*131+Math.sin(t*.8+i)*30)%(w+20)+w+20)%(w+20)-10,y=((i*71+t*(30+i%6*9))%(h+20))-10,r=1.5+(i%4)*.8;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke()}}
 if(W.kind==='orage'){c.strokeStyle='#8a8a8a';c.lineWidth=1;c.globalAlpha=.7*k;for(let i=0;i<120;i++){const x=((i*97+t*160)%(w+60))-30,y=((i*53+t*900)%(h+60))-30;line([[x,y],[x-8,y+22]])}c.globalAlpha=1;c.fillStyle=`rgba(0,0,0,${.18*k})`;c.fillRect(0,0,w,h)}
 c.globalAlpha=1;if(S.bolt){const B=S.bolt,g=P12(B.x,0,B.z),tp=P12(B.x,70,B.z);if(g){const x0=tp?tp[0]:g[0],pts=[[x0,0]];for(let i=1;i<=10;i++){pts.push([x0+(g[0]-x0)*i/10+(i<10?Math.sin(B.seed+i*2.7)*28:0),g[1]*i/10])}c.strokeStyle='#111';c.lineWidth=4;c.globalAlpha=1-B.t/.35;line(pts);c.strokeStyle='#fff';c.lineWidth=1.5;line(pts)}}
 if(S.flash>0){c.globalAlpha=S.flash*.75;c.fillStyle='white';c.fillRect(0,0,w,h)}
 c.restore()}
function scope14(){const m=me12();if(m.w!=='sn')return dot14();const R=Math.min(w,h)*.42,cx=w/2,cy=h/2;c.save();c.fillStyle='#0d0d0d';c.beginPath();c.rect(0,0,w,h);c.moveTo(cx+R,cy);c.arc(cx,cy,R,0,Math.PI*2);c.fill('evenodd');
 c.strokeStyle='#111';c.lineWidth=3;c.beginPath();c.arc(cx,cy,R,0,7);c.stroke();c.lineWidth=1.2;line([[cx-R,cy],[cx-R*.08,cy]]);line([[cx+R*.08,cy],[cx+R,cy]]);line([[cx,cy-R],[cx,cy-R*.08]]);line([[cx,cy+R*.08],[cx,cy+R]]);
 for(let i=1;i<5;i++){line([[cx-3,cy+R*.09*i],[cx+3,cy+R*.09*i]]);line([[cx+R*.09*i,cy-3],[cx+R*.09*i,cy+3]])}
 const steady=spread14(m)<.006;c.fillStyle=steady?'#111':'#9b0f1b';c.font=`italic ${clamp(w*.013,11,15)}px Georgia`;c.textAlign='center';c.fillText(steady?'stable':'instable · arrête-toi pour viser',cx,cy+R*.8);c.restore()}
function dot14(){const R=Math.min(w,h)*.2,cx=w/2,cy=h/2;c.save();c.strokeStyle='#111';c.lineWidth=3;c.strokeRect(cx-R,cy-R*.75,R*2,R*1.5);c.lineWidth=1;c.strokeRect(cx-R*1.06,cy-R*.8,R*2.12,R*1.6);c.fillStyle='#111';c.beginPath();c.arc(cx,cy,3,0,7);c.fill();c.restore()} // the rifle's reflex sight
function ambience14(){const S=R12,t=S.t;c.save();
 if(!S.wx.kind){c.fillStyle='#555';for(let i=0;i<46;i++){const x=((i*137+t*(12+i%5*4))%(w+40))-20,y=((i*89+t*(18+i%7*3))%(h+40))-20;c.globalAlpha=.35;c.fillRect(x,y,2+(i%3),1.5)}} // ash
 if(S.supp>0){const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${.55*S.supp})`);c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,w,h)}
 const C=S.cam;for(const h2 of S.hitDir){const a=h2.a-C.yaw,R=Math.min(w,h)*.3;c.globalAlpha=Math.min(1,h2.t);c.strokeStyle='#9b0f1b';c.lineWidth=5;c.beginPath();c.arc(w/2,h/2,R,-Math.PI/2+a-.3,-Math.PI/2+a+.3);c.stroke()}
 if(S.hm>0){c.globalAlpha=Math.min(1,S.hm*5);c.strokeStyle=S.hm>.25?'#9b0f1b':'#111';c.lineWidth=2.4;const g2=S.hm>.25?14:9;for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]])line([[w/2+dx*5,h/2+dy*5],[w/2+dx*g2,h/2+dy*g2]])}
 c.restore()}
function hud14(){
 const S=R12,m=me12(),Z=A14.zone,C=S.cam,tall=w<h,bot=tall?h*.8:h*.93,dark=S.scope&&m.w==='sn'||S.wx.kind==='nuit'&&S.wx.k>.4,ink=dark?'#eee':'#111';c.save();c.textAlign='center';
 if(m.alive&&!(S.scope&&m.w==='sn')){const g=7+spread14(m)*300,cx=w/2,cy=h/2;c.strokeStyle=ink;c.lineWidth=1.6;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])line([[cx+dx*g,cy+dy*g],[cx+dx*(g+7),cy+dy*(g+7)]])}
 const al=teamsAlive14().length,top=tall?h*.13:h*.08;c.fillStyle=ink;c.font=tall?'bold 11px monospace':`bold ${clamp(w*.016,12,19)}px monospace`;
 c.fillText((tall?'':'LE MONDE D’INKFLIGHT · ')+'DUOS '+al+'/5 · ZONE '+Math.round(Z.r)+' m'+(Z.next>0?' → '+Z.target+' m dans '+Math.ceil(Z.next)+' s':''),w/2,top);
 c.font=`${clamp(w*.012,10,14)}px Georgia`;const ev=[S.th.kind&&{moustiques:'moustiques',rochers:'pluie de rochers',rivaux:'pilotes pirates',fantasia:'fantasia au stade',orque:'l’orque'}[S.th.kind],S.wx.kind&&{nuit:'nuit',neige:'neige',orage:'orage'}[S.wx.kind]].filter(Boolean);
 const mate=S.players.find(p=>p.team===m.team&&p!==m);c.fillText('Coéquipier : '+mate.name+(mate.alive?' ♥ '+Math.round(mate.hp):' ✕')+(ev.length?'   ·   en cours : '+ev.join(' + '):''),w/2,top+19);
 if(S.mark!=null){const T=nearestOf14(m,S.mark);if(T){c.fillStyle='#9b0f1b';c.fillText('CIBLE : duo '+T.nat+' · '+Math.round(Math.hypot(T.x-m.x,T.y-m.y,T.z-m.z))+' m',w/2,top+37);
  if(!(S.scope&&m.w==='sn'))for(const q of S.players)if(q.alive&&q.team===S.mark){const v=P12(q.x,q.y+1.2,q.z);if(v){c.lineWidth=2;c.strokeStyle='#9b0f1b';c.beginPath();c.moveTo(v[0]-8,v[1]-14);c.lineTo(v[0],v[1]-4);c.lineTo(v[0]+8,v[1]-14);c.stroke()}}}}
 else if(m.alive){c.fillStyle=dark?'#aaa':'#777';c.fillText('X : marquer une CIBLE',w/2,top+37)}
 c.fillStyle=ink;c.textAlign='left';c.font=tall?'bold 12px monospace':`bold ${clamp(w*.018,13,20)}px monospace`;c.fillText(m.alive?'♥ '+Math.max(0,Math.round(m.hp))+'  · abattus '+m.kills:'✕ tombé · '+(C.who.team===m.team?'ton coéquipier se bat encore':'tu regardes '+C.who.name),w*.04,bot);
 if(tall)c.font='bold 12px monospace';c.textAlign='right';const G=GUNS14[m.w];c.fillText(G.name+' '+(m.rl>0?'· recharge':m.mags[m.w]+'/'+G.mag)+' · réserve '+m.res[m.w]+' · fumée ×'+m.smoke,w*.96,tall?bot-22:bot);
 // the map: zone, coast, islands, stadium, you and your partner, the marked duo, pirates
 const R=tall?w*.16:clamp(w*.07,50,90),mx=w-R-14,my=(tall?h*.24:h*.2)+R,sc2=R/220,cxm=70;c.globalAlpha=.92;c.fillStyle='white';c.strokeStyle='#111';c.lineWidth=1.2;c.beginPath();c.arc(mx,my,R,0,7);c.fill();c.stroke();
 c.save();c.beginPath();c.arc(mx,my,R,0,7);c.clip();const X=x=>mx+(x-cxm)*sc2,Y=z=>my+z*sc2;c.setLineDash([3,3]);c.beginPath();c.arc(X(Z.x),Y(Z.z),Z.r*sc2,0,7);c.stroke();c.setLineDash([]);
 c.strokeStyle='#bbb';c.beginPath();for(let x=-150;x<=SEA14;x+=10){x===-150?c.moveTo(X(x),Y(river14(x))):c.lineTo(X(x),Y(river14(x)))}c.stroke();c.strokeStyle='#555';line([[X(SEA14),Y(-150)],[X(SEA14),Y(150)]]);
 for(const I of ISLES14){c.beginPath();c.arc(X(I.x),Y(I.z),I.r*sc2,0,7);c.stroke()}c.beginPath();c.ellipse(X(STADE14.x),Y(STADE14.z),STADE14.rx*1.6*sc2,STADE14.rz*1.6*sc2,0,0,7);c.stroke();
 for(const p of S.players){if(!p.alive||(p.team!==m.team&&p.team!==S.mark&&!p.pirate))continue;c.fillStyle=p===m?'#111':p.team===m.team?'#666':'#9b0f1b';c.beginPath();c.arc(X(p.x),Y(p.z),p===m?4:3,0,7);c.fill()}c.restore();c.globalAlpha=1;
 c.textAlign='right';c.font=`${clamp(w*.011,10,13)}px Georgia`;S.feed.filter(k=>S.t-k.t<6).slice(-4).forEach((k,i)=>{c.fillStyle='#9b0f1b';c.fillText((k.a?k.a+'  ✕  ':'')+k.b+'  ('+k.w+')',w*.97,my+R+20+i*17)});
 if(S.banner&&S.banner.t<3.5){c.textAlign='center';c.globalAlpha=Math.min(1,(3.5-S.banner.t)/.6);c.fillStyle='white';c.fillRect(0,h*.36,w,h*.09);c.fillStyle=S.banner.win===1?'#9b0f1b':'#111';c.font=`italic bold ${clamp(w*.024,13,28)}px Georgia`;c.fillText(S.banner.text,w/2,h*.415);c.globalAlpha=1}
 c.restore()}
// ---------- sound: everything made from filtered noise and oscillators, panned and delayed by distance ----------
let NOISE14=null;
function sfx14(kind,dist=0,pan=0,delay=0){if(R12)R12.sfx=(R12.sfx||0)+1;if(typeof audioCtx==='undefined'||!audioCtx||audioCtx.state!=='running')return;
 const A=audioCtx,t0=A.currentTime+delay+.005,far=clamp(dist/260,0,1),v=1-far*.85;
 if(!NOISE14){const n=A.sampleRate*2,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;NOISE14=b}
 const out=A.createGain();out.gain.value=.9;if(A.createStereoPanner){const pn=A.createStereoPanner();pn.pan.value=clamp(pan||0,-1,1);out.connect(pn);pn.connect(A.destination)}else out.connect(A.destination);
 const nz=(dur,f,q,g,type,at=0)=>{const s2=A.createBufferSource();s2.buffer=NOISE14;const fl=A.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gg=A.createGain();gg.gain.setValueAtTime(.0001,t0+at);gg.gain.linearRampToValueAtTime(Math.max(.0002,g),t0+at+.002);gg.gain.exponentialRampToValueAtTime(.0001,t0+at+dur);s2.connect(fl);fl.connect(gg);gg.connect(out);s2.start(t0+at,Math.random()*1.5,dur+.05)};
 const osc=(f0,f1,dur,g,at=0,type='sine')=>{const o=A.createOscillator(),gg=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0+at);o.frequency.exponentialRampToValueAtTime(f1,t0+at+dur);gg.gain.setValueAtTime(Math.max(.0002,g),t0+at);gg.gain.exponentialRampToValueAtTime(.0001,t0+at+dur);o.connect(gg);gg.connect(out);o.start(t0+at);o.stop(t0+at+dur+.03)};
 if(kind==='ar'){nz(.07+far*.12,3000-far*2400,.7,.5*v,'lowpass');osc(150,48,.07,.45*v);nz(.22+far*.35,800-far*450,.5,.1*v,'lowpass',.025)}
 else if(kind==='sn'){nz(.14,3600-far*2900,.6,.75*v,'lowpass');osc(115,32,.2,.7*v);nz(.8,520,.4,.18*v,'lowpass',.05);nz(.6,360,.5,.07*v,'lowpass',.32+far*.3)}
 else if(kind==='rk'){nz(.5,900,.5,.4*v,'bandpass');osc(220,60,.4,.3*v,0,'sawtooth')} // the rocket's whoosh
 else if(kind==='boom'){osc(65,20,1.5,.85*v);nz(1.7,330-far*180,.5,.6*v,'lowpass');nz(2.6,140,.7,.35*v,'lowpass',.2)}
 else if(kind==='crack'){nz(.04,5400,2,.45,'bandpass');nz(.11,1900,1,.14,'bandpass',.01)}
 else if(kind==='hit'){nz(.05,950,1.2,.3,'bandpass');osc(230,90,.06,.25)}
 else if(kind==='casing'){for(const at of [0,.09])osc(3400+Math.random()*1500,3000,.07,.04,at,'triangle')}
 else if(kind==='smoke'){nz(1.8,1500,.3,.22*v,'highpass')}
 else if(kind==='reload'){nz(.03,2600,3,.22,'bandpass');nz(.04,1500,3,.22,'bandpass',.3);nz(.05,900,2,.28,'bandpass',.75)}
 else if(kind==='distmg'){const n=6+Math.floor(Math.random()*10);for(let i=0;i<n;i++){nz(.1,520,.6,.09*v,'lowpass',i*.095);osc(90,40,.05,.07*v,i*.095)}}
 else if(kind==='buzz'){const o=A.createOscillator(),lf=A.createOscillator(),lg=A.createGain(),gg=A.createGain();o.type='sawtooth';o.frequency.value=560+Math.random()*120;lf.frequency.value=28;lg.gain.value=40;lf.connect(lg);lg.connect(o.frequency);gg.gain.setValueAtTime(.0001,t0);gg.gain.linearRampToValueAtTime(Math.max(.0002,.05*v),t0+.1);gg.gain.exponentialRampToValueAtTime(.0001,t0+.6);o.connect(gg);gg.connect(out);o.start(t0);lf.start(t0);o.stop(t0+.65);lf.stop(t0+.65)}
 else if(kind==='glass'){nz(.25,4200,1.5,.4,'bandpass');for(let i=0;i<4;i++)osc(2500+Math.random()*2500,2000,.08,.05,.03+i*.05,'triangle')}
 else if(kind==='rock'){nz(.35,600,.8,.45*v,'lowpass');osc(90,40,.25,.3*v)}
 else if(kind==='splash'){nz(.9,1200,.4,.35*v,'lowpass');nz(1.4,400,.5,.25*v,'lowpass',.15)}
 else if(kind==='cheer'){for(let i=0;i<3;i++)nz(1.6,700+i*350,.8,.07*v*(R12?R12.cheer:1),'bandpass',i*.12)}
 else if(kind==='drum'){for(let i=0;i<4;i++)osc(95,55,.18,.35*v,i*.22)}}
// ---------- the one game: no menu, the site opens straight into this world (the old rounds stay reachable with ?round=N) ----------
{const b1=get('#weap14'),b2=get('#smoke14');if(b1)b1.onclick=()=>{if(R12&&R12.amazon)key14('weap')};if(b2)b2.onclick=()=>{if(R12&&R12.amazon)key14('smoke')}}
if(UNIQUE14){roundSelect.value='14';get('#roundChoice').hidden=true;get('#exploreChoice').hidden=true;
 const m0=menu;menu=function(s){m0(s);get('#roundChoice').hidden=true;get('#exploreChoice').hidden=true};
 // the first touch or key turns the sound on (browsers need a gesture); the « Activer le son » button keeps its own toggle
 const wake=e=>{if(e&&e.target&&e.target.id==='sound'){off();return}off();try{if(!audioCtx)audioCtx=new AudioContext();if(audioCtx.state!=='running')audioCtx.resume().then(()=>{get('#sound').setAttribute('aria-pressed','true');get('#sound').textContent='Son activé'})}catch(err){}},
  off=()=>{removeEventListener('pointerdown',wake);removeEventListener('keydown',wake)};
 addEventListener('pointerdown',wake);addEventListener('keydown',wake);
 addEventListener('load',()=>setTimeout(()=>{if(mode==='title')play()},60))}
