"""canadian(q,a): does a question lean on Canada? Run it to count them per category."""
import re,json,glob
P=r"canad|quebec|québ|ontari|toronto|montr[eé]al|vancouver|ottawa|calgary|edmonton|winnipeg|manitob|saskat|albertan?\b|british columbia|\bb\.?c\.?'?s?\b|nova scotia|new brunswick|newfoundland|labrador|prince edward island|yukon|nunavut|northwest territories|halifax|\bcbc\b|trudeau|carney|mulroney|chr[eé]tien|harper government|\bnhl\b|stanley cup|gretzky|tim hortons|blue jays|raptors|maple leafs|canadiens|grey cup|\bcfl\b|\bjuno\b|giller|governor general|inuit|haida|mountie|rcmp|niagara|great lakes|bay street|tragically hip|degrassi|schitt|banff|jasper|whistler|gord(on)? |stratford festival|group of seven|eglinton|haligonian|acadian|m[eé]tis|terry fox|atwood|munro|ondaatje|poutine|butter tart|nanaimo"
R=re.compile(P,re.I)
canadian=lambda q,a:bool(R.search(q+' '+a))
if __name__=='__main__':
    for f in sorted(glob.glob('q/*.jsonl')+glob.glob('easy/*.jsonl')):
        L=[json.loads(l) for l in open(f)];print(f,len(L),sum(canadian(*x[:2]) for x in L))
