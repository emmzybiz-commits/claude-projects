import json,subprocess,wave,numpy as np
from scipy.signal import butter,sosfilt
T=json.loads(open('timeline.js').read().split('=',1)[1]);SR=48000;N=int(T['DUR']*SR);R=np.random.default_rng(7)
bus={k:np.zeros((N,2)) for k in('mus','fx','vox')};tt=lambda d:np.arange(int(d*SR))/SR;nz=lambda d:R.standard_normal(int(d*SR))
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def put(k,t,x,v,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)];bus[k][i:i+len(x),0]+=x*v*np.cos((pan+1)*np.pi/4)*1.41;bus[k][i:i+len(x),1]+=x*v*np.sin((pan+1)*np.pi/4)*1.41
def kick():t=tt(.3);return np.tanh(3*np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*30))))*np.exp(-t*9))
def bass(f,d):t=tt(d);return np.tanh(3.5*np.sin(2*np.pi*f*t))*np.exp(-t*3)*np.minimum(1,(d-t)/.01)
def bell(f):t=tt(.28);x=np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.48*t));return bp(x,500,6000)*np.exp(-t*13)
def hat(d=.05):t=tt(d);return bp(nz(d),7000,15000)*np.exp(-t*60)
def clap():t=tt(.2);return bp(nz(.2),900,5000)*np.exp(-t*22)
def boom(d=1.3):t=tt(d);return np.tanh(2.5*(np.sin(2*np.pi*(55*t+6*(1-np.exp(-t*14))))*np.exp(-t*3.2)+.25*bp(nz(d),80,700)*np.exp(-t*12)))
def whoosh(d=.4):t=tt(d);return bp(nz(d),400,5000)*np.sin(np.pi*t/d)**2
def honk(d):t=tt(d);x=sum(np.sign(np.sin(2*np.pi*f*t)) for f in(392,494));return bp(x,300,3500)*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.02)
B=T['beat'];mel=[0,0,3,0,5,3,-2,0, 0,0,3,0,7,5,3,-2];root=[0,0,-4,-2]
for i in range(int(T['DUR']/B)):
    t=i*B;put('mus',t,kick(),.55);f=43.65*2**(root[(i//4)%4]/12)
    put('mus',t+B/2,bass(f,.2),.35)
    if i%2:put('mus',t,clap(),.4)
    for j in(0,.5,.75):put('mus',t+j*B,hat(),.13,.4*(-1)**i)
    for j in(0,1):put('mus',t+j*B/2,bell(523.25*2**(mel[(2*i+j)%16]/12)),.13,.3*(-1)**j)
for b in T['boom']:put('fx',b,boom(),.6)
for c in T['cuts'][1:]:put('fx',c-.28,whoosh(),.5,.3)
for s in T['snaps']:put('fx',s,clap(),.4);put('fx',s,kick(),.4)
a,b=T['engine'];t=tt(b-a);put('fx',a,np.tanh(2*bp(np.sign(np.sin(2*np.pi*(52*t+1.2*np.sin(2*np.pi*3*t))))+.6*R.standard_normal(len(t)),60,1600))*(.6+.4*np.sin(2*np.pi*26*t))*np.minimum(1,t/.15)*np.minimum(1,(b-a-t)/.1),.16)
for h,d in zip(T['honk'],(.22,.34)):put('fx',h,honk(d),.2)
t=tt(2.3);put('fx',T['door'],bp(nz(2.3),300,2500)*(.6+.4*np.sin(2*np.pi*.9*t))*np.exp(-t*1.1)*np.minimum(1,t/.05),.32)
V={}
for i,a,b,s in T['voice']:
    if i not in V:V[i]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'voice/{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4')
    x=V[i][int(a*SR):int(b*SR)].copy();n=240;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);x=np.tanh(2.2*x/np.abs(x).max());put('vox',s,x,.62)
    e=int(.11*SR);put('vox',s+.11,x,.09,-.6)
env=np.convolve(np.abs(bus['vox']).max(1),np.ones(2400)/2400,'same');duck=1-.55*np.clip(env*6,0,1)
out=np.tanh(1.15*(bus['vox']+(bus['mus']*.55+bus['fx']*.75)*duck[:,None]))
out=out/np.abs(out).max();out[-600:]*=np.linspace(1,0,600)[:,None]
with wave.open('raw.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767*.95).astype('<i2').tobytes())
