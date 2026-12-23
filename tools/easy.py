"""Easier deck = first-edition questions no longer in the regular deck, minus any that repeat a regular fact. usage: easy.py <old q dir>"""
import json,re,sys,os
cs='geography entertainment history arts science sports'.split()
st=set('the a an of in on is was what which who whose where when how did does do to for by and with from that this it its as at name year country city first many his her their are be into after became were won'.split())
n=lambda s:re.sub(r'^(the|a|an) ','',re.sub(r'[^a-z0-9 ]','',re.sub(r'\(.*?\)','',s.lower())).strip())
w=lambda q:set(n(q).split())-st
N=[(w(q),n(a)) for c in cs for q,a in map(json.loads,open(f'q/{c}.jsonl'))]
os.makedirs('easy',exist_ok=True)
for c in cs:
    k=[]
    for q,a in map(json.loads,open(f'{sys.argv[1]}/{c}.jsonl')):
        W,A=w(q),n(a)
        if not any((A==b and len(W&v)>=1) or len(W&v)/len(W|v)>.4 for v,b in N): k.append([q,a])
    open(f'easy/{c}.jsonl','w').write(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in k));print(c,len(k))
