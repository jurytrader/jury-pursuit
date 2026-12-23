import json
out=[]
for c in 'geography entertainment history arts science sports'.split():
    rows=[json.loads(l) for l in open(f'q/{c}.jsonl',encoding='utf8') if l.strip()]
    print(c,len(rows));out+=[json.dumps([c,q.strip(),a.strip()],ensure_ascii=False) for q,a in rows]
open('../questions.json','w',encoding='utf8').write('[\n'+',\n'.join(out)+'\n]\n');print(len(out))
