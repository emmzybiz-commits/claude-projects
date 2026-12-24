"""python -I -X utf8 build.py <story>: lib.js + <story>/shots.js + narration word times -> <story>/scenes.js"""
import json,re,difflib,sys
D=sys.argv[1]+'/';END=3.4
T=json.load(open(D+'timing.json',encoding='utf8'));L=[s['start'] for s in T['shots']]
W=json.load(open(D+'words.json',encoding='utf8'));norm=lambda w:re.sub(r'[^a-z0-9]','',w.lower().replace('é','e'))
toks=[(i,w) for i,s in enumerate(T['shots']) for w in s['text'].split()]
sm=difflib.SequenceMatcher(None,[norm(w) for _,w in toks],[norm(w['text']) for w in W],autojunk=False)
at=[None]*len(toks);lastend=T['shots'][-1]['end']-1.5
for a,b,n in sm.get_matching_blocks():
    for k in range(n):
        v=W[b+k]['start'];l=toks[a+k][0]
        if L[l]-.4<=v<=T['shots'][l]['end']+.2:at[a+k]=max(v,L[l])
for i in range(len(toks)):
    if at[i] is None:
        j=i
        while j<len(at) and at[j] is None and toks[j][0]==toks[i][0]:j+=1
        lo=at[i-1] if i and toks[i-1][0]==toks[i][0] else L[toks[i][0]]
        hi=at[j] if j<len(at) and toks[j][0]==toks[i][0] else lo+.35*(j-i+1)
        at[i]=lo if i==0 or toks[i-1][0]!=toks[i][0] else lo+(hi-lo)/(j-i+1);print('interp',toks[i],round(at[i],2))
fix=json.load(open(D+'story.json',encoding='utf8')).get('caps',[])
caps=[];i=0
while i<len(toks):
    l=toks[i][0];f=next((f for f in fix if f[0]==l and norm(toks[i][1])==f[1]),None)
    if f:caps.append([at[i],f[3],l]);i+=f[2];continue
    g=[toks[i][1]];j=i+1
    while j<len(toks) and toks[j][0]==l and not re.search(r'[.,:?]$',g[-1]) and len(' '.join(g+[toks[j][1]]))<=(20 if re.search(r'[.,:?]$',toks[j][1]) else 14) and not any(f[0]==l and norm(toks[j][1])==f[1] for f in fix):g.append(toks[j][1]);j+=1
    caps.append([at[i],' '.join(g),l]);i=j
out=[[round(c[0],2),round(min(caps[k+1][0] if k+1<len(caps) else c[0]+1.7,c[0]+1.7),2),c[1]] for k,c in enumerate(caps)]
DUR=round(lastend+END,2)
s=open('lib.js',encoding='utf8').read()+f'\nconst LN={json.dumps(L)},TK={json.dumps([[l,norm(w),round(a,2)] for (l,w),a in zip(toks,at)])},DUR={DUR},VEND={round(lastend,2)};\n'
s+=open(D+'shots.js',encoding='utf8').read()+'\nconst CAPS='+json.dumps(out,ensure_ascii=False)+';\n'
open(D+'scenes.js','w',encoding='utf8',newline='\n').write(s)
json.dump({'L':L,'TK':[[l,norm(w),round(a,2)] for (l,w),a in zip(toks,at)],'DUR':DUR,'VEND':lastend},open(D+'cues.json','w'))
print(sys.argv[1],'DUR',DUR,'| heard:',' '.join(w['text'] for w in W))
