const W=1080,H=1920,{sin,cos,PI,exp,hypot,atan2,min,max,abs,floor}=Math,TAU=2*PI;
const cl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd();
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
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
/* floor: tileable pebbles */
const floorC=mk(1024,1024);{const g=floorC.getContext('2d');g.fillStyle='#1c4f4b';g.fillRect(0,0,1024,1024);const pl=[];for(let i=0;i<620;i++){const r=mix(64,13,(i/620)**.55)*rr(.85,1.1);let x,y,n=0;do{x=rr(0,1024);y=rr(0,1024)}while(n++<30&&pl.some(q=>{const d=hypot(((x-q[0]+1536)%1024)-512,((y-q[1]+1536)%1024)-512);return d<q[2]*.72}));pl.push([x,y,r]);const a=rr(0,3),e=rr(.62,.95),h=rr(150,190),l=rr(17,38);for(const dx of[-1024,0,1024])for(const dy of[-1024,0,1024]){if(x+dx<-90||x+dx>1114||y+dy<-90||y+dy>1114)continue;g.save();g.translate(x+dx,y+dy);g.beginPath();g.ellipse(6,9,r*1.04,r*e*1.04,a,0,TAU);g.fillStyle='rgba(2,22,24,.5)';g.fill();const G=g.createRadialGradient(-r*.4,-r*.4,1,0,0,r*1.1);G.addColorStop(0,`hsl(${h},22%,${l+13}%)`);G.addColorStop(1,`hsl(${h},30%,${l-6}%)`);g.fillStyle=G;g.beginPath();g.ellipse(0,0,r,r*e,a,0,TAU);g.fill();g.restore()}}}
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
