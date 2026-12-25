"""Run before every release: gives the page a new version mark, so open apps know to offer the update."""
import hashlib,re,pathlib
p=pathlib.Path(__file__).parent.parent;f=p/'index.html';h=f.read_text();b=re.sub(r"const VERSION='[^']*'","const VERSION=''",h)
v=hashlib.sha256(b.encode()+(p/'questions.json').read_bytes()+(p/'relays.js').read_bytes()).hexdigest()[:10];f.write_text(b.replace("const VERSION=''",f"const VERSION='{v}'"));print(v)
