"""Extract player-facing fields. Each export has a frozen baseline. No save access."""
import argparse, collections, hashlib, itertools, json, re
from pathlib import Path
P=Path(__file__).resolve().parents[1]
B=None
BUILD='20024408'
def sha(b):return hashlib.sha256(b).hexdigest()
def js(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':'))
def read(path):return path.read_text(encoding='utf-8-sig')
def emit(path,s):
    path.parent.mkdir(exist_ok=True,parents=True)
    path.write_text(s,encoding='utf-8',newline='\n')
def pluginlist(w):
    return json.loads(read(w/'js/plugins.js').split('=',1)[1].strip().rstrip(';'))
def check():
    for k,v in json.loads(read(P/'resources.sha256.json')).items():
        if k.startswith('data/') or k in ('index.html','js/plugins.js'):
            if sha((B/'www'/k).read_bytes())!=v:raise ValueError('Baseline changed: '+k)
def db(name):return json.loads(read(B/'www/data'/(name+'.json')))
PARAMS={
    'TDDP_PixelPerfect':'en',
    'YEP_CoreEngine':'Gold Overlap',
    'SRD_AltMenuScreen_Phantasia':'"Play Time" Text',
    'YEP_EquipCore':'Finish Command|Remove Text',
    'YEP_StatusMenuCore':'General Command|Parameters Text|Experience Text|Total Format|Parameters Command|Graph Text|Elements Command|States Command|Attributes Command',
    'YEP_ClassChangeCore':'Class Command|Class Change Command|Finish Command',
    'YEP_SkillLearnSystem':'Learn Command|Confirm Text|Confirm Yes|Confirm No|Learned Text|Learn Cost',
    'YEP_BattleEngineCore':'User Help Text|Ally Help Text|Allies Help Text|Enemy Help Text|Enemies Help Text|All Help Text|Random Help Text',
    'YEP_X_CounterControl':'Counter Name',
    'YEP_X_InBattleStatus':'Command Text|Healthy Text|Healthy Help',
    'YEP_VictoryAftermath':'Battle Results Text|Battle Drops Text|Level Up Text|Max Level Text|Gained EXP Text',
    'YEP_X_AftermathLevelUp':'Level Up Title|Skill Text Singular|Skill Text Plural',
    'YEP_ShopMenuCore':'Cannot Equip|Recovery Format|Add State|Add Buff|Remove State|Remove Buff',
    'YEP_StealSnatch':'Fail Text|Success Text|Steal Empty|Gold Help Text|Already Stolen',
    'SRD_FullscreenToggleOption':'Option Name',
    'YEP_BattleAniSpeedOpt':'Option Name|Speed 4'}
GROUP={'Actors':'a','Classes':'c','States':'t','Skills':'s','Enemies':'e','Weapons':'w','Armors':'r','Items':'i'}
SPLIT=set('sd378 sd380 sd440 sd475 sd476 sd477 sd478 sd479 sd480 sd481'.split())
# Enemy variants often reuse a party tooltip despite different scopes or effects.
SPLIT.update('sd'+str(i) for i in (6,148,159,160,161,162,163,164))
SPLIT.update(('wd9','th35'))
# Seven original messages disagree with the executed item award. The same
# message can be correct elsewhere; route by the adjacent fixed grant sequence.
AWARDS={
    'CommonEvents/29/list/450/parameters/0':[(127,107,1)],
    'Map033/events/19/pages/0/list/4/parameters/0':[(126,7,4)],
    'Map076/events/30/pages/0/list/5/parameters/0':[(126,21,37),(126,23,20)],
    'Map078/events/3/pages/0/list/6/parameters/0':[(126,21,30),(126,22,25),(126,23,15)],
    'Map100/events/7/pages/0/list/4/parameters/0':[(126,6,1)],
    'Map183/events/2/pages/0/list/6/parameters/0':[(126,100,1),(126,92,1),(126,86,1)],
    'Map184/events/23/pages/0/list/6/parameters/0':[(128,251,1),(128,261,1),(128,221,1)]
}
def catalog():
    split=SPLIT.union('sd'+str(x['id']) for x in db('Skills')[277:] if x and 'PSV Weapon' not in x['note'])
    rows=[]
    idx=collections.defaultdict(dict)
    def add(f,path,text,cat,ctx='',group=None,span=1):
        if not text or not text.strip():return
        uniq=idx[cat]
        # Equal English tooltips can point at a different trait in the database.
        signature=(text, group if group in split else '')
        if signature not in uniq:uniq[signature]=group or cat+str(len(uniq)+1)
        key=uniq[signature]
        pathstr='/'.join(str(z) for z in path)
        uid=f+'/'+pathstr
        file='www/data/'+f+'.json'
        if f=='Plugin':file='www/js/plugins.js'
        if f=='Literal':file='www/js/plugins/'+path[0]+'.js'
        rows.append(dict(unit_id=uid,category=cat,key=key,source=text,context=ctx,source_file=file,source_locator={'db':f,'path':path,'span':span},source_sha256=sha(text.encode('utf8'))))
    for k,prefix in GROUP.items():
        for x in db(k):
            if not x:continue
            n=x['id']
            for field in ('name','nickname','profile','description','message1','message2','message3','message4'):
                if not x.get(field):continue
                typ={'name':'n','description':'d'}.get(field,'m')
                add(k,[n,field],x[field],prefix+typ,x['name']+' '+field, prefix+typ+str(n) if typ!='m' else None)
            if k=='States':
                m=re.search(r'<Help Description>(.*?)</Help Description>',x['note'],re.S|re.I)
                if m:add(k,[n,'note'],m[1].strip(),'th',x['name'],'th'+str(n))
    sys=db('System')
    for k in ['skillTypes','elements','equipTypes','armorTypes','weaponTypes']:
        for n,v in enumerate(sys[k]):add('System',[k,n],v,'u',k)
    for k,a in sys['terms'].items():
        for n,v in (a.items() if type(a)==dict else enumerate(a)):add('System',['terms',k,n],v,'u',k+' '+str(n))
    for entry in pluginlist(B/'www'):
        k=entry['name']
        if not entry['status'] or k not in PARAMS:continue
        for prop,v in entry['parameters'].items():
            if prop in PARAMS[k].split('|') or (k=='YEP_StatusMenuCore' and prop.endswith(' Name')) or (k=='YEP_X_InBattleStatus' and prop.endswith(('buff Help','buff Text','Buff Text','Buff Help'))):
                add('Plugin',[k,prop],v,'p',k+' / '+prop)
    add('Literal',['Quit_Button_for_Title_Menu','quit'],'Quit Game','p','title')
    def commands(f,lst,path,ctx):
        for j,q in enumerate(lst):
            pp=path+[j,'parameters']
            a=q['parameters']
            if q['code']==101:
                msgs=[c['parameters'][0] for c in itertools.takewhile(lambda c:c['code']==401,lst[j+1:])]
                if msgs:add(f,path+[j+1,'parameters',0],'\n'.join(msgs),'d',ctx+' | '+a[0]+':'+str(a[1]),span=len(msgs))
            if q['code']==102:
                for c,y in enumerate(a[0]):add(f,pp+[0,c],y,'q',ctx)
            if q['code']==402:add(f,pp+[1],a[1],'q',ctx)
            if q['code']==405:add(f,pp+[0],a[0],'z',ctx)
            if q['code'] in [320,324,325]:add(f,pp+[1],a[1],'an',ctx)
    for x in db('CommonEvents'):
        if x:commands('CommonEvents',x['list'],[x['id'],'list'],x['name'])
    for x in db('Troops'):
        if x:
            for j,pg in enumerate(x['pages']):commands('Troops',pg['list'],[x['id'],'pages',j,'list'],x['name'])
    info=db('MapInfos')
    for fp in sorted((B/'www/data').glob('Map[0-9]*.json')):
        k=fp.stem
        m=db(k)
        tag=info[int(k[3:])]['name']
        add(k,['displayName'],m['displayName'],'m',tag)
        for e in m['events']:
            if e:
                for j,pg in enumerate(e['pages']):commands(k,pg['list'],['events',e['id'],'pages',j,'list'],tag+' / '+e['name'])
    found=set()
    for row in rows:
        uid=row['unit_id']
        if uid not in AWARDS:continue
        loc=row['source_locator'];seq=db(loc['db'])
        for part in loc['path'][:-3]:seq=seq[part]
        j=loc['path'][-3]-1
        award=AWARDS[uid]
        if row['category']!='d' or j<len(award) or seq[j]['code']!=101:raise ValueError(uid)
        for step,(code,idx,n) in zip(seq[j-len(award):j],award):
            if step['code']!=code or step['parameters'][:4]!=[idx,0,0,n] or step['indent']!=seq[j]['indent']:
                raise ValueError('Changed reward for '+uid)
        loc['grant']=award
        row['key']='award'+str(list(AWARDS).index(uid)+1)
        found.add(uid)
    if found!=set(AWARDS):raise ValueError('Review missing or moved rewards')
    assert len(rows)==len({r['unit_id'] for r in rows})
    return rows
def groups(rows):
    out={}
    for r in rows:
        assert r['key'] not in out or out[r['key']]['source']==r['source'], r
        out.setdefault(r['key'],r)
    return out
