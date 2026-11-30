// Round 10 « La course des cerfs-volants » — an air race through northern Pakistan, from the Karakoram Highway to
// Baltit Fort. Every racer flies under a paper kite held above the head (it replaces the rotor). Fly close and kick
// a rival away, Road Rash style, or shoot the Chinese repeating crossbow hanging at your belly. Shots come from behind:
// watch the rear-view mirror and swing the kite onto your back as a shield — while it shields you it no longer holds you
// up and you fall. Finish first.
// The course is generated from a seed: a chain of sections (highway, gorge, Hunza terraces, Attabad lake, the fort)
// whose obstacles are sampled, checked for a passable gap and repaired, with a density that rises toward the end.
// Every racer — you or a bot — is the same record driven by the same input {tx,ty,kick}: a network player can later
// take a bot's place by sending those inputs.
// World: X lateral, Y height (ground at -1.6), S distance along the course in metres.
let R10=null;
const RACE10={len:1800,ground:-1.6,camBack:3.2,view:72,yMin:-1,yMax:1.25,
 names:['Toi','Bilal','Ayesha','Hamza'],kites:[0,1,2,3]};
// What belongs to Pakistan lives in this theme; round11.js gives the same engine a Moroccan theme.
const TH10={round:10,names:['Toi','Bilal','Ayesha','Hamza'],kites:[0,1,2,3],first:'kkh',last:'fort',
 pool:['gorge','terraces','lake','kkh','gorge','terraces','lake'],lvl:{kkh:0,gorge:3.2,terraces:1.6,lake:-2.2,fort:2.2},shieldFalls:true,
 lim:k=>k==='gorge'?1.45:k==='kkh'?1.9:2.15,gusty:k=>k==='gorge'?1.6:k==='lake'?1.1:0,
 row(q,S,R,lim,u,len,row){
  if(q.kind==='kkh'){row.push({kind:'truck',x:(R()<.5?-1:1)*(.55+R()*.4),y:-1.05,r:.55,v:2+R()*2,end:q.s1-4});if(R()<.4)row.push({kind:'rock',x:(R()-.5)*2*lim,y:.2+R()*.9,r:.38})}
  else if(q.kind==='gorge'){const n=1+(R()<.35+u*.4?1:0);for(let i=0;i<n;i++)row.push({kind:'rock',x:(R()-.5)*2*lim,y:-.8+R()*1.9,r:.38+R()*.18});
   if(R()<.12&&S-(q.lastBridge||-99)>60){row.length=0;row.push({kind:'bridge',x:0,y:-.15+R()*.3,r:.33});q.lastBridge=S}}
  else if(q.kind==='terraces'){if(R()<.55){const y1=-.6+R()*1.6,y2=-.6+R()*1.6;row.push({kind:'string',x:-lim,y:y1,x2:lim,y2,r:.13})}else row.push({kind:'rock',x:(R()-.5)*2*lim,y:-.5+R()*1.6,r:.4})}
  else if(q.kind==='lake'){if(R()<.45)row.push({kind:'boat',x:(R()-.5)*2*lim,y:-1.25,r:.5});if(R()<.5)row.push({kind:'rock',x:(R()-.5)*2*lim,y:-.4+R()*1.5,r:.36})}
  else if(q.kind==='fort'&&S<len-90){row.push({kind:'string',x:-lim,y:.3+R()*.6,x2:lim,y2:-.3+R()*.6,r:.13})}},
 hint:()=>mobile?'Glisse pour voler · Tirer · Bouclier dans le dos (tu tombes) · Pied ◀ / ▶':'Q D Z S : voler · J : arbalète · Espace (tenir) : bouclier dans le dos · K / L : pied',
 endText:p=>p===1?'1er · Fort Baltit — victoire !':p+'e · Fort Baltit',
 endNote:(p,m)=>p===1?'1er au fort Baltit — victoire !':p+'e place au fort Baltit · '+m.kicks+' coup'+(m.kicks>1?'s':'')+' de pied'};
function rng10(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

// ---------- the course ----------
function course10(seed,len,th=TH10){
 const R=rng10(seed),secs=[],obs=[],ribbons=[],props=[];
 const pool=th.pool;
 let s=0;secs.push({kind:th.first,s0:0,s1:200});s=200;
 while(s<len-170){let k=pool[Math.floor(R()*pool.length)];if(k===secs[secs.length-1].kind)k=pool[(pool.indexOf(k)+2)%pool.length];
  const L=180+R()*140;secs.push({kind:k,s0:s,s1:Math.min(len-160,s+L)});s=Math.min(len-160,s+L)}
 secs.push({kind:th.last,s0:s,s1:len+80});
 const sec=S=>secs.find(q=>S>=q.s0&&S<q.s1)||secs[secs.length-1];
 // obstacles: one row every few metres, denser toward the end; each row must leave a gap the racers can reach
 let S=60;
 while(S<len-60){const q=sec(S),u=S/len,gapM=17-9*u;
  const lim=th.lim(q.kind),row=[];
  th.row(q,S,R,lim,u,len,row);
  // repair: keep at least one clear 1.1-wide window at some height; drop or move pieces until it exists
  for(let tries=0;tries<6&&!passable10(row,lim);tries++){const o=row[row.length-1];if(o.kind==='rock')o.x=-o.x*.4;else if(o.kind==='string'){o.y=Math.min(o.y,o.y2)+.0;o.y2=o.y}else row.pop()}
  if(!passable10(row,lim))row.length=0;
  for(const o of row)obs.push({...o,s:S,s0:S,hitBy:{}});
  if(R()<.45)ribbons.push({s:S+gapM*.5,x:(R()-.5)*1.6*lim,y:-.6+R()*1.5,len:9});
  S+=gapM*(.75+R()*.5)}
 // scenery along both sides, one item every 7 m
 for(let p=0;p<len+120;p+=7){const q=sec(p);for(const side of [-1,1])props.push({s:p+R()*3,side,kind:q.kind,v:R()})}
 // the line of the course: turns (curvature in 1/m) and the height of the ground. Each section has its own level —
 // the gorge climbs, the lake lies low — so the course climbs slowly and drops fast over cliffs when it leaves a high section
 const N=Math.ceil(len+260),cen=new Float32Array(N),hd=new Float32Array(N),elev=new Float32Array(N),curv=new Float32Array(N);
 const lvl=th.lvl;let turnLeft=0,turnK=0,heading=0,c0=0;
 for(let i=0;i<N;i++){if(i>80&&i<len-120){if(turnLeft<=0){turnLeft=30+R()*70;turnK=R()<.3?0:(R()<.5?-1:1)*(.004+R()*.006)}turnLeft--}else turnK=0;
  curv[i]=turnK;heading+=turnK;heading*=.999;hd[i]=heading;c0+=heading;cen[i]=c0}
 let e=0;for(let i=0;i<N;i++){const q=sec(i),target=lvl[q.kind]??0,rate=target<e?.16:.05;e+=clamp(target-e,-rate,rate);elev[i]=e}
 const out={secs,obs,ribbons,props,sec,cen,hd,elev,curv,th};if(th.extra)th.extra(out,R,len);
 return out
}
function prof10(S){const C=R10.course,i=clamp(Math.floor(S),0,C.cen.length-2),u=clamp(S-i,0,1);const L=(a)=>a[i]+(a[i+1]-a[i])*u;return {c:L(C.cen),h:L(C.hd),e:L(C.elev),k:C.curv[i],sl:C.elev[i+1]-C.elev[i]}}
function limit10k(kind){return ((R10&&R10.th)||TH10).lim(kind)}
function limit10(S){const C=R10.course,q=C.sec(S),L=limit10k(q.kind),prev=C.secs[C.secs.indexOf(q)-1];if(!prev)return L;const u=clamp((S-q.s0)/25,0,1);return limit10k(prev.kind)+(L-limit10k(prev.kind))*u}
// is there a window (1.1 wide laterally) at one of four heights that misses every piece of this row?
function passable10(row,lim){for(const cy of [-.75,-.15,.45,1.05])for(let cx=-lim+.3;cx<=lim-.3;cx+=.25){if(row.every(o=>!blocks10(o,cx,cy,.55)))return true}return false}
function blocks10(o,cx,cy,pad){
 if(o.kind==='rock')return Math.hypot(cx-o.x,cy-o.y)<o.r+pad*.6;
 if(o.kind==='truck'||o.kind==='boat')return cy<o.y+.75&&Math.abs(cx-o.x)<.9+pad*.3;
 if(o.kind==='bridge')return Math.abs(cy-o.y)<.3+pad*.4;
 if(o.kind==='gate')return Math.abs(cx-o.x)>.95-pad*.3||cy>.72-pad*.3; // an arch: only its opening is free
 if(o.kind==='palm'||o.kind==='tower')return Math.hypot(cx-o.x,cy-o.y)<o.r+pad*.6;
 if(o.kind==='string'){const t=clamp((cx-o.x)/(o.x2-o.x),0,1),ly=o.y+(o.y2-o.y)*t;return Math.abs(cy-ly)<o.r+pad*.35}
 return false}

// ---------- start ----------
function startRace10(th=TH10){
 round=th.round;roundSelect.value=String(th.round);R4=null;keys.clear();drag=null;x=tx=y=ty=bank=distance=attack=kickTime=grace=0;
 const q=new URLSearchParams(location.search),seed=Number(q.get('seed'))||((Date.now()/1000)|0),len=Number(q.get('r10len'))||RACE10.len;
 R10={seed,len,t:0,count:2.8,end:null,course:null,racers:[],log:[],fx:[],order:[],bullets:[],drops:[],th};R10.course=course10(seed,len,th);
 const pers=th.pers||[null,{aggr:.95,line:.55,base:12.3},{aggr:.35,line:.95,base:12.5},{aggr:.65,line:.7,base:12.15}],grid=th.grid||[[0,0],[-.9,.3],[.9,.3],[0,.75]];
 R10.racers=th.names.map((name,i)=>({id:i,name,bot:i>0,p:pers[i],kite:th.kites[i],team:th.team?th.team[i]:i,s:-i*1.4,x:grid[i][0],y:grid[i][1],tx:0,ty:0,vx:0,vy:0,
  v:0,boost:0,stun:0,wob:0,kick:null,kcd:0,kicks:0,think:0,fin:null,place:0,legs:Math.random()*6,
  pv:3,ammo:10,rel:0,gcd:0,aim:null,sh:0,shieldOn:false,shT:0,down:0,shots:0,hits:0}));
 for(const r of R10.racers){r.tx=r.x;r.ty=r.y}
 canvas.classList.remove('shore','lagoon','r5','r5intro','r5play','r5horse');canvas.classList.add('race10');
 get('#hint').textContent=th.hint();if(th.init)th.init();
 log10('start',{seed,len,sections:R10.course.secs.map(q=>q.kind).join(',')});stats();
}
function log10(kind,o={}){if(R10)R10.log.push({t:+R10.t.toFixed(2),kind,...o})}
function me10(){return R10.racers[0]}
function hud10(){if(R10.th.hud)return R10.th.hud();const m=me10();return 'MANCHE 10 · '+place10(m)+(place10(m)===1?'er':'e')+' / 4 · '+Math.max(0,Math.round(R10.len-m.s))+' M · '+'♥'.repeat(m.pv)+'♡'.repeat(3-m.pv)+' · '+lives+(lives===1?' VIE':' VIES')+' · '+(m.rel>0?'RECHARGE':'CARREAUX '+m.ammo)}
function opp10(a,b){return a!==b&&a.team!==b.team}
function place10(r){const ord=[...R10.racers].sort((a,b)=>(a.fin??1e9)-(b.fin??1e9)||b.s-a.s);return ord.indexOf(r)+1}
function r10Key(key,e){if(!R10||round!==R10.th.round)return false;if(key==='k'||key==='l'){e.preventDefault();if(!e.repeat)kick10(me10(),key==='k'?-1:1);return true}
 if(key==='j'){e.preventDefault();if(!e.repeat)(R10.th.fire||shoot10)(me10());return true}if(key===' '){e.preventDefault();me10().shieldOn=true;return true}return false}
addEventListener('keyup',e=>{if(e.key===' '&&R10)me10().shieldOn=false});
function kick10(r,side){if(r.kick||r.kcd>0||r.stun>.35||R10.count>0||r.down>0)return;r.kick={side,t:0,landed:false};r.kcd=.6;if(!r.bot)log10('kick',{side})}

// the zhuge nu, the Chinese repeating crossbow, hangs at the belly: a magazine of 10 bolts, then a reload; it aims at the
// nearest rival ahead of you (or straight on); not while the kite is on your back
function target10(r){let best=null,bd=1e9;for(const o of R10.racers){if(!opp10(r,o)||o.fin||o.down>0)continue;const ds=o.s-r.s,dx=o.x-r.x;if(ds>.5&&ds<28&&Math.abs(dx)<1.3+ds*.12&&Math.abs(o.y-r.y)<1+ds*.08){const d=ds+Math.abs(dx)*3;if(d<bd){bd=d;best=o}}}return best}
function shoot10(r,tgt){
 if(R10.count>0||r.ammo<=0||r.rel>0||r.gcd>0||r.sh>.3||r.down>0||r.fin)return false;const T=tgt||target10(r),sp=30;
 let vx=0,vy=0;if(T){const tt=(T.s-r.s)/(sp-T.v+r.v),ex=T.x+T.vx*tt*.6,ey=T.y+T.vy*tt*.6;vx=(ex-r.x)/Math.max(.05,tt);vy=(ey-r.y)/Math.max(.05,tt)}
 R10.bullets.push({s:r.s+.6,x:r.x+.12,y:r.y+.15,vs:r.v+sp,vx,vy,own:r.id,t:0});r.ammo--;r.gcd=.32;r.shots++;r.flash=.12;if(r.ammo<=0)r.rel=2;
 log10('shot',{who:r.name,at:T?T.name:'-'});if(!r.bot||T===me10()){snd10(.05,2400,.25);tone10([196],0,.12,.12)}return true} // the twang of the bow
// a hit draws blood, slows you and costs a heart; at no hearts left you drop out of the sky and lose a life (bots just lose time)
function hurt10(o,b){const S=R10;o.pv--;o.hits++;o.stun=.7;o.wob=1.3;o.v=Math.max(3,o.v-3.5);
 for(let i=0;i<14;i++)S.drops.push({s:o.s+(Math.random()-.5)*.3,x:o.x+(Math.random()-.5)*.2,y:o.y+.05,vx:(Math.random()-.5)*1.6+b.vx*.05,vy:Math.random()*1.4,vs:o.v*.6,t:0,d:.9+Math.random()*.5,r:.02+Math.random()*.03});
 log10('hit',{who:o.name,by:S.racers[b.own].name,pv:o.pv});if(!o.bot)snd10(.14,420,.5);
 if(o.pv<=0)downed10(o,'shot')}
function downed10(o,why){if(o.down>0)return;o.down=2.2;o.v=Math.min(o.v,4);o.sh=0;o.shieldOn=false;log10('down',{who:o.name,why});
 if(!o.bot){lives--;stats();if(lives<=0){menu('over');get('#note').textContent='Tombé du ciel avant le fort Baltit.'}}}
function stepBullets10(dt){const S=R10;
 for(const b of S.bullets){const s0=b.s;b.t+=dt;b.s+=b.vs*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
  for(const o of S.racers){if(o.id===b.own||o.fin||o.down>0||b.dead)continue;if(!(o.s>s0-.5&&o.s<=b.s+.5))continue;
   if(Math.hypot(o.x-b.x,o.y-b.y)<.4){b.dead=true;
    if(o.sh>.6){S.fx.push({kind:'block',x:b.x,y:b.y,s:o.s+.4,t:0,d:.35});log10('blocked',{who:o.name});if(!o.bot)snd10(.05,3200,.4)}
    else hurt10(o,b)}}}
 S.bullets=S.bullets.filter(b=>!b.dead&&b.t<1.1);
 for(const d of S.drops){d.t+=dt;d.vy-=6*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.s+=d.vs*dt}S.drops=S.drops.filter(d=>d.t<d.d)}

// ---------- the race ----------
function step10(dt){
 const S=R10;S.t+=dt;if(S.count>0){S.count-=dt;if(S.count<=0){log10('go');tone10([880],.0,.3,.14)}else if(Math.ceil(S.count)!==Math.ceil(S.count+dt))tone10([440],0,.15,.1)}
 if(mode!=='play')return;
 const m=me10();
 // your input: keys or drag move the target point, exactly as in Rounds 1–3
 tx=clamp(tx+dt*3.1*(keys.has('ArrowRight')-keys.has('ArrowLeft')),-2.2,2.2);ty=clamp(ty+dt*2.3*(keys.has('ArrowUp')-keys.has('ArrowDown')),-1,1);
 m.tx=tx;m.ty=ty*1.12+.12;
 for(const o of S.course.obs)if(o.kind==='truck'){o.s=o.s0+o.v*Math.max(0,S.t-2.8);o.off=o.s>o.end}
 for(const r of S.racers){if(r.bot&&!r.fin)think10(r,dt);stepRacer10(r,dt)}
 stepBullets10(dt);if(S.th.step)S.th.step(dt);
 for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<f.d);
 x=m.x;y=m.y;distance=m.s;bank=clamp(m.vx*.12,-.4,.4)+(m.wob>0?Math.sin(S.t*30)*m.wob*.35:0);
 if(S.end){S.end.t+=dt;if(S.end.t>3.4&&mode==='play'){menu('won');get('#note').textContent=S.th.endNote(S.end.place,m)}}
}
function stepRacer10(r,dt){
 const S=R10,lim=limit10(r.s),P=prof10(r.s);r.gcd=Math.max(0,r.gcd-dt);r.flash=Math.max(0,(r.flash||0)-dt);if(r.rel>0){r.rel-=dt;if(r.rel<=0){r.rel=0;r.ammo=10}}
 if(r.down>0){r.down-=dt;r.vy-=6*dt;r.y=Math.max(RACE10.yMin-.5,r.y+r.vy*dt);r.v+=(2-r.v)*Math.min(1,dt*2);r.s+=r.v*dt;if(r.down<=0){r.pv=3;r.y=.3;r.vy=0;r.stun=.5;r.v=6}return}
 // the shield: the kite comes down in front of you in 0.2 s, and goes back up just as fast; held down, it no longer lifts you
 r.sh=clamp(r.sh+(r.shieldOn&&!r.fin?1:-1)*dt/.2,0,1);if(r.shieldOn)r.shT+=dt;else r.shT=0;
 r.kcd=Math.max(0,r.kcd-dt);r.stun=Math.max(0,r.stun-dt);r.wob=Math.max(0,r.wob-dt*1.3);r.boost=Math.max(0,r.boost-dt);r.legs+=dt*3;
 // in a turn the course swings under you: you are carried to the outside unless you lean into it (bots allow for it)
 const falls=S.th.shieldFalls,drift=P.k*r.v*r.v*.55,lift=falls?1-r.sh:1;
 const ctl=r.stun>0?.3:1,ttx=clamp(r.tx-drift+(r.bot?drift*.9:0),-lim+.15,lim-.15),tty=clamp(r.ty,RACE10.yMin,RACE10.yMax);
 r.vx+=((ttx-r.x)*7-r.vx)*Math.min(1,dt*6*ctl);r.vy+=((tty-r.y)*6-r.vy)*Math.min(1,dt*6*ctl*lift)-(falls?7.5*r.sh*dt:0);
 r.vx=clamp(r.vx,-3.4,3.4);r.vy=clamp(r.vy,-2.6,2.6);
 // gusts in the gorges and over the lake push everyone sideways
 const q=S.course.sec(r.s),gust=S.th.gusty(q.kind);if(gust){r.vx+=Math.sin(S.t*.7+q.s0)*dt*gust}
 const nx=r.x+r.vx*dt;r.x=clamp(nx,-lim,lim);if(nx!==r.x){r.vx*=-.3;if(S.count<=0){r.v-=2.5*dt*10*Math.min(1,Math.abs(nx-r.x)*20);if(!r.scrape||S.t-r.scrape>.6){r.scrape=S.t;S.fx.push({kind:'hit',x:r.x,y:r.y,s:r.s+.6,t:0,d:.4});log10('wall',{who:r.name})}}} // the cliff walls
 r.y=Math.min(RACE10.yMax,r.y+r.vy*dt);
 // the ground: shield held too long and you hit it
 if(r.y<RACE10.yMin){if(falls&&r.sh>.3&&S.count<=0){r.y=RACE10.yMin+.05;r.vy=1.2;r.pv--;r.stun=.9;r.wob=1.4;r.v*=.4;r.shieldOn=r.bot?false:r.shieldOn;S.fx.push({kind:'hit',x:r.x,y:r.y,s:r.s+.5,t:0,d:.5});log10('ground',{who:r.name,pv:r.pv});if(!r.bot)snd10(.2,300,.5);if(r.pv<=0)downed10(r,'ground')}else{r.y=RACE10.yMin;r.vy=Math.max(0,r.vy)}}
 if(S.count>0)return;
 // speed: base, boosted on the wind ribbons, slowed by hits; the bots are pulled a little toward you to keep it a race
 let want=(r.bot?r.p.base:12.2)+(r.boost>0?5:0)+clamp(-P.sl*16,-2.5,3.5)-r.sh*1.5; // downhill you gain speed, uphill you lose it
 if(r.bot&&!r.fin){const gap=me10().s-r.s;want+=clamp(gap*.018,-1.1,1.5)}if(r.fin)want=7;
 r.v+=(want-r.v)*Math.min(1,dt*(r.v<want?1.6:2.4));const s0=r.s;r.s+=r.v*dt;
 if(!r.fin&&r.s>=S.len){r.fin=S.t;S.order.push(r.id);r.place=S.order.length;log10('finish',{who:r.name,place:r.place,t:+S.t.toFixed(1)});if(!r.bot){S.end={t:0,place:S.th.place?S.th.place():r.place};tone10(r.place===1?[880,1320,1760,2640]:[660,880],.1,.5,.12)}}
 // obstacles, each one hits a racer once
 for(const o of S.course.obs){if(o.hitBy[r.id]||o.off)continue;if(!(o.s>s0-.3&&o.s<=r.s+.3))continue;
  if(blocks10(o,r.x,r.y,0)){o.hitBy[r.id]=1;r.v*=.45;r.stun=.6;r.wob=1;r.vy+=o.kind==='bridge'?(r.y>o.y?1.5:-1.5):0;S.fx.push({kind:'hit',x:r.x,y:r.y,s:r.s+.5,t:0,d:.5});
   log10('obstacle',{who:r.name,what:o.kind});if(!r.bot)snd10(.18,500,.35)}}
 for(const b of S.course.ribbons){if(b['got'+r.id])continue;if(r.s>b.s&&r.s<b.s+b.len&&Math.hypot(r.x-b.x,r.y-b.y)<.55){b['got'+r.id]=1;r.boost=1.5;if(!r.bot){log10('boost');tone10([1320,1760],.05,.2,.06)}}}
 // the kick: the leg is out between 0.07 s and 0.22 s; it lands on a rival right beside you on that side
 if(r.kick){const K=r.kick;K.t+=dt;
  if(!K.landed&&K.t>.07&&K.t<.24){for(const o of S.racers){if(!opp10(r,o)||o.fin)continue;const dx=o.x-r.x;
   if(Math.abs(o.s-r.s)<1.25&&Math.sign(dx)===K.side&&Math.abs(dx)<1.15&&Math.abs(o.y-r.y)<.65){K.landed=true;r.kicks++;
    o.vx+=K.side*4.2;o.v=Math.max(4,o.v-4.5);o.stun=.9;o.wob=1.2;S.fx.push({kind:'kick',x:(r.x+o.x)/2,y:(r.y+o.y)/2,s:(r.s+o.s)/2,t:0,d:.45});
    log10('kicked',{by:r.name,who:o.name});if(!r.bot||!o.bot)snd10(.12,260,.5);break}}}
  if(K.t>.34)r.kick=null}
}
// a bot looks 18 m ahead, scores a grid of target points (obstacles, wind ribbons, rivals it wants to kick), picks the best
function think10(r,dt){
 const S=R10;r.think-=dt;
 if(r.think<=0){r.think=.12+Math.random()*.08;const lim=limit10(r.s+8),ahead=S.course.obs.filter(o=>!o.off&&o.s>r.s+.5&&o.s<r.s+18),rib=S.course.ribbons.filter(b=>b.s>r.s&&b.s<r.s+20&&!b['got'+r.id]);
  let best=-1e9,bx=r.x,by=r.y;
  for(let cx=-lim+.25;cx<=lim-.25;cx+=.42)for(const cy of [-.85,-.35,.15,.65,1.1]){
   let sc=-Math.hypot(cx-r.x,cy-r.y)*.6;
   for(const o of ahead){const near=1-(o.s-r.s)/18;if(blocks10(o,cx,cy,.45))sc-=6*(.4+near)}
   if(S.th.avoid)sc-=S.th.avoid(r,cx,cy);
   for(const b of rib)sc+=r.p.line*1.4*Math.max(0,1-Math.hypot(cx-b.x,cy-b.y)/1.4);
   for(const o of S.racers){if(!opp10(r,o)||o.fin)continue;const ds=o.s-r.s;if(Math.abs(ds)<6){const d=Math.hypot(cx-o.x,cy-o.y);sc+=r.p.aggr*(o.bot?.6:1.2)*Math.max(0,1-Math.abs(d-.8)/1.2)*(1-Math.abs(ds)/6)}}
   if(sc>best){best=sc;bx=cx;by=cy}}
  r.tx=bx+(Math.random()-.5)*.15;r.ty=by}
 for(const o of S.racers){if(!opp10(r,o)||o.fin)continue;const dx=o.x-r.x;if(Math.abs(o.s-r.s)<1.1&&Math.abs(dx)<1.05&&Math.abs(o.y-r.y)<.6&&Math.random()<r.p.aggr*dt*3.2){kick10(r,Math.sign(dx)||1);break}}
 if(S.th.botAttack)S.th.botAttack(r,dt);
 // shooting: it shoulders the crossbow for 0.5 s before firing (the warning), then fires at the same rival
 else if(r.aim){r.aim.t+=dt;const T=S.racers[r.aim.who];if(r.aim.t>=.5){shoot10(r,T.fin||T.down>0?null:T);r.aim=null}}
 else if(S.count<=0&&r.down<=0&&r.ammo>0&&r.rel<=0&&r.gcd<=0&&r.sh<.2){const T=target10(r);if(T&&T.s-r.s>2.5&&Math.random()<r.p.aggr*dt*(T.bot?.35:.32)){r.aim={t:0,who:T.id};if(!T.bot)log10('aimed',{by:r.name})}}
 // shielding: when someone is aiming at it, it may pull its kite down — briefly, it hates falling
 const threat=S.racers.some(o=>o.aim&&o.aim.who===r.id&&o.aim.t>.25);
 if(threat&&!r.shieldOn&&Math.random()<r.p.line*.6*dt*8){r.shieldOn=true;r.shUntil=S.t+.55}
 if(r.shieldOn&&(S.t>(r.shUntil||0)||r.y<RACE10.yMin+.25))r.shieldOn=false;
}

// ---------- drawing ----------
function cam10(){const m=me10(),C=R10.cam||(R10.cam={s:m.s-RACE10.camBack,x:m.x*.6,y:m.y*.5+1.05});C.s=m.s-RACE10.camBack;C.p=prof10(C.s);C.x+=(m.x*.6-C.x)*.12;C.y+=(m.y*.5+1.05-C.y)*.12;return C}
function F10(){return (w>=h?f:Math.max(f,w*1.3))*.55}
function HZ10(){return h*(w>=h?.4:.33)}
function P10(X,Y,S){const C=R10.cam,dz=S-C.s;if(dz<.35)return null;const k=F10()/dz,p=prof10(S),q=C.p;
 const lx=X+p.c-q.c-dz*q.h,ly=Y+p.e-q.e-dz*q.sl; // relative to the camera looking along the course where it stands
 return [w/2+(lx-C.x)*k,HZ10()-(ly-C.y)*k,k]}
function draw10(){
 const C=cam10(),S=R10;c.fillStyle='white';c.fillRect(0,0,w,h);c.lineJoin=c.lineCap='round';
 (S.th.backdrop||mountains10)(C);
 ground10(C);
 // everything in the world, far to near
 const items=[];
 for(const p of S.course.props)if(p.s>C.s+.5&&p.s<C.s+RACE10.view)items.push({s:p.s,d:()=>(S.th.prop&&S.th.prop(p))||prop10(p)});
 for(const o of S.course.obs)if(!o.off&&o.s>C.s+.5&&o.s<C.s+RACE10.view)items.push({s:o.s,d:()=>(S.th.obs&&S.th.obs(o))||obs10(o)});
 for(const b of S.course.ribbons)if(b.s+b.len>C.s+.5&&b.s<C.s+RACE10.view)items.push({s:Math.max(b.s,C.s+1),d:()=>ribbon10(b)});
 for(const r of S.racers)if(r.s>C.s+.5&&r.s<C.s+RACE10.view)items.push({s:r.s,d:()=>(S.th.drawRacer||racer10)(r)});
 for(const f2 of S.fx)items.push({s:f2.s,d:()=>fx10(f2)});
 for(const b of S.bullets)items.push({s:b.s,d:()=>bullet10(b)});
 for(const d of S.drops)items.push({s:d.s,d:()=>drop10(d)});
 if(S.th.items)S.th.items(items,C);
 if(S.len+6>C.s&&S.len+6<C.s+120)items.push({s:S.len+6,d:()=>(S.th.finish||fort10)(S.len+6)});
 items.sort((a,b)=>b.s-a.s).forEach(it=>it.d());
 // countdown and results
 c.save();c.textAlign='center';c.fillStyle='#111';
 if(S.count>0||S.t<3.5){const n=Math.ceil(S.count),txt=S.count>0?String(n):'Partez !';c.globalAlpha=S.count>0?1:clamp(1-(S.t-2.8)/.7,0,1);c.font=`italic bold ${clamp(w*.08,40,96)}px Georgia`;c.fillText(txt,w/2,h*.33)}
 if(S.end){const v=Math.min(1,S.end.t/.5);c.globalAlpha=v;c.fillStyle='white';c.fillRect(0,h*.36,w,h*.17);c.fillStyle='#121212';c.font=`italic bold ${clamp(w*.05,22,50)}px Georgia`;
  c.fillText(S.th.endText(S.end.place),w/2,h*.46)}
 c.restore();
 // a rival behind you aiming its crossbow: a mark at the bottom edge on its side (the mirror shows it too)
 const m=me10();for(const o of S.racers){if(o.aim&&o.aim.who===0&&o.s<m.s+.5&&Math.sin(S.t*24)>-.2){const sx=clamp(w/2+(o.x-m.x)*w*.18,w*.1,w*.9);c.save();c.fillStyle='#9b0f1b';c.textAlign='center';c.font=`bold ${clamp(w*.03,18,30)}px Georgia`;c.fillText('!',sx,h*.86);
  c.font=`italic ${clamp(w*.012,10,14)}px Georgia`;c.fillText(o.name+' vise derrière toi',sx,h*.89);c.restore()}}
 if(m.sh>.05&&m.down<=0){c.save();c.fillStyle='#9b0f1b';c.font=`italic ${clamp(w*.013,11,15)}px Georgia`;c.textAlign='center';c.fillText(S.th.shieldText?S.th.shieldText(m):m.y<-.5?'Relève le cerf-volant !':'Bouclier dans le dos · tu tombes',w/2,h*.84);c.restore()}
 if(S.th.overlay)S.th.overlay();
 mirror10();
 // standings, top left under the title
 c.save();c.font=`${clamp(w*.012,10,13)}px monospace`;c.fillStyle='#333';const ord=[...S.racers].sort((a,b)=>(a.fin??1e9)-(b.fin??1e9)||b.s-a.s);
 ord.forEach((r,i)=>{c.fillText((i+1)+'. '+r.name+(r.bot?'':' ◂'),w*.05,h*.13+i*16)});c.restore();
}
// the ground in 5 m strips, far to near: the highway, the gorge river, the lake, the terraced fields, the fort's paving
function ground10(C){
 const g=RACE10.ground,S0=Math.floor(C.s/5)*5;c.save();c.lineWidth=1;
 for(let i=18;i>=0;i--){const s1=S0+i*5,s2=s1+5,q=R10.course.sec(s1+2.5),k=R10.th.groundOf?R10.th.groundOf(q.kind):q.kind,lim=limit10(s1),fade=clamp(1.15-i/18,0,1);
  const a=P10(-9,g,Math.max(s1,C.s+1.4)),b=P10(9,g,Math.max(s1,C.s+1.4)),a2=P10(-9,g,s2),b2=P10(9,g,s2);if(!a||!a2)continue;
  const quad=(x1,x2,fill)=>{const A=P10(x1,g,Math.max(s1,C.s+1.4)),B=P10(x2,g,Math.max(s1,C.s+1.4)),B2=P10(x2,g,s2),A2=P10(x1,g,s2);c.fillStyle=fill;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(B2[0],B2[1]);c.lineTo(A2[0],A2[1]);c.closePath();c.fill()};
  const at=(X,ds)=>P10(X,g,Math.max(s1+ds,C.s+1.4));if(s2<C.s+1.5)continue;
  c.globalAlpha=fade;
  if(k==='kkh'||k==='fort'){quad(-9,9,'#fafafa');quad(-1.7,1.7,k==='fort'?'#f0f0f0':'#ececec');c.strokeStyle='#666';
   for(const X of [-1.7,1.7]){const p1=at(X,0),p2=P10(X,g,s2);line([[p1[0],p1[1]],[p2[0],p2[1]]])}
   if(k==='kkh'&&i%2===0){const p1=at(0,.5),p2=at(0,2.8);c.strokeStyle='#888';c.lineWidth=2;line([[p1[0],p1[1]],[p2[0],p2[1]]]);c.lineWidth=1}
   if(k==='fort'){c.strokeStyle='#c2c2c2';for(let j=-3;j<=3;j++){const p1=at(j*.5,0),p2=P10(j*.5,g,s2);line([[p1[0],p1[1]],[p2[0],p2[1]]])}const p1=at(-1.7,0),p2=at(1.7,0);line([[p1[0],p1[1]],[p2[0],p2[1]]])}
   c.fillStyle='#9a9a9a';for(let j=0;j<6;j++){const u=((j*.37+s1*.11)%1),side=j%2?1:-1,p=at(side*(2+u*5),u*5);if(p)c.fillRect(p[0],p[1],2,1.5)}} // gravel on the shoulders
  else if(k==='lake'){quad(-9,9,'#f6f6f6');c.strokeStyle='#9c9c9c';for(let j=0;j<7;j++){const X=-6+((j*2.3+s1*.53)%12),p=at(X,(j*.7)%5);if(!p)continue;const L=p[2]*.6;c.beginPath();c.moveTo(p[0]-L,p[1]);c.quadraticCurveTo(p[0]-L/2,p[1]-L*.12,p[0],p[1]);c.quadraticCurveTo(p[0]+L/2,p[1]+L*.12,p[0]+L,p[1]);c.stroke()}}
  else if(k==='gorge'){quad(-9,9,'#f2f2f2');quad(-.6,.6,'#fcfcfc');c.strokeStyle='#9a9a9a';for(let j=0;j<3;j++){const p=at(-.4+j*.4,j*1.6);if(p){const L=p[2]*.25;line([[p[0]-L,p[1]],[p[0],p[1]-L*.15],[p[0]+L,p[1]]])}} // the river at the bottom of the gorge
   c.fillStyle='#7a7a7a';for(let j=0;j<8;j++){const u=((j*.61+s1*.07)%1),side=j%2?1:-1,p=at(side*(.8+u*(lim-.4)),u*5);if(p){c.beginPath();c.arc(p[0],p[1],Math.max(1,p[2]*.03),0,7);c.fill()}}} // scree
  else if(k==='sand'){quad(-9,9,'#fbfbfb');c.strokeStyle='#b0b0b0';for(let j=0;j<5;j++){const X=-7+((j*3.1+s1*.29)%14),p=at(X,(j*1.1)%5);if(!p)continue;const L=p[2]*.9;c.beginPath();c.moveTo(p[0]-L,p[1]);c.quadraticCurveTo(p[0],p[1]-L*.16,p[0]+L,p[1]);c.stroke()}}
  else if(k==='terraces'){quad(-9,9,'#f8f8f8');c.strokeStyle='#a2a2a2';for(const side of [-1,1])for(let j=0;j<3;j++){const p1=at(side*(.6+j*.9),0),p2=P10(side*(.9+j*.9),g,s2);line([[p1[0],p1[1]],[p2[0],p2[1]]])}
   c.fillStyle='#8a8a8a';for(let j=0;j<5;j++){const u=((j*.43+s1*.17)%1),p=at((u-.5)*3,u*5);if(p)c.fillRect(p[0],p[1],1.6,1.6)}}
 }
 c.restore();
}
function mountains10(C){
 // the Karakoram on the horizon: snowy peaks in ink, a little parallax as you move sideways
 const hz=HZ10(),ox=-C.x*18-(C.p?C.p.h:0)*w*1.1;c.save();c.lineWidth=1.2;
 const peaks=[[.06,.2],[.16,.33],[.27,.22],[.38,.42],[.47,.3],[.56,.5],[.65,.3],[.75,.38],[.86,.24],[.95,.31]];
 c.fillStyle='white';c.strokeStyle='#8d8d8d';c.beginPath();c.moveTo(-20,hz);for(const [u,hh] of peaks){c.lineTo(u*w+ox,hz-hh*h*.42)}c.lineTo(w+20,hz);c.closePath();c.fill();c.stroke();
 c.strokeStyle='#b0b0b0';c.lineWidth=1;for(const [u,hh] of peaks){const px=u*w+ox,py=hz-hh*h*.42;for(let j=1;j<4;j++)line([[px-j*7,py+j*9],[px-j*3,py+j*12]]);line([[px-14,py+16],[px,py+10],[px+12,py+18]])}
 c.strokeStyle='#cfcfcf';c.beginPath();c.moveTo(-20,hz);for(let i=0;i<=12;i++){const u=i/12;c.lineTo(u*w+ox*.5,hz-(.06+.05*Math.sin(i*1.7))*h*.4)}c.stroke();
 c.strokeStyle='#999';line([[0,hz],[w,hz]]);c.restore();
}
function prop10(p){
 const lim=limit10(p.s),X=p.side*(lim+.9+p.v*1.5),g=RACE10.ground,b=P10(X,g,p.s);if(!b)return;const k=b[2];if(b[0]<-200||b[0]>w+200)return;
 c.save();c.strokeStyle='#2a2a2a';c.fillStyle='white';c.lineWidth=Math.max(.8,k*.012);
 if(p.kind==='gorge'){const Xw=p.side*(lim+.55),h1=3.2+p.v*1.8,A=P10(Xw,g,p.s),B=P10(Xw,g+h1,p.s),C2=P10(Xw,g+3.2+((p.v*7.3)%1)*1.8,p.s+7.4),D=P10(Xw,g,p.s+7.4);
  if(A&&B&&C2&&D){c.fillStyle='#f4f4f4';c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C2[0],C2[1]);c.lineTo(D[0],D[1]);c.closePath();c.fill();c.strokeStyle='#5a5a5a';line([[B[0],B[1]],[C2[0],C2[1]]]);
   c.strokeStyle='#a8a8a8';c.lineWidth=1;for(let i=0;i<4;i++){const u=(i+.5)/4;line([[A[0]+(D[0]-A[0])*u,A[1]+(D[1]-A[1])*u],[B[0]+(C2[0]-B[0])*u,B[1]+(C2[1]-B[1])*u+(i%2)*k*.2]])}}}
 else if(p.kind==='terraces'){c.strokeStyle='#7d7d7d';for(let i=0;i<4;i++){const Xs=X+p.side*i*.9,a=P10(Xs,g+.45*i,p.s),a2=P10(Xs,g+.45*i,p.s+7.4),u=P10(Xs,g+.45*(i+1),p.s),u2=P10(Xs,g+.45*(i+1),p.s+7.4);
   if(a&&a2&&u&&u2){c.fillStyle=i%2?'#f6f6f6':'#fdfdfd';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(u[0],u[1]);c.lineTo(u2[0],u2[1]);c.lineTo(a2[0],a2[1]);c.closePath();c.fill();line([[u[0],u[1]],[u2[0],u2[1]]]);c.strokeStyle='#bdbdbd';line([[a[0],a[1]],[u[0],u[1]]]);c.strokeStyle='#7d7d7d'}}
  if(p.v>.35){const tr=P10(X,g+1.05,p.s);if(tr){c.strokeStyle='#2a2a2a';line([[b[0],b[1]],[tr[0],tr[1]]]);c.fillStyle='white';for(let i=0;i<5;i++){c.beginPath();c.arc(tr[0]+Math.cos(i*1.3)*k*.18,tr[1]+Math.sin(i*1.3)*k*.1-k*.06,k*.12,0,7);c.fill();c.stroke()}
   c.fillStyle='#2a2a2a';for(let i=0;i<4;i++)c.fillRect(tr[0]+Math.cos(i*2)*k*.16,tr[1]+Math.sin(i*2)*k*.08,2,2)}}} // apricot trees in blossom
 else if(p.kind==='lake'){c.strokeStyle='#a5a5a5';const a=P10(X,g,p.s),a2=P10(X+p.side*2,g,p.s);if(a&&a2)line([[a[0],a[1]],[a2[0],a2[1]]]);if(p.v>.75){const m=P10(X+p.side*1.2,g+1.6,p.s);if(m){c.strokeStyle='#666';line([[b[0],b[1]],[m[0],m[1]],[b[0]+p.side*k*2,b[1]]]);c.strokeStyle='#bbb';line([[b[0],b[1]],[m[0],2*b[1]-m[1]],[b[0]+p.side*k*2,b[1]]])}}} // mountains and their reflection
 else if(p.kind==='kkh'){const t=P10(X,g+.5,p.s);if(t){line([[b[0],b[1]],[t[0],t[1]]]);c.fillStyle='white';c.fillRect(t[0]-k*.04,t[1],k*.08,k*.12);c.strokeRect(t[0]-k*.04,t[1],k*.08,k*.12)}
  {const Xw=X+p.side*.9,A=P10(Xw,g,p.s),B=P10(Xw+p.side*.6,g+1.6+p.v*2.2,p.s),C2=P10(Xw+p.side*.6,g+1.6+((p.v*5.1)%1)*2.2,p.s+7.4),D=P10(Xw,g,p.s+7.4);
   if(A&&B&&C2&&D){c.fillStyle='#f6f6f6';c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C2[0],C2[1]);c.lineTo(D[0],D[1]);c.closePath();c.fill();c.strokeStyle='#555';line([[B[0],B[1]],[C2[0],C2[1]]]);c.strokeStyle='#b5b5b5';for(let i=1;i<3;i++){const u=i/3;line([[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u],[D[0]+(C2[0]-D[0])*u,D[1]+(C2[1]-D[1])*u]])}}}} // road posts and rock walls
 else if(p.kind==='fort'){const t=P10(X,g+.7+p.v*.6,p.s);if(t){c.fillStyle='white';c.fillRect(Math.min(b[0],t[0]+p.side*k*.8),t[1],k*.8,b[1]-t[1]);c.strokeRect(Math.min(b[0],t[0]+p.side*k*.8),t[1],k*.8,b[1]-t[1]);c.fillStyle='#2a2a2a';c.fillRect(Math.min(b[0],t[0]+p.side*k*.8)+k*.3,t[1]+k*.2,k*.12,k*.18)}} // stone houses of Karimabad
 c.restore()}
function obs10(o){
 const p=P10(o.x,o.kind==='truck'||o.kind==='boat'?RACE10.ground:o.y,o.s);if(!p)return;const [a,b,k]=p;c.save();c.strokeStyle='#161616';c.fillStyle='white';c.lineWidth=Math.max(1,k*.022);
 if(o.kind==='rock'){const r=o.r*k;c.beginPath();for(let i=0;i<7;i++){const q=i/7*6.283,rr=r*(.8+.25*Math.sin(i*2.7+o.s));c.lineTo(a+Math.cos(q)*rr,b+Math.sin(q)*rr*.85)}c.closePath();c.fill();c.stroke();
  c.strokeStyle='#888';line([[a-r*.4,b-r*.1],[a+r*.2,b-r*.4]]);line([[a-r*.1,b+r*.3],[a+r*.4,b+r*.1]])}
 else if(o.kind==='truck')truck10(a,b,k,o);
 else if(o.kind==='boat'){c.beginPath();c.moveTo(a-k*.7,b);c.quadraticCurveTo(a,b+k*.35,a+k*.7,b);c.closePath();c.fill();c.stroke();line([[a,b],[a,b-k*.8]]);c.beginPath();c.moveTo(a,b-k*.8);c.lineTo(a+k*.45,b-k*.15);c.lineTo(a,b-k*.12);c.closePath();c.fill();c.stroke()}
 else if(o.kind==='bridge'){const L=P10(-limit10(o.s)-.6,o.y,o.s),R=P10(limit10(o.s)+.6,o.y,o.s);if(L&&R){c.lineWidth=Math.max(1.5,k*.03);line([[L[0],L[1]],[R[0],R[1]]]);line([[L[0],L[1]+k*.12],[R[0],R[1]+k*.12]]);
  c.lineWidth=1;for(let i=0;i<=24;i++){const u=i/24,px=L[0]+(R[0]-L[0])*u;line([[px,L[1]],[px+k*.03,L[1]+k*.12]])} // the planks of a Hunza suspension bridge
  c.lineWidth=Math.max(1,k*.015);const sag=k*.5;c.beginPath();c.moveTo(L[0],L[1]-k*.9);c.quadraticCurveTo((L[0]+R[0])/2,L[1]-k*.9+sag,R[0],R[1]-k*.9);c.stroke();
  for(let i=1;i<12;i++){const u=i/12,px=L[0]+(R[0]-L[0])*u,cy=L[1]-k*.9+sag*4*u*(1-u)*.5;line([[px,cy],[px,L[1]]])}}}
 else if(o.kind==='string'){const A=P10(o.x,o.y,o.s),B=P10(o.x2,o.y2,o.s);if(A&&B){c.strokeStyle='#222';c.lineWidth=Math.max(1,k*.01);line([[A[0],A[1]],[B[0],B[1]]]);
  const m=P10((o.x+o.x2)/2+.3,(o.y+o.y2)/2+.9,o.s+1.5);if(m){kite10(m[0],m[1],m[2]/75*.6,(o.s*7|0)%4,0);c.strokeStyle='#555';line([[m[0],m[1]+m[2]*.1],[(A[0]+B[0])/2,(A[1]+B[1])/2]])}}} // a loose festival kite and its string across the course
 c.restore()}
// a Pakistani truck from behind: the tall carved crest over the cab, panels of truck art, chains hanging off the bumper
function truck10(a,b,k,o){
 const W=k*1.5,H=k*1.15,x0=a-W/2,y0=b-H;c.fillStyle='white';c.fillRect(x0,y0,W,H);c.strokeRect(x0,y0,W,H);
 c.beginPath();c.moveTo(x0+W*.1,y0);c.lineTo(x0+W*.2,y0-H*.35);c.quadraticCurveTo(a,y0-H*.6,x0+W*.8,y0-H*.35);c.lineTo(x0+W*.9,y0);c.closePath();c.fill();c.stroke(); // the crest
 c.lineWidth=Math.max(.7,k*.01);for(let i=1;i<4;i++){c.beginPath();c.arc(a,y0-H*.12,H*.08*i,Math.PI,0);c.stroke()}
 for(let r=0;r<3;r++)for(let i=0;i<5;i++){const cx=x0+W*(.12+i*.19),cy=y0+H*(.18+r*.27);if(r===1){c.beginPath();for(let j=0;j<8;j++){const q=j/8*6.283;c.lineTo(cx+Math.cos(q)*k*.07*(j%2?1:.5),cy+Math.sin(q)*k*.07*(j%2?1:.5))}c.closePath();c.stroke()}
  else{c.beginPath();c.moveTo(cx-k*.07,cy+k*.04);c.lineTo(cx,cy-k*.05);c.lineTo(cx+k*.07,cy+k*.04);c.stroke()}} // stars and chevrons
 c.fillStyle='#161616';c.fillRect(x0+W*.08,y0+H*.78,W*.84,H*.06);
 for(let i=0;i<9;i++){const cx=x0+W*(.1+i*.1),sw=Math.sin(R10.t*6+i)*k*.02;line([[cx,b],[cx+sw,b+k*.18]]);c.beginPath();c.arc(cx+sw,b+k*.2,k*.025,0,7);c.fill()} // the jingling chains
 c.fillStyle='#161616';c.beginPath();c.arc(x0+W*.18,b,k*.12,0,7);c.fill();c.beginPath();c.arc(x0+W*.82,b,k*.12,0,7);c.fill()}
function ribbon10(b){
 c.save();c.strokeStyle='rgba(30,30,30,.55)';c.lineWidth=1.3;for(let j=0;j<3;j++){const pts=[];for(let i=0;i<=10;i++){const sS=b.s+b.len*i/10,p=P10(b.x+Math.sin(sS*.8+j)*.18,b.y+(j-1)*.14,sS);if(p)pts.push([p[0],p[1]])}if(pts.length>1)line(pts)}c.restore()} // wind ribbons: fly through for a burst
// the rear-view mirror, top centre: what is behind you — rivals, their aim, the bolts on their way
function mirror10(){
 const m=me10(),S=R10,W=clamp(w*.24,160,300),H=W*.36,x0=w/2-W/2,y0=w<600?Math.max(118,h*.14):Math.max(64,h*.11),cx=w/2,hz=y0+H*.4;
 c.save();c.strokeStyle='#151515';c.lineWidth=2;line([[cx,0],[cx,y0]]);
 c.beginPath();c.roundRect(x0,y0,W,H,H*.45);c.fillStyle='white';c.fill();c.lineWidth=3;c.stroke();c.save();c.clip();
 c.strokeStyle='#bbb';c.lineWidth=1;line([[x0,hz],[x0+W,hz]]);for(let i=1;i<5;i++){const yy=hz+i*i*H*.04;line([[x0,yy],[x0+W,yy]])}
 const view=[];for(const o of S.racers){const ds=m.s-o.s;if(o!==m&&ds>-.3&&ds<38)view.push({o,ds})}view.sort((a,b)=>b.ds-a.ds);
 for(const {o,ds} of view){const k=H*1.1/(ds+1.8),px=cx+(o.x-m.x)*k*.9,py=y0+H*.86-(o.y-m.y)*k*.35-(1-1/(1+ds*.15))*H*.3;
  c.save();c.translate(px,py);c.scale(k/95,k/95);c.translate(0,-30);if(S.th.mirrorIcon)S.th.mirrorIcon(o);else{kite10(0,-60,1,o.kite,o.v);c.strokeStyle='#151515';c.lineWidth=2.4;c.fillStyle='white';
  line([[-7,-34],[-5,-18]]);line([[7,-34],[5,-18]]);c.beginPath();c.arc(0,-14,6.2,0,7);c.fill();c.stroke();line([[0,-8],[0,10]]);line([[0,10],[-5,30]]);line([[0,10],[5,30]]);
  c.beginPath();c.moveTo(-15,2);c.quadraticCurveTo(0,8,15,2);c.stroke()}c.restore();
  if(o.aim&&o.aim.who===0){c.fillStyle='#9b0f1b';c.font=`bold ${Math.round(clamp(k*.5,12,22))}px Georgia`;c.textAlign='center';c.fillText('!',px+k*.45,py-k*.7)}}
 for(const b of S.bullets){const ds=m.s-b.s;if(b.own===0||ds<0||ds>38)continue;const k=H*1.1/(ds+1.8);c.fillStyle='#111';c.beginPath();c.arc(cx+(b.x-m.x)*k*.9,y0+H*.6-(b.y-m.y)*k*.35,Math.max(1.5,k*.05),0,7);c.fill()}
 if(S.th.mirrorCover&&m.sh>.3){c.globalAlpha=Math.min(1,m.sh);c.fillStyle='#1a1a1a';c.fillRect(x0,y0,W,H);c.fillStyle='#777';c.font=`italic ${clamp(W*.07,10,14)}px Georgia`;c.textAlign='center';c.fillText('burnous',cx,y0+H*.58);c.globalAlpha=1}
 c.restore();c.fillStyle='#555';c.font=`italic ${clamp(W*.055,9,12)}px Georgia`;c.textAlign='center';c.fillText('rétroviseur',cx,y0+H+12);c.restore()}
function bullet10(b){const A=P10(b.x,b.y,b.s),B=P10(b.x-b.vx*.02,b.y-b.vy*.02,b.s-.9);if(!A||!B)return;const lw=clamp(A[2]*.02,1.2,4);c.save();c.strokeStyle='white';c.lineWidth=lw+2.5;line([[A[0],A[1]],[B[0],B[1]]]);
 c.strokeStyle='#111';c.lineWidth=lw;line([[A[0],A[1]],[B[0],B[1]]]);const ang=Math.atan2(A[1]-B[1],A[0]-B[0]),hl=lw*3.2;c.fillStyle='#111';c.beginPath();c.moveTo(A[0]+Math.cos(ang)*hl*.6,A[1]+Math.sin(ang)*hl*.6);c.lineTo(A[0]+Math.cos(ang+2.5)*hl,A[1]+Math.sin(ang+2.5)*hl);c.lineTo(A[0]+Math.cos(ang-2.5)*hl,A[1]+Math.sin(ang-2.5)*hl);c.closePath();c.fill();
 for(const d of [-1,1])line([[B[0],B[1]],[B[0]+Math.cos(ang+d*2.6)*hl,B[1]+Math.sin(ang+d*2.6)*hl]]);c.restore()} // a crossbow bolt: iron head, shaft, fletching
function drop10(d){const p=P10(d.x,d.y,d.s);if(!p)return;c.save();c.globalAlpha=Math.min(1,(d.d-d.t)/.3);c.fillStyle='#9b0f1b';c.beginPath();c.ellipse(p[0],p[1],Math.max(1.2,p[2]*d.r),Math.max(1.6,p[2]*d.r*1.5),0,0,7);c.fill();c.restore()} // red blood, the one colour
function fx10(f2){const p=P10(f2.x,f2.y,f2.s);if(!p)return;const [a,b]=p,k=Math.min(p[2],F10()/2.4),u=f2.t/f2.d;c.save();c.globalAlpha=1-u;c.strokeStyle='#111';c.lineWidth=2;
 for(let i=0;i<9;i++){const q=i*.698,r0=k*(.1+u*.35),r1=r0+k*.18;line([[a+Math.cos(q)*r0,b+Math.sin(q)*r0],[a+Math.cos(q)*r1,b+Math.sin(q)*r1]])}
 if(f2.kind==='block'){c.fillStyle='#111';c.font=`italic bold ${Math.round(k*.22)}px Georgia`;c.textAlign='center';c.fillText('tac',a,b-k*.3)}
 if(f2.kind==='kick'){c.fillStyle='#111';c.font=`italic bold ${Math.round(k*.3)}px Georgia`;c.textAlign='center';c.fillText('Paf !',a,b-k*.5-u*k*.3)}c.restore()}
function fort10(S){const p=P10(0,RACE10.ground,S);if(!p)return;const [a,b,k]=p;c.save();c.strokeStyle='#1b1b1b';c.fillStyle='white';c.lineWidth=Math.max(1,k*.02);
 // Baltit Fort: stacked whitewashed blocks with a wooden lookout on top, the finish banner across the course
 const blocks=[[-3.4,-1.2,0,2.6],[-1.4,1.4,0,3.4],[1.2,3.2,0,2.2],[-.9,.9,3.4,4.4]];for(const [x0,x1,y0,y1] of blocks){const A=P10(x0,RACE10.ground+y0,S+3),B=P10(x1,RACE10.ground+y1,S+3);c.fillRect(A[0],B[1],B[0]-A[0],A[1]-B[1]);c.strokeRect(A[0],B[1],B[0]-A[0],A[1]-B[1])}
 c.fillStyle='#1b1b1b';for(let i=0;i<6;i++){const W2=P10(-1.1+i*.45,RACE10.ground+2.2,S+3);c.fillRect(W2[0],W2[1],k*.12,k*.2)}
 const L=P10(-2.3,1.5,S),R=P10(2.3,1.5,S),L0=P10(-2.3,RACE10.ground,S),R0=P10(2.3,RACE10.ground,S);c.lineWidth=Math.max(1.5,k*.03);line([[L0[0],L0[1]],[L[0],L[1]]]);line([[R0[0],R0[1]],[R[0],R[1]]]);
 c.fillStyle='white';c.fillRect(L[0],L[1]-k*.35,R[0]-L[0],k*.35);c.strokeRect(L[0],L[1]-k*.35,R[0]-L[0],k*.35);
 for(let i=0;i<12;i++){if(i%2){c.fillStyle='#1b1b1b';c.fillRect(L[0]+(R[0]-L[0])*i/12,L[1]-k*.35,(R[0]-L[0])/12,k*.12)}}
 c.fillStyle='#111';c.textAlign='center';c.font=`bold ${Math.round(k*.17)}px Georgia`;c.fillText('BALTIT · ARRIVÉE',(L[0]+R[0])/2,L[1]-k*.06);c.restore()}
// a racer from behind: the paper kite held over the head on its bridle, arms up, legs hanging — one shoots out to the side to kick
function racer10(r){
 const p=P10(r.x,r.y,r.s);if(!p)return;const [a,b,k0]=p,dz=r.s-R10.cam.s,k=Math.min(k0,F10()/2.4),sc=k/50,K=r.kick,kick=K?Math.sin(Math.min(1,K.t/.3)*Math.PI):0,side=K?K.side:0,wob=r.wob>0?Math.sin(R10.t*28)*r.wob*.3:0;
 const sh=r.sh,back=sh>.5,ky=back?-14:-62+sh*60,ks=back?1.55:1,aiming=(r.aim&&r.aim.t>.05)||r.flash>0,hy=back?-24:-34;
 c.save();if(dz<2.6)c.globalAlpha=clamp((dz-.9)/1.7,.15,1);c.translate(a,b);c.scale(sc,sc);c.rotate(clamp(r.vx*.07,-.3,.3)+wob-side*kick*.25+(r.down>0?R10.t*5:0));c.strokeStyle='#151515';c.fillStyle='white';c.lineWidth=2.4;
 if(!back){kite10(0,ky,ks,r.kite,r.v);c.lineWidth=1;c.strokeStyle='#444';line([[-14,ky+8],[-7,hy]]);line([[14,ky+8],[7,hy]]);c.strokeStyle='#151515';c.lineWidth=2.4} // overhead it lifts you
 line([[-7,hy],[-5,-18]]);line([[7,hy],[5,-18]]);
 c.beginPath();c.arc(0,-14,6.2,0,7);c.fill();c.stroke();if(!r.bot){c.fillStyle='#151515';c.fillRect(-6,-16,12,2.6)} // your headband
 line([[0,-8],[0,10]]);line([[-6,-3],[0,-6],[6,-3]]);
 // the repeating crossbow slung at the belly: strap over the shoulder, the bow across, the magazine box on the stock
 c.lineWidth=1;c.strokeStyle='#555';line([[-6,-6],[2,2]]);c.strokeStyle='#151515';c.lineWidth=2;
 const pull=aiming?2:0;c.beginPath();c.moveTo(-15,4);c.quadraticCurveTo(0,-1-pull,15,4);c.stroke();c.lineWidth=.9;line([[-15,4],[0,6+pull*1.5],[15,4]]);
 c.fillStyle='#151515';c.fillRect(-2.5,1,5,9);c.fillStyle='white';c.lineWidth=1.4;c.strokeRect(-4,-3,8,5);
 if(r.flash>0){c.strokeStyle='#151515';c.lineWidth=1.2;for(let i=0;i<4;i++){const q=-2.2+i*.5;line([[0,0],[Math.cos(q)*10,Math.sin(q)*10-2]])}}
 c.strokeStyle='#151515';c.fillStyle='white';c.lineWidth=2.4;
 if(r.pv<3&&r.down<=0){c.fillStyle='#9b0f1b';for(let i=0;i<3-r.pv;i++){c.beginPath();c.arc(-3+i*4,-2+i*3,1.6,0,7);c.fill()}c.fillStyle='white'} // blood on the shirt
 const sw=Math.sin(r.legs*2)*3;
 if(kick>.05){line([[0,10],[side*-4,22+sw*.3],[side*-3,32]]);line([[0,10],[side*16*kick,12],[side*34*kick,8]]);c.lineWidth=3;line([[side*30*kick,4],[side*37*kick,10]])}
 else{line([[0,10],[-5+sw,22],[-4+sw,33]]);line([[0,10],[5-sw,22],[4-sw,33]])}
 if(back){c.save();c.globalAlpha*=.94;kite10(0,ky,ks,r.kite,0);c.restore()} // swung onto the back: it hides you from the bolts coming from behind
 c.restore();
 if(r.bot&&k>30&&dz>2){c.save();c.font=`italic ${clamp(k*.16,9,14)}px Georgia`;c.fillStyle='#333';c.textAlign='center';c.fillText(r.name,a,b-k*1.3);c.restore()}
}
// the paper kite: a fighter kite (patang) — diamond sail, bamboo spine and bow, a short tail; each racer has its own pattern
function kite10(cx,cy,s,pat,v){
 c.save();c.translate(cx,cy);c.scale(s,s);c.lineWidth=2;c.strokeStyle='#151515';c.fillStyle='white';const fl=Math.sin(R10.t*9+pat)*(1+(v||0)*.08);
 c.beginPath();c.moveTo(0,-40);c.lineTo(-30,-8+fl*.6);c.lineTo(0,14);c.lineTo(30,-8-fl*.6);c.closePath();c.fill();c.stroke();
 c.save();c.clip();c.fillStyle='#161616';
 if(pat===0){c.beginPath();c.moveTo(0,-40);c.lineTo(-30,-8);c.lineTo(0,14);c.closePath();c.fill()} // half black: yours
 else if(pat===1){for(let i=0;i<4;i++)c.fillRect(-30,-36+i*13,60,5)}
 else if(pat===2){for(let i=0;i<9;i++){c.beginPath();c.arc(-16+(i%3)*16,-24+Math.floor(i/3)*14,3.5,0,7);c.fill()}}
 else{c.beginPath();c.moveTo(-30,0);c.lineTo(0,-22);c.lineTo(30,0);c.lineTo(30,8);c.lineTo(0,-14);c.lineTo(-30,8);c.closePath();c.fill()}
 c.restore();c.lineWidth=1.6;line([[0,-40],[0,14]]);c.beginPath();c.moveTo(-30,-8);c.quadraticCurveTo(0,-26,30,-8);c.stroke();
 c.lineWidth=1.2;const tail=[];for(let i=0;i<7;i++)tail.push([Math.sin(i*.9+R10.t*7+pat)*4,14+i*5]);line(tail);
 for(const i of [2,4,6]){const [tx2,ty2]=tail[i];c.beginPath();c.moveTo(tx2-4,ty2-2);c.lineTo(tx2+4,ty2+2);c.moveTo(tx2+4,ty2-2);c.lineTo(tx2-4,ty2+2);c.stroke()} // paper bows on the tail
 c.restore()}

// ---------- sound ----------
function tone10(fs,gap,dur,gain){if(typeof tones7==='function')tones7(fs,gap,dur,gain)}
function snd10(len,freq,gain){if(typeof snd7==='function')snd7(len,freq,gain)}

// mobile buttons: kicks, the crossbow, and the shield held down for as long as you press it
{const F=get('#fire10'),B=get('#shield10');if(F&&B){F.onpointerdown=e=>{e.preventDefault();if(R10&&round===R10.th.round&&mode==='play')(R10.th.fire||shoot10)(me10())};
 B.onpointerdown=e=>{e.preventDefault();if(R10&&round===R10.th.round){me10().shieldOn=true;B.setPointerCapture(e.pointerId)}};B.onpointerup=B.onpointercancel=B.onlostpointercapture=()=>{if(R10)me10().shieldOn=false}}}
{const L=get('#kick10L'),R=get('#kick10R');if(L&&R){L.onpointerdown=e=>{e.preventDefault();if(R10&&round===R10.th.round&&mode==='play')kick10(me10(),-1)};R.onpointerdown=e=>{e.preventDefault();if(R10&&round===R10.th.round&&mode==='play')kick10(me10(),1)}}}
