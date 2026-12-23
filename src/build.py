"""Baut ../index.html aus Katalog, Spieldaten, Sprites, style.css und app.js."""
import json,re,base64,os,sys
from catalog import *;from builds import *
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L=lambda f:json.load(open(f,encoding='utf-8-sig'))
G='gamedata/'
I=[L(G+'items.de-DE.json'),L(G+'items.en-US.json')];N=[L(G+'npcs.de-DE.json'),L(G+'npcs.en-US.json')]
R=L(G+'recipes.json');D=L(G+'drops.0.json');GR=L(G+'groups.json');Y=L(G+'yoyo.json');OLD=L('old.json')
warn=[]
N[0]['398']['n'],N[1]['398']['n']='Mondherr','Moon Lord'
hit=set()
def gram(t):
    for a,c in DEFIX:
        if a in t: hit.add(a);t=t.replace(a,c)
    return t
def F(t,l): return gram(fill(t,l)) if l==0 else fill(t,l)
npcs=set()
def fill(t,l):
    def f(m):
        k,i=m[1],m[2]
        if k=='n': npcs.add(int(i))
        n=(I if k=='i' else N)[l].get(i,{}).get('n')
        if not n: warn.append('Name fehlt '+m[0]+' in '+t);return '?'
        return n
    return re.sub(r'\{([in])(\d+)\}',f,t)
CAT={'Yoyo':'weapon','Mobilität':'mob','Boss':'boss','Zubehör':'acc','Material':'mat','Rüstung':'armor','Buff':'buff','Station':'station','Yoyo-Zubehör':'acc','Permanent':'perm','Meilenstein':'mile','NPC':'npc','Event':'event','Werkzeug':'tool','Optimierung':'opt','Arena':'arena'}
PR={'Kern':'core','Alternative':'alt','Optional':'opt','Sammlung':'col'}
om={}
for l in open('old_map.txt',encoding='utf8'):
    if l[0]!='#' and '|' in l:
        a=l.rstrip('\n').split('|');om[a[0]]=a[1:]
def its(s): return [[int(x) for x in v.split(',')] for v in s.split('/')] if s else []
rec={}
for r in R:
    if r.get('needMechdusa'):continue
    rec.setdefault(r['id'],[]).append(r)
E=[]
seen=set()
for o in OLD:
    r=o['r'];i=r[0];m=om.pop(i);seen.add(i)
    it=its(m[0]);fl=r[9]
    e=dict(id=i,p=r[1],c=CAT[r[3]],r=PR[r[4]],b=m[1],it=it,l=[x for x in m[2].split(',') if x],d=[x for x in r[8].split(',') if x],n=[re.sub(r' \((Nahkampf|Melee)\)','',o[k][0]) for k in('de','en')],w=r[10])
    if 'E' in fl:e['x']=1
    if 'C' in fl:e['ev']='C'
    if 'R' in fl:e['ev']='R'
    if m[3]:e['npc']=m[3]
    if it and len(it)==1 and len(it[0])==1 and i not in('cobweb','life','fruit','food','altar','fire_'): e['n']=[I[l][str(it[0][0])]['n'] for l in(0,1)]
    if i in PATCH: e['h']=[F(PATCH[i][k],l).split(' // ') for l,k in enumerate(('de','en'))]
    else:
        craft=any(x in rec for v in it for x in v)
        e['h']=[[t for t in ([] if craft else [o[k][1]+': '+o[k][2]])+[o[k][3]] if t] for k in('de','en')]
    E.append(e)
if om: warn.append('old_map übrig '+str(om))
for t in NEW:
    i,p,c,pr,b,items,locs,deps,npc,de,en=t
    assert i not in seen,i
    seen.add(i);it=its(items)
    e=dict(id=i,p=p,c=c,r=pr,b=b,it=it,l=[x for x in locs.split(',') if x],d=[x for x in deps.split(',') if x])
    if npc in('R','C'):e['ev']=npc
    elif npc:e['npc']=npc
    nm=NAMES.get(i) or SETS.get(i)
    if isinstance(nm,str): nm=[N[l][nm[1:]]['n'] for l in(0,1)]
    e['n']=list(nm) if nm else [' / '.join(I[l][str(v[0])]['n'] for v in it) for l in(0,1)]
    e['h']=[F(x,l).split(' // ') for l,x in enumerate((de,en))]
    e['w']=e['n'][1].split(' / ')[0].replace(' ','_').replace("'",'%27')
    E.append(e)
eid={e['id']:e for e in E}
for i in('pick','evilsword','evilgun','evilmagic'): eid[i]['ve']=1   # Variante hängt vom Weltbiom ab
for i,h in HEADS.items(): eid[i]['hd']=h
for i,s in SUMMON.items(): eid[i]['su']=s
for e in E:
    for l in e['l']: 
        if l not in LOC and l not in('evil','uevil'): warn.append(f"Ort {l} in {e['id']}")
    for d in e['d']:
        if d not in eid: warn.append(f"dep {d} in {e['id']}")
own={}
for e in E:
    for v in e['it']:
        for x in v: own.setdefault(x,e['id'])
    for x in e.get('hd',{}).values(): own.setdefault(x,e['id'])
# Rezepte rekursiv
used={};RO={}
def good(r):
    if r['id'] in(29,) :return False
    return True
def want(i,depth=0):
    if i in used:return
    used[i]=1
    if i in STOP or (i in MAT and i not in(12,)and depth>0 and i not in own and i not in(109,)):return
    rs=[r for r in rec.get(i,[]) if good(r)]
    out=[]
    for r in rs[:4]:
        ing=[]
        for a,q in r['in']:
            alt=[g for g in r['g'] if a in GR[str(g)]]
            ing.append([a,q]+([1] if alt else []))
        cond=[k[4:] for k in r if k.startswith('need')]
        x=[r['q'],r['tile'],ing]+([cond] if cond else [])
        out.append(x)
    if out:RO[i]=out
    for x in out:
        for a in x[2]: want(a[0],depth+1)
for e in E:
    for v in e['it']:
        for x in v: want(x)
    for x in e.get('hd',{}).values(): want(x)
    if 'su' in e: want(e['su'])
ST={18:36,16:35,17:33,77:221,86:332,106:363,114:398,133:524,134:525,412:3549,13:31,243:1430,247:1551,94:352,96:345,101:354,283:2172,304:2196,305:2197}
STN={26:('Dämonen-/Purpuraltar','Demon/Crimson Altar'),-1:('Von Hand','By hand')}
SC={13:150}
stations={}
for i,rs in RO.items():
    for r in rs:
        t=r[1]
        if t in STN: stations[t]=[0,*STN[t]]
        elif t in ST: stations[t]=[ST[t],I[0][str(ST[t])]['n'],I[1][str(ST[t])]['n']];used[ST[t]]=1
        else: warn.append(f'Station {t} für {I[0][str(i)]["n"]}');stations[t]=[0,'Station','Station']
if 13 in stations: stations[13][1:]=['Flasche auf Tisch / Alchemietisch','Placed Bottle / Alchemy Table']
if 16 in stations: stations[16][1:]=['Eisen-/Bleiamboss','Iron/Lead Anvil']
if 134 in stations: stations[134][1:]=['Mithril-/Oreichalkosamboss','Mythril/Orichalcum Anvil']
if 133 in stations: stations[133][1:]=['Adamantit-/Titanschmiede','Adamantite/Titanium Forge']
for x in stations.values():
    if x[0]: used.pop(x[0],None);want(x[0])
for i,rs in list(RO.items()):
    for r in rs:
        if r[1] not in stations:
            t=r[1];stations[t]=[ST[t],I[0][str(ST[t])]['n'],I[1][str(ST[t])]['n']] if t in ST else [0,'Station','Station']
            if t not in ST:warn.append(f'Station {t} für {I[0][str(i)]["n"]}')
            else:used[ST[t]]=1
# Drops
SKIP={'RemixSeed','RemixSeedHardmode','RemixSeedEasymode','NeverTrue','DontStarveIsUp','SkyblockIsUp'}
DR={}
for n,i,a,b,rate,c in D:
    if i not in used or SKIP&set(c):continue
    if (len(c) and c[0] in('MechanicalBossesDummyCondition','YoyoCascade','YoyosAmarok','YoyosYelets','YoyosHelFire','SoulOfLight','SoulOfNight')) or i in(8,23,72,71,73,74):continue
    ne='IsExpert' not in c and 'IsMasterMode' not in c; xo='NotExpert' not in c and 'NotMasterMode' not in c
    if 'IsMasterMode' in c: continue
    md=3 if ne and xo else 1 if ne else 2   # 1 Klassisch, 2 Experte, 3 alle
    nm=N[1].get(str(n),{}).get('n')
    if not nm:continue
    k=DR.setdefault(i,{}); q=k.setdefault((nm,md),[n,a,b,rate,md])
    if rate>q[3]: q[3]=rate
    if n>0 and q[0]<0:q[0]=n
DROPS={}
for i,k in DR.items():
    v=sorted(k.values(),key=lambda x:-x[3])[:6]
    DROPS[i]=[[x[0],x[1],x[2],round(x[3]*100,2),x[4]] for x in v if x[3]>=.0005]
    for x in v:npcs.add(x[0])
DROPS={i:v for i,v in DROPS.items() if v}
SH={i:[n,PRICE.get(i,I[0][str(i)]['value'])] for i,n in SHOP.items() if i in used}
for i,(n,_) in SH.items():npcs.add(n)
mats={}
for i,(l,de,en) in MAT.items():
    if i in used: mats[i]=[l,F(de,0),fill(en,1)]
for i in sorted(used):
    if i not in RO and i not in mats and i not in DROPS and i not in SH and i not in own: warn.append(f'ohne Quelle: {i} {I[0][str(i)]["n"]}')
for e in E:
    if not e['l'] and not any(x in RO for v in e['it'] for x in v): warn.append('ohne Ort: '+e['id'])
clean=lambda t:re.sub(r'<[^>]+>','',t).strip()
IT={}
def b64(p): return 'data:image/'+('jpeg' if p.endswith('jpg') else 'png')+';base64,'+base64.b64encode(open(p,'rb').read()).decode()
miss=[]
for i in used:
    a,b=I[0][str(i)],I[1][str(i)]
    IT[i]=dict(n=[a['n'],b['n']],r=a['rare'])
    if a['t']: IT[i]['t']=[clean(a['t']),clean(b['t'])]
    if a['damage']>0:IT[i].update(d=a['damage'],k=a['crit'],u=a['useAnimation'])
    if a['defense']>0:IT[i]['f']=a['defense']
    p=f'sprites/i{i}.png'
    if os.path.exists(p):IT[i]['s']=b64(p)
    else:miss.append(i)
if miss:warn.append(f'{len(miss)} Sprites fehlen: {miss[:12]}')
img={}
for f in sorted(os.listdir('img')) if os.path.isdir('img') else []: img[f.rsplit('.',1)[0]]=b64('img/'+f)
for e in E:
    if 'npc' in e and ('n'+e['npc'] if e['npc'][0]!='h' else e['npc']) not in img: warn.append('NPC-Bild '+e['npc'])
def plan(rows,k):
    o=[]
    for p,s in enumerate(rows):
        a=[x.split() for x in s.split('|')]
        a[3]=a[3]+GEN_BUFF[p].split()
        for g in a:
            for x in g:
                if x not in eid:warn.append(f'Build {k}{p}: {x}')
                elif eid[x]['b']!='*' and k not in eid[x]['b']:warn.append(f'Build {k}{p}: {x} nicht markiert')
                elif eid[x]['p']>p and x not in('feral',):warn.append(f'Build {k}{p}: {x} erst Phase {eid[x]["p"]}')
        o.append(a)
    return o
# alte Zutaten-Häkchen (Index → Item-ID)
nameid=[{},{}]
for l in(0,1):
    for i in used: nameid[l].setdefault(I[l][str(i)]['n'].lower(),i)
OI={}
for o in OLD:
    parts=o['de'][2].split(' + ');ids=[]
    for q in parts:
        q=re.sub(r'^.*: ','',q);q=re.sub(r'^\d+\s+','',q).lower().strip(' )')
        q=re.split(r' oder |/| für ',q)[0]
        ids.append(nameid[0].get(q,0))
    if len(parts)>1 and any(ids):OI[o['r'][0]]=ids
data=dict(E=E,I=IT,R=RO,ST=stations,D=DROPS,S=SH,M=mats,L=LOC,P=PHASES,Y={k:v for k,v in Y.items()},B={k:plan(v,k) for k,v in B.items()},BM=BUILD_META,DEF=DEFENSE,ALT=ALT,OI=OI,
 N={n:[N[0][str(n)]['n'],N[1][str(n)]['n']] for n in npcs if str(n) in N[0]},F=L('font.json') if os.path.exists('font.json') else {},IMG=img)
warn+=['DEFIX unbenutzt: '+a for a,_ in DEFIX if a not in hit]
from recipes_data import recipe_data
X=recipe_data(I,N,R,D,GR,STN,warn)
print('\n'.join(warn));print(len(E),'Einträge',len(used),'Items',len(RO),'mit Rezept',len(DROPS),'mit Drops')
if '--check' in sys.argv:sys.exit()
j=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
rd=lambda f:open(f,encoding='utf8').read()
h=rd('page.html').replace('/*CSS*/',rd('style.css')).replace('/*APP*/',rd('app.js')).replace('/*DATA*/',j).replace('/*XDATA*/',json.dumps(X,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')).replace('/*CLOUD*/',rd('cloud.js')).replace('/*LEGAL*/',rd('legal.js')).replace('/*RECIPES*/',rd('recipes.js'))
open('../index.html','w',encoding='utf8',newline='\n').write(h);print('index.html',len(h.encode())//1024,'KB')
