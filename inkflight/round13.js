// Round 13 « Ōnamazu » — Tokyo Bay. Everyone against one monster: ten Inkflight pilots, each the delegate of a country,
// fight an original kaiju drawn from Japanese folklore, Ōnamazu, the giant catfish whose thrashing makes the earth quake.
// Same engine as Round 12 (round12.js): the same pilots, the same rockets from the engine, the same input record.
// Like a council of nations: each delegate keeps his own score, but every 45 s the Conseil votes a resolution and the
// organ it names becomes the common target (bonus damage when everyone hits it).
// The monster eats one pilot at a time (its claw grabs, its jaws snap; hitting its throat makes it spit them out). Going
// close is deadly — its foul breath, the stink from under its arms, its teeth, its whiskers, the quake of its stamp — but
// rockets fired point-blank at the eyes, nostrils, throat or armpits do triple damage. A pilot in trouble sends an SOS;
// the braver he has been, the more pilots answer at once: together they raise a shield dome over him and carry him away
// from the monster's anger, as a gift for his fight. For now all the other delegates are bots.
const NAT13=[['Toi','Maroc'],['Aiko','Japon'],['Bilal','Pakistan'],['Giulia','Italie'],['Lucas','Brésil'],['Amara','Kenya'],['Priya','Inde'],['Noah','Canada'],['Ingrid','Norvège'],['Diego','Chili']];
const ORG13=[['eyes','Les yeux'],['throat','La gorge'],['pits','Les aisselles'],['nose','Les narines']];
let K13=null;
function startRound13(){
 round=13;roundSelect.value='13';R4=null;keys.clear();drag=null;
 const q=new URLSearchParams(location.search),seed=Number(q.get('seed'))||13;
 R12={kaiju:true,autoplay:q.has('r12auto'),t:0,seed,rng:rng10(seed),n:10,side:0,round:1,score:[0,0],first:1,players:[],bolts:[],smokes:[],blood:[],fx:[],feed:[],log:[],keys:new Set(),look:{dx:0,dy:0},touch:{},
  bell:{state:'home',x:0,y:-99,z:0},phase:'live',clock:Number(q.get('r13time'))||300,banner:{t:0,text:'Ōnamazu sort de la baie !'},over:false,sos:[],vote:null,res:null,resN:0,nextVote:20,onKey:key13};
 for(let i=0;i<10;i++){const a=i/10*Math.PI*1.2-Math.PI*.6,r=70+R12.rng()*15;R12.players.push({id:i,name:NAT13[i][0],nat:NAT13[i][1],team:0,bot:i>0,money:0,kills:0,deaths:0,
  x:Math.sin(a)*r,y:14+R12.rng()*16,z:-Math.cos(a)*r-10,vx:0,vy:0,vz:0,yaw:Math.atan2(-Math.sin(a),Math.cos(a)),pitch:.25,alive:true,hp:100,stand:0,cd:0,reload:0,grab:0,carry:false,wob:0,hurt:0,flash:0,
  input:{mx:0,mz:0,up:0,down:0,fire:false,grab:false},weapon:['pistola','balestra','archibugio'][i%3],ammo:0,smoke:0,dmg:0,weak:0,saves:0,valor:0,eaten:false,whisk:0,
  ai:{skill:.5+R12.rng()*.45,react:.3,role:['frappeur','tireur','sauveteur'][i%3],orbit:R12.rng()*6.28,err:.04,think:0,strafe:1}})}
 for(const p of R12.players){p.ammo=W12[p.weapon].mag;p.yaw=Math.atan2(-p.x,30-p.z)}
 K13={x:0,z:40,yaw:Math.PI,hp:Number(q.get('r13hp'))||60000,max:Number(q.get('r13hp'))||60000,act:null,cool:{breath:9,stomp:6,bite:0,grab:14,pit:5},belly:[],throat:0,walk:0,ring:null,clouds:[],pitL:0,pitR:0,hand:null,hurtT:0};
 canvas.classList.remove('shore','lagoon','r5','r5intro','r5play','r5horse','race10','tower12');canvas.classList.add('tower12');
 get('#hint').textContent=mobile?'Gauche : voler · droite : viser · Tirer · Monter / Descendre · Saisir (sauver)':'ZQSD : voler · Espace / Maj · souris : viser · clic / J : roquette · 1-3 : roquette · F : sauver un SOS · vote : 1-4';
 get('#buy12').textContent='Roquette';get('#grab12').textContent='Sauver';log12('kaiju',{hp:K13.hp});stats();
}
// ---------- the monster's body in its own frame (x right, y up, z forward), turned into world points ----------
function kpt13(x,y,z){const f={x:Math.sin(K13.yaw),z:Math.cos(K13.yaw)},r={x:Math.cos(K13.yaw),z:-Math.sin(K13.yaw)};return {x:K13.x+r.x*x+f.x*z,y,z:K13.z+r.z*x+f.z*z}}
function parts13(){const t=R12.t,A=K13.act,br=A&&A.kind==='breath'?Math.min(1,A.t/1.2)*4:0,st=A&&A.kind==='stomp'&&A.t<1.2?A.t/1.2:0,pitUp=s=>s<0?K13.pitL:K13.pitR;
 const P=(n,x,y,z,r,o={})=>({n,...kpt13(x,y,z),r,...o});
 return [P('legL',-6,7+st*5,1,6.2),P('legR',6,7,1,6.2),P('footL',-6,1.6+st*6,3,4),P('footR',6,1.6,3,4),
  P('tail1',0,11,-13,6.5),P('tail2',Math.sin(t*1.3)*4,8,-25,5.2),P('tail3',Math.sin(t*1.3+.8)*8,6,-35,4),
  P('body',0,27,0,14.5,{sy:1.25}),P('belly',0,25,8,9.5,{light:true}),
  P('armL',-14,38+pitUp(-1)*8,3,3.5),P('armR',14,38+pitUp(1)*8,3,3.5),P('handL',-17,30+pitUp(-1)*14,13,3.2,{hand:-1}),P('handR',17,30+pitUp(1)*14,13,3.2,{hand:1}),
  P('pitL',-11,41,0,2.8,{weak:'pits'}),P('pitR',11,41,0,2.8,{weak:'pits'}),
  P('head',0,52-br*.3,10,8,{sx:1.4,sy:.78,head:true}),P('throat',0,44.5,15.5,2.4,{weak:'throat'}),
  P('eyeL',-6,55,15.6,1.4,{weak:'eyes'}),P('eyeR',6,55,15.6,1.4,{weak:'eyes'}),P('noseL',-2.2,52.5,17.8,.8,{weak:'nose'}),P('noseR',2.2,52.5,17.8,.8,{weak:'nose'})]}
function whiskers13(){const t=R12.t,out=[];for(const s of [-1,1])for(const lvl of [0,1]){const pts=[];for(let i=0;i<=7;i++){const u=i/7,sw=Math.sin(t*2.2+s+lvl+u*3)*u*6;
  pts.push(kpt13(s*(4+u*14+lvl*2),50-lvl*3-u*(8+lvl*6)+Math.cos(t*1.7+u*4)*u*3,18+u*10+sw))}out.push(pts)}return out}
function mouth13(){return kpt13(0,48.5,17)}

// ---------- stepping ----------
function step13(dt){
 const S=R12,K=K13;S.t+=dt;if(S.banner)S.banner.t+=dt;for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<f.d);
 for(const b of S.blood){b.t+=dt;b.vy-=9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<0){b.y=0;b.vx=b.vy=b.vz=0}}S.blood=S.blood.filter(b=>b.t<b.d);
 if(S.over)return;
 S.clock-=dt;const m=me12();if(S.autoplay&&m.alive&&!m.eaten)bot13(m,dt);else playerInput12(m,dt);
 for(const p of S.players){if(!p.alive||p.eaten)continue;p.valor=Math.max(0,p.valor-dt*.8);if(p.bot)bot13(p,dt);if(!p.held)move13(p,dt);weapons12(p,dt)}
 stepBolts13(dt);monster13(dt);sos13(dt);vote13(dt);
 const alive=S.players.filter(p=>p.alive&&!p.eaten).length;
 if(K.hp<=0)end13(true,'Ōnamazu replonge sous la terre · la baie est sauvée');
 else if(!alive)end13(false,'Tous les délégués ont été dévorés');
 else if(S.clock<=0)end13(false,'Le temps est écoulé · Ōnamazu ravage la baie');
}
function end13(win,why){const S=R12;S.over=true;S.banner={t:0,text:why,win:win?0:1};log12('end13',{win,why,hp:Math.round(K13.hp)});
 const ord=[...S.players].sort((a,b)=>score13(b)-score13(a)),m=me12(),rank=ord.indexOf(m)+1;
 setTimeout(()=>{if(round!==13||!R12)return;menu(win?'won':'over');get('#note').textContent=(win?'Victoire du Conseil':'Défaite')+' · '+why+' · toi (Maroc) '+rank+(rank===1?'er':'e')+' délégué · '+Math.round(m.dmg)+' dégâts · '+m.weak+' organes · '+m.saves+' sauvetages'},3200)}
function score13(p){return p.dmg+p.weak*40+p.saves*150}
function move13(p,dt){
 const I=p.input,sp=9,ux=Math.sin(p.yaw),uz=Math.cos(p.yaw),mx=clamp(I.mx,-1,1),mz=clamp(I.mz,-1,1);
 const wx=(ux*mz+uz*mx)*sp,wz=(uz*mz-ux*mx)*sp,wy=((I.up?1:0)-(I.down?1:0))*6.5-(I.up||I.down?0:.4);
 p.vx+=(wx-p.vx)*Math.min(1,dt*4);p.vz+=(wz-p.vz)*Math.min(1,dt*4);p.vy+=(wy-p.vy)*Math.min(1,dt*4);
 let nx=p.x+p.vx*dt,ny=clamp(p.y+p.vy*dt,.5,90),nz=p.z+p.vz*dt;
 for(const q of parts13()){if(q.weak)continue;const R=q.r*(q.sy||1)+.6,d=Math.hypot(nx-q.x,ny-q.y,nz-q.z);if(d<R){const k=R/d;nx=q.x+(nx-q.x)*k;ny=q.y+(ny-q.y)*k;nz=q.z+(nz-q.z)*k;p.vx*=.4;p.vz*=.4}}
 p.x=clamp(nx,-150,150);p.y=ny;p.z=clamp(nz,-150,150);p.wob=Math.max(0,p.wob-dt);p.hurt=Math.max(0,p.hurt-dt);p.flash=Math.max(0,p.flash-dt);p.whisk=Math.max(0,p.whisk-dt)}
// the rockets: on the monster's body they barely scratch; on an organ they hurt, three times more from close range
function stepBolts13(dt){const S=R12,K=K13,parts=parts13();
 for(const b of S.bolts){b.t+=dt;const W=W12[b.w],sh=S.players[b.own],nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,nz=b.z+b.vz*dt;if(Math.floor(b.t*30)!==Math.floor((b.t-dt)*30))b.trail.push([b.x,b.y,b.z]);if(b.trail.length>8)b.trail.shift();
  let hitPart=null;for(const q of parts){const R=(q.weak?q.r+.8:q.r*(q.sx||q.sy||1));if(Math.hypot(nx-q.x,ny-q.y,nz-q.z)<R){if(!hitPart||q.weak)hitPart=q;if(q.weak)break}}
  if(hitPart||ny<0){b.dead=true;S.fx.push({kind:'burst',x:nx,y:Math.max(0,ny),z:nz,t:0,d:.45,big:!!W.blast});if(!hitPart)continue;
   const dist=Math.hypot(sh.x-nx,sh.y-ny,sh.z-nz),close=dist<20,res=S.res&&S.res.org===hitPart.weak;
   let dmg=W.dmg*(hitPart.weak?(close?3:1):.07)*(res?1.6:1)*(W.blast&&hitPart.weak?1.2:1);K.hp-=dmg;sh.dmg+=dmg;K.hurtT=.25;
   if(hitPart.weak){sh.weak++;sh.valor+=close?4:1;S.fx.push({kind:'organ',x:nx,y:ny,z:nz,t:0,d:.6,txt:(close?'×3 ':'')+ORG13.find(o=>o[0]===hitPart.weak)[1].toLowerCase()});
    for(let i=0;i<6;i++)S.blood.push({x:nx,y:ny,z:nz,vx:(S.rng()-.5)*6,vy:S.rng()*3,vz:(S.rng()-.5)*6,t:0,d:1.2});
    if(hitPart.weak==='throat'){K.throat+=dmg;if(K.throat>=420&&K.belly.length)spit13()}}
   if(hitPart.hand&&K.hand&&K.hand.side===hitPart.hand){K.hand.hp-=dmg;if(K.hand.hp<=0)release13('rockets')}
   if(Math.hypot(nx-me12().x,ny-me12().y,nz-me12().z)<60)snd12(W.blast?.3:.1,W.blast?140:520,W.blast?.4:.15);continue}
  b.x=nx;b.y=ny;b.z=nz}S.bolts=S.bolts.filter(b=>!b.dead&&b.t<2.6)}
function hurt13(p,dmg,why){const S=R12;if(!p.alive||p.eaten)return;const dome=S.sos.find(s=>s.dome&&(s.who===p.id||s.helpers.includes(p.id)));if(dome)dmg*=.2;
 p.hp-=dmg;p.hurt=.4;p.wob=.6;for(let i=0;i<5;i++)S.blood.push({x:p.x,y:p.y,z:p.z,vx:(S.rng()-.5)*3,vy:S.rng()*2,vz:(S.rng()-.5)*3,t:0,d:1.3});
 if(!p.bot)snd12(.1,380,.35);if(p.hp<=0){p.alive=false;p.deaths++;S.feed.push({t:S.t,a:'Ōnamazu',b:p.name,w:why,ta:1});log12('dead13',{who:p.name,why})}}
// ---------- the monster ----------
function monster13(dt){
 const S=R12,K=K13,live=S.players.filter(p=>p.alive&&!p.eaten&&!p.held);K.hurtT=Math.max(0,K.hurtT-dt);for(const k in K.cool)K.cool[k]-=dt;
 // it turns toward the thickest of the swarm and wades slowly through the bay
 if(live.length){const cx=live.reduce((a,p)=>a+p.x,0)/live.length,cz=live.reduce((a,p)=>a+p.z,0)/live.length;K.yaw+=clamp(angDiff12(K.yaw,Math.atan2(cx-K.x,cz-K.z)),-dt*.35,dt*.35);
  if(!K.act){const d=Math.hypot(cx-K.x,cz-K.z);if(d>45){K.x+=Math.sin(K.yaw)*dt*2.2;K.z+=Math.cos(K.yaw)*dt*2.2;K.walk+=dt}}}
 K.x=clamp(K.x,-70,70);K.z=clamp(K.z,-40,70);
 const mouth=mouth13(),near=(pt,r)=>live.filter(p=>Math.hypot(p.x-pt.x,p.y-pt.y,p.z-pt.z)<r);
 // whiskers whip all the time
 for(const w of whiskers13())for(let i=1;i<w.length;i++)for(const p of live){if(p.whisk>0)continue;if(segD13(p,w[i-1],w[i])<1.5){p.whisk=1;hurt13(p,22,'moustache');const a=Math.atan2(p.z-K.z,p.x-K.x);p.vx+=Math.cos(a)*10;p.vz+=Math.sin(a)*10}}
 // the armpits: one arm goes up and its stink spreads
 K.pitL=Math.max(0,K.pitL-dt*.4);K.pitR=Math.max(0,K.pitR-dt*.4);
 if(K.cool.pit<=0){K.cool.pit=8+S.rng()*4;const s=S.rng()<.5?-1:1;if(s<0)K.pitL=1;else K.pitR=1;const pt=kpt13(s*11,41,0);K.clouds.push({x:pt.x,y:pt.y,z:pt.z,r:2,t:0,d:4.5});log12('stink',{})}
 for(const c2 of K.clouds){c2.t+=dt;c2.r=Math.min(8,c2.r+dt*3);for(const p of live)if(Math.hypot(p.x-c2.x,p.y-c2.y,p.z-c2.z)<c2.r)hurt13(p,26*dt,'puanteur')}K.clouds=K.clouds.filter(c2=>c2.t<c2.d);
 // the quake ring of a stamp
 if(K.ring){K.ring.r+=dt*24;for(const p of live){const d=Math.hypot(p.x-K.ring.x,p.z-K.ring.z);if(!K.ring.hit[p.id]&&Math.abs(d-K.ring.r)<2.5&&p.y<7){K.ring.hit[p.id]=1;hurt13(p,55,'séisme');p.vy+=6}}if(K.ring.r>90)K.ring=null}
 // the claw holding a pilot
 if(K.hand){const H=K.hand,hp=kpt13(H.side*17,46,13),p=S.players[H.who];H.t+=dt;p.held=true;p.x=hp.x;p.y=hp.y;p.z=hp.z;p.vx=p.vy=p.vz=0;if(H.t>3)swallow13(p)}
 // one action at a time, announced before it lands
 const A=K.act;if(A){A.t+=dt;
  if(A.kind==='breath'){if(A.t>1.2){const f={x:Math.sin(K.yaw),z:Math.cos(K.yaw)};for(const p of live){const vx=p.x-mouth.x,vy=p.y-mouth.y,vz=p.z-mouth.z,d=Math.hypot(vx,vy,vz),fw=(vx*f.x+vz*f.z-vy*.3)/Math.max(1,d);if(d<34&&fw>.82)hurt13(p,42*dt,'haleine')}}if(A.t>3.2)K.act=null}
  else if(A.kind==='stomp'){if(A.t>=1.2&&!A.done){A.done=true;const ft=kpt13(-6,0,3);K.ring={x:ft.x,z:ft.z,r:2,hit:{}};S.fx.push({kind:'quake',t:0,d:.8});log12('stomp',{})}if(A.t>1.8)K.act=null}
  else if(A.kind==='bite'){if(A.t>=.55&&!A.done){A.done=true;for(const p of near(mouth,9)){if(!S.sos.find(s=>s.dome&&(s.who===p.id||s.helpers.includes(p.id)))){swallow13(p);break}}}if(A.t>1)K.act=null}
  else if(A.kind==='grab'){const T=S.players[A.who],hp=kpt13(A.side*17,30+A.t*12,13+A.t*8);if(A.t>=.9&&!A.done){A.done=true;if(T.alive&&!T.eaten&&Math.hypot(T.x-hp.x,T.y-hp.y,T.z-hp.z)<18&&!S.sos.find(s=>s.dome&&s.who===T.id)){K.hand={who:T.id,side:A.side,t:0,hp:130};T.held=true;callSOS13(T,'griffe');log12('grabbed13',{who:T.name})}}if(A.t>1.4)K.act=null}}
 else{const close=near(mouth,14);
  if(close.length&&K.cool.bite<=0){K.act={kind:'bite',t:0};K.cool.bite=2.2}
  else if(K.cool.breath<=0&&live.some(p=>Math.hypot(p.x-mouth.x,p.z-mouth.z)<34)){K.act={kind:'breath',t:0};K.cool.breath=10+S.rng()*4;log12('breath',{})}
  else if(K.cool.stomp<=0){K.act={kind:'stomp',t:0};K.cool.stomp=11+S.rng()*4}
  else if(K.cool.grab<=0&&!K.hand){let T=null,bd=30;for(const p of live){const d=Math.hypot(p.x-K.x,p.z-K.z);if(d<bd){bd=d;T=p}}if(T){const side=(T.x-K.x)*Math.cos(K.yaw)-(T.z-K.z)*Math.sin(K.yaw)<0?-1:1;K.act={kind:'grab',t:0,who:T.id,side};K.cool.grab=11+S.rng()*5;log12('reach',{at:T.name})}}}
}
function segD13(p,a,b){const vx=b.x-a.x,vy=b.y-a.y,vz=b.z-a.z,L=vx*vx+vy*vy+vz*vz,t=clamp(((p.x-a.x)*vx+(p.y-a.y)*vy+(p.z-a.z)*vz)/L,0,1);return Math.hypot(p.x-a.x-vx*t,p.y-a.y-vy*t,p.z-a.z-vz*t)}
function swallow13(p){const S=R12,K=K13;if(K.hand&&K.hand.who===p.id)K.hand=null;p.held=false;p.eaten=true;K.belly.push(p.id);K.throat=0;S.sos=S.sos.filter(s=>s.who!==p.id);
 S.feed.push({t:S.t,a:'Ōnamazu',b:p.name,w:'avalé',ta:1});log12('eaten',{who:p.name});if(!p.bot){S.banner={t:0,text:'Avalé ! Frappez sa gorge pour qu’il te recrache',win:1}}tone10([220,165],.12,.4,.12)}
function spit13(){const S=R12,K=K13,m=mouth13();for(const id of K.belly){const p=S.players[id];Object.assign(p,{eaten:false,held:false,x:m.x+(S.rng()-.5)*6,y:m.y-3,z:m.z+6,vx:(S.rng()-.5)*4,vy:2,vz:8,hp:Math.max(30,p.hp*.6)});callSOS13(p,'recraché')}
 S.banner={t:0,text:'Ōnamazu recrache '+K.belly.length+' délégué'+(K.belly.length>1?'s':'')+' !'};log12('spit',{n:K.belly.length});K.belly=[];K.throat=0}
function release13(by){const S=R12,K=K13;if(!K.hand)return;const p=S.players[K.hand.who];p.held=false;p.vy=3;K.hand=null;log12('freed',{who:p.name,by});S.fx.push({kind:'organ',x:p.x,y:p.y,z:p.z,t:0,d:.8,txt:'libéré !'})}
// ---------- SOS: the braver the pilot, the more answer; together they raise a dome and fly him out of reach ----------
function callSOS13(p,why){const S=R12;if(S.sos.find(s=>s.who===p.id))return;const need=clamp(1+Math.floor(p.valor/30),1,6);S.sos.push({who:p.id,why,need,helpers:[],t:0,dome:false,carry:0});
 log12('sos',{who:p.name,why,need,valor:Math.round(p.valor)})}
function sos13(dt){
 const S=R12,K=K13;for(const p of S.players)if(p.alive&&!p.eaten&&!p.held&&p.hp<35)callSOS13(p,'blessé');
 for(const s of S.sos){s.t+=dt;const T=S.players[s.who];if(!T.alive||T.eaten){s.dead=true;continue}
  // helpers: bots of the "sauveteur" kind first, then the nearest — more of them when the pilot has been brave
  s.helpers=s.helpers.filter(id=>{const h=S.players[id];return h.alive&&!h.eaten&&!h.held});
  if(s.helpers.length<s.need){const cand=S.players.filter(h=>h.bot&&h.alive&&!h.eaten&&!h.held&&h.id!==s.who&&!S.sos.some(o=>o.helpers.includes(h.id)||o.who===h.id)).sort((a,b)=>(a.ai.role==='sauveteur'?-30:0)+Math.hypot(a.x-T.x,a.z-T.z)-((b.ai.role==='sauveteur'?-30:0)+Math.hypot(b.x-T.x,b.z-T.z)));
   while(s.helpers.length<s.need&&cand.length)s.helpers.push(cand.shift().id)}
  const m=me12();if(m.alive&&!m.eaten&&m.id!==s.who&&m.input.grab&&Math.hypot(m.x-T.x,m.y-T.y,m.z-T.z)<5&&!s.helpers.includes(m.id))s.helpers.push(m.id);
  const there=s.helpers.filter(id=>{const h=S.players[id];return Math.hypot(h.x-T.x,h.y-T.y,h.z-T.z)<5.5});
  // a claw: helpers at the hand pull the pilot free
  if(T.held&&K.hand&&K.hand.who===T.id&&there.length>=Math.min(2,s.need)){release13('sos');}
  s.dome=!T.held&&there.length>=Math.min(2,s.need);
  if(s.dome){s.carry+=dt;const a=Math.atan2(T.z-K.z,T.x-K.x),tgt={x:K.x+Math.cos(a)*85,y:24,z:K.z+Math.sin(a)*85};
   for(const id of [s.who,...there]){const h=S.players[id];h.x+=(tgt.x-h.x)*dt*.35;h.y+=(tgt.y-h.y)*dt*.35;h.z+=(tgt.z-h.z)*dt*.35}
   if(s.carry>=3.5){s.dead=true;T.hp=Math.min(100,T.hp+55);for(const id of there){S.players[id].saves++}const gift=s.need>=3;
    S.feed.push({t:S.t,a:there.map(id=>S.players[id].name).join(', '),b:T.name,w:gift?'sauvé · cadeau du Conseil':'sauvé',ta:0});log12('saved',{who:T.name,by:there.length,gift});
    if(gift)T.dmg+=200;if(!T.bot||there.includes(0))S.banner={t:0,text:(gift?'Le Conseil t’offre la vie : ':'Sauvetage : ')+T.name+' est à l’abri'}}}}
 S.sos=S.sos.filter(s=>!s.dead)}
// ---------- the Conseil: a resolution every 45 s names the common target ----------
function vote13(dt){const S=R12;S.nextVote-=dt;if(S.res){S.res.t-=dt;if(S.res.t<=0)S.res=null}
 if(!S.vote&&S.nextVote<=0){S.vote={t:7,ballots:{}};S.resN++;S.banner={t:0,text:'Résolution '+S.resN+' · votez la cible (1 yeux · 2 gorge · 3 aisselles · 4 narines)'};log12('vote',{n:S.resN})}
 const V=S.vote;if(!V)return;V.t-=dt;for(const p of S.players)if(p.bot&&V.ballots[p.id]===undefined&&S.rng()<dt*.8){const pref=p.ai.role==='frappeur'?[0,0,1,3]:p.ai.role==='tireur'?[0,3,1,0]:[1,2,1,0];V.ballots[p.id]=S.rng()<.12?-1:pref[Math.floor(S.rng()*4)]}
 if(V.t<=0){const n=[0,0,0,0];let abst=0;for(const k in V.ballots){const b=V.ballots[k];if(b<0)abst++;else n[b]++}const best=n.indexOf(Math.max(...n));
  S.res={org:ORG13[best][0],name:ORG13[best][1],t:30,votes:n[best],against:n.reduce((a,b)=>a+b,0)-n[best],abst};S.vote=null;S.nextVote=45;
  S.banner={t:0,text:'Résolution '+S.resN+' adoptée : '+ORG13[best][1].toLowerCase()+' ('+n[best]+' pour, '+S.res.against+' contre, '+abst+' abstention'+(abst>1?'s':'')+')'};log12('resolution',{org:S.res.org,votes:n[best]})}}
function key13(k){const S=R12;if(!S.kaiju)return false;const m=me12();
 if(S.vote&&'1234'.includes(k)&&k.length===1){S.vote.ballots[m.id]=+k-1;return true}
 if('123'.includes(k)&&k.length===1){m.weapon=['pistola','balestra','archibugio'][+k-1];m.ammo=W12[m.weapon].mag;m.reload=0;return true}
 if(k==='buybtn'){const L=['pistola','balestra','archibugio'];m.weapon=L[(L.indexOf(m.weapon)+1)%3];m.ammo=W12[m.weapon].mag;return true}
 return k==='4'}
// ---------- bots ----------
function danger13(pt){const K=K13,A=K.act;let d=0;const mouth=mouth13();
 if(A&&A.kind==='breath'){const f={x:Math.sin(K.yaw),z:Math.cos(K.yaw)},vx=pt.x-mouth.x,vz=pt.z-mouth.z,vy=pt.y-mouth.y,L=Math.hypot(vx,vy,vz);if(L<38&&(vx*f.x+vz*f.z-vy*.3)/Math.max(1,L)>.75)d+=10}
 if(A&&A.kind==='stomp'&&pt.y<10)d+=8;if(K.ring&&pt.y<9)d+=5;
 if(Math.hypot(pt.x-mouth.x,pt.y-mouth.y,pt.z-mouth.z)<10)d+=6;for(const c2 of K.clouds)if(Math.hypot(pt.x-c2.x,pt.y-c2.y,pt.z-c2.z)<c2.r+2)d+=6;
 for(const w of whiskers13())for(let i=1;i<w.length;i+=2)if(segD13(pt,w[i-1],w[i])<3)d+=4;return d}
function bot13(p,dt){
 const S=R12,K=K13,A=p.ai,I=p.input;I.fire=false;I.grab=false;
 const sos=S.sos.find(s=>s.helpers.includes(p.id));let goal,aim=null;
 const parts=parts13(),want=S.res?S.res.org:(A.role==='frappeur'?'eyes':A.role==='tireur'?'throat':'pits');
 const organ=parts.filter(q=>q.weak===want).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
 if(sos){const T=S.players[sos.who];goal={x:T.x+Math.cos(p.id*2)*2.5,y:T.y+.5,z:T.z+Math.sin(p.id*2)*2.5};I.grab=true;aim=organ}
 else{const dist=A.role==='frappeur'?12:A.role==='tireur'?40:24;A.orbit+=dt*(.15+A.skill*.1);const out={x:organ.x-K.x,z:organ.z-K.z},L=Math.hypot(out.x,out.z)||1,a=Math.atan2(out.z,out.x)+Math.sin(A.orbit)*.9;
  goal={x:organ.x+Math.cos(a)*dist,y:organ.y+Math.sin(A.orbit*1.3)*4,z:organ.z+Math.sin(a)*dist};aim=organ;
  // dodge: pick, among a few offsets, the least dangerous place near the goal
  let best=goal,bd=danger13(goal)*3+danger13(p);A.think-=dt;if(A.think<=0){A.think=.8;A.dodge=S.rng()<.35+A.skill*.6}if(bd>0&&A.dodge){for(const [ox,oy,oz] of [[0,12,0],[8,4,0],[-8,4,0],[0,4,-12],[0,-6,0],[10,10,-8],[-10,10,-8]]){const g={x:p.x+ox,y:clamp(p.y+oy,2,80),z:p.z+oz},dd=danger13(g);if(dd<bd){bd=dd;best=g}}}goal=best}
 const dx=goal.x-p.x,dy=goal.y-p.y,dz=goal.z-p.z,dist=Math.hypot(dx,dz);
 if(aim){const e=eye12(p),dd=Math.hypot(aim.x-e.x,aim.y-e.y,aim.z-e.z),wy=Math.atan2(aim.x-e.x,aim.z-e.z)+Math.sin(S.t*6+p.id)*A.err,wp=Math.atan2(aim.y-e.y,Math.hypot(aim.x-e.x,aim.z-e.z))+Math.cos(S.t*5+p.id)*A.err*.6;
  p.yaw+=clamp(angDiff12(p.yaw,wy),-dt*3.5,dt*3.5);p.pitch+=clamp(wp-p.pitch,-dt*3,dt*3);if(dd<70&&Math.abs(angDiff12(p.yaw,wy))<.08&&Math.abs(p.pitch-wp)<.1)I.fire=true}
 const cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),fz=dx*sy+dz*cy,fx=dx*cy-dz*sy,L2=Math.max(1,Math.hypot(fx,fz));I.mz=dist>1.2?clamp(fz/L2*1.4,-1,1):0;I.mx=dist>1.2?clamp(fx/L2*1.4,-1,1):0;I.up=dy>.8?1:0;I.down=dy<-.8?1:0}

// ---------- drawing ----------
function cam13(){const S=R12,m=me12();let v=m;if(!m.alive||m.eaten){const al=S.players.filter(p=>p.alive&&!p.eaten);if(al.length)v=al[Math.floor(S.t/6)%al.length]}
 const f=fwd12(v),C={x:v.x-f.x*9,y:Math.max(.5,v.y-f.y*9+2.4),z:v.z-f.z*9,yaw:v.yaw,pitch:v.pitch,who:v};const cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch);
 C.f={x:sy*cp,y:sp,z:cy*cp};C.r={x:cy,y:0,z:-sy};C.u={x:-sy*sp,y:cp,z:-cy*sp};C.F=Math.min(w,h)*(w>=h?.95:1.25);R12.cam=C;return C}
function draw13(){
 const S=R12,K=K13,C=cam13();c.fillStyle='white';c.fillRect(0,0,w,h);c.lineJoin=c.lineCap='round';
 const qk=S.fx.find(f=>f.kind==='quake');c.save();if(qk){const u=1-qk.t/qk.d;c.translate(Math.sin(S.t*80)*9*u,Math.cos(S.t*70)*6*u)}
 const hz=P12(C.x+C.f.x*900,0,C.z+C.f.z*900);if(hz){c.strokeStyle='#999';c.lineWidth=1;line([[0,hz[1]],[w,hz[1]]]);c.strokeStyle='#cdcdcd';for(let i=0;i<16;i++){const d=6+i*i*2.4,p=P12(C.x+C.f.x*d+Math.sin(i*3+S.t*.5)*4,0,C.z+C.f.z*d);if(p){c.beginPath();c.moveTo(p[0]-p[2]*2,p[1]);c.quadraticCurveTo(p[0],p[1]-p[2]*.15,p[0]+p[2]*2,p[1]);c.stroke()}}} // the bay, waves drawn in ink
 const items=[],add=(x,y,z,d)=>{const v=P12(x,y,z);if(v)items.push({d:v[3],f:d})};
 // Tokyo on the shore: towers, a lattice radio tower, a torii standing in the water
 for(let i=0;i<14;i++){const x0=-120+i*18,z0=110+(i%3)*8,hh=20+((i*37)%5)*9;add(x0,hh/2,z0,()=>{poly12([[x0,0,z0],[x0+12,0,z0],[x0+12,hh,z0],[x0,hh,z0]],'#f5f5f5','#444',1.1);for(let j=1;j<hh/5;j++){const a=P12(x0+1,j*5,z0-.1),b=P12(x0+11,j*5,z0-.1);if(a&&b){c.strokeStyle='#bbb';c.lineWidth=1;line([[a[0],a[1]],[b[0],b[1]]])}}})}
 add(60,30,120,()=>{const B=[[54,0,118],[66,0,118],[60,62,118]];const a=P12(...B[0]),b=P12(...B[1]),t=P12(...B[2]);if(!a||!b||!t)return;c.strokeStyle='#222';c.lineWidth=1.4;line([[a[0],a[1]],[t[0],t[1]],[b[0],b[1]]]);for(let j=1;j<10;j++){const u=j/10,l=[a[0]+(t[0]-a[0])*u,a[1]+(t[1]-a[1])*u],r=[b[0]+(t[0]-b[0])*u,b[1]+(t[1]-b[1])*u];line([l,r]);if(j%2)line([l,[r[0],r[1]-(a[1]-t[1])*.1]])}}); // lattice tower
 add(-30,6,-20,()=>{const L=P12(-36,0,-20),R=P12(-24,0,-20),Lt=P12(-36,11,-20),Rt=P12(-24,11,-20),Tl=P12(-38.5,12.5,-20),Tr=P12(-21.5,12.5,-20),Bl=P12(-37,9.5,-20),Br=P12(-23,9.5,-20);if(!L||!R||!Lt||!Rt||!Tl||!Tr||!Bl||!Br)return;
  c.strokeStyle='#161616';c.lineWidth=Math.max(2,L[2]*.6);line([[L[0],L[1]],[Lt[0],Lt[1]]]);line([[R[0],R[1]],[Rt[0],Rt[1]]]);c.lineWidth=Math.max(2,L[2]*.7);line([[Tl[0],Tl[1]],[Tr[0],Tr[1]]]);c.lineWidth=Math.max(1.5,L[2]*.4);line([[Bl[0],Bl[1]],[Br[0],Br[1]]])}); // torii in the water
 // the monster, part by part
 for(const q of parts13())add(q.x,q.y,q.z,()=>part13(q));
 add(K.x,40,K.z+12,()=>whiskDraw13());
 for(const c2 of K.clouds)add(c2.x,c2.y,c2.z,()=>cloud13(c2,c2.r,1-c2.t/c2.d,'#e4e4e4'));
 if(K.act&&K.act.kind==='breath'&&K.act.t>1.2){const m=mouth13(),f={x:Math.sin(K.yaw),z:Math.cos(K.yaw)};for(let i=0;i<7;i++){const d=4+i*4.5+((S.t*12)%4.5);add(m.x+f.x*d,m.y-d*.3,m.z+f.z*d,()=>cloud13({x:m.x+f.x*d,y:m.y-d*.3,z:m.z+f.z*d},1.5+d*.3,.75,'#dcdcdc'))}}
 if(K.ring){const R=K.ring;add(R.x,0,R.z,()=>{c.save();c.strokeStyle='#222';c.lineWidth=2;for(let j=0;j<3;j++){const rr=R.r-j*2;if(rr<1)continue;c.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,p=P12(R.x+Math.cos(a)*rr,.3,R.z+Math.sin(a)*rr);if(!p){c.stroke();c.beginPath();continue}i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke()}c.restore()})}
 for(const p of S.players)if(p.alive&&!p.eaten)add(p.x,p.y,p.z,()=>pilot12(p));
 for(const s of S.sos){const T=S.players[s.who];add(T.x,T.y,T.z,()=>{const v=P12(T.x,T.y+3,T.z);if(!v)return;const k=Math.min(v[2],C.F/2.2);c.save();c.fillStyle='#9b0f1b';c.textAlign='center';c.font=`bold ${clamp(k*.5,10,26)}px Georgia`;c.fillText('SOS',v[0],v[1]);
  if(s.dome){const D=P12(T.x,T.y,T.z);if(D){c.strokeStyle='#333';c.lineWidth=2;c.setLineDash([6,4]);c.beginPath();c.arc(D[0],D[1]-k*.2,k*2.4,Math.PI*1.05,Math.PI*1.95);c.stroke();c.beginPath();c.ellipse(D[0],D[1]+k*.2,k*2.4,k*.6,0,0,7);c.stroke();c.setLineDash([]);
   for(const id of s.helpers){const h=S.players[id],hv=P12(h.x,h.y,h.z);if(hv){c.strokeStyle='#777';c.lineWidth=1;line([[hv[0],hv[1]],[D[0],D[1]]])}}}} // the shield dome the helpers hold over him
  c.restore()})}
 for(const b of S.bolts)add(b.x,b.y,b.z,()=>rocket12(b));
 for(const d of S.blood)add(d.x,d.y,d.z,()=>{const p=P12(d.x,d.y,d.z);if(p){c.fillStyle='#9b0f1b';c.beginPath();c.arc(p[0],p[1],Math.max(1.3,Math.min(p[2],C.F/2.2)*.05),0,7);c.fill()}});
 items.sort((a,b)=>b.d-a.d).forEach(it=>it.f());
 for(const f of S.fx){if(f.kind==='burst'){const p=P12(f.x,f.y,f.z);if(p){const u=f.t/f.d,r=clamp(Math.min(p[2],C.F/2.2)*(f.big?.5:.22),4,90)*(.4+u);c.save();c.globalAlpha=1-u;c.strokeStyle='#111';c.lineWidth=2;for(let i=0;i<10;i++){const a=i*.628;line([[p[0]+Math.cos(a)*r*.4,p[1]+Math.sin(a)*r*.4],[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r]])}c.restore()}}
  if(f.kind==='organ'){const p=P12(f.x,f.y,f.z);if(p){c.save();c.globalAlpha=1-f.t/f.d;c.fillStyle='#9b0f1b';c.textAlign='center';c.font=`italic bold ${clamp(p[2]*.6,11,22)}px Georgia`;c.fillText(f.txt,p[0],p[1]-20-f.t*30);c.restore()}}}
 c.restore();hud13();
}
function part13(q){const v=P12(q.x,q.y,q.z);if(!v)return;const K=K13,rx=q.r*(q.sx||1)*v[2],ry=q.r*(q.sy||1)*v[2];c.save();c.lineWidth=Math.max(1.2,v[2]*.25);c.strokeStyle='#141414';
 if(q.weak){const res=R12.res&&R12.res.org===q.weak;if(q.weak==='throat'){c.fillStyle='#ededed';c.strokeStyle='#333';c.lineWidth=Math.max(1,v[2]*.12);c.beginPath();c.ellipse(v[0],v[1],rx*1.1,ry*.7,0,0,7);c.fill();c.stroke();for(let i=1;i<4;i++){c.beginPath();c.ellipse(v[0],v[1]-ry*.5+i*ry*.25,rx*(1-i*.15),ry*.12,0,0,Math.PI);c.stroke()}} // the soft folds of the throat
 else if(q.weak==='nose'){c.fillStyle='#111';c.beginPath();c.ellipse(v[0],v[1],Math.max(1.5,rx*.7),Math.max(1,ry*.35),0,0,7);c.fill()} // nostril slits
 else{c.fillStyle=q.weak==='eyes'?'#111':'#cfcfcf';c.beginPath();c.ellipse(v[0],v[1],Math.max(2,rx),Math.max(2,ry),0,0,7);c.fill()}
  if(q.weak==='eyes'){c.fillStyle='white';c.beginPath();c.arc(v[0]+rx*.3,v[1]-ry*.3,Math.max(1,rx*.3),0,7);c.fill()}
  if(res&&Math.sin(R12.t*8)>0){c.strokeStyle='#9b0f1b';c.lineWidth=2;c.beginPath();c.arc(v[0],v[1],Math.max(8,rx*2.2),0,7);c.stroke()} // the target the Conseil voted
  c.restore();return}
 c.fillStyle=q.light?'#f4f4f4':K.hurtT>0?'#e9e9e9':'white';c.beginPath();c.ellipse(v[0],v[1],rx,ry,0,0,7);c.fill();c.stroke();
 c.strokeStyle='#9a9a9a';c.lineWidth=1;for(let i=0;i<5;i++){const a=i*1.3+q.r;c.beginPath();c.arc(v[0]+Math.cos(a)*rx*.45,v[1]+Math.sin(a)*ry*.45,Math.max(2,rx*.18),Math.PI*.1,Math.PI*.9);c.stroke()} // mud scales
 if(q.head){c.strokeStyle='#141414';c.lineWidth=Math.max(1.5,v[2]*.3);const A=K.act,open=A&&A.kind==='bite'?Math.sin(Math.min(1,A.t/.55)*Math.PI)*.5:A&&A.kind==='breath'?.35:.08;
  c.beginPath();c.moveTo(v[0]-rx*.85,v[1]+ry*.2);c.quadraticCurveTo(v[0],v[1]+ry*(.35+open),v[0]+rx*.85,v[1]+ry*.2);c.stroke(); // the wide catfish mouth
  c.fillStyle='white';for(let i=0;i<11;i++){const u=i/10,xx=v[0]-rx*.75+rx*1.5*u,yy=v[1]+ry*.22+Math.sin(u*Math.PI)*ry*(.1+open*.6);c.beginPath();c.moveTo(xx-rx*.05,yy);c.lineTo(xx,yy+ry*.14);c.lineTo(xx+rx*.05,yy);c.fill();c.stroke()} // teeth
  if(A&&A.kind==='breath'&&A.t<1.2){c.strokeStyle='#9b0f1b';c.lineWidth=2;c.beginPath();c.arc(v[0],v[1]+ry*.4,rx*.35*(A.t/1.2),0,7);c.stroke()} // it draws its breath
  for(let i=0;i<7;i++){const a=-Math.PI*.9+i*Math.PI*.13;c.fillStyle='#1a1a1a';c.beginPath();c.moveTo(v[0]+Math.cos(a)*rx*.95,v[1]+Math.sin(a)*ry*.95);c.lineTo(v[0]+Math.cos(a)*rx*1.25,v[1]+Math.sin(a)*ry*1.3);c.lineTo(v[0]+Math.cos(a+.08)*rx*.95,v[1]+Math.sin(a+.08)*ry*.95);c.fill()}} // the dorsal spines
 if(q.hand){const A=K.act;if(A&&A.kind==='grab'&&A.side===q.hand){c.strokeStyle='#9b0f1b';c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();c.arc(v[0],v[1],rx*2,0,7);c.stroke();c.setLineDash([])}
  c.strokeStyle='#141414';c.lineWidth=Math.max(1.5,v[2]*.2);for(let i=0;i<4;i++){const a=-1.2+i*.55;line([[v[0]+Math.cos(a)*rx,v[1]+Math.sin(a)*ry],[v[0]+Math.cos(a)*rx*1.7,v[1]+Math.sin(a)*ry*1.7]])}} // the claws
 c.restore()}
function whiskDraw13(){c.save();c.strokeStyle='#141414';for(const w2 of whiskers13()){const pts=w2.map(p=>P12(p.x,p.y,p.z)).filter(Boolean);if(pts.length<2)continue;c.lineWidth=Math.max(1.5,pts[0][2]*.5);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}c.restore()}
function cloud13(pt,r,a,col){const p=P12(pt.x,pt.y,pt.z);if(!p)return;const R=r*p[2];c.save();c.globalAlpha=clamp(a,0,1)*.8;c.fillStyle=col;c.strokeStyle='#a5a5a5';for(let i=0;i<6;i++){const q=i*1.05+pt.x;c.beginPath();c.arc(p[0]+Math.cos(q)*R*.45,p[1]+Math.sin(q)*R*.3,R*.5,0,7);c.fill();c.stroke()}
 c.fillStyle='#777';c.font=`italic ${clamp(R*.25,9,16)}px Georgia`;c.textAlign='center';c.fillText('~',p[0],p[1]);c.restore()}
function hud13(){
 const S=R12,K=K13,m=me12(),W=W12[m.weapon],C=S.cam;c.save();c.textAlign='center';
 if(m.alive&&!m.eaten){const g=6+Math.hypot(m.vx,m.vz)*.8;c.strokeStyle='#111';c.lineWidth=1.6;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])line([[w/2+dx*g,h/2+dy*g],[w/2+dx*(g+7),h/2+dy*(g+7)]])}
 // the monster's life
 const tall=w<h,bot=tall?h*.8:h*.93,bw=clamp(w*.5,220,640),bx=w/2-bw/2,by=tall?h*.15:h*.1;c.fillStyle='white';c.fillRect(bx,by,bw,12);c.fillStyle='#1b1b1b';c.fillRect(bx,by,bw*clamp(K.hp/K.max,0,1),12);c.strokeStyle='#111';c.lineWidth=1.5;c.strokeRect(bx,by,bw,12);
 const t=Math.max(0,Math.ceil(S.clock));c.fillStyle='#111';c.font=`bold ${clamp(w*.018,12,20)}px monospace`;c.fillText('ŌNAMAZU · '+Math.max(0,Math.round(K.hp))+'   ·   '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'   ·   avalés '+K.belly.length,w/2,by-6);
 c.font=`${clamp(w*.012,10,13)}px Georgia`;if(S.res)c.fillText('Résolution '+S.resN+' : cible commune — '+S.res.name.toLowerCase()+' ('+Math.ceil(S.res.t)+' s) · dégâts ×1.6',w/2,by+28);
 if(S.vote){c.fillStyle='#9b0f1b';c.fillText('Le Conseil vote ('+Math.ceil(S.vote.t)+' s) · 1 yeux · 2 gorge · 3 aisselles · 4 narines'+(S.vote.ballots[m.id]!==undefined?' · ton vote : '+ORG13[S.vote.ballots[m.id]][1].toLowerCase():''),w/2,by+44)}
 c.textAlign='left';c.fillStyle='#111';c.font=`bold ${clamp(w*.018,13,20)}px monospace`;c.fillText(m.eaten?'avalé · frappez sa gorge !':m.alive?'♥ '+Math.max(0,Math.round(m.hp))+'  · bravoure '+Math.round(m.valor):'✕ tombé · tu regardes '+C.who.name,w*.04,bot);
 c.textAlign='right';c.fillText(W.name+' '+(m.reload>0?'· recharge':m.ammo+'/'+W.mag),w*.96,bot);
 // delegates' ranking and the feed
 c.textAlign='left';c.font=`${clamp(w*.011,10,13)}px monospace`;const ord=[...S.players].sort((a,b)=>score13(b)-score13(a));ord.slice(0,5).forEach((p,i)=>{c.fillStyle=p.alive&&!p.eaten?'#222':'#aaa';c.fillText((i+1)+'. '+p.name+' ('+p.nat+') '+Math.round(score13(p))+(p.bot?'':' ◂'),w*.03,(tall?h*.24:h*.2)+i*16)});
 c.textAlign='right';c.font=`${clamp(w*.011,10,13)}px Georgia`;S.feed.filter(k=>S.t-k.t<6).slice(-5).forEach((k,i)=>{c.fillStyle=k.ta?'#9b0f1b':'#333';c.fillText(k.a+'  ✕  '+k.b+'  ('+k.w+')',w*.97,(tall?h*.34:h*.2)+i*17)});
 // SOS markers at the edge when the pilot in trouble is off-screen
 for(const s of S.sos){const T=S.players[s.who];if(T===m)continue;const v=P12(T.x,T.y,T.z);if(v&&v[0]>0&&v[0]<w&&v[1]>0&&v[1]<h)continue;const a=Math.atan2(-(T.z-m.z)*Math.cos(C.yaw)+(T.x-m.x)*Math.sin(C.yaw)*-1,(T.x-m.x)*Math.cos(C.yaw)-(T.z-m.z)*Math.sin(C.yaw));
  const ex=w/2+Math.cos(a)*w*.42,ey=h/2+Math.sin(a)*h*.38;c.fillStyle='#9b0f1b';c.textAlign='center';c.font=`bold ${clamp(w*.014,11,16)}px Georgia`;c.fillText('SOS '+T.name+(s.need>2?' ×'+s.need:''),clamp(ex,60,w-60),clamp(ey,h*.2,h*.85))}
 if(S.sos.some(s=>s.who===m.id)){c.fillStyle='#9b0f1b';c.textAlign='center';c.font=`italic bold ${clamp(w*.02,13,22)}px Georgia`;const s=S.sos.find(s=>s.who===m.id);c.fillText('SOS lancé · '+s.helpers.length+' / '+s.need+' délégués arrivent'+(s.dome?' · dôme levé !':''),w/2,h*.78)}
 else{const near=S.sos.find(s=>Math.hypot(S.players[s.who].x-m.x,S.players[s.who].y-m.y,S.players[s.who].z-m.z)<12);if(near){c.fillStyle='#555';c.textAlign='center';c.font=`italic ${clamp(w*.014,11,16)}px Georgia`;c.fillText('F : rejoindre le dôme de '+S.players[near.who].name,w/2,h*.78)}}
 if(S.banner&&S.banner.t<3.5){c.textAlign='center';c.globalAlpha=Math.min(1,(3.5-S.banner.t)/.6);c.fillStyle='white';c.fillRect(0,h*.36,w,h*.09);c.fillStyle=S.banner.win===1?'#9b0f1b':'#111';c.font=`italic bold ${clamp(w*.024,13,28)}px Georgia`;c.fillText(S.banner.text,w/2,h*.415);c.globalAlpha=1}
 c.restore()}
