const TL=window.TL,cv=document.getElementById('c'),g=cv.getContext('2d'),uc=mk(W,H),ug=uc.getContext('2d');
const pop=(t,t0,d=.3)=>{const x=(t-t0)/d;return x<0?0:1-exp(-6*x)*cos(11*x)},hit=(t,t0,k=7)=>t<t0?0:exp(-(t-t0)*k);
const cut=t=>t<4?0:t<8?1:t<12.4?2:3,talk=t=>{for(const[,a,b,s]of TL.voice)if(t>=s&&t<s+b-a)return .35+.65*abs(sin((t-s)*19));return 0},boom=t=>max(...TL.boom.map(b=>hit(t,b,8)));
const X=[0,4000,8000,12000];
// ---- paint helpers (one sun, top left)
const lg=(g,a,b,c,d,...s)=>{const G=g.createLinearGradient(a,b,c,d);s.forEach((x,i)=>G.addColorStop(i/(s.length-1),x));return G};
const rg=(g,x,y,r,...s)=>{const G=g.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r*1.05);s.forEach((c,i)=>G.addColorStop(i/(s.length-1),c));return G};
const el=(g,x,y,a,b,f,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fillStyle=f;g.fill()};
const rr2=(g,x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fillStyle=f;g.fill()};
const line=(g,p,w,c)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.lineWidth=w;g.lineCap=g.lineJoin='round';g.strokeStyle=c;g.stroke()};
const curve=(g,a,b,c,w,s)=>{g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.lineWidth=w;g.lineCap='round';g.strokeStyle=s;g.stroke()};
const sha=(g,c='rgba(0,24,26,.5)',b=18,x=12,y=17)=>{g.shadowColor=c;g.shadowBlur=b;g.shadowOffsetX=x;g.shadowOffsetY=y},nos=g=>{g.shadowColor='transparent'};
const eye=(g,x,y,r,t,k=0)=>{sha(g,'rgba(0,0,0,.4)',8,4,6);el(g,x,y,r,r,rg(g,x,y,r,'#fff','#fff','#c9d3dc'));nos(g);const a=t*4+k,px=x+r*.28*cos(a),py=y-r*.25+r*.2*sin(a*1.3);el(g,px,py,r*.55,r*.58,'#0c0f14');el(g,px-r*.2,py-r*.22,r*.17,r*.17,'#fff')};
const strokes=(g,fn,n,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';for(let i=0;i<n;i++){const[x,y,dx,dy]=fn(i);g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke()}};
const h1=i=>{const x=sin(i*127.1+3)*43758.5;return x-floor(x)};
// ---- characters: seen from above, heading = up (-y)
const GOAT={under(g,t,a){for(const[x,y,p]of[[-1,-95,0],[1,-95,PI],[-1,150,PI],[1,150,0]]){const s=sin(t*15.7/2+p)*a.pad,fx=x*(205+20*s),fy=y-70*s;line(g,[[x*95,y],[x*170,y-25*s],[fx,fy]],46,'#ddd6c6');line(g,[[x*95,y-6],[x*165,y-30*s-6]],22,'#fff8ea');el(g,fx,fy-6,30,36,rg(g,fx,fy,34,'#6b5a52','#1b1412'),x*.4)}line(g,[[0,190],[14*sin(t*16),250]],26,'#efe8d8')},
 over(g,t,a){const e=a.eng,jx=e*4*sin(t*95);g.save();g.translate(jx,0);
  sha(g);rr2(g,0,40,270,360,34,lg(g,-135,-140,135,220,'#ff9a45','#f0560e','#a52f04'));nos(g);
  for(let i=0;i<9;i++){rr2(g,0,130+i*10,190,5,2,'#5b1a04')}
  sha(g,'rgba(60,10,0,.55)',12,8,11);rr2(g,0,5,190,190,36,lg(g,-95,-90,95,100,'#ff5a4a','#cf1414','#7b0508'));nos(g);g.globalAlpha=.55;rr2(g,-32,-52,90,18,9,'#ffd5cc');g.globalAlpha=1;
  sha(g,'rgba(40,0,0,.6)',8,6,8);el(g,38,30,32,32,rg(g,38,30,32,'#777','#1a1a1c'));nos(g);line(g,[[20,30],[56,30]],7,'#555');
  sha(g,'rgba(0,10,10,.5)',12,8,12);g.beginPath();g.roundRect(-152,-150,304,384,30);g.lineWidth=20;g.strokeStyle='#17181b';g.stroke();line(g,[[-152,-60],[152,-60]],0.1,'#000');nos(g);line(g,[[-155,-120],[-155,200]],4,'#74797f');line(g,[[-120,-153],[120,-153]],4,'#74797f');
  sha(g,'rgba(0,0,0,.5)',10,6,9);line(g,[[95,215],[100,275]],34,'#868c94');nos(g);line(g,[[88,215],[93,270]],9,'#dfe5ea');el(g,101,284,15,10,'#17181b');
  // neck + head
  const hx=10*sin(t*7.85),hy=-a.hop*18;sha(g);el(g,hx*.4,-175,72,92,lg(g,-70,-250,70,-100,'#fffdf5','#d8cfbc'));
  for(const d of[-1,1]){g.save();g.translate(hx+d*70,-262+hy);g.rotate(d*(.35+.12*sin(t*9)));el(g,d*48,0,64,25,'#efe6d5');nos(g);el(g,d*50,2,44,14,'#f3a3a8');g.restore();sha(g)}
  el(g,hx,-278+hy,84,92,rg(g,hx,-278+hy,92,'#ffffff','#f3ecdd','#c5b9a2'));el(g,hx,-352+hy,54,60,rg(g,hx,-352+hy,60,'#fffdf6','#eee3d0','#c9b99e'));nos(g);
  strokes(g,i=>{const u=h1(i)*TAU,r=30+45*h1(i+50);return[hx+r*cos(u)*.95,-268+hy+r*sin(u),4*cos(u),12+4*sin(u)]},60,'rgba(150,132,104,.35)',2.2);
  for(const d of[-1,1]){sha(g,'rgba(60,40,20,.5)',10,7,10);curve(g,[hx+d*30,-258+hy],[hx+d*46,-190+hy],[hx+d*98,-150+hy],27,'#8b673c');nos(g);curve(g,[hx+d*28,-260+hy],[hx+d*42,-196+hy],[hx+d*90,-157+hy],8,'#d1a86c');for(let i=1;i<6;i++){const k=i/6,q=j=>(1-k)**2*[hx+d*30,-258+hy][j]+2*k*(1-k)*[hx+d*46,-190+hy][j]+k*k*[hx+d*98,-150+hy][j];el(g,q(0),q(1),13,3,'rgba(60,38,16,.55)',d*(.3-k))}}
  eye(g,hx-46,-318+hy,33,t);eye(g,hx+46,-318+hy,33,t,1);
  const m=a.k;el(g,hx,-392+hy,30,8+22*m,'#5a1018');if(m>.05)el(g,hx+4,-404+hy-10*m,15,8+16*m,'#ff8291');el(g,hx-15,-372+hy,5,7,'#4b3a30');el(g,hx+15,-372+hy,5,7,'#4b3a30');g.restore();
  if(e)for(let i=0;i<7;i++){const f=(t*1.1+i/7)%1,s=1-ss(.6,1,f);g.globalAlpha=.75*s*e;const x=101+60*f+18*sin(f*6+i),y=290+210*f,r=22+72*f;el(g,x,y,r,r,rg(g,x,y,r,'#9a9ba3','#5c5d66','rgba(60,61,70,.35)'))}g.globalAlpha=1}};
const SNAIL={under(){},over(g,t,a){const w=i=>9*sin(i*.9-t*7);g.beginPath();const pts=[];for(let i=0;i<=16;i++){const k=i/16;pts.push([70*(1-k)**.45+w(i)*.5+14,-170+k*560])}
  sha(g);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));[...pts].reverse().forEach(p=>g.lineTo(-p[0],p[1]));g.closePath();g.fillStyle=lg(g,-80,0,80,0,'#ffdcb0','#e8a877','#a9683f');g.fill();
  const hx=12*sin(t*5),hy=-26*a.hop;line(g,[[0,-150],[hx*.6,-245+hy]],116,'#dd9d6c');nos(g);line(g,[[-22,-160],[hx*.6-22,-250+hy]],36,'rgba(255,226,186,.7)');sha(g);el(g,hx,-290+hy,84,78,rg(g,hx,-290+hy,84,'#ffe6c4','#eeb381','#b97547'));
  for(const d of[-1,1])line(g,[[hx+d*34,-330+hy],[hx+d*(62+6*sin(t*6)),-430+hy]],24,'#e3a473');nos(g);
  for(let i=0;i<26;i++)el(g,hx+62*(h1(i)-.5)*2*.8,-285+hy+100*(h1(i+9)-.5),4+5*h1(i+4),4+4*h1(i+5),'rgba(160,92,50,.22)');
  eye(g,hx-(62+6*sin(t*6)),-440+hy,42,t);eye(g,hx+(62+6*sin(t*6)),-440+hy,42,t,1);
  g.beginPath();g.moveTo(hx-36,-346+hy);g.quadraticCurveTo(hx,-372-26*a.k+hy,hx+36,-346+hy);g.quadraticCurveTo(hx,-346+8*a.k+hy,hx-36,-346+hy);g.fillStyle='#6d1420';g.fill();
  g.save();g.translate(0,95);g.rotate(.045*sin(t*7.85));const s=1+.1*a.honk;g.scale(s,s);
  for(const x of[-1,1])for(const y of[-135,140]){sha(g,'rgba(0,20,0,.45)',10,8,12);rr2(g,x*152,y,34,92,14,'#1a1b1e');nos(g);for(let i=0;i<5;i++)rr2(g,x*160,y-36+i*18,14,5,2,'#44474d')}
  sha(g,'rgba(0,20,10,.6)',26,20,28);rr2(g,0,0,304,500,48,lg(g,-150,-250,150,250,'#ffe25e','#ffc107','#c27c00'));nos(g);
  rr2(g,-132,6,10,420,5,'#17181b');rr2(g,132,6,10,420,5,'#17181b');rr2(g,-114,6,8,420,4,'#17181b');rr2(g,114,6,8,420,4,'#17181b');
  rr2(g,0,-212,230,44,18,lg(g,-110,-230,110,-190,'#8fc3e0','#1d3d58','#0f2436'));rr2(g,0,226,200,26,12,'#16324a');line(g,[[-88,-222],[-50,-206]],7,'rgba(255,255,255,.7)');
  for(const x of[-1,1]){el(g,x*112,-246,24,13,rg(g,x*112,-246,24,'#fffef0','#ffeaa0','#e2a92a'));if(a.honk>.05){g.globalAlpha=.55*a.honk;const G=g.createRadialGradient(x*112,-270,5,x*130,-430,200);G.addColorStop(0,'#fff6b8');G.addColorStop(1,'rgba(255,246,184,0)');g.fillStyle=G;g.beginPath();g.moveTo(x*112,-250);g.lineTo(x*112-90,-600);g.lineTo(x*112+110,-600);g.fill();g.globalAlpha=1}}
  sha(g,'rgba(70,40,0,.5)',12,8,12);for(const x of[-82,-28,28,82])rr2(g,x,25,9,330,4,'#26282c');for(const y of[-130,-30,75,180])rr2(g,0,y,196,9,4,'#26282c');
  rr2(g,-32,-55,120,130,20,lg(g,-90,-120,30,10,'#ff6b5a','#d01a1a','#840a0c'));nos(g);line(g,[[-60,-116],[-60,8]],8,'#5e0608');line(g,[[-6,-116],[-6,8]],8,'#5e0608');sha(g,'rgba(70,40,0,.5)',12,8,12);el(g,22,95,78,62,rg(g,22,95,78,'#fffdf2','#e8dcc0','#ab9a74'),.3);nos(g);curve(g,[-10,60],[22,78],[62,66],6,'#8c7a52');
  line(g,[[-138,-200],[-138,190]],5,'rgba(255,255,255,.6)');g.restore()}};
const FRIDGE={under(g,t,a){for(const d of[-1,1]){const s=sin(t*7.85+d)*a.pad,x=d*80+18*s,y=430+10*s*d;line(g,[[d*70,280],[x,y]],24,'#e88a12');for(const f of[-.6,0,.6])line(g,[[x,y],[x+52*sin(f),y+52*cos(f)]],15,'#f79a1c')}},
 over(g,t,a){const wing=.5+.5*sin(t*7.85);for(const d of[-1,1]){g.save();g.translate(d*160,-130);g.rotate(d*(-.95+.75*wing*(.5+a.k*.6)));sha(g);el(g,d*30,110,56,140,lg(g,-50,0,70,200,'#ffffff','#e4e9ee','#a9b5c1'));nos(g);for(let i=0;i<4;i++)curve(g,[d*30-40,70+i*38],[d*30,100+i*40],[d*30+40,70+i*38],5,'rgba(120,138,158,.45)');g.restore()}
  sha(g,'rgba(0,24,26,.55)',26,18,26);rr2(g,0,30,370,560,44,lg(g,-185,-250,185,310,'#d4fff4','#79e3cf','#2f9c8c'));nos(g);
  const o=a.door;if(o>0){rr2(g,0,115,310,350,22,lg(g,0,-60,0,290,'#f4ffff','#aeeaff','#5cc0e6'));for(const y of[25,125,225]){rr2(g,0,y+44,306,9,4,'#7da9bb');rr2(g,0,y+38,306,3,1,'#fff')}
   for(let i=0;i<4;i++){sha(g,'rgba(20,70,95,.5)',8,5,7);el(g,-105+i*70,36,24,31,rg(g,-105+i*70,36,30,'#fff','#fff1dc','#d9b78e'));el(g,-105+i*70+(i%2?4:-4),i%2?238:235,i%2?26:24,i%2?26:30,i%2?rg(g,-101+i*70,238,26,'#ff9d8a','#e02a20','#8d0c0c'):rg(g,-109+i*70,235,28,'#fff','#fff1dc','#d9b78e'))}
   rr2(g,-60,133,80,66,10,lg(g,-100,100,-20,170,'#ffe27a','#f1a51d'));el(g,60,136,44,34,rg(g,60,136,44,'#c9f59a','#57ad35','#22661a'));nos(g);
   g.globalCompositeOperation='screen';const G=g.createRadialGradient(0,115,30,0,115,480);G.addColorStop(0,`rgba(170,240,255,${.55*min(1,o)})`);G.addColorStop(1,'rgba(120,220,255,0)');g.fillStyle=G;g.beginPath();g.arc(0,115,480,0,TAU);g.fill();g.globalCompositeOperation='source-over'}
  // lower door, hinge on the left edge; width follows cos so it swings up and over
  {const c=cos(min(1.15,o)*2.55),hw=340*c;g.save();g.translate(-170,115);sha(g,'rgba(0,30,30,.45)',10+20*o,6+18*o,8+24*o);g.beginPath();const lift=46*sin(min(1,o)*2.55);g.moveTo(0,-185);g.lineTo(hw,-185-lift);g.lineTo(hw,185+lift);g.lineTo(0,185);g.closePath();g.lineJoin='round';g.lineWidth=20;const f=c>0?lg(g,0,-185,hw,185,'#c4fff1','#6edcc8','#3fae9d'):lg(g,0,-185,hw,185,'#ffffff','#cfe9ee','#8db9c4');g.strokeStyle=f;g.fillStyle=f;g.stroke();nos(g);g.fill();if(c>.15)line(g,[[hw-34*c,-120],[hw-34*c,10]],16*c+3,'#dfe6ea');else if(c<0){for(const y of[-90,30])line(g,[[hw*.15,y],[hw*.85,y]],9,'#8fb2bd')}g.restore()}
  sha(g,'rgba(0,40,40,.4)',10,6,8);rr2(g,0,-160,350,140,28,lg(g,-170,-230,170,-90,'#d8fff6','#7fe6d3','#45b3a2'));line(g,[[128,-200],[128,-125]],15,'#e6ecef');nos(g);el(g,-110,-170,20,20,'#ff5f7c');g.globalAlpha=.6;rr2(g,-20,-216,240,10,5,'#fff');g.globalAlpha=1;
  const hx=10*sin(t*7.85),hy=-22*a.hop;sha(g);el(g,hx*.5,-275,86,72,lg(g,-80,-330,80,-220,'#fff','#d5dce3'));el(g,hx,-345+hy,82,84,rg(g,hx,-345+hy,86,'#ffffff','#f4f6f8','#b8c3ce'));nos(g);
  strokes(g,i=>{const u=h1(i)*TAU,r=30+40*h1(i+20);return[hx+r*cos(u),-338+hy+r*sin(u),3*cos(u),11]},50,'rgba(130,146,164,.35)',2.4);
  sha(g,'rgba(80,0,0,.5)',10,6,9);for(const[y,r]of[[-292,24],[-322,30],[-356,27]])el(g,hx,y+hy,r*.82,r,rg(g,hx,y+hy,r,'#ff8a7a','#e01f22','#8c0810'));
  const m=a.k;g.beginPath();g.moveTo(hx-28,-412+hy);g.lineTo(hx-4,-470-6*m+hy);g.lineTo(hx+28,-412+hy);g.closePath();g.lineJoin='round';g.lineWidth=10;g.strokeStyle=g.fillStyle=lg(g,hx-28,-470+hy,hx+28,-410+hy,'#ffd061','#f08a0c');g.stroke();g.fill();nos(g);if(m>.05)el(g,hx,-428+hy,17,5+13*m,'#7a1a10');
  eye(g,hx-46,-388+hy,32,t);eye(g,hx+46,-388+hy,32,t,1)}};
const CH=[GOAT,SNAIL,FRIDGE];
const base=t=>{const hop=abs(sin(PI*t/.4));return{hop,k:talk(t),eng:0,pad:1,honk:0,door:0}};
// ---- stage: where everyone is
function cast(t){const S=cut(t),a=base(t),j=boom(t);
 if(S==0){a.eng=ss(1.55,1.75,t);const v=t<1.6?150*t:240+430*(t-1.6);a.pad=.8+.4*a.eng;return[{c:0,x:60*sin(t*1.7),y:-v,r:.13*cos(t*1.7)+.03*sin(t*31)*a.eng,s:1.12+.06*j,a}]}
 if(S==1){const u=t-4;a.honk=max(hit(t,7.2,5),hit(t,7.55,5));return[{c:1,x:X[1]+20-14*u,y:70-26*u-60*a.honk,r:-.22+.03*sin(t*3),s:.98+.05*a.honk+.05*j,a}]}
 if(S==2){a.door=t<10?0:cl(pop(t,10,.4),0,1.15);return[{c:2,x:X[2]+30*sin(t*1.4),y:110+26*cos(t*1.1),r:.14*sin(t*1.5)+(t>10?.025*sin(t*60)*hit(t,10,.6):0),s:.98+.06*j,a}]}
 const o=(t-12.4)*.5-.5;return[0,1,2].map(i=>{const s=TL.snaps[i],h=t>s?max(0,sin(PI*cl((t-s)/.38))):0,al=t>14.4?1:0,A=base(t);A.k=t>=s&&t<s+.45||al?.9*abs(sin(t*17)):0;A.eng=i==0?.5:0;A.hop*=1+.6*al;const th=[PI*.80,PI*.2,-PI/2][i]+.16*sin(t*1.8);return{c:i,x:X[3]+[325,325,285][i]*cos(th),y:[325,325,410][i]*sin(th)+40,r:.16*sin(t*7.85+i*2),s:.56*(1+.3*h+.06*al*A.hop),a:A,h}})}
const PADS=[[-420,120,180,96,0],[430,-260,210,104,0],[-470,-620,150,110,0],[480,-1050,190,98,0],[-430,-1300,220,102,0],[420,560,150,108,0],[-380,760,170,100,0],[500,-1700,180,96,0],[-480,-1950,170,106,0],
 [0,130,640,92,1],[-560,-760,190,104,1],[520,-800,230,108,1],[560,960,200,100,1],[-540,1000,150,110,1],
 [-520,-560,210,100,2],[520,-640,180,106,2],[-560,700,190,96,2],[540,860,220,104,2],[-470,1050,110,110,2],
 [0,-370,250,98,3],[-285,265,250,104,3],[285,265,250,92,3],[-560,-560,150,108,3],[560,-600,160,100,3],[-520,900,190,98,3],[520,930,170,106,3]].map(([x,y,r,h,s])=>{const c=padSprite(r,h);return{x:x+X[s],y,r,c,s:blurOf(c,14,'#01191b'),a:rr(0,TAU),p:rr(0,9),S:s}});
const LOT=[[X[1]-400,-560,120],[X[0]-450,-560,100],[X[2]+510,-600,115],[X[3],40,105],[X[1]+480,820,105]].map(([x,y,r])=>{const c=lotus(r);return{x,y,r,c,s:blurOf(c,10,'#02201a')}});
const RIP=[];const R=(x,y,t,a)=>RIP.push([x,y,t,a]);R(0,0,-.5,.6);for(let i=0;i<11;i++){const t=.4+i*.33,q=t<1.6?150*t:240+430*(t-1.6);if(t<4)R(60*sin(t*1.7),-q+190,t,t<1.6?.45:.8)}R(0,-240,1.6,1.3);
R(X[1],120,7.2,1.1);R(X[1],120,7.55,1.1);for(const t of[8,8.9,9.6,11.2,11.9])R(X[2]+30*sin(t*1.4),110,t,.6);R(X[2],110,10,1.7);R(X[2],110,10.25,1.1);R(X[3],40,12.4,1);TL.snaps.forEach((s,i)=>R(X[3]+[-285,285,0][i],[265,265,-370][i],s+.34,1));R(X[3],40,14.6,1.5);
const grad=(x,y,t)=>{let a=0,b=0;for(const r of RIP){const u=t-r[2];if(u<0||u>5)continue;const dx=x-r[0],dy=y-r[1],d=hypot(dx,dy)+1,q=d-300*u,e=r[3]*exp(-q*q/6400)*exp(-u*.75)*sin(q*.075);a+=e*dx/d;b+=e*dy/d}return[a,b]};
const drops=[];for(const[x,y,t0,n,f]of[[0,-60,1.6,22,1],[X[2],110,10,26,1.25],[X[1],60,7.2,10,.7],[X[3],40,14.6,24,1.2]])for(let i=0;i<n;i++)drops.push({x,y,t0,a:rr(0,TAU),v:rr(420,900)*f,h:rr(.4,.8),r:rr(5,13)});
function camera(t){const S=cut(t),u=t-TL.cuts[S],b=boom(t);let x=X[S],y=0,z=1;if(S==0){const c=cast(t)[0];x=c.x*.4;y=c.y+(t>1.6?-60*ss(1.6,2.4,t):0)+-40;z=.92+.04*u;if(t>1.6&&t<2.5){y=c.y-190;z=1.35}}
 if(S==1){y=-125;z=.92+.015*u;if(t>5.45&&t<7.15){x-=0;y=-265;z=1.3+.07*(t-5.45)}}
 if(S==2){y=30;z=.95;if(t>9.45&&t<10){y=-190;z=1.55}if(t>=10)z=.9+.035*(t-10)}
 if(S==3){y=-115;z=.93+.01*u}
 z*=1+.07*b+.25*hit(u,0,14);return{x:x+9*b*sin(t*83),y:y+9*b*cos(t*71),z}}
function word(g,s,x,y,size,col,k,rot=0){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.font=`${size}px Impact`;const w=g.measureText(s).width+size*.2,z=min(1,985/w,1030/w/k);g.scale(z,z);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.2;g.strokeStyle='#06201f';sha(g,'rgba(0,0,0,.45)',14,0,10);g.strokeText(s,0,0);nos(g);g.fillStyle=col;g.fillText(s,0,0);g.restore()}
const NAMES=[['CAPRETTINO','GENERATORINO','#fff6ea','#ff8a3d',.1,.68],['LUMACONE','AUTOBUSSONE','#fff6ea','#ffd21c',4.08,4.62],['POLLASTRO','FRIGORASTRO','#fff6ea','#7df5e0',8.08,8.62]];
const SUBS=[[1.7,2.45,'BÈÈÈ BÈÈÈ!'],[2.62,3.95,'BRUM BRUM BRUM!'],[5.5,6.25,'LENTISSIMO...'],[6.3,7.12,'LENTISSIMOOO...'],[7.2,7.95,'BIP BIP!'],[9.5,10,'COCCODÈ!'],[10.05,11.6,'BRR BRR!'],[11.65,12.4,'FREDDISSIMO!']];
const NR0=8;
window.shot=t=>{const S=cut(t),C=camera(t),z=C.z,cam=[C.x,C.y],who=cast(t),view=c=>c.setTransform(z,0,0,z,W/2-cam[0]*z,H/2-cam[1]*z);
 const vis=p=>abs(p.x-cam[0])<W/2/z+p.r*1.3&&abs(p.y-cam[1])<H/2/z+p.r*1.3;
 ug.setTransform(1,0,0,1,0,0);ug.clearRect(0,0,W,H);view(ug);
 for(const p of PADS)if(vis(p)){ug.save();ug.globalAlpha=.55;ug.translate(p.x+62,p.y+84);ug.rotate(p.a);ug.drawImage(p.s,-p.s.width/2,-p.s.height/2);ug.restore()}
 if(S==0||S==2)for(const p of who){ug.save();ug.translate(p.x+60,p.y+80);ug.rotate(p.r);ug.filter='blur(16px)';rr2(ug,0,0,330*p.s,640*p.s,120,'rgba(1,24,26,.5)');ug.restore();ug.save();ug.translate(p.x,p.y);ug.rotate(p.r);ug.scale(p.s,p.s);CH[p.c].under(ug,t,p.a);ug.restore()}
 gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,uc);
 const w=r=>r[3]*exp(-.75*(t-r[2])),rs=RIP.filter(r=>t>r[2]&&t-r[2]<5&&abs(r[0]-X[S])<1500).sort((a,b)=>w(b)-w(a)).slice(0,NR0),ra=new Float32Array(NR0*4);for(let i=0;i<NR0;i++)ra.set(rs[i]||[0,0,1e4,0],i*4);
 gl.uniform4fv(u('R'),ra);gl.uniform2f(u('cam'),...cam);gl.uniform1f(u('z'),z);gl.uniform1f(u('t'),t);gl.drawArrays(gl.TRIANGLES,0,3);
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(gc,0,0);view(g);
 for(const p of PADS)if(vis(p)){const q=p.r>400?[0,0]:grad(p.x,p.y,t);g.save();g.globalAlpha=.4;g.translate(p.x+9+q[0]*12,p.y+13+q[1]*12);g.rotate(p.a);g.drawImage(p.s,-p.s.width/2,-p.s.height/2);g.restore();g.save();g.translate(p.x+q[0]*12+4*sin(t*.7+p.p),p.y+q[1]*12+4*cos(t*.6+p.p));g.rotate(p.a+.02*sin(t*.5+p.p));g.drawImage(p.c,-p.c.width/2,-p.c.height/2);g.restore()}
 if(S==1){const p=who[0];g.save();g.translate(p.x,p.y);g.rotate(p.r);g.globalAlpha=.35;rr2(g,0,620,90,520,45,lg(g,-45,0,45,0,'rgba(255,255,255,.1)','#f4ffe8','rgba(255,255,255,.1)'));g.restore()}
 for(const l of LOT)if(vis(l)){const q=grad(l.x,l.y,t),x=l.x+q[0]*12,y=l.y+q[1]*12,k=S==3&&abs(l.x-X[3])<9?1+.12*exp(-((t%.4)/.4)*4):1;g.globalAlpha=.55;g.drawImage(l.s,x+18-l.s.width/2,y+26-l.s.height/2);g.globalAlpha=1;g.save();g.translate(x,y);g.scale(k,k);g.rotate(S==3?t*.4:.03*sin(t*.6));g.drawImage(l.c,-l.c.width/2,-l.c.height/2);g.restore()}
 for(const p of who){g.save();g.translate(p.x,p.y);g.rotate(p.r);g.scale(p.s,p.s);if(S==3)CH[p.c].under(g,t,p.a);CH[p.c].over(g,t,p.a);g.restore()}
 for(const d of drops){const k=(t-d.t0)/d.h;if(k<=0||k>=1||abs(d.x-X[S])>1500)continue;const e=190+d.v*d.h*k,h=4*k*(1-k)*130,x=d.x+cos(d.a)*e,y=d.y+sin(d.a)*e,r=d.r*(1+h/140)*(1-.4*k);el(g,x+h*.5+4,y+h*.6+6,d.r,d.r,'rgba(2,32,31,.3)');el(g,x,y-h*.2,r,r,rg(g,x,y-h*.2,r,'#fff','#cfeee2','rgba(110,190,175,.6)'))}
 // warm pool of light on the character
 const f=S<3?who[0]:{x:X[3],y:20},tgt=S==3?1.35:1;g.setTransform(1,0,0,1,0,0);const sx=(f.x-cam[0])*z+W/2,sy=(f.y-60-cam[1])*z+H/2,r=600*tgt;
 g.globalCompositeOperation='multiply';let G=g.createRadialGradient(sx,sy,r*.45,sx,sy,r*2.2);G.addColorStop(0,'#fffaf0');G.addColorStop(.35,'#cbd8d2');G.addColorStop(.7,'#86a3a5');G.addColorStop(1,'#5a7b84');g.fillStyle=G;g.fillRect(0,0,W,H);g.globalCompositeOperation='soft-light';G=g.createRadialGradient(sx,sy,0,sx,sy,r);G.addColorStop(0,'rgba(255,224,150,.4)');G.addColorStop(1,'rgba(255,224,150,0)');g.fillStyle=G;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 const bt=exp(-((t%.4)/.4)*4);
 if(S<3){const[a,b,c,d,t1,t2]=NAMES[S],j=boom(t)*6;word(g,a,540+j*sin(t*90),250,160,c,pop(t,t1),-.03);word(g,b,540,420,170,d,pop(t,t2)*(1+.04*bt),.02)}
 for(const[a,b,x]of SUBS)if(t>=a&&t<b)word(g,x,540,1610,130,'#fff6ea',pop(t,a,.22)*(1+.04*sin(t*40)),.02*sin(t*20));
 if(S==3){word(g,'CHI VINCE?',540,250,190,'#fff6ea',pop(t,12.5)*(1+.05*bt),-.03);[[-285,520,'1','#ff8a3d'],[285,520,'2','#ffd21c'],[290,-330,'3','#7df5e0']].forEach(([x,y,s,c],i)=>word(g,s,(X[3]+x-cam[0])*z+W/2,(y-cam[1])*z+H/2,180,c,pop(t,TL.snaps[i])*(1+.3*hit(t,TL.snaps[i],6))));word(g,'COMMENT 1, 2 OR 3',540,1740,115,'#fff6ea',pop(t,14.4))}
 const fl=max(...TL.cuts.slice(1).map(c=>hit(t,c,16)));if(fl>.02){g.fillStyle=`rgba(235,255,245,${fl*.75})`;g.fillRect(0,0,W,H)}
 return cv.toDataURL('image/jpeg',.93)};
window.report=()=>({ok:1,talk:1});window.ready=Promise.resolve();
