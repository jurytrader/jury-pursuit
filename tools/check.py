"""usage: python3 check.py q/<cat>.jsonl  -> one ["question","answer"] per line"""
import sys,json,re,collections
norm=lambda s:re.sub(r'[^a-z0-9 ]','',s.lower()).strip()
stop=set('the a an of in on is was what which who whose where when how did does do to for by and with from that this it its as at name year country city many first'.split())
bad=0;R=[]
def e(i,m):
    global bad;bad+=1;print(f'line {i}: {m}')
for i,l in enumerate(open(sys.argv[1],encoding='utf8'),1):
    try:
        q,a=json.loads(l);assert isinstance(q,str) and isinstance(a,str)
    except Exception as x: e(i,f'bad json {x}');continue
    if not q.endswith('?'): e(i,'no question mark: '+q)
    if len(q)>190: e(i,f'question too long ({len(q)}): '+q)
    if len(a)>70: e(i,f'answer too long ({len(a)}): '+a)
    n=norm(re.sub(r'\(.*?\)','',a))
    if len(n)>3 and f' {n} ' in f' {norm(q)} ' : e(i,f'answer appears in question: {q} -> {a}')
    R.append((i,q,a,set(norm(q).split())-stop))
for x in range(len(R)):
    for y in range(x):
        A,B=R[x],R[y];j=len(A[3]&B[3])/max(1,len(A[3]|B[3]))
        if j>.6 or (j>.35 and norm(A[2])==norm(B[2])): e(A[0],f'near-duplicate of line {B[0]}: {A[1]} / {B[1]}')
c=collections.Counter(norm(r[2]) for r in R)
print('answers used 4+ times:',[k for k,v in c.items() if v>3])
print(len(R),'questions,',bad,'problems')
