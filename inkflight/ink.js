function line(points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
function oval(x,y,a,b){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();c.stroke()}
// another flyer: a tiny figure hanging under a two-blade rotor. Same local units as pilot(), ~0.75 scale.
function flyer(o){
 const [a,b]=project(o.x,o.y,o.z),s=Math.abs(project(o.x+1,o.y,o.z)[0]-a)/103*.75;
 if(s<.03)return;
 c.save();c.translate(a,b);c.scale(s,s);c.rotate(o.roll+o.tilt*.35);
 c.strokeStyle='#171717';c.fillStyle='white';c.lineWidth=2.6;
 // rotor pivots on the bar and tilts further than the body: that tilt is the tell
 c.save();c.translate(0,-30);c.rotate(o.tilt*.75);line([[0,0],[0,-10]]);oval(0,-10,26,5);
 for(let i=0;i<2;i++){const q=o.spinA+i*Math.PI;c.beginPath();c.moveTo(0,-10);
  c.quadraticCurveTo(14*Math.cos(q-.3),-10+3*Math.sin(q-.3),25*Math.cos(q),-10+4.5*Math.sin(q));
  c.quadraticCurveTo(14*Math.cos(q+.35),-10+3*Math.sin(q+.35),0,-10);c.fillStyle='#171717';c.fill()}
 c.restore();c.fillStyle='white';
 line([[-9,-30],[9,-30]]);line([[-8,-30],[-3,-14]]);
 if(o.state==='passed')line([[3,-14],[13+4*Math.sin(o.wave*15),-25]]);else line([[8,-30],[3,-14]]); // lets go to wave once you're clear
 oval(0,-21,5.2,5.6);line([[0,-15.5],[0,4]]);
 for(const d of [-.13,.13]){const g=o.leg+d,k=[Math.sin(g)*8,4+Math.cos(g)*8],bend=g+.25+o.legV*.04;line([[0,4],k,[k[0]+Math.sin(bend)*8,k[1]+Math.cos(bend)*8]])}
 c.restore()
}
let rotorA=null; // Round 4 drives the rotor itself (crows jam it)
function pilot(x,h,sc=shipScale){c.save();c.translate(x,h);c.scale(sc,sc);c.rotate(bank+Math.sin(time*3)*.023);c.lineWidth=2.6;c.fillStyle='white';
line([[-35,-33],[-34,-45],[32,-47],[34,-34],[-35,-33]]);line([[-24,-34],[-23,-27],[-17,-27],[-17,-34]]);line([[17,-34],[17,-27],[23,-27],[24,-34]]);
line([[0,-46],[0,-54]]);
oval(0,-55,42,8);
for(let i=0;i<4;i++){
 const a=(rotorA??time*16)+i*Math.PI/2;
 c.beginPath();c.moveTo(0,-55);
 c.quadraticCurveTo(24*Math.cos(a-.32),-55+5*Math.sin(a-.32),39*Math.cos(a),-55+7*Math.sin(a));
 c.quadraticCurveTo(24*Math.cos(a+.38),-55+5*Math.sin(a+.38),0,-55);
 c.fillStyle='#171717';c.fill()
}
c.fillStyle='white';oval(0,-55,4,2);
for(let i=0;i<3;i++)line([[-27+i*6,-42],[-28+i*6,-37]]);
oval(18,-40,10,4);
if(armed){line([[20,-39],[29,-47],[35,-49],[33,-43],[24,-36],[20,-39]])}

oval(0,-12,7.8,8.3);line([[-20,-27],[-17,-13],[-2,-3],[-5,16],[-18,26],[-20,34]]);if(kickTime>0){line([[-5,16],[13,19],[30,11],[36,12]]);line([[26,22],[35,18]])}else line([[-5,16],[8,23],[3,36]]);
if(attack>0){line([[-2,-3],[17,-4],[31,-8]]);oval(34,-8,4,4)}else line([[-2,-3],[12,-12],[20,-27]]);c.restore()}
