"""Builds t01-malloy/scenes.js (full episode) from v2/scenes.js + part2.js + narration times. python -I build3.py"""
import json, re, difflib
D='t01-malloy/'
T=json.load(open(D+'timing.json'));L=[s['start'] for s in T['shots']];dur=round(L[35]+7.6,2)
W=json.load(open(D+'words.json'));norm=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
toks=[(i,w) for i,s in enumerate(T['shots']) for w in s['text'].split()]
sm=difflib.SequenceMatcher(None,[norm(w) for _,w in toks],[norm(w['text']) for w in W],autojunk=False)
at=[None]*len(toks)
for a,b,n in sm.get_matching_blocks():
    for k in range(n):at[a+k]=W[b+k]['start']
for i in range(len(toks)):   # unmatched words: spread between neighbours
    if at[i] is None:
        j=i
        while j<len(at) and at[j] is None:j+=1
        lo=at[i-1] if i and toks[i-1][0]==toks[i][0] else L[toks[i][0]]
        hi=at[j] if j<len(at) and toks[j][0]==toks[i][0] else lo+.4*(j-i+1)
        at[i]=lo+(hi-lo)/(j-i+1);print('interp',toks[i],round(at[i],2))
def wt(line,word):return round(next(at[i] for i,(l,w) in enumerate(toks) if l==line and norm(w).startswith(word)),2)
WT=dict(turp=wt(10,'turp'),horse=wt(10,'horse'),rat=wt(10,'rat'),crash=round(wt(20,'taxi')+.44,2),cent=wt(24,'cent'),pneu=wt(29,'pneu'),man=wt(31,'man'),dig=wt(32,'and'),chair=wt(34,'electric'))
s=open(D+'v2/scenes.js',encoding='utf8').read()
caps=json.loads(re.search(r'const CAPS=(\[.*?\]);\n',s,re.S).group(1).replace(',.',',0.').replace('[.','[0.').replace("'",'"'))
caps=[c for c in caps if c[0]<33.3]
i=0
while i<len(toks):
    l=toks[i][0]
    if l<10:i+=1;continue
    if l==35 and norm(toks[i][1])=='three':
        caps.append([at[i],0,'$3,500.']);break
    g=[toks[i][1]];j=i+1
    while j<len(toks) and toks[j][0]==l and not re.search(r'[.,:]$',g[-1]) and len(' '.join(g+[toks[j][1]]))<=(20 if re.search(r'[.,:]$',toks[j][1]) else 14) and not (l==35 and norm(toks[j][1])=='three'):g.append(toks[j][1]);j+=1
    caps.append([at[i],0,' '.join(g)]);i=j
for k,c in enumerate(caps):
    if c[1]==0:
        n=caps[k+1][0] if k+1<len(caps) else c[0]+1.9
        c[1]=round(min(n,c[0]+1.7),2)
    c[0]=round(c[0],2)
s=s[:s.index(" old(2,28.6")]+' old(2,28.6,31.2,\'x\'),old(3,31.2,LN[10]-.12,\'y\')];\n'
s=s.replace('const old=',f'const LN={json.dumps(L)},WT={json.dumps(WT)},DUR={dur};\nconst old=',1)
p=open(D+'part2.js',encoding='utf8').read()
s+=p+'const SHOTS=[...NEW,...P2];\nconst CAPS='+json.dumps(caps)+';\n'
open(D+'scenes.js','w',encoding='utf8',newline='\n').write(s)
print('DUR',dur,WT);print([c for c in caps if c[0]>33])
for i,x in enumerate(L):print(i,x,T['shots'][i]['text'])
