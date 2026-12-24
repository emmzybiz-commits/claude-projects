const W=1080,H=1920,{sin,cos,PI,exp,hypot,atan2,min,max,abs,floor}=Math,TAU=2*PI;
const {DUR,berry:TB,grab:TG,flick:TF,petal:TP,thrusts:TH}=TL;
const cl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd();
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* ---------- A. movement: one smooth path, body lies on it ---------- */
const C0=[600,-560],WP=[[-420,2850],[-160,2420],[120,2010],[420,1560],[690,1120],[690,640],[400,290],[190,-60]];
for(let i=0;i<=9;i++){const a=PI+i/9*PI;WP.push([C0[0]+430*cos(a),C0[1]+430*sin(a)])}
for(let i=1;i<8;i++){const a=i/8*PI;WP.push([C0[0]+215+215*cos(a),C0[1]+215*sin(a)])}
const iG=WP.length;WP.push([...C0],[680,-820],[765,-1100],[700,-1420],[540,-1700],[460,-2000],[440,-2500],[440,-3100]);
let P=[];for(let i=0;i<WP.length-1;i++){const p=[WP[max(0,i-1)],WP[i],WP[i+1],WP[min(WP.length-1,i+2)]];for(let j=0;j<60;j++){const t=j/60;P.push([0,1].map(d=>.5*(2*p[1][d]+(p[2][d]-p[0][d])*t+(2*p[0][d]-5*p[1][d]+4*p[2][d]-p[3][d])*t*t+(3*p[1][d]-p[0][d]-3*p[2][d]+p[3][d])*t*t*t)))}}
function resample(P,st){const o=[P[0]];let a=P[0],need=st;for(let i=1;i<P.length;i++){let b=P[i],d=hypot(b[0]-a[0],b[1]-a[1]);while(d>=need){const k=need/d;a=[mix(a[0],b[0],k),mix(a[1],b[1],k)];o.push(a);d=hypot(b[0]-a[0],b[1]-a[1]);need=st}need-=d;a=b}return o}
P=resample(P,4);for(let n=0;n<3;n++)P=P.map((p,i)=>{let x=0,y=0,c=0;for(let j=-18;j<=18;j++){const q=P[cl(i+j,0,P.length-1)];x+=q[0];y+=q[1];c++}return[x/c,y/c]});P=resample(P,4);
const at=s=>{s=cl(s/4,0,P.length-1.001);const i=floor(s),k=s-i;return[mix(P[i][0],P[i+1][0],k),mix(P[i][1],P[i+1][1],k)]};
const near=(q,lo=0,hi=P.length)=>{let b=0,m=1e9;for(let i=lo;i<hi;i++){const d=hypot(P[i][0]-q[0],P[i][1]-q[1]);if(d<m){m=d;b=i}}return b*4};
const S0=near([420,1560]),SG=near(C0,floor(P.length*.45)),SF=near([490,-1850]);
const HZ=240,N=(DUR+.1)*HZ|0,thr=t=>{let v=0;for(const h of TH){const u=t-h;if(u>0)v=max(v,(1-exp(-u/.07))*exp(-1.7*u))}return v};
const raw=t=>{let v=205*(.72+.95*thr(t));v=mix(v,75,ss(18.7,19.4,t)*(1-ss(19.8,19.95,t)));if(t>19.8)v+=950*ss(19.8,20.15,t)*exp(-max(0,t-20.35)*2.3);if(t>TF)v+=520*ss(TF,TF+.15,t)*exp(-(t-TF)*1.4);return v};
let A=[0];for(let i=1;i<=N;i++)A.push(A[i-1]+raw(i/HZ)/HZ);const aG=A[TG*HZ|0],aF=A[TF*HZ|0];
const kA=(SG-S0)/aG,kB=(SF-SG)/(aF-aG);
// blend the two scales so speed has no step at the grab
const S=A.map((a,i)=>a<=aG?S0+a*kA:SG+(a-aG)*kB);console.log('scales',kA.toFixed(2),kB.toFixed(2),'len',P.length*4);
const lin=(X,t)=>{const x=cl(t*HZ,0,N-1),i=floor(x);return mix(X[i],X[i+1],x-i)};
const V=S.map((s,i)=>(S[min(N,i+6)]-S[max(0,i-6)])/((min(N,i+6)-max(0,i-6))/HZ));
let PH=[0];for(let i=1;i<=N;i++)PH.push(PH[i-1]+TAU*min(4.6,.42+V[i]/300)/HZ);
const L=560,NS=64,UM=1.42;
function spine(t){const s=lin(S,t),ph=lin(PH,t),v=lin(V,t),am=(20+46*thr(t)+26*cl(v/900))*(1);const q=[];for(let i=0;i<=NS;i++){const u=i/NS*UM;const a=at(s-u*L),b=at(s-u*L-6),d=hypot(a[0]-b[0],a[1]-b[1])||1,nx=-(a[1]-b[1])/d,ny=(a[0]-b[0])/d;const o=am*(.05+.95*cl(u/UM)**2)*sin(ph-u*4.6);q.push([a[0]+nx*o,a[1]+ny*o])}
 const n=q.map((p,i)=>{const a=q[max(0,i-1)],b=q[min(NS,i+1)],d=hypot(a[0]-b[0],a[1]-b[1])||1;return[-(a[1]-b[1])/d,(a[0]-b[0])/d]});return(u,v)=>{const x=cl(u/UM,0,.9999)*NS,i=floor(x),k=x-i;return[mix(q[i][0],q[i+1][0],k)+mix(n[i][0],n[i+1][0],k)*v,mix(q[i][1],q[i+1][1],k)+mix(n[i][1],n[i+1][1],k)*v]}}
const BERRY=at(SG+4);
/* ---------- koi drawing, everything mapped on the spine (u along, v across) ---------- */
const prof=[[0,0],[.012,17],[.04,30],[.1,45],[.2,60],[.32,68],[.45,65],[.6,51],[.75,34],[.88,21],[1,17]];
const wd=u=>{for(let i=1;i<prof.length;i++)if(u<=prof[i][0]){const a=prof[i-1],b=prof[i],k=(u-a[0])/(b[0]-a[0]);return mix(a[1],b[1],i==1?Math.sqrt(k):k*k*(3-2*k)*.4+k*.6)}return 17};
const patch=[[[.05,-.1],[.1,-.62],[.18,-.55],[.25,-.8],[.31,-.35],[.27,.2],[.2,.5],[.12,.42]],[[.38,.1],[.41,-.9],[.5,-1.1],[.58,-.5],[.62,.2],[.56,1.1],[.46,1.1],[.42,.6]],[[.74,-.9],[.82,-1.2],[.9,-.3],[.88,1.1],[.78,1.1],[.72,.3]]];
const sumi=[[.335,.55,.026],[.36,-.5,.018],[.66,-.55,.024],[.69,.45,.016]];
function blob(g,M,pts,f){g.beginPath();const n=pts.length;for(let i=0;i<n;i++){const p=[pts[(i+n-1)%n],pts[i],pts[(i+1)%n],pts[(i+2)%n]];for(let j=0;j<8;j++){const t=j/8,c=d=>.5*(2*p[1][d]+(p[2][d]-p[0][d])*t+(2*p[0][d]-5*p[1][d]+4*p[2][d]-p[3][d])*t*t+(3*p[1][d]-p[0][d]-3*p[2][d]+p[3][d])*t*t*t);const u=c(0),q=M(u,c(1)*wd(cl(u))*f);i+j?g.lineTo(...q):g.moveTo(...q)}}g.closePath()}
function body(g,M,k=1){g.beginPath();for(let i=0;i<=60;i++){const u=i/60;const p=M(u,wd(u)*k);i?g.lineTo(...p):g.moveTo(...p)}for(let i=60;i>=0;i--)g.lineTo(...M(i/60,-wd(i/60)*k));g.closePath()}
function fan(g,edge,base,n,fill,ray){g.beginPath();g.moveTo(...base(0));for(let i=0;i<=n;i++)g.lineTo(...edge(i/n));g.lineTo(...base(1));g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=ray;g.lineWidth=1.5;for(let i=0;i<=n;i+=2){const a=base(i/n),b=edge(i/n);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}}
function fins(g,M,t,flat){const f=flat||'rgba(255,238,222,.62)',r=flat||'rgba(255,255,255,.5)',ph=lin(PH,t),v=lin(V,t),fold=cl(v/800);
 for(const d of[-1,1]){const pf=(u0,len,sp,w0)=>{const a0=sp*(1-.55*fold)+.16*sin(ph*.55+d*.5-u0*3);fan(g,k=>{const a=a0+mix(-.42,.42,k),l=len*(1-.35*(2*k-1)**2)*(.93+.07*cos(k*TAU*3));return M(u0+l*cos(a)/L,d*(w0+l*sin(a)))},k=>M(u0+k*.05,d*w0*.8),14,f,r)};pf(.185,146,.98,54);pf(.54,66,.72,50);pf(.8,34,.5,26)}
 // tail: two soft lobes
 for(const d of[-1,1])fan(g,k=>{const u=1+.13+.28*(1-k)**1.15-.05*exp(-((k/.06)**2)),w=d*(5+104*(1-k)**.75)*(1-.35*fold);return M(u,w)},k=>M(.985,d*mix(15,0,k)),18,f,r)}
function koi(g,t){const M=spine(t);
 g.save();g.translate(34,46);g.filter='blur(16px)';g.globalAlpha=.42;body(g,M,.96);g.fillStyle='#021a1c';g.fill();fins(g,M,t,'rgba(2,26,28,.7)');g.restore();
 fins(g,M,t);
 g.save();body(g,M);g.fillStyle='#fff6ea';g.fill();g.clip();
 for(const p of patch){blob(g,M,p,1.03);g.fillStyle='#f0813f';g.fill();blob(g,M,p,.97);g.fillStyle='#e2471d';g.fill()}
 for(const s of sumi){blob(g,M,[0,1,2,3,4,5].map(i=>[s[0]+s[2]*cos(i*TAU/6)*(1+.3*sin(i*5)),s[1]+s[2]*9*sin(i*TAU/6)]),1);g.fillStyle='#22262b';g.fill()}
 // scales
 g.lineWidth=1.3;g.strokeStyle='rgba(120,40,10,.2)';for(let r=0;r<34;r++){const u=.2+r*.0232,w=wd(u);for(let c=-4;c<=4;c++){const v0=(c+(r%2?.5:0))*w/4.2;if(abs(v0)>w)continue;const h=w/8.4;g.beginPath();g.moveTo(...M(u-.01,v0-h));g.quadraticCurveTo(...M(u+.026,v0),...M(u-.01,v0+h));g.stroke()}}
 // round volume: darker at the lower right edge, lit on the top left (one sun)
 g.lineJoin='round';for(let i=0;i<7;i++){body(g,M,1);g.strokeStyle='rgba(70,20,30,.05)';g.lineWidth=6+i*8;g.stroke()}
 g.save();g.translate(-12,-15);g.filter='blur(15px)';g.globalAlpha=.3;body(g,M,.34);g.fillStyle='#fffbe9';g.fill();g.restore();
 g.restore();
 // gill, face, eyes, whiskers
 g.lineWidth=2.5;g.strokeStyle='rgba(120,40,20,.35)';for(const d of[-1,1]){g.beginPath();g.moveTo(...M(.115,d*46));g.quadraticCurveTo(...M(.17,d*40),...M(.165,d*12));g.stroke();
  g.beginPath();g.moveTo(...M(.012,d*15));const sw=5*sin(lin(PH,t)*.8+d);g.quadraticCurveTo(...M(.02,d*34),...M(.055,d*44+sw));g.strokeStyle='rgba(255,236,214,.95)';g.lineWidth=3;g.stroke();g.strokeStyle='rgba(120,40,20,.35)';g.lineWidth=2.5;
  let e=M(.066,d*34);g.beginPath();g.arc(...e,8.5,0,TAU);g.fillStyle='#e8c98a';g.fill();g.beginPath();g.arc(...e,6.2,0,TAU);g.fillStyle='#0d1114';g.fill();g.beginPath();g.arc(e[0]-2.2,e[1]-2.4,1.9,0,TAU);g.fillStyle='#fff';g.fill();
  const n=M(.026,d*9);g.beginPath();g.arc(...n,1.8,0,TAU);g.fillStyle='rgba(90,30,20,.6)';g.fill()}
 // dorsal fin
 const ph=lin(PH,t);g.beginPath();for(let i=0;i<=20;i++){const u=mix(.36,.68,i/20);const p=M(u,-2);i?g.lineTo(...p):g.moveTo(...p)}for(let i=20;i>=0;i--){const k=i/20,u=mix(.36,.71,k);g.lineTo(...M(u,(9+9*sin(ph*.8-k*4))*sin(PI*k**.7)))}g.closePath();g.fillStyle='rgba(255,226,206,.75)';g.fill();g.strokeStyle='rgba(150,60,30,.45)';g.lineWidth=1.6;g.stroke()}
/* ---------- sprites ---------- */
function padSprite(r,hue){const c=mk(r*2+40,r*2+40),g=c.getContext('2d');g.translate(r+20,r+20);const n=rr(.13,.2),ph=rr(0,9),R=a=>r*(1+.018*sin(a*7+ph)+.012*sin(a*13));const out=k=>{g.beginPath();g.moveTo(-r*.05,0);for(let i=0;i<=120;i++){const a=mix(n,TAU-n,i/120);g.lineTo(R(a)*k*cos(a),R(a)*k*sin(a))}g.closePath()};
 out(1);let G=g.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);G.addColorStop(0,`hsl(${hue},48%,52%)`);G.addColorStop(.55,`hsl(${hue+8},50%,36%)`);G.addColorStop(1,`hsl(${hue+18},52%,23%)`);g.fillStyle=G;g.fill();g.save();g.clip();
 for(let i=0;i<150;i++){g.beginPath();const a=rr(0,TAU),d=r*Math.sqrt(rnd());g.ellipse(d*cos(a),d*sin(a),rr(4,26),rr(3,12),a,0,TAU);g.fillStyle=rnd()<.5?'rgba(190,220,110,.05)':'rgba(5,50,40,.06)';g.fill()}
 for(let i=0;i<19;i++){const a=mix(n,TAU-n,(i+.5)/19);g.strokeStyle=`hsla(${hue-12},60%,68%,.42)`;g.lineWidth=2.6;g.beginPath();g.moveTo(0,0);const b=[r*.62*cos(a),r*.62*sin(a)];g.lineTo(...b);g.stroke();g.lineWidth=1.5;for(const s of[-.085,.085]){g.beginPath();g.moveTo(...b);g.lineTo(r*.97*cos(a+s),r*.97*sin(a+s));g.stroke()}}
 g.restore();out(.985);g.strokeStyle=`hsla(${hue-15},55%,66%,.6)`;g.lineWidth=4;g.stroke();
 for(let i=0;i<4;i++){const a=rr(.5,5.8),d=r*rr(.25,.8),x=d*cos(a),y=d*sin(a),q=rr(5,11);G=g.createRadialGradient(x-q*.3,y-q*.3,0,x,y,q);G.addColorStop(0,'rgba(255,255,255,.95)');G.addColorStop(.3,'rgba(210,240,220,.35)');G.addColorStop(1,'rgba(10,60,45,.35)');g.fillStyle=G;g.beginPath();g.arc(x,y,q,0,TAU);g.fill()}
 return c}
const blurOf=(c,b,col)=>{const o=mk(c.width+b*6,c.height+b*6),g=o.getContext('2d');g.filter=`blur(${b}px)`;g.drawImage(c,b*3,b*3);g.filter='none';g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);return o};
function lotus(r){const c=mk(r*2.6,r*2.6),g=c.getContext('2d');g.translate(r*1.3,r*1.3);const ring=(n,l,w,off,a,b)=>{for(let i=0;i<n;i++){g.save();g.rotate(off+i*TAU/n);g.shadowColor='rgba(70,0,40,.45)';g.shadowBlur=12;g.shadowOffsetX=5;g.shadowOffsetY=7;const G=g.createLinearGradient(0,0,l,0);G.addColorStop(0,a);G.addColorStop(1,b);g.fillStyle=G;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.3,-w,l*.75,-w*.9,l,0);g.bezierCurveTo(l*.75,w*.9,l*.3,w,0,0);g.fill();g.shadowColor='transparent';g.strokeStyle='rgba(200,60,120,.22)';g.lineWidth=1.4;for(const q of[-.4,0,.4]){g.beginPath();g.moveTo(l*.15,0);g.quadraticCurveTo(l*.55,q*w,l*.92,0);g.stroke()}g.restore()}};
 ring(10,r*1.05,r*.27,0,'#fff3f4','#ec7fae');ring(9,r*.82,r*.25,.3,'#fff8f4','#f39cc0');ring(7,r*.56,r*.21,.1,'#fffdf6','#f9bfd4');
 let G=g.createRadialGradient(-6,-8,2,0,0,r*.24);G.addColorStop(0,'#fff0a0');G.addColorStop(1,'#e7a321');g.fillStyle=G;g.beginPath();g.arc(0,0,r*.2,0,TAU);g.fill();for(let i=0;i<26;i++){const a=i*TAU/26;g.strokeStyle='#ffd65a';g.lineWidth=3;g.beginPath();g.moveTo(r*.17*cos(a),r*.17*sin(a));g.lineTo(r*.29*cos(a),r*.29*sin(a));g.stroke()}return c}
const PADS=[[760,880,215,96],[1010,1130,150,108],[130,1190,190,100],[-40,1450,150,112],[1010,1780,230,102],[60,1990,170,95],[70,560,150,104],[1050,330,200,98],[-150,120,210,106],[1260,60,250,100],[1330,-330,170,110],[-60,-1130,215,98],[150,-1370,130,108],[1330,-1190,220,96],[1240,-1500,150,106],[-190,-560,140,102],[455,-2130,265,97],[800,-2240,200,106],[130,-2330,200,103],[60,-1960,120,110],[930,-1950,130,99]].map(([x,y,r,h])=>{const c=padSprite(r,h);return{x,y,r,c,s:blurOf(c,14,'#01191b'),a:rr(0,TAU),p:rr(0,9)}});
const LOT=[[470,-2115,150,lotus(150)],[1090,290,95,lotus(95)]].map(l=>({x:l[0],y:l[1],r:l[2],c:l[3],s:blurOf(l[3],10,'#02201a')}));
const leaf=(()=>{const c=mk(760,300),g=c.getContext('2d');g.filter='blur(13px)';g.fillStyle='#062a20';for(let i=0;i<9;i++){g.save();g.translate(70+i*70,150);g.rotate((i%2?-1:1)*.75);g.beginPath();g.ellipse(85,0,95,24,0,0,TAU);g.fill();g.restore()}g.fillRect(40,143,640,12);return c})();
const FG=[],FG0=[[-130,1700,-.5,1],[1240,900,2.5,1],[-190,250,.35,1.1],[1300,-900,2.8,1.1],[-120,-1650,-.2,1]];
/* floor: tileable pebbles */
const floorC=mk(1024,1024);{const g=floorC.getContext('2d');g.fillStyle='#1c4f4b';g.fillRect(0,0,1024,1024);const pl=[];for(let i=0;i<620;i++){const r=mix(64,13,(i/620)**.55)*rr(.85,1.1);let x,y,n=0;do{x=rr(0,1024);y=rr(0,1024)}while(n++<30&&pl.some(q=>{const d=hypot(((x-q[0]+1536)%1024)-512,((y-q[1]+1536)%1024)-512);return d<q[2]*.72}));pl.push([x,y,r]);const a=rr(0,3),e=rr(.62,.95),h=rr(150,190),l=rr(17,38);for(const dx of[-1024,0,1024])for(const dy of[-1024,0,1024]){if(x+dx<-90||x+dx>1114||y+dy<-90||y+dy>1114)continue;g.save();g.translate(x+dx,y+dy);g.beginPath();g.ellipse(6,9,r*1.04,r*e*1.04,a,0,TAU);g.fillStyle='rgba(2,22,24,.5)';g.fill();const G=g.createRadialGradient(-r*.4,-r*.4,1,0,0,r*1.1);G.addColorStop(0,`hsl(${h},22%,${l+13}%)`);G.addColorStop(1,`hsl(${h},30%,${l-6}%)`);g.fillStyle=G;g.beginPath();g.ellipse(0,0,r,r*e,a,0,TAU);g.fill();g.restore()}}}
/* ---------- C. camera ---------- */
const zoomAt=t=>1+.03*(1-ss(0,2,t))-.09*ss(11.9,13.3,t)+.09*ss(19.0,20.0,t)*0+.23*ss(20.3,21.5,t)-.15*ss(23.2,24.7,t)+.09*ss(28.3,29.6,t);
const ctr=t=>at(lin(S,t)-.42*L);const CAM=[];{let c=[430,1500],v=[0,0],w=2.1,dt=1/HZ;const tgt=t=>{const k=ctr(t),q=at(lin(S,t)+130);let x=mix(k[0],q[0],.5),y=mix(k[1],q[1],.5);x=mix(x,540,.45);const b=ss(11.6,13.2,t)*(1-ss(21.2,23.4,t));x=mix(x,C0[0],b*.92);y=mix(y,C0[1]+30,b*.92);const e=ss(27.6,29,t);return[mix(x,500,e),mix(y,-2060,e)]};c=tgt(0);c[1]-=60;for(let i=0;i<=N;i++){const g=tgt(i*dt);for(const d of[0,1]){v[d]+=(w*w*(g[d]-c[d])-2*w*v[d])*dt;c[d]+=v[d]*dt}CAM.push([...c])}}
const camAt=t=>{const x=cl(t*HZ,0,N-1),i=floor(x),k=x-i;return[mix(CAM[i][0],CAM[i+1][0],k),mix(CAM[i][1],CAM[i+1][1],k)]};
/* ---------- B. light spot ---------- */
const spot=t=>{const k=ctr(t),h=at(lin(S,t)-60);const b=ss(TB-.15,TB+.45,t)*(1-ss(13.6,14.4,t)),g=ss(19.4,20,t)*(1-ss(22.2,23,t)),e=ss(TF+.1,TF+.9,t);let x=mix(k[0],BERRY[0],b),y=mix(k[1],BERRY[1],b);x=mix(x,mix(h[0],BERRY[0],.6),g);y=mix(y,mix(h[1],BERRY[1],.6),g);x=mix(x,LOT[0].x,e);y=mix(y,LOT[0].y,e);const r=mix(mix(mix(560,430,b),470,g),520,e);return[x,y,r]};
/* ---------- ripples: every one belongs to an action ---------- */
const RIP=[[...BERRY,TB,1],[...BERRY,TB+.22,.5],[...BERRY,TG,1.35],[...BERRY,TG+.2,1.1],[...BERRY,TG+.45,.7]];
const PET=[330,760];RIP.push([...PET,TP,.3]);for(const h of TH)if(h>.5&&h<28)RIP.push([...at(lin(S,h)-L*1.2),h+.1,.24]);{const q=at(lin(S,TF)-L*1.25);RIP.push([...q,TF+.08,1.5],[...q,TF+.3,.9])}RIP.push([...at(lin(S,0)-L),-.9,.4]);
const TAIL=at(lin(S,TF)-L*1.25);
const grad=(x,y,t)=>{let gx=0,gy=0;for(const r of RIP){const u=t-r[2];if(u<0||u>5)continue;const dx=x-r[0],dy=y-r[1],d=hypot(dx,dy)+1,q=d-300*u,e=r[3]*exp(-q*q/6400)*exp(-u*.75)*sin(q*.075);gx+=e*dx/d;gy+=e*dy/d}return[gx,gy]};
/* ---------- water shader ---------- */
const gc=mk(W,H),gl=gc.getContext('webgl',{preserveDrawingBuffer:true,antialias:false});
{const e=gl.getExtension('WEBGL_debug_renderer_info');console.log(e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'gl')}
const NR=8,sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;uniform sampler2D F,U;uniform vec2 cam;uniform float z,t;uniform vec4 R[${NR}];
float caus(vec2 p){vec2 q=mod(p*6.2831,6.2831)-250.;vec2 i=q;float c=1.;for(int n=0;n<4;n++){float T=t*.55*(1.-3.5/float(n+1));i=q+vec2(cos(T-i.x)+sin(T+i.y),sin(T-i.y)+cos(T+i.x));c+=1./length(vec2(q.x/(sin(i.x+T)/.005),q.y/(cos(i.y+T)/.005)));}c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.),0.,1.);}
void main(){vec2 s=vec2(gl_FragCoord.x,${H}.-gl_FragCoord.y),o=(s-vec2(540.,960.))/z,w=o+cam;
vec2 g=.05*vec2(sin(w.x*.011+w.y*.006+t*1.1)+.6*sin(w.y*.021-t*1.5),cos(w.y*.010-w.x*.005+t*.9)+.6*sin(w.x*.019+t*1.3));vec2 a=g;
for(int i=0;i<${NR};i++){float u=t-R[i].z;if(u>0.&&u<5.){vec2 d=w-R[i].xy;float l=length(d)+1.,q=l-300.*u;g+=d/l*R[i].w*exp(-q*q/6400.)*exp(-u*.75)*sin(q*.075);}}
vec2 fw=o*1.12+cam*.86+g*46.;vec3 c=texture2D(F,fw/1024.).rgb*vec3(.62,.86,.84)+vec3(.0,.035,.045);
float k=caus(fw/620.);c+=k*vec3(.34,.40,.27);
vec4 u=texture2D(U,(s+g*(24./(1.+1.6*length(g)))*z)/vec2(1080.,1920.));float k2=caus((w+g*20.)/520.+.3);
c=c*(1.-u.a)+u.rgb*vec3(.93,.98,.94)*(1.+k2*.28*u.a);
float sp=dot(g,normalize(vec2(-.6,-.8)));c+=vec3(.92,.98,.90)*smoothstep(.16,.95,sp)*.55;c*=1.-.32*smoothstep(.15,1.1,-sp);
c+=vec3(.10,.17,.17)*(.12+.3*smoothstep(.0,.14,dot(a,vec2(-.6,-.8))))*.6;
gl_FragColor=vec4(c,1.);}`));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
const u=n=>gl.getUniformLocation(pr,n),tex=(n,c,rep)=>{const T=gl.createTexture();gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,T);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);if(c)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);if(rep)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,rep?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)};
tex(0,floorC,true);tex(1,null,false);gl.uniform1i(u('F'),0);gl.uniform1i(u('U'),1);
/* ---------- frame ---------- */
const uc=mk(W,H),ug=uc.getContext('2d'),cv=document.getElementById('c'),g=cv.getContext('2d');
const drops=[];for(const [x,y,t0,n,f] of[[...BERRY,TG,22,1],[...TAIL,TF+.05,18,.9],[...BERRY,TB,8,.5]])for(let i=0;i<n;i++){const a=rr(0,TAU);drops.push({x,y,t0,a,v:rr(120,430)*f,h:rr(.35,.75)*(.6+.4*f),r:rr(4,11)})}
function draw(t){const cam=camAt(t),z=zoomAt(t),view=(c,par=1)=>{c.setTransform(z,0,0,z,W/2-cam[0]*par*z,H/2-cam[1]*par*z)};
 ug.setTransform(1,0,0,1,0,0);ug.clearRect(0,0,W,H);view(ug);
 const vis=(x,y,r)=>abs(x-cam[0])<W/2/z+r&&abs(y-cam[1])<H/2/z+r;
 for(const p of PADS)if(vis(p.x,p.y,p.r+150)){ug.save();ug.globalAlpha=.55;ug.translate(p.x+62,p.y+84);ug.rotate(p.a);ug.drawImage(p.s,-p.s.width/2,-p.s.height/2);ug.restore()}
 koi(ug,t);
 gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,uc);
 const rs=RIP.filter(r=>t-r[2]>0&&t-r[2]<5).sort((a,b)=>b[3]*exp(-.75*(t-b[2]))-a[3]*exp(-.75*(t-a[2]))).slice(0,NR),ra=new Float32Array(NR*4);ra.fill(-1e4);for(let i=0;i<NR;i++){if(rs[i])ra.set(rs[i],i*4);else ra.set([0,0,1e4,0],i*4)}
 gl.uniform4fv(u('R'),ra);gl.uniform2f(u('cam'),...cam);gl.uniform1f(u('z'),z);gl.uniform1f(u('t'),t);gl.drawArrays(gl.TRIANGLES,0,3);
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(gc,0,0);view(g);
 for(const p of PADS)if(vis(p.x,p.y,p.r+60)){const q=grad(p.x,p.y,t);g.save();g.globalAlpha=.4;g.translate(p.x+9+q[0]*12,p.y+13+q[1]*12);g.rotate(p.a);g.drawImage(p.s,-p.s.width/2,-p.s.height/2);g.restore();g.save();g.translate(p.x+q[0]*12+4*sin(t*.7+p.p),p.y+q[1]*12+4*cos(t*.6+p.p));g.rotate(p.a+.025*sin(t*.5+p.p)+q[0]*.03);const k=1+.02*q[1];g.scale(k,k);g.drawImage(p.c,-p.c.width/2,-p.c.height/2);g.restore()}
 for(const l of LOT)if(vis(l.x,l.y,l.r*1.5)){const q=grad(l.x,l.y,t),x=l.x+q[0]*12+3*sin(t*.7),y=l.y+q[1]*12;g.globalAlpha=.55;g.drawImage(l.s,x+18-l.s.width/2,y+26-l.s.height/2);g.globalAlpha=1;g.save();g.translate(x,y);g.rotate(.03*sin(t*.6));g.drawImage(l.c,-l.c.width/2,-l.c.height/2);g.restore()}
 {// petal floats down, lands, drifts
  const f=cl((t-(TP-2.2))/2.2),h=(1-f)*330,q=grad(...PET,t),dr=max(0,t-TP)*7,x=PET[0]+sin(f*7)*60*(1-f)+dr+q[0]*14,y=PET[1]-h*.25+q[1]*14,a=1.1+sin(f*8)*.9*(1-f)+t*.03;if(t>TP-2.2&&vis(x,y,200)){const pet=(X,Y,s,c,al)=>{g.save();g.globalAlpha=al;g.translate(X,Y);g.rotate(a);g.scale(s,s*(1-.5*abs(sin(f*11))*(1-f)));g.beginPath();g.moveTo(-34,0);g.bezierCurveTo(-14,-25,22,-21,36,0);g.bezierCurveTo(22,21,-14,25,-34,0);g.fillStyle=c;g.fill();g.restore()};const s=1+h/500;pet(x+8+h*.5,y+12+h*.7,s,'#03201f',.35*(1-h/500));pet(x,y,s,'#f7a9c6',1);pet(x-3,y-3,s*.6,'#fde3ec',.7)}}
 {// berry
  const f=t-TB;if(t>TB-.75&&t<TG){const h=f<0?1-((.75+f)/.75)**2:0,b=f>0?9*exp(-f*1.6)*sin(f*9):0,x=BERRY[0],y=BERRY[1]-h*120,s=1+h*1.5+b*.012;g.globalAlpha=.4*(1-h);g.fillStyle='#02201f';g.beginPath();g.ellipse(BERRY[0]+12+h*260,BERRY[1]+16+h*340,26*s,22*s,.6,0,TAU);g.fill();g.globalAlpha=1;const G=g.createRadialGradient(x-9*s,y-10*s,2,x,y,25*s);G.addColorStop(0,'#fff6c4');G.addColorStop(.35,'#ffc93d');G.addColorStop(1,'#d9780f');g.fillStyle=G;g.beginPath();g.arc(x,y,24*s,0,TAU);g.fill();g.strokeStyle='#5c7a24';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x+4,y-20*s);g.quadraticCurveTo(x+10,y-36*s,x+24*s,y-40*s);g.stroke()}}
 for(const d of drops){const k=(t-d.t0)/d.h;if(k<=0||k>=1)continue;const e=d.v*d.h*k,h=4*k*(1-k)*110,x=d.x+cos(d.a)*e,y=d.y+sin(d.a)*e;g.globalAlpha=.3;g.fillStyle='#02201f';g.beginPath();g.arc(x+h*.5+4,y+h*.65+6,d.r,0,TAU);g.fill();g.globalAlpha=.92;const r=d.r*(1+h/140)*(1-.4*k),G=g.createRadialGradient(x-r*.3,y-r*.3-h*.2,0,x,y-h*.2,r);G.addColorStop(0,'#fff');G.addColorStop(.5,'#cfeee2');G.addColorStop(1,'rgba(110,190,175,.6)');g.fillStyle=G;g.beginPath();g.arc(x,y-h*.2,r,0,TAU);g.fill()}
 g.globalAlpha=1;
 // focal light: warm pool, everything else about 45% darker
 const L0=spot(t);g.setTransform(1,0,0,1,0,0);const sx=(L0[0]-cam[0])*z+W/2,sy=(L0[1]-cam[1])*z+H/2,r=L0[2]*z;
 g.globalCompositeOperation='multiply';let G=g.createRadialGradient(sx,sy,r*.35,sx,sy,r*2.3);G.addColorStop(0,'#fffaf0');G.addColorStop(.35,'#c4d2cc');G.addColorStop(.7,'#7f9c9e');G.addColorStop(1,'#5a7b84');g.fillStyle=G;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='soft-light';G=g.createRadialGradient(sx,sy,0,sx,sy,r*1.2);const pk=.55+.35*ss(TG-.1,TG+.1,t)*(1-ss(22,24,t));G.addColorStop(0,`rgba(255,224,150,${pk})`);G.addColorStop(1,'rgba(255,224,150,0)');g.fillStyle=G;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 // out-of-focus leaves above the water, closer than the pads
 for(const f of FG){const x=(f[0]-540-(cam[0]-540)*1.0)*1.0,X=W/2+(f[0]-cam[0])*1.25*z,Y=H/2+(f[1]-cam[1])*1.25*z;if(Y<-700||Y>H+700)continue;g.save();g.globalAlpha=.88;g.translate(X,Y);g.rotate(f[2]+.03*sin(t*.8+f[0]));g.scale(f[3]*1.1,f[3]*1.1);g.drawImage(leaf,-60,-150);g.restore()}
}
window.shot=(t,q=.93)=>{draw(t);return cv.toDataURL('image/jpeg',q)};
window.report=()=>{let mn=1e9,tm=0,mx=0;for(let i=30;i<N-10;i++){if(V[i]<mn){mn=V[i];tm=i/HZ}mx=max(mx,V[i])}let kr=0;for(let i=20;i<P.length-20;i++){const a=P[i-10],b=P[i],c=P[i+10],d=abs(atan2(sin(atan2(c[1]-b[1],c[0]-b[0])-atan2(b[1]-a[1],b[0]-a[0])),cos(atan2(c[1]-b[1],c[0]-b[0])-atan2(b[1]-a[1],b[0]-a[0]))))/40;kr=max(kr,d)}return{minSpeed:mn,atT:tm,maxSpeed:mx,minRadius:1/kr,berry:BERRY,mouthAtGrab:at(lin(S,TG))}};
window.ready=Promise.resolve();
