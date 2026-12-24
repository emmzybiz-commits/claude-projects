"""Original sound for the later episodes: effects on visible actions + a bed. python -I sound.py <story>"""
import numpy as np,wave,json,sys,os
D=sys.argv[1];SR=48000;q_=json.load(open(D+'/cues.json'));L=q_['L'];TK=q_['TK'];T=q_['DUR'];V=q_['VEND'];N=int(SR*T)
R=np.random.default_rng(3);fx=np.zeros(N);mu=np.zeros(N);C=[max(0,x-.12) for x in L]
def w(l,p):return next(a for i,x,a in TK if i==l and x.startswith(p))
def add(b,t,x,g=1):
    i=int(max(0,t)*SR);n=min(len(x),N-i)
    if n>0:b[i:i+n]+=x[:n]*g
tt=lambda d:np.arange(int(d*SR))/SR
def band(n,lo,hi):
    f=np.fft.rfft(R.standard_normal(n));q=np.fft.rfftfreq(n,1/SR);f*=(q>lo)*(q<hi);x=np.fft.irfft(f,n);return x/np.abs(x).max()
def whoosh(d=.28):n=int(d*SR);return band(n,300,3800)*np.sin(np.pi*np.linspace(0,1,n))**2.2
def pluck(f,d=.5,br=.45):t=tt(d);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+3.2*k))*br**(k-1) for k in range(1,7))
def ting(f,d=.6,k=9):t=tt(d);return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*k*(1+.4*i))/(i+1) for i,m in enumerate((1,2.76,5.4)))
def thud(f=80,d=.3):t=tt(d);return np.sin(2*np.pi*(f*t+f*.05*(1-np.exp(-t*30))))*np.exp(-t*16)+.35*band(len(t),200,1800)*np.exp(-t*55)
def E(a,x,g):add(fx,a,x,g)
def steps(a,b,dt,g,f=100):
    while a<b:E(a,thud(f,.16),g);a+=dt
def wind(a,d,g,lo=180,hi=700):t=tt(d);E(a,band(len(t),lo,hi)*(.6+.4*np.sin(2*np.pi*.6*t))*np.minimum(1,t*4)*np.minimum(1,(d-t)*4),g)
def engine(a,d,g):t=tt(d);ph=2*np.pi*np.cumsum(58+5*np.sin(2*np.pi*1.3*t))/SR;E(a,(np.sign(np.sin(ph))*.4+np.sin(2*ph)*.4+.4*band(len(t),80,700))*np.minimum(1,t*5)*np.minimum(1,(d-t)*5),g)
def stamp(a):E(a,thud(70,.4),.9)
def reg(a):
    for d,f in((0,2093),(.09,2637),(.2,3136)):E(a+d,ting(f,1.1,4),.13)
def paper(a):m=int(.2*SR);E(a,band(m,1500,8000)*np.exp(-np.arange(m)/SR*15),.24)
def scratch(a,n):
    for i in range(n):m=int(.07*SR);E(a+i*.09,band(m,2500,7500)*np.hanning(m),.12)
def bell(a):E(a,ting(1568,1.1,4),.17);E(a+.16,ting(2093,1.0,4),.13)
def crowd(a,d,g):
    t=tt(d)
    for i in range(7):f=150+i*37;E(a,np.sign(np.sin(2*np.pi*np.cumsum(f+f*.12*np.sin(2*np.pi*(2.1+i*.37)*t+i))/SR))*(.5+.5*np.sin(2*np.pi*(1.3+i*.29)*t+i)),g*.05)
    E(a,band(len(t),300,1600)*np.minimum(1,t*5)*np.minimum(1,(d-t)*5),g*.5)
def low(a,d=1.6):
    t=tt(d)
    for f in(65.4,77.8,92.5):E(a,(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-t*2.4),.17)
def cluck(a,g=.16,k=1):
    for i,(d,f0,f1) in enumerate(((.09,420,560),(.08,430,540),(.22,480,820))):t=tt(d);f=np.linspace(f0,f1,len(t))*k;ph=2*np.pi*np.cumsum(f)/SR;E(a+i*.15,(np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph))*np.hanning(len(t)),g)
def gurgle(a,d,g):t=tt(d);E(a,np.sin(2*np.pi*np.cumsum(240+110*np.sin(2*np.pi*19*t)+60*t)/SR)*(.5+.5*np.sign(np.sin(2*np.pi*23*t)))*np.minimum(1,t*20)*np.minimum(1,(d-t)*8),g)
def siren(a,d,g):t=tt(d);E(a,np.sin(2*np.pi*np.cumsum(620+190*np.sin(2*np.pi*.7*t))/SR)*np.minimum(1,t*2)*np.minimum(1,(d-t)*3),g)
def phone(a):
    t=tt(.8);E(a,(np.sin(2*np.pi*1180*t)+np.sin(2*np.pi*1420*t))*(np.sin(2*np.pi*20*t)>0)*np.minimum(1,(.8-t)*10),.07)
def coin(a):E(a,ting(2600,.5,9),.13);E(a+.07,ting(3300,.5,9),.1)
def pop(a):t=tt(.09);E(a,np.sin(2*np.pi*np.cumsum(np.linspace(300,900,len(t)))/SR)*np.hanning(len(t)),.3)
def tick(a):E(a,ting(1200,.08,60),.2)
def door(a):E(a,thud(55,.6),1.0);E(a,ting(420,1.3,3),.3);E(a,ting(690,1.0,4),.2)
def pad(a,d,fs,g):
    t=tt(d)
    for f in fs:add(mu,a,(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t+.3)+.3*np.sin(2*np.pi*f*1.004*t))*np.minimum(1,t*1.2)*np.minimum(1,(d-t)*1.2),g)
def reed(f,d):t=tt(d);v=1+.004*np.sin(2*np.pi*5.5*t);ph=2*np.pi*f*np.cumsum(v)/SR;return (np.sin(ph)+.5*np.sin(2*ph)+.33*np.sin(3*ph)+.2*np.sin(4*ph)+.5*np.sin(ph*1.006))*np.minimum(1,t*30)*np.minimum(1,(d-t)*16)
n=len(L)
skip={0,21} if 'lustig' in D else {0,5,11,19,28}
for i in range(n):
    if i not in skip:E(C[i]-.14,whoosh(),.3)
E0=V+.45;E(E0-.14,whoosh(),.3)
if 'lustig' in D:
    wind(0,C[1],.1,400,1500)
    for i in range(6):E(C[1]+.2+i*.5,ting(900+i*170,.5,12),.1)
    paper(w(1,'costs')-.1);paper(C[2]+.05);scratch(C[2]+(C[3]-C[2])*.4,5);reg(w(3,'sees'))
    pop(w(4,'con')-.35);E(w(4,'con')+.0,ting(3136,.9,5),.12);stamp(w(5,'government')+.1);steps(C[6],C[7]-.2,.35,.25,120);E(C[7]+.6,whoosh(.2),.25)
    low(C[8]+.3);E(w(9,'sale')+.17,thud(75,.4),.8);E(w(9,'sale')+.2,ting(700,.9,5),.2);stamp(w(9,'scrap'))
    t=tt(1.3);E(L[10],np.sin(2*np.pi*np.cumsum(60+20*np.sin(2*np.pi*4*t))/SR)*np.exp(-t),.4);bell(w(10,'iron'))
    a=w(11,'public')-.25;E(a,whoosh(),.4);crowd(a,C[12]-a,.5);coin(w(12,'andre'));bell(C[13]+.2)
    for i in range(3):pop(C[14]+.25+i*.28)
    pop(w(15,'complains'));coin(w(15,'complains')+.5);E(w(16,'bribe')-.1,ting(2637,1.2,4),.2);stamp(w(17,'asks')+.15)
    E(C[18]+.35,thud(110,.2),.4);E(w(18,'tower')-.15,thud(80,.3),.7);coin(w(18,'tower'))
    steps(C[19],C[20]-.1,.242,.3,130);E(w(19,'austria'),thud(90,.2),.4)
    d=C[21]-C[20]
    for i in(1,2,3):paper(C[20]+d*i/3.2)
    wind(C[22],C[23]-C[22],.08);steps(C[23]+.1,C[24]-.1,.393,.28,115);E(L[24]+.38,thud(75,.4),.7);stamp(w(24,'again')+.1);bell(w(25,'same'))
    phone(C[26]+.15);siren(C[26]+1.1,C[27]-C[26]-1.1,.06)
    wind(C[27],C[28]-C[27],.12,150,600);t=tt(1.1)
    for f in(98,147):E(C[27]+.35,(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.minimum(1,t*8)*np.minimum(1,(1.1-t)*5),.18)
    E(C[28]+(C[29]-C[28])*.55,thud(110,.2),.4);reg(C[28]+(C[29]-C[28])*.6)
    a=C[29]
    while a<C[30]-.2:E(a,thud(150,.1),.3);E(a+.12,ting(800,.1,40),.12);a+=.27
    stamp(w(29,'five'));low(w(30,'another')-.1);wind(w(30,'another'),1.2,.12,1500,6000)
    for i in range(6):E(C[31]+.15+i*.13,ting(900,.06,50),.2)
    phone(C[31]+1.05) if C[32]-C[31]>2.0 else None
    wind(C[32],w(32,'alcatraz')-C[32]+.3,.14);door(w(32,'alcatraz')+.53);scratch(L[34],int((V-L[34])/.09))
    bell(E0+.5);E(E0+1.4,whoosh(.2),.25);E(E0+1.62,ting(700,.8,5),.16);E(E0+2.25,ting(3136,.9,5),.12)
    # musette waltz, A minor, 3/4
    b=60/150;ch=[(110,220,261.6,329.6),(110,220,261.6,329.6),(82.4,207.7,246.9,329.6),(110,220,261.6,329.6),(73.4,220,293.7,349.2),(110,220,261.6,329.6),(82.4,207.7,246.9,293.7),(110,220,261.6,329.6)]
    ml=[659,0,587,523,0,494,415,0,494,523,0,440,698,0,659,587,0,523,494,0,415,440,0,0]
    quiet=[(w(9,'sale')-.2,w(9,'scrap')+.6),(C[21],C[22]),(C[22],C[23]),(w(30,'another')-.1,C[31]),(C[32],C[33])]
    i=0
    while i*b<E0-.2:
        q=i*b;bar=(i//3)%8;c=ch[bar]
        if not any(x<=q<y for x,y in quiet):
            if i%3==0:add(mu,q,pluck(c[0],.5),.5)
            else:
                for f in c[1:]:add(mu,q,reed(f,.13),.035)
            m=ml[i%24]
            if m and (i//24)%2==0:add(mu,q,reed(m,b*1.5 if ml[(i+1)%24]==0 else b*.9),.055)
        i+=1
    pad(C[22],C[23]-C[22],(55,110,164.8,261.6),.09);pad(C[32],C[34]-C[32],(55,82.4,164.8,261.6),.09)
    for j,(f,a) in enumerate(((440,.3),(523,.6),(659,.9),(880,1.2),(830,1.8),(880,2.4))):add(mu,E0+a,reed(f,.5 if j>4 else .28),.07)
    for f in(110,220,329.6):add(mu,E0+2.4,pluck(f,1.0),.25)
else:
    wind(0,C[1],.12);cluck(.7,.1);E(C[1]+.3,thud(120,.15),.3)
    a=w(1,'mother')-.15;low(a);E(a,thud(50,.6),.8);E(w(2,'chicken')-.2,ting(2093,.8,5),.12)
    for i in range(3):cluck(C[3]+.1+i*.55,.09,1+.1*i)
    bell(w(3,'mike')-.05)
    E(L[4]+.15,whoosh(.4),.3);t=tt(max(.2,L[5]-.75-L[4]-.3));E(L[4]+.3,np.sin(2*np.pi*(130+40*t/t[-1])*t)*(t/t[-1])**2,.16);E(L[5]-.66,whoosh(.18),.6);E(L[5]-.5,thud(60,.5),1.1)
    for i in range(3):E(C[5]+.4+i*.5,whoosh(.4),.06)
    pop(L[6]+.35);cluck(L[6]+.5,.0)
    a=L[6]+1.05;E(a,whoosh(.2),.4)
    t=tt(.9)
    for f in(233,277,330,392):E(a,np.sin(2*np.pi*f*t)*np.exp(-t*3.5),.11)
    steps(C[7]+.05,w(7,'tries')-.2,.35,.16,240);a=w(7,'tries')
    while a<C[8]-.2:E(a,thud(300,.08),.3);a+=.785
    gurgle(w(8,'crow')-.05,.75,.25)
    pad(C[9],1.6,(130.8,196,261.6,329.6),.08);cluck(w(9,'still')+.5,.0);a=w(9,'still')-.1
    for f in(392,494,587):E(a+.02,ting(f,.7,6),.1)
    scratch(C[10]+.3,6);scratch(w(10,'missed'),4);stamp(w(10,'vein')+.5);pop(w(11,'ear'));pop(w(11,'brain'));stamp(w(12,'enough')+.1)
    E(w(13,'decides')+.1,thud(130,.3),.4);bell(w(13,'keep') if any(x.startswith('keep') and i==13 for i,x,_ in TK) else C[14]-1);E(w(14,'eyedropper')-.3,whoosh(.2),.25)
    for i in range(3):pop(w(14,'eyedropper')+.1+i*.7)
    d=C[16]-C[15];gurgle(C[15]+d*.42,d*.42,.14)
    crowd(C[16],C[17]-C[16],.4);engine(C[17],C[18]-C[17],.14);E(C[17]+.4,sum(np.sin(2*np.pi*f*tt(.25)) for f in(392,494))*np.minimum(1,(.25-tt(.25))*30),.07)
    crowd(C[18],C[19]-C[18],.25);coin(L[18]+.3);coin(L[18]+.7)
    for i in range(5):a=C[19]+.15+i*.3;E(a,band(int(.05*SR),1500,9000)*np.hanning(int(.05*SR)),.4);E(a,ting(2400,.15,25),.08)
    for i in range(6):E(L[20]+.2+i*.13,thud(140,.12),.4)
    reg(w(20,'month'));reg(C[21]+.3)
    a=C[22]+.2
    while a<C[23]-.2:E(a,thud(260,.07),.22);a+=.26
    d=C[24]-C[23]
    for i in range(18):tick(C[23]+d*(.04+.58*i/18))
    bell(C[23]+d*.63)
    wind(C[24],C[25]-C[24],.1);t=tt(C[25]-C[24]);E(C[24],np.sign(np.sin(2*np.pi*120*t))*(.4+.6*(np.sin(2*np.pi*4.9*t)*np.sin(2*np.pi*1.1*t)>-.5)),.012)
    gurgle(C[25]+.3,.4,.12);gurgle(C[25]+.95,.4,.1)
    a=C[26]+.2
    while a<C[27]-.3:E(a,thud(150,.1),.25);E(a+.1,band(int(.1*SR),800,4000)*np.hanning(int(.1*SR)),.12);a+=.24
    low(C[27]+.1);wind(C[28],C[30]-C[28],.05);E(w(30,'sold') if any(i==30 for i,_,_ in TK) and any(i==30 and x.startswith('sold') for i,x,_ in TK) else w(29,'sold'),thud(70,.4),.7)
    pop(w(29,'tells'));crowd(C[30],C[31]-C[30],.5);steps(C[31],E0-.1,.225,.22,140);steps(C[31]+.1,E0-.1,.225,.18,170);crowd(C[31],E0-C[31],.3)
    bell(E0+.45);gurgle(E0+1.5,.5,.12)
    # banjo two-step in G
    b=60/132/2;ch=[(98,146.8),(98,146.8),(130.8,98),(98,146.8),(98,146.8),(98,146.8),(110,73.4),(98,73.4)]
    ro=[392,493.9,587.3,784,493.9,587.3,784,587.3];rc=[392,523.3,659.3,784,523.3,659.3,784,659.3];rd=[370,440,587.3,740,440,587.3,740,587.3]
    quiet=[(w(1,'mother')-.15,C[2]),(L[4],C[7]),(C[10],C[10]+.6),(C[24],C[30])]
    i=0
    while i*b<E0-.2:
        q=i*b;bar=(i//8)%8;r=rc if bar==2 else rd if bar==6 else ro
        if not any(x<=q<y for x,y in quiet):
            if i%4==0:add(mu,q,pluck(ch[bar][(i//4)%2],.4),.5)
            if i%4==2:
                m=int(.04*SR);add(mu,q,band(m,3000,9000)*np.exp(-np.arange(m)/SR*90),.09)
            add(mu,q,pluck(r[i%8],.28,.6),.085 if i%8 not in(0,3) else .13)
        i+=1
    pad(C[24],C[27]-C[24]+.3,(65.4,98,155.6),.1);pad(C[27],C[28]-C[27]+.3,(61.7,92.5,146.8),.11);pad(C[28],C[30]-C[28],(65.4,98,130.8,164.8,196),.1)
    for a,f in((C[28]+.4,784),(C[28]+1.2,659.3),(C[28]+2.0,587.3)):add(mu,a,pluck(f,1.4,.25),.18)
    for f,a in((392,.3),(494,.55),(587,.8),(784,1.05),(659,1.5),(587,1.8),(784,2.1)):add(mu,E0+a,pluck(f,.8,.45),.24)
    for f in(98,196,293.7):add(mu,E0+2.1,pluck(f,1.2),.28)
for nme,x in(('fx.wav',fx),('music.wav',mu)):
    x=np.tanh(x);o=wave.open(D+'/'+nme,'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((x*32000).astype('<i2').tobytes());o.close()
print(D,'fx peak',round(np.abs(fx).max(),2),'music peak',round(np.abs(mu).max(),2),T)
