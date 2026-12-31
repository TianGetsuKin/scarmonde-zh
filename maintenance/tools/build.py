from catalog import *
from draft import load_trans
import subprocess
DIGITS='0123456789abcdefghijklmnopqrstuvwxyz'
def key(t):
    b=t.encode('utf-16le');h=2166136261
    for i in range(0,len(b),2):
        h=((h^(b[i]+256*b[i+1]))*16777619)&0xffffffff
    s=''
    while h:
        h,m=divmod(h,36)
        s=DIGITS[m]+s
    return str(len(b)//2)+':'+(s or '0')
def payload(rows,g,t):
    out={'plugins':{},'data':{},'quit':'退出游戏','d':{},'m':{},'z':{},'q':{},'th':{},'awards':{}}
    seen={}
    for r in rows:
        k=r['key']
        if k not in t:continue
        h=key(r['source'])
        assert seen.setdefault(h,r['source'])==r['source']
        v=t[k];loc=r['source_locator'];f=loc['db'];path=loc['path'];cat=r['category']
        if r['source']==v:continue
        if 'grant' in loc:out['awards'].setdefault(h,[]).append([loc['grant'],v])
        elif cat=='th':out['th'][str(path[0])]=[h,v]
        elif cat in ['d','m','z','q']:out[cat][h]=v
        elif f=='Literal':out['quit']=v
        elif f=='Plugin':out['plugins'].setdefault(path[0],{})[path[1]]=[r['source'],v]
        else:out['data'].setdefault(f,[]).append([path,h,v])
    return out
def dictionary():
    src=P/'translations/name-pinyin-unihan17.json'
    assert sha(src.read_bytes())=='766d77e9ce292f21a5d48ceae9eca48ad3e2ed1b6de4d499e0e3159f650b57c1'
    d=json.loads(read(src))
    assert len(d)==418 and len(set(''.join(d.values())))==20446
    assert all(re.fullmatch('[a-z]+',k) and v and len(set(v))==len(v) and all(0x3400<=ord(c)<0xa000 for c in v) for k,v in d.items())
    return d
def plugin_source():
    template=read(P/'runtime/NameInput.js')
    tag='/*__SC_LEXICON__*/{}'
    notice=P/'translations/Unicode-Data-License.txt'
    assert template.count(tag)==1 and sha(notice.read_bytes())=='e7a93b009565cfce55919a381437ac4db883e9da2126fa28b91d12732bc53d96'
    return (read(P/'runtime/ScarmondeZH.js').rstrip()+'\n\n'+template.replace(tag,js(dictionary())).rstrip()
            +'\n\n/* Unihan 17.0 data for name entry\n'+read(notice).rstrip()+'\n*/\n')
def make(dest,partial=False):
    check();rows=catalog();g=groups(rows);t=load_trans(g)
    missing=[r for k,r in g.items() if k not in t]
    if missing and not partial:raise ValueError(('Missing',len(missing),[r['key'] for r in missing[:6]]))
    w=dest/'www'
    idx=read(B/'www/index.html')
    anchor='<script type="text/javascript" src="js/main.js"></script>'
    assert idx.count(anchor)==1
    emit(w/'index.html',idx.replace(anchor,'<script type="text/javascript" src="js/scarmonde-text.js"></script>\n        '+anchor))
    cfg=payload(rows,g,t)
    emit(w/'js/scarmonde-text.js',read(P/'runtime/boot.js').replace('__STRINGS__',js(cfg).replace('\u2028','\\u2028').replace('\u2029','\\u2029')))
    emit(w/'js/plugins/ScarmondeZH.js',plugin_source())
    for x in ['js/scarmonde-text.js','js/plugins/ScarmondeZH.js']:subprocess.run(['node','--check',str(w/x)],check=True)
    print("Built", len(rows), "locations in", len(g), "translation groups")

if __name__ == '__main__':
    if not __debug__: raise SystemExit("Please run without -O")
    import catalog as source
    ap=argparse.ArgumentParser(description="Build Scarmonde r2 text resources")
    ap.add_argument("game", type=Path, help="Original directory containing www")
    ap.add_argument("output", type=Path, help="New staging directory")
    args=ap.parse_args()
    B=source.B=args.game.resolve(strict=True)
    out=args.output.resolve()
    if out.exists() or out.is_relative_to(B):
        raise SystemExit("Choose a new directory outside the game")
    make(out)
