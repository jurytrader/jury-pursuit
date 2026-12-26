"""Regular deck: q/*.jsonl (500 each). Easier deck: easy/*.jsonl, marked with a trailing 1."""
import json,os
from canada import canadian
def qid(s):
    x=2166136261
    for c in s: x=((x^ord(c))*16777619)&0xffffffff
    return x
def b36(x):
    d=''
    while x: x,r=divmod(x,36);d='0123456789abcdefghijklmnopqrstuvwxyz'[r]+d
    return d or '0'
out=[]
for c in 'geography entertainment history arts science sports'.split():
    for d,e in (('q',[]),('easy',[1])):
        f=f'{d}/{c}.jsonl'
        if not os.path.exists(f): continue
        rows=[json.loads(l) for l in open(f,encoding='utf8') if l.strip()]
        rows=[x for x in rows if d=='q' or not canadian(*x[:2])]
        print(c,d,len(rows));
        # a reworded question keeps the id of its first wording (third field), so nobody is asked it again
        for q,a,*k in rows: q=q.strip();out.append(json.dumps([c,q,a.strip(),*([e[0] if e else 0,k[0]] if k and k[0]!=b36(qid(q)) else e)],ensure_ascii=False))
open('../questions.json','w',encoding='utf8').write('[\n'+',\n'.join(out)+'\n]\n');print(len(out))

import collections
P=[json.loads(l) for l in out];ids=[int(x[4],36) if len(x)>4 else qid(x[1]) for x in P]
assert len(set(ids))==len(ids),'two questions share an id: reword one'
print('per yearly share:',sorted(collections.Counter((x[0],len(x)>3 and x[3]==1,i%5) for x,i in zip(P,ids)).values()))

# one note per question, shown under the answer: notes/<category>.tsv, id TAB note
N={}
for c in 'geography entertainment history arts science sports'.split():
    for l in open(f'notes/{c}.tsv',encoding='utf8'):
        if l.strip(): i,t=l.rstrip('\n').split('\t');assert i not in N,i;N[i]=t
K=[x[4] if len(x)>4 else b36(qid(x[1])) for x in P]
no=[x[1] for x,i in zip(P,K) if i not in N];assert not no,('no note for',len(no),no[:5])
open('../notes.json','w',encoding='utf8').write('{\n'+',\n'.join(json.dumps(i)+':'+json.dumps(N[i],ensure_ascii=False) for i in K)+'\n}\n');print('notes',len(K))

# three wrong answers per question for the multiple choice mode: choices/<category>.tsv, id TAB wrong TAB wrong TAB wrong [TAB short form of the right one]
W={}
for c in 'geography entertainment history arts science sports'.split():
    for l in open(f'choices/{c}.tsv',encoding='utf8'):
        if l.strip(): i,*t=l.rstrip('\n').split('\t');assert i not in W and len(t) in(3,4) and all(t),l;W[i]=t
no=[x[1] for x,i in zip(P,K) if i not in W];assert not no,('no choices for',len(no),no[:5])
open('../choices.json','w',encoding='utf8').write('{\n'+',\n'.join(json.dumps(i)+':'+json.dumps(W[i],ensure_ascii=False,separators=(',',':')) for i in K)+'\n}\n');print('choices',len(K))
