// Round 6 « Le mirage des flamants »: a glide down the lagoon between giant flamingos.
// The round is a crossing of mosquito swarms (round6-bugs.js); when the last swarm is behind you, Round 7 begins.
// The pilot moves left/right (Q/D, ← →) and up/down (Z/S, ↑ ↓); on a phone, drag in any direction.
let lagoon=null;
function startLagoon(){
 round=6;roundSelect.value='6';R4=null;R5=null;scope=null;armed=false;
 keys.clear();drag=null;x=tx=y=ty=bank=distance=attack=kickTime=grace=0;
 lagoon={wave:0,flash:0,bugs:[],swarm:null,next:2.2,cracks:[],shake:0,sting:0,log:[],done:false};
 canvas.classList.remove('r5','r5intro','r5play','r5horse');canvas.classList.add('lagoon');
 get('#hint').textContent=mobile?'Glisse dans tous les sens : feinte les moustiques.':'Q / D · Z / S (ou flèches) : feinte les moustiques.';
 stats();
}
function stepLagoon(dt){
 const s=lagoon;
 tx=clamp(tx+dt*2.8*(keys.has('ArrowRight')-keys.has('ArrowLeft')),-1.75,1.75);
 ty=clamp(ty+dt*3.4*(keys.has('ArrowUp')-keys.has('ArrowDown')),-1,1);
 x+=(tx-x)*Math.min(1,dt*8);y+=(ty-y)*Math.min(1,dt*8);bank=clamp((tx-x)*.85,-.38,.38);
 distance+=dt*4.2;s.flash=Math.max(0,s.flash-dt);
 if(typeof stepBugs6==='function')stepBugs6(dt);
}
// the pilot's height on screen: y=+1 lifts him, y=-1 drops him
function pilotY6(){return h*.34+h*.29-y*h*.2}
// Side profile in ink. The lifted foot folds backward while the supporting leg meets its reflection.
function lagoonBird(px,py,k,side,shadow){
 c.save();c.translate(px,py);c.scale(k*side,k*(shadow?-.32:1));c.lineWidth=1.35;
 c.strokeStyle=shadow?'#aaa':'#222';c.fillStyle=shadow?'#ccc':'white';
 c.beginPath();c.moveTo(-6,-78);c.lineTo(-5,-42);c.lineTo(-9,0);c.lineTo(0,0);
 c.moveTo(3,-79);c.lineTo(13,-56);c.lineTo(-5,-39);c.lineTo(-3,-32);c.stroke();
 c.beginPath();c.moveTo(-30,-83);c.bezierCurveTo(-18,-88,-16,-105,-1,-103);
 c.bezierCurveTo(12,-103,13,-86,23,-96);c.bezierCurveTo(32,-111,10,-122,16,-137);
 c.bezierCurveTo(23,-151,41,-145,39,-134);c.lineTo(35,-128);c.lineTo(32,-136);
 c.bezierCurveTo(21,-150,15,-135,22,-123);c.bezierCurveTo(39,-91,22,-77,9,-77);
 c.bezierCurveTo(-8,-71,-13,-82,-30,-83);c.closePath();c.fill();c.stroke();
 if(!shadow){line([[33,-136],[39,-135],[35,-128],[33,-136]]);c.fillStyle='#222';c.fill();
 line([[-24,-85],[-8,-91],[2,-98]]);line([[-17,-84],[-5,-88],[4,-94]]);c.fillRect(30,-140,1.8,1.8)}
 c.restore();
}
function drawLagoon(){
 const horizon=h*.34,unit=Math.min(w*.22,h*.36),cx=w*.5-x*unit*.20,s=lagoon;
 // a short tremble of the whole picture when a mosquito hits the screen
 const sh=s.shake>0?s.shake/.3:0;c.save();if(sh)c.translate(Math.sin(time*97)*7*sh,Math.cos(time*83)*5*sh);
 c.fillStyle='white';c.fillRect(-20,-20,w+40,h+40);c.strokeStyle='#aaa';c.lineWidth=1;
 line([[-20,horizon],[w+20,horizon]]);
 for(let i=0;i<18;i++){const t=((i+distance*.09)%18)/18,sy=horizon+t*t*h*.65;
 const dx=(i*179.3)%w;c.strokeStyle='#ddd';line([[dx,sy],[dx+5+31*t,sy]])}
 for(let i=25;i>=0;i--){
  const z=i*8+8-distance%8,scale=8/(z+4),floor=horizon+h*.65*scale;
  for(const side of [-1,1]){const bx=cx+side*unit*3.5*scale,k=unit*.040*scale;
   lagoonBird(bx,floor,k,-side,true);lagoonBird(bx,floor,k,-side,false)}
 }
 if(typeof drawBugs6==='function')drawBugs6(cx,unit,horizon,'far');
 c.strokeStyle='#161616';pilot(cx+x*unit,pilotY6(),Math.min(w,h)*.00155);
 if(typeof drawBugs6==='function')drawBugs6(cx,unit,horizon,'near');
 c.restore();
 // the screen itself: cracks stay fixed here while the lagoon moves on behind them
 if(typeof drawCracks6==='function')drawCracks6();
}
