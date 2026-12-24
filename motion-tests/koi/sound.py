# every sound belongs to a visible action; times come from timeline.js
import json,re,numpy as np,wave
from scipy.signal import butter,sosfilt
T=json.loads(open('timeline.js').read().split('=',1)[1]);SR=48000;N=int(T['DUR']*SR);R=np.random.default_rng(4)
out=np.zeros((N,2));tt=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x,axis=0)
def put(t,x,v,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)];l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
    out[i:i+len(x),0]+=x*v*l*1.41;out[i:i+len(x),1]+=x*v*r*1.41
nz=lambda d:R.standard_normal(int(d*SR));nm=lambda x:x/np.abs(x).max()
def swish(d=.75,lo=140,hi=900):t=tt(d);return nm(bp(nz(d),lo,hi)*np.minimum(1,t/.09)*np.exp(-t*4.5))
def bub(f=520,d=.13,up=1.9):t=tt(d);return np.sin(2*np.pi*np.cumsum(f*(1+up*t/d))/SR)*np.exp(-t*24)*np.minimum(1,t/.003)
def splash(d=1.1):t=tt(d);return nm(bp(nz(d),500,7500)*np.exp(-t*6)*np.minimum(1,t/.006)+.5*bp(nz(d),200,900)*np.exp(-t*4))
def boom(d=2.0):t=tt(d);return np.sin(2*np.pi*(46*t+4*(1-np.exp(-t*10))))*np.exp(-t*2.6)*np.minimum(1,t/.004)
def pluck(f,d=3.2):t=tt(d);return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*(1.5+1.3*i))*a for i,(m,a) in enumerate(((1,1),(2.0,.35),(3.01,.13),(5.4,.05))))*np.minimum(1,t/.004)
def pad(fs,d):
    t=tt(d);e=np.minimum(1,t/1.8)*np.minimum(1,(d-t)/1.8);return sum(np.sin(2*np.pi*f*t*(1+dt)+k)*.5**(k%2) for k,f in enumerate(fs) for dt in(-.0012,.0013))*e/len(fs)
# bed: air, water lapping, far crickets
t=np.arange(N)/SR
for c in(0,1):
    a=nm(bp(nz(T['DUR']),180,1300));lap=.55+.45*np.sin(2*np.pi*.21*t+c*1.3)*np.sin(2*np.pi*.083*t+1)
    out[:,c]+=.05*a*lap+.012*nm(bp(nz(T['DUR']),2500,7000))
    out[:,c]+=.0045*np.sin(2*np.pi*(4300+90*c)*t)*(np.sin(2*np.pi*17*t)>0.1)*(np.sin(2*np.pi*.6*t+c)>.2)
for _ in range(16):put(R.uniform(.3,29),bub(R.uniform(380,900),.09),.035,R.uniform(-.7,.7))
A=lambda s:440*2**(s/12)
for s,ch in((0,(-24,-12,-5,-1)),(6.4,(-28,-16,-9,-5)),(12.6,(-22,-15,-10,-5)),(19.6,(-24,-12,-5,4)),(25.2,(-28,-16,-5,-1))):put(s,pad([A(k) for k in ch],7.6 if s<25 else 4.8),.17)
for s,k in((.08,4),(1.5,7),(2.9,11),(4.4,9),(5.9,4),(7.4,7),(8.8,2),(10.2,4),(13.2,14),(14.7,11),(16.2,9),(17.6,2),(22.4,16),(23.3,11),(24.2,9),(25.1,7),(26,4),(27.1,2)):put(s,pluck(A(k-12)),.12,.35*np.sin(s*2))
for h in T['thrusts']:
    big=h in(19.85,T['flick']);put(max(0,h-.05),swish(.9 if big else .7),.27 if big else .13,.3*np.sin(h))
put(T['petal'],bub(700,.08,.4),.06,-.3)
b=T['berry'];put(b,bub(430,.2,1.6),.4);put(b+.02,splash(.5),.1);put(b+.16,bub(620,.12),.16)
g=T['grab'];put(g-.02,splash(1.2),.36);put(g,boom(),.55);put(g+.05,bub(300,.22,1.2),.35)
for i in range(7):put(g+.25+i*.11,bub(R.uniform(450,900),.1),.09,R.uniform(-.5,.5))
for k in(4,11,16):put(g+.03,pluck(A(k-12),4),.075)
f=T['flick'];put(f+.04,splash(1.4),.5);put(f+.06,boom(1.75),.8)
for k in(-8,4,11,16,23):put(f+.08,pluck(A(k-12),1.7),.085)
out=np.tanh(out*1.9);out*=10**(-1.5/20)/np.abs(out).max()
i=int(.012*SR);out[-i:]*=np.linspace(1,0,i)[:,None]
with wave.open('sound.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes())
