const TL=window.TL,W=1080,H=1920,{sin,cos,PI,min,max,abs,floor,exp,hypot}=Math;
const cl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const pop=(t,t0,d=.3)=>{const x=(t-t0)/d;return x<0?0:1-exp(-6*x)*cos(11*x)};
const hit=(t,t0,k=7)=>t<t0?0:exp(-(t-t0)*k);
const FS=`#version 300 es
precision highp float;out vec4 O;uniform vec2 R;uniform vec3 ro,ta;uniform float fov,T,B;
#define S SCN
uniform vec4 G,N,F;uniform float roll;
// G/N/F: yaw, bounce, mouth, extra
float D,M;vec3 Q;void U(float d,float m,vec3 q){if(d<D){D=d;M=m;Q=q;}}
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float x,float y){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*h)-mix(x,y,h);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float frame(vec3 p,vec3 b,float e){p=abs(p)-b;vec3 q=abs(p+e)-e;return min(min(length(max(vec3(p.x,q.y,q.z),0.))+min(max(p.x,max(q.y,q.z)),0.),length(max(vec3(q.x,p.y,q.z),0.))+min(max(q.x,max(p.y,q.z)),0.)),length(max(vec3(q.x,q.y,p.z),0.))+min(max(q.x,max(q.y,p.z)),0.));}
float cyx(vec3 p,float r,float h){vec2 d=vec2(length(p.yz)-r,abs(p.x)-h)+.04;return min(max(d.x,d.y),0.)+length(max(d,0.))-.04;}
float cyy(vec3 p,float r,float h){return cyx(p.yxz,r,h);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.+i.z*113.;
#define h1(x) fract(sin(x)*43758.5)
return mix(mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y),mix(mix(h1(n+113.),h1(n+114.),f.x),mix(h1(n+170.),h1(n+171.),f.x),f.y),f.z);}
void goat(vec3 p,float s,vec4 a){
 float b=length(p-vec3(0,1.6,0))-2.15;if(b>.5){U(b*s,0.,p);return;}
 p.xz*=r2(a.x);float eng=a.w;p.x+=sin(T*95.)*.012*eng;float d;vec3 q;
 vec3 g=p;g.y-=a.y;
 d=box(g-vec3(0,1.15,0),vec3(.5,.42,.8),.08);U(d*s,1.,g-vec3(0,1.15,0));
 U(frame(g-vec3(0,1.2,0),vec3(.6,.6,.92),.04)*s-.012*s,2.,g);
 d=box(g-vec3(0,1.72,-.1),vec3(.4,.15,.55),.1);U(d*s,3.,g);
 U(cyy(g-vec3(0,1.92,-.3),.12,.06)*s,2.,g);
 U(cap(g,vec3(.3,1.25,-.85),vec3(.34,1.55,-1.2),.1,.12)*s,4.,g);
 for(int i=0;i<4;i++){float sx=i<2?-1.:1.,sz=(i==0||i==3)?1.:-1.;float w=sin(T*15.7+(i==0||i==3?0.:PI_))*.2;
  vec3 k=vec3(sx*.38,.2+max(0.,w)*.7,sz*.6+w);d=cap(p,vec3(sx*.34,.85+a.y,sz*.6),k,.17,.12);U(d*s,5.,p);U(ell(p-k+vec3(0,.08,-.04),vec3(.16,.13,.2))*s,6.,p);}
 vec3 h=g;h.y-=a.y*.7;h.x-=sin(T*7.85)*.06;
 d=cap(g,vec3(0,1.4,.72),vec3(0,2.08,1.1)+vec3(sin(T*7.85)*.06,a.y*.7,0),.32,.25);d=smin(d,ell(h-vec3(0,2.36,1.22),vec3(.38,.38,.42)),.15);d=smin(d,ell(h-vec3(0,2.17,1.6),vec3(.24,.2,.28)),.14);
 q=h;q.x=abs(q.x);vec3 e=q-vec3(.52,2.38,1.1);e.xy*=r2(.45);d=smin(d,ell(e,vec3(.28,.075,.12)),.08);
 d=smin(d,cap(h,vec3(0,1.98,1.7),vec3(.0,1.58,1.75),.11,.02),.06);
 U(d*s,5.,h);
 d=min(cap(q,vec3(.15,2.65,1.12),vec3(.27,3.,.95),.1,.075),cap(q,vec3(.27,3.,.95),vec3(.42,3.12,.62),.075,.02));U(d*s,7.,h);
 U((length(q-vec3(.2,2.5,1.5))-.17)*s,8.,q-vec3(.2,2.5,1.5));
 U(ell(h-vec3(0,2.07,1.82),vec3(.14,.02+.13*a.z,.1))*s,9.,h);
 if(a.z>.1)U(ell(h-vec3(.02,2.03-.06*a.z,1.9),vec3(.08,.04,.1))*s,10.,h);
 U((length(q-vec3(.07,2.26,1.86))-.03)*s,6.,h);
}
void snail(vec3 p,float s,vec4 a){
 float b=length(p-vec3(0,1.2,0))-2.05;if(b>.5){U(b*s,0.,p);return;}
 p.xz*=r2(a.x);float d;vec3 q=p;q.y*=1.5;
 d=cap(q,vec3(0,.22,-1.5),vec3(0,.3,1.),.1,.42)/1.5+.018*sin(p.z*14.-T*9.);
 vec3 off=vec3(0,a.y*.6,a.y*.5);
 d=smin(d,cap(p,vec3(0,.35,.95),vec3(0,1.35,1.5)+off,.34,.26),.3);d=smin(d,ell(p-off-vec3(0,1.55,1.6),vec3(.42,.38,.4)),.15);
 vec3 h=p-off,k=h;k.x=abs(k.x);float w=sin(T*6.)*.05;
 d=smin(d,cap(k,vec3(.16,1.8,1.62),vec3(.32+w,2.35,1.7),.09,.06),.08);U(d*s,18.,p);
 U((length(k-vec3(.32+w,2.45,1.72))-.22)*s,8.,k-vec3(.32+w,2.45,1.72));
 vec3 m=h-vec3(0,1.45,1.93);m.y-=m.x*m.x*1.6*(1.-a.z);U(ell(m,vec3(.2,.03+.12*a.z,.12))*s,9.,h);
 vec3 u=p-vec3(0,1.32+a.y*.4,-.32);u.xy*=r2(sin(T*7.85)*.05);
 U(box(u,vec3(.66,.68,1.05),.17)*s,11.,u);
 U(box(u-vec3(0,.74,-.1),vec3(.45,.04,.7),.03)*s,2.,u);U(box(u-vec3(-.12,.88,-.3),vec3(.25,.12,.35),.05)*s,3.,u);U(ell(u-vec3(.15,.9,.35),vec3(.22,.16,.22))*s,19.,u);
 vec3 o=u;o.x=abs(o.x)-.66;o.z=abs(o.z+.02)-.62;o.y+=.62;U(cyx(o,.27,.1)*s,12.,o);
 vec3 l=u;l.x=abs(l.x);U(ell(l-vec3(.42,-.3,1.05),vec3(.13,.13,.06))*s,15.,u);
}
void fridge(vec3 p,float s,vec4 a){
 float b=length(p-vec3(0,1.85,.1))-2.1;if(b>.5){U(b*s,0.,p);return;}
 p.xz*=r2(a.x);p.x+=sin(T*80.)*.018*a.w;float d;vec3 q=p;q.x=abs(q.x);
 float st=sin(T*15.7)*.12;vec3 f=vec3(.28,.08+max(0.,st*sign(p.x)),.05);
 d=cap(q,vec3(.26,.85,0),f,.065,.055);d=min(d,cap(q,f,f+vec3(0,-.02,.32),.055,.03));d=min(d,cap(q,f,f+vec3(.17,-.02,.24),.055,.03));d=min(d,cap(q,f,f+vec3(-.17,-.02,.24),.055,.03));U(d*s,13.,p);
 vec3 g=p-vec3(0,a.y,0);
 d=box(g-vec3(0,1.7,0),vec3(.6,.98,.45),.07);vec3 c=g-vec3(0,1.42,.2);d=max(d,-box(c,vec3(.5,.6,.45),.03));U(d*s,14.,c);
 U(box(g-vec3(0,1.38,.05),vec3(.5,.02,.33),.01)*s,4.,g);U(box(g-vec3(0,.9,.05),vec3(.5,.02,.33),.01)*s,4.,g);
 vec3 e=g-vec3(0,1.51,.25);e.x-=clamp(floor(e.x/.24+.5),-1.,1.)*.24;U(ell(e,vec3(.09,.12,.09))*s,19.,g);
 e=g-vec3(0,1.04,.25);U(ell(e-vec3(-.2,0,0),vec3(.13))*s,3.,g);U(ell(e-vec3(.15,0,0),vec3(.17,.14,.14))*s,19.,g);
 U(box(g-vec3(0,2.4,.5),vec3(.6,.26,.055),.04)*s,17.5,g-vec3(0,2.4,.5));
 vec3 o=g-vec3(-.6,1.42,.5);o.xz*=r2(-a.w*2.0);o.x-=.6;U(box(o,vec3(.6,.68,.055),.04)*s,17.5,o);
 U(cap(o,vec3(.47,.1,.1),vec3(.47,.5,.1),.035,.035)*s,4.,o);U(cap(g,vec3(.47,2.28,.6),vec3(.47,2.52,.6),.035,.035)*s,4.,g);
 vec3 h=g-vec3(sin(T*7.85)*.05,a.y*.6,sin(T*15.7)*.05);vec3 k=h;k.x=abs(k.x);
 d=cap(g,vec3(0,2.6,0),vec3(0,3.05,.05),.36,.24);d=smin(d,length(h-vec3(0,3.2,.1))-.35,.12);U(d*s,16.,h);
 d=smin(length(h-vec3(0,3.52,.3))-.12,length(h-vec3(0,3.6,.1))-.15,.06);d=smin(d,length(h-vec3(0,3.54,-.12))-.12,.06);d=min(d,ell(k-vec3(.06,2.92,.42),vec3(.07,.13,.06)));U(d*s,17.,h);
 d=cap(h,vec3(0,3.17,.38),vec3(0,3.13+.08*a.z,.78),.13,.02);d=min(d,cap(h,vec3(0,3.1-.03*a.z,.38),vec3(0,3.07-.2*a.z,.66),.09,.02));U(d*s,13.,h);
 U((length(k-vec3(.19,3.33,.33))-.15)*s,8.,k-vec3(.19,3.33,.33));
 vec3 w=g;w.x=abs(w.x);w-=vec3(.62,2.15,0);w.xy*=r2(-.35-.9*abs(sin(T*7.85))*(.4+a.z));w.y+=.42;d=ell(w,vec3(.11,.52,.33));U(d*s,16.,w);
}
float far(vec3 p){ // props behind
 return 0.;}
void map(vec3 p){D=1e3;M=0.;

#if S==0
 goat(p,1.,G);
  U(p.y+.04*sin(p.x*1.7)*sin(p.z*1.3),20.,p);
  if(p.z<-2.5){vec3 q=p;q.z+=7.;float i=floor(q.x/4.+.5);q.x-=i*4.;q.z+=2.*hs(vec2(i,1));U(cap(q,vec3(0),vec3(0,2.2,0),.28,.2)*.9,21.,q);float d=length(q-vec3(0,3.2,0))-1.15;d=smin(d,length(q-vec3(.8,2.7,.2))-.8,.3);d=smin(d,length(q-vec3(-.8,2.8,.1))-.75,.3);U((d+.09*sin(q.x*7.)*sin(q.y*7.)*sin(q.z*7.))*.75,22.,p);}
  for(int i=0;i<4;i++){float f=fract(T*1.1+float(i)*.25);vec3 c=vec3(.34,1.6+G.y,-1.25);c.xz=c.xz*r2(-G.x);c+=vec3(sin(f*5.+float(i))*.2,f*2.,-f*.9);if(G.w>.05)U((length(p-c)-(.1+.42*f)*G.w*(1.-smoothstep(.75,1.,f))+.04*sin(p.x*13.)*sin(p.y*13.)*sin(p.z*13.))*.7,23.,p);}

#elif S==1
 snail(p,1.,N);U(p.y,24.,p);
  if(p.z<-2.2){vec3 q=p;q.z+=7.5;q.x+=T*.25;float i=floor(q.x/3.+.5);q.x-=i*3.;float h=1.6+2.6*hs(vec2(i,3));U(box(q-vec3(0,h,0),vec3(1.25,h,1.3),.05)*.9,25.+.1*floor(hs(vec2(i,7))*4.),q);}

#elif S==2
 fridge(p,1.,F);U(p.y+.1*sin(p.x*1.3+1.)*sin(p.z*1.1),26.,p);
  if(p.z<-2.){vec3 q=p;q.z+=6.5;float i=floor(q.x/2.2+.5);q.x-=i*2.2;float h=2.+3.2*hs(vec2(i,5));float r=.85*(1.-clamp(q.y/h,0.,1.));float an=atan(q.z,q.x);U((length(q.xz)-r*(1.+.14*cos(an*5.))+max(0.,q.y-h))*.6,27.,p);}

#else
  U(p.y,28.,p);
  U(cyy(p-vec3(0,.6,-1.9),1.15,.6),29.,p-vec3(0,.6,-1.9));U(cyy(p-vec3(-1.02,.2,.5),.98,.2),29.1,p-vec3(-1.02,.2,.5));U(cyy(p-vec3(1.02,.2,.5),.98,.2),29.2,p-vec3(1.02,.2,.5));
  goat((p-vec3(-1.02,.4,.5))/.62,.62,G);snail((p-vec3(1.02,.4,.5))/.66,.66,N);fridge((p-vec3(0,1.2,-1.9))/.72,.72,F);
#endif

}
float sd(vec3 p){map(p);return D;}
vec3 sky(vec3 d){float y=max(d.y,0.);
 if(S==0)return mix(vec3(.75,.93,1.),vec3(.12,.5,1.),sqrt(y))+.6*smoothstep(.55,.75,ns(d*vec3(5,11,5)+vec3(T*.1,0,3)))*smoothstep(.05,.25,y);
 if(S==1)return mix(vec3(1.,.62,.22),vec3(.55,.18,.62),pow(y,.6))+vec3(1,.7,.3)*exp(-70.*pow(length(d-normalize(vec3(-.25,.42,-1))),2.));
 if(S==2)return mix(vec3(.65,.92,1.),vec3(.06,.2,.6),sqrt(y))+vec3(.1,.9,.6)*.55*exp(-20.*pow(d.y-.45-.08*sin(d.x*5.+T),2.));
 float a=atan(d.x,d.y+.25);float r=step(.5,fract(a*2.55+T*.18));return mix(vec3(.95,.12,.5),vec3(1.,.72,.08),r)*(.75+.35*B);}
float ck(vec2 p){vec2 q=floor(p);return mod(q.x+q.y,2.);}
void mat(vec3 p,vec3 n,out vec3 c,out float g,out float e){vec3 q=Q;float m=M;g=.25;e=0.;c=vec3(.8);
 if(m<1.5){c=vec3(1.,.3,.03);if(abs(q.x)>.47&&abs(q.y)<.25&&abs(q.z)<.55)c=mix(vec3(.05),vec3(.32),step(.5,fract(q.y*13.)));if(q.z>.77){c=vec3(.12);if(length(q.xy-vec2(.25,.05))<.09)c=vec3(.9,.05,.05);if(length(q.xy-vec2(-.2,.05))<.13)c=vec3(.95);}g=.6;}
 else if(m<2.5){c=vec3(.03);g=.8;}else if(m<3.5){c=vec3(.85,.04,.04);g=.9;}else if(m<4.5){c=vec3(.6,.62,.66);g=1.;}
 else if(m<5.5){c=vec3(.95,.9,.82)*(.78+.3*ns(q*vec3(26,9,26)));g=.05;if(q.y>1.9&&abs(q.x)>.46&&n.z>.2)c=vec3(1.,.6,.6);}
 else if(m<6.5)c=vec3(.07,.05,.05);else if(m<7.5){c=vec3(.5,.36,.2)*(.7+.4*sin(q.y*40.+q.z*30.));g=.5;}
 else if(m<8.5){vec3 u=normalize(q);c=vec3(1);float r=length(u.xy-vec2(-.12,.0));if(u.z>0.){if(r<.52)c=vec3(.02);if(length(u.xy-vec2(.06,.22))<.15)c=vec3(1);}g=1.5;e=.12;}
 else if(m<9.5)c=vec3(.25,.02,.04);else if(m<10.5){c=vec3(1.,.35,.42);g=.8;}
 else if(m<11.7){c=vec3(1.,.72,.0);g=.8;float side=step(.6,abs(q.x));if(abs(q.y+.12)<.05||abs(q.y+.26)<.05)c=vec3(.03);
  if(q.y>.08&&q.y<.48){if(side>.5&&abs(q.z)<.92&&abs(fract(q.z*1.65+.5)-.5)<.4)c=vec3(.08,.16,.24);if(q.z>.95&&abs(q.x)<.5)c=vec3(.1,.2,.3);if(q.z<-.95&&abs(q.x)<.45)c=vec3(.1,.2,.3);}
  if(q.z>.95&&abs(q.x)<.22&&abs(q.y+.45)<.07)c=vec3(1);}
 else if(m<12.5){float r=length(q.yz);c=vec3(.035);if(r<.15){c=vec3(.75);if(fract(atan(q.y,q.z)*.796+T*.6)<.35&&r>.05)c=vec3(.2);}}
 else if(m<13.5){c=vec3(1.,.5,.02);g=.5;}
 else if(m<14.5){c=vec3(.35,.92,.8);g=.8;if(all(lessThan(abs(q),vec3(.52,.62,.46)))&&q.z<.24){c=vec3(.75,.97,1.);e=.75;}}
 else if(m<15.5){c=vec3(1.,.97,.75);e=.8;}
 else if(m<16.5){c=vec3(1.)*(.8+.22*sin(q.y*30.+3.*sin(q.x*18.+q.z*14.)));g=.05;}
 else if(m<17.2){c=vec3(.95,.05,.07);g=.4;}else if(m<17.8){c=vec3(.42,.96,.84);g=1.;if(length(q.xy-vec2(-.35,.12))<.05)c=vec3(.95,.2,.3);}
 else if(m<18.5){c=vec3(.93,.66,.46)*(.85+.25*ns(q*16.));g=1.;}else if(m<19.5){c=vec3(1.,.93,.82);g=.6;}
 else if(m<20.5){c=mix(vec3(.16,.55,.06),vec3(.38,.8,.12),ns(p*vec3(9,1,9))*.6+.4*ns(p*vec3(1.2,1,1.2)));g=0.;}
 else if(m<21.5)c=vec3(.38,.2,.08);else if(m<22.5){c=mix(vec3(.1,.45,.08),vec3(.35,.75,.12),ns(p*6.));g=0.;}
 else if(m<23.5){c=vec3(.34,.33,.36);g=0.;}
 else if(m<24.5){c=vec3(.17,.16,.2)*(.8+.4*ns(p*vec3(30,1,30)));float z=p.x+T*.25;if(abs(p.z+1.9)<.09&&fract(z*.4)<.6)c=vec3(.95);if(p.z<-3.2)c=mix(vec3(.6,.55,.5),vec3(.45),ck(p.xz*vec2(1,1)+vec2(T*.25,0)));if(abs(p.z+3.2)<.1)c=vec3(.9,.8,.1);}
 else if(m<25.9){float k=floor((m-25.)*10.+.5);c=k<.5?vec3(.95,.35,.3):k<1.5?vec3(.2,.65,.75):k<2.5?vec3(.98,.75,.3):vec3(.6,.35,.75);vec2 w=fract(q.xy*vec2(1.25,1.1)+.5)-.5;if(abs(w.x)<.22&&abs(w.y)<.27&&n.z>.5){c=vec3(1.,.85,.45);e=.5;}}
 else if(m<26.5){c=vec3(.88,.95,1.)*(.88+.14*ns(p*vec3(7,1,7)));g=.4;}else if(m<27.5){c=mix(vec3(.25,.65,.95),vec3(.85,.97,1.),clamp(p.y*.25,0.,1.));g=1.2;}
 else if(m<28.5){float r=length(p.xz);c=mix(vec3(.35,.05,.55),vec3(.1,.02,.3),step(.5,fract(r*.8-T*1.25)));g=.8;}
 else {c=m<29.05?vec3(1.,.78,.05):m<29.15?vec3(.1,.75,1.):vec3(.25,.95,.3);if(q.y<-.0)c*=.75;g=1.;}
}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;u*=r2(roll);vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),v=cross(r,f);vec3 d=normalize(f+fov*(u.x*r+u.y*v));
 float t=.3;bool ok=false;for(int i=0;i<110;i++){map(ro+d*t);if(D<.0012*t){ok=true;break;}t+=D*.9;if(t>34.)break;}
 vec3 c=sky(d);
 if(ok){vec3 p=ro+d*t,C;float g,e;vec2 h=vec2(.0015*max(1.,t*.25),0);map(p);float m=M;vec3 q=Q;
  vec3 n=vec3(0);for(int i=min(0,int(T));i<4;i++){vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=k*sd(p+k*h.x);}n=normalize(n);M=m;Q=q;mat(p,n,C,g,e);C=pow(C,vec3(1.6));
  vec3 L=normalize(S==1?vec3(-.6,.75,.75):vec3(.55,.95,.7));float sh=1.,s=.03;
  for(int i=0;i<30;i++){float x=sd(p+n*.01+L*s);sh=min(sh,9.*x/s);s+=clamp(x,.03,.35);if(sh<.01||s>6.)break;}sh=clamp(sh,0.,1.);
  float ao=0.;for(int i=1;i<5;i++){float x=.09*float(i);ao+=(x-sd(p+n*x))/float(i);}ao=clamp(1.-1.5*ao,0.,1.);
  float nl=max(dot(n,L),0.);vec3 sun=S==1?vec3(1.9,1.35,1.):S==2?vec3(1.35,1.5,1.7):vec3(1.75,1.62,1.4);
  vec3 am=S==1?vec3(.75,.5,.72):S==2?vec3(.55,.75,1.):vec3(.55,.68,.9);
  vec3 o=C*(sun*nl*sh+am*ao*(.55+.45*n.y)+.16*ao*max(dot(n,normalize(vec3(-L.x,.1,L.z))),0.));
  vec3 hh=normalize(L-d);o+=g*sh*pow(max(dot(n,hh),0.),70.)*.9;float fr=pow(1.-max(dot(n,-d),0.),4.);o+=fr*(g*.45+.12)*sky(reflect(d,n))*ao;o=mix(o,C*1.25,e);
  if(S==2&&F.w>.05)o+=C*vec3(.2,.9,1.3)*F.w*.7/(1.+2.*dot(p-vec3(0,1.3,1.3),p-vec3(0,1.3,1.3)));
  o=pow(max(o,0.),vec3(1./1.9));c=mix(o,c,1.-exp(-pow(t*.045,3.)));}
 c=c*(1.-.28*dot(u*vec2(1.2,.75),u*vec2(1.2,.75)));float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.18);O=vec4(clamp(c,0.,1.),1);}`.replace('PI_','3.14159');
const gc=document.createElement('canvas'),gl=gc.getContext('webgl2',{preserveDrawingBuffer:true});
const VW=+(new URLSearchParams(location.search).get('w')||1080);gc.width=VW;gc.height=VW*16/9;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
const PR=[];function prog(i){if(!PR[i]){const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,`#version 300 es
void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1);}`));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS.replace('SCN',i)));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link '+gl.getProgramInfoLog(pr));PR[i]=pr}gl.useProgram(pr=PR[i])}let pr;
const un=n=>gl.getUniformLocation(pr,n),c2=document.getElementById('c').getContext('2d'),px=new Uint8Array(4);
const cut=t=>t<4?0:t<8?1:t<12.4?2:3;
const talk=t=>{for(const[,a,b,s]of TL.voice)if(t>=s&&t<s+b-a)return .35+.65*abs(sin((t-s)*19));return 0};
const boom=t=>max(...TL.boom.map(b=>hit(t,b,8)));
function state(t){const S=cut(t),u=t-TL.cuts[S],bp=(t%.4)/.4,hop=abs(sin(PI*t/.4)),k=talk(t);let G=[0,0,0,0],N=[0,0,0,0],F=[0,0,0,0],ro,ta,fov,roll=0;
 const pz=boom(t);
 if(S==0){const e=ss(1.55,1.75,t);G=[-.75+.5*sin(t*1.3)+(t>1.6?.25*sin(t*7.85):0),hop*(.06+.12*e),k,e];const a=.15-.25*u;ro=[sin(a)*7,1.5+.25*u,cos(a)*7];ta=[-.15,2.15,0];fov=.6-.02*u;
  if(t>1.6&&t<2.5){ro=[.2,2.2,5.6];ta=[-.62,2.62,.8];fov=.47}}
 else if(S==1){const h=max(hit(t,7.2,6),hit(t,7.55,6));N=[-.8+.1*sin(t*2),.05*hop+.3*h,k,0];ro=[-1.5+.35*u,1.3,7-.25*u];ta=[-.32,1.95,0];fov=.62;if(t>5.45&&t<7.15){const z=(t-5.45)/1.7;ro=[-1.2,1.9,6.2-1.1*z];ta=[-1.05,2.3,1.1];fov=.5}}
 else if(S==2){const o=cl(pop(t,10,.35),0,1.25)*(t>=10?1:0);F=[.35*sin(t*1.7),hop*.1,k,o*.98];ro=[.5-.2*u,1.6,7.2];ta=[0,2.55,0];fov=.62;if(t>9.45&&t<10){ro=[.3,3.3,4.4];ta=[0,3.35,0];fov=.44}if(t>=10){const z=ss(10,12.4,t);F[0]=.18*sin(t*3);ro=[.5,1.9,7-.7*z];ta=[-.1,2.5,0];fov=.64}}
 else{const j=i=>{const s=TL.snaps[i];return .55*max(0,sin(PI*cl((t-s)/.36)))};const f=t>14.4?1:0;G=[-.35+.35*sin(t*7.85),hop*.12+j(0)+f*hop*.3,max(k*(t<13.6),f*.8),.6];N=[.35+.35*sin(t*7.85+1),hop*.1+j(1)+f*hop*.3,max(k*(t>=13.55&&t<14),f*.8),0];F=[.3*sin(t*7.85),hop*.12+j(2)+f*hop*.3,max(k*(t>=14),f*.8),.12+.1*sin(t*7.85)];ro=[.5*sin(u),2.3,9.6-.45*u];ta=[0,1.95,-.6];fov=.5}
 const w=max(hit(u,0,14),0);fov*=1-.13*pz;fov*=1+.35*w;roll=.05*sin(t*61)*pz+(w*.25)*(S%2?1:-1)+(S==3?.03*sin(t*7.85):0);const q=.09*pz;ta=[ta[0]+q*sin(t*83),ta[1]+q*cos(t*71),ta[2]];
 return{S,G,N,F,ro,ta,fov,roll,B:exp(-bp*4)}}
const sub=(a,b)=>a.map((x,i)=>x-b[i]),nr=a=>{const l=hypot(...a);return a.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function proj(s,p){const f=nr(sub(s.ta,s.ro)),r=nr(cr(f,[0,1,0])),v=cr(r,f),q=sub(p,s.ro),z=dt(q,f);return[W/2+dt(q,r)/z/s.fov*H/2,H/2-dt(q,v)/z/s.fov*H/2]}
function word(g,s,x,y,size,col,k,rot=0){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);g.font=`${size}px Impact`;const w=g.measureText(s).width+size*.2,z=min(1,985/w,1030/w/k);g.scale(z,z);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.2;g.strokeStyle='#000';g.shadowColor='rgba(0,0,0,.45)';g.shadowOffsetY=10;g.shadowBlur=14;g.strokeText(s,0,0);g.shadowColor='transparent';g.fillStyle=col;g.fillText(s,0,0);g.restore()}
const NAMES=[['CAPRETTINO','GENERATORINO','#fff','#ff6a13',.1,.68],['LUMACONE','AUTOBUSSONE','#fff','#ffd21c',4.08,4.62],['POLLASTRO','FRIGORASTRO','#fff','#5cf5dd',8.08,8.62]];
const SUBS=[[1.7,2.45,'BÈÈÈ BÈÈÈ!'],[2.62,3.95,'BRUM BRUM BRUM!'],[5.5,6.25,'LENTISSIMO...'],[6.3,7.12,'LENTISSIMOOO...'],[7.2,7.95,'BIP BIP!'],[9.5,10,'COCCODÈ!'],[10.05,11.6,'BRR BRR!'],[11.65,12.4,'FREDDISSIMO!']];
const rnd=i=>{const x=sin(i*127.1)*43758.5;return x-floor(x)};
window.shot=t=>{const s=state(t);prog(s.S);gl.viewport(0,0,gc.width,gc.height);gl.uniform2f(un('R'),gc.width,gc.height);for(const k of'GNF')gl.uniform4fv(un(k),s[k]);gl.uniform3fv(un('ro'),s.ro);gl.uniform3fv(un('ta'),s.ta);gl.uniform1f(un('fov'),s.fov);gl.uniform1f(un('roll'),s.roll);gl.uniform1f(un('T'),t);gl.uniform1f(un('B'),s.B);
 gl.enable(gl.SCISSOR_TEST);const n=16,h=gc.height/n;for(let i=0;i<n;i++){gl.scissor(0,floor(i*h),gc.width,Math.ceil(h)+1);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,floor(i*h),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}
 const g=c2;g.imageSmoothingQuality='high';g.drawImage(gc,0,0,W,H);
 if(s.S==2){for(let i=0;i<70;i++){const z=.4+rnd(i),x=(rnd(i+99)*W+sin(t*2+i)*40+t*60*z)%W,y=(rnd(i+7)*H+t*330*z)%H;g.fillStyle=`rgba(255,255,255,${.35+.5*rnd(i+3)})`;g.beginPath();g.arc(x,y,3+7*z,0,7);g.fill()}
  if(t>10){const a=.32*hit(t,10,1.1);const q=g.createRadialGradient(540,1050,50,540,1050,900);q.addColorStop(0,`rgba(200,250,255,${a})`);q.addColorStop(1,'rgba(200,250,255,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}}
 for(const b of[[1.6,'⚡'],[7.2,'📢'],[10,'❄️'],[14.6,'🔥']]){const u=t-b[0];if(u>0&&u<.9)for(let i=0;i<9;i++){const a=i/9*2*PI+.3,r=300+900*u*(.7+.5*rnd(i));g.save();g.globalAlpha=1-u/.9;g.font='110px "Segoe UI Emoji"';g.translate(540+cos(a)*r*.75,980+sin(a)*r);g.rotate(u*3*(i%2?1:-1));g.textAlign='center';g.fillText(b[1],0,0);g.restore()}}
 if(s.S<3){const[a,b,c,d,t1,t2]=NAMES[s.S],j=boom(t)*8;word(g,a,540+j*sin(t*90),330,170,c,pop(t,t1),-.03);word(g,b,540,510,180,d,pop(t,t2)*(1+.05*s.B),.02)}
 for(const[a,b,x]of SUBS)if(t>=a&&t<b)word(g,x,540,1540,130,'#fff',pop(t,a,.22)*(1+.04*sin(t*40)),.03*sin(t*20));
 if(s.S==3){word(g,'CHI VINCE?',540,330,200,'#fff',pop(t,12.5)*(1+.05*s.B),-.03);
  [[[-1.02,-.02,1.5],'1','#ff6a13'],[[1.02,-.02,1.5],'2','#ffd21c'],[[0,.95,-.72],'3','#5cf5dd']].forEach(([p,x,c],i)=>{const[a,b]=proj(s,p);word(g,x,a,b-(i<2?80:0),i<2?190:150,c,pop(t,TL.snaps[i])*(1+.3*hit(t,TL.snaps[i],6)))});
  word(g,'COMMENT 1, 2 OR 3',540,1610,120,'#fff',pop(t,14.4))}
 const f=max(...TL.cuts.slice(1).map(c=>hit(t,c,16)),.55*hit(t,1.6,14),.55*hit(t,10,14));if(f>.02){g.fillStyle=`rgba(255,255,255,${f*.8})`;g.fillRect(0,0,W,H)}
 return document.getElementById('c').toDataURL('image/jpeg',.93)};
window.report=()=>({w:gc.width,talk:talk(.5)});
