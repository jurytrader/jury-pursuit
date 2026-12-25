"""Regular deck: q/*.jsonl (500 each). Easier deck: easy/*.jsonl, marked with a trailing 1."""
import json,os
from canada import canadian
out=[]
for c in 'geography entertainment history arts science sports'.split():
    for d,e in (('q',[]),('easy',[1])):
        f=f'{d}/{c}.jsonl'
        if not os.path.exists(f): continue
        rows=[json.loads(l) for l in open(f,encoding='utf8') if l.strip()]
        rows=[x for x in rows if d=='q' or not canadian(*x)]
        print(c,d,len(rows));out+=[json.dumps([c,q.strip(),a.strip(),*e],ensure_ascii=False) for q,a in rows]
open('../questions.json','w',encoding='utf8').write('[\n'+',\n'.join(out)+'\n]\n');print(len(out))

def qid(s):
    x=2166136261
    for c in s: x=((x^ord(c))*16777619)&0xffffffff
    return x
import collections
ids=[qid(json.loads(l)[1]) for l in out]
assert len(set(ids))==len(ids),'two questions share an id: reword one'
print('per yearly share:',sorted(collections.Counter((json.loads(l)[0],len(json.loads(l))>3,i%5) for l,i in zip(out,ids)).values()))
