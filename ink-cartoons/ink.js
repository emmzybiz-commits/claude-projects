// Ink-cartoon toolkit: everything is a pure function of time, drawn on a 2D canvas.
const W=1080,H=1920,INK='#1a1016';
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lerp=(a,b,p)=>a+(b-a)*p, cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ramp=(t,a,b)=>cl((t-a)/(b-a)), eo=p=>1-Math.pow(1-p,3), ei=p=>p*p*p, eio=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const back=p=>{const c=1.9;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
// smooth closed/open curve through points; a point with third value 1 is a sharp corner
function curve(pts,closed=true){const p=new Path2D(),n=pts.length,g=i=>closed?pts[(i+n)%n]:pts[cl(i,0,n-1)];
 p.moveTo(pts[0][0],pts[0][1]);const m=closed?n:n-1;
 for(let i=0;i<m;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),k=1/6,kb=b[2]?0:k,kc=c[2]?0:k;
  p.bezierCurveTo(b[0]+(c[0]-a[0])*kb,b[1]+(c[1]-a[1])*kb,c[0]-(d[0]-b[0])*kc,c[1]-(d[1]-b[1])*kc,c[0],c[1]);}
 if(closed)p.closePath();return p}
const ell=(x,y,a,b,r=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,r,0,7);return p};
const poly=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p};
function ink(c,p,w=6,col=INK){c.strokeStyle=col;c.lineJoin=c.lineCap='round';c.lineWidth=w;c.stroke(p);c.save();c.translate(w*.22,w*.28);c.lineWidth=w*.8;c.stroke(p);c.restore()}
function fill(c,p,f){c.fillStyle=f;c.fill(p)}
function within(c,p,fn){c.save();c.clip(p);fn();c.restore()}
function shp(c,p,f,w=6,inside){fill(c,p,f);if(inside)within(c,p,inside);if(w)ink(c,p,w)}
const line=(c,pts,w=4,col=INK)=>ink(c,curve(pts,false),w,col);
function at(c,x,y,s,r,fn){c.save();c.translate(x,y);c.rotate(r||0);Array.isArray(s)?c.scale(s[0],s[1]):c.scale(s,s);fn();c.restore()}
function glow(c,x,y,r,col,a=1){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.globalAlpha=a;c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function vgrad(c,y0,y1,stops){const g=c.createLinearGradient(0,y0,0,y1);stops.forEach(([o,k])=>g.addColorStop(o,k));return g}
function cv(w,h){const k=document.createElement('canvas');k.width=w;k.height=h;return k}
const cache={};function cached(k,w,h,fn){if(!cache[k]){const q=cv(w,h);fn(q.getContext('2d'));cache[k]=q}return cache[k]}
function blurred(k,b,w,h,fn){return cached(k,w,h,c=>{const q=cv(w,h);fn(q.getContext('2d'));c.filter=`blur(${b}px)`;c.drawImage(q,-b,-b,w+2*b,h+2*b)})}
function paper(c,x,y,w,h,seed,a=.10,n=500){const r=rng(seed);c.save();for(let i=0;i<n;i++){c.globalAlpha=a*r();c.fillStyle=r()<.5?'#000':'#fff';const l=20+r()*160;c.fillRect(x+r()*w,y+r()*h,l,1+r()*3)}c.restore()}
function hatch(c,pts,n,seed,len=11,w=3,col=INK,ang=1.2){const r=rng(seed),p=curve(pts),b=pts.reduce((a,q)=>[Math.min(a[0],q[0]),Math.min(a[1],q[1]),Math.max(a[2],q[0]),Math.max(a[3],q[1])],[1e9,1e9,-1e9,-1e9]);
 within(c,p,()=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();for(let i=0;i<n;i++){const x=lerp(b[0],b[2],r()),y=lerp(b[1],b[3],r()),a=ang+(r()-.5)*.7,l=len*(.5+r()*.7);c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}c.stroke()})}

// ---------- faces (unit: head about 460 tall, centred on 0,0) ----------
function eye(c,x,y,r,{open=1,lx=0,ly=0,lid='#e58c80',pr=.2,tilt=0,bag=1}={}){
 c.save();c.translate(x,y);c.rotate(tilt);
 const e=ell(0,0,r,r*.92);shp(c,e,'#f6efe0',0,()=>{c.fillStyle='rgba(90,60,120,.28)';c.fillRect(-r,-r,2*r,r*.55);fill(c,ell(lx*r*.55,ly*r*.5,r*pr,r*pr*1.1),INK);
  if(open<1){const yy=-r+2*r*(1-open)*.95;c.fillStyle=lid;c.fillRect(-r*1.2,-r*1.2,r*2.4,yy+r*1.2);c.restore&&0;line(c,[[-r*1.1,yy-r*.06],[0,yy+r*.06],[r*1.1,yy-r*.06]],r*.1)}});
 ink(c,e,r*.1);if(bag){line(c,[[-r*.8,r*1.0],[0,r*1.32],[r*.8,r*1.02]],r*.06);line(c,[[-r*.5,r*1.38],[0,r*1.55],[r*.45,r*1.4]],r*.05)}
 c.restore()}
function grin(c,x,y,w,h,{gold=[],open=0,seed=1,teeth=7,col='#efe2b0'}={}){ // crescent grin with uneven teeth
 const top=[[x-w,y-h*.55,1],[x-w*.5,y-h*.02],[x,y+h*.1],[x+w*.5,y-h*.02],[x+w,y-h*.55,1]];
 const bot=[[x+w*.62,y+h*.62+open],[x,y+h+open*1.2],[x-w*.62,y+h*.62+open]];const p=curve([...top,...bot]);
 shp(c,p,'#4a0d18',0,()=>{if(open>20)fill(c,ell(x,y+h+open*.95,w*.5,open*.5+10),'#c4485a');const r=rng(seed);
  for(let row=0;row<2;row++)for(let i=0;i<teeth;i++){const tw=2*w/teeth,tx=x-w+i*tw+2,u=(i+.5)/teeth*2-1,cy=y+(row?h*(1-.55*u*u)+open*1.15:-h*.6*u*u*.9+h*.08);const hh=h*(.5+r()*.16);
   const q=curve([[tx+2,cy+(row?8:-34),1],[tx+tw-3,cy+(row?8:-34),1],[tx+tw-5,cy+(row?-hh:hh)],[tx+6,cy+(row?-hh:hh)]]);shp(c,q,gold.includes(row*teeth+i)?'#f2bd2c':col,w*.018)}});
 ink(c,p,w*.05);line(c,[[x-w*1.1,y-h*.95],[x-w*1.03,y-h*.55],[x-w*1.12,y-h*.2]],w*.035);line(c,[[x+w*1.1,y-h*.95],[x+w*1.03,y-h*.55],[x+w*1.12,y-h*.2]],w*.035)}
function gape(c,x,y,w,h,{tongue=1,col='#efe2b0'}={}){const p=curve([[x-w,y-h*.5],[x,y-h],[x+w,y-h*.5],[x+w*.85,y+h*.55],[x,y+h],[x-w*.85,y+h*.55]]);
 shp(c,p,'#3c0a16',0,()=>{if(tongue)shp(c,ell(x,y+h*.95,w*.68,h*.5),'#c4485a',w*.03);for(let i=0;i<5;i++){const tw=w*2/5.5;shp(c,poly([[x-w+tw*.25+i*tw,y-h*1.1],[x-w+tw*1.15+i*tw,y-h*1.1],[x-w+tw*1.08+i*tw,y-h*.52+((i*37)%3)*h*.05],[x-w+tw*.32+i*tw,y-h*.52]]),col,w*.025)}});ink(c,p,w*.07)}
function ear(c,x,y,s,skin,sh){at(c,x,y,[s,Math.abs(s)],0,()=>{const p=curve([[0,-52],[38,-66],[62,-28],[52,24],[22,58],[0,44]]);shp(c,p,skin,6,()=>fill(c,ell(4,10,30,46),sh));line(c,[[12,-34],[42,-36],[40,4],[20,22]],4)})}

// MALLOY: long, thin, huge red nose, bowler hat, wild grey tufts
const MS={skin:'#f39a8b',sh:'#c9636c',nose:'#e2493f',hair:'#cfd3d8',hairS:'#8f97ab'};
function malloy(c,e={}){const {open=1,lx=0,ly=0,mouth='smile',mo=0,brow=0,hat=1,frost=0,k=MS,tack=0,drip=0,hatY=0,blush=1}=e;
 // hair behind
 for(const s of[-1,1])shp(c,curve([[s*120,-120],[s*215,-105],[s*180,-60,1],[s*232,-20],[s*182,0,1],[s*205,60],[s*140,50],[s*118,-20]]),k.hair,6,()=>fill(c,curve([[s*110,-20],[s*200,-30],[s*210,70],[s*110,70]]),k.hairS));
 ear(c,132,-10,1,k.skin,k.sh);ear(c,-132,-10,-1,k.skin,k.sh);
 const f=[[0,-215],[112,-190],[140,-80],[134,30],[142,110],[112,215],[52,272],[0,284],[-52,272],[-112,215],[-142,110],[-134,30],[-140,-80],[-112,-190]];const F=curve(f);
 shp(c,F,k.skin,8,()=>{fill(c,curve([[60,-230],[170,-200],[170,300],[-40,310],[40,240],[96,130],[84,0]]),k.sh);
  if(hat){c.fillStyle='rgba(90,30,70,.38)';c.fillRect(-200,-230,400,106)}
  if(blush)for(const s of[-1,1]){c.save();c.globalAlpha=.75;c.filter='blur(6px)';fill(c,ell(s*88,58,44,30),'#e8574f');c.restore()}
  hatch(c,[[-130,95],[-60,120],[60,120],[130,95],[115,215],[50,280],[-50,280],[-115,215]],170,7,11,3,'#5c2b3a')});
 // wrinkles
 for(let i=0;i<3;i++)line(c,[[-70+i*6,-118+i*22-brow*8],[0,-128+i*22-brow*10],[70-i*6,-116+i*22-brow*8]],3.2);
 line(c,[[-118,60],[-104,98],[-112,136]],3.5);line(c,[[118,60],[104,98],[112,136]],3.5);
 eye(c,-60,-32,43,{open,lx,ly,lid:k.skin,pr:.19});eye(c,62,-34,46,{open:cl(open*1.05),lx,ly,lid:k.skin,pr:.17});
 for(const s of[-1,1])shp(c,curve([[s*22,-92-brow*22],[s*60,-112-brow*30],[s*112,-92-brow*14],[s*122,-74-brow*10,1],[s*70,-88-brow*24],[s*24,-72-brow*18]]),k.hair,5);
 // mouth
 if(mouth=='smile')grin(c,0,158,82,40,{open:mo,seed:3,teeth:6,col:'#e9d58e'});else if(mouth=='gape')gape(c,0,185,62,56+mo);
 else if(mouth=='chew'){const m=mo;shp(c,curve([[-86,150+m*8],[-30,140],[30,142],[86,150-m*8],[60,184+m*10],[0,196+m*12],[-60,184+m*6]]),'#b8434d',7);line(c,[[-84,152+m*8],[-30,166+m*6],[30,160-m*4],[84,152-m*8]],7);}
 else line(c,[[-70,176],[-20,164],[30,166],[74,180]],8);
 if(tack)at(c,52,168,.95,.5,()=>{shp(c,poly([[-7,0],[7,0],[0,62]]),'#dfe6ef',4);shp(c,ell(0,0,26,10),'#aeb9c9',5)});
 if(drip)for(const [x,l,y]of[[-52,54,196],[6,92,222+mo],[48,40,200]])shp(c,curve([[x-6,y],[x+6,y],[x+10,y+l*drip],[x,y+15+l*drip],[x-10,y+l*drip]]),'#7dff4a',4);
 // nose
 const n=curve([[-24,-34],[20,-36],[34,20],[70,60],[58,104],[8,118],[-52,106],[-64,62],[-34,22]]);shp(c,n,k.nose,8,()=>{fill(c,curve([[20,-40],[80,40],[70,120],[-20,125],[34,88],[30,30]]),'rgba(120,10,40,.4)');fill(c,ell(-26,48,13,20,.4),'rgba(255,225,205,.75)')});
 line(c,[[-34,96],[-20,86],[-8,98]],5);line(c,[[14,98],[30,86],[42,94]],5);line(c,[[-40,70],[-28,78]],2.5);line(c,[[40,56],[50,68]],2.5);
 if(hat)at(c,0,-hatY,1,0,()=>{const b=curve([[-128,-150],[-136,-270],[-70,-342],[20,-350],[104,-318],[136,-250],[130,-150]]);shp(c,b,'#5b4334',8,()=>{fill(c,curve([[40,-360],[150,-330],[150,-140],[70,-140],[88,-250]]),'#35262a');c.fillStyle='#241a22';c.fillRect(-160,-206,320,42);hatch(c,[[-120,-160],[-120,-300],[0,-350],[120,-280],[120,-160]],50,5,16,2.5,'rgba(20,10,20,.55)',.4)});
  line(c,[[-40,-338],[-20,-300],[-46,-270]],4);shp(c,curve([[-206,-150],[-150,-176],[0,-160],[150,-178],[208,-152],[150,-128],[0,-118],[-150,-126]]),'#4b372f',8,()=>{c.fillStyle='rgba(20,10,30,.4)';c.fillRect(-210,-136,420,30)})});
 if(frost){for(const [x,y,l]of[[-150,-126,58],[-104,-122,88],[-62,-118,46],[96,-122,74],[150,-128,54],[-20,112,72],[14,116,50],[-60,262,60],[-20,280,92],[26,282,66],[64,262,44]])shp(c,poly([[x-11,y],[x+11,y],[x+1,y+l]]),'#d6f1ff',4);
  c.save();c.globalAlpha=.8;for(const s of[-1,1])shp(c,curve([[s*150,-170],[s*60,-182],[s*30,-160],[s*120,-146]]),'#eef9ff',3);c.restore()}}
function malloyBody(c,k={}){const {coat='#64794f',cs='#36473f',L=1700}=k;
 shp(c,curve([[-60,240],[60,240],[74,330],[-74,330]]),MS.sh,7);
 const b=curve([[-92,300],[-230,360],[-300,520],[-330,L,1],[330,L,1],[300,520],[230,360],[92,300],[0,350]]);
 shp(c,b,coat,9,()=>{fill(c,curve([[90,280],[340,340],[360,L+20],[40,L+20],[120,620]]),cs);for(let i=-7;i<8;i++){line(c,[[i*48,280],[i*50+8,700],[i*48,L]],5,'rgba(214,190,96,.34)');line(c,[[i*48+12,280],[i*50+20,700],[i*48+12,L]],2.5,'rgba(24,30,40,.35)')}for(let y=360;y<L;y+=52){line(c,[[-340,y],[0,y+16],[340,y]],5,'rgba(214,190,96,.28)');line(c,[[-340,y+12],[0,y+28],[340,y+12]],2.5,'rgba(24,30,40,.32)')}hatch(c,[[-300,420],[300,420],[320,900],[-320,900]],120,21,22,3,'rgba(20,15,30,.5)',1.0)});
 shp(c,curve([[-74,300],[0,372],[74,300],[40,560],[-40,560]]),'#d8c9a4',6,()=>hatch(c,[[-60,320],[60,320],[40,560],[-40,560]],24,2,16,2.5));
 shp(c,poly([[-92,296],[-160,420],[-104,440],[-40,640],[-8,470]]),coat,7);shp(c,poly([[92,296],[160,420],[104,440],[40,640],[8,470]]),cs,7);
 shp(c,curve([[-104,272],[0,330],[104,272],[122,326],[0,398],[-122,326]]),'#b23b3f',8,()=>{for(let i=-3;i<4;i++)line(c,[[i*36-10,280],[i*36+6,400]],5,'#7d2136')});
 shp(c,poly([[-222,600],[-140,590],[-132,690],[-214,700]]),'#a2794a',6);line(c,[[-222,600],[-236,588]],4);line(c,[[-140,690],[-122,704]],4)}

// GANG: five own designs sharing a rig
const GANG=[
 {n:'boss',skin:'#f08d78',sh:'#b84f5a',hair:'#2b3a78',hs:'#131a3c',w:1.12,jaw:1.25,suit:'#4a3a66',ss:'#2a2148',tie:'#e0a92e',mus:1,slick:1},
 {n:'under',skin:'#d9a6b4',sh:'#94648a',hair:'#22202c',hs:'#111',w:.78,jaw:.72,suit:'#27303f',ss:'#141a28',tie:'#111',glass:1,bald:1},
 {n:'bar',skin:'#f7a07a',sh:'#c65f52',hair:'#d9571f',hs:'#94321a',w:1.18,jaw:1.35,suit:'#e6dcc4',ss:'#a79dae',tie:'#7a2030',beard:1},
 {n:'cab',skin:'#e69a72',sh:'#a9584e',hair:'#4c3326',hs:'#2a1c1a',w:.95,jaw:1,suit:'#8a6a2f',ss:'#574021',tie:'#3a4c6b',cap:1},
 {n:'groc',skin:'#efb08e',sh:'#b56c66',hair:'#7a7f8c',hs:'#4b5063',w:1,jaw:1.05,suit:'#4f7468',ss:'#2c4745',tie:'#c5563c',walrus:1}];
function goon(c,g,e={}){const {open=.45,lx=0,ly=0,mouth='flat',brow=1,mo=0,sweat=0}=e,w=g.w,j=g.jaw,sk=g.skin;
 ear(c,136*w,0,.95,sk,g.sh);ear(c,-136*w,0,-.95,sk,g.sh);
 const f=[[0,-222],[104*w,-206],[136*w,-110],[134*w,20],[128*j*w,140],[92*j*w,232],[0,254],[-92*j*w,232],[-128*j*w,140],[-134*w,20],[-136*w,-110],[-104*w,-206]];const F=curve(f);
 shp(c,F,sk,8,()=>{fill(c,curve([[56*w,-240],[200*w,-200],[220*w,280],[-50,290],[60*j*w,205],[92*w,60]]),g.sh);
  hatch(c,[[-122*j*w,100],[0,84],[122*j*w,100],[90*j*w,232],[0,252],[-90*j*w,232]],g.beard?0:150,11,9,3,'#3c2036')});
 if(g.beard){shp(c,curve([[-138*w,20],[-104*w,70],[0,96],[104*w,70],[138*w,20],[150*w*j*.9,170],[80,300],[0,330],[-80,300],[-150*w*j*.9,170]]),g.hair,8,()=>{fill(c,curve([[60,60],[220,0],[220,340],[-20,340]]),g.hs);hatch(c,[[-160,60],[160,60],[120,320],[-120,320]],90,4,26,3.5,g.hs,1.4)})}
 // eyes + brows
 const er=mouth=='gape'||open>.9?46:36;
 for(const s of[-1,1]){eye(c,s*56*w,-40,er,{open,lx,ly,lid:sk,pr:mouth=='gape'?.13:.24});}
 if(g.glass)for(const s of[-1,1]){ink(c,ell(s*56*w,-40,er+13,er+11),7);line(c,[[s*56*w+s*(er+13),-46],[s*130*w,-54]],6)}if(g.glass)line(c,[[-12,-44],[0,-52],[12,-44]],6);
 const by=mouth=='gape'?-46:0;for(const s of[-1,1])shp(c,curve([[s*14*w,-66+brow*16+by],[s*20*w,-90+brow*14+by],[s*112*w,-112-brow*10+by],[s*122*w,-90-brow*8+by]]),g.hair,5);
 if(brow>.5)for(const s of[-1,1])line(c,[[s*9,-108],[s*13,-78]],4);
 // hair
 if(g.slick){shp(c,curve([[-146*w,-40,1],[-150*w,-170],[-96*w,-262],[10,-282],[110*w,-256],[152*w,-160],[146*w,-40,1],[126*w,-120],[84*w,-186],[0,-160,1],[-84*w,-186],[-126*w,-120]]),g.hair,8,()=>{fill(c,curve([[30,-300],[180,-280],[180,-30],[110,-60],[100,-190]]),g.hs);for(let i=-5;i<6;i++)line(c,[[i*6,-166],[i*20,-226],[i*27,-270]],3.4,'#5c78d8')})}
 else if(g.bald){for(const s of[-1,1])shp(c,curve([[s*138*w,-120],[s*158*w,-60],[s*148*w,0],[s*122*w,-20]]),g.hair,5);line(c,[[-40,-180],[0,-190],[44,-178]],3);line(c,[[-50,-156],[0,-166],[52,-154]],3)}
 else if(g.cap){shp(c,curve([[-150*w,-126],[-176*w,-220],[-80,-292],[60,-296],[176*w,-226],[150*w,-126]]),g.capc||'#c59a35',8,()=>fill(c,curve([[40,-310],[200,-260],[190,-110],[90,-110]]),g.caps||'#8a6426'));shp(c,curve([[-158*w,-132,1],[0,-158],[158*w,-132,1],[120*w,-92],[0,-108],[-120*w,-92]]),'#231c26',8);shp(c,poly([[-32,-224],[32,-224],[26,-176],[-26,-176]]),'#f3e6b0',5);line(c,[[-16,-202],[16,-202]],5)}
 else shp(c,curve([[-142*w,-60,1],[-152*w,-190],[-60,-268],[70,-262],[154*w,-186],[142*w,-60,1],[116*w,-150],[40,-184],[-50,-176],[-116*w,-150]]),g.hair,8,()=>hatch(c,[[-150,-60],[-150,-260],[150,-260],[150,-60]],60,8,24,3.5,g.hs,1.9));
 // mouth
 if(mouth=='grin')grin(c,0,150,94*w,46,{gold:[2,9,4],open:mo,seed:9,teeth:7});else if(mouth=='gape')gape(c,0,170,54*w,66+mo);
 else line(c,[[-58*w,166],[-10,154],[62*w,160]],8);
 // nose
 shp(c,curve([[-14,-36],[14,-36],[24,30],[50*w,72],[26,96],[-26,96],[-50*w,72],[-24,30]]),g.sh,7,()=>fill(c,ell(-14,40,8,28),sk));line(c,[[-22,86],[-12,76],[-4,86]],5);line(c,[[6,86],[14,76],[24,86]],5);
 if(g.mus)for(const s of[-1,1])shp(c,curve([[s*4,110],[s*50,104],[s*96*w,122],[s*50,124],[s*6,126]]),g.hs,4);
 if(g.walrus)shp(c,curve([[0,104],[56,98],[108,140],[104,186],[60,160],[0,166],[-60,160],[-104,186],[-108,140],[-56,98]]),g.hair,6,()=>hatch(c,[[-110,100],[110,100],[110,190],[-110,190]],50,3,20,3,g.hs,1.5));
 if(sweat)for(const [x,y]of[[-104,-140],[96,-96],[-120,40]])shp(c,curve([[x*w,y+sweat*50-22,1],[x*w+12,y+sweat*50+6],[x*w,y+sweat*50+18],[x*w-12,y+sweat*50+6]]),'#cdefff',4)}
function goonBody(c,g,L=1500){shp(c,poly([[-64,200],[64,200],[76,320],[-76,320]]),g.sh,7);
 shp(c,curve([[-90,276],[-270*g.w,346],[-330*g.w,500],[-350*g.w,L,1],[350*g.w,L,1],[330*g.w,500],[270*g.w,346],[90,276]]),g.suit,9,()=>{fill(c,curve([[80,260],[380,330],[400,L+20],[60,L+20],[140,640]]),g.ss);if(g.slick)for(let i=-8;i<9;i++)line(c,[[i*44,280],[i*48,L]],2.5,'rgba(220,210,255,.35)')});
 shp(c,poly([[-80,272],[0,330],[80,272],[36,620],[-36,620]]),'#efe6d2',6);shp(c,poly([[-20,334],[20,334],[34,560],[0,610],[-34,560]]),g.tie,6);
 shp(c,poly([[-88,268],[-170,400],[-110,424],[-30,700],[-14,520]]),g.suit,7);shp(c,poly([[88,268],[170,400],[110,424],[30,700],[14,520]]),g.ss,7)}
function arm(c,pts,w,col,sh,cuff){const p=curve(pts,false);c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=w+17;c.stroke(p);c.strokeStyle=sh;c.lineWidth=w;c.stroke(p);c.translate(-w*.1,-w*.13);c.strokeStyle=col;c.lineWidth=w*.72;c.stroke(p);c.restore();
 for(const q of[.45,.56]){const a=pts[1];line(c,[[a[0]-w*.3,a[1]-w*.3+q*60],[a[0]+w*.05,a[1]-w*.1+q*60]],4)}
 if(cuff){const n=pts.length,a=pts[n-2],b=pts[n-1],t=Math.atan2(b[1]-a[1],b[0]-a[0]);at(c,b[0],b[1],1,t,()=>shp(c,poly([[-w*.05,-w*.6],[w*.42,-w*.56],[w*.42,w*.56],[-w*.05,w*.6]]),cuff,7))}}
function hand(c,k,sk,sh){ // k: 'fist' | 'grip' ; about 150 wide
 if(k=='grip'){shp(c,curve([[-70,-50],[40,-62],[78,-20],[70,60],[0,84],[-66,60]]),sk,7,()=>fill(c,curve([[-70,30],[80,10],[80,100],[-70,100]]),sh));for(let i=0;i<4;i++)shp(c,curve([[-88,-58+i*33],[-10,-64+i*33],[12,-46+i*33],[-8,-30+i*33],[-86,-32+i*33]]),sk,6);shp(c,curve([[-20,-92],[40,-84],[52,-50],[10,-46],[-26,-62]]),sk,6)}
 else{shp(c,curve([[-72,-60],[60,-66],[84,0],[66,66],[-60,70],[-84,0]]),sk,7,()=>fill(c,curve([[-80,30],[90,10],[90,100],[-80,100]]),sh));for(let i=0;i<4;i++)line(c,[[-46+i*34,20],[-44+i*34,62]],5)}}
