"""Translation editor. Saves exact source hashes, never approves an unknown key."""
from catalog import *
import sys
T=P/'translations'/'译稿.tsv'
def load_trans(g):
    out={}
    if T.exists():
        for line in read(T).splitlines():
            k,h,v=line.split('\t',2)
            if h!=g[k]['source_sha256'] or not v.strip() or k in out:raise ValueError(k)
            out[k]=v
    for k in json.loads(read(P/'unchanged.json')):
        if k in out: raise ValueError('Duplicate translation '+k)
        out[k]=g[k]['source']
    return out
