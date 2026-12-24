"""Original sound for t01: sneaky pizzicato bed + effects on visible actions. python -I sound.py"""
import numpy as np, wave, os
D=os.path.dirname(os.path.abspath(__file__));SR=48000
import json
L=[s['start'] for s in json.load(open(os.path.join(D,'timing.json')))['shots']];C=[x-.12 for x in L]
WT=json.loads(__import__('re').search(r'WT=(\{.*?\})',open(os.path.join(D,'scenes.js'),encoding='utf8').read()).group(1));T=round(L[35]+7.6,2)
N=int(SR*T);R=np.random.default_rng(3)
fx=np.zeros(N);mu=np.zeros(N)
def add(b,t,x,g=1):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:b[i:i+n]+=x[:n]*g
tt=lambda d:np.arange(int(d*SR))/SR
def band(n,lo,hi):
    f=np.fft.rfft(R.standard_normal(n));q=np.fft.rfftfreq(n,1/SR);f*=(q>lo)*(q<hi);x=np.fft.irfft(f,n);return x/np.abs(x).max()
def whoosh(d=.28):
    n=int(d*SR);e=np.sin(np.pi*np.linspace(0,1,n))**2.2;return band(n,300,3800)*e
def pluck(f,d=.5,br=.45):
    t=tt(d);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+3.2*k))*br**(k-1) for k in range(1,7))
def ting(f,d=.6,k=9):
    t=tt(d);return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*k*(1+.4*i))/(i+1) for i,m in enumerate((1,2.76,5.4)))
def thud(f=80,d=.3):
    t=tt(d);return np.sin(2*np.pi*(f*t+f*.05*(1-np.exp(-t*30))))*np.exp(-t*16)+.35*band(len(t),200,1800)*np.exp(-t*55)

def tone(f,d,k=6):t=tt(d);return np.sin(2*np.pi*f*t)*np.exp(-t*k)
def steps(t0,t1,dt,g,f=100):
    x=t0
    while x<t1:add(fx,x,thud(f,.16),g);x+=dt
def wind(a,d,g):t=tt(d);add(fx,a,band(len(t),180,700)*(.6+.4*np.sin(2*np.pi*.6*t))*np.minimum(1,t*4)*np.minimum(1,(d-t)*4),g)
def gulp(a):t=tt(.13);add(fx,a,np.sin(2*np.pi*np.cumsum(170+260*t/.13)/SR)*np.hanning(len(t)),.3)
def engine(a,d,g,up=95):t=tt(d);p=t/d;f=48+up*p**2;ph=2*np.pi*np.cumsum(f)/SR;add(fx,a,(np.sign(np.sin(ph))*.5+np.sin(ph*2)*.5+.5*band(len(t),80,900))*(.08+.9*p**2.4)*np.minimum(1,(d-t)*12),g)
for c in(3.2,5.95,8.02,12.66,14.5,17.12,20.2,23.3,26.65,28.6,31.2,C[10],C[11],C[12],C[13],C[14],C[15],C[16],C[17],C[18],C[19],C[20],C[21],C[23],C[24],C[25],C[26],C[27],C[30],C[31],C[32],WT['dig']-.1,C[33],C[34],WT['chair']-.12,C[35],L[35]+3.05):add(fx,c-.14,whoosh(),.32)
# 1933 street, bench, drink
wind(0,5.9,.16);steps(.3,3.1,.523,.16);engine(.9,2.25,.1,50)
add(fx,5.05,whoosh(.2),.25);add(fx,5.2,thud(150,.12),.3)
for g in(6.05,6.38,6.71,7.0):gulp(g)
add(fx,7.45,thud(110),.5);add(fx,7.45,ting(1900,.5,12),.14)
# dollar eyes: cash register
for d,f in((0,2093),(.09,2637),(.2,3136)):add(fx,10.14+d,ting(f,1.1,4),.13)
# pen scratch, falling safe whistle
for i in range(11):n=int(.07*SR);add(fx,12.97+i*.09,band(n,2500,7500)*np.hanning(n),.12)
t=tt(1.55);add(fx,15.5,np.sin(2*np.pi*np.cumsum(1500-560*t)/SR)*np.minimum(1,t*3)*np.minimum(1,(1.55-t)*20),.055)
for i in range(6):add(fx,17.33+i*.1,thud(120,.16),.4)
add(fx,18.08,thud(70,.4),.8);add(fx,18.14,ting(2093,1.0,4),.12)
for i in range(4):add(fx,18.8+i*.12,thud(150,.12),.34)
t=tt(1.6)
for f in(65.4,77.8,92.5):add(fx,20.3,(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-t*2.4),.2)
add(fx,21.95,thud(55,.6),.8)
# free drinks slide in, cheers
for i in range(14):add(fx,23.62+i*.2,ting(1500+(i*137)%700,.3,16),.1)
steps(26.8,28.5,.393,.24,120)
for x in(26.85,27.6):add(fx,x,ting(1760,.6,8),.13)
# antifreeze
t=tt(1.75);add(fx,29.1,band(len(t),500,1900)*(.6+.4*np.sin(2*np.pi*13*t))*np.minimum(1,t*8)*np.minimum(1,(1.75-t)*8),.16)
for i in range(18):add(fx,29.2+i*.09,np.sin(2*np.pi*np.cumsum(np.linspace(380+i*20,760+i*28,int(.05*SR)))/SR)*np.hanning(int(.05*SR)),.12)
add(fx,32.03,thud(110),.75);add(fx,32.03,ting(1900,.5,12),.16)

def crunch(a,n=6):
    for i in range(n):m=int(.09*SR);add(fx,a+i*.185,band(m,900,5200)*np.exp(-np.arange(m)/SR*38),.34)
def scratch(a,n):
    for i in range(n):m=int(.07*SR);add(fx,a+i*.09,band(m,2500,7500)*np.hanning(m),.12)
def stamp(a):add(fx,a,thud(70,.4),.9)
def dig(a,b,w):
    x=a
    while x<b:m=int(.22*SR);add(fx,x,band(m,300,2600)*np.exp(-np.arange(m)/SR*16),.3);add(fx,x,thud(90,.14),.3);x+=2*np.pi/w
def clink(a,g=.14):add(fx,a,ting(1900,.5,10),g)
# poisons, oysters
for k in('turp','horse','rat'):add(fx,WT[k]+.02,thud(100),.7);clink(WT[k]+.02,.12)
for i in range(4):gulp(C[11]+.15+i*.24)
t=tt(.5);add(fx,C[11]+1.25,np.sign(np.sin(2*np.pi*np.cumsum(95+25*np.sin(2*np.pi*17*t))/SR))*np.hanning(len(t)),.16)
t=tt(2.2);add(fx,C[12]+.45,band(len(t),700,2600)*(.6+.4*np.sin(2*np.pi*12*t))*np.minimum(1,t*8)*np.minimum(1,(2.2-t)*6),.13)
t=tt(.45);add(fx,C[13]+.3,band(len(t),500,3000)*(t/.45)**2,.35);add(fx,C[13]+1.05,thud(110,.2),.5)
# sardines and crunch
for i in range(13):add(fx,C[14]+3.55*(.22+i*.036),ting(2600+R.random()*2200,.35,16),.13)
add(fx,C[14]+3.2,thud(95,.25),.45);crunch(C[15]+.1);add(fx,C[15]+1.3,ting(2300,.7,7),.2)
# calendar ticks and page tears
d=C[17]-C[16]
for i in range(10):add(fx,C[16]+.1+i*.28,ting(1100 if i%2 else 1400,.08,60),.2)
for i in range(5):m=int(.16*SR);add(fx,C[16]+d*(i+.35)/7.4,band(m,1500,8000)*np.exp(-np.arange(m)/SR*18),.24)
# snow, door, shock
wind(C[17],3.4,.22);t=tt(2.2);add(fx,C[17]+.75,band(len(t),700,6000)*np.minimum(1,t*10)*np.minimum(1,(2.2-t)*3),.2);add(fx,C[17]+.8,thud(70,.4),.4)
def bell(a):add(fx,a+.04,ting(1568,1.1,4),.17);add(fx,a+.2,ting(2093,1.0,4),.13)
bell(C[18]);steps(C[18]+.18,C[19]-.1,.349,.34)
t=tt(.9)
for f in(233,277,330,392):add(fx,C[19]+.1,np.sign(np.sin(2*np.pi*f*t))*.25*np.exp(-t*3.5)+np.sin(2*np.pi*f*t)*np.exp(-t*3.5),.12)
X=WT['crash'];engine(C[20],X-C[20]+.03,.3)
for h in(X-.8,X-.48):t=tt(.27);add(fx,h,(np.sign(np.sin(2*np.pi*392*t))+np.sign(np.sin(2*np.pi*494*t)))*np.minimum(1,(.27-t)*30),.085)
t=tt(.9);add(fx,X,band(len(t),60,7000)*np.exp(-t*7),.85);add(fx,X,thud(52,.7),1.0)
for i in range(7):add(fx,X+.14+i*.09,ting(1200+R.random()*2600,.4,12),.09)
wind(X+.14,2.6,.09);add(fx,X+.62,thud(130,.2),.5);add(fx,X+1.14,whoosh(.2),.25);add(fx,X+1.26,thud(150,.12),.35);add(fx,X+1.56,whoosh(.32),.45)
def siren(a,d,g):t=tt(d);f=620+190*np.sin(2*np.pi*.7*t);add(fx,a,np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,t*2)*np.minimum(1,(d-t)*3),g)
siren(X+1.7,1.3,.07)
for i in range(5):add(fx,C[21]+.15+i*.62,tone(880,.09,3),.09)
add(fx,C[22]+.35,ting(2093,1.0,4),.15);add(fx,C[22]+.35,ting(2637,1.0,4),.12)
for i in range(5):clink(C[23]+.35+i*.28,.12)
stamp(WT['cent']+.06);bell(C[25])
x=C[25]+.2
while x<C[26]-.1:add(fx,x,thud(100,.16),.3);add(fx,x+.19,thud(240,.08),.28);x+=.39
# snore, valve, hiss
for a in(C[26]+.2,C[26]+2.2):t=tt(1.2);add(fx,a,(np.sign(np.sin(2*np.pi*62*t))*.4+band(len(t),150,900))*np.sin(np.pi*t/1.2)**2,.17)
g0=C[27]+.5*(C[28]-C[27])
for i in range(4):m=int(.06*SR);add(fx,g0+i*.14,band(m,1200,3600)*np.hanning(m),.2)
d=3.6;t=tt(d);add(fx,g0+.5,band(len(t),3500,9000)*np.minimum(1,t*2)*np.minimum(1,(d-t)*.6),.05)
add(fx,C[28],thud(48,.9),.6);wind(C[28],3.2,.07)
scratch(WT['pneu']-.05,9);wind(C[30],2.2,.13);dig(C[30]+.1,C[31]-.1,9)
n=int(5*SR);add(fx,C[31],band(n,250,1100)*(.7+.3*np.sin(2*np.pi*2.3*np.arange(n)/SR)),.06);clink(C[31]+.5);clink(C[31]+3.0)
siren(C[32],1.4,.05);dig(WT['dig'],C[33]-.1,8)
add(fx,C[33]+.62,thud(60,.6),1.0);add(fx,C[33]+.62,ting(420,1.3,3),.3);add(fx,C[33]+.62,ting(690,1.0,4),.2)
e0=WT['chair']-.12;d=.75;t=tt(d);add(fx,e0+.9,(np.sign(np.sin(2*np.pi*60*t))*.5+.5*band(len(t),1500,7000)*(R.random(len(t))>.3))*np.minimum(1,(d-t)*12),.16);add(fx,e0,thud(55,.7),.7)
for i in range(6):add(fx,C[35]+3.17*(.5+i*.05),whoosh(.22),.2)
E0=L[35]+3.05;t=tt(1.6)
for i,f in enumerate((1046,1318,1568,2093)):add(fx,E0+.5+i*.09,ting(f,1.6,3),.1)
clink(E0+2.2,.2);clink(E0+2.24,.14)
# bed: C minor tiptoe, 112 bpm; key moves by section; silent for "has to die" and after the crash; slow and low for the killing
b=60/112/2;bass=[65.4,0,98,0,77.8,0,98,0,73.4,0,103.8,0,98,0,82.4,0]
mels=[[0,0,0,523.3,0,622.3,0,0,0,587.3,0,0,784,0,740,0],[523.3,0,0,466.2,0,0,415.3,0,392,0,0,466.2,0,523.3,0,0]]
i=0
while i*b<C[35]+1.4:
    q=i*b;bar=i//16
    if not(20.1<q<23.25 or X-.02<q<C[21] or C[26]<q<C[31]):
        k=2**((0 if q<8 else 3 if q<20 else 0 if q<33.4 else 2 if q<C[16] else 0 if q<X else 3 if q<C[26] else -2)/12);m=mels[bar%2]
        if bass[i%16]:add(mu,q,pluck(bass[i%16]*k,.42),.42)
        if m[i%16] and i>5:add(mu,q,pluck(m[i%16]*k,.3,.3),.13)
        if i%2:n=int(.05*SR);add(mu,q,band(n,6000,12000)*np.exp(-np.arange(n)/SR*80),.05)
    i+=1
def pad(a,d,fs,g):
    t=tt(d)
    for f in fs:add(mu,a,(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t+.3)+.3*np.sin(2*np.pi*f*1.004*t))*np.minimum(1,t*1.2)*np.minimum(1,(d-t)*1.2),g)
pad(C[26],C[27]-C[26]+.4,(65.4,98,155.6),.1);pad(C[27],C[28]-C[27]+.4,(61.7,92.5,146.8),.11);pad(C[28],C[29]-C[28]+.4,(65.4,130.8,155.6,196),.11);pad(C[29],C[31]-C[29],(51.9,103.8,130.8,155.6),.1)
for a,f in((C[28]+.4,523.3),(C[28]+1.3,466.2),(C[28]+2.2,392)):add(mu,a,pluck(f,1.4,.25),.2)
for f,q in((523.3,X+1.62),(784,X+1.72)):add(mu,q,pluck(f,.32,.3),.3)
# last joke: warm C major tag
for j,(f,a) in enumerate(((261.6,.9),(329.6,1.17),(392,1.44),(523.3,1.71),(659.3,2.25),(523.3,2.8),(784,3.05))):add(mu,E0+a,pluck(f,.9,.35),.26)
for f in(65.4,130.8,196):add(mu,E0+3.05,pluck(f,1.2),.3)
def save(n,x):
    x=np.tanh(x*1.0);w=wave.open(os.path.join(D,n),'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32000).astype('<i2').tobytes());w.close()
save('fx.wav',fx);save('music.wav',mu)
