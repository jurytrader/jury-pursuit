"""lists likely repeats between categories in the regular deck"""
import json,re
cs='geography entertainment history arts science sports'.split()
st=set('the a an of in on is was what which who whose where when how did does do to for by and with from that this it its as at name year country city first many his her their are be into after became were won has had but not than'.split())
n=lambda s:re.sub(r'^(the|a|an) ','',re.sub(r'[^a-z0-9 ]','',re.sub(r'\(.*?\)','',s.lower())).strip())
R=[(c,*json.loads(l)[:2]) for c in cs for l in open(f'q/{c}.jsonl')];W=[set(n(q).split())-st for _,q,_ in R]
for x in range(len(R)):
    for y in range(x):
        s=len(W[x]&W[y]);same=n(R[x][2])==n(R[y][2])
        if (same and s>=1 and R[x][0]!=R[y][0]) or (same and s>=3) or s/max(1,len(W[x]|W[y]))>.4: print(R[y],'|',R[x])
